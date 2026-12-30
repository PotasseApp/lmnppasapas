"""Relevé de compte et tableau de prêt en Excel (.xlsx, .xls), dans l'appli. Fichiers inventés (tests/tableur).
Lancer : python3 tests/navigateur_excel.py [chromium|firefox|webkit] [dossier pour les captures]"""
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; SORTIE = sys.argv[2] if len(sys.argv) > 2 else None; errs, dehors = [], []
F = lambda n: f'{R}/tests/tableur/{n}'
with sync_playwright() as p:
    b = getattr(p, MOTEUR).launch()
    for w, h in ((1300, 850), (390, 780), (320, 640)):
        pg = b.new_context(viewport={'width': w, 'height': h}, service_workers='block').new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver' not in str(e) else None); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('request', lambda r: dehors.append(r.url) if '127.0.0.1' not in r.url and not r.url.startswith(('data:', 'blob:')) else None)
        def photo(n):
            if SORTIE: pg.wait_for_timeout(150); pg.screenshot(path=f'{SORTIE}/excel-{MOTEUR}-{w}-{n}.png')
        tient = lambda d: pg.evaluate("(d) => { const x = document.getElementById(d); return x.scrollWidth <= x.clientWidth; }", d)
        def etape(n): pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-{n}'); pg.wait_for_timeout(300); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        etape(5); pg.click('#import-releve'); assert 'Excel' in pg.inner_text('#rel-depot-texte') and '.xlsx' in pg.get_attribute('#rel-fichier', 'accept') and '.xls,' in pg.get_attribute('#rel-fichier', 'accept')
        for nom in ('releve.xlsx', 'releve.xls', 'lo-releve.xls'):
            pg.set_input_files('#rel-fichier', F(nom)); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000)
            t = pg.inner_text('#rel-contenu'); assert '1 234,56' in t.replace('\u202f', ' ').replace('\u00a0', ' ') and 'Relevé' in t, t[:500]; assert tient('dlg-releve'); photo('releve'); pg.click('#rel-retour')
        # Deux feuilles avec des opérations : la question est posée, et la feuille choisie est lue.
        for nom in ('deux-comptes.xlsx', 'deux-comptes.xls'):
            pg.set_input_files('#rel-fichier', F(nom)); pg.wait_for_selector('#rel-feuilles:not([hidden])'); q = pg.locator('#rel-feuilles')
            assert 'Laquelle' in q.inner_text() and q.locator('button').all_inner_texts() == ['Compte courant (6 opérations)', 'Livret A (1 opération)'], q.inner_text(); assert tient('dlg-releve'); photo('feuilles')
            q.locator('button', has_text='Livret A').click(); pg.wait_for_selector('#rel-recap:not([hidden])'); t = pg.inner_text('#rel-contenu'); assert 'LIVRET' in t.upper() and 'EDF' not in t, t[:400]; pg.click('#rel-retour'); assert not q.is_visible()
        # Refus : une phrase, et la fenêtre reste prête.
        pg.set_input_files('#rel-fichier', F('vide.xls')); pg.locator('#rel-erreur', has_text='est vide').wait_for(timeout=5000)
        # Plusieurs fichiers d'un coup : réunis, et les opérations communes ne comptent qu'une fois ; deux feuilles : à choisir seul.
        pg.set_input_files('#rel-fichier', [F('releve.xlsx'), F('releve.xls')]); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000)
        t = pg.locator('#rel-contenu').text_content(); assert '2 fichiers' in t and 'en double' in t, t[:500]; assert tient('dlg-releve'); photo('deux-fichiers'); pg.click('#rel-retour')
        pg.set_input_files('#rel-fichier', [F('releve.xlsx'), F('deux-comptes.xls')]); pg.locator('#rel-erreur', has_text='choisissez-le seul').wait_for(timeout=5000)
        # Un CSV à en-tête de banque et libellé sur deux lignes, et un QIF.
        pg.set_input_files('#rel-fichier', [{'name': 'ca.csv', 'mimeType': 'text/csv', 'buffer': 'Compte n° 0;\nSolde au 31/03/2026 1 034,56 €\nDate;Libellé;Débit euros;Crédit euros;\n05/03/2026;"VIREMENT\nLOCATAIRE FICTIF";;650,00;\n'.encode('cp1252')},
            {'name': 'b.qif', 'mimeType': 'application/qif', 'buffer': b'!Type:Bank\nD12/03/2026\nT-45.20\nPENERGIE FICTIVE\n^\n'}]); pg.wait_for_selector('#rel-recap:not([hidden])')
        t = pg.locator('#rel-contenu').text_content(); assert 'LOCATAIRE FICTIF' in t and '650,00' in t and '45,20' in t, t[:500]; pg.click('#rel-retour')
        # Jusqu'au journal.
        pg.set_input_files('#rel-fichier', F('releve.xls')); pg.wait_for_selector('#rel-recap:not([hidden])')
        if pg.locator('#rel-accepter').count(): pg.click('#rel-accepter')
        while pg.locator('.rel-op [data-rel=non]').count() and pg.locator('#rel-valider').is_disabled(): pg.locator('.rel-op [data-rel=non]').first.click()
        pg.click('#rel-valider'); pg.wait_for_timeout(300); assert not pg.locator('#dlg-releve').evaluate('d => d.open'), pg.inner_text('#rel-erreur-valider')
        assert pg.evaluate("document.body.textContent.replace(/\\s/g, ' ').includes('800,00')")
        # Étape 4 : le tableau du prêt.
        etape(4)
        for nom in ('pret.xlsx', 'pret.xls'):
            pg.click('#coller-emprunt')
            pg.set_input_files('#emp-fichier', F(nom)); pg.wait_for_selector('#emp-recap:not([hidden])', timeout=20000)
            t = pg.inner_text('#emp-contenu').replace('\u202f', ' ').replace('\u00a0', ' '); assert '6 157,50' in t and '1 640,48' in t, t[:600]; assert tient('dlg-emprunt'); photo('pret'); pg.evaluate("document.getElementById('dlg-emprunt').close()")
        pg.context.close()
    b.close()
assert not errs, errs[:3]
assert not dehors, dehors[:3]
print(f'Excel : relevé, feuilles, refus, prêt, sur trois tailles, tout est bon ({MOTEUR}) ; aucune requête extérieure.')
