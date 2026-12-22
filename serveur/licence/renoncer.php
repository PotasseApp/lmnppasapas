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
$nom = $propre(parametre($s, 'nom', 160));
$mail = trim(parametre($s, 'mail', 254));
$ref = $propre(parametre($s, 'ref', 60));
$produits = lire_produits($s['p'] ?? '');
if (!$envoi && !$produits) $produits = [];
$champs = '<input type="hidden" name="nom" value="' . e($nom) . '"><input type="hidden" name="mail" value="' . e($mail) . '"><input type="hidden" name="ref" value="' . e($ref) . '"><input type="hidden" name="p" value="' . e(implode(',', $produits)) . '">';
$erreur = '';
if ($envoi) {
    if (!origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Rechargez la page et réessayez.</p>'); }
    if (mb_strlen($nom) < 2) $erreur = 'Indiquez votre nom.';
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
if (!limite_ok('renoncer', 5) || !limite_ok('renoncer-mail', 3, strtolower($mail))) { http_response_code(429); page('Trop de demandes', '<p>Votre demande n\'est pas enregistrée. Réessayez dans une heure, ou écrivez à ' . e($c['expediteur']) . '.</p>'); }

$le = date('c');
$quand = date_exacte($le);
$no = strtoupper(bin2hex(random_bytes(4)));
// Ce que le vendeur doit savoir : les achats de cette adresse, leur âge, et si le code et sa confirmation sont partis.
$achats = [];
foreach (commandes() as $id => $x) if (strcasecmp((string)$x['mail'], $mail) === 0 && !empty($x['code']) && empty($x['offert']) && array_intersect($produits, produits_de($x))) {
    $achats[] = "commande $id : " . noms_produits(produits_de($x)) . " {$x['annee']}, payée le " . date('d/m/Y H:i', strtotime($x['paye_le'] ?? $x['cree_le'])) . ', ' . (strtotime($x['paye_le'] ?? $x['cree_le']) > time() - 14 * 86400 ? 'MOINS de 14 jours' : 'plus de 14 jours') . ', confirmation ' . (empty($x['mail_le']) ? 'NON envoyée' : 'envoyée');
}
avec_fichier('retractations.json', function (array $l) use ($no, $le, $nom, $mail, $ref, $produits) { $l[$no] = ['le' => $le, 'nom' => $nom, 'mail' => $mail, 'ref' => $ref, 'produits' => $produits, 'accuse_le' => null]; return $l; });
$parti = envoyer_accuse($no);
alerter("retractation-$no", "Rétractation $no reçue le $quand.\nNom : $nom\nMail : $mail\nRéférence donnée : " . ($ref ?: 'aucune') . "\nProduits : $quoi\nAccusé de réception : " . ($parti ? 'envoyé' : 'pas encore parti, nouvel essai à chaque passage de rattrapage.php') . "\n\nAchats de cette adresse :\n" . ($achats ? implode("\n", $achats) : 'aucun trouvé : répondre à la personne') . "\n\nÀ faire sous 14 jours si le droit est ouvert : rembourser chez le prestataire, puis php annuler.php COMMANDE " . implode(',', $produits));
page('Votre rétractation est enregistrée', '<p>Reçue le <strong>' . e($quand) . '</strong>, sous le numéro <strong>' . e($no) . '</strong>.</p><ul><li>' . e($nom) . ', ' . e($mail) . '</li>' . ($ref !== '' ? '<li>Commande ou référence : ' . e($ref) . '</li>' : '') . '<li>Vous renoncez à : <strong>' . e($quoi) . '</strong></li></ul>'
    . ($parti ? '<p>L\'accusé de réception part à cette adresse. Regardez aussi dans les indésirables.</p>' : '<p class="erreur" role="alert">Le mail d\'accusé de réception n\'a pas pu partir tout de suite : nous réessayons. Votre demande est bien enregistrée, gardez une copie de cette page.</p>'));
