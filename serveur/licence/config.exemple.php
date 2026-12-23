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
    // Ce qui se vend, prix en centimes (39 € = 3900). Le montant payé est relu à chaque notification : un autre montant
    // ne donne pas de code. Ajouter une option = ajouter une ligne ici ET dans js/licence-cles.js (même nom, même prix).
    // annees : années en vente, quand les formulaires officiels sont parus et vérifiés. Sans « annees » : toutes les années.
    'produits'        => [
        'declaration' => ['nom' => 'Déclaration', 'centimes' => 3900, 'annees' => [2026], 'detail' => 'Toutes les cases, les formulaires PDF et le FEC de l\'année. Corrections comprises.'],
        'quittances'  => ['nom' => 'Option Quittances', 'centimes' => 1200, 'detail' => 'Loyers à confirmer, quittances en PDF, envoi au locataire et suivi, pour toute l\'année.'],
    ],
    // Adresse de ce service, sans « / » final.
    'site'            => 'https://licence.lmnp-pas-a-pas.fr',
    // Adresse de l'appli et des conditions de vente (obligatoire en production).
    'appli'           => 'https://lmnp-pas-a-pas.fr/app.html',
    'cgv'             => '',
    // Vendeur affiché sur la page de paiement et dans le mail (nom, adresse, SIRET).
    'vendeur'         => '',
    // TVA comprise dans les prix, en %. Sert aux totaux de l'admin quand « facture » est vide.
    'tva'             => 20,
    // Factures demandées par les acheteurs.
    //   []  : le vendeur (ou la coopérative) les fait lui-même. La demande lui arrive par mail à l'adresse « alerte ».
    //   Sinon le service les numérote et les envoie. À remplir AVEC l'accord de la coopérative, qui a peut-être déjà ses
    //   propres numéros :
    //   ['prefixe' => 'LMNP-', 'vendeur' => ['Nom', 'Forme et capital', 'Adresse', 'SIREN …, RCS …', 'TVA FR…'],
    //    'tva' => 20, 'mention_tva' => '', 'mentions' => []]
    //   Sans TVA : 'tva' => 0, 'mention_tva' => 'TVA non applicable, art. 293 B du CGI'.
    'facture'         => [],
    // Médiateur de la consommation (nom, adresse, site). Obligatoire en production.
    'mediateur'       => '',
    // Boîte qui envoie les mails : une adresse du domaine, avec un mot de passe créé pour ce service.
    // Chez Infomaniak : mail.infomaniak.com, port 465. L'expéditeur doit être cette même adresse.
    'smtp'            => ['hote' => 'mail.infomaniak.com', 'port' => 465, 'utilisateur' => 'licence@lmnp-pas-a-pas.fr', 'mot_de_passe' => 'A_REMPLACER'],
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
