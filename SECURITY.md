# Sécurité de LMNP pas à pas

L'appli manipule des données fiscales et personnelles : identité, adresse, SIRET, revenus, emprunt, nom et adresse du locataire. La règle de base : **ces données ne quittent jamais l'ordinateur de l'utilisateur.** Aucun serveur ne les reçoit ; il n'y a ni compte, ni cookie, ni mesure d'audience.

Ce document dit ce qui protège l'utilisateur, **et ce qui ne le protège pas**.

## Ce que l'appli garde, et où

| Où | Quoi | À savoir |
| --- | --- | --- |
| Fichier `.lmnp` choisi par l'utilisateur | Le dossier complet, en clair (JSON), ou chiffré si l'utilisateur a choisi un mot de passe | C'est la référence. Sans mot de passe, il n'est ni chiffré ni signé : qui modifie le fichier modifie les chiffres. |
| Stockage du navigateur (`localStorage`) | Une copie de travail du dossier, **en clair, seulement si la personne coche la case** (vide au départ depuis la v0.40.1) | Lisible par toute personne qui utilise ce navigateur, par une extension, et par toute autre page servie à la même adresse. Elle se coupe par « Ordinateur partagé ? », puis « Ne rien garder dans ce navigateur ». |
| Stockage du navigateur (IndexedDB) | L'accès au dossier des justificatifs, s'il a été choisi (Chrome, Edge) | Pas les fichiers eux-mêmes. Non mémorisé en mode « ne rien garder ». |
| Cache du service worker | Les fichiers de l'appli, pour le mode hors ligne | Jamais de donnée du dossier. |
| Dossier des téléchargements, dossier des justificatifs | Fichiers `.lmnp`, quittances PDF, justificatifs copiés | Hors de portée de l'appli : « Tout effacer maintenant » ne les supprime pas. |

## Modèle de menace

| Menace | Protection en place | Limite |
| --- | --- | --- |
| Fuite des données vers Internet | Aucune requête réseau depuis l'appli et les mentions légales : politique de sécurité du contenu (CSP) `connect-src 'none'`, polices locales, aucune ressource externe (le lecteur de PDF et le lecteur de photos sont servis avec l'appli). Le service worker ne met en cache que les fichiers de sa liste, sous son propre préfixe de cache. | La CSP ne bloque pas une sortie par navigation (lien, `mailto:`). « Quittances → Envoyer » ouvre la messagerie de l'utilisateur, à son initiative. |
| Fichier `.lmnp` piégé (reçu par courriel, téléchargé, préparé par un tiers) | Un seul lecteur de fichier (`lireFichierDossier` dans `js/store.js`) : 5 Mo au plus, quel que soit l'écran ; version du format contrôlée ; chaque champ reconstruit selon le schéma (`normaliser`) ; retours à la ligne et caractères invisibles retirés ; dates réelles seulement ; clés `__proto__`, `constructor` et `prototype` rejetées ; listes plafonnées, le surplus étant annoncé. Les seuils légaux (23 000 €, 20 000 €, 500 €) viennent de l'appli, jamais du fichier. Les récurrences « dates choisies » ne peuvent plus figer le calcul. | Le fichier **est** la comptabilité : des montants faux mais plausibles ne sont pas détectables. L'appli signale ce qu'elle a écarté ou corrigé ; elle ne certifie pas l'origine du fichier. |
| Fichier `.lmnp` lu par un tiers (ordinateur prêté, clé USB, sauvegarde en ligne) | Mot de passe facultatif (`js/chiffre.js`) : AES-256-GCM, clé tirée par PBKDF2-SHA-256 (600 000 tours, sel de 16 octets), vecteur neuf à chaque enregistrement, en-tête authentifié. Clé non exportable, en mémoire seulement. Aucune copie de travail dans le navigateur. | Mot de passe faible ou oublié ; anciens fichiers en clair ; justificatifs et PDF non chiffrés ; ordinateur infecté pendant l'utilisation. |
| Injection de code HTML ou JavaScript (XSS) | Toute donnée du dossier passe par `esc()` avant d'entrer dans du HTML, identifiants compris. CSP sans script ni style en ligne (`script-src 'self'`, `style-src 'self'`). Chaque écriture `innerHTML` est relue et comptée ; un test échoue si une nouvelle apparaît, ESLint (`no-unsanitized`) l'interdit hors de ces fichiers. | Discipline manuelle : pas de Trusted Types (proposé, non appliqué). |
| Écriture hors des champs prévus | `modifier()` n'écrit que dans les champs liés par l'interface (liste `CHEMINS_MODIFIABLES`), avec un texte, un nombre ou un booléen, et ne remplace jamais un objet du dossier. Le tableau des récurrences ne modifie que ses douze colonnes. | — |
| Justificatif piégé (SVG, HTML renommé en .pdf) | SVG refusé à l'ajout. À l'ouverture, le type est déterminé par la signature du contenu (PDF, JPEG, PNG, GIF, WebP), jamais par le nom ; tout le reste est téléchargé, jamais affiché dans l'origine de l'appli. Chemins sans `..`. 10 Mo au plus. | La signature ne détecte pas un fichier polyglotte ; le type imposé empêche son exécution comme page. |
| Lien dangereux présenté comme un justificatif | Seuls les liens `https://` sans identifiant dans l'adresse sont reconnus. Avant d'ouvrir : confirmation qui montre le site réellement visé. Ouverture en `noopener noreferrer`. | L'utilisateur peut accepter : le message lui rappelle de ne jamais saisir ses identifiants sur une page ouverte depuis un dossier. |
| Quittance ou courriel détournés par un fichier | Le destinataire venu d'un fichier est montré et validé avant d'ouvrir la messagerie ; adresse recontrôlée et encodée (aucun en-tête injectable). L'aperçu montre la phrase exacte qui sera signée et avertit si un nom contient des chiffres, un montant ou une phrase. | — |
| Ordinateur partagé | « Ordinateur partagé ? » (bandeau) ou menu Dossier, « Ordinateur partagé… » : mode « Ne rien garder dans ce navigateur », et « Tout effacer maintenant », qui retire la copie de travail, les réglages et l'accès au dossier des justificatifs, puis recharge la page. | Les fichiers enregistrés sur l'ordinateur restent. La copie de travail n'est gardée que si la personne coche la case. Une copie déjà présente avant la v0.40.1 est gardée jusqu'au prochain choix. |
| Deux onglets, ou une autre page à la même adresse | Un bandeau prévient dès qu'un autre onglet de l'appli s'ouvre, écrit la copie de travail ou l'efface. Toutes les clés portent le préfixe `lmnp-pas-a-pas:`. | Le dernier onglet qui écrit l'emporte. Une autre page servie à la même adresse peut lire et remplacer la copie de travail : **l'appli doit avoir une adresse (origine) pour elle seule**. |
| Suppression par un clic détourné ou malheureux | Confirmation avant de supprimer une ligne ou un bien, puis bouton « Annuler » pendant dix secondes. | — |
| Intégration dans un autre site (clickjacking) | En ligne : en-têtes `Content-Security-Policy: frame-ancestors 'none'` et `X-Frame-Options: DENY` (modèle `deploiement/htaccess.modele`). Dans le navigateur : la page reste masquée et `js/app.js` refuse de démarrer si elle est affichée dans un cadre. Lanceur Windows : mêmes en-têtes. | Les en-têtes dépendent de l'hébergeur : à contrôler après chaque mise en ligne (`curl -I`). GitHub Pages ne permet aucun en-tête. |
| Lien piégé vers l'appli | L'étape lue dans l'adresse est bornée de 1 à 7 ; une vue inconnue ramène à l'étape 1. Aucune donnée ne figure jamais dans une adresse. | — |
| Serveur local | Lanceur Windows : écoute uniquement `localhost`, refuse les appels extérieurs, lecture seule, liste blanche d'extensions, scripts et outils jamais servis, en-têtes de sécurité ; si le port est déjà pris, le navigateur n'est ouvert que si la réponse porte la signature du lanceur. Ailleurs : la commande documentée porte `--bind 127.0.0.1`. | Le lanceur n'a pas été exécuté sous Windows depuis ces modifications. Tout programme servi un jour sur le même port partage le stockage du navigateur. |
| Publication compromise (compte, dépôt ou hébergement) | Publication par liste blanche (`scripts/publier.mjs`) avec empreintes SHA-256 ; intégration continue en lecture seule, actions épinglées ; exemple de déploiement manuel, sous environnement protégé. | Celui qui peut publier peut remplacer le code servi à tous les utilisateurs au chargement suivant : aucune technique côté navigateur ne l'empêche. La protection est l'accès au dépôt et à l'hébergeur (double authentification, approbation manuelle). |

## Ce qui n'est pas fait (choix du propriétaire)

- **Chiffrement de la copie de travail** : non appliqué. Un dossier protégé par un mot de passe n'a tout simplement pas de copie de travail.
- **Copie de travail coupée par défaut** : elle reste active tant que l'utilisateur ne la coupe pas.
- **Mise à jour proposée plutôt qu'immédiate** : le service worker prend la main dès qu'une nouvelle version est publiée (`skipWaiting`).
- **Intégrité du fichier `.lmnp` sans mot de passe** : ni empreinte ni signature.
- **Accès payant** : un verrou écrit dans le code servi au navigateur serait contournable ; à décider avant toute mise en vente.

## Règles pour tout nouveau code

1. **Aucune donnée du dossier ne sort de l'ordinateur.** Pas de `fetch` vers l'extérieur, ni d'outil d'analyse, ni de police ou de script hébergé ailleurs. `app.html` garde `connect-src 'none'`.
   Seule exception, hors de l'appli : la page d'accueil (`index.html`, `connect-src 'self'`) envoie le formulaire d'inscription (prénom, nom, adresse électronique, accord pour la lettre d'information) au service d'inscription de notre propre domaine (`serveur/inscription/`). Aucune donnée du dossier n'y passe ; le prénom et le nom sont confiés à l'appli par `sessionStorage` (une clé préfixée, lue une fois puis effacée).
2. **Toute donnée de l'utilisateur ou d'un fichier passe par `esc()`** avant d'entrer dans du HTML, identifiants compris ; sinon `textContent`. Jamais d'`eval`, de `new Function`, de `document.write` ni de gestionnaire `on…=` dans le HTML.
3. **Tout ce qui vient de l'extérieur est reconstruit, pas copié** : fichiers `.lmnp` (par `lireFichierDossier`, jamais autrement), copie de travail, justificatifs. Schéma, longueurs maximales, listes de valeurs permises, tailles plafonnées.
4. **Une règle fiscale (seuil, taux) ne se lit jamais dans le fichier** : elle vient du code.
5. **Pas d'attribut `style` ni de script en ligne** : la CSP les bloque, et c'est voulu. La balise `meta` de chaque page et l'en-tête de `deploiement/htaccess.modele` se modifient ensemble (un test les compare).
6. **Un fichier de l'utilisateur ne s'affiche jamais dans l'origine de l'appli**, sauf PDF et images reconnus à leur contenu.
7. **Le stockage du navigateur ne passe que par `js/store.js`**, sous le préfixe `lmnp-pas-a-pas:`.
8. **Une action qui détruit demande une confirmation.**
9. **Aucune donnée réelle dans le dépôt** : tests, captures et exemples utilisent des données fictives.
10. **Chaque correction de sécurité s'accompagne d'un test** (`tests/securite*.test.mjs`) qui échoue sans elle.
11. **Aucune dépendance d'exécution installée, aucune étape de construction.** Deux bibliothèques, copiées dans le dépôt : `lib/ocr/` (voir « Lecture des photos » plus bas) et `lib/pdfjs/` (pdf.js de Mozilla, 6.5.438, version « legacy »), pour lire le PDF du prêt. Elle n'est chargée qu'au choix d'un PDF, travaille dans un « worker », ne lit que le texte (ni affichage, ni police installée, ni script, ni requête), et ses fichiers sont comparés à une empreinte par `tests/pdf-tableau.test.mjs`. Fichier de 15 Mo et 80 pages au plus, 45 secondes au plus. **À surveiller** : les alertes de sécurité de pdf.js (versions antérieures à 6.2.108 : CVE-2026-16633). Mise à jour : `npm pack pdfjs-dist@X`, copier `legacy/build/pdf.min.mjs` et `pdf.worker.min.mjs` en `.js`, changer version et empreintes dans le test. Deux décodeurs d'images du même paquet (`wasm/*_nowasm_fallback.js`, en JavaScript malgré le nom du dossier) servent aux PDF des scanners de bureau. Les outils de développement restent en `devDependencies`, versions exactes.

## Lecture des photos (reconnaissance de caractères)

`js/lecture-image.js` lit les photos de factures et les PDF scannés avec Tesseract (`lib/ocr/`, tesseract.js-core 7.0.0 et modèle français, copiés tels quels, empreintes vérifiées par `tests/lecture-image.test.mjs`). Aucune image, aucun texte ne quitte l'ordinateur.

- **Un fil à part, et lui seul, exécute du WebAssembly.** Tesseract est un programme WebAssembly ; la politique de l'appli (`script-src 'self'`) le refuse, et elle ne change pas. Un « worker » chargé depuis un fichier du site a sa propre politique, celle envoyée avec ce fichier : `deploiement/htaccess.modele` (bloc `<Files "ocr-ouvrier.js">`) et le lanceur Windows donnent à `js/ocr-ouvrier.js` `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'`. `'wasm-unsafe-eval'` permet de compiler un module WebAssembly, pas d'exécuter du texte comme du code (`'unsafe-eval'` reste refusé partout). Pour tout le reste, ce fil a moins de droits que les pages : ni image, ni style, ni autre fil.
- **Ce que ce droit ouvre.** `connect-src 'self'` lui sert à prendre le moteur et le modèle sur notre site. Il ne peut joindre aucun autre site. L'image qu'il reçoit est une grille de gris ; il rend des mots, traités ensuite comme tout texte venu de l'extérieur (`esc()`, `textContent`).
- **Image piégée.** Le décodage de la photo est celui du navigateur ; Tesseract ne reçoit que des pixels bruts (jamais le fichier), dans la mémoire fermée du WebAssembly. Une faille de Tesseract ou de Leptonica y resterait enfermée : au pire, un texte faux ou une panne. Délai maximum, puis le fil est arrêté.
- **Sans cette règle** (autre hébergeur qui impose une politique sans elle), la lecture des photos répond « panne » et l'appli continue avec le nom du fichier.
- **À surveiller** : les alertes de sécurité de Tesseract et de Leptonica. Mise à jour : `npm pack tesseract.js-core@X`, copier les deux moteurs `-lstm` et `-simd-lstm` (`.js` et `.wasm`), changer les empreintes du test, relancer `tests/navigateur_ocr.py` dans les trois navigateurs.

## Tests

```bash
node --test tests/*.test.mjs
```

- `tests/securite.test.mjs` : fichiers piégés, identifiants, pollution des objets internes, justificatifs.
- `tests/securite-durcissement.test.mjs` : garde-fous (blocage par les récurrences, seuils, version, textes, étape de l'adresse, suppression, état des écrans, liens, destinataire, chemins modifiables).
- `tests/securite-stockage.test.mjs` : effacement complet, second onglet, mode « ne rien garder » (navigateur simulé).
- `tests/securite-service-worker.test.mjs` : `sw.js` exécuté dans un faux environnement de service worker.
- `tests/securite-hebergement.test.mjs` : CSP des pages et de l'en-tête, encadrement, publication, version, intégration continue, lanceur.
- `tests/lecture-image.test.mjs` : copies exactes de `lib/ocr/`, droit WebAssembly limité à un seul fichier.
- `tests/navigateur_ocr.py` : lecture de photos inventées avec les en-têtes de production (Chromium, Firefox, WebKit) ; échoue à la moindre requête hors du site ou violation de la CSP, et vérifie que sans la règle du fil rien ne s'exécute.
- `tests/navigateur_injection.py` : harnais Playwright (non lancé par `npm test`). Il charge un dossier piégé, visite les quinze écrans et la fenêtre « Nouvelle ligne », et **échoue** (code de sortie 1) s'il trouve une balise injectée, une boîte de dialogue, une erreur JavaScript ou une violation de la CSP. Il piège les champs de texte libre ; les identifiants, les dates et l'année, eux, sont contrôlés par leur format à la lecture (tests unitaires).

```bash
python3 -m http.server 8080 --bind 127.0.0.1 &
python3 tests/navigateur_injection.py
```

## Mise en ligne

La production n'est pas servie depuis la racine du dépôt : `node scripts/publier.mjs --domaine=<domaine>` construit `dist/` (liste blanche, `.htaccess`, `SHA256SUMS`). Les en-têtes de sécurité sont à contrôler après chaque dépôt.

## Signaler un problème de sécurité

L'adresse de signalement sera publiée ici et sur la page Sécurité du site avant l'ouverture du service. En attendant, ne publiez pas le détail d'une faille dans un ticket public.

## Interface admin du service de vente

`serveur/licence/admin.php` est le seul écran qui montre des adresses mail d'acheteurs. Le code est public : la protection ne repose donc sur aucun secret du dépôt.

- L'admin n'existe pas tant que l'accès n'est pas créé en SSH. Mot de passe (empreinte bcrypt) et code du téléphone (TOTP, RFC 6238) à usage unique.
- 10 essais par heure et par connexion, 100 en tout ; une session à la fois, fermée après 20 minutes sans activité et 4 heures en tout ; cookie `HttpOnly`, `Secure`, `SameSite=Strict`, dont seule l'empreinte est gardée.
- Chaque formulaire porte un jeton lié à la session, et l'origine est vérifiée. Un code du téléphone est redemandé pour un remboursement, une adresse corrigée, une facture annulée, un code offert et un message à tous.
- Aucun script dans la page (`default-src 'none'`), tout texte est échappé, aucun code de déblocage n'est affiché.
- Chaque connexion prévient le vendeur par mail ; les actions sont notées un an, sans donnée personnelle.
- Limite connue : qui prend le contrôle du serveur ou de l'hébergement contourne tout cela. Le compte de l'hébergeur doit avoir une double authentification.
