<?php
// « Demander une facture » : ouverte par le lien signé du mail de confirmation (ou de la page de retour). L'acheteur
// donne le nom et l'adresse à imprimer, relit, confirme. Le document part à l'adresse mail de l'achat, et à elle seule.
// Sans réglage « facture » dans config.php, la demande est transmise au vendeur.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$conf = config();
$envoi = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$s = $envoi ? $_POST : $_GET;
$id = parametre($s, 'c', 32);
$sig = parametre($s, 's', 40);
$ecrire = '<p class="petit">Une question ? Écrivez-nous : ' . e($conf['expediteur'] ?? '') . '</p>';
if (!lien_ok($id, $sig, 'facture')) { http_response_code(404); page('Page introuvable', '<p>Ce lien est incomplet. Il se trouve dans le mail reçu après votre achat, sous « Votre reçu ».</p><p><a href="perdu.php">Recevoir ce mail de nouveau</a></p>' . $ecrire); }
$c = commande($id);
if (!$c) { http_response_code(404); page('Commande introuvable', '<p>Cette commande n\'existe plus.</p>' . $ecrire); }
if ($c['etat'] === 'rembourse') page('Commande remboursée', '<p>Cette commande a été remboursée en entier : il n\'y a plus rien à facturer.</p>' . $ecrire);
if (!empty($c['offert']) || empty($c['prix'])) page('Pas de facture pour cette commande', '<p>Ce code vous a été offert : il n\'y a rien à facturer.</p>' . $ecrire);
if (empty($c['code'])) page('Paiement pas encore confirmé', '<p>La facture pourra être demandée quand le paiement sera confirmé et le code envoyé.</p>' . $ecrire);
if ($envoi && !origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Rechargez la page et réessayez.</p>'); }

$cache = '<input type="hidden" name="c" value="' . e($id) . '"><input type="hidden" name="s" value="' . e($sig) . '">';
$no = facture_de($id);
if ($no !== null) {
    if (!$envoi || !isset($_POST['renvoyer'])) page('Votre facture est déjà faite', '<p>Facture <strong>' . e($no) . '</strong>, envoyée à l\'adresse mail de l\'achat.</p><form method="post" action="facture.php">' . $cache . '<p><button name="renvoyer" value="1">Me l\'envoyer de nouveau</button></p></form><p class="petit">Une facture déjà faite ne peut pas être modifiée. S\'il y a une erreur, écrivez-nous : ' . e($conf['expediteur']) . '. Nous l\'annulerons et vous pourrez en demander une autre.</p>');
    if (!limite_ok('facture-renvoi', 1, $id)) page('Facture déjà envoyée', '<p>Elle est partie il y a moins d\'une heure. Regardez aussi dans les indésirables.</p>' . $ecrire);
    avec_fichier('factures.json', function (array $l) use ($no) { if (!empty($l[$no]['mail_le'])) $l[$no]['mail_le'] = null; return $l; });
    page('Facture ' . $no, envoyer_facture($no) ? '<p>Elle vient de repartir à l\'adresse mail de l\'achat.</p>' : '<p class="erreur" role="alert">Le mail n\'a pas pu partir tout de suite. Il sera renvoyé tout seul dans les minutes qui viennent.</p>');
}
if (!empty($c['facture_demandee_le'])) page('Votre demande est transmise', '<p>Nous avons reçu votre demande de facture le <strong>' . e(date('d/m/Y', strtotime($c['facture_demandee_le']))) . '</strong>. Elle vous est envoyée à l\'adresse mail de l\'achat.</p>' . $ecrire);

$propre = fn(string $x) => trim((string)preg_replace('/[ \t]+/u', ' ', (string)preg_replace('/[\p{Cf}]/u', '', mb_scrub($x, 'UTF-8'))));
[$nom, $refusNom] = imprimable($propre(parametre($s, 'nom', 500)));
$adresse = array_values(array_filter(array_map($propre, preg_split('/\R/u', parametre($s, 'adresse', 2000)) ?: []), fn($x) => $x !== ''));
$refusAdresse = '';
foreach ($adresse as $i => $x) { [$adresse[$i], $r] = imprimable($x); $refusAdresse .= $r; }
$erreur = '';
if ($envoi) {
    if ($refusNom . $refusAdresse !== '') $erreur = 'Ce caractère ne peut pas être imprimé : ' . mb_substr($refusNom . $refusAdresse, 0, 20) . '. Écrivez-le autrement.';
    elseif (mb_strlen($nom) < 2 || mb_strlen($nom) > 120) $erreur = 'Indiquez votre nom et votre prénom, ou le nom de votre société.';
    elseif (count($adresse) < 2 || count($adresse) > 5) $erreur = 'Écrivez l\'adresse sur 2 à 5 lignes : la rue, puis le code postal et la ville.';
    elseif (max(array_map('mb_strlen', $adresse)) > 100) $erreur = 'Une ligne de l\'adresse est trop longue : 100 caractères au plus.';
}
$lignes = '';
$dus = array_intersect_key($c['prix'], array_flip(produits_de($c)));
foreach ($dus as $k => $n) $lignes .= '<li>' . e(noms_produits([$k])) . ' ' . e($c['annee']) . ' : ' . e(euros($n)) . ' TTC</li>';
if (!$envoi || $erreur !== '' || isset($_POST['modifier'])) {
    page('Demander une facture', ($erreur !== '' ? '<p class="erreur" role="alert">' . e($erreur) . '</p>' : '')
        . '<p>Commande <strong>' . e($c['numero']) . '</strong> du ' . e(date('d/m/Y', strtotime($c['cree_le']))) . '&nbsp;:</p><ul>' . $lignes . '</ul>'
        . '<form method="post" action="facture.php">' . $cache
        . '<label>Nom et prénom, ou nom de la société<input type="text" name="nom" required maxlength="120" autocomplete="name" value="' . e($nom) . '"></label>'
        . '<label>Adresse, comme sur une enveloppe<textarea name="adresse" required rows="4" maxlength="600" autocomplete="street-address" style="font:inherit;word-break:normal">' . e(implode("\n", $adresse)) . '</textarea></label>'
        . '<p><button name="etape" value="relire">Continuer</button></p></form>'
        . '<p class="petit">Ce nom et cette adresse servent seulement à la facture. Ils sont gardés 10 ans avec elle, comme la loi le demande.</p>');
}
$fiche = '<p><strong>' . e($nom) . '</strong><br>' . implode('<br>', array_map('e', $adresse)) . '</p>';
if (parametre($_POST, 'etape', 10) !== 'confirmer') {
    page('Relisez votre facture', '<p>Elle sera faite au nom de :</p>' . $fiche . '<p>Pour :</p><ul>' . $lignes . '</ul><p>Une fois faite, elle ne peut plus être modifiée.</p>'
        . '<form method="post" action="facture.php">' . $cache . '<input type="hidden" name="nom" value="' . e($nom) . '"><input type="hidden" name="adresse" value="' . e(implode("\n", $adresse)) . '">'
        . '<p><button name="etape" value="confirmer">Confirmer</button></p><p><button class="discret" name="modifier" value="1">Modifier</button></p></form>');
}
if (!limite_ok('facture', 10)) { http_response_code(429); page('Trop de demandes', '<p>Rien n\'a été enregistré. Réessayez dans une heure.</p>'); }

if (empty($conf['facture'])) {
    $nouvelle = false;
    avec_fichier('commandes.json', function (array $l) use ($id, &$nouvelle) { if (isset($l[$id]) && empty($l[$id]['facture_demandee_le'])) { $l[$id]['facture_demandee_le'] = date('c'); $nouvelle = true; } return $l; });
    if ($nouvelle) alerter("facture-$id", "Facture demandée pour la commande {$c['numero']}. Le nom et l'adresse sont dans le mail au vendeur.",
        "\n\nÀ faire et à envoyer à : {$c['mail']}\n\n$nom\n" . implode("\n", $adresse) . "\n\n" . implode("\n", array_map(fn($k, $n) => noms_produits([$k]) . " {$c['annee']} : " . euros($n) . ' TTC', array_keys($dus), $dus)) . "\nPayée par carte le " . date('d/m/Y', strtotime($c['paye_le'])) . ", paiement {$c['paiement']}.");
    page('Votre demande est transmise', $fiche . '<p>Vous recevrez la facture à l\'adresse mail de l\'achat.</p>' . $ecrire);
}
try { $no = creer_facture($id, $nom, $adresse); } catch (Throwable $x) {
    alerter("facture-echec-$id-" . date('Y-m-d'), "Facture non faite pour la commande {$c['numero']} : " . $x->getMessage());
    http_response_code(503);
    page('La facture n\'a pas pu être faite', '<p>Nous sommes prévenus. Réessayez plus tard avec le même lien.</p>' . $ecrire);
}
page('Votre facture est prête', '<p>Facture <strong>' . e($no) . '</strong>.</p>' . (envoyer_facture($no) ? '<p>Elle est envoyée à l\'adresse mail de l\'achat. Regardez aussi dans les indésirables.</p>' : '<p class="erreur" role="alert">Le mail n\'a pas pu partir tout de suite. Il sera renvoyé tout seul dans les minutes qui viennent.</p>'));
