<?php
// Crée la paire de clés. La clé privée reste sur le serveur ; la clé publique affichée se copie dans js/licence-cles.js.
//   php cles.php              crée la clé si elle n'existe pas, sinon affiche seulement la clé publique
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
$f = config()['cle_privee'];
if (!is_file($f)) {
    dossier_donnees();
    $k = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);
    if ($k === false || !openssl_pkey_export($k, $pem)) { fwrite(STDERR, "Création de la clé impossible.\n"); exit(1); }
    umask(0077);
    $h = fopen($f, 'x');   // jamais d'écrasement : les codes déjà vendus dépendent de cette clé
    if ($h === false || fwrite($h, $pem) !== strlen($pem)) { fwrite(STDERR, "Écriture de la clé impossible.\n"); exit(1); }
    fclose($h);
    chmod($f, 0600);
    fwrite(STDERR, "Clé privée créée : $f\nGardez-en une copie hors ligne. Ne l'envoyez à personne.\n");
}
$d = openssl_pkey_get_details(openssl_pkey_get_private((string)file_get_contents($f)));
$n = fn(string $v) => str_pad($v, 32, "\0", STR_PAD_LEFT);
echo b64url("\x04" . $n($d['ec']['x']) . $n($d['ec']['y'])) . "\n";
