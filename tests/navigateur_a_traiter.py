#!/usr/bin/env python3
"""« Rattacher des justificatifs » (le dossier de justificatifs choisi par la personne), dans un vrai navigateur. Dossier et fichiers inventés.
Chromium : faux sélecteurs de dossier et de fichier (stockage privé du navigateur), dont un refus « dossier système »
et un refus de permission. Firefox et WebKit : même bouton, même fenêtre, plusieurs fichiers choisis d'un coup.
Lancer : python3 tests/navigateur_a_traiter.py [chromium|firefox|webkit] [dossier pour les captures]
(Firefox et WebKit : PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)"""
import http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; CAP = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
errs = []; photo_en_cours = [False]
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2025, 'bien': {'nom': 'EXEMPLE Camille'}, 'journal': [
    {'id': 'l1', 'date': '2025-03-04', 'libelle': 'Plombier', 'categorie': 'entretien', 'montant': 120},
    {'id': 'l2', 'date': '2025-05-04', 'libelle': 'Assurance', 'categorie': 'pno', 'montant': 90},
    {'id': 'l3', 'date': '2025-07-01', 'libelle': 'Serrurier', 'categorie': 'entretien', 'montant': 80}]}
PDF = b'%PDF-1.4 essai'; PNG = (pathlib.Path(R) / 'icons/icone-192.png').read_bytes()
FICHIERS = [{'name': '2025-03-04 Plombier 120,00.pdf', 'mimeType': 'application/pdf', 'buffer': PDF},
            {'name': 'IMG_20250504_101010.png', 'mimeType': 'image/png', 'buffer': PNG},
            {'name': 'note.txt', 'mimeType': 'text/plain', 'buffer': b'x'},
            {'name': 'scan 12.pdf', 'mimeType': 'application/pdf', 'buffer': PDF}]
FAUX = """(() => { window.__mode = 'ok'; window.__parent = 'Papiers';
  window.showDirectoryPicker = async () => { const m = window.__mode;
    if (m === 'systeme') throw new DOMException('The user aborted a request.', 'AbortError');
    const h = await (await navigator.storage.getDirectory()).getDirectoryHandle(window.__parent, { create: true });
    // « plustard » : le navigateur ne pose pas la question juste après le choix (pas de clic récent), puis accepte au clic suivant.
    if (m === 'plustard') { let n = 0, ok = false; Object.defineProperty(h, 'queryPermission', { value: async () => ok ? 'granted' : 'prompt' });
      Object.defineProperty(h, 'requestPermission', { value: async () => { if (n++ === 0) throw new DOMException('User activation is required', 'SecurityError'); ok = true; return 'granted'; } }); }
    if (m === 'refus') { Object.defineProperty(h, 'queryPermission', { value: async () => 'prompt' }); Object.defineProperty(h, 'requestPermission', { value: async () => 'denied' }); }
    return h; };
  window.showSaveFilePicker = async (o) => (await navigator.storage.getDirectory()).getFileHandle(o.suggestedName, { create: true }); })()"""
ECRIRE = """async ([chemin, octets]) => { let d = await navigator.storage.getDirectory(); const p = chemin.split('/');
  for (const x of p.slice(0, -1)) d = await d.getDirectoryHandle(x, { create: true });
  const w = await (await d.getFileHandle(p.at(-1), { create: true })).createWritable(); await w.write(new Uint8Array(octets)); await w.close(); }"""
LISTER = """async () => { const out = []; const tour = async (d, p) => { for await (const [n, x] of d.entries()) { if (x.kind === 'directory') { out.push(p + n + '/'); await tour(x, p + n + '/'); } else out.push(p + n); } };
  await tour(await navigator.storage.getDirectory(), ''); return out.sort(); }"""
propre = lambda t: t.replace('\u00a0', ' ').replace('\u202f', ' ').replace('’', "'")

with sync_playwright() as p:
    b = getattr(p, MOTEUR).launch()
    def page(w, h, faux=True, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', accept_downloads=True, **k); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(f'{MOTEUR} {w}: {e}'))
        def console(m):
            t = m.text
            if 'Content Security' in t or 'Content-Security' in t or 'Refused to' in t:
                if MOTEUR == 'webkit' and photo_en_cours[0] and 'stylesheet' in t.lower(): return   # WebKit, pendant une capture de Playwright
                errs.append(f'{MOTEUR} {w}: {t}')
        pg.on('console', console)
        if faux: pg.add_init_script(FAUX)
        pg.add_init_script(f"if(!localStorage.getItem('lmnp-pas-a-pas:brouillon'))localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(600); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        return pg
    def photo(pg, n):
        if not CAP: return
        CAP.mkdir(parents=True, exist_ok=True); pg.wait_for_timeout(250); photo_en_cours[0] = True
        try: pg.screenshot(path=str(CAP / f'{MOTEUR}-{n}.png'))
        finally: pg.wait_for_timeout(150); photo_en_cours[0] = False
    ligne = lambda pg, i: next(l for l in json.loads(pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')"))['journal'] if l['id'] == i)
    texte = lambda pg, sel='#dlg-a-traiter': propre(pg.inner_text(sel))
    def largeur(pg, w):
        assert pg.evaluate('document.documentElement.scrollWidth') <= w, pg.evaluate('document.documentElement.scrollWidth')
        assert pg.evaluate("(() => { const d = document.querySelector('dialog[open]'); return !d || d.scrollWidth <= d.clientWidth + 1; })()"), 'la fenêtre déborde en largeur'
    def ouvrir(pg):
        pg.locator('#principal [data-action=at-ouvrir]').first.click(); pg.wait_for_timeout(300); assert pg.locator('#dlg-a-traiter[open]').count() == 1
    def verifier_propositions(pg):
        li = lambda n: pg.locator(f'#dlg-a-traiter li[data-fichier="{n}"]')
        t = texte(pg); assert '4 fichiers lus' in t, t
        assert 'Correspond' in propre(li(0).inner_text()) and pg.locator('#at-case-0').is_checked() and pg.locator('#at-ligne-0').input_value() == 'l1'
        assert 'À vérifier' in propre(li(1).inner_text()) and not pg.locator('#at-case-1').is_checked() and pg.locator('#at-ligne-1').input_value() == 'l2', 'date seule : proposée, pas cochée'
        assert 'Ignoré' in propre(li(2).inner_text()) and li(2).locator('select').count() == 0
        assert 'À choisir' in propre(li(3).inner_text()) and pg.locator('#at-ligne-3').input_value() == '' and pg.locator('#at-case-3').is_disabled()
        assert '1 fichier sera rattaché' in texte(pg, '.at-recap')
        # Deux fichiers sur la même ligne : bloqué, et c'est dit.
        pg.select_option('#at-ligne-3', 'l1'); assert pg.locator('#at-case-3').is_checked() and 'même ligne' in texte(pg, '.at-recap') and pg.get_attribute('#at-rattacher', 'aria-disabled') == 'true'
        pg.locator('#at-rattacher').dispatch_event('click'); assert 'même ligne' in texte(pg, '#dlg-a-traiter .nl-erreur'); assert not ligne(pg, 'l1').get('justificatif')
        pg.select_option('#at-ligne-3', ''); assert not pg.locator('#at-case-3').is_checked() and pg.get_attribute('#at-rattacher', 'aria-disabled') is None
        pg.check('#at-case-1'); assert '2 fichiers seront rattachés' in texte(pg, '.at-recap') and 'Rattacher les 2 fichiers' in pg.inner_text('#at-rattacher')

    if MOTEUR == 'chromium':
        # ---- Ordinateur, Opera/Chrome/Edge : dossier de travail, refus « système », refus d'accès, lecture, rangement
        pg = page(1366, 850); pg.evaluate("__parent='Factures appart'"); pg.evaluate(ECRIRE, ['Factures appart/impots.pdf', list(PDF)])
        assert pg.locator('#principal .carte-tete [data-action=at-ouvrir]').inner_text() == 'Rattacher des justificatifs'
        ouvrir(pg); t = texte(pg); assert 'votre dossier de justificatifs' in t and 'Nouveau dossier' in t and 'le nom que vous voulez' in t, t
        assert pg.inner_text('#at-travail') == 'Créer mon dossier de justificatifs'; photo(pg, 'ordi-1-depart'); largeur(pg, 1366)
        # Refus « système » (ou fenêtre fermée) : message court, même bouton pour réessayer.
        pg.evaluate("__mode='systeme'"); pg.click('#at-travail'); pg.wait_for_timeout(300); t = texte(pg)
        assert 'Pas de dossier choisi' in t and 'Nouveau dossier' in t and len(texte(pg, '#dlg-a-traiter .nl-erreur')) < 260, t; photo(pg, 'ordi-2-refus-systeme')
        pg.evaluate("__mode='refus'"); pg.click('#at-travail'); pg.wait_for_timeout(300); t = texte(pg); assert "refuse l'accès à « Factures appart »" in t and 'cadenas' in t, t
        # Le dossier choisi sert tel quel, avec son nom : rien n'y est créé.
        # Choix en lecture seule ; l'accord pour modifier, pas encore donné, est demandé au clic sur « Lire le dossier ».
        pg.evaluate("__mode='plustard'"); pg.click('#at-travail'); pg.wait_for_timeout(500); t = texte(pg)
        assert 'votre dossier de justificatifs est « Factures appart »' in t and 'Lire le dossier' in t and 'Modifier les fichiers' in t and 'refuse' not in t, t; photo(pg, 'ordi-3-pret')
        L = pg.evaluate(LISTER); assert L == ['Factures appart/', 'Factures appart/impots.pdf'], L
        pg.click('#at-lire'); pg.wait_for_selector('#at-rattacher', timeout=15000); assert '1 fichier lu' in texte(pg), texte(pg)
        pg.locator('#dlg-a-traiter .dlg-actions button', has_text='Retour').click(); pg.wait_for_timeout(200)
        pg.evaluate("async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('Factures appart'); await d.removeEntry('impots.pdf'); }")
        pg.click('#at-lire'); pg.wait_for_timeout(300); assert 'Aucune facture à rattacher dans « Factures appart »' in texte(pg), texte(pg)
        for f in FICHIERS: pg.evaluate(ECRIRE, ['Factures appart/' + f['name'], list(f['buffer'])])
        pg.evaluate(ECRIRE, ['Factures appart/vieux/ancien.pdf', list(PDF)])
        pg.click('#at-lire'); pg.wait_for_selector('#at-rattacher', timeout=15000); assert 'pas lu' not in texte(pg); photo(pg, 'ordi-4-propositions'); largeur(pg, 1366)
        verifier_propositions(pg)
        # « Voir » : l'aperçu s'ouvre par-dessus, Échap le ferme, la fenêtre reste.
        pg.locator('#dlg-a-traiter li[data-fichier="1"] button', has_text='Voir').click(); pg.wait_for_timeout(1200); assert pg.locator('#dlg-apercu').is_visible()
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200); assert not pg.locator('#dlg-apercu').is_visible() and pg.locator('#dlg-a-traiter[open]').count() == 1
        pg.click('#at-rattacher'); pg.wait_for_selector('#at-fermer', timeout=15000); t = texte(pg)
        assert '2 justificatifs rattachés et rangés dans « Factures appart »' in t and '2 fichiers restent dans « Factures appart »' in t, t; photo(pg, 'ordi-5-fin')
        j1, j2 = ligne(pg, 'l1')['justificatif'], ligne(pg, 'l2')['justificatif']
        assert j1 == '2025/Entretien et réparations/2025-03-04 Entretien et réparations - Plombier.pdf', j1
        assert j2.startswith('2025/') and j2.endswith('Assurance.png') and not ligne(pg, 'l3').get('justificatif'), j2
        L = pg.evaluate(LISTER); haut = [x.split('/', 1)[1] for x in L if x.count('/') == 1 and not x.endswith('/')]
        assert 'Factures appart/' + j1 in L and 'Factures appart/' + j2 in L, L
        assert sorted(haut) == sorted(['note.txt', 'scan 12.pdf']) and 'Factures appart/vieux/ancien.pdf' in L, L
        pg.click('#at-fermer'); assert pg.locator('#dlg-a-traiter[open]').count() == 0
        # Le dossier existe : le bouton devient « Lire le dossier « … » », et il lit le dossier tout de suite.
        bl = pg.locator('#principal .carte-tete [data-action=at-ouvrir]'); assert propre(bl.inner_text()) == 'Lire le dossier « Factures appart »', bl.inner_text()
        bl.click(); pg.wait_for_selector('#at-rattacher', timeout=15000); assert 'scan 12.pdf' in texte(pg), texte(pg); photo(pg, 'ordi-5b-lire-direct')
        pg.keyboard.press('Escape'); assert pg.locator('#dlg-a-traiter[open]').count() == 0
        # Journal : la ligne affiche maintenant « Ouvrir ».
        assert pg.locator('table.journal [data-action=j-ouvrir][data-ligne=l1]').count() == 1
        # Outil Justificatifs : le dossier, et le fichier .lmnp rangé au même endroit.
        pg.evaluate("location.hash='vue-justificatifs'"); pg.wait_for_timeout(400); t = propre(pg.inner_text('#principal'))
        assert 'Dossier de justificatifs : « Factures appart »' in t, t; photo(pg, 'ordi-6-outil')
        pg.click('[data-action=j-lmnp-ici]'); pg.wait_for_timeout(300); c = pg.locator('dialog.dlg-confirmer[open]'); assert c.count() == 1 and 'Factures appart' in c.inner_text(); photo(pg, 'ordi-7-lmnp')
        c.locator('.bouton.citron').click(); pg.wait_for_timeout(800)
        L = pg.evaluate(LISTER); assert any(x.startswith('Factures appart/') and x.endswith('.lmnp') for x in L), L
        assert 'est aussi dans ce dossier' in propre(pg.inner_text('#principal')); largeur(pg, 1366)
        # Fermer par Échap, au départ, ne change rien.
        ouvrir(pg); pg.keyboard.press('Escape'); assert pg.locator('#dlg-a-traiter[open]').count() == 0
        # Nouvelle visite : le dossier est retenu, mais l'accès est refusé. Le message dit quoi faire ; les fichiers restent possibles.
        pg.add_init_script("for (const P of [FileSystemDirectoryHandle.prototype]) { P.queryPermission = async () => 'prompt'; P.requestPermission = async () => 'denied'; }")
        pg.reload(); pg.wait_for_timeout(700); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); pg.evaluate("location.hash='etape-5'"); pg.wait_for_timeout(300)
        ouvrir(pg); assert 'Modifier les fichiers' in texte(pg); pg.click('#at-lire'); pg.wait_for_timeout(300); t = texte(pg)
        assert "refuse l'accès à « Factures appart »" in t and 'Choisir des fichiers à la place' in t, t; photo(pg, 'ordi-8-acces-refuse')
        pg.context.close()
        # Fenêtre « Où ranger » (bouton « Joindre » d'une ligne) : la consigne est dite avant, le refus expliqué après.
        pg = page(1366, 850); pg.evaluate("__mode='systeme'")
        with pg.expect_file_chooser() as fc: pg.locator('table.journal [data-action=j-preparer][data-ligne=l1]').click()
        fc.value.set_files({'name': 'a.pdf', 'mimeType': 'application/pdf', 'buffer': PDF}); pg.wait_for_timeout(300)
        assert 'Nouveau dossier' in propre(pg.inner_text('#dlg-ranger')); pg.click('#rg-dossier'); pg.wait_for_timeout(300)
        assert 'Nouveau dossier' in propre(pg.inner_text('#rg-erreur')); photo(pg, 'ordi-9-ranger-refus'); pg.context.close()

    # ---- Même bouton, même fenêtre, plusieurs fichiers d'un coup : téléphone (tous moteurs), Firefox et Safari sur ordinateur
    tailles = [(375, 740, True)] + ([] if MOTEUR == 'chromium' else [(1366, 850, False)])
    for w, h, tel in tailles:
        k = {'has_touch': True, 'is_mobile': True} if tel and MOTEUR != 'firefox' else {}
        if tel and MOTEUR == 'chromium': k['user_agent'] = 'Mozilla/5.0 (Linux; Android 13; Exemple) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36 OPR/90.0'
        if tel and MOTEUR == 'firefox': k['user_agent'] = 'Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0'
        if tel and MOTEUR == 'webkit': k['user_agent'] = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
        pg = page(w, h, faux=False, **k); nom = f'{"tel" if tel else "ordi"}-{w}'
        if tel: pg.evaluate("document.querySelectorAll('.jl-bloc').forEach(x=>x.open=true)")
        largeur(pg, w); ouvrir(pg); t = texte(pg); assert 'Choisir les fichiers' in t and 'téléchargements' in t and 'Lire le dossier' not in t, t
        assert ('Touchez chaque facture' if tel else 'Ctrl (Cmd sur Mac)') in t, t; photo(pg, f'{nom}-1-depart'); largeur(pg, w)
        with pg.expect_file_chooser() as fc: pg.click('#at-choisir')
        assert fc.value.is_multiple()
        fc.value.set_files(FICHIERS); pg.wait_for_selector('#at-rattacher', timeout=20000); photo(pg, f'{nom}-2-propositions'); largeur(pg, w)
        verifier_propositions(pg)
        vus = []; pg.on('download', lambda d: vus.append(d))
        pg.click('#at-rattacher'); pg.wait_for_selector('#at-fermer', timeout=20000); pg.wait_for_timeout(500)
        t = texte(pg); assert '2 justificatifs rattachés, copies dans vos téléchargements' in t, t; photo(pg, f'{nom}-3-fin'); largeur(pg, w)
        noms = sorted(d.suggested_filename for d in vus); assert len(noms) == 2 and noms[0].startswith('2025-03-04 ') and noms[1].startswith('2025-05-04 '), noms
        assert ligne(pg, 'l1')['justificatif'] == noms[0] and ligne(pg, 'l2')['justificatif'] == noms[1]
        assert pathlib.Path([d for d in vus if d.suggested_filename == noms[0]][0].path()).read_bytes() == PDF
        pg.click('#at-fermer'); pg.context.close()
    b.close()
S.shutdown()
assert not errs, errs[:5]
print(f'Justificatifs : dossier de justificatifs, refus, propositions, rangement, fichiers choisis, tout est bon ({MOTEUR}).')
