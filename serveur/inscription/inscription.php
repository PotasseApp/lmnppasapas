<?php
// Reçoit le formulaire « Créer mon accès » de la page d'accueil.
// Ne reçoit que : prénom, nom, mail, accord CGU, accord lettre d'info. Jamais une donnée du dossier.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$c = config();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') repondre(405, ['ok' => false]);

// Seulement depuis notre propre site
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine === '' || !in_array($origine, $c['origines'], true)) repondre(403, ['ok' => false]);
header('Access-Control-Allow-Origin: ' . $origine);
header('Vary: Origin');

$type = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (!str_starts_with($type, 'application/x-www-form-urlencoded')) repondre(415, ['ok' => false]);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 2048) repondre(413, ['ok' => false]);

// Robots : champ piège rempli, ou formulaire rempli en moins de 2,5 s → on répond « ok » sans rien faire.
if (texte_court($_POST['site'] ?? '', 200) !== '' || (int)($_POST['duree'] ?? 0) < 2500) repondre(200);

if (!limite_ok('inscription', (int)$c['max_par_heure_ip'])) repondre(429, ['ok' => false]);

$prenom = texte_court($_POST['prenom'] ?? '', 60);
$nom = texte_court($_POST['nom'] ?? '', 60);
$mail = mb_strtolower(texte_court($_POST['mail'] ?? '', 254));
$cgu = ($_POST['cgu'] ?? '') === '1';
$lettre = ($_POST['lettre'] ?? '') === '1';

if (!nom_valide($prenom) || !nom_valide($nom) || !mail_valide($mail) || !$cgu) repondre(400, ['ok' => false]);

$maintenant = gmdate('c');
$aEnvoyer = false;
$id = '';
avec_fichier('inscrits.json', function (array $inscrits) use ($prenom, $nom, $mail, $lettre, $maintenant, $c, &$aEnvoyer, &$id) {
    $cle = hash('sha256', $mail);
    $r = $inscrits[$cle] ?? null;
    if ($r === null) {
        $r = ['id' => bin2hex(random_bytes(16)), 'mail' => $mail, 'cree' => $maintenant, 'lettre' => 'non', 'dernier_mail' => null,
            // Nom fixé à la première inscription : connaître une adresse ne suffit pas pour le changer.
            'prenom' => $prenom, 'nom' => $nom];
    }
    $r['cgu'] = $maintenant;
    // Lettre d'info : double accord (case cochée, puis clic dans le mail). Jamais de passage direct à « oui ».
    if ($lettre && $r['lettre'] !== 'oui') { $r['lettre'] = 'a_confirmer'; $r['lettre_demandee'] = $maintenant; }
    // Un seul mail de bienvenue par adresse et par période : personne ne peut inonder une boîte.
    $dernier = $r['dernier_mail'] ? strtotime($r['dernier_mail']) : 0;
    if (time() - $dernier > 3600 * (int)$c['delai_mail_h']) { $aEnvoyer = true; $r['dernier_mail'] = $maintenant; }
    $id = $r['id'];
    $inscrits[$cle] = $r;
    return $inscrits;
});

if ($aEnvoyer) {
    $appli = $c['site'] . '/app.html';
    $corps = "Bonjour $prenom,\n\n"
        . "Bienvenue dans LMNP pas à pas ! Votre accès est prêt :\n$appli\n\n"
        . "Rappel : vos chiffres restent sur votre ordinateur. Pensez à enregistrer votre dossier (bouton « Enregistrer »).\n\n";
    if ($lettre) {
        $corps .= "Vous avez demandé à recevoir la lettre d'info. Pour la confirmer, cliquez ici :\n" . lien('confirmer.php', 'confirmer', $id) . "\n\n";
    }
    $desinscrire = lien('desinscrire.php', 'desinscrire', $id);
    $corps .= "—\nLMNP pas à pas · " . $c['site'] . "\n"
        . "Vous n'êtes pas à l'origine de cette inscription ? Ignorez ce mail, ou supprimez vos données ici :\n$desinscrire\n";
    // Mail refusé par la messagerie : on oublie l'envoi, un nouvel essai est possible tout de suite.
    if (!envoyer_mail($mail, 'Bienvenue dans LMNP pas à pas', $corps, $desinscrire)) {
        avec_fichier('inscrits.json', function (array $l) use ($mail) { $k = hash('sha256', $mail); if (isset($l[$k])) $l[$k]['dernier_mail'] = null; return $l; });
    }
}

// Même réponse que l'adresse soit nouvelle ou non : on ne révèle pas qui est inscrit.
repondre(200);
