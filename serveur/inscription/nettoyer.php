<?php
// Tâche planifiée (une fois par jour) : efface ce qui n'a plus de raison d'être gardé. Mêmes durées que confidentialite.html.
//   php nettoyer.php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/lib.php';

$n = ['effaces' => 0, 'demandes' => 0, 'lettres' => 0];
avec_fichier('inscrits.json', function (array $l) use (&$n) {
    $date = fn(array $r, string ...$k): int => max(0, ...array_map(fn($x) => (int)strtotime((string)($r[$x] ?? '')), $k));
    foreach ($l as $cle => $r) {
        // Lettre demandée mais jamais confirmée : 30 jours.
        if (($r['lettre'] ?? '') === 'a_confirmer' && ($date($r, 'lettre_demandee') ?: $date($r, 'cgu', 'cree')) < strtotime('-30 days')) { $r['lettre'] = 'non'; unset($r['lettre_demandee']); $n['demandes']++; }
        // Lettre confirmée : 3 ans au plus sans nouvelle réaction (une nouvelle confirmation repart pour 3 ans).
        if (($r['lettre'] ?? '') === 'oui' && $date($r, 'lettre_confirmee') < strtotime('-3 years')) { $r['lettre'] = 'non'; $n['lettres']++; }
        // Accès : 2 ans après le dernier échange. Une date illisible compte comme ancienne.
        if (($r['lettre'] ?? '') !== 'oui' && $date($r, 'cree', 'cgu', 'dernier_mail', 'lettre_confirmee', 'lettre_quittee') < strtotime('-2 years')) { unset($l[$cle]); $n['effaces']++; continue; }
        $l[$cle] = $r;
    }
    return $l;
});
// Empreintes des connexions : une heure, même si personne ne revient sur le formulaire.
avec_fichier('limites.json', fn(array $l) => array_filter(array_map(fn($t) => array_values(array_filter((array)$t, fn($x) => is_int($x) && $x > time() - 3600)), $l)));
echo "Accès effacés : {$n['effaces']}, demandes de lettre expirées : {$n['demandes']}, abonnements terminés : {$n['lettres']}\n";
