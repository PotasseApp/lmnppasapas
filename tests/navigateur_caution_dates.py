"""Reprise de la liasse, comme à la main : une seule case 156, « ? » sur chaque ligne et chaque bien, dates tapées au clavier,
1 € d'arrondi, caution rendue. Dossier inventé. Lancer : python3 tests/navigateur_caution_dates.py [dossier pour les captures]"""
import http.server, os, re, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
SORTIE = sys.argv[1] if len(sys.argv) > 1 else None
errs = []
LIRE = "() => JSON.parse(localStorage.getItem('lmnp-pas-a-pas:brouillon'))"
# Chaque bulle ouverte est entière dans l'écran, et rien ne passe devant.
BULLES = """(sel) => [...document.querySelectorAll(sel)].filter((b) => b.offsetWidth).map((b) => { b.scrollIntoView({ block: 'center' }); b.click(); const u = b.nextElementSibling, r = u.getBoundingClientRect();
  const devant = [[.05, .2], [.5, .5], [.95, .8]].every(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return e && u.contains(e); });
  const o = { t: b.getAttribute('aria-label'), h: Math.round(r.height), ecran: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, devant }; b.click(); return o; })"""
def ecran(b, w, h):
    c = b.new_context(viewport={'width': w, 'height': h}, locale='fr-FR', service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('lmnp-pas-a-pas:copie-navigateur', 'oui')")
    pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-2'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); return c, pg
def photo(pg, w, nom):
    if SORTIE: pg.screenshot(path=f'{SORTIE}/{nom}-{w}.png')
def frappe(pg, sel, texte):
    pg.locator(sel).focus()
    for ch in texte: pg.keyboard.press(ch); pg.wait_for_timeout(45)
def date_au_clavier(b):
    # Le navigateur d'essai peut être en ordre américain (mois d'abord) : on tape dans son ordre.
    pg = b.new_page(locale='fr-FR'); pg.set_content('<input type=date>'); pg.locator('input').focus(); [pg.keyboard.press(x) for x in '01022026']; v = pg.input_value('input'); pg.close()
    return (lambda d: d) if v == '2026-02-01' else (lambda d: d[2:4] + d[:2] + d[4:])
def bulles(pg, sel, n):
    B = pg.evaluate(BULLES, sel); assert len(B) == n, (len(B), B); assert all(x['ecran'] and x['devant'] and x['h'] > 20 for x in B), [x for x in B if not (x['ecran'] and x['devant'])]
def vous(pg):
    # Première partie, la plus facile : nom, prénom, domicile, saisis au clavier sans perdre la case active.
    D = '#dlg-reprise '; assert 'Partie 1 sur 7' in pg.locator(D + '.nl-pas').inner_text() and pg.locator(D + 'input').count() == 5
    assert pg.evaluate('document.activeElement.dataset.bind') == 'bien.prenom'
    for x in ('Camille', 'EXEMPLE', '8 avenue des Tilleuls', '69006', 'Lyon'): pg.keyboard.type(x); pg.keyboard.press('Tab'); pg.wait_for_timeout(120)
    assert pg.evaluate("document.activeElement.dataset.reprise") == 'suivant', pg.evaluate('document.activeElement.outerHTML')
    photo(pg, pg.viewport_size['width'], '0-vous'); pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(100); assert 'Partie 2 sur 7' in pg.locator(D + '.nl-pas').inner_text()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        J = date_au_clavier(b)
        # Première visite : le fichier d'abord, la liasse ensuite. Téléchargement, puis emplacement choisi (enregistrement automatique).
        for w, auto in ((1300, True), (390, False)):
            c = b.new_context(viewport={'width': w, 'height': 760}, accept_downloads=True, service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("window.ecrits = []; window.refus = 1; window.showSaveFilePicker = async (o) => { if (window.refus-- > 0) throw new DOMException('non', 'AbortError'); return { name: o.suggestedName + (o.suggestedName.endsWith('.lmnp') ? '' : '.lmnp'), queryPermission: async () => 'granted', createWritable: async () => ({ write: async (x) => window.ecrits.push(String(x).length), close: async () => {} }) }; };" if auto else 'delete window.showSaveFilePicker;')
            pg.goto(f'http://127.0.0.1:{PORT}/app.html'); pg.wait_for_timeout(400); pg.click('[data-depart=liasse]'); pg.wait_for_timeout(150)
            assert pg.locator('#dlg-enreg[open]').count() == 1 and pg.locator('#dlg-reprise[open]').count() == 0 and 'créons votre fichier' in pg.locator('#t-enreg').inner_text(); photo(pg, w, '0-fichier')
            # La copie dans le navigateur est un choix : case vide au départ, « ? » qui explique, rien de gardé sans accord.
            assert not pg.is_checked('#form-enreg [name=copie]') and pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')") is None; bulles(pg, '#form-enreg .bulle-btn', 1); pg.click('#form-enreg .bulle-btn'); pg.wait_for_timeout(80); assert 'Case vide' in pg.locator('#bulle-copie').inner_text() and not pg.is_checked('#form-enreg [name=copie]'); photo(pg, w, '0-copie'); pg.click('#form-enreg .bulle-btn')
            pg.check('#form-enreg [name=copie]'); pg.check('#form-enreg [name=protege]'); assert not pg.is_checked('#form-enreg [name=copie]') and pg.is_disabled('#form-enreg [name=copie]'); pg.uncheck('#form-enreg [name=protege]'); assert pg.is_checked('#form-enreg [name=copie]'); pg.uncheck('#form-enreg [name=copie]')
            if auto:
                pg.click('#form-enreg [type=submit]'); pg.wait_for_timeout(200); assert pg.locator('#dlg-enreg[open]').count() == 1 and pg.locator('#dlg-enregistre[open]').count() == 0, 'emplacement refusé : on repose la question'
                pg.click('#form-enreg [type=submit]'); pg.wait_for_timeout(200); assert pg.evaluate('ecrits.length') == 1 and 'cliquez sur la disquette' in pg.locator('#ok-suite').inner_text().replace("'", '’')
            else:
                with pg.expect_download() as dl: pg.click('#form-enreg [type=submit]')
                assert dl.value.suggested_filename.endswith('.lmnp'); pg.wait_for_timeout(150); assert 'téléchargements' in pg.locator('#ok-lieu').inner_text()
            photo(pg, w, '0-ok'); pg.click('#dlg-enregistre .bouton.citron'); pg.wait_for_timeout(150); vous(pg); assert pg.locator('#dlg-reprise .figure-formulaires svg').count() == 3; pg.locator('#dlg-reprise .figure-formulaires').scroll_into_view_if_needed(); photo(pg, w, '0-numeros'); assert pg.locator('#dlg-reprise[open]').count() == 1 and pg.locator('dialog[open]').count() == 1
            assert pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')") is None, 'rien ne reste dans le navigateur sans accord'
            if auto: pg.click('[data-reprise=suivant]'); pg.fill('#dlg-reprise [data-bind="reprise.brut"]', '1000'); pg.keyboard.press('Tab'); pg.wait_for_timeout(1700); assert pg.evaluate('ecrits.length') >= 2, 'la suite ne s\'enregistre pas toute seule'
            c.close()
        for w, h in ((1300, 800), (390, 760), (320, 600)):
            c, pg = ecran(b, w, h); D = '#dlg-reprise '
            etroit = lambda: pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('dialog[open]')].every((d) => d.scrollWidth <= d.clientWidth + 1)")
            pg.click('#ouvrir-reprise'); pg.click('[data-choix=liasse]'); pg.wait_for_timeout(120); pg.click('#enreg-annuler'); pg.wait_for_timeout(120); assert etroit(); assert "n'est pas encore enregistré" in pg.locator('#toast').inner_text(); vous(pg); assert pg.evaluate(LIRE)['bien']['domicile'] == '8 avenue des Tilleuls, 69006 Lyon'; pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(80)
            # Bilan : une seule case 156, pas de ligne « caution », un « ? » par ligne.
            t = pg.locator(D + '.reprise-contenu').inner_text(); assert 'aution' not in t and 'garantie' not in t and t.lower().count('case 156') == 1, t
            assert pg.locator(D + '[data-bind="reprise.emprunt"]').count() == 1 and pg.locator(D + '[data-bind="reprise.bilan.depot"]').count() == 0
            assert etroit(), ('trop large', w)
            pg.locator(D + '.aide-annexe summary').first.click(); pg.locator(D + '.exemple-formulaire img').scroll_into_view_if_needed(); pg.wait_for_timeout(250); assert pg.evaluate("document.querySelector('.exemple-formulaire img').naturalWidth") == 1000 and etroit(); photo(pg, w, '1b-exemple'); pg.locator(D + '.aide-annexe summary').first.click()
            bulles(pg, D + '.postes-bilan .bulle-btn', 7); bulles(pg, D + '.champ .bulle-btn', 4)
            pg.locator(D + '.postes-bilan .bulle-btn').nth(3).click(); pg.wait_for_timeout(60); photo(pg, w, '1-bilan'); pg.locator(D + '.postes-bilan .bulle-btn').nth(3).click()
            for k, v in (('brut', '200000'), ('amort', '10001'), ('capitaux', '89299'), ('emprunt', '100700')): pg.fill(D + f'[data-bind="reprise.{k}"]', v); pg.keyboard.press('Tab'); pg.wait_for_timeout(50)
            pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(120); assert '4 sur 7' in pg.locator(D + '.nl-pas').inner_text()
            # Biens : dates tapées chiffre par chiffre.
            for i, (nature, nom, val, date, duree, cumul) in enumerate((('terrains', 'Terrain', '40000', '30102023', '', ''), ('constructions', 'Aménagements intérieurs', '155000', '30102023', '12', '9000'), ('autres', 'Mobilier', '5000', '01012024', '5', '1000'))):
                if i or not pg.locator(D + '.bien-carte').count(): pg.click(D + '[data-ajout-immo]')
                else: pg.locator(D + '.bien-carte').nth(0).click()
                pg.wait_for_timeout(100); F = '#dlg-bien '
                pg.check(F + f'[data-bind$=".poste"][value={nature}]'); pg.wait_for_timeout(50)
                pg.fill(F + '[data-bind$=".designation"]', nom); pg.keyboard.press('Tab'); pg.wait_for_timeout(50)
                pg.fill(F + '[data-bind$=".valeur"]', val); pg.keyboard.press('Tab'); pg.wait_for_timeout(50)
                frappe(pg, F + '[data-bind$=".miseEnService"]', J(date)); iso = f'{date[4:]}-{date[2:4]}-{date[:2]}'
                assert pg.input_value(F + '[data-bind$=".miseEnService"]') == iso, pg.input_value(F + '[data-bind$=".miseEnService"]')
                if i == 1: pg.locator(F + '.bulle-btn').first.click(); pg.wait_for_timeout(60); assert 'cloisons, sols' in pg.locator(F + '.bulle').first.inner_text(); photo(pg, w, '2-bien'); pg.locator(F + '.bulle-btn').first.click()
                pg.wait_for_timeout(60)
                if duree: x = pg.locator(F).inner_text().replace('\xa0', ' ').replace('\u202f', ' '); assert 'colonne « Durée »' in x and 'colonne « Cumul au 31/12/2025 »' in x, x; assert etroit(), pg.evaluate("[innerWidth, document.documentElement.scrollWidth, ...[...document.querySelectorAll('dialog[open]')].map((d) => [d.id, d.scrollWidth, d.clientWidth, [...d.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > d.getBoundingClientRect().right).map((e) => e.tagName + '.' + e.className).slice(0, 5)])]")
                if duree: pg.fill(F + '[data-bind$=".duree"]', duree); pg.keyboard.press('Tab'); pg.wait_for_timeout(50)
                if cumul: pg.fill(F + '[data-bind$=".cumulDebut"]', cumul); pg.keyboard.press('Tab'); pg.wait_for_timeout(50)
                pg.click(F + '.dlg-actions [data-fermer]'); pg.wait_for_timeout(120)
                assert pg.evaluate(LIRE)['immos'][-1]['miseEnService'] == iso
            assert etroit(); bulles(pg, D + '.bien-boite > .bulle-btn', 3)
            q = pg.locator(D + '.bien-boite > .bulle-btn').nth(1); q.scroll_into_view_if_needed(); q.click(); pg.wait_for_timeout(60); photo(pg, w, '3-cartes'); assert pg.locator('#dlg-bien[open]').count() == 0; q.click()
            # 10 000 dans le tableau, 10 001 dans la liasse : arrondi, on passe.
            assert pg.locator(D + '.nl-erreur').count() == 0 and "c'est un arrondi" in pg.locator(D + '.reprise-contenu').inner_text(); photo(pg, w, '4-arrondi')
            pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(80); assert '5 sur 7' in pg.locator(D + '.nl-pas').inner_text()
            t = pg.locator(D + '.reprise-contenu').inner_text(); assert "C'est normal" in t and '2042-C-PRO' in t and '11222' in t, t
            pg.locator(D + '.aide-annexe summary').last.click(); assert '7b' in pg.locator(D + '.aide-annexe').last.inner_text() and etroit(); photo(pg, w, '4b-deficits')
            pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(80); t = pg.locator(D + '.reprise-contenu').inner_text(); assert 'case 522' in t and 'case 330' in t and 'article 39 C' in t and 'sont souvent à zéro' in t.replace('\xa0', ' '), t
            assert etroit(); bulles(pg, D + '.champ .bulle-btn', 3); photo(pg, w, '4c-reports')
            # Fin de la reprise : retour à l'étape 1, tant qu'elle n'est pas faite.
            for _ in range(3):
                if pg.locator(D + '[data-reprise=fin]').count(): break
                pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(80)
            pg.click('[data-reprise=fin]'); pg.wait_for_timeout(200); x = pg.locator('.annonce').inner_text().replace('\xa0', ' '); assert pg.evaluate('location.hash') == '#vue-accueil' and 'liasse 2025 est recopiée' in x and "finissez l'étape 1" in x and 'votre SIRET' in x and 'votre nom' not in x, x; assert etroit(); photo(pg, w, '4d-fin'); pg.click('.annonce button'); pg.wait_for_timeout(150); assert pg.evaluate('location.hash') == '#etape-1'
            x = pg.locator('.explication').inner_text().replace('\xa0', ' '); assert '2031' in x and "Régime simplifié d'imposition" in x; pg.locator('.explication').scroll_into_view_if_needed(); pg.wait_for_timeout(250); assert pg.evaluate("document.querySelector('.figure-case img').naturalWidth") == 900; [s.click() for s in pg.locator('.explication summary').all()]; assert etroit(); pg.evaluate("document.querySelector('.explication').parentElement.scrollIntoView({ block: 'start' }); scrollBy(0, -90)"); pg.wait_for_timeout(100); photo(pg, w, '4f-super')
            pg.evaluate("location.hash = '#vue-accueil'"); pg.wait_for_timeout(120); assert pg.locator('.annonce').count() == 0; pg.evaluate("location.hash = '#etape-1'"); pg.wait_for_timeout(120)
            # Adresses en trois cases, une seule ligne dans le dossier ; la ville tapée avant le code postal ne se perd pas.
            assert 'foyer en 2026' in pg.locator('#principal').inner_text()
            [(pg.fill(f'[data-adresse="bien.domicile"][data-part={x}]', ''), pg.keyboard.press('Tab'), pg.wait_for_timeout(60)) for x in ('rue', 'cp', 'ville')]
            for c0, (rue, cp, ville) in (('bien.domicile', ('12 rue des Lilas', '72 000', 'Le Mans')), ('logements#L1.adresse', ('5 bis av. A, bât. C', '75014', 'Paris'))):
                K = lambda x: f'[data-adresse="{c0}"][data-part={x}]'
                pg.fill(K('ville'), ville); pg.keyboard.press('Tab'); pg.wait_for_timeout(60); assert pg.input_value(K('ville')) == ville and pg.input_value(K('rue')) == ''
                pg.fill(K('rue'), rue); pg.keyboard.press('Tab'); pg.wait_for_timeout(60); pg.fill(K('cp'), cp); pg.keyboard.press('Tab'); pg.wait_for_timeout(60)
                assert pg.input_value(K('ville')) == ville and pg.input_value(K('cp')) == cp.replace(' ', '') and pg.input_value(K('rue')) == rue
            B = pg.evaluate(LIRE); assert B['bien']['domicile'] == '12 rue des Lilas, 72000 Le Mans' and B['bien']['adresse'] == B['logements'][0]['adresse'] == '5 bis av. A, bât. C, 75014 Paris', B['bien']
            assert etroit(); pg.locator('.adresse').first.scroll_into_view_if_needed(); photo(pg, w, '4e-adresse')
            # Corriger une date : jour, mois puis année, à la suite ; fermer par Échap garde la date ; une année incomplète est refusée.
            pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); pg.evaluate("location.hash = '#etape-3'"); pg.wait_for_timeout(200)
            M = '#dlg-bien [data-bind$=".miseEnService"]'; lire = lambda: next(i for i in pg.evaluate(LIRE)['immos'] if i['designation'] == 'Mobilier')['miseEnService']
            pg.locator('#principal .bien-carte', has_text='Mobilier').click(); pg.wait_for_timeout(80); frappe(pg, M, J('15032023')); pg.keyboard.press('Escape'); pg.wait_for_timeout(150); assert lire() == '2023-03-15', lire()
            pg.locator('#principal .bien-carte', has_text='Mobilier').click(); pg.wait_for_timeout(80); frappe(pg, M, J('160423')); pg.locator('#dlg-bien [data-bind$=".valeur"]').click(); pg.wait_for_timeout(150)
            assert lire() == pg.input_value(M) == '2023-04-16' and 'quatre chiffres' in pg.locator('#toast').inner_text(), (lire(), pg.input_value(M))
            frappe(pg, M, J('12032023')); pg.locator('#dlg-bien .dlg-actions [data-fermer]').click(); pg.wait_for_timeout(150); assert lire() == '2023-03-12' and pg.locator('#dlg-bien[open]').count() == 0, lire()
            # Calendrier (pas de clavier) : tout de suite.
            pg.locator('#principal .bien-carte', has_text='Mobilier').click(); pg.wait_for_timeout(80); pg.fill(M, '2024-01-01'); pg.wait_for_timeout(120); assert lire() == '2024-01-01'; pg.keyboard.press('Escape')
            # Date effacée au clavier ; chiffre de trop ; clic sur un choix juste après une date.
            pg.evaluate("location.hash = '#etape-1'"); pg.wait_for_timeout(150); A = '[data-bind="bien.debutActivite"]'; deb = lambda: pg.evaluate(LIRE)['bien']['debutActivite']
            frappe(pg, A, J('15032023')); pg.click('label:has([data-bind="bien.courteDuree"][value=non])'); pg.wait_for_timeout(120); assert deb() == '2023-03-15' and pg.is_checked('[data-bind="bien.courteDuree"][value=non]')
            frappe(pg, A, J('15032022') + '3'); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Shift+Tab'); pg.wait_for_timeout(120); assert re.fullmatch(r'(19|20)\d\d-\d\d-\d\d', deb()), deb()
            pg.locator(A).focus(); [(pg.keyboard.press('Delete'), pg.keyboard.press('ArrowRight')) for _ in range(3)]; pg.locator('[data-bind="bien.siret"]').focus(); pg.wait_for_timeout(150); assert deb() == '' and pg.input_value(A) == '', deb()
            # Début du bail (Quittances) et « Jusqu'au » (Récurrences).
            pg.evaluate("location.hash = '#vue-quittances'"); pg.wait_for_timeout(150); G = '[data-reglage="gestion.bailDebut"]'
            if not pg.locator(G).is_visible(): pg.click('#carte-bail summary')
            frappe(pg, G, J('15032026')); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(150); assert pg.evaluate(LIRE)['gestion']['bailDebut'] == '2026-03-15' and pg.input_value(G) == '2026-03-15', pg.input_value(G)
            pg.evaluate("""() => { const k = 'lmnp-pas-a-pas:brouillon', d = JSON.parse(localStorage.getItem(k)); d.recurrences = [{ id: 'R1', active: true, libelle: 'Syndic', categorie: 'copro', frequence: 'mensuelle', debut: '2026-01-05', fin: '', variable: false, montant: 100, justif: 'aucun', dates: '', lien: '', remarque: '', jusqua: '' }]; localStorage.setItem(k, JSON.stringify(d)); }""")
            pg.reload(); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); pg.evaluate("location.hash = '#vue-recurrences'"); pg.wait_for_timeout(200)
            frappe(pg, '#rec-limite', J('15062026')); pg.click('#rec-creer'); pg.wait_for_timeout(150); assert pg.input_value('#rec-limite') == '2026-06-15' and '6 lignes' in pg.locator('#rec-creer').inner_text(), (pg.input_value('#rec-limite'), pg.locator('#rec-creer').inner_text())
            pg.click('#rec-creer'); pg.wait_for_timeout(150); assert len([l for l in pg.evaluate(LIRE)['journal'] if l['categorie'] == 'copro']) == 6
            # Journal : une caution rendue se note en « Dépense », positive à l'écran, négative au journal.
            pg.evaluate("location.hash = '#etape-5'"); pg.wait_for_timeout(150); pg.click('#ajout-journal'); pg.click('[data-nl-sens=depense]'); pg.select_option('#nl-autre', 'depot_garantie'); pg.wait_for_timeout(80)
            frappe(pg, '#nl-date', J('01092026')); assert pg.input_value('#nl-date') == '2026-09-01'; pg.fill('#nl-montant', '700'); photo(pg, w, '5-caution'); pg.locator('#form-nl button[type=submit]').click(); assert 'Caution rendue' in pg.inner_text('.dlg-confirmer'); pg.click('.dlg-confirmer .bouton.citron'); pg.wait_for_timeout(150)
            l = pg.evaluate(LIRE)['journal'][-1]; assert l['montant'] == -700 and l['libelle'] == 'Caution rendue au locataire' and l['date'] == '2026-09-01', l
            # Étape 4 : 12 mois et la banque ; la caution quitte la case 156.
            pg.evaluate("location.hash = '#etape-4'"); pg.wait_for_timeout(150); assert pg.locator('[name=pret]').count() == 0
            for i in range(12): pg.fill(f'[data-bind="emprunt.mois.{i}.capital"]', '500'); pg.keyboard.press('Tab'); pg.wait_for_timeout(25)
            pg.fill('[data-bind="emprunt.crdBanque"]', '94000'); pg.keyboard.press('Tab'); pg.wait_for_timeout(120)
            assert 'de caution rendue' in pg.locator('#principal').inner_text(); photo(pg, w, '6-emprunt'); assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            pg.evaluate("location.hash = '#etape-2'"); pg.wait_for_timeout(150); assert pg.locator('#principal [data-bind="reprise.bilan.depot"]').count() == 0; assert etroit(); bulles(pg, '#principal .postes-bilan .bulle-btn', 7); photo(pg, w, '7-etape2')
            # Montants courants lisibles en entier, même sur un petit téléphone.
            for z in ('#principal ',):
                for k in ('dispo', 'clients'): pg.fill(z + f'[data-bind="reprise.bilan.{k}"]', '123456,78'); pg.keyboard.press('Tab'); pg.wait_for_timeout(60)
                assert pg.evaluate("(z) => [...document.querySelectorAll(z + '.postes-bilan input')].every((i) => i.scrollWidth <= i.clientWidth + 1)", z), ('montant coupé', w)
            assert etroit(); pg.locator('#principal .postes-bilan').scroll_into_view_if_needed(); photo(pg, w, '8-montants')
            c.close()
        b.close()
    assert not errs, errs
    print('OK : case 156, bulles, dates, arrondi, caution')
finally:
    S.shutdown()
