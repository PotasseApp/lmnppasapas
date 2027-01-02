# LMNP pas à pas

**Votre déclaration, sans faux pas.**

Une appli web locale (PWA) pour faire soi-même la comptabilité et la liasse fiscale d'une location meublée non professionnelle (LMNP) au régime réel simplifié.

> Vos chiffres ne quittent jamais votre ordinateur. Tous les calculs se font dans le navigateur. Le dossier s'enregistre dans un fichier `.lmnp` que vous gardez où vous voulez.

## État : v0.45.0

Le parcours en 7 étapes fonctionne de bout en bout :

1. **Votre bien** : identité, année, option super-simplifiée, revenus du foyer (test LMP).
2. **Reprise de l'an dernier** : soldes de la liasse N−1, avec contrôle de l'équilibre du bilan d'ouverture.
3. **Biens amortis** : amortissement linéaire au prorata (jours sur 360), par composant.
4. **L'emprunt** : tableau d'amortissement mois par mois (lu dans le PDF, le fichier Excel ou le CSV de la banque, ou collé), contrôle du capital restant dû.
5. **Recettes et dépenses** : journal par catégorie, 12 loyers créés d'un coup, import des relevés bancaires (PDF, Excel, CSV, OFX, QIF), plusieurs fichiers à la fois.
6. **Vérifications** : contrôle du dossier avant de déclarer.
7. **Liasse à recopier** : cases 2033-A, B, C, D à G, 2031, 2031 bis et 2042-C-PRO, à cocher au fur et à mesure ; guide de dépôt ; fichier des écritures comptables (FEC).

Calculs couverts : limitation des amortissements (art. 39 C II du CGI) avec report sans limite de durée, fonds travaux ALUR réintégré puis déduit à l'utilisation, déficits LMNP, bilan simplifié équilibré, suivi des amortissements de l'immeuble pour la plus-value.

Le moteur est dans `js/engine.js`. Les seuils et les numéros de cases de chaque année sont dans `js/millesimes/`.

### Outils

- **Tableau de bord** : chiffres de l'année, état du dossier, prochaine étape, où en est la saisie, calendrier.
- **Récurrences** : loyers, charges et factures qui reviennent ; création des lignes sans doublon.
- **Locataire et bail** (carte de l'écran Quittances) : locataire, loyer, charges (création automatique des récurrences Loyer et Charges).
- **Justificatifs** : copie de chaque facture dans un dossier de votre ordinateur, rangée par année et catégorie.
- **La liasse en PDF** (étape 7) : 2031, 2033-A à G et trois annexes, au format des formulaires, à imprimer ou garder en PDF.
- **Année suivante** : nouveau dossier N+1 avec les soldes repris, et mise à jour des soldes d'ouverture.
- **Catégories** : l'aide-mémoire du journal.

L'aide se trouve à côté de chaque case : survolez ou touchez le **?**. La fenêtre « Nouvelle ligne » guide la saisie d'une recette ou d'une dépense. Une fois le dossier enregistré dans un fichier (Chrome, Edge), chaque modification s'y enregistre automatiquement.

### Quittances (module)

Outil « Quittances » : le bailleur prépare la quittance du mois, la vérifie et la valide. Le loyer et les charges sont rangés dans le journal sans doublon, le PDF (fabriqué dans le navigateur, `js/pdf.js`) est rangé avec les justificatifs si leur dossier est choisi. La carte « Envoyer » montre le message, joint le PDF par le partage du téléphone ou de l'ordinateur, ou ouvre la messagerie du bailleur : rien ne transite par un serveur. L'appli liste les loyers notés au journal qui attendent sa confirmation, et signale tout écart avec les Réglages avant la signature.

### Déblocage d'une déclaration (vente fermée pour l'instant)

`js/licence.js` vérifie hors ligne un code signé, lié à un SIRET et à une année. `serveur/licence/` reçoit le paiement et délivre le code ; il ne voit ni le SIRET ni les chiffres (un nom et une adresse seulement pour une facture demandée). Tant que `ouverte` vaut `false` dans `js/licence-cles.js`, rien n'est verrouillé. Essai complet : `python3 tests/navigateur_licence.py`.

### Page d'accueil

`index.html` est la page d'accueil du site : elle présente l'appli et prépare l'inscription. L'appli elle-même est `app.html` (adresse courte `/app` avec le lanceur Windows). Tant que le service d'accès n'est pas décidé, le formulaire vérifie la saisie mais n'envoie ni ne garde rien.

### Pas encore fait

- La cession d'un bien (plus-value, sortie d'immobilisation).
- La télétransmission : la liasse se recopie en ligne sur impots.gouv.fr.

## Lancer l'appli

Aucune installation ni compilation n'est nécessaire : ce sont des fichiers statiques.

**Sous Windows** : double-cliquez sur `Lancer LMNP pas a pas.bat`. L'appli s'ouvre dans le navigateur sur http://localhost:8080/app.html (la page d'accueil est sur http://localhost:8080) ; le petit serveur n'accepte que votre ordinateur. Fermez la fenêtre noire pour l'arrêter.

**Ailleurs** :

```bash
python3 -m http.server 8080 --bind 127.0.0.1
# puis ouvrir http://localhost:8080/app.html
```

`--bind 127.0.0.1` est indispensable : sans lui, ce petit serveur écoute tout le réseau local (Wi-Fi partagé compris) et liste le contenu du dossier. Ne rangez jamais vos fichiers `.lmnp` ni vos justificatifs dans le dossier de l'appli : gardez-les dans vos Documents.

Un serveur est nécessaire pour le service worker : l'appli ne marche pas hors ligne si on l'ouvre directement en `file://`.

## Mettre en ligne

GitHub sert à développer ; la production est un hébergement qui permet de poser des en-têtes de sécurité (Hébergement Web Infomaniak, Apache), sur un domaine réservé à l'appli. On ne publie jamais la racine du dépôt :

```bash
node scripts/publier.mjs --domaine=lmnp-pas-a-pas.fr
```

Ce script (Node, sans dépendance) construit `dist/` : uniquement les fichiers du site (ceux que cite `sw.js`), le `.htaccess` tiré de `deploiement/htaccess.modele`, `404.html`, `robots.txt` et un fichier `SHA256SUMS`. Ni les tests, ni les outils, ni ce README n'y figurent. Il signale ce qui reste à compléter (mentions légales, `.well-known/security.txt`). Ce n'est pas une étape de compilation : les fichiers sont copiés tels quels.

Après chaque dépôt, contrôler les en-têtes (`curl -I https://<domaine>/app.html`) : voir `SECURITY.md`.

Le numéro de version a une seule source, `package.json` ; `node scripts/version.mjs 0.9.9` le recopie dans `sw.js`, ce README et les pages.

## Tests

```bash
node --test tests/*.test.mjs
```

Aucun paquet à installer pour les tests ni pour l'appli. Seul code extérieur, copié tel quel (voir SECURITY.md) : `lib/pdfjs/`, le lecteur de PDF de Mozilla (pdf.js 6.5.438), et `lib/ocr/`, le lecteur de photos (Tesseract, tesseract.js-core 7.0.0). `npm ci --ignore-scripts && npm run lint` installe et lance ESLint (outil de développement, contrôles de sécurité statiques).

## Organisation

```
index.html            page d'accueil du site (présentation, inscription)
app.html              l'appli (page unique)
en-savoir-plus.html   ce que fait l'appli, premières questions
faq.html              toutes les questions fréquentes, avec leurs sources
securite.html         page Sécurité
mentions-legales.html mentions légales
css/app.css           charte C6 (bleu canard, citron, brume)
js/engine.js          moteur de calcul pur (aucun accès au navigateur)
js/categories.js      catégories du journal → lignes de la 2033-B
js/store.js           état, brouillon local, fichier .lmnp
js/app.js             écrans pas à pas
js/securite.js        garde-fous purs (étape de l'adresse, liens externes)
js/anti-cadrage.js    refus d'affichage dans le cadre d'une autre page
sw.js                 cache hors ligne
fonts/                Outfit (licence SIL OFL)
tests/                tests du moteur et de la sécurité (données fictives)
scripts/              publier.mjs (dossier de publication), version.mjs (numéro de version)
deploiement/          modèle de .htaccess, page 404, robots.txt
.well-known/          security.txt (à compléter)
.github/workflows/    tests à chaque poussée ; exemple de déploiement
```

## Cadre

LMNP pas à pas est un logiciel : c'est l'utilisateur qui tient sa comptabilité. L'appli explique les règles en général. Elle ne donne pas de conseil personnalisé et ne remplace pas un expert-comptable.

## Sécurité

Voir `SECURITY.md` : modèle de menace, protections en place et règles pour tout nouveau code.

## Droits

© 2026 LMNP pas à pas, tous droits réservés. Voir le fichier `LICENSE`.
