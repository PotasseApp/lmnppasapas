# Service d'inscription (à installer sur l'hébergement Infomaniak)

Le site lui-même reste statique. Seul ce petit service, en PHP, reçoit le formulaire « Créer mon accès »,
envoie le mail de bienvenue et gère la lettre d'info. Il ne reçoit **jamais** les chiffres des dossiers.

## Ce qu'il fait
- `inscription.php` : reçoit prénom, nom, mail, accord CGU, accord lettre d'info ; envoie le mail de bienvenue.
- `confirmer.php` : confirmation de la lettre d'info (double accord : case cochée **et** clic dans le mail).
- `desinscrire.php` : se désinscrire de la lettre, ou supprimer toutes ses données ; gère la désinscription
  « en un clic » des messageries (Gmail, Outlook…).
- `contact.php` : reçoit la page « Nous écrire » (problème technique ou avis) et l'envoie dans la boîte `contact` de `config.php` ; il suffit de répondre au mail. Rien n'est gardé sur le serveur.
- `nettoyer.php` : tâche planifiée, une fois par jour ; efface ce qui a dépassé sa durée (celles de `confidentialite.html`).
- `smtp.php` : envoi des mails par la boîte du domaine (la fonction `mail()` de PHP n'est pas utilisée).
- `envoyer-lettre.php` : envoi de la lettre d'info, **en ligne de commande seulement** (SSH).

## Sécurité
- Accepte seulement les envois venant de votre site (liste `origines`), en POST, de moins de 2 Ko.
- Anti-robots : champ piège invisible, formulaire rempli en moins de 2,5 s ignoré, 5 inscriptions par heure et par connexion.
- Un seul mail de bienvenue par adresse et par 24 h : personne ne peut s'en servir pour inonder une boîte.
- Aucune donnée du formulaire n'entre dans les en-têtes des mails (pas d'injection possible).
- Même réponse que l'adresse soit déjà inscrite ou non (on ne révèle pas qui est inscrit).
- Liens des mails signés (HMAC) : impossibles à deviner ; un clic est nécessaire pour confirmer ou se désinscrire.
- Les IP ne sont jamais gardées en clair ; données dans un dossier **hors du site public**, fichiers en 0600.
- `.htaccess` bloque l'accès direct à `lib.php`, `config.php`, `smtp.php`, `nettoyer.php`, `envoyer-lettre.php` et aux fichiers de données.

## Installation (une fois le domaine chez Infomaniak)
1. Créer une adresse d'envoi sur le domaine (ex. `bonjour@lmnp-pas-a-pas.fr`) et la boîte `contact@lmnp-pas-a-pas.fr`, qui reçoit les messages de « Nous écrire », et activer SPF/DKIM dans le Manager.
2. Copier le dossier `inscription/` à la racine du site (à côté de `index.html`).
3. Copier `config.exemple.php` en `config.php`, le remplir (dont `smtp`, avec un mot de passe créé pour ce service), et générer le secret :
   `php -r "echo bin2hex(random_bytes(32));"`
4. Créer le dossier des données **en dehors** du dossier web (chemin `donnees` de `config.php`).
5. Dans `index.html`, mettre `<meta name="lmnp-inscription" content="/inscription/inscription.php">`.
   Et dans `contact.html` : `<meta name="lmnp-contact" content="/inscription/contact.php">`. Tant que c'est vide, la page dit que rien n'est parti.
6. Planifier `php nettoyer.php` une fois par jour.
7. Tester : s'inscrire avec sa propre adresse, confirmer la lettre, se désinscrire.

## Envoyer une lettre d'info
Fichier texte : 1re ligne = sujet, une ligne vide, puis le texte (`{prenom}` est remplacé).
```
php envoyer-lettre.php lettre.txt --essai vous@exemple.fr   # relire d'abord
php envoyer-lettre.php lettre.txt --envoyer
```

## À mettre à jour dans les mentions légales
Données collectées (prénom, nom, mail), finalité (accès, lettre d'info si accord), durée de conservation,
droit d'accès et d'effacement (lien de chaque mail, ou par mail à l'adresse de contact).
