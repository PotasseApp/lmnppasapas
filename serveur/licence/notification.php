<?php
// Notification du prestataire (« webhook »). Elle ne fait que réveiller le service : après contrôle de sa signature,
// le paiement est relu chez le prestataire avant de délivrer quoi que ce soit.
declare(strict_types=1);
require __DIR__ . '/lib.php';

function finir(int $code): never { http_response_code($code); entetes_securite('text/plain; charset=utf-8'); exit; }
config();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') finir(405);
$corps = file_get_contents('php://input', false, null, 0, 65537);
if ($corps === false || strlen($corps) > 65536) finir(413);
$entetes = [];
foreach ($_SERVER as $k => $v) if (str_starts_with($k, 'HTTP_') && is_string($v)) $entetes[strtolower(str_replace('_', '-', substr($k, 5)))] = $v;
$paiement = prestataire()->notification($corps, $entetes);
if ($paiement === null) finir(400);
try {
    foreach (commandes() as $id => $c) if (($c['paiement'] ?? '') === $paiement) { traiter_commande((string)$id); finir(204); }
} catch (Throwable $x) { error_log('licence : notification : ' . $x->getMessage()); finir(500); }   // le prestataire réessaiera
// Notification authentique d'une commande que nous n'avons pas : grave seulement si elle est payée.
try { $etat = prestataire()->lire($paiement)['etat'] ?? ''; } catch (Throwable) { $etat = 'paye'; }
if ($etat === 'paye') alerter('inconnu-' . substr(hash('sha256', $paiement), 0, 16), 'Paiement encaissé mais sans commande correspondante : ' . mb_substr(preg_replace('/[^\w-]/', '', $paiement) ?? '', 0, 80) . '. À vérifier chez le prestataire.');
finir(204);
