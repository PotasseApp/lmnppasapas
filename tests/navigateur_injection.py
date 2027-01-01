# Harnais navigateur (Playwright, Chromium sans affichage) : un dossier piégé dans chaque champ de texte libre.
#
#   python3 -m http.server 8080 --bind 127.0.0.1 &        (dans le dossier de l'appli)
#   python3 tests/navigateur_injection.py                  (ou : … navigateur_injection.py http://127.0.0.1:8781)
#
# Le harnais ÉCHOUE (code de sortie 1, liste des problèmes) s'il constate, sur l'un des écrans :
#   - une balise ou un attribut injecté dans la page ;
#   - une boîte de dialogue (alert, confirm, prompt) ou un script injecté qui s'exécute ;
#   - une erreur JavaScript, y compris avec une adresse piégée (#etape-8, #etape-9…) ;
#   - une violation de la politique de sécurité du contenu (CSP) ;
#   - une requête vers une autre origine.
# Il piège les champs de texte libre. Les identifiants, les dates et l'année sont aussi piégés ici, mais leur
# protection est leur format, contrôlé à la lecture (tests/securite*.test.mjs).
import json
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080').rstrip('/')
CLE = 'lmnp-pas-a-pas:brouillon'

# Sort d'un attribut à guillemets doubles, puis d'un attribut à guillemets simples, puis d'un bloc de texte.
P = '"><img src=x id=pwn onerror=alert(1)><svg onload=alert(2)><b id=pwn2>'
P1 = "'><img src=x id=pwn4 onerror=alert(4)>"
P2 = '</title></textarea></script><script id=pwn5>window.__pwn=1</script>'
T = P + P1 + P2

d = {"format": "lmnp-pas-a-pas", "version": 1, "annee": 2026,
     "bien": {"nom": T, "prenom": T, "siret": T, "adresse": T, "domicile": T, "sie": T, "activite": T},
     "reprise": {"brut": 1000, "amort": 0, "capitaux": 1000, "emprunt": 0},
     # Seuil piégé : fait apparaître le bandeau d'avis (construit sans innerHTML).
     "foyer": {"autresRevenus": 30000, "seuilLMP": 999999999},
     "categoriesPerso": [{"id": "P1", "nom": "<img src=x onerror=alert(1)>", "base": "loyers"}, {"id": "P2", "nom": "\"><svg onload=alert(2)>", "base": "entretien"}], "habitudes": [{"h": T, "c": T}],
     "journal": [{"id": "j1", "date": "2026-01-05", "libelle": T, "categorie": "loyers", "perso": "P1", "montant": 650, "justificatif": T, "remarque": T},
                 {"id": "j2", "date": "2026-02-05", "libelle": T, "categorie": "loyers", "montant": 650, "justificatif": "https://x\"><img id=pwn3 src=x>", "remarque": T},
                 {"id": P, "date": P, "libelle": "identifiant et date piégés", "categorie": P, "montant": 1, "ref": P}],
     "immos": [{"id": "i1", "designation": T, "poste": "constructions", "miseEnService": "2024-01-01", "valeur": 1000, "duree": 10, "cumulDebut": 100},
               {"id": P1, "designation": "identifiant piégé", "poste": P, "miseEnService": P, "valeur": 1, "duree": 1}],
     "recurrences": [{"id": "R1", "libelle": T, "categorie": "loyers", "frequence": "mensuelle", "debut": "2026-01-05", "montant": 650, "dates": T, "lien": T, "remarque": T},
                     {"id": P, "libelle": "identifiant piégé", "categorie": "loyers", "frequence": "dates", "debut": "2026-01-05", "montant": 1, "dates": T}],
     "gestion": {"mailGestion": T, "locNom": T, "locMail": T, "bailType": T, "chargesMode": T, "irl": T, "loyerHC": 650, "charges": 50, "jourPaiement": 5},
     "quittances": [{"id": P, "mois": "2026-01", "loyer": 650, "charges": 50, "paiement": "2026-01-05", "emise": "2026-01-06", "lignes": ["j1"], "fichier": T}],
     "liasseFaites": {T: True},
     T: {"cle": "inattendue"}}

ECRANS = [f'etape-{i}' for i in range(1, 8)] + ['vue-' + v for v in ['accueil', 'quittances', 'recurrences', 'reglages', 'justificatifs', 'formulaires', 'annee', 'categories']]
ADRESSES_PIEGEES = ['etape-0', 'etape-8', 'etape-9', 'etape-10', 'vue-inconnue', 'etape-3"><img src=x id=pwn6>', "vue-accueil'onmouseover=alert(7)"]
INJECTE = "document.querySelectorAll('#pwn,#pwn2,#pwn3,#pwn4,#pwn5,#pwn6,img[src=x],svg[onload],script:not([src]),[onerror],[onload],[onmouseover]').length"

problemes = []


def controler(pg, ou):
    n = pg.evaluate(INJECTE)
    if n:
        problemes.append(f'{ou} : {n} élément(s) injecté(s) dans la page')
    if pg.evaluate('window.__pwn === 1'):
        problemes.append(f'{ou} : un script injecté s\'est exécuté')


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    alertes, errs, csp, externes = [], [], [], []
    pg.on('dialog', lambda dlg: (alertes.append(dlg.message), dlg.dismiss()))
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: csp.append(m.text) if ('Content Security Policy' in m.text or 'Refused to' in m.text) else None)
    pg.on('request', lambda r: externes.append(r.url) if not (r.url.startswith(BASE) or r.url.startswith('blob:') or r.url.startswith('data:')) else None)
    pg.add_init_script(f"localStorage.setItem({json.dumps(CLE)}, {json.dumps(json.dumps(d))});")

    pg.goto(BASE + '/app.html#etape-5')
    pg.wait_for_timeout(350)
    lignes = pg.locator('table.journal tbody tr:not(.jt-mois-tr)').count()
    if lignes != 3:
        problemes.append(f'le dossier piégé doit être chargé (3 lignes attendues, {lignes} affichées)')
    if '"><img' not in pg.inner_text('#dossier-nom'):
        problemes.append('le nom piégé doit s\'afficher en texte')
    if pg.locator('#avis-zone .avis').count() < 1:
        problemes.append('le bandeau d\'avis (seuil piégé) doit s\'afficher')
    print(f'dossier piégé chargé : {lignes} lignes, nom affiché en texte')

    for e in ECRANS:
        pg.goto(BASE + '/app.html#' + e)
        pg.wait_for_timeout(350)
        if pg.locator('#principal h1').count() < 1:
            problemes.append(f'{e} : écran vide')
        controler(pg, e)
        if e == 'vue-recurrences':
            pg.locator('[data-action=recOuvrir]').first.click()
            controler(pg, 'fenêtre d\'une récurrence')
            pg.keyboard.press('Escape')

    # États atteints par un geste : fenêtre « Nouvelle ligne », aperçu de quittance, fenêtres du bandeau.
    pg.goto(BASE + '/app.html#etape-5')
    pg.wait_for_timeout(300)
    pg.click('#ajout-journal')
    pg.wait_for_timeout(200)
    controler(pg, 'nouvelle-ligne')
    pg.keyboard.press('Escape')   # referme la fenêtre : changer de « # » ne recharge pas la page
    pg.goto(BASE + '/app.html#vue-quittances')
    pg.reload()
    pg.wait_for_timeout(300)
    pg.select_option('#q-mois', '2026-03')
    pg.click('#form-quittance button[type=submit]')
    pg.wait_for_timeout(250)
    if pg.locator('.q-apercu').count() != 1:
        problemes.append('aperçu de quittance non affiché')
    controler(pg, 'aperçu de quittance')
    pg.click('#btn-confid')
    pg.wait_for_timeout(150)
    controler(pg, 'fenêtre « Ce que ce navigateur garde »')

    # Adresses piégées : ni écran vide, ni erreur, ni injection.
    for a in ADRESSES_PIEGEES:
        pg.goto(BASE + '/app.html#' + a)
        pg.reload()
        pg.wait_for_timeout(350)
        if pg.locator('#principal h1').count() < 1:
            problemes.append(f'adresse #{a} : écran vide')
        controler(pg, 'adresse #' + a)

    n_ecrans = len(ECRANS) + 4 + len(ADRESSES_PIEGEES)
    if alertes:
        problemes.append(f'boîte(s) de dialogue : {alertes[:3]}')
    if errs:
        problemes.append(f'erreur(s) JavaScript : {errs[:3]}')
    if csp:
        problemes.append(f'violation(s) de la CSP : {csp[:3]}')
    if externes:
        problemes.append(f'requête(s) vers une autre origine : {externes[:3]}')
    b.close()

print('écrans et états testés :', n_ecrans)
print('boîtes de dialogue :', len(alertes), '| erreurs JavaScript :', len(errs), '| violations CSP :', len(csp), '| requêtes externes :', len(externes))
if problemes:
    print(f'ÉCHEC : {len(problemes)} problème(s)')
    for x in problemes:
        print(' -', x)
    sys.exit(1)
print('OK : aucune balise injectée, aucune boîte de dialogue, aucune erreur, aucune violation de CSP.')
