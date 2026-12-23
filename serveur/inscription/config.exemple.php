<?php
// Copiez ce fichier en « config.php » (même dossier) et remplissez-le.
// config.php ne doit JAMAIS être mis sur GitHub : il est dans .gitignore.
return [
    // Adresse d'envoi : une boîte de votre domaine créée chez Infomaniak (ex. bonjour@lmnp-pas-a-pas.fr)
    'expediteur'      => 'bonjour@lmnp-pas-a-pas.fr',
    'expediteur_nom'  => 'LMNP pas à pas',
    // Boîte qui reçoit les messages de la page « Nous écrire » (problèmes techniques et avis). À créer aussi chez Infomaniak
    'contact'         => 'contact@lmnp-pas-a-pas.fr',
    // Boîte qui envoie les mails : la même adresse, avec un mot de passe créé pour ce service.
    // Chez Infomaniak : mail.infomaniak.com, port 465.
    'smtp'            => ['hote' => 'mail.infomaniak.com', 'port' => 465, 'utilisateur' => 'bonjour@lmnp-pas-a-pas.fr', 'mot_de_passe' => 'A_REMPLACER'],
    // Adresse du site (sans « / » final) : sert aux liens des mails
    'site'            => 'https://lmnp-pas-a-pas.fr',
    // Dossier des données, EN DEHORS du dossier web public (ex. /home/clients/xxxx/donnees-lmnp)
    'donnees'         => __DIR__ . '/../../../donnees-lmnp',
    // Secret : 64 caractères aléatoires. Générez-le avec : php -r "echo bin2hex(random_bytes(32));"
    'secret'          => 'A_REMPLACER_PAR_64_CARACTERES_ALEATOIRES',
    // Sites autorisés à envoyer le formulaire (le vôtre seulement)
    'origines'        => ['https://lmnp-pas-a-pas.fr', 'https://www.lmnp-pas-a-pas.fr'],
    // Limites anti-abus
    'max_par_heure_ip' => 5,      // inscriptions par heure et par connexion
    'max_contact_heure' => 40,    // messages « Nous écrire » par heure, toutes connexions confondues
    'delai_mail_h'     => 24,     // un seul mail de bienvenue par adresse et par 24 h
];
