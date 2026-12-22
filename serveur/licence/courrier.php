<?php
// Mails du service : un seul contenu (liste de blocs) donne la version texte et la version mise en page.
// L'envoi passe par une boîte du domaine, avec identifiant (SMTP chiffré) : la fonction mail() de PHP est désactivée
// par défaut chez Infomaniak, limitée à 50 envois par jour, et ses mails finissent plus souvent en indésirables.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'courrier.php') { http_response_code(404); exit; }

/** Version texte. Blocs : ['p', texte], ['titre', texte], ['code', texte], ['liste', [textes]], ['lien', texte, adresse], ['petit', texte]. */
function mail_texte(array $blocs): string {
    $t = '';
    foreach ($blocs as $b) $t .= match ($b[0]) {
        'liste' => implode("\n", array_map(fn($x) => '- ' . $x, $b[1])) . "\n\n",
        'lien' => "{$b[1]} :\n{$b[2]}\n\n",
        'titre' => mb_strtoupper($b[1]) . "\n\n",
        default => $b[1] . "\n\n",
    };
    return rtrim($t) . "\n";
}

/** Version mise en page : aucun script, aucune image, aucun suivi. Tout texte est échappé. */
function mail_html(string $titre, array $blocs): string {
    $h = '';
    foreach ($blocs as $b) $h .= match ($b[0]) {
        'liste' => '<ul style="margin:0 0 16px;padding-left:20px">' . implode('', array_map(fn($x) => '<li style="margin:4px 0">' . e($x) . '</li>', $b[1])) . '</ul>',
        'lien' => '<p style="margin:0 0 16px"><a href="' . e($b[2]) . '" style="color:#0F5C63;font-weight:700">' . e($b[1]) . '</a></p>',
        'titre' => '<h2 style="margin:24px 0 8px;font-size:19px;color:#0F5C63">' . e($b[1]) . '</h2>',
        'code' => '<p style="margin:0 0 16px;padding:14px;border:2px solid #0F5C63;background:#F2F6F6;font-family:Consolas,monospace;font-size:14px;word-break:break-all">' . e($b[1]) . '</p>',
        'petit' => '<p style="margin:0 0 12px;font-size:14px;color:#3D6B70">' . nl2br(e($b[1])) . '</p>',
        default => '<p style="margin:0 0 16px">' . nl2br(e($b[1])) . '</p>',
    };
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . e($titre) . '</title></head>'
        . '<body style="margin:0;background:#F2F6F6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:20px 10px">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">'
        . '<tr><td style="background:#0F5C63;padding:18px 24px;font:700 20px Arial,sans-serif;color:#ffffff"><span style="background:#F4D35E;color:#0F5C63;padding:3px 8px">LMNP</span> pas à pas</td></tr>'
        . '<tr><td style="padding:24px;font:16px/1.5 Arial,sans-serif;color:#12393D"><h1 style="margin:0 0 16px;font-size:24px;color:#0F5C63">' . e($titre) . '</h1>' . $h . '</td></tr></table></td></tr></table></body></html>';
}

/** Message complet. $pieces : [[nom, type, octets]]. Seules des valeurs validées ou encodées entrent dans les en-têtes. */
function composer_mail(string $a, string $sujet, string $texte, string $html = '', array $pieces = []): string {
    $c = config();
    $b64 = fn(string $s) => chunk_split(base64_encode($s), 76, "\r\n");
    $partie = fn(string $type, string $s) => "Content-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . $b64($s);
    $corps = $partie('text/plain', $texte);
    if ($html !== '') {
        $x = 'alt-' . bin2hex(random_bytes(12));
        $corps = "Content-Type: multipart/alternative; boundary=\"$x\"\r\n\r\n--$x\r\n$corps--$x\r\n" . $partie('text/html', $html) . "--$x--\r\n";
    }
    if ($pieces) {
        $x = 'mix-' . bin2hex(random_bytes(12));
        $corps = "Content-Type: multipart/mixed; boundary=\"$x\"\r\n\r\n--$x\r\n$corps";
        foreach ($pieces as [$nom, $type, $octets]) {
            if (!preg_match('/^[A-Za-z0-9._ -]{1,80}$/', $nom) || !preg_match('#^[a-z]+/[a-z0-9.+-]+$#', $type)) throw new RuntimeException('pièce jointe refusée');
            $corps .= "--$x\r\nContent-Type: $type; name=\"$nom\"\r\nContent-Disposition: attachment; filename=\"$nom\"\r\nContent-Transfer-Encoding: base64\r\n\r\n" . $b64($octets);
        }
        $corps .= "--$x--\r\n";
    }
    $de = preg_replace('/[\r\n]/', '', (string)$c['expediteur']);
    $domaine = substr((string)strrchr($de, '@'), 1) ?: 'localhost';
    return 'Date: ' . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(16)) . "@$domaine>\r\n"
        . 'From: ' . mb_encode_mimeheader((string)$c['expediteur_nom'], 'UTF-8', 'Q', "\r\n") . " <$de>\r\nReply-To: $de\r\nTo: $a\r\n"
        . 'Subject: ' . mb_encode_mimeheader(preg_replace('/[\r\n]+/', ' ', $sujet), 'UTF-8', 'Q', "\r\n", 9) . "\r\nMIME-Version: 1.0\r\nX-Auto-Response-Suppress: All\r\n" . $corps;
}

/** Envoi par une boîte du domaine : connexion chiffrée, certificat vérifié, identifiant et mot de passe. Lève une erreur sinon. */
function envoyer_smtp(array $s, string $a, string $message): void {
    $c = config();
    // Sans chiffrement : seulement pour les essais automatiques, vers cette machine.
    $clair = ($s['sans_chiffrement'] ?? false) === true && $c['mode'] === ESSAI && $s['hote'] === '127.0.0.1';
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $s['hote']]]);
    $f = @stream_socket_client(($clair ? 'tcp' : 'ssl') . "://{$s['hote']}:{$s['port']}", $n, $err, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$f) throw new RuntimeException("messagerie injoignable ($n)");
    stream_set_timeout($f, 20);
    $dire = function (?string $ligne, int $attendu) use ($f): void {
        if ($ligne !== null && fwrite($f, $ligne . "\r\n") === false) throw new RuntimeException('messagerie : connexion coupée');
        do { $r = fgets($f, 2048); } while ($r !== false && ($r[3] ?? '') === '-');
        // Le message d'erreur ne reprend jamais la ligne envoyée : elle peut contenir le mot de passe.
        if ($r === false || (int)substr($r, 0, 3) !== $attendu) throw new RuntimeException('messagerie : réponse ' . ($r === false ? 'absente' : substr($r, 0, 3)) . " au lieu de $attendu");
    };
    try {
        $dire(null, 220);
        $dire('EHLO ' . (parse_url($c['site'], PHP_URL_HOST) ?: 'localhost'), 250);
        $dire('AUTH LOGIN', 334);
        $dire(base64_encode((string)$s['utilisateur']), 334);
        $dire(base64_encode((string)$s['mot_de_passe']), 235);
        $dire('MAIL FROM:<' . $c['expediteur'] . '>', 250);
        $dire('RCPT TO:<' . $a . '>', 250);
        $dire('DATA', 354);
        $lignes = preg_replace('/^\./m', '..', $message);
        for ($i = 0, $t = strlen($lignes); $i < $t; $i += $k) if (!($k = fwrite($f, substr($lignes, $i, 65536)))) throw new RuntimeException('messagerie : envoi interrompu');
        $dire((str_ends_with($lignes, "\r\n") ? '' : "\r\n") . '.', 250);
        @fwrite($f, "QUIT\r\n");
    } finally { fclose($f); }
}

/** Envoie un mail. Vrai seulement si la messagerie l'a accepté. */
function envoyer_mail(string $a, string $sujet, string $texte, string $html = '', array $pieces = []): bool {
    if (!mail_valide($a)) return false;
    $c = config();
    try {
        $m = composer_mail($a, $sujet, $texte, $html, $pieces);
        if ($c['mode'] === ESSAI && !empty($c['mails_dans_un_dossier'])) {
            foreach (['mails', 'mails-complets'] as $d) if (!is_dir(dossier_donnees() . "/$d")) mkdir(dossier_donnees() . "/$d", 0700);
            $nom = microtime(true) . '-' . bin2hex(random_bytes(3));
            file_put_contents(dossier_donnees() . "/mails-complets/$nom.eml", $m);
            return file_put_contents(dossier_donnees() . "/mails/$nom.txt", "À : $a\nSujet : $sujet\n\n$texte") !== false;
        }
        envoyer_smtp($c['smtp'], $a, $m);
        return true;
    } catch (Throwable $x) { error_log('licence : mail non parti : ' . $x->getMessage()); return false; }
}
function envoyer_blocs(string $a, string $sujet, array $blocs, array $pieces = []): bool {
    return envoyer_mail($a, $sujet, mail_texte($blocs), mail_html($sujet, $blocs), $pieces);
}

function date_exacte(string $iso): string { return date('d/m/Y \à H:i:s', strtotime($iso)) . ' (heure de Paris)'; }
/** Accusé de réception d'une rétractation : contenu, date et heure. Envoyé une seule fois ; rejoué par rattrapage.php s'il n'est pas parti. */
function envoyer_accuse(string $no): bool {
    $r = avec_fichier('retractations.json', fn(array $l) => $l)[$no] ?? null;
    if (!$r) return false;
    if (!empty($r['accuse_le'])) return true;
    $c = config();
    $ok = envoyer_blocs($r['mail'], 'Accusé de réception de votre rétractation', [
        ['p', "Bonjour {$r['nom']},"], ['p', 'Nous avons bien reçu votre rétractation le ' . date_exacte($r['le']) . '.'],
        ['liste', array_values(array_filter(["Numéro de la demande : $no", "Nom : {$r['nom']}", "Adresse mail : {$r['mail']}", $r['ref'] !== '' ? "Commande ou référence : {$r['ref']}" : null, 'Vous renoncez à : ' . noms_produits($r['produits'])]))],
        ['p', 'Si le remboursement est dû, il est fait au plus tard 14 jours après cette date, avec le moyen de paiement utilisé pour l\'achat. Le code correspondant est alors annulé.'],
        ['p', 'Votre fichier et vos chiffres restent sur votre ordinateur.'],
        ['petit', 'Gardez ce mail : c\'est votre preuve.' . (trim((string)$c['vendeur']) !== '' ? "\nVendeur : {$c['vendeur']}" : '')]]);
    if ($ok) avec_fichier('retractations.json', function (array $l) use ($no) { if (isset($l[$no])) $l[$no]['accuse_le'] = date('c'); return $l; });
    return $ok;
}

/** Conditions de vente jointes aux mails : [empreinte, octets], ou null si le fichier manque. Fabriquées par scripts/conditions-pdf.mjs. */
function conditions_actuelles(): ?array {
    $o = @file_get_contents((config()['conditions'] ?? __DIR__) . '/conditions.pdf');
    return is_string($o) && str_starts_with($o, '%PDF') ? [substr(hash('sha256', $o), 0, 16), $o] : null;
}
/** Garde chaque version acceptée par un acheteur : c'est celle-là qui compte, même si le site change ensuite. */
function archiver_conditions(): ?string {
    if (!$x = conditions_actuelles()) return null;
    $d = dossier_donnees() . '/conditions';
    if (!is_dir($d)) @mkdir($d, 0700);
    if (!is_file("$d/$x[0].pdf")) file_put_contents("$d/$x[0].pdf", $x[1], LOCK_EX);
    return $x[0];
}
function conditions_acceptees(array $commandes): array {
    $p = [];
    foreach (array_unique(array_filter(array_column($commandes, 'conditions'))) as $v) {
        $o = preg_match('/^[a-f0-9]{16}$/', (string)$v) ? @file_get_contents(dossier_donnees() . "/conditions/$v.pdf") : false;
        if ($o) $p[] = ['Conditions-LMNP-pas-a-pas' . ($p ? '-' . (count($p) + 1) : '') . '.pdf', 'application/pdf', $o];
    }
    return $p;
}
