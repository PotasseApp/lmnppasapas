# Service de licence (paiement et code de déblocage)

Six pages PHP, sans base de données ni dépendance. Le service connaît une adresse mail, un paiement, une référence
de déclaration et une année ; un nom et une adresse seulement si l'acheteur demande une facture. Il ne reçoit **jamais** le
SIRET, les chiffres de la déclaration ni le fichier `.lmnp`.

## Le parcours
1. À l'étape 7, l'appli calcule une référence à partir du SIRET et de l'année, et ouvre
   `payer.php`.
2. L'acheteur choisit ses produits, voit le total, donne son adresse mail et paie sur la page du prestataire.
3. Le prestataire prévient `notification.php`. Le service **relit le paiement chez le prestataire**, puis signe un code.
4. Le code s'affiche sur `retour.php` et part par mail. L'acheteur le colle dans l'appli, qui le vérifie hors ligne.
5. `perdu.php` renvoie le code à l'adresse du paiement, et à elle seule.
6. Le lien de `retour.php` expire : 24 heures après le paiement, ou 30 jours tant que le mail du code n'est pas parti.

Un code vaut pour un SIRET et une année, corrections comprises. Il porte la liste des produits achetés ; un dossier peut
garder plusieurs codes (la déclaration, puis une option achetée plus tard).

## Produits et options
Le catalogue est dans `config.php` (`produits`) et, à l'identique, dans `js/licence-cles.js` : un test compare les deux.
- Changer un prix : les deux fichiers, puis les pages qui le citent (`index.html`, `faq.html`, `en-savoir-plus.html`, `conditions.html`) : un test les compare.
- Offre de lancement (`lancement`) : prix réduit jusqu'au soir de la date, heure de Paris. Le passage au prix normal est automatique, sur le
  serveur, dans l'appli et sur l'accueil. Une commande commencée avant minuit garde son prix. Ensuite, retirer la phrase des pages.
- Rendre une option gratuite : la retirer des deux. L'appli l'ouvre alors à tout le monde. C'est le cas des quittances.
- Ouvrir une nouvelle année : ajouter l'année dans `annees` de la déclaration, dans les deux, **après** avoir vérifié les
  formulaires officiels dans l'appli. Avant cela, `payer.php` refuse la vente. Une option sans `annees` reste ouverte.
- Ajouter une option : une ligne dans chacun, puis `estPayant()` et `construireAcces()` dans l'appli.

Aucun abonnement : rien n'est renouvelé ni prélevé automatiquement.

## Fichiers
| Fichier | Rôle |
|---|---|
| `payer.php`, `retour.php`, `notification.php`, `perdu.php` | les pages publiques |
| `renoncer.php` | « Renoncer au contrat ici » : rétractation en ligne, avec accusé de réception daté |
| `facture.php` | « Demander une facture », ouverte par le lien signé du mail de confirmation |
| `facturation.php`, `factures.php` | numéros, PDF, avoirs ; liste pour la comptabilité et annulation d'une facture |
| `prevenir.php`, `modeles/` | message à tous les acheteurs (erreur, règle qui change), et ses deux modèles |
| `admin.php`, `acces-admin.php`, `admin-creer.php` | l'interface admin, sa protection, la création de l'accès |
| `messagerie.php` | envoi par lots, partagé par `prevenir.php`, `admin.php` et `rattrapage.php` |
| `annuler.php` | après un remboursement : annule le code, renvoie un code pour ce qui reste payé |
| `retractations.php` | enregistrement des rétractations, accusés, messages au vendeur, calcul du délai |
| `courrier.php` | mails (texte, mise en page, pièce jointe) et envoi par une boîte du domaine |
| `conditions.pdf` | conditions jointes au mail, fabriquées par `scripts/conditions-pdf.mjs` |
| `simulateur.php`, `prestataires/simule.php` | faux paiement, pour les essais ; refusé en production |
| `prestataires/<nom>.php` | **le seul fichier à écrire** pour brancher un vrai prestataire (interface `Prestataire` de `lib.php`) |
| `cles.php` | crée la clé, affiche la clé publique à copier dans `js/licence-cles.js` |
| `rattrapage.php` | tâche planifiée : sert les paiements dont la notification s'est perdue |
| `offrir.php` | code offert, ou refait après une correction de SIRET |
| `reemettre.php` | refait tous les codes après un changement de clé |

## Installer une version d'essai
1. Créer un site séparé (`licence-essai.…`), protégé par un mot de passe, et y copier ce dossier.
2. Copier `config.exemple.php` en `config.php` et le remplir (`mode` : `essai`). Données et clé **en dehors** du dossier web.
3. En SSH : `php cles.php`. Garder la clé publique affichée.
4. `node scripts/publier.mjs --essai=CLE_PUBLIQUE --licence=https://licence-essai.…` construit l'appli d'essai.
5. Planifier `php rattrapage.php` toutes les 10 minutes.

## Ouvrir la vente
1. Écrire `prestataires/<nom>.php`, indiquer `page_paiement` dans `prestataire_reglages` (sinon le navigateur bloque la
   redirection vers la banque), puis refaire les essais avec le mode test du prestataire.
2. Nouveau site, nouveau `secret`, **nouvelle clé** : rien n'est commun avec la version d'essai.
3. `config.php` : `mode` `production`, `cgv`, `vendeur`, `mediateur`, `alerte`, `smtp`. Le service refuse de démarrer s'il en manque un,
   ou si les conditions jointes contiennent encore un champ à compléter (`node scripts/conditions-pdf.mjs` après chaque changement).
4. Dans `js/licence-cles.js` : la clé publique, l'adresse, `ouverte: true`. Monter la version et publier.
5. Payer une fois avec sa propre carte, vérifier le mail, puis se rembourser.

## Sécurité
- Un code n'est délivré qu'après relecture du paiement : état payé, montant exact, euros, bonne commande.
- Un paiement donne un seul code et un seul mail, même si la notification arrive dix fois.
- Double clic, retour en arrière ou notification en retard : l'acheteur retombe sur le même paiement
  pendant 30 minutes. Au-delà, un nouveau paiement est créé après relecture du premier. Une déclaration payée
  deux fois avec deux adresses différentes est signalée au vendeur, pour remboursement.
- Rien n'est vendu si la clé manque. Une notification sans commande connue, un montant inattendu ou un mail qui ne part
  pas déclenchent une alerte.
- Clé privée hors du site et hors de GitHub (`*.pem` est ignoré). En garder une copie hors ligne : sans elle, plus de vente.
- Clé volée : la remplacer (`cles.php` après avoir déplacé l'ancienne), publier l'appli avec la nouvelle clé seulement,
  puis `reemettre.php --envoyer`. Les anciens codes ne marchent plus pour débloquer.
- Limites connues : un code remboursé fonctionne jusqu'à ce que l'acheteur rouvre l'appli en ligne avec la liste à jour ; hors connexion, il marche encore ; quelqu'un qui modifie le
  code de l'appli peut contourner le verrou. Un SIRET est un numéro public : la référence ne le montre pas, mais on peut
  la recalculer à partir de lui. Elle se traite donc comme une donnée personnelle.

- `payer.php` dit « déjà payée » à qui connaît à la fois l'adresse mail et le SIRET de l'acheteur. C'est voulu : éviter de
  faire payer deux fois passe avant. Dix essais par heure et par connexion.

## Données gardées
`commandes.json` : adresse mail, référence, année, montant, dates, code. Une copie est faite chaque jour, même sans vente, dans
`copies/` (effacée après 14 jours). Si le fichier est vide, abîmé ou absent, le service s'arrête au lieu de repartir de zéro : remettre
la dernière copie. Prévoir aussi une sauvegarde hors de l'hébergement. Les commandes jamais payées sont effacées au
bout de 30 jours ; celles dont le montant ne correspond pas restent, à l'état `a_verifier`. Les ventes sont
effacées 10 ans après la fin de leur année (à confirmer avec la coopérative), les alertes envoyées au bout d'un an.

## Interface admin
`admin.php` : ce qui demande une action, les ventes et leurs totaux, les factures, les rétractations, le message aux acheteurs,
un code offert. Elle n'existe pas tant que l'accès n'est pas créé, en SSH : `php admin-creer.php` (mot de passe, puis clé à taper
dans l'application de codes du téléphone). Mot de passe oublié, téléphone perdu ou doute : relancer la même commande.
- Deux secrets pour entrer, 10 essais par heure, une seule session, fermée après 20 minutes sans rien faire et 4 heures en tout.
- Un code du téléphone est redemandé pour un remboursement, une adresse corrigée, une facture annulée, un code offert et un
  message à tous. Chaque connexion prévient l'adresse `alerte`. Les actions sont notées un an (`admin-journal.json`).
- Elle ne rend pas l'argent et ne change ni les prix, ni les clés : cela reste chez le prestataire, dans `config.php` et en SSH.
- Protection de plus, conseillée : dans `.htaccess`, limiter `admin.php` à vos adresses IP si elles sont fixes.
- L'envoi d'un message lancé ici part par `rattrapage.php`, 100 mails par passage.

## Factures
Deux façons, selon le réglage `facture` de `config.php`. **À décider avec la coopérative** : c'est elle qui vend, elle a donc
peut-être déjà sa façon de numéroter.
- `[]` : la demande (nom, adresse, achat) arrive par mail à l'adresse `alerte`. Le vendeur fait la facture et l'envoie. Un
  remboursement rappelle qu'un avoir est à faire.
- Rempli : le service numérote, fait le PDF et l'envoie. Un remboursement fait l'avoir et l'envoie tout seul.
  `php factures.php --liste 2027 > factures-2027.csv` pour la comptabilité.

Une facture faite ne se modifie pas. Nom mal écrit : `php factures.php --annuler NUMERO` fait un avoir, et l'acheteur en redemande
une avec le même lien. `factures.json` ne repart jamais de zéro : abîmé ou disparu, le service s'arrête (copies dans `copies/`).
En essai, les numéros commencent par `ESSAI-` et le PDF porte « sans valeur ».

À vérifier avec la coopérative : le taux de TVA, les mentions du vendeur, et la facture électronique si l'acheteur est assujetti
à la TVA.

## Prévenir les acheteurs
Pour une erreur de l'appli, un formulaire modifié ou une règle qui change la déclaration achetée. Pas pour la publicité : les
acheteurs n'ont pas donné leur accord pour cela.
1. Copier un modèle de `modeles/` et remplacer chaque passage entre crochets (l'outil refuse d'envoyer s'il en reste).
2. `php prevenir.php message.txt --essai vous@exemple.fr --annee 2026` : relire le mail reçu.
3. Lancer la commande affichée, avec le nombre d'acheteurs. Interrompue, elle reprend où elle s'était arrêtée.

## Pas encore fait
Le vrai prestataire (à voir avec Let's Co-Up) et les champs à compléter des conditions de vente.

## Paiement reçu avec un montant inattendu

La commande passe à l'état `a_verifier`, un mail part à l'adresse `alerte`, et l'acheteur lit « Ne payez pas de nouveau ».
Regardez le paiement chez le prestataire, puis choisissez :

- rembourser depuis le compte du prestataire : l'acheteur peut alors recommencer ;
- ou donner le code : `php offrir.php REFERENCE ANNEE adresse@mail "montant vérifié" declaration`, avec la même adresse mail.

## Mails
Envoyés par une boîte du domaine, avec son mot de passe (`smtp` dans `config.php`). Chez Infomaniak : créer l'adresse, puis un mot
de passe réservé à ce service ; serveur `mail.infomaniak.com`, port 465. La fonction `mail()` de PHP n'est pas utilisée : elle y
est désactivée par défaut et limitée. Un mail qui ne part pas est réessayé par `rattrapage.php`, et le vendeur est prévenu.

## Rétractation et remboursement
1. L'acheteur passe par `renoncer.php`. Il reçoit l'accusé ; le vendeur reçoit la demande, l'achat concerné, le dernier jour du
   délai et la commande à lancer. Une demande est toujours enregistrée ; un mail en panne est réessayé par `rattrapage.php`.
2. Si le droit est ouvert : rembourser chez le prestataire, sous 14 jours.
3. `php annuler.php COMMANDE quittances` (ou sans produit pour tout) : l'acheteur est prévenu, un nouveau code part pour ce qu'il
   garde. Un remboursement total signalé par le prestataire fait la même chose tout seul.
4. Recopier la ligne affichée dans `js/licence-cles.js` (`annules`), monter la version et publier : l'ancien code est refusé
   dès que l'acheteur rouvre l'appli avec une connexion.

Données ajoutées : `factures.json` et `factures/` (nom, adresse, achat ; effacés 10 ans après la fin de l'année),
`messages.json` (messages envoyés, sans adresse lisible ; effacé après un an), `retractations.json` (nom, adresse mail, référence donnée, produits, dates ; effacé après 5 ans) et
`conditions/` (versions acceptées). Les identifiants des codes annulés sont dans `commandes.json`, sans donnée personnelle
dans la liste publiée.
