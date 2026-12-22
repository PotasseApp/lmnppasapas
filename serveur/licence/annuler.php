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
$liste = function (): void { echo "À recopier dans js/licence-cles.js, puis publier l'appli :\nannules: Object.freeze([" . implode(', ', array_map(fn($x) => "'$x'", annulations())) . "]),\n"; };
if ($id === '--liste') { $liste(); exit; }
$c = commande($id);
if ($c && $c['etat'] === 'rembourse') { echo "Commande déjà remboursée en entier, code annulé. " . (envoyer_remboursement($id) ? 'Acheteur prévenu.' : 'ATTENTION : le mail à l\'acheteur n\'est pas encore parti.') . "\n"; $liste(); exit; }
$voulus = $c ? ($p === '' ? produits_de($c) : lire_produits($p)) : [];
$rendus = $reste = [];
// Tout se décide et s'écrit d'un coup, sous verrou : si le nouveau code ne peut pas être fabriqué, rien ne change.
if ($c) avec_fichier('commandes.json', function (array $l) use ($id, $voulus, &$rendus, &$reste) {
    $x = $l[$id] ?? null;
    if (!$x || $x['etat'] === 'rembourse' || !$voulus || array_diff($voulus, produits_de($x)) || (empty($x['code']) && !in_array($x['etat'], ['renonce', 'a_verifier'], true))) return $l;
    if (empty($x['code'])) $voulus = produits_de($x);   // jamais servie : elle se rembourse en entier
    $reste = empty($x['code']) ? [] : array_values(array_diff(produits_de($x), $voulus));
    if (!empty($x['code'])) $x['annules'] = array_values(array_unique([...($x['annules'] ?? []), id_du_code($x['code'])]));
    if ($reste) { $x['code'] = fabriquer_code($x['reference'], $x['annee'], $reste); $x['mail_le'] = $x['mail_res'] = null; } else $x['etat'] = 'rembourse';
    $x['rembourses'] = array_values(array_unique([...($x['rembourses'] ?? []), ...$voulus]));
    $rendus = $voulus;
    $l[$id] = noter_remboursement($x, $voulus, $reste);
    return $l;
});
if (!$rendus) { fwrite(STDERR, "Commande inconnue ou sans code, ou produit absent de cette commande.\nUsage : php annuler.php COMMANDE [produits] | --liste\n"); exit(1); }
echo 'Remboursé : ' . noms_produits($rendus) . '. ' . (envoyer_remboursement($id) ? "Acheteur prévenu.\n" : "ATTENTION : le mail à l'acheteur n'est pas parti, nouvel essai au prochain passage de rattrapage.php.\n");
if ($reste) { envoyer_code($id); echo 'Nouveau code pour : ' . noms_produits($reste) . "\n"; }
$liste();
