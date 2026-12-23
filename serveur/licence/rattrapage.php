<?php
// Tâche planifiée (toutes les 10 minutes) : relit les paiements en attente, renvoie les mails qui n'étaient pas partis,
// signale un paiement sans code. Un acheteur reçoit donc son code même si la notification s'est perdue.
//   php rattrapage.php
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
$n = ['relues' => 0, 'servies' => 0, 'erreurs' => 0, 'effacees' => 0];
foreach (commandes() as $id => $c) {
    $id = (string)$id;
    try {
        if (!empty($c['remb_produits']) && empty($c['remb_le'])) envoyer_remboursement($id);
        if (!empty($c['code'])) { if (empty($c['mail_le'])) envoyer_code($id); continue; }
        if (!in_array($c['etat'], ['attente', 'refuse'], true)) continue;
        $age = time() - strtotime($c['cree_le']);
        // Trois jours : à chaque passage. Ensuite une fois par jour, et une dernière fois avant d'effacer.
        if (!empty($c['paiement']) && ($age < 3 * 86400 || $age > 30 * 86400 || ($c['relue_le'] ?? '') !== date('Y-m-d'))) {
            $n['relues']++;
            try { if (!empty(traiter_commande($id)['code'])) { $n['servies']++; continue; } } catch (Throwable $x) {
                if ($age <= 30 * 86400) throw $x;
                alerter("efface-$id", "Commande $id effacée après 30 jours sans avoir pu être relue une dernière fois. À vérifier chez le prestataire : paiement {$c['paiement']}.");
            }
            if ($age >= 3 * 86400) avec_fichier('commandes.json', function (array $l) use ($id) { if (isset($l[$id])) $l[$id]['relue_le'] = date('Y-m-d'); return $l; });
        }
        // Commande jamais payée : effacée au bout de 30 jours (adresse mail sans objet). Une heure si le paiement n'a pas été créé.
        if ($age > 30 * 86400 || (empty($c['paiement']) && $age > 3600)) {
            avec_fichier('commandes.json', function (array $l) use ($id, &$n) { if (isset($l[$id]) && empty($l[$id]['code']) && $l[$id]['etat'] !== 'a_verifier') { unset($l[$id]); $n['effacees']++; } return $l; });
        }
    } catch (Throwable $x) {
        $n['erreurs']++;
        alerter("rattrapage-$id-" . date('Y-m-d'), "Commande $id : " . $x->getMessage());
    }
}
// Factures et avoirs : ceux qui manquent après un remboursement, puis les mails qui n'étaient pas partis.
foreach (factures() as $no => $f) try {
    if ($f['type'] === 'facture') avoirs_dus((string)$f['commande']);
    if (empty($f['mail_le'])) envoyer_facture((string)$no);
} catch (Throwable $x) { $n['erreurs']++; alerter("facture-$no-" . date('Y-m-d'), "Facture $no : " . $x->getMessage()); }
avancer_messages();
effacer_perimes();
// Rétractations : accusés et messages au vendeur qui n'étaient pas partis. Une demande est effacée après 5 ans.
avec_fichier('retractations.json', fn(array $l) => array_filter($l, fn($r) => strtotime($r['le']) > strtotime('-5 years')));
foreach (array_unique(array_column(array_filter(retractations(), fn($r) => empty($r['accuse_le'])), 'mail')) as $m) envoyer_accuses($m);
prevenir_vendeur();
envoyer_alertes();
// Renvois demandés sur « J'ai perdu mon code » quand l'hébergement ne permet pas de répondre avant de chercher.
$file = [];
avec_fichier('renvois.json', function (array $l) use (&$file) { $file = $l; return []; });
foreach (array_unique($file) as $mail) if (is_string($mail) && ($miens = codes_de($mail)) && renvoyer_codes($miens) === 'echec') {
    avec_fichier('renvois.json', function (array $l) use ($mail) { $l[] = $mail; return $l; });
}
touch(dossier_donnees() . '/dernier-passage');   // l'admin prévient si la tâche planifiée s'arrête
echo "Relues : {$n['relues']}, servies : {$n['servies']}, erreurs : {$n['erreurs']}, effacées : {$n['effacees']}\n";
exit($n['erreurs'] ? 1 : 0);
