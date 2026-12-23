<?php
// Code offert (testeur, partenaire, geste commercial, SIRET corrigé après l'achat).
//   php offrir.php REFERENCE ANNEE adresse@mail "motif" [declaration,quittances]
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
[, $r, $a, $mail, $motif, $p] = array_pad($argv, 6, '');
$produits = lire_produits($p === '' ? 'declaration' : $p);
$reference = lire_reference($r);
if ($reference === '' || !annee_ok((int)$a) || !mail_valide($mail) || trim($motif) === '' || !$produits) { fwrite(STDERR, "Usage : php offrir.php REFERENCE ANNEE adresse@mail \"motif\" [produits]\n"); exit(1); }
echo commande(offrir_code($reference, (int)$a, $mail, $motif, $produits))['code'] . "\n";
