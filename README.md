# LMNP pas à pas

**La compta de votre meublé, étape par étape.**

Une appli web locale (PWA) pour faire soi-même la comptabilité et la liasse fiscale d'une location meublée non professionnelle (LMNP) au régime réel simplifié.

> Vos chiffres ne quittent jamais votre ordinateur. Tous les calculs se font dans le navigateur. Le dossier s'enregistre dans un fichier `.lmnp` que vous gardez où vous voulez.

## État : première ébauche (v0.1.0)

Le parcours en 7 étapes fonctionne de bout en bout :

1. **Votre bien** : identité, année, option super-simplifiée, revenus du foyer (test LMP).
2. **Reprise de l'an dernier** : soldes de la liasse N−1, avec contrôle de l'équilibre du bilan d'ouverture.
3. **Recettes et dépenses** : journal par catégorie, et création des 12 loyers en un clic.
4. **L'emprunt** : tableau d'amortissement mois par mois, contrôle du capital restant dû.
5. **Biens amortis** : amortissement linéaire au prorata (jours sur 360), par composant.
6. **Vérifications** : environ 25 contrôles, avec un état Prêt, À revoir ou Bloquant.
7. **Liasse à recopier** : cases 2033-A, B, C, D à G, 2031, 2031 bis et 2042-C-PRO, à cocher au fur et à mesure.

Calculs couverts : limitation des amortissements (art. 39 C II du CGI) avec report sans limite de durée, fonds travaux ALUR réintégré puis déduit à l'utilisation, déficits LMNP, bilan simplifié équilibré, suivi des amortissements de l'immeuble pour la plus-value.

Le moteur (`js/engine.js`) reprend les formules du classeur de référence audité. Il retrouve exactement une liasse réelle déposée : résultat comptable, résultat fiscal, bilan et plafond 39 C.

### Pas encore fait

- Les récurrences (charges qui reviennent chaque mois ou chaque trimestre).
- Les justificatifs joints : pour l'instant, on note seulement le nom du fichier.
- Le PDF au format des formulaires officiels : pour l'instant, on passe par l'impression du navigateur.
- Le passage à l'année suivante (reprise automatique des soldes de clôture).
- L'import d'un relevé bancaire.
- La cession d'un bien (plus-value, sortie d'immobilisation).

## Lancer l'appli

Aucune installation ni compilation n'est nécessaire : ce sont des fichiers statiques.

```bash
python3 -m http.server 8080
# puis ouvrir http://localhost:8080
```

Pour la mettre en ligne, n'importe quel hébergement statique convient (GitHub Pages, Infomaniak…). Un serveur est nécessaire pour le service worker : l'appli ne marche pas hors ligne si on l'ouvre directement en `file://`.

## Tests

```bash
node --test tests/engine.test.mjs
```

## Organisation

```
index.html            page unique
css/app.css           charte C6 (bleu canard, citron, brume)
js/engine.js          moteur de calcul pur (aucun accès au navigateur)
js/categories.js      catégories du journal → lignes de la 2033-B
js/store.js           état, brouillon local, fichier .lmnp
js/app.js             écrans pas à pas
sw.js                 cache hors ligne
fonts/                Outfit et Atkinson Hyperlegible (licence SIL OFL)
tests/                tests du moteur (données fictives)
```

## Cadre

LMNP pas à pas est un logiciel : c'est l'utilisateur qui tient sa comptabilité. L'appli explique les règles en général. Elle ne donne pas de conseil personnalisé et ne remplace pas un expert-comptable.
