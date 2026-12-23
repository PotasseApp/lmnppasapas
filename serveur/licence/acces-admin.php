<?php
// Accès à l'interface admin : mot de passe, code à 6 chiffres du téléphone (TOTP, RFC 6238), session courte, journal.
// Tout est dans admin.json, hors du site public. Sans ce fichier (créé par admin-creer.php), l'admin n'existe pas.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'acces-admin.php') { http_response_code(404); exit; }

const ADMIN_INACTIF = 1200;    // 20 minutes sans rien faire
const ADMIN_MAX = 14400;       // 4 heures en tout
const PAS_TOTP = 30;

function admin_existe(): bool { return is_file(dossier_donnees() . '/admin.json'); }
function base32(string $o): string {
    $b = ''; foreach (str_split($o) as $c) $b .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    return implode('', array_map(fn($x) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[bindec(str_pad($x, 5, '0'))], str_split($b, 5)));
}
function totp(string $secret, int $pas): string {
    $h = hash_hmac('sha1', pack('J', $pas), $secret, true);
    return str_pad((string)((unpack('N', substr($h, ord($h[19]) & 15, 4))[1] & 0x7fffffff) % 1000000), 6, '0', STR_PAD_LEFT);
}
/** Vrai si le code du téléphone est bon. Un code ne sert qu'une fois ; une horloge décalée de 30 secondes est acceptée. */
function totp_ok(string $code): bool {
    $code = preg_replace('/\s/', '', $code);
    if (!preg_match('/^\d{6}$/', (string)$code)) return false;
    $ok = false;
    avec_fichier('admin.json', function (array $a) use ($code, &$ok) {
        $t = intdiv(time(), PAS_TOTP);
        foreach ([$t - 1, $t, $t + 1] as $p) if ($p > (int)($a['dernier_pas'] ?? 0) && hash_equals(totp((string)hex2bin($a['totp']), $p), $code)) { $a['dernier_pas'] = $p; $ok = true; break; }
        return $a;
    });
    return $ok;
}
/** Limite commune à toutes les saisies de mot de passe ou de code. */
function essai_admin_permis(): bool { return limite_ok('admin', 10) && limite_ok('admin-total', 100, 'tous'); }
/** Une saisie juste ne compte pas dans la limite. */
function essai_admin_reussi(): void { limite_rendre('admin', prefixe_ip((string)($_SERVER['REMOTE_ADDR'] ?? ''))); limite_rendre('admin-total', 'tous'); }

/** Connexion. La réponse ne dit pas ce qui était faux. */
function connecter_admin(string $passe, string $code): bool {
    $a = avec_fichier('admin.json', fn(array $l) => $l);
    $bon = password_verify($passe, (string)($a['passe'] ?? ''));
    if (!$bon) avec_fichier('admin.json', fn(array $l) => $l);   // même durée de réponse que pour un code faux
    // Le code n'est consommé que si le mot de passe est bon : personne ne peut user les codes à distance.
    if (!$bon || !totp_ok($code)) {
        if (!limite_ok('admin-rates', 5, 'tous')) alerter('admin-rates-' . date('Y-m-d'), 'Plusieurs connexions ratées à l\'admin en une heure. Si ce n\'est pas vous, personne n\'est entré : il faut le mot de passe et le téléphone. Changez quand même le mot de passe si vous avez un doute.');
        return false;
    }
    essai_admin_reussi();
    $jeton = bin2hex(random_bytes(32));
    // Une seule session à la fois : se connecter ferme la précédente.
    avec_fichier('admin.json', function (array $l) use ($jeton) { $l['session'] = ['h' => hash('sha256', $jeton), 'debut' => time(), 'vu' => time()]; return $l; });
    poser_cookie($jeton, 0);
    $_COOKIE[nom_cookie()] = $jeton;
    noter_admin('Connexion');
    $v = (string)(config()['alerte'] ?? '');
    if (mail_valide($v)) envoyer_blocs($v, 'Connexion à l\'admin', [['p', 'Une connexion à l\'admin a eu lieu le ' . date_exacte(date('c')) . '.'], ['p', 'Ce n\'est pas vous ? Relancez « php admin-creer.php » sur le serveur : cela change le mot de passe et ferme la session.']]);
    return true;
}
function nom_cookie(): string { return str_starts_with(config()['site'], 'https://') ? '__Host-admin' : 'admin-essai'; }
function poser_cookie(string $v, int $fin): void { setcookie(nom_cookie(), $v, ['expires' => $fin, 'path' => '/', 'secure' => str_starts_with(config()['site'], 'https://'), 'httponly' => true, 'samesite' => 'Strict']); }
/** Le jeton de la session en cours, ou null. Chaque page vue la prolonge, dans la limite de 4 heures. */
function session_admin(): ?string {
    $j = $_COOKIE[nom_cookie()] ?? '';
    if (!is_string($j) || !preg_match('/^[a-f0-9]{64}$/', $j)) return null;
    $ok = false;
    avec_fichier('admin.json', function (array $l) use ($j, &$ok) {
        $s = $l['session'] ?? null;
        if (!$s || !hash_equals($s['h'], hash('sha256', $j))) return $l;
        if ($s['vu'] < time() - ADMIN_INACTIF || $s['debut'] < time() - ADMIN_MAX) { $l['session'] = null; return $l; }
        $ok = true; $l['session']['vu'] = time();
        return $l;
    });
    return $ok ? $j : null;
}
function fermer_admin(): void { avec_fichier('admin.json', fn(array $l) => ['session' => null] + $l); poser_cookie('', 1); }
/** Jeton des formulaires, propre à la session. */
function jeton_formulaire(string $session): string { return hash_hmac('sha256', 'formulaire-admin', $session); }

/** Journal des actions, un an. Jamais d'adresse mail ni de nom : le numéro de commande suffit. */
function noter_admin(string $quoi): void {
    avec_fichier('admin-journal.json', function (array $l) use ($quoi) { $l[] = ['le' => date('c'), 'quoi' => $quoi]; return array_values(array_filter($l, fn($x) => strtotime($x['le']) > strtotime('-1 year'))); });
}
