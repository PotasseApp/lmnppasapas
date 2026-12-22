<?php
// Code offert (testeur, partenaire, geste commercial, SIRET corrigé après l'achat).
//   php offrir.php REFERENCE ANNEE adresse@mail "motif"
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
[, $r, $a, $mail, $motif] = array_pad($argv, 5, '');
$reference = lire_reference($r);
if ($reference === '' || !annee_ok((int)$a) || !mail_valide($mail) || trim($motif) === '') { fwrite(STDERR, "Usage : php offrir.php REFERENCE ANNEE adresse@mail \"motif\"\n"); exit(1); }
$id = bin2hex(random_bytes(16));
avec_fichier('commandes.json', function (array $l) use ($id, $reference, $a, $mail, $motif) {
    $l[$id] = ['etat' => 'paye', 'offert' => mb_substr($motif, 0, 200), 'reference' => $reference, 'annee' => (int)$a, 'mail' => $mail, 'centimes' => 0, 'paiement' => null, 'cree_le' => date('c'), 'accord_le' => null, 'code' => fabriquer_code($reference, (int)$a), 'mail_le' => null];
    return $l;
});
envoyer_code($id);
echo commande($id)['code'] . "\n";
