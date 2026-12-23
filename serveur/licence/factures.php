<?php
// Factures faites par le service : liste pour la comptabilité, et annulation d'une facture mal remplie.
//   php factures.php --liste [ANNEE]        tableau CSV (à ouvrir dans un tableur) : php factures.php --liste 2027 > factures-2027.csv
//   php factures.php --annuler NUMERO       fait un avoir, l'envoie, et l'acheteur peut redemander une facture avec le même lien.
//                                           Aucun argent n'est rendu : pour un remboursement, voir annuler.php.
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
[, $mode, $x] = array_pad($argv, 3, '');
if ($mode === '--liste' && ($x === '' || preg_match('/^\d{4}$/', $x))) {
    // Une cellule qui commence par = + - @ serait lue comme une formule par un tableur.
    $cellule = fn(string $v) => '"' . str_replace('"', '""', preg_match('/^[=+\-@\t]/', $v) && !preg_match('/^-?\d+(,\d+)?$/', $v) ? "'" . $v : $v) . '"';
    $nombre = fn(int $c) => number_format($c / 100, 2, ',', '');
    echo "\u{FEFF}" . implode(';', ['Numéro', 'Type', 'Date', 'Sur la facture', 'Commande', 'Client', 'Total HT', 'TVA', 'Total TTC', 'Envoyée le']) . "\n";
    foreach (factures() as $no => $f) {
        if ($x !== '' && date('Y', strtotime($f['le'])) !== $x) continue;
        $signe = $f['type'] === 'avoir' ? -1 : 1;
        $ttc = array_sum($f['lignes']);
        $ht = array_sum(array_map(fn($n) => $f['tva'] ? (int)round($n * 100 / (100 + $f['tva'])) : $n, $f['lignes']));
        echo implode(';', array_map($cellule, [(string)$no, $f['type'], date('d/m/Y', strtotime($f['le'])), $f['sur'] ?? '', $f['numero_commande'], $f['nom'], $nombre($signe * $ht), $nombre($signe * ($ttc - $ht)), $nombre($signe * $ttc), empty($f['mail_le']) ? '' : date('d/m/Y', strtotime($f['mail_le']))])) . "\n";
    }
    exit;
}
if ($mode === '--annuler' && isset(factures()[$x])) {
    $a = creer_avoir($x, null, 'Correction');
    if ($a === null) { fwrite(STDERR, "$x est un avoir, ou une facture déjà annulée : rien n'a changé.\n"); exit(1); }
    echo "Avoir $a fait. " . (envoyer_facture($a) ? 'Acheteur prévenu.' : 'ATTENTION : le mail n\'est pas parti, nouvel essai au prochain passage de rattrapage.php.') . "\nLien pour demander la nouvelle facture : " . lien_facture(factures()[$x]['commande']) . "\n";
    exit;
}
fwrite(STDERR, "Usage : php factures.php --liste [ANNEE] | --annuler NUMERO\n");
exit(1);
