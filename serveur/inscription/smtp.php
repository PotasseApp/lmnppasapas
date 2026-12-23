<?php
// Envoi par une boîte du domaine : connexion chiffrée, certificat vérifié, identifiant et mot de passe.
// La fonction mail() de PHP n'est pas utilisée : désactivée par défaut chez Infomaniak, limitée, et souvent en indésirables.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'smtp.php') { http_response_code(404); exit; }

/** Envoie un message déjà composé. Lève une erreur si la messagerie ne l'a pas accepté ; l'erreur ne contient jamais le mot de passe. */
function envoyer_smtp(array $s, string $de, string $a, string $message, bool $essaiLocal = false): void {
    // Sans chiffrement : seulement pour les essais automatiques, vers cette machine.
    $clair = $essaiLocal && $s['hote'] === '127.0.0.1';
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $s['hote']]]);
    $f = @stream_socket_client(($clair ? 'tcp' : 'ssl') . "://{$s['hote']}:{$s['port']}", $n, $err, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$f) throw new RuntimeException("messagerie injoignable ($n)");
    stream_set_timeout($f, 20);
    $dire = function (?string $ligne, int $attendu) use ($f): void {
        if ($ligne !== null && fwrite($f, $ligne . "\r\n") === false) throw new RuntimeException('messagerie : connexion coupée');
        do { $r = fgets($f, 2048); } while ($r !== false && ($r[3] ?? '') === '-');
        if ($r === false || (int)substr($r, 0, 3) !== $attendu) throw new RuntimeException('messagerie : réponse ' . ($r === false ? 'absente' : substr($r, 0, 3)) . " au lieu de $attendu");
    };
    try {
        $dire(null, 220);
        $dire('EHLO ' . (substr((string)strrchr($de, '@'), 1) ?: 'localhost'), 250);
        $dire('AUTH LOGIN', 334);
        $dire(base64_encode((string)$s['utilisateur']), 334);
        $dire(base64_encode((string)$s['mot_de_passe']), 235);
        $dire("MAIL FROM:<$de>", 250);
        $dire("RCPT TO:<$a>", 250);
        $dire('DATA', 354);
        $corps = preg_replace('/^\./m', '..', $message);
        for ($i = 0, $t = strlen($corps); $i < $t; $i += $k) if (!($k = fwrite($f, substr($corps, $i, 65536)))) throw new RuntimeException('messagerie : envoi interrompu');
        $dire((str_ends_with($corps, "\r\n") ? '' : "\r\n") . '.', 250);
        @fwrite($f, "QUIT\r\n");
    } finally { fclose($f); }
}
