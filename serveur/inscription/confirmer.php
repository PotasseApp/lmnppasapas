<?php
// Confirmation de l'inscription à la lettre d'info (lien reçu par mail).
// Le lien affiche un bouton : un clic est nécessaire (les antivirus qui « visitent » les liens ne confirment rien).
declare(strict_types=1);
require __DIR__ . '/lib.php';

$id = (string)($_REQUEST['i'] ?? '');
$sig = (string)($_REQUEST['s'] ?? '');
if (!signature_ok('confirmer', $id, $sig)) { http_response_code(400); page('Lien invalide', '<p>Ce lien est incomplet ou a expiré.</p>'); }

$idH = htmlspecialchars($id, ENT_QUOTES, 'UTF-8');
$sigH = htmlspecialchars($sig, ENT_QUOTES, 'UTF-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    page('Confirmer la lettre d\'info', '<p>Un clic pour recevoir les nouveautés et les rappels fiscaux de LMNP pas à pas.</p>'
        . "<form method=\"post\"><input type=\"hidden\" name=\"i\" value=\"$idH\"><input type=\"hidden\" name=\"s\" value=\"$sigH\"><button type=\"submit\">Je confirme</button></form>");
}
if (!limite_ok('confirmer', 20)) { http_response_code(429); page('Un instant', '<p>Trop de demandes. Réessayez dans une heure.</p>'); }

$trouve = false;
avec_fichier('inscrits.json', function (array $inscrits) use ($id, &$trouve) {
    foreach ($inscrits as $k => $r) {
        if (($r['id'] ?? '') === $id) {
            if (($r['lettre'] ?? '') === 'a_confirmer' || ($r['lettre'] ?? '') === 'oui') { $inscrits[$k]['lettre'] = 'oui'; $inscrits[$k]['lettre_confirmee'] = gmdate('c'); unset($inscrits[$k]['lettre_demandee']); $trouve = true; }
            break;
        }
    }
    return $inscrits;
});
page($trouve ? 'C\'est confirmé' : 'Rien à confirmer', $trouve
    ? '<p>Vous recevrez la lettre d\'info. Chaque mail contient un lien pour vous désinscrire en un clic.</p>'
    : '<p>Cette adresse n\'a pas demandé la lettre d\'info, ou s\'en est désinscrite.</p>');
