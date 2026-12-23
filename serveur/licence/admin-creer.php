<?php
// Crée l'accès à l'interface admin, ou le remplace (mot de passe oublié, téléphone perdu, doute). En SSH :
//   php admin-creer.php
// Le mot de passe est tapé au clavier, jamais dans la commande : il ne reste donc pas dans l'historique.
declare(strict_types=1);
require __DIR__ . '/lib.php';
require __DIR__ . '/acces-admin.php';
en_ligne_de_commande();
$cache = stream_isatty(STDIN);
$lire = function (string $q) use ($cache): string {
    fwrite(STDERR, $q);
    if ($cache) shell_exec('stty -echo < /dev/tty');
    try { $v = rtrim((string)fgets(STDIN), "\r\n"); } finally { if ($cache) { shell_exec('stty echo < /dev/tty'); fwrite(STDERR, "\n"); } }
    return $v;
};
$p = $lire('Mot de passe de l\'admin (15 caractères au moins, une phrase convient) : ');
// 72 octets : au-delà, l'empreinte ignorerait la fin.
if (mb_strlen($p) < 15 || strlen($p) > 72 || count(array_unique(mb_str_split($p))) < 6) { fwrite(STDERR, "Refusé : entre 15 et 72 caractères, et varié.\n"); exit(1); }
if ($lire('Encore une fois : ') !== $p) { fwrite(STDERR, "Les deux ne sont pas identiques. Rien n'a changé.\n"); exit(1); }
$secret = random_bytes(20);
avec_fichier('admin.json', fn(array $l) => ['passe' => password_hash($p, PASSWORD_BCRYPT, ['cost' => 12]), 'totp' => bin2hex($secret), 'dernier_pas' => 0, 'session' => null]);
fwrite(STDERR, "\nDans l'application de codes de votre téléphone, ajoutez un compte et tapez cette clé (type : basé sur l'heure) :\n");
echo implode(' ', str_split(base32($secret), 4)) . "\n";
fwrite(STDERR, "Elle ne sera plus affichée. Adresse de l'admin : " . config()['site'] . "/admin.php\n");
