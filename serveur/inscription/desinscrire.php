<?php
// Désinscription de la lettre d'info, ou suppression complète des données (droit à l'effacement).
// - lien du mail : affiche un choix, un clic est nécessaire ;
// - désinscription « en un clic » des messageries (RFC 8058) : POST avec List-Unsubscribe=One-Click.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$id = (string)($_REQUEST['i'] ?? '');
$sig = (string)($_REQUEST['s'] ?? '');
if (!signature_ok('desinscrire', $id, $sig)) { http_response_code(400); page('Lien invalide', '<p>Ce lien est incomplet ou a expiré.</p>'); }

$idH = htmlspecialchars($id, ENT_QUOTES, 'UTF-8');
$sigH = htmlspecialchars($sig, ENT_QUOTES, 'UTF-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    $f = fn(string $quoi, string $texte) => "<form method=\"post\"><input type=\"hidden\" name=\"i\" value=\"$idH\"><input type=\"hidden\" name=\"s\" value=\"$sigH\"><input type=\"hidden\" name=\"quoi\" value=\"$quoi\"><button type=\"submit\">$texte</button></form>";
    page('Se désinscrire', '<p>Que voulez-vous faire ?</p>' . $f('lettre', 'Ne plus recevoir la lettre d\'info') . $f('tout', 'Supprimer toutes mes données'));
}
if (!limite_ok('desinscrire', 20)) { http_response_code(429); page('Un instant', '<p>Trop de demandes. Réessayez dans une heure.</p>'); }

$unClic = ($_POST['List-Unsubscribe'] ?? '') === 'One-Click';
$quoi = $unClic ? 'lettre' : (($_POST['quoi'] ?? '') === 'tout' ? 'tout' : 'lettre');

avec_fichier('inscrits.json', function (array $inscrits) use ($id, $quoi) {
    foreach ($inscrits as $k => $r) {
        if (($r['id'] ?? '') === $id) {
            if ($quoi === 'tout') unset($inscrits[$k]);
            else { $inscrits[$k]['lettre'] = 'non'; $inscrits[$k]['lettre_quittee'] = gmdate('c'); }
            break;
        }
    }
    return $inscrits;
});

if ($unClic) { http_response_code(200); exit; }
page($quoi === 'tout' ? 'Données supprimées' : 'C\'est fait', $quoi === 'tout'
    ? '<p>Votre prénom, votre nom et votre adresse ont été effacés. Vos dossiers, eux, sont restés sur votre ordinateur : nous n\'y avons jamais eu accès.</p>'
    : '<p>Vous ne recevrez plus la lettre d\'info.</p>');
