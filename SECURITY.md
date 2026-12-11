# Sécurité — LMNP pas à pas

L'appli manipule des données fiscales et personnelles : identité, adresse, SIRET, revenus, emprunt. La règle de base : **ces données ne quittent jamais l'ordinateur de l'utilisateur.**

## Modèle de menace

| Menace | Protection en place |
| --- | --- |
| Fuite des données vers Internet | Aucune requête réseau : CSP `connect-src 'self'`, polices locales, aucune bibliothèque externe, aucun outil de mesure d'audience. Le service worker ne met en cache que les fichiers de l'appli, jamais les données. |
| Fichier `.lmnp` piégé (reçu par mail, téléchargé) | Lecture stricte (`normaliser` dans `js/store.js`). Chaque champ est reconstruit selon le schéma (type, longueur, format, listes de valeurs). Identifiants contrôlés et sans doublon. Clés `__proto__`, `constructor` et `prototype` rejetées. Taille limitée à 5 Mo. Nombre de lignes plafonné. |
| Injection de code HTML ou JavaScript (XSS) | Toute donnée de l'utilisateur passe par `esc()` avant d'entrer dans le HTML. La CSP interdit tout script inline ou externe (`script-src 'self'`) et tout style inline. Le harnais de test injecte du HTML piégé dans chaque champ, sur les 15 écrans. |
| Pollution des objets internes | `modifier()` ne suit que des propriétés propres du dossier, refuse les clés internes et ne crée jamais de nouveau champ. |
| Justificatif piégé (SVG, HTML renommé en .pdf) | SVG refusé à l'ajout. À l'ouverture, le type est déterminé par la signature du contenu (PDF, JPEG, PNG, GIF, WebP), jamais par le nom. Tout le reste est téléchargé, jamais affiché dans l'origine de l'appli. Chemins sans `..`. 10 Mo au plus. |
| Liens dangereux (`javascript:`, `data:`) | Seuls les liens `https://` s'ouvrent, en `noopener`. |
| Ordinateur partagé | Menu Dossier, puis « Effacer de ce navigateur » : supprime la copie de travail locale. Le fichier `.lmnp` reste là où l'utilisateur l'a mis. |
| Serveur local du lanceur Windows | Écoute uniquement `localhost`, refuse les appels qui ne viennent pas de l'ordinateur, lecture seule (GET, HEAD), liste blanche d'extensions, pas de remontée de dossier, scripts du lanceur jamais servis. En-têtes : CSP, `nosniff`, `X-Frame-Options: DENY`, `no-referrer`, `Permissions-Policy`. |
| Intégration dans un autre site (clickjacking) | `frame-ancestors 'none'` et `X-Frame-Options: DENY` côté serveur. À reprendre sur l'hébergement en ligne. |

## Règles pour tout nouveau code

1. **Aucune donnée du dossier ne sort de l'ordinateur.** Pas de `fetch` vers l'extérieur, ni d'outil d'analyse, ni de police ou de script hébergé ailleurs. Le futur serveur de paiement ne reçoit que l'adresse mail.
2. **Toute donnée de l'utilisateur ou d'un fichier passe par `esc()`** avant d'entrer dans du HTML. Jamais de `innerHTML` avec une valeur non échappée, jamais d'`eval`, de `new Function` ou de gestionnaire `on…=` dans le HTML.
3. **Tout ce qui vient de l'extérieur est reconstruit, pas copié** : fichiers `.lmnp`, justificatifs, presse-papiers. Il faut un schéma, des longueurs maximales, des listes de valeurs permises et des tailles plafonnées.
4. **Pas d'attribut `style` ni de script inline** : la CSP les bloque, et c'est voulu.
5. **Un fichier de l'utilisateur ne s'affiche jamais dans l'origine de l'appli**, sauf PDF et images reconnus à leur contenu.
6. **Aucune donnée réelle dans le dépôt**, qui est public : tests, captures et exemples utilisent des données fictives.
7. **Chaque correction de sécurité s'accompagne d'un test** dans `tests/securite.test.mjs`.

## Tests

```bash
node --test tests/*.test.mjs
```

`tests/securite.test.mjs` couvre les fichiers piégés, les identifiants, la pollution des objets internes et les justificatifs. Le harnais navigateur (injection sur chaque écran) se lance avec Playwright.

## Signaler un problème

Écrivez à l'adresse de contact du site (à venir) plutôt que d'ouvrir un ticket public.
