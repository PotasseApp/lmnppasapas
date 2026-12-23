<?php
// Outils communs du service d'inscription. Ce fichier n'est jamais appelé directement (voir .htaccess).
declare(strict_types=1);

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'lib.php') { http_response_code(404); exit; }

require_once __DIR__ . '/smtp.php';

mb_internal_encoding('UTF-8');
ini_set('display_errors', '0');

function config(): array {
    static $c = null;
    if ($c !== null) return $c;
    // LMNP_INSCRIPTION_CONFIG : autre fichier de réglages, pour les essais automatiques (variable du serveur, jamais du visiteur).
    $f = getenv('LMNP_INSCRIPTION_CONFIG') ?: __DIR__ . '/config.php';
    if (!is_file($f)) { http_response_code(503); exit; }
    $c = require $f;
    if (!is_array($c) || strlen((string)($c['secret'] ?? '')) < 32 || str_contains((string)$c['secret'], 'A_REMPLACER')) {
        http_response_code(503); exit;   // pas de secret : on refuse de tourner
    }
    foreach (['hote', 'port', 'utilisateur', 'mot_de_passe'] as $k) if (empty($c['smtp'][$k]) || str_contains((string)$c['smtp'][$k], 'A_REMPLACER')) {
        error_log("inscription : réglage smtp.$k manquant");   // sans messagerie, personne ne recevrait son accès
        http_response_code(503); exit;
    }
    if (!mail_valide((string)($c['expediteur'] ?? ''))) { error_log('inscription : expediteur invalide'); http_response_code(503); exit; }
    return $c;
}

/** En-têtes de sécurité communs à toutes les réponses. */
function entetes_securite(string $type = 'application/json; charset=utf-8'): void {
    header('Content-Type: ' . $type);
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('X-Frame-Options: DENY');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    header('Cache-Control: no-store');
}

function repondre(int $code, array $corps = ['ok' => true]): void {
    http_response_code($code);
    entetes_securite();
    echo json_encode($corps, JSON_UNESCAPED_UNICODE);
    exit;
}

function dossier_donnees(): string {
    $d = config()['donnees'];
    if (!is_dir($d) && !mkdir($d, 0700, true) && !is_dir($d)) { http_response_code(503); exit; }
    return $d;
}

/**
 * Lit, modifie et réécrit un fichier JSON des données sous verrou exclusif (pas de course entre deux requêtes).
 * @param callable(array):array $fn
 */
function avec_fichier(string $nom, callable $fn): array {
    $chemin = dossier_donnees() . '/' . $nom;
    $h = fopen($chemin, 'c+');
    if ($h === false) { http_response_code(503); exit; }
    @chmod($chemin, 0600);
    try {
        flock($h, LOCK_EX);
        $brut = stream_get_contents($h);
        $donnees = $brut ? json_decode($brut, true) : [];
        // Fichier illisible : on s'arrête, on n'écrase jamais la liste des inscrits par une liste vide.
        // (limites.json, lui, ne contient que des compteurs d'une heure : il repart de zéro.)
        if (!is_array($donnees)) { if ($nom !== 'limites.json') { error_log("$nom illisible"); http_response_code(503); exit; } $donnees = []; }
        $donnees = $fn($donnees);
        $texte = json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
        ftruncate($h, 0);
        rewind($h);
        fwrite($h, $texte);
        fflush($h);
        return $donnees;
    } finally {
        flock($h, LOCK_UN);
        fclose($h);
    }
}

/** IPv6 : une connexion dispose de tout un /64, on limite donc par /64. */
function prefixe_ip(string $ip): string {
    $b = @inet_pton($ip);
    return $b !== false && strlen($b) === 16 ? bin2hex(substr($b, 0, 8)) : $ip;
}

/** Empreinte de l'adresse IP (on ne garde jamais l'IP en clair). */
function empreinte_ip(): string {
    return substr(hash_hmac('sha256', prefixe_ip((string)($_SERVER['REMOTE_ADDR'] ?? '')), config()['secret']), 0, 32);
}

/** Limite de débit : renvoie false si la connexion a déjà fait trop de demandes dans l'heure. */
function limite_ok(string $quoi, int $max, bool $pourTous = false): bool {
    $cle = $quoi . ':' . ($pourTous ? 'tous' : empreinte_ip());
    $ok = true;
    avec_fichier('limites.json', function (array $l) use ($cle, $max, &$ok) {
        $maintenant = time();
        foreach ($l as $k => $t) { $l[$k] = array_values(array_filter((array)$t, fn($x) => is_int($x) && $x > $maintenant - 3600)); if (!$l[$k]) unset($l[$k]); }
        $l[$cle] = $l[$cle] ?? [];
        if (count($l[$cle]) >= $max) { $ok = false; return $l; }
        $l[$cle][] = $maintenant;
        return $l;
    });
    return $ok;
}

/** Signature d'un lien (confirmer, se désinscrire) : rien à stocker, impossible à deviner. */
function signer(string $action, string $id): string {
    return substr(hash_hmac('sha256', $action . '|' . $id, config()['secret']), 0, 40);
}
function signature_ok(string $action, string $id, string $sig): bool {
    return preg_match('/^[a-f0-9]{32}$/', $id) === 1 && preg_match('/^[a-f0-9]{40}$/', $sig) === 1 && hash_equals(signer($action, $id), $sig);
}
function lien(string $page, string $action, string $id): string {
    return config()['site'] . '/inscription/' . $page . '?i=' . $id . '&s=' . signer($action, $id);
}

/** Nettoie un texte court venant du formulaire : pas de caractère de contrôle, pas de retour à la ligne. */
function texte_court(mixed $v, int $max): string {
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x1F\x7F]/u', '', $v) ?? '';
    $v = trim(preg_replace('/\s+/u', ' ', $v) ?? '');
    return mb_substr($v, 0, $max);
}

/** Texte sur plusieurs lignes : les retours à la ligne restent, les autres caractères de contrôle et de direction partent. */
function texte_long(mixed $v, int $max): string {
    $v = is_string($v) && mb_check_encoding($v, 'UTF-8') ? str_replace(["\r\n", "\r"], "\n", $v) : '';
    $v = preg_replace('/[\x00-\x09\x0B-\x1F\x7F]|[\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', ' ', $v) ?? '';
    return mb_substr(trim(preg_replace('/\n{4,}/', "\n\n\n", $v) ?? ''), 0, $max);
}

function nom_valide(string $v): bool {
    // « impots-gouv.evil.example » : les messageries en feraient un lien dans le mail de bienvenue.
    return $v !== '' && !preg_match('/\\.\\p{L}{2,}/u', $v) && preg_match("/^\\p{L}[\\p{L}\\p{M}' ’.-]{0,59}$/u", $v) === 1;
}

function mail_valide(string $v): bool {
    return strlen($v) <= 254 && filter_var($v, FILTER_VALIDATE_EMAIL) !== false && !preg_match('/[\r\n]/', $v);
}

/** Adresse assez simple pour entrer telle quelle dans un en-tête (Reply-To) : ni guillemet, ni espace, ni chevron. */
function mail_simple(string $v): bool {
    return mail_valide($v) && preg_match('/^[A-Za-z0-9.!#$%&\'*+\/=?^_`{|}~-]+@[A-Za-z0-9.-]+$/D', $v) === 1;
}

/**
 * Envoie un mail texte (UTF-8) par la boîte du domaine. Vrai seulement si la messagerie l'a accepté.
 * Deux adresses seulement peuvent venir de l'extérieur, le destinataire et l'adresse de réponse, et elles sont validées :
 * aucune autre donnée du formulaire n'entre dans les en-têtes (pas d'injection d'en-tête possible).
 */
function envoyer_mail(string $a, string $sujet, string $corps, ?string $lienDesinscription = null, ?string $repondreA = null): bool {
    if (!mail_valide($a) || ($repondreA !== null && !mail_simple($repondreA))) return false;
    $c = config();
    $de = $c['expediteur'];
    $m = 'Date: ' . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(16)) . strrchr($de, '@') . ">\r\n"
        . 'From: ' . mb_encode_mimeheader($c['expediteur_nom'], 'UTF-8', 'Q', "\r\n") . " <$de>\r\nReply-To: " . ($repondreA ?? $de) . "\r\nTo: $a\r\n"
        . 'Subject: ' . mb_encode_mimeheader(preg_replace('/[\r\n]+/', ' ', $sujet), 'UTF-8', 'Q', "\r\n", 9) . "\r\nMIME-Version: 1.0\r\n"
        . ($lienDesinscription ? "List-Unsubscribe: <$lienDesinscription>\r\nList-Unsubscribe-Post: List-Unsubscribe=One-Click\r\n" : '')
        . "X-Auto-Response-Suppress: All\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($corps), 76, "\r\n");
    try { envoyer_smtp($c['smtp'], $de, $a, $m, ($c['essai_local'] ?? false) === true); return true; }
    catch (Throwable $x) { error_log('inscription : mail non parti : ' . $x->getMessage()); return false; }
}

/** Page HTML minimale (confirmation, désinscription). Tous les textes variables sont échappés. */
function page(string $titre, string $contenuHtml): void {
    entetes_securite('text/html; charset=utf-8');
    $t = htmlspecialchars($titre, ENT_QUOTES, 'UTF-8');
    echo "<!doctype html><html lang=\"fr\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>$t</title>"
       . '<style>body{margin:0;font:18px/1.5 system-ui,sans-serif;background:#0F5C63;color:#fff;display:grid;place-items:center;min-height:100vh}main{max-width:520px;padding:32px;background:#fff;color:#14302F}h1{color:#0F5C63;margin-top:0}button,a.b{display:inline-block;margin-top:12px;padding:12px 20px;background:#F4D35E;color:#0F5C63;border:0;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}</style>'
       . "</head><body><main><h1>$t</h1>$contenuHtml</main></body></html>";
    exit;
}
