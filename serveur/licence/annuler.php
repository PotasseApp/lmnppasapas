<?php
// Annule un code après un remboursement (rétractation, geste commercial). À lancer APRÈS avoir remboursé chez le prestataire.
//   php annuler.php COMMANDE [quittances]     sans produit : toute la commande
//   php annuler.php --liste                   ligne à recopier dans js/licence-cles.js
// Le code est vérifié hors ligne : il cesse de fonctionner quand l'appli publiée connaît la liste, et que l'acheteur
// rouvre l'appli avec une connexion. S'il reste un produit payé, un nouveau code est envoyé pour lui.
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
[, $id, $p] = array_pad($argv, 3, '');
$liste = function (): void { echo 'annules: Object.freeze([' . implode(', ', array_map(fn($x) => "'$x'", array_keys(annulations()))) . "]),\n"; };
if ($id === '--liste') { $liste(); exit; }
$c = commande($id);
$produits = $c ? ($p === '' ? produits_de($c) : lire_produits($p)) : [];
if (!$c || empty($c['code']) || $c['etat'] === 'rembourse' || !$produits || array_diff($produits, produits_de($c))) { fwrite(STDERR, "Commande inconnue, sans code, déjà annulée, ou produit absent de cette commande.\nUsage : php annuler.php COMMANDE [produits] | --liste\n"); exit(1); }
$reste = array_values(array_diff(produits_de($c), $produits));
annuler_code($c['code']);
avec_fichier('commandes.json', function (array $l) use ($id, $produits, $reste) {
    $x = &$l[$id];
    $x['rembourses'] = array_values(array_unique(array_merge($x['rembourses'] ?? [], $produits)));
    if ($reste) { $x['code'] = fabriquer_code($x['reference'], $x['annee'], $reste); $x['mail_le'] = null; } else $x['etat'] = 'rembourse';
    return $l;
});
$ok = envoyer_blocs($c['mail'], 'Votre remboursement', [['p', 'Bonjour,'], ['p', 'Nous avons remboursé : ' . noms_produits($produits) . " {$c['annee']}. Selon votre banque, la somme arrive sous quelques jours."],
    ['p', 'Le code correspondant est annulé.' . ($reste ? ' Vous recevez un nouveau code pour ce que vous gardez (' . noms_produits($reste) . ') : collez-le dans l\'appli à la place de l\'ancien.' : '') . ' Votre fichier et vos chiffres restent à vous.']]);
if ($reste) envoyer_code($id);
echo ($ok ? "Mail de remboursement envoyé.\n" : "ATTENTION : le mail de remboursement n'est pas parti.\n") . ($reste ? 'Nouveau code envoyé pour : ' . noms_produits($reste) . "\n" : '') . "À recopier dans js/licence-cles.js, puis publier l'appli :\n";
$liste();
