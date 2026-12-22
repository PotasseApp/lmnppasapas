<?php
// Outils communs du service de licence. Ce fichier n'est jamais appelé directement (voir .htaccess).
//
// Ce que le service connaît : une adresse mail, un paiement, une référence de déclaration et une année.
// Ce qu'il ne reçoit jamais : le SIRET, le nom, les montants, le fichier .lmnp.
declare(strict_types=1);

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'lib.php') { http_response_code(404); exit; }

mb_internal_encoding('UTF-8');
ini_set('display_errors', '0');

const ALPHABET_REF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const ESSAI = 'essai';
const PRODUCTION = 'production';

/** Arrêt propre : le détail va dans le journal du serveur, jamais à l'écran. */
function indisponible(string $detail): never {
    error_log('licence : ' . $detail);
    if (PHP_SAPI === 'cli') { fwrite(STDERR, $detail . "\n"); exit(1); }
    http_response_code(503);
    page('Service momentanément indisponible', '<p>Rien n\'a été débité. Réessayez dans quelques minutes.</p>');
}

function config(): array {
    static $c = null;
    if ($c !== null) return $c;
    // LMNP_LICENCE_CONFIG : autre fichier de réglages, pour les essais automatiques (variable du serveur, jamais du visiteur).
    $f = getenv('LMNP_LICENCE_CONFIG') ?: __DIR__ . '/config.php';
    if (!is_file($f)) { http_response_code(503); exit; }
    $lu = require $f;
    if (!is_array($lu)) { http_response_code(503); exit; }
    $c = $lu;
    $manque = [];
    if (!in_array($c['mode'] ?? '', [ESSAI, PRODUCTION], true)) $manque[] = 'mode';
    if (strlen((string)($c['secret'] ?? '')) < 32 || str_contains((string)$c['secret'], 'A_REMPLACER')) $manque[] = 'secret';
    if (!is_array($c['produits'] ?? null) || !$c['produits']) $manque[] = 'produits';
    else foreach ($c['produits'] as $k => $x) if (!preg_match('/^[a-z]{2,20}$/', (string)$k) || !is_string($x['nom'] ?? null) || !is_int($x['centimes'] ?? null) || $x['centimes'] < 100) $manque[] = "produits ($k : nom et prix en centimes, 100 au moins)";
    if (!preg_match('/^[a-z]{2,30}$/', (string)($c['prestataire'] ?? ''))) $manque[] = 'prestataire';
    foreach (['donnees', 'cle_privee', 'site'] as $k) if (!is_string($c[$k] ?? null) || $c[$k] === '' || str_contains($c[$k], 'A_REMPLACER')) $manque[] = $k;
    if (($c['mode'] ?? '') === PRODUCTION) {
        if (($c['prestataire'] ?? '') === 'simule') $manque[] = 'prestataire (le paiement simulé est interdit en production)';
        if (!str_starts_with((string)($c['site'] ?? ''), 'https://')) $manque[] = 'site (https obligatoire)';
        if (!preg_match('#^https://[a-z0-9.-]+(/|$)#', (string)($c['prestataire_reglages']['page_paiement'] ?? ''))) $manque[] = 'prestataire_reglages.page_paiement (adresse https de la page de paiement : sans elle, le navigateur bloque la redirection)';
        foreach (['cgv', 'vendeur', 'alerte'] as $k) if (trim((string)($c[$k] ?? '')) === '') $manque[] = $k;
        // La clé privée et les données ne doivent pas être servies par le site.
        // En ligne de commande DOCUMENT_ROOT est vide : realpath('') donnerait le dossier courant, pas le site.
        $web = (string)($_SERVER['DOCUMENT_ROOT'] ?? '');
        $racine = ($web !== '' ? realpath($web) : false) ?: __DIR__;
        foreach (['donnees', 'cle_privee'] as $k) {
            $r = realpath((string)($c[$k] ?? '')) ?: (string)($c[$k] ?? '');
            foreach ([$racine, __DIR__] as $public) if ($r === $public || str_starts_with($r, rtrim($public, '/') . '/')) $manque[] = "$k (doit être en dehors du site public)";
        }
    }
    if ($manque) { $c = null; error_log('licence : réglages à corriger : ' . implode(', ', $manque)); if (PHP_SAPI === 'cli') { fwrite(STDERR, 'Réglages à corriger : ' . implode(', ', $manque) . "\n"); exit(1); } http_response_code(503); exit; }
    return $c;
}

// ---------------------------------------------------------------- réponses

function entetes_securite(string $type, string $formulaires = "'self'"): void {
    header('Content-Type: ' . $type);
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('X-Frame-Options: DENY');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action $formulaires; base-uri 'none'; frame-ancestors 'none'");
    header('Cache-Control: no-store');
    if (config_mode() === PRODUCTION) header('Strict-Transport-Security: max-age=31536000');
}
function config_mode(): string { try { return (string)(config()['mode'] ?? ''); } catch (Throwable) { return ''; } }

function e(mixed $v): string { return htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** Page HTML complète, sans script. $contenu est déjà échappé par l'appelant (fonction e()). */
function page(string $titre, string $contenu, string $tete = ''): never {
    // Le formulaire de paiement est suivi d'une redirection vers le prestataire : le navigateur la soumet à form-action.
    $c = config();
    $vers = '';
    $hote = parse_url((string)($c['prestataire_reglages']['page_paiement'] ?? ''), PHP_URL_HOST);
    if (is_string($hote) && preg_match('/^[a-z0-9.-]+$/', $hote)) $vers = ' https://' . $hote;
    entetes_securite('text/html; charset=utf-8', "'self'" . $vers);
    $bandeau = $c['mode'] === ESSAI ? '<p class="essai">Site d\'essai : aucun vrai paiement, aucun vrai code.</p>' : '';
    echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' . $tete . '<title>' . e($titre) . ' — LMNP pas à pas</title><style>'
       . 'body{margin:0;font:18px/1.5 system-ui,sans-serif;background:#F2F6F6;color:#12393D}main{box-sizing:border-box;max-width:620px;margin:32px auto;padding:32px;background:#fff;box-shadow:0 2px 10px rgba(10,66,71,.16)}'
       . 'h1{color:#0F5C63;margin-top:0;font-size:28px;line-height:1.2}label{display:block;margin:16px 0}input[type=email],textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid #3D8A91;border-radius:8px;font:inherit}textarea{font:15px/1.5 ui-monospace,monospace;word-break:break-all}'
       . 'input[type=checkbox]{accent-color:#0F5C63;width:22px;height:22px;vertical-align:middle;margin:0 8px 0 0}button,a.b{display:inline-block;padding:14px 24px;background:#F4D35E;color:#0F5C63;border:0;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}'
       . '.choix{border:1px solid #DCEBEA;padding:14px 16px}ul{padding-left:20px}li{margin:8px 0}.prix{font-size:30px;font-weight:700;color:#0F5C63;margin:0}.erreur{background:#FBE6DF;color:#9C2B12;padding:12px 16px}.essai{background:#FFF6D6;color:#6B4E00;margin:0;padding:10px 16px;text-align:center}.petit{font-size:15px;color:#3D6B70}a{color:#0F5C63}'
       . '@media(max-width:660px){main{margin:0;padding:22px}}</style></head><body>' . $bandeau . '<main><h1>' . e($titre) . '</h1>' . $contenu . '</main></body></html>';
    exit;
}

/** Paiement reçu avec un montant inattendu : aucun code n'est donné, le vendeur est prévenu, l'acheteur aussi. */
function page_a_verifier(string $mail): never {
    page('Votre paiement est en cours de vérification', '<p><strong>Ne payez pas de nouveau.</strong> La banque a bien un paiement à votre nom, mais son montant n\'est pas celui attendu. Nous sommes prévenus et nous vous répondrons à <strong>' . e($mail) . '</strong>.</p><p>Pour nous écrire : ' . e(config()['expediteur'] ?? '') . '</p>');
}

// ---------------------------------------------------------------- données

function dossier_donnees(): string {
    $d = config()['donnees'];
    if (!is_dir($d) && !mkdir($d, 0700, true) && !is_dir($d)) { error_log('licence : dossier des données inaccessible'); http_response_code(503); exit(1); }
    return $d;
}

/**
 * Lit, modifie et réécrit un fichier JSON sous verrou exclusif. L'écriture passe par un fichier voisin renommé d'un
 * coup : une coupure au milieu ne laisse jamais une liste de commandes à moitié écrite.
 * @param callable(array):array $fn
 */
function avec_fichier(string $nom, callable $fn): array {
    $chemin = dossier_donnees() . '/' . $nom;
    $verrou = fopen($chemin . '.verrou', 'c');
    if ($verrou === false || !flock($verrou, LOCK_EX)) { error_log("licence : $nom inaccessible"); http_response_code(503); exit(1); }
    try {
        clearstatcache();
        $existe = is_file($chemin);
        $brut = $existe ? file_get_contents($chemin) : '';
        $donnees = $existe ? json_decode((string)$brut, true) : [];
        // Commandes disparues alors qu'une copie existe : ce n'est pas un premier démarrage.
        if (!$existe && $nom === 'commandes.json' && glob(dossier_donnees() . '/copies/commandes-*.json')) $donnees = null;
        if (!is_array($donnees)) {
            if ($nom === 'commandes.json') { error_log("licence : $nom illisible ou absent, rien n'a été écrit"); http_response_code(503); exit(1); }
            // Fichier d'appoint (limites, alertes, renvois) : mis de côté, le service continue.
            error_log("licence : $nom illisible, mis de côté");
            @rename($chemin, $chemin . '.abime');
            $donnees = [];
        }
        $apres = $fn($donnees);
        if ($apres !== $donnees) {
            $tmp = $chemin . '.' . bin2hex(random_bytes(6));
            $texte = json_encode($apres, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
            $h = fopen($tmp, 'x');
            $ecrit = $h !== false && fwrite($h, $texte) === strlen($texte) && fflush($h) && fsync($h);
            if ($h !== false) fclose($h);
            if (!$ecrit) { @unlink($tmp); throw new RuntimeException("$nom : écriture incomplète"); }
            chmod($tmp, 0600);
            if ($nom === 'commandes.json' && $existe) copie_du_jour($chemin);
            if (!rename($tmp, $chemin)) { @unlink($tmp); throw new RuntimeException("$nom : écriture impossible"); }
        }
        return $apres;
    } finally {
        flock($verrou, LOCK_UN);
        fclose($verrou);
    }
}

/** Les copies de plus de 14 jours partent : une adresse effacée n'y reste pas. La plus récente est toujours gardée. */
function effacer_vieilles_copies(): void {
    $f = glob(dossier_donnees() . '/copies/commandes-*.json') ?: [];
    array_pop($f);
    foreach ($f as $x) if (basename($x) < 'commandes-' . date('Y-m-d', time() - 14 * 86400)) unlink($x);
}
/** Copie des commandes telles qu'elles étaient avant la première écriture du jour. */
function copie_du_jour(string $chemin): void {
    $d = dossier_donnees() . '/copies';
    if (!is_dir($d) && !mkdir($d, 0700)) return;
    $f = $d . '/commandes-' . date('Y-m-d') . '.json';
    if (is_file($f) || !copy($chemin, $f)) return;
    chmod($f, 0600);
    effacer_vieilles_copies();
}

function commandes(): array { return avec_fichier('commandes.json', fn(array $l) => $l); }
function commande(string $id): ?array { return preg_match('/^[a-f0-9]{32}$/', $id) ? (commandes()[$id] ?? null) : null; }

// ---------------------------------------------------------------- limites et liens signés

/** IPv6 : une connexion dispose de tout un /64, on limite donc par /64. */
function prefixe_ip(string $ip): string {
    $b = @inet_pton($ip);
    if ($b !== false && strlen($b) === 16 && str_starts_with($b, str_repeat("\0", 10) . "\xff\xff")) return (string)inet_ntop(substr($b, 12));   // IPv4 écrite en IPv6
    return $b !== false && strlen($b) === 16 ? bin2hex(substr($b, 0, 8)) : $ip;
}
/** Limite par heure. La clé est une empreinte : ni l'adresse IP ni l'adresse mail ne sont gardées en clair. */
function limite_ok(string $quoi, int $max, ?string $sujet = null): bool {
    $sujet ??= prefixe_ip((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    $cle = $quoi . ':' . substr(hash_hmac('sha256', $sujet, config()['secret']), 0, 32);
    $ok = true;
    avec_fichier('limites.json', function (array $l) use ($cle, $max, &$ok) {
        $t = time();
        foreach ($l as $k => $v) { $l[$k] = array_values(array_filter((array)$v, fn($x) => is_int($x) && $x > $t - 3600)); if (!$l[$k]) unset($l[$k]); }
        if (count($l[$cle] ?? []) >= $max) { $ok = false; return $l; }
        $l[$cle][] = $t;
        return $l;
    });
    return $ok;
}

/** Rend la place prise par limite_ok() quand l'action n'a finalement pas eu lieu. */
function limite_rendre(string $quoi, string $sujet): void {
    $cle = $quoi . ':' . substr(hash_hmac('sha256', $sujet, config()['secret']), 0, 32);
    avec_fichier('limites.json', function (array $l) use ($cle) { if (!empty($l[$cle])) array_pop($l[$cle]); if (empty($l[$cle])) unset($l[$cle]); return $l; });
}

/** Renvoie les codes à l'adresse du paiement, une fois par heure. Résultat : 'envoye', 'deja' ou 'echec'. */
function renvoyer_codes(array $commandes): string {
    $mail = $commandes[0]['mail'];
    $cle = strtolower($mail);
    if (!limite_ok('renvoi', 1, $cle)) return 'deja';
    if (envoyer_mail($mail, 'Votre code LMNP pas à pas', texte_code($commandes))) return 'envoye';
    limite_rendre('renvoi', $cle);
    alerter('mail-' . date('Y-m-d'), 'Un mail de code n\'a pas pu partir. Vérifiez la messagerie du domaine.');
    return 'echec';
}
/** Commandes dont le code est valable pour cette adresse. */
function codes_de(string $mail): array {
    return array_values(array_filter(commandes(), fn($x) => !empty($x['code']) && $x['etat'] !== 'rembourse' && strcasecmp($x['mail'], $mail) === 0));
}

function signer_lien(string $id): string { return substr(hash_hmac('sha256', 'retour|' . $id, config()['secret']), 0, 40); }
function lien_retour(string $id): string { return config()['site'] . '/retour.php?c=' . $id . '&s=' . signer_lien($id); }
function lien_ok(string $id, string $s): bool { return preg_match('/^[a-f0-9]{32}$/', $id) === 1 && hash_equals(signer_lien($id), $s); }

/** Un formulaire envoyé depuis un autre site est refusé (le navigateur annonce toujours l'origine d'un POST). */
function origine_ok(): bool {
    $o = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($o !== '' && $o !== 'null') return hash_equals(config()['site'], (string)$o);
    // « Origin: null » : envoyé par nos propres pages à cause de « no-referrer ». Sec-Fetch-Site départage.
    return in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true);
}

/** Paramètre texte d'une requête : jamais un tableau, jamais plus long que prévu. */
function parametre(array $source, string $nom, int $max): string {
    $v = $source[$nom] ?? '';
    return is_string($v) && strlen($v) <= $max ? $v : '';
}

// ---------------------------------------------------------------- référence d'une déclaration (même calcul que js/licence.js)

function lire_reference(string $texte): string {
    $s = strtr(strtoupper(preg_replace('/[\s-]/', '', $texte) ?? ''), ['O' => '0', 'I' => '1', 'L' => '1']);
    if (strlen($s) !== 16 || strspn($s, ALPHABET_REF) !== 16) return '';
    $r = 0;
    for ($i = 0; $i < 14; $i++) $r = ($r * 32 + strpos(ALPHABET_REF, $s[$i])) % 1021;
    return ALPHABET_REF[intdiv($r, 32)] . ALPHABET_REF[$r % 32] === substr($s, 14) ? $s : '';
}
function afficher_reference(string $r): string { return implode('-', str_split($r, 4)); }
function annee_ok(int $a): bool { return $a >= 2000 && $a <= (int)date('Y') + 1; }

function mail_valide(string $v): bool {
    return $v !== '' && strlen($v) <= 254 && filter_var($v, FILTER_VALIDATE_EMAIL) !== false && !preg_match('/[\r\n]/', $v);
}

// ---------------------------------------------------------------- produits

/** Produits demandés, limités au catalogue et rangés dans son ordre : « declaration,quittances » ou une liste de cases cochées. */
function lire_produits(mixed $v): array {
    $d = is_string($v) ? explode(',', substr($v, 0, 200)) : (is_array($v) ? $v : []);
    return array_values(array_filter(array_keys(config()['produits']), fn($k) => in_array($k, $d, true)));
}
/** Vrai si la demande cite un produit absent du catalogue (option retirée de la vente, adresse recopiée de travers). */
function produits_inconnus(mixed $v): bool {
    $d = is_string($v) ? explode(',', substr($v, 0, 200)) : (is_array($v) ? array_filter($v, 'is_string') : []);
    return array_diff(array_filter($d, fn($x) => $x !== ''), array_map('strval', array_keys(config()['produits']))) !== [];
}
/** Produits d'une commande. */
function produits_de(array $c): array { return array_values(array_filter((array)($c['produits'] ?? []), 'is_string')); }
function noms_produits(array $produits): string { return implode(' + ', array_map(fn($k) => config()['produits'][$k]['nom'] ?? $k, $produits)); }
function total(array $produits): int { return array_sum(array_map(fn($k) => config()['produits'][$k]['centimes'], $produits)); }
function euros(int $centimes): string { return number_format($centimes / 100, $centimes % 100 ? 2 : 0, ',', ' ') . ' €'; }

// ---------------------------------------------------------------- codes

function b64url(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }

/** Signature DER d'OpenSSL → r et s sur 32 octets chacun, le format de Web Crypto. */
function der_vers_brut(string $der): string {
    $lire = function (string $d, int &$p): string {
        if (ord($d[$p] ?? "\0") !== 2) throw new RuntimeException('signature illisible');
        $n = ord($d[$p + 1]);
        $v = ltrim(substr($d, $p + 2, $n), "\0");
        $p += 2 + $n;
        if (strlen($v) > 32) throw new RuntimeException('signature illisible');
        return str_pad($v, 32, "\0", STR_PAD_LEFT);
    };
    if (strlen($der) < 8 || ord($der[0]) !== 0x30) throw new RuntimeException('signature illisible');
    $p = 2;
    return $lire($der, $p) . $lire($der, $p);
}

/** Clé de signature. Vérifiée aussi avant chaque paiement : on n'encaisse pas ce qu'on ne pourrait pas servir. */
function cle_de_signature(): OpenSSLAsymmetricKey {
    $pem = @file_get_contents(config()['cle_privee']);
    $cle = $pem ? openssl_pkey_get_private($pem) : false;
    if ($cle === false || (openssl_pkey_get_details($cle)['ec']['curve_name'] ?? '') !== 'prime256v1') throw new RuntimeException('clé privée introuvable ou illisible');
    return $cle;
}

/** Fabrique le code d'une déclaration : LMNP1.<contenu>.<signature>. */
function fabriquer_code(string $reference, int $annee, array $produits): string {
    if (!$produits) throw new RuntimeException('aucun produit');
    if (lire_reference($reference) !== $reference || $reference === '' || !annee_ok($annee)) throw new RuntimeException('référence ou année refusée');
    $cle = cle_de_signature();
    $contenu = json_encode(['v' => 1, 'm' => config()['mode'] === PRODUCTION ? 'p' : 'e', 'a' => $annee, 'e' => $reference, 'p' => $produits, 'd' => date('Y-m-d'), 'i' => bin2hex(random_bytes(6))], JSON_THROW_ON_ERROR);
    $message = 'LMNP1.' . b64url($contenu);
    if (!openssl_sign($message, $der, $cle, OPENSSL_ALGO_SHA256)) throw new RuntimeException('signature impossible');
    return $message . '.' . b64url(der_vers_brut($der));
}

// ---------------------------------------------------------------- prestataire de paiement

/**
 * Un prestataire = un fichier de prestataires/ qui renvoie un objet Prestataire. Rien d'autre dans le service ne
 * connaît son nom : en changer, c'est écrire un fichier et modifier un réglage.
 */
interface Prestataire {
    /** Crée un paiement. Renvoie ['id' => identifiant chez le prestataire, 'url' => page de paiement hébergée par lui]. */
    public function creer(string $commande, int $centimes, string $mail, string $retour): array;
    /**
     * Relit un paiement CHEZ le prestataire. ['etat' => 'paye'|'attente'|'refuse'|'rembourse'|'inconnu', 'centimes', 'devise', 'commande'].
     * 'inconnu' : le prestataire répond que ce paiement n'existe plus ou a expiré. Une panne, elle, lève une exception.
     */
    public function lire(string $id): array;
    /** Vérifie la signature d'une notification et renvoie l'identifiant du paiement, ou null si elle n'est pas authentique. */
    public function notification(string $corps, array $entetes): ?string;
}

function prestataire(): Prestataire {
    static $p = null;
    if ($p) return $p;
    $f = __DIR__ . '/prestataires/' . config()['prestataire'] . '.php';
    if (!is_file($f)) indisponible('prestataire inconnu');
    return $p = require $f;
}

// ---------------------------------------------------------------- du paiement au code

/**
 * Seul chemin qui délivre un code pour une vente. Le paiement est toujours relu chez le prestataire : ni la page de
 * retour ni une notification ne suffisent. Un paiement donne un seul code, même appelé dix fois en même temps.
 * Renvoie la commande à jour, ou null si elle est inconnue.
 */
function traiter_commande(string $id): ?array {
    $c = commande($id);
    if (!$c || !empty($c['offert'])) return $c;
    if (empty($c['paiement'])) return $c;
    $p = prestataire()->lire($c['paiement']);
    $etat = $p['etat'] ?? '';
    $exact = ($p['commande'] ?? '') === $id && ($p['centimes'] ?? null) === $c['centimes'] && ($p['devise'] ?? '') === 'EUR';
    if ($etat === 'paye' && !$exact) {
        avec_fichier('commandes.json', function (array $l) use ($id) { if (isset($l[$id]) && empty($l[$id]['code'])) $l[$id]['etat'] = 'a_verifier'; return $l; });   // jamais effacée
        alerter("montant-$id", "Commande $id : le paiement relu ne correspond pas (montant, devise ou commande). Aucun code délivré.");
        return commande($id);
    }
    if ($etat === 'rembourse' && ($c['etat'] ?? '') !== 'rembourse') {
        avec_fichier('commandes.json', function (array $l) use ($id) { if (isset($l[$id])) $l[$id]['etat'] = 'rembourse'; return $l; });
        if (!empty($c['code'])) alerter("rembourse-$id", "Commande $id remboursée. Son code déjà délivré continue de fonctionner (il est vérifié hors ligne).");
        return commande($id);
    }
    if (in_array($etat, ['refuse', 'inconnu'], true) && ($c['etat'] ?? '') === 'attente') {
        avec_fichier('commandes.json', function (array $l) use ($id) { if (isset($l[$id]) && empty($l[$id]['code'])) $l[$id]['etat'] = 'refuse'; return $l; });
        return commande($id);
    }
    if ($etat !== 'paye') return $c;
    avec_fichier('commandes.json', function (array $l) use ($id) {
        if (!isset($l[$id]) || !empty($l[$id]['code'])) return $l;
        $l[$id]['code'] = fabriquer_code($l[$id]['reference'], $l[$id]['annee'], produits_de($l[$id]));
        $l[$id]['etat'] = 'paye';
        $l[$id]['paye_le'] = date('c');
        return $l;
    });
    foreach (commandes() as $k => $x) if ((string)$k !== $id && !empty($x['code']) && empty($x['offert']) && $x['etat'] === 'paye' && $x['reference'] === $c['reference'] && $x['annee'] === $c['annee'] && array_intersect(produits_de($x), produits_de($c))) {
        alerter("double-$id", "Le même produit a été payé deux fois pour cette déclaration : commandes $k et $id. Remboursez la seconde.");
        break;
    }
    envoyer_code($id);
    return commande($id);
}

/** Envoie le code une seule fois (la place est réservée sous verrou avant l'envoi, puis rendue si l'envoi échoue). */
function envoyer_code(string $id): void {
    $a_moi = false;
    $l = avec_fichier('commandes.json', function (array $l) use ($id, &$a_moi) {
        if (!empty($l[$id]['code']) && empty($l[$id]['mail_le'])) { $l[$id]['mail_le'] = date('c'); $a_moi = true; }
        return $l;
    });
    if (!$a_moi || envoyer_mail($l[$id]['mail'], "Votre code LMNP pas à pas {$l[$id]['annee']}", texte_code([$l[$id]]))) return;
    avec_fichier('commandes.json', function (array $l) use ($id) { if (isset($l[$id])) $l[$id]['mail_le'] = null; return $l; });
    alerter('mail-' . date('Y-m-d'), "Le mail du code n'a pas pu partir (commande $id). Nouvel essai au prochain passage de la tâche planifiée.");
}

function texte_code(array $commandes): string {
    $c = config();
    $t = "Bonjour,\n\n";
    foreach ($commandes as $x) {
        $t .= "Voici votre code LMNP {$x['annee']} : " . noms_produits(produits_de($x)) . " (référence " . afficher_reference($x['reference']) . ") :\n\n{$x['code']}\n\n";
    }
    $t .= "Dans l'appli, ouvrez votre dossier et collez le code dans « Votre code » (étape 7, ou écran Quittances).\n"
        . "Il est ensuite gardé dans votre fichier .lmnp : vous n'aurez pas à le ressaisir.\n"
        . "Vous pouvez corriger et réimprimer autant de fois que vous voulez.\n\n";
    foreach ($commandes as $x) if (!empty($x['accord_le'])) {
        $t .= 'Le ' . date('d/m/Y', strtotime($x['accord_le'])) . ", vous avez demandé à recevoir ce code tout de suite, avant la fin du délai de rétractation de 14 jours, et reconnu perdre votre droit de rétractation dès sa fourniture." . (in_array('quittances', produits_de($x), true) ? ' L\'option Quittances reste remboursable sur simple demande pendant 14 jours.' : '') . "\n";
    }
    if (trim((string)($c['vendeur'] ?? '')) !== '') $t .= "\nVendeur : {$c['vendeur']}\n";
    if (trim((string)($c['cgv'] ?? '')) !== '') $t .= "Conditions de vente : {$c['cgv']}\n";
    return $t . "\nLMNP pas à pas\n";
}

/** Mail texte. Seule l'adresse du destinataire vient de l'extérieur, et elle est validée : rien d'autre n'entre dans les en-têtes. */
function envoyer_mail(string $a, string $sujet, string $corps): bool {
    if (!mail_valide($a)) return false;
    $c = config();
    if ($c['mode'] === ESSAI && !empty($c['mails_dans_un_dossier'])) {
        $d = dossier_donnees() . '/mails';
        if (!is_dir($d)) mkdir($d, 0700);
        return file_put_contents($d . '/' . microtime(true) . '-' . bin2hex(random_bytes(3)) . '.txt', "À : $a\nSujet : $sujet\n\n$corps") !== false;
    }
    return mail($a, mb_encode_mimeheader($sujet, 'UTF-8', 'Q'), $corps, [
        'From' => mb_encode_mimeheader($c['expediteur_nom'], 'UTF-8', 'Q') . ' <' . $c['expediteur'] . '>',
        'Reply-To' => $c['expediteur'], 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => '8bit', 'X-Auto-Response-Suppress' => 'All',
    ], '-f' . $c['expediteur']);
}

/** Prévient le vendeur, une fois par sujet. */
function alerter(string $sujet, string $texte): void {
    error_log('licence : ' . $texte);
    $nouveau = false;
    avec_fichier('alertes.json', function (array $l) use ($sujet, $texte, &$nouveau) {
        if (!isset($l[$sujet])) { $l[$sujet] = ['le' => date('c'), 'texte' => $texte]; $nouveau = true; }
        return $l;
    });
    if ($nouveau && mail_valide((string)(config()['alerte'] ?? ''))) envoyer_mail(config()['alerte'], 'Licence : point à regarder', $texte . "\n");
}

function en_ligne_de_commande(): void { if (PHP_SAPI !== 'cli') { http_response_code(404); exit; } }
