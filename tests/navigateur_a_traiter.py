#!/usr/bin/env python3
"""« Rattacher des justificatifs » (le dossier de justificatifs choisi par la personne), dans un vrai navigateur. Dossier et fichiers inventés.
Chromium : faux sélecteurs de dossier et de fichier (stockage privé du navigateur), dont un refus « dossier système »
et un refus de permission. Firefox et WebKit : même bouton, même fenêtre, plusieurs fichiers choisis d'un coup.
Lancer : python3 tests/navigateur_a_traiter.py [chromium|firefox|webkit] [dossier pour les captures]
(Firefox et WebKit : PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)"""
import http.server, io, json, os, pathlib, sys, threading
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
def facture(titre, lignes):
    """Une petite facture inventée, en vrai PDF (reportlab)."""
    from reportlab.pdfgen import canvas
    f = io.BytesIO(); c = canvas.Canvas(f, pagesize=(595, 842)); c.setFont('Helvetica-Bold', 18); c.drawString(50, 780, titre); c.setFont('Helvetica', 12)
    for k, (g, d) in enumerate(lignes): c.drawString(50, 720 - 26 * k, g); c.drawRightString(545, 720 - 26 * k, d)
    c.save(); return f.getvalue()
PDF = facture('Plombier Exemple', [('Facture F-2025-17', ''), ('Date de facture', '04/03/2025'), ('Total HT', '100,00 EUR'), ('TVA 20 %', '20,00 EUR'), ('Total TTC', '120,00 EUR')])
SERRURIER = facture('Serrurier Exemple', [('Date de facture', '01/07/2025'), ('Total TTC', '80,00 EUR')])
RAMONAGE = facture('Ramonage Exemple', [('Date de facture', '12/09/2025'), ('Total HT', '50,00 EUR'), ('TVA 10 %', '5,00 EUR'), ('Total TTC', '55,00 EUR')])
PNG = (pathlib.Path(R) / 'icons/icone-192.png').read_bytes()
FICHIERS = [{'name': '2025-03-04 Plombier 120,00.pdf', 'mimeType': 'application/pdf', 'buffer': PDF},
            {'name': 'IMG_20250504_101010.png', 'mimeType': 'image/png', 'buffer': PNG},
            {'name': 'note.txt', 'mimeType': 'text/plain', 'buffer': b'x'},
            {'name': 'ramonage.pdf', 'mimeType': 'application/pdf', 'buffer': RAMONAGE}]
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
        pg.on('pageerror', lambda e: errs.append(f'{MOTEUR} {w}: {e}') if 'ResizeObserver' not in str(e) else None)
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
    titre = lambda pg: propre(pg.inner_text('#at-titre-fichier'))
    def a(pg, nom):
        """Aller au fichier dont le nom contient « nom »."""
        v = pg.evaluate("n=>[...document.querySelector('#at-fichier').options].find(o=>o.text.normalize('NFC').includes(n))?.value", nom); assert v is not None, (nom, pg.inner_text('#at-fichier')); pg.select_option('#at-fichier', v); pg.wait_for_timeout(150)
    def dessin(pg):
        """Le document est dessiné à gauche, et il n'est pas blanc (wait_for_function est refusé par la CSP)."""
        for _ in range(75):
            if pg.evaluate("(() => { const c = document.querySelector('#at-pages canvas'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 128) n++; return n > 60; })()"): return
            pg.wait_for_timeout(200)
        raise AssertionError('document pas affiché : ' + texte(pg))
    def rattacher(pg): pg.wait_for_timeout(750); pg.click('#at-rattacher'); pg.wait_for_timeout(500)
    def nouvelle_ligne(pg, n):
        """« + Ajouter une ligne » avec le ramonage : date et prix lus dans le PDF, catégorie à choisir."""
        pg.click('#at-nouvelle'); pg.wait_for_timeout(100)
        assert pg.input_value('#at-n-date') == '2025-09-12' and pg.input_value('#at-n-montant') == '55', (pg.input_value('#at-n-date'), pg.input_value('#at-n-montant'))
        pg.wait_for_timeout(750); pg.click('#at-n-creer'); assert 'Choisissez la catégorie' in texte(pg, '#dlg-a-traiter .nl-erreur'); photo(pg, n)
        pg.fill('#at-n-libelle', 'Ramonage de la cheminée'); pg.select_option('#at-n-cat', 'entretien'); pg.click('#at-n-creer'); pg.wait_for_timeout(600)
        J = json.loads(pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')"))['journal']; l = [x for x in J if x['libelle'] == 'Ramonage de la cheminée']; assert len(l) == 1 and l[0]['montant'] == 55 and l[0]['date'] == '2025-09-12' and l[0]['justificatif'], J
        return l[0]

    if MOTEUR == 'chromium':
        pg = page(1366, 800)
        for c, o in (('Perso/2025-03-04 Plombier 120,00.pdf', PDF), ('Perso/note.txt', b'x'), ('Perso/dossier.lmnp', b'{}'), ('Perso/Travaux/Serrures/2025-07-01 Serrurier 80,00.pdf', SERRURIER), ('Perso/Travaux/ramonage.pdf', RAMONAGE),
                     ('Perso/Photos e\u0301te\u0301/IMG_20250504_101010.png', PNG), ('Perso/2024/vieille facture.pdf', PDF), ('Perso/Travaux/vide.pdf', b'')): pg.evaluate(ECRIRE, [c, list(o)])
        # Le navigateur refuse : message court, et une autre voie.
        ouvrir(pg); pg.evaluate("__mode='systeme'"); pg.click('#at-travail'); pg.wait_for_timeout(300); assert 'Pas de dossier choisi' in texte(pg) and 'Choisir des fichiers à la place' in texte(pg); photo(pg, '1-refus'); largeur(pg, 1366)
        pg.evaluate("__mode='plustard'; __parent='Perso'"); pg.click('#at-travail'); pg.wait_for_timeout(400); assert 'votre dossier de justificatifs est « Perso »' in texte(pg); photo(pg, '2-pret')
        # Tout est lu, sous-dossiers compris ; pas l'année 2024, ni ce qui n'est pas un justificatif.
        pg.click('#at-lire'); pg.wait_for_selector('#at-fichier', timeout=20000); opts = [propre(x) for x in pg.locator('#at-fichier option').all_inner_texts()]
        assert len(opts) == 4 and any('Travaux/Serrures/2025-07-01 Serrurier' in x for x in opts) and not any('2024/' in x or 'note' in x or 'vide' in x for x in opts), opts
        # Le document s'affiche tout seul, à gauche ; la ligne est à droite, en entier.
        assert 'Plombier' in titre(pg); dessin(pg); photo(pg, '3-rapprochement'); largeur(pg, 1366)
        g, d = pg.locator('#at-pages').bounding_box(), pg.locator('#at-droite').bounding_box(); assert g['x'] + g['width'] <= d['x'] + 1 and g['height'] > 350, (g, d)
        t = texte(pg, '.at-choisies'); assert all(x in t for x in ('Date', '04/03/2025', 'Prix', '120,00 €', 'Libellé', 'Plombier', 'Catégorie')), t
        assert pg.locator('#at-rattacher').is_visible() and pg.evaluate("(() => { const q = document.querySelector('#at-rattacher').getBoundingClientRect(); return q.bottom <= innerHeight; })()"), 'bouton hors de l\'écran'
        rattacher(pg); l1 = ligne(pg, 'l1'); assert l1['justificatif'] == '2025/Entretien et réparations/2025-03-04 Entretien et réparations - Plombier.pdf', l1
        L = pg.evaluate(LISTER); assert 'Perso/2025-03-04 Plombier 120,00.pdf' not in L and 'Perso/' + l1['justificatif'] in L, L
        # Rangé par la personne dans un sous-dossier : rien ne bouge, la ligne reçoit le chemin.
        a(pg, 'Serrurier'); dessin(pg); assert 'Serrurier' in texte(pg, '.at-choisies'); rattacher(pg)
        assert ligne(pg, 'l3')['justificatif'] == 'Travaux/Serrures/2025-07-01 Serrurier 80,00.pdf' and 'Perso/Travaux/Serrures/2025-07-01 Serrurier 80,00.pdf' in pg.evaluate(LISTER)
        # Juste après un rattachement, le bouton du fichier suivant ne répond pas (double clic).
        # « Annuler ce rattachement », puis de nouveau.
        a(pg, 'Serrurier'); pg.click('#at-detacher'); pg.wait_for_timeout(200); assert not ligne(pg, 'l3')['justificatif']; rattacher(pg); assert ligne(pg, 'l3')['justificatif'].startswith('Travaux/')
        # Une ligne qui n'existe pas encore.
        a(pg, 'ramonage'); dessin(pg); n = nouvelle_ligne(pg, '4-nouvelle-ligne'); assert n['justificatif'] == 'Travaux/ramonage.pdf'
        # Un fichier pour deux lignes, et un deuxième fichier sur la même ligne (l1).
        a(pg, 'IMG_20250504'); dessin(pg)
        while pg.locator('.at-choisies .lien-bouton').count(): pg.locator('.at-choisies .lien-bouton').first.click()
        pg.fill('#at-recherche', 'assur 90'); pg.wait_for_timeout(100); pg.click('[data-at-ligne=l2]'); pg.fill('#at-recherche', 'plomb'); pg.wait_for_timeout(100); photo(pg, '5-deux-lignes'); pg.click('[data-at-ligne=l1]')
        assert 'Rattacher aux 2 lignes' in texte(pg); rattacher(pg)
        c2 = ligne(pg, 'l2')['justificatif']; assert c2.endswith('/IMG_20250504_101010.png') and ligne(pg, 'l1')['autresPieces'] == [c2] and ligne(pg, 'l1')['justificatif'] == l1['justificatif'], (ligne(pg, 'l1'), c2)
        t = texte(pg); assert '4 justificatifs rattachés' in t and 'vide.pdf' in t and '« 2024 »' in t, t; photo(pg, '6-bilan'); pg.click('#at-fermer')
        # Relire : rien n'est reproposé. Le bouton porte le nom du dossier et lit tout de suite.
        bl = pg.locator('#principal .carte-tete [data-action=at-ouvrir]'); assert propre(bl.inner_text()) == 'Lire le dossier « Perso »', bl.inner_text()
        bl.click(); pg.wait_for_timeout(600); assert 'Tout est déjà rattaché' in texte(pg), texte(pg); pg.keyboard.press('Escape')
        # Après enregistrement et réouverture (accents écrits autrement), chaque fichier s'ouvre depuis le tableau.
        pg.evaluate("sessionStorage.x=1"); pg.evaluate("document.querySelector('#jl-tout-large')?.click()"); pg.wait_for_timeout(200)
        pg.locator('table.journal [data-jl=l1]').click(); pg.wait_for_timeout(200); assert pg.locator('#dlg-jl .jl-pieces li').count() == 2; photo(pg, '7-ligne-deux-fichiers')
        pg.evaluate("c=>import('/js/store.js').then(m=>{const l=m.store.dossier.journal.find(x=>x.id==='l2');l.justificatif=c})", c2.encode().decode().replace('e\u0301', 'é'))
        pg.locator('#dlg-jl .jl-pieces [data-action=j-ouvrir]').nth(1).click(); pg.wait_for_selector('#ap-pages canvas', timeout=8000); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        pg.locator('#dlg-jl [data-action=j-retirer]').nth(1).click(); pg.wait_for_timeout(200); assert 'autresPieces' not in ligne(pg, 'l1'); pg.keyboard.press('Escape')
        pg.locator('table.journal [data-action=j-ouvrir][data-ligne=l2]').click(); pg.wait_for_selector('#ap-pages canvas', timeout=8000); pg.keyboard.press('Escape'); pg.context.close()
        # Défauts trouvés à la relecture (02/01/2027).
        pg = page(1366, 800); J = lambda: json.loads(pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')"))['journal']
        for c, o in (('Essais/2025-03-04 Plombier 120,00.pdf', PDF), ('Essais/2025-07-01 Serrurier 80,00.pdf', SERRURIER), ('Essais/ramonage.pdf', RAMONAGE)): pg.evaluate(ECRIRE, [c, list(o)])
        ouvrir(pg); pg.evaluate("__mode='ok'; __parent='Essais'"); pg.click('#at-travail'); pg.wait_for_timeout(400); pg.click('#at-lire'); pg.wait_for_selector('#at-fichier', timeout=20000); dessin(pg)
        # Double clic : un seul fichier rattaché, jamais le suivant sans l'avoir vu.
        pg.dblclick('#at-rattacher'); pg.wait_for_timeout(400); assert ligne(pg, 'l1')['justificatif'] and not ligne(pg, 'l3')['justificatif'], J()
        # Échap (deux fois) pendant une copie : la fenêtre reste, le rattachement se termine.
        pg.evaluate("(() => { const P = FileSystemFileHandle.prototype, f = P.createWritable; P.createWritable = async function (...x) { await new Promise((k) => setTimeout(k, 900)); return f.apply(this, x); }; window.__vite = () => { P.createWritable = f; }; })()")
        a(pg, 'Serrurier'); pg.wait_for_timeout(750); pg.click('#at-rattacher'); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(1600); assert pg.locator('#dlg-a-traiter[open]').count() == 1 and ligne(pg, 'l3')['justificatif'].startswith('2025/'), J()
        # « Ajouter la ligne » cliqué trois fois pendant une copie lente : une seule dépense.
        a(pg, 'ramonage'); pg.click('#at-nouvelle'); pg.keyboard.press('Escape'); pg.wait_for_timeout(100); assert pg.locator('#at-nouvelle').is_visible(), 'Échap revient au fichier'
        pg.click('#at-nouvelle'); pg.select_option('#at-n-cat', 'entretien'); pg.wait_for_timeout(750); pg.evaluate("(() => { const b = document.querySelector('#at-n-creer'); b.click(); setTimeout(() => b.click(), 150); setTimeout(() => b.click(), 400); })()"); pg.wait_for_timeout(1900); pg.evaluate('__vite()')
        assert len([l for l in J() if l['montant'] == 55]) == 1, J()
        # Depuis le bilan, « Revoir » puis « Annuler » : la ligne ajoutée part aussi, le fichier reste.
        assert '3 justificatifs rattachés' in texte(pg); pg.locator('.at-faits li', has_text='ramonage').locator('button').click(); pg.wait_for_timeout(200); assert 'retirer la ligne ajoutée' in texte(pg); pg.click('#at-detacher'); pg.wait_for_timeout(300)
        assert not [l for l in J() if l['montant'] == 55] and len([x for x in pg.evaluate(LISTER) if x.startswith('Essais/2025/') and x.endswith('.pdf')]) == 3, (J(), pg.evaluate(LISTER)); pg.context.close()
        # Écriture refusée : les copies peuvent aller dans les téléchargements.
        pg = page(1366, 800); pg.evaluate(ECRIRE, ['Refus/2025-03-04 Plombier 120,00.pdf', list(PDF)]); ouvrir(pg); pg.evaluate("__mode='refus'; __parent='Refus'"); pg.click('#at-travail'); pg.wait_for_timeout(400); assert 'refuse l\'accès' in texte(pg), texte(pg); pg.context.close()
    # Tous les navigateurs, sans dossier : plusieurs fichiers choisis d'un coup, copies renommées dans les téléchargements.
    for w, h, tel in ((1280, 720, False), (390, 800, True)):
        k = {'user_agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'} if tel else {}
        pg = page(w, h, faux=False, **k); pg.evaluate('delete window.showDirectoryPicker; delete Window.prototype.showDirectoryPicker'); ouvrir(pg); largeur(pg, w)
        pg.set_input_files('#at-fichiers', FICHIERS); pg.wait_for_selector('#at-fichier', timeout=20000); assert pg.locator('#at-fichier option').count() == 4
        dessin(pg); photo(pg, f'8-{"tel" if tel else "ordi"}-choisis'); largeur(pg, w)
        pg.wait_for_timeout(750)
        with pg.expect_download() as dl: pg.click('#at-rattacher')
        assert dl.value.suggested_filename == '2025-03-04 Entretien et réparations - Plombier.pdf'; pg.wait_for_timeout(600); assert ligne(pg, 'l1')['justificatif'] == dl.value.suggested_filename
        # Deux fichiers sur la même ligne, sans dossier : deux noms différents.
        a(pg, 'IMG_'); dessin(pg)
        while pg.locator('.at-choisies .lien-bouton').count(): pg.locator('.at-choisies .lien-bouton').first.click()
        pg.fill('#at-recherche', 'plomb'); pg.wait_for_timeout(100); pg.click('[data-at-ligne=l1]'); pg.wait_for_timeout(750)
        with pg.expect_download(): pg.click('#at-rattacher')
        pg.wait_for_timeout(600); assert len(ligne(pg, 'l1')['autresPieces']) == 1, ligne(pg, 'l1')
        a(pg, 'note.txt'); assert 'ne peut pas être rattaché' in texte(pg); a(pg, 'ramonage'); dessin(pg)
        with pg.expect_download(): nouvelle_ligne(pg, f'9-{"tel" if tel else "ordi"}-nouvelle')
        assert '3 justificatifs rattachés' in texte(pg), texte(pg); largeur(pg, w); photo(pg, f'10-{"tel" if tel else "ordi"}-bilan'); pg.click('#at-fermer'); pg.context.close()
    # Noms très longs, petits écrans : rien ne dépasse, le bouton reste visible.
    long_ = 'Facture_' + 'electricite_et_entretien_' * 6 + '.pdf'
    for w, h in ((320, 600), (390, 700), (768, 600), (901, 600), (1024, 600), (1366, 600)):
        pg = page(w, h, faux=False); pg.evaluate('delete window.showDirectoryPicker; delete Window.prototype.showDirectoryPicker'); ouvrir(pg)
        pg.set_input_files('#at-fichiers', [{'name': long_, 'mimeType': 'application/pdf', 'buffer': PDF}]); pg.wait_for_selector('#at-fichier', timeout=20000); dessin(pg); largeur(pg, w)
        q = pg.evaluate("['#at-rattacher','#at-agrandir','#at-fichier','.at-dlg,.dlg-a-traiter'].map(s=>{const x=document.querySelector(s),b=x.getBoundingClientRect();return [s,b.left>=0&&b.right<=innerWidth,x.scrollWidth<=x.clientWidth+2||s==='#at-fichier',s!=='#at-rattacher'||b.bottom<=innerHeight]})"); assert all(all(x[1:]) for x in q), (w, q); photo(pg, f'11-long-{w}'); pg.context.close()
    # Photo et PDF scanné : le texte est lu pendant que la fenêtre est ouverte, la ligne est proposée « à vérifier », jamais plus.
    def scan(titre, lignes, genre):
        from PIL import Image, ImageDraw, ImageFont
        im = Image.new('RGB', (1240, 1500), (250, 249, 246)); x = ImageDraw.Draw(im); F = lambda t: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', t); x.text((90, 90), titre, font=F(52), fill=(20, 30, 60))
        for k, (g, v) in enumerate(lignes): x.text((90, 260 + 70 * k), g, font=F(32), fill=(25, 25, 25)); x.text((1150 - x.textlength(v, font=F(32)), 260 + 70 * k), v, font=F(32), fill=(25, 25, 25))
        o = io.BytesIO(); im.save(o, genre, **({'quality': 85} if genre == 'JPEG' else {})); return o.getvalue()
    LU = [{'name': 'IMG_0001.jpg', 'mimeType': 'image/jpeg', 'buffer': scan('Assurance Exemple', [('Facture numéro', 'A 17'), ('Date de facture', '04/05/2025'), ('Total hors taxes', '75,00 €'), ('TVA 20 %', '15,00 €'), ('Total TTC à payer', '90,00 €')], 'JPEG')},
          {'name': 'scan0002.pdf', 'mimeType': 'application/pdf', 'buffer': scan('Ramonage Exemple', [('Facture numéro', 'R 4'), ('Date de facture', '12/09/2025'), ('Total hors taxes', '50,00 €'), ('TVA 10 %', '5,00 €'), ('Total TTC à payer', '55,00 €')], 'PDF')},
          {'name': 'IMG_0003.png', 'mimeType': 'image/png', 'buffer': PNG}]
    def lue(pg, mot):
        for _ in range(200):
            if mot in texte(pg): return
            pg.wait_for_timeout(200)
        raise AssertionError((mot, texte(pg)))
    for w, h in ((1366, 900), (390, 844)):
        pg = page(w, h, faux=False); pg.evaluate('delete window.showDirectoryPicker; delete Window.prototype.showDirectoryPicker'); ouvrir(pg)
        pg.set_input_files('#at-fichiers', LU); pg.wait_for_selector('#at-fichier', timeout=20000); lue(pg, 'Texte lu sur une image'); largeur(pg, w)
        assert 'Assurance' in texte(pg, '.at-choisies') and 'À vérifier' in texte(pg) and 'Correspond' not in texte(pg), texte(pg); dessin(pg); photo(pg, f'12-photo-{w}')
        a(pg, 'scan0002'); lue(pg, 'Texte lu sur une image'); dessin(pg); pg.click('#at-nouvelle'); pg.wait_for_timeout(150)
        # Montant confirmé (hors taxes + TVA = total) : écrit d'avance. Date lue une seule fois sur une image : proposée, jamais écrite d'office.
        assert pg.input_value('#at-n-date') == '' and pg.input_value('#at-n-montant') == '55', (pg.input_value('#at-n-date'), pg.input_value('#at-n-montant')); pg.locator('.at-puces button', has_text='12/09/2025').first.click(); pg.wait_for_timeout(100); assert pg.input_value('#at-n-date') == '2025-09-12'; assert 'un chiffre peut être faux' in texte(pg); photo(pg, f'13-scan-{w}')
        a(pg, 'IMG_0003'); lue(pg, 'pas réussi à lire la photo'); largeur(pg, w); pg.context.close()
    b.close()
S.shutdown()
assert not errs, errs
print(f'Justificatifs : sous-dossiers, document à gauche, plusieurs lignes, nouvelle ligne, tout est bon ({MOTEUR}).')
