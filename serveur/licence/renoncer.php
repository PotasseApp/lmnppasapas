<?php
// « Renoncer au contrat ici » : rétractation en ligne (code de la consommation, L221-21 et D221-5).
// Trois temps : la demande, sa relecture avec « Confirmer la rétractation », puis l'accusé de réception daté, à l'écran et
// par mail. La réponse est la même que l'achat soit connu ou non : la page ne dit jamais qui a acheté quoi.
// Le remboursement est fait par le vendeur, puis « php annuler.php » annule le code.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$c = config();
$envoi = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$s = $envoi ? $_POST : $_GET;
$propre = fn(string $x) => trim((string)preg_replace('/\s+/u', ' ', (string)preg_replace('/[\p{C}<>]/u', ' ', $x)));
// Un point suivi d'une lettre ferait un lien dans le mail (« site.fr ») : une espace l'en empêche, sans refuser « J.Dupont ».
$nom = (string)preg_replace('/\.(?=\p{L})/u', '. ', $propre(parametre($s, 'nom', 700)));
$mail = trim(parametre($s, 'mail', 254));
$ref = $propre(parametre($s, 'ref', 60));
$produits = lire_produits($s['p'] ?? '');
if (!$envoi && !$produits) $produits = [];
$champs = '<input type="hidden" name="nom" value="' . e($nom) . '"><input type="hidden" name="mail" value="' . e($mail) . '"><input type="hidden" name="ref" value="' . e($ref) . '"><input type="hidden" name="p" value="' . e(implode(',', $produits)) . '">';
$erreur = '';
if ($envoi) {
    if (!origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Rechargez la page et réessayez.</p>'); }
    // Le nom et la référence sont repris dans un mail : ni adresse de site, ni chiffre.
    if (mb_strlen($nom) < 2 || mb_strlen($nom) > 160 || !preg_match("~^[\p{L}\p{M} .,'’()&/-]+$~u", $nom) || str_contains($nom, '//')) $erreur = 'Indiquez seulement votre nom et votre prénom.';
    elseif (!preg_match('/^[A-Za-z0-9 #:-]*$/', $ref)) $erreur = 'La référence contient seulement des lettres et des chiffres. Laissez vide si vous ne l\'avez pas.';
    elseif (!mail_valide($mail)) $erreur = 'Vérifiez l\'adresse mail : c\'est là que part l\'accusé de réception.';
    elseif (!$produits) $erreur = 'Cochez ce que vous voulez annuler.';
}
if (!$envoi || $erreur !== '' || isset($_POST['modifier'])) {
    $cases = '';
    foreach ($c['produits'] as $k => $x) $cases .= '<label class="choix"><input type="checkbox" name="p[]" value="' . e($k) . '"' . (in_array($k, $produits, true) ? ' checked' : '') . '><strong>' . e($x['nom']) . '</strong></label>';
    page('Renoncer au contrat', ($erreur !== '' ? '<p class="erreur" role="alert">' . e($erreur) . '</p>' : '')
        . '<p>Vous avez 14 jours après l\'achat pour changer d\'avis, sans donner de raison. L\'étape suivante vous montre votre demande avant de l\'envoyer.</p>'
        . '<form method="post" action="renoncer.php"><label>Votre nom et prénom<input type="text" name="nom" required maxlength="160" autocomplete="name" value="' . e($nom) . '"></label>'
        . '<label>L\'adresse mail de l\'achat<input type="email" name="mail" required maxlength="254" autocomplete="email" value="' . e($mail) . '"></label>'
        . '<label>Numéro de commande ou référence du dossier, si vous l\'avez<input type="text" name="ref" maxlength="60" autocomplete="off" value="' . e($ref) . '"></label>'
        . '<p>Je renonce à :</p>' . $cases . '<p><button name="etape" value="relire">Continuer</button></p></form>'
        . '<p class="petit">Déclaration : si vous avez demandé votre code tout de suite et que vous l\'avez reçu avec sa confirmation, le droit de rétractation a pris fin. Vous pouvez quand même envoyer votre demande : nous vous répondrons.</p>');
}
$quoi = noms_produits($produits);
if (parametre($_POST, 'etape', 10) !== 'confirmer') {
    page('Vérifiez votre demande', '<ul><li>Nom : <strong>' . e($nom) . '</strong></li><li>Adresse mail : <strong>' . e($mail) . '</strong></li>' . ($ref !== '' ? '<li>Commande ou référence : <strong>' . e($ref) . '</strong></li>' : '') . '<li>Je renonce à : <strong>' . e($quoi) . '</strong></li></ul>'
        . '<p>Après le remboursement, le code correspondant est annulé. Votre fichier et vos chiffres restent à vous.</p>'
        . '<form method="post" action="renoncer.php">' . $champs . '<p><button name="etape" value="confirmer">Confirmer la rétractation</button></p><p><button class="discret" name="modifier" value="1">Modifier</button></p></form>');
}
// Limite par connexion seulement : personne ne peut empêcher quelqu'un d'autre d'exercer son droit.
if (!limite_ok('renoncer', 10)) { http_response_code(429); page('Trop de demandes', '<p>Trop de demandes depuis cette connexion : celle-ci n\'est pas enregistrée. Réessayez dans une heure, ou écrivez à ' . e($c['expediteur']) . '.</p>'); }
[$no, $r] = enregistrer_retractation($nom, $mail, $ref, $produits);
$parti = envoyer_accuses($mail);
prevenir_vendeur();
page('Votre rétractation est enregistrée', '<p>Reçue le <strong>' . e(date_exacte($r['le'])) . '</strong>, sous le numéro <strong>' . e($no) . '</strong>.</p><ul><li>' . e($nom) . ', ' . e($mail) . '</li>' . ($ref !== '' ? '<li>Commande ou référence : ' . e($ref) . '</li>' : '') . '<li>Vous renoncez à : <strong>' . e($quoi) . '</strong></li></ul>'
    . ($parti ? '<p>L\'accusé de réception part à cette adresse. Regardez aussi dans les indésirables.</p>' : '<p class="erreur" role="alert">Le mail d\'accusé de réception partira un peu plus tard. Votre demande est bien enregistrée : gardez une copie de cette page.</p>'));
