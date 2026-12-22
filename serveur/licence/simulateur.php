<?php
// Page de paiement du prestataire simulé (essais seulement) : remplace la page où l'on taperait sa carte.
declare(strict_types=1);
require __DIR__ . '/lib.php';
if (config()['mode'] !== ESSAI || config()['prestataire'] !== 'simule') { http_response_code(404); exit; }
$id = parametre($_REQUEST, 'p', 40);
$p = prestataire()->lire($id);
if (($p['etat'] ?? '') === 'inconnu') { http_response_code(404); page('Paiement inconnu', '<p>Ce paiement simulé n\'existe pas.</p>'); }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!origine_ok()) { http_response_code(403); exit; }
    $etat = parametre($_POST, 'choix', 10) === 'payer' ? 'paye' : 'refuse';
    avec_fichier('paiements-simules.json', function (array $l) use ($id, $etat) { if ($l[$id]['etat'] === 'attente') $l[$id]['etat'] = $etat; return $l; });
    header('Location: ' . $p['retour'], true, 303);
    exit;
}
page('Paiement simulé', '<p class="prix">' . e(number_format($p['centimes'] / 100, 2, ',', ' ')) . ' €</p><form method="post"><input type="hidden" name="p" value="' . e($id) . '"><p><button name="choix" value="payer">Accepter le paiement</button> <button name="choix" value="refuser">Refuser</button></p></form>');
