<?php
// Envoi de la lettre d'info aux abonnés confirmés. À lancer en ligne de commande SEULEMENT (SSH Infomaniak) :
//   php envoyer-lettre.php lettre.txt --essai vous@exemple.fr   (un seul envoi, pour relire)
//   php envoyer-lettre.php lettre.txt --envoyer                 (envoi réel)
// lettre.txt : 1re ligne = sujet, puis une ligne vide, puis le texte. « {prenom} » est remplacé par le prénom.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/lib.php';

[$script, $fichier, $mode, $essai] = $argv + [null, null, null, null];
if (!$fichier || !is_file($fichier) || !in_array($mode, ['--essai', '--envoyer'], true)) {
    fwrite(STDERR, "Usage : php envoyer-lettre.php lettre.txt --essai adresse | --envoyer\n");
    exit(1);
}
$brut = (string)file_get_contents($fichier);
[$sujet, $texte] = array_pad(preg_split("/\R\R/u", $brut, 2), 2, '');
$sujet = texte_court($sujet, 150);
if ($sujet === '' || trim($texte) === '') { fwrite(STDERR, "Sujet ou texte vide.\n"); exit(1); }

$inscrits = avec_fichier('inscrits.json', fn(array $i) => $i);
$cibles = array_values(array_filter($inscrits, fn($r) => ($r['lettre'] ?? '') === 'oui'));
if ($mode === '--essai') {
    if (!$essai || !mail_valide($essai)) { fwrite(STDERR, "Adresse d'essai invalide.\n"); exit(1); }
    $cibles = [['id' => str_repeat('0', 32), 'mail' => $essai, 'prenom' => 'Essai']];
}

$n = 0;
foreach ($cibles as $r) {
    $desinscrire = lien('desinscrire.php', 'desinscrire', $r['id']);
    $corps = str_replace('{prenom}', $r['prenom'] ?? '', $texte)
        . "\n\n—\nVous recevez ce mail car vous vous êtes inscrit(e) à la lettre d'info de LMNP pas à pas.\nSe désinscrire en un clic : $desinscrire\n";
    if (envoyer_mail($r['mail'], $sujet, $corps, $desinscrire)) $n++;
    usleep(400000);   // ~150 mails par minute au plus : on reste sous les limites de l'hébergeur
}
echo "$n mail(s) envoyé(s) sur " . count($cibles) . ".\n";
