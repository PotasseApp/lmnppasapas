<?php
// Reçoit la page « Nous écrire » (contact.html) : problème technique ou avis. Le message part dans la boîte de contact, il
// n'est pas gardé ici. Jamais une donnée du dossier.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$c = config();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') repondre(405, ['ok' => false]);
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine === '' || !in_array($origine, $c['origines'], true)) repondre(403, ['ok' => false]);
header('Access-Control-Allow-Origin: ' . $origine);
header('Vary: Origin');
if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/x-www-form-urlencoded')) repondre(415, ['ok' => false]);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 24576) repondre(413, ['ok' => false]);

// Robots : champ piège rempli, ou formulaire rempli en moins de 2,5 s → « ok » sans rien faire.
if (texte_court($_POST['site'] ?? '', 200) !== '' || (int)($_POST['duree'] ?? 0) < 2500) repondre(200);

$ou = ['etape-1' => 'Étape 1', 'etape-2' => 'Étape 2', 'etape-3' => 'Étape 3', 'etape-4' => 'Étape 4', 'etape-5' => 'Étape 5', 'etape-6' => 'Étape 6', 'etape-7' => 'Étape 7',
    'dossier' => 'Dossier', 'outils' => 'Outils', 'paiement' => 'Paiement', 'site' => 'Site', 'autre' => 'Autre'];
$notes = ['oui' => 'aide : oui', 'moyen' => 'aide : un peu', 'non' => 'aide : pas vraiment', '' => 'sans note'];
$avis = ($_POST['motif'] ?? '') === 'avis';
$cleOu = is_string($_POST['ou'] ?? null) ? $_POST['ou'] : '';
$cleNote = is_string($_POST['note'] ?? null) ? $_POST['note'] : '';
$message = texte_long($_POST['message'] ?? '', 2000);
$prenom = texte_court($_POST['prenom'] ?? '', 60);
$mail = texte_court($_POST['mail'] ?? '', 254);
$infos = texte_court($_POST['infos'] ?? '', 200);
if (mb_strlen($message) < 10 || !nom_valide($prenom) || ($mail === '' ? !$avis : !mail_simple($mail)) || ($avis ? !isset($notes[$cleNote]) : !isset($ou[$cleOu]))) repondre(400, ['ok' => false]);

// Par connexion, puis pour tout le monde : une attaque ne remplit pas la boîte.
if (!limite_ok('contact', (int)$c['max_par_heure_ip']) || !limite_ok('contact', (int)($c['max_contact_heure'] ?? 40), true)) repondre(429, ['ok' => false]);

// Le sujet ne contient que des mots prévus ci-dessus ; ce qu'écrit la personne reste dans le corps, en texte simple.
$sujet = $avis ? 'Avis (' . $notes[$cleNote] . ')' : 'Problème technique : ' . $ou[$cleOu];
$corps = $message . "\n\n—\n$prenom" . ($mail !== '' ? " <$mail>" : ', sans adresse mail') . "\n"
    . ($avis ? 'Publication : ' . (($_POST['publier'] ?? '') === '1' ? 'accord donné (prénom seulement)' : 'pas d\'accord') . "\n" : '')
    . ($infos !== '' ? "$infos\n" : '')
    . ($mail !== '' ? "Répondez directement à ce mail. Réponse promise sous 48 h.\n" : '')
    . "Texte écrit par un visiteur : prudence avec les liens.\n";
$vers = (string)($c['contact'] ?? $c['expediteur']);
// Rien n'est gardé ici : si la messagerie refuse, la personne doit le savoir pour ne pas attendre une réponse.
if (!envoyer_mail($vers, $sujet, $corps, null, $mail !== '' ? $mail : null)) repondre(502, ['ok' => false]);
repondre(200);
