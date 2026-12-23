<?php
// Page de retour après paiement : affiche le code, après relecture du paiement chez le prestataire.
// Le lien expire (voir lien_perime) : passé ce délai, il ne montre plus ni le code, ni l'adresse, ni la référence.
declare(strict_types=1);
require __DIR__ . '/lib.php';

config();
$id = parametre($_GET, 'c', 32);
if (!lien_ok($id, parametre($_GET, 's', 40))) { http_response_code(404); page('Page introuvable', '<p>Ce lien est incomplet. Votre code vous a aussi été envoyé par mail.</p><p><a href="perdu.php">J\'ai perdu mon code</a></p>'); }
$c = commande($id);
if ($c && lien_perime($c)) {
    http_response_code(410);
    page('Ce lien a expiré', '<p>Pour protéger votre code, cette page ne l\'affiche plus. Il est toujours valable, et vous pouvez le retrouver :</p>'
      . '<ul><li>dans le mail reçu après votre achat ;</li><li>dans votre fichier .lmnp, si vous l\'aviez déjà collé dans l\'appli puis enregistré ;</li><li>ou en le demandant de nouveau, à l\'adresse mail de l\'achat.</li></ul>'
      . '<p><a class="b" href="perdu.php">Recevoir mon code de nouveau</a></p><p class="petit">Vous n\'avez reçu aucun mail ? L\'adresse était peut-être mal écrite. Écrivez-nous : ' . e(config()['expediteur'] ?? '') . '</p>');
}
try { $c = traiter_commande($id); } catch (Throwable $x) { error_log('licence : retour : ' . $x->getMessage()); $c = commande($id); }
if (!$c) { http_response_code(404); page('Commande introuvable', '<p>Cette commande n\'existe plus. Si vous avez payé, demandez votre code avec <a href="perdu.php">J\'ai perdu mon code</a>.</p>'); }

if (!empty($c['code']) && $c['etat'] !== 'rembourse') {
    page('Merci, voici votre code', '<p>Copiez-le en entier, puis collez-le dans l\'appli : étape 7 ou écran Quittances, « Votre code ».</p>'
      . '<textarea readonly rows="8" aria-label="Votre code">' . e($c['code']) . '</textarea>'
      . '<p>' . (empty($c['mail_le']) ? 'Le mail n\'est pas encore parti : gardez cette page ouverte ou copiez le code maintenant.' : 'Il vous est aussi envoyé à <strong>' . e($c['mail']) . '</strong>. Regardez dans les indésirables s\'il n\'arrive pas. Cette page l\'affiche pendant 24 heures.') . '</p>'
      . '<p class="petit">' . e(noms_produits(produits_de($c))) . ', année ' . e($c['annee']) . ', référence ' . e(afficher_reference($c['reference'])) . '.' . (empty($c['prix']) ? '' : ' <a href="' . e(lien_facture($id)) . '">Demander une facture</a>') . '</p>');
}
if ($c['etat'] === 'rembourse') page('Commande remboursée', '<p>Cette commande a été remboursée.</p>');
if ($c['etat'] === 'a_verifier') {
    // Le vendeur a pu régler la question entre-temps en offrant le code (offrir.php).
    foreach (codes_de($c['mail']) as $x) if ($x['reference'] === $c['reference'] && $x['annee'] === $c['annee'] && !array_diff(produits_de($c), produits_de($x)))
        page('Votre code est prêt', '<p>Votre paiement a été vérifié et votre code envoyé à <strong>' . e($c['mail']) . '</strong>.</p><p><a href="perdu.php">Je ne l\'ai pas reçu</a></p>');
    page_a_verifier($c['mail']);
}
if ($c['etat'] === 'renonce') page('Vous avez renoncé à cet achat', '<p>Aucun code n\'est délivré. Si vous avez été débité, vous êtes remboursé sous 14 jours.</p>');
if ($c['etat'] === 'refuse') page('Le paiement n\'a pas abouti', '<p>Rien n\'a été débité.</p><p><a class="b" href="payer.php?r=' . e($c['reference']) . '&amp;a=' . e($c['annee']) . '&amp;p=' . e(implode(',', produits_de($c))) . '">Réessayer</a></p>');
$n = min(20, max(0, (int)parametre($_GET, 'n', 2)));
$suite = 'retour.php?c=' . $id . '&s=' . signer_lien($id) . '&n=' . ($n + 1);
page('Paiement en cours de confirmation', '<p>La banque n\'a pas encore répondu. ' . ($n < 20 ? 'Cette page se met à jour toute seule.' : 'Votre code arrivera par mail dès que le paiement sera confirmé.') . '</p><p><a href="' . e($suite) . '">Actualiser</a></p>',
    $n < 20 ? '<meta http-equiv="refresh" content="5;url=' . e($suite) . '">' : '');
