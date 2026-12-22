<?php
// Après un changement de clé (fuite de la clé privée) : refait tous les codes valables avec la clé actuelle et les renvoie.
//   php reemettre.php --essai      compte seulement
//   php reemettre.php --envoyer
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
$mode = $argv[1] ?? '';
$ids = array_keys(array_filter(commandes(), fn($c) => !empty($c['code']) && $c['etat'] !== 'rembourse'));
if ($mode === '--essai') { echo count($ids) . " code(s) à refaire.\n"; exit; }
if ($mode !== '--envoyer') { fwrite(STDERR, "Usage : php reemettre.php --essai | --envoyer\n"); exit(1); }
avec_fichier('commandes.json', function (array $l) use ($ids) {
    foreach ($ids as $id) { $l[$id]['code'] = fabriquer_code($l[$id]['reference'], $l[$id]['annee'], produits_de($l[$id])); $l[$id]['mail_le'] = $l[$id]['mail_res'] = null; }
    return $l;
});
foreach ($ids as $id) { envoyer_code((string)$id); usleep(300000); }
echo count($ids) . " code(s) refait(s).\n";
