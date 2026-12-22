<?php
// Copiez ce fichier en « config.php » (même dossier) et remplissez-le.
// config.php ne doit JAMAIS être mis sur GitHub : il est dans .gitignore.
return [
    // 'essai' : paiement simulé, codes d'essai refusés par la version publique. 'production' : vraies ventes.
    'mode'            => 'essai',
    // Prestataire de paiement : nom d'un fichier du dossier prestataires/ ('simule' pour les essais).
    'prestataire'     => 'simule',
    // page_paiement : début de l'adresse où le prestataire fait payer (ex. 'https://payer.prestataire.fr/').
    // Obligatoire en production : le navigateur n'accepte la redirection que vers cette adresse.
    'prestataire_reglages' => ['page_paiement' => ''],
    // Prix en centimes (39 € = 3900) : relu à chaque notification, un autre montant ne donne pas de code.
    'prix_centimes'   => 3900,
    // Adresse de ce service, sans « / » final.
    'site'            => 'https://licence.lmnp-pas-a-pas.fr',
    // Adresse de l'appli et des conditions de vente (obligatoire en production).
    'appli'           => 'https://lmnp-pas-a-pas.fr/app.html',
    'cgv'             => '',
    // Vendeur affiché sur la page de paiement et dans le mail (nom, adresse, SIRET).
    'vendeur'         => '',
    'expediteur'      => 'licence@lmnp-pas-a-pas.fr',
    'expediteur_nom'  => 'LMNP pas à pas',
    // Adresse prévenue en cas d'anomalie (paiement sans code, montant inattendu, remboursement).
    'alerte'          => '',
    // Données et clé privée, EN DEHORS du dossier web public.
    'donnees'         => '/home/clients/A_REMPLACER/donnees-licence',
    'cle_privee'      => '/home/clients/A_REMPLACER/donnees-licence/cle-privee.pem',
    // Secret : 64 caractères aléatoires. Générez-le avec : php -r "echo bin2hex(random_bytes(32));"
    'secret'          => 'A_REMPLACER_PAR_64_CARACTERES_ALEATOIRES',
];
