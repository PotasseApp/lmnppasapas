<?php
// Page « Payer » : la référence, l'année et le produit viennent de l'appli. L'acheteur choisit ses options, voit le
// total, donne son adresse mail, puis paie sur la page du prestataire. Aucun numéro de carte ne passe ici.
declare(strict_types=1);
require __DIR__ . '/lib.php';

$c = config();
$envoi = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$source = $envoi ? $_POST : $_GET;
$reference = lire_reference(parametre($source, 'r', 40));
$annee = (int)parametre($source, 'a', 4);
if ($reference === '' || !annee_ok($annee)) {
    http_response_code(400);
    page('Référence incomplète', '<p>Cette page s\'ouvre depuis l\'appli : étape 7, bouton « Payer ». Si vous avez copié l\'adresse, elle a été coupée.</p><p><a class="b" href="' . e($c['appli']) . '">Ouvrir l\'appli</a></p>');
}
$catalogue = catalogue_de($annee);
$demandes = lire_produits($source['p'] ?? '');
$produits = array_values(array_intersect($demandes, array_keys($catalogue)));
if (!$catalogue || ($demandes && !$produits)) {
    http_response_code(404);
    page('Pas encore en vente', '<p><strong>' . e(noms_produits($demandes ?: array_keys($c['produits']))) . ' ' . e($annee) . '</strong> : rien n\'a été débité. Une déclaration est mise en vente quand les formulaires officiels de l\'année sont parus et vérifiés dans l\'appli.</p><p><a class="b" href="' . e($c['appli']) . '">Retour à l\'appli</a></p>');
}
$hors_vente = produits_inconnus($source['p'] ?? '') || count($produits) < count($demandes) ? 'Une ligne demandée n\'est pas en vente pour le moment. Elle n\'est pas comptée ici.' : '';
// Premier écran : le choix, avec les prix. Il est sauté quand il n'y a qu'un seul produit en vente.
if (!$envoi && count($catalogue) > 1 && (!$produits || !isset($_GET['total']))) {
    $lignes = '';
    foreach ($catalogue as $k => $x) $lignes .= '<label class="choix"><input type="checkbox" name="p[]" value="' . e($k) . '"' . (in_array($k, $produits, true) ? ' checked' : '') . '><strong>' . e($x['nom']) . ' ' . e($annee) . ' : ' . e(euros(prix_de($k))) . '</strong><br><span class="petit">' . e(trim(phrase_lancement($k) . ' ' . ($x['detail'] ?? ''))) . '</span></label>';
    page('Votre choix', ($hors_vente !== '' ? '<p class="erreur" role="alert">' . e($hors_vente) . '</p>' : '') . (isset($_GET['total']) ? '<p class="erreur" role="alert">Cochez au moins une ligne.</p>' : '')
        . '<form method="get" action="payer.php"><input type="hidden" name="r" value="' . e($reference) . '"><input type="hidden" name="a" value="' . e($annee) . '"><input type="hidden" name="total" value="1">'
        . $lignes . '<p><button>Voir le total</button></p></form><p class="petit">Référence : ' . e(afficher_reference($reference)) . '. Elle doit être identique à celle affichée dans l\'appli.</p>');
}
if (!$produits) $produits = [array_key_first($catalogue)];
$mail = trim(parametre($source, 'mail', 254));
$erreur = $envoi ? '' : $hors_vente;
$autre = isset($_POST['autre']);   // l'acheteur a été prévenu qu'un autre paiement est déjà ouvert

if ($envoi) {
    if (!origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Repartez de l\'appli, étape 7.</p>'); }
    // Le total débité est celui qui était affiché : si le prix ou la liste a changé entre-temps, on le montre d'abord.
    if (parametre($_POST, 't', 9) !== (string)total($produits) || $hors_vente !== '') $erreur = ($hors_vente !== '' ? $hors_vente . ' ' : '') . 'Le total a changé depuis l\'ouverture de cette page. Le voici à jour : relisez-le avant de payer.';
    elseif (!mail_valide($mail)) $erreur = 'Vérifiez l\'adresse mail : c\'est là que le code est envoyé.';
    elseif (!isset($_POST['cgv'], $_POST['accord'])) $erreur = 'Cochez les deux cases pour continuer.';
    elseif (!limite_ok('payer', 10)) { http_response_code(429); $erreur = 'Trop de demandes depuis cette connexion. Réessayez dans une heure.'; }
    if ($erreur === '') {
        try { cle_de_signature(); } catch (Throwable $x) { alerter('cle-' . date('Y-m-d'), 'Vente arrêtée : ' . $x->getMessage()); indisponible($x->getMessage()); }
        $meme = fn(array $x) => $x['reference'] === $reference && $x['annee'] === $annee && strcasecmp($x['mail'], $mail) === 0;
        // Paiement déjà commencé, même refusé une première fois : il est relu, car la notification a pu ne pas arriver encore.
        foreach (commandes() as $k => $x) if ($meme($x) && empty($x['code']) && in_array($x['etat'], ['attente', 'refuse', 'a_verifier'], true) && !empty($x['paiement'])) {
            try { traiter_commande((string)$k); } catch (Throwable $t) {
                error_log('licence : relecture avant paiement : ' . $t->getMessage());
                http_response_code(503);
                page('Un paiement est peut-être déjà en cours', '<p>Vous avez commencé un paiement pour cette déclaration, et la banque ne répond pas pour le moment. <strong>Ne payez pas de nouveau.</strong> Si le premier paiement est passé, votre code arrivera par mail. Sinon, réessayez dans une heure.</p>');
            }
        }
        // Déjà payée avec cette adresse : on renvoie le code au lieu de faire payer deux fois.
        $deja = avec_id(array_filter(commandes(), fn($x) => !empty($x['code']) && $x['etat'] !== 'rembourse' && $meme($x)));
        $payes = $deja ? array_merge(...array_map('produits_de', $deja)) : [];
        $restants = array_values(array_diff($produits, $payes));
        // Argent reçu mais montant inattendu : le vendeur vérifie, l'acheteur ne doit surtout pas repayer.
        foreach (commandes() as $x) if ($meme($x) && $x['etat'] === 'a_verifier' && empty($x['code']) && array_intersect(produits_de($x), $restants)) page_a_verifier($mail);
        if ($restants && count($restants) < count($produits)) {
            $erreur = 'Déjà payé avec cette adresse, donc retiré : ' . noms_produits(array_values(array_intersect($produits, $payes))) . '. Voici le nouveau total.';
            $produits = $restants;
        }
        if (!$restants) {
            $suite = ['envoye' => 'Le code vient de vous être renvoyé par mail.', 'deja' => 'Le code vous a déjà été envoyé il y a moins d\'une heure : regardez aussi dans les indésirables.',
                'echec' => 'Le mail n\'a pas pu partir : réessayez dans quelques minutes avec « J\'ai perdu mon code ».'][!empty($deja[0]['mail_le']) && strtotime($deja[0]['mail_le']) > time() - 300 ? 'deja' : renvoyer_codes($deja)];
            page('Déjà payée', '<p>Vous avez déjà payé cela avec cette adresse : ' . e(noms_produits($produits)) . '. ' . e($suite) . ' Rien de plus n\'a été débité.</p><p><a href="perdu.php">J\'ai perdu mon code</a></p>');
        }
    }
    if ($erreur === '' && !$autre) {
        // Un autre panier, avec un produit en commun, attend déjà son paiement : les deux pourraient être payés.
        foreach (commandes() as $x) if ($meme($x) && $x['etat'] === 'attente' && empty($x['renonce_le']) && !empty($x['url']) && strtotime($x['cree_le']) > time() - 1800 && array_intersect(produits_de($x), $produits) && (produits_de($x) !== $produits || $x['centimes'] !== total($produits))) {
            $erreur = 'Vous avez déjà ouvert un paiement de ' . euros($x['centimes']) . ' (' . noms_produits(produits_de($x)) . '). Ne payez pas les deux : fermez l\'ancienne page de paiement, puis validez ce nouveau total.';
            $autre = true;
            break;
        }
    }
    if ($erreur === '') {
        // La place est réservée sous verrou avant d'appeler le prestataire : un double clic retombe sur le même paiement.
        $id = bin2hex(random_bytes(16));
        $existante = null;
        avec_fichier('commandes.json', function (array $l) use ($id, $reference, $annee, $mail, $produits, $meme, &$existante) {
            foreach ($l as $k => $x) if ($meme($x) && empty($x['renonce_le']) && produits_de($x) === $produits && $x['centimes'] === total($produits) && $x['etat'] === 'attente' && empty($x['code']) && strtotime($x['cree_le']) > time() - 1800) {
                if (empty($x['url']) && strtotime($x['cree_le']) < time() - 60) { unset($l[$k]); continue; }   // création interrompue : on reprend
                $existante = (string)$k;
                return $l;
            }
            $l[$id] = ['etat' => 'attente', 'reference' => $reference, 'annee' => $annee, 'produits' => $produits, 'mail' => $mail, 'centimes' => total($produits), 'prix' => array_combine($produits, array_map('prix_de', $produits)), 'numero' => strtoupper(substr($id, 0, 8)), 'conditions' => archiver_conditions(), 'paiement' => null, 'url' => null, 'cree_le' => date('c'), 'accord_le' => date('c'), 'code' => null, 'mail_le' => null];
            return $l;
        });
        if ($existante !== null) {
            for ($i = 0; $i < 20 && empty(commande($existante)['url']); $i++) usleep(250000);
            $url = commande($existante)['url'] ?? null;
            if (!$url) indisponible('paiement déjà en préparation');
        } else {
            try {
                $p = prestataire()->creer($id, total($produits), $mail, lien_retour($id));
                if (!is_string($p['id'] ?? null) || !preg_match('#^https://|^http://127\.0\.0\.1:#', (string)($p['url'] ?? ''))) throw new RuntimeException('réponse du prestataire illisible');
            } catch (Throwable $x) {
                avec_fichier('commandes.json', function (array $l) use ($id) { unset($l[$id]); return $l; });
                indisponible('création du paiement : ' . $x->getMessage());
            }
            $gardee = false;
            avec_fichier('commandes.json', function (array $l) use ($id, $p, &$gardee) {
                if (!isset($l[$id])) return $l;   // réponse arrivée après plus d'une minute : un second clic a pris la place
                $l[$id]['paiement'] = $p['id']; $l[$id]['url'] = $p['url']; $gardee = true;
                return $l;
            });
            if (!$gardee) indisponible('création du paiement trop lente, commande déjà remplacée');
            $url = $p['url'];
        }
        header('Location: ' . $url, true, 303);
        exit;
    }
}

$cgv = trim((string)$c['cgv']) !== '' ? '<a href="' . e($c['cgv']) . '" target="_blank" rel="noopener">conditions de vente</a>' : 'conditions de vente';
$prix = euros(total($produits));
$recap = '';
foreach ($produits as $k) $recap .= '<li>' . e($catalogue[$k]['nom']) . ' ' . e($annee) . ' : <strong>' . e(euros(prix_de($k))) . '</strong><br><span class="petit">' . e(trim(phrase_lancement($k) . ' ' . ($catalogue[$k]['detail'] ?? ''))) . '</span></li>';
page('Payer ' . $prix,
    ($erreur !== '' ? '<p class="erreur" role="alert">' . e($erreur) . '</p>' : '')
  . '<ul>' . $recap . '</ul>'
  . '<p class="prix">Total : ' . e($prix) . ' TTC</p>'
  . '<p>Pour un SIRET et une année. Paiement par carte, une seule fois. Aucun renouvellement automatique.</p>'
  . '<p>Avant de payer, vérifiez que l\'appli gère votre situation : <a href="' . e(preg_replace('#/[^/]*$#', '/', $c['appli']) . 'conditions.html#limites') . '" target="_blank" rel="noopener">liste des cas non gérés</a>.</p>'
  . '<p>Référence : <strong>' . e(afficher_reference($reference)) . '</strong><br><span class="petit">Elle doit être identique à celle affichée dans l\'appli.</span></p>'
  . '<form method="post" action="payer.php"><input type="hidden" name="r" value="' . e($reference) . '"><input type="hidden" name="a" value="' . e($annee) . '"><input type="hidden" name="p" value="' . e(implode(',', $produits)) . '"><input type="hidden" name="t" value="' . e(total($produits)) . '">' . ($autre ? '<input type="hidden" name="autre" value="1">' : '')
  . '<label>Votre adresse mail, pour recevoir le code<input type="email" name="mail" required maxlength="254" autocomplete="email" value="' . e($mail) . '"></label>'
  . '<label><input type="checkbox" name="cgv" required>J\'ai lu et j\'accepte les ' . $cgv . '.</label>'
  . '<label><input type="checkbox" name="accord" required>Je demande à recevoir mon code tout de suite, avant la fin du délai de rétractation de 14 jours. Je reconnais que je perdrai mon droit de rétractation dès que le code m\'aura été fourni.</label>'
  . (in_array('quittances', $produits, true) ? '<p class="petit">L\'option Quittances reste remboursable sur simple demande pendant 14 jours.</p>' : '')
  . '<p><button>Commander et payer ' . e($prix) . '</button></p></form>'
  . (count($catalogue) > 1 ? '<p><a href="payer.php?r=' . e($reference) . '&amp;a=' . e($annee) . '&amp;p=' . e(implode(',', $produits)) . '">Changer mon choix</a></p>' : '')
  . '<p class="petit">Vos chiffres ne sont pas transmis. Votre SIRET ne l\'est pas en clair : nous recevons une référence calculée à partir de lui.' . (trim((string)$c['vendeur']) !== '' ? '<br>Vendeur : ' . e($c['vendeur']) : '') . '</p>');
