"""Achat complet dans un vrai navigateur : appli d'essai + serveur de licence simulé. Demande PHP et Playwright.
   python3 tests/navigateur_licence.py [dossier des captures]"""
import json, os, pathlib, re, secrets, shutil, signal, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
T = pathlib.Path(tempfile.mkdtemp(prefix='nav-licence-')); PL, PA = 18471, 18472
cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
conf = dict(mode='essai', prestataire='simule', prestataire_reglages=[], produits=dict(declaration=dict(nom='Déclaration',centimes=3900,annees=[2026],detail='Toutes les cases, les formulaires PDF et le FEC.'),quittances=dict(nom='Option Quittances',centimes=1200,detail='Loyers à confirmer, envoi et suivi.')), site=f'http://127.0.0.1:{PL}', appli=f'http://127.0.0.1:{PA}/app.html', cgv='', vendeur='', expediteur='a@exemple.fr', expediteur_nom='Essai', alerte='', donnees=str(T/'d'), cle_privee=str(T/'d/cle.pem'), secret=secrets.token_hex(32), mails_dans_un_dossier=True)
(T/'c.json').write_text(json.dumps(conf)); (T/'c.php').write_text(f"<?php return json_decode(file_get_contents('{T}/c.json'), true);")
env = {**os.environ, 'LMNP_LICENCE_CONFIG': str(T/'c.php')}
cle = subprocess.run(['php', 'cles.php'], cwd=R/'serveur/licence', env=env, capture_output=True, text=True, check=True).stdout.strip()
subprocess.run(['node', 'scripts/publier.mjs', f'--essai={cle}', f"--licence={conf['site']}", f'--sortie={T}/site'], cwd=R, check=True, capture_output=True)
procs = [subprocess.Popen(['php', '-S', f'127.0.0.1:{PL}', '-t', str(R/'serveur/licence')], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL),
         subprocess.Popen([sys.executable, '-m', 'http.server', str(PA), '--bind', '127.0.0.1', '-d', str(T/'site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)]
time.sleep(1.5)
d = json.loads(subprocess.run(['node', '-e', "Promise.all([import('./js/engine.js'),import('./js/etapes.js')]).then(([{dossierVide,calculer},{valider}])=>{const d=dossierVide(2026);Object.assign(d.bien,{nom:'EXEMPLE Camille',prenom:'Camille',siret:'12345678900011',adresse:'1 rue de l Exemple',courteDuree:'non'});d.foyer.autresRevenus=30000;d.foyer.rembN1=0;d.optionSuperSimplifiee=false;d.cloture.dispo=0;d.reprise.premierReel=true;d.emprunt.aucun=true;d.saisieFinie=true;d.immos=[{id:'t',designation:'Terrain',poste:'terrains',miseEnService:'2025-01-01',valeur:1000,duree:null,cumulDebut:0}];for(let m=1;m<=12;m++)d.journal.push({id:'l'+m,date:`2026-${String(m).padStart(2,'0')}-05`,libelle:'Loyer '+m,categorie:'loyers',montant:650,justificatif:'x',remarque:''});d.logements[0].adresse=d.bien.adresse;for(const n of [1,2,3,4,5,6])if(!valider(n,d,calculer(d)))throw Error('etape '+n);console.log(JSON.stringify(d))})"], cwd=R, capture_output=True, text=True, check=True).stdout)
errs, csp = [], []
def photo(pg, nom, **k):
    if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap/f'{nom}.png'), **k)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); c = b.new_context(viewport={'width': 1300, 'height': 900}, service_workers='block'); pg = c.new_page()
        for q in [pg]: q.on('pageerror', lambda e: errs.append(str(e))); q.on('console', lambda m: csp.append(m.text) if 'Content Security' in m.text else None)
        U = f'http://127.0.0.1:{PA}/app.html'
        pg.goto(U); pg.evaluate("d=>localStorage.setItem('lmnp-pas-a-pas:brouillon',d)", json.dumps(d)); pg.goto(U+'#etape-7'); pg.reload(); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        assert pg.locator('.deblocage').count() == 1 and '•••' in pg.locator('table.grille').first.inner_text(), 'liasse masquée'
        assert pg.locator('[data-copie]').count() == 0 and pg.locator('#telecharger-fec').count() == 0 and pg.locator('#imprimer, #imprimer-haut').count() == 0
        photo(pg, '1-verrouille', full_page=True)
        pg.fill('#licence-code', 'LMNP1.faux'); pg.click('#form-licence button'); pg.wait_for_timeout(200)
        assert 'incomplet' in pg.locator('#licence-message').inner_text()
        with c.expect_page() as pop: pg.click('.deblocage a.plein')
        pay = pop.value; pay.on('console', lambda m: csp.append(m.text) if 'Content Security' in m.text else None); pay.wait_for_load_state()
        assert pg.locator('.ref-licence').inner_text() in pay.inner_text('main'), 'même référence des deux côtés'
        photo(pay, '2-choix'); pay.click('button'); assert 'Total : 39' in pay.inner_text('main'); photo(pay, '2-payer')
        pay.fill('input[name=mail]', 'camille@exemple.fr'); pay.check('input[name=cgv]'); pay.check('input[name=accord]'); pay.click('button')
        pay.click('button[value=payer]'); pay.wait_for_selector('textarea'); photo(pay, '3-code')
        code = pay.input_value('textarea'); assert re.match(r'^LMNP1\.', code), code[:20]
        pg.fill('#licence-code', '  ' + code[:70] + ' ' + code[70:] + ' '); pg.click('#form-licence button'); pg.wait_for_timeout(500)
        assert pg.locator('.deblocage').count() == 0 and pg.locator('[data-copie]').count() > 0, 'liasse ouverte'
        photo(pg, '4-debloque')
        pg.reload(); pg.wait_for_timeout(600); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        assert pg.locator('.deblocage').count() == 0, 'toujours ouverte après rechargement'
        # option Quittances, achetée ensuite, ajoutée au même dossier
        pg.goto(U+'#vue-quittances'); pg.wait_for_timeout(300)
        assert pg.locator('.deblocage').count() == 1 and pg.locator('[data-action^=q-], #form-quittance').count() == 0; photo(pg, '6-option', full_page=True)
        pg.fill('#licence-code', code); pg.click('#form-licence button'); pg.wait_for_timeout(300); assert 'déjà enregistré' in pg.locator('#licence-message').inner_text()
        with c.expect_page() as pop: pg.click('.deblocage a.plein')
        pay = pop.value; pay.wait_for_load_state(); pay.click('button'); assert 'Total : 12' in pay.inner_text('main')
        pay.fill('input[name=mail]', 'camille@exemple.fr'); pay.check('input[name=cgv]'); pay.check('input[name=accord]'); pay.click('button'); pay.click('button[value=payer]'); pay.wait_for_selector('textarea')
        pg.fill('#licence-code', pay.input_value('textarea')); pg.click('#form-licence button'); pg.wait_for_timeout(500)
        assert pg.locator('.deblocage').count() == 0 and pg.locator('[data-action=q-recu]').count() > 0, 'option ouverte'
        assert pg.evaluate("import('./js/store.js').then(m=>m.store.dossier.licences.length)") == 2, 'les deux codes sont gardés'
        pg.goto(U+'#vue-formulaires'); pg.wait_for_timeout(300); assert pg.locator('.filigrane.apercu').count() == 0
        pg.evaluate("import('./js/store.js').then(m=>m.modifier('bien.siret','12345678900029'))"); pg.wait_for_timeout(500)
        assert 'autre SIRET' in pg.locator('.deblocage').inner_text() and pg.locator('.filigrane.apercu').count() > 0, 'autre SIRET : refermée'
        photo(pg, '5-autre-siret')
        pg.evaluate("import('./js/store.js').then(m=>m.modifier('bien.siret','12345678900011'))"); pg.wait_for_timeout(500)
        assert pg.locator('.deblocage').count() == 0, 'SIRET corrigé : rouverte sans rien ressaisir'
        # mail entier collé : les deux codes d'un coup ; code d'une autre année gardé, pas effacé
        L = "import('./js/store.js').then(m=>m.store.dossier.licences)"
        deux = pg.evaluate(L); pg.evaluate("import('./js/store.js').then(m=>{m.store.dossier.licences=[];m.modifier('bien.nom','EXEMPLE C')})"); pg.wait_for_timeout(400)
        pg.fill('#licence-code', 'Bonjour, code 1 : ' + deux[0] + ' code 2 : ' + deux[1] + ' Merci'); pg.click('#form-licence button'); pg.wait_for_timeout(500)
        assert sorted(pg.evaluate(L)) == sorted(deux), 'les deux codes du mail sont pris'
        siret = lambda x: (pg.evaluate("x=>import('./js/store.js').then(m=>m.modifier('bien.siret',x))", x), pg.wait_for_timeout(500))
        ref2 = pg.evaluate("import('./js/licence.js').then(m=>m.reference('12345678900029',2026))")
        code2 = re.search(r'LMNP1\.[\w.-]+', subprocess.run(['php', 'offrir.php', ref2, '2026', 'autre@exemple.fr', 'declaration'], cwd=R/'serveur/licence', env=env, capture_output=True, text=True).stdout)
        assert code2, 'code offert'
        siret('12345678900029'); pg.fill('#licence-code', code2.group(0)); pg.click('#form-licence button'); pg.wait_for_timeout(500)
        assert pg.locator('.deblocage').count() == 0 and len(pg.evaluate(L)) == 3, 'autre SIRET débloqué, anciens codes gardés'
        siret('12345678900011'); assert pg.locator('.deblocage').count() == 0, 'retour au premier SIRET : toujours ouvert'
        b.close()
    assert not errs and not csp, (errs, csp)
    print('OK : achat, code, déblocage, rechargement et changement de SIRET.')
finally:
    for q in procs: q.send_signal(signal.SIGTERM)
    shutil.rmtree(T, ignore_errors=True)
