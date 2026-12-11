# Lancer avec le serveur local démarré (python3 -m http.server 8080) : python3 tests/navigateur_injection.py
# Harnais : un dossier piégé dans chaque champ texte ; aucune balise injectée, aucune boîte d'alerte, aucune erreur.
import json
from playwright.sync_api import sync_playwright
P = '"><img src=x id=pwn onerror=alert(1)><svg onload=alert(2)><b id=pwn2>'
d = {"format":"lmnp-pas-a-pas","annee":2026,
 "bien":{"nom":P,"siret":P,"adresse":P,"domicile":P,"sie":P,"activite":P},
 "reprise":{"brut":1000,"amort":0,"capitaux":1000,"emprunt":0},
 "journal":[{"id":"j1","date":"2026-01-05","libelle":P,"categorie":"loyers","montant":650,"justificatif":P,"remarque":P},
            {"id":"j2","date":"2026-02-05","libelle":P,"categorie":"loyers","montant":650,"justificatif":"https://x\"><img id=pwn3 src=x>","remarque":P}],
 "immos":[{"id":"i1","designation":P,"poste":"constructions","miseEnService":"2024-01-01","valeur":1000,"duree":10,"cumulDebut":100}],
 "recurrences":[{"id":"R1","libelle":P,"categorie":"loyers","frequence":"mensuelle","debut":"2026-01-05","montant":650,"dates":P,"lien":P,"remarque":P}],
 "gestion":{"mailGestion":P,"locNom":P,"locMail":P,"bailType":P,"chargesMode":P,"irl":P},
 "liasseFaites":{P:True}}
ecrans = [f'etape-{i}' for i in range(1,8)] + ['vue-'+v for v in ['accueil','quittances','recurrences','reglages','justificatifs','formulaires','annee','categories']]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); alertes=[]; errs=[]
    pg.on('dialog', lambda dlg: (alertes.append(dlg.message), dlg.dismiss()))
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(f"localStorage.setItem('lmnp-pas-a-pas:brouillon', {json.dumps(json.dumps(d))});")
    injecte = []
    pg.goto('http://localhost:8080/app.html#etape-3'); pg.wait_for_timeout(350)
    lignes = pg.locator('table.journal tbody tr').count()
    assert lignes == 2, f'le dossier piégé doit être chargé (2 lignes attendues, {lignes} affichées)'
    assert pg.inner_text('#dossier-nom').startswith('"><img'), 'le nom piégé doit s\'afficher en texte'
    print('dossier piégé chargé : 2 lignes, nom affiché en texte')
    for e in ecrans:
        pg.goto('http://localhost:8080/app.html#'+e); pg.wait_for_timeout(350)
        n = pg.evaluate("document.querySelectorAll('#pwn,#pwn2,#pwn3,img[src=x],svg[onload]').length")
        if n: injecte.append((e,n))
    pg.goto('http://localhost:8080/app.html#etape-3'); pg.wait_for_timeout(300)
    pg.click('#ajout-journal'); pg.wait_for_timeout(200)
    n = pg.evaluate("document.querySelectorAll('#pwn,#pwn2,#pwn3,img[src=x]').length")
    if n: injecte.append(('nouvelle-ligne',n))
    print('écrans testés :', len(ecrans)+1)
    print('balises injectées :', injecte or 'aucune')
    print('alertes :', alertes or 'aucune')
    print('erreurs :', errs or 'aucune'); b.close()
