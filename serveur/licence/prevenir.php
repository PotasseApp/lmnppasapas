<?php
// Message aux acheteurs, en ligne de commande (la même chose existe dans admin.php). Pas pour la publicité.
//   php prevenir.php message.txt --essai vous@exemple.fr [--annee 2026] [--produit declaration]
//   php prevenir.php message.txt --envoyer NOMBRE        [--annee 2026] [--produit declaration]
// L'essai envoie le message à vous seul et affiche le nombre d'acheteurs. L'envoi réel demande un essai du même texte, et ce
// nombre exact. Envoi interrompu ? La même commande reprend : chaque acheteur ne reçoit le message qu'une fois.
//
// message.txt : 1re ligne = sujet, ligne vide, puis le texte. Une ligne vide sépare les paragraphes ; des lignes qui
// commencent par « - » font une liste ; « [Texte](https://adresse) », seul sur sa ligne, fait un lien. Modèles : modeles/.
declare(strict_types=1);
require __DIR__ . '/lib.php';
en_ligne_de_commande();
$fin = function (string $t): never { fwrite(STDERR, $t . "\n"); exit(1); };
$usage = "Usage : php prevenir.php message.txt --essai adresse | --envoyer NOMBRE [--annee AAAA] [--produit nom]";
$fichier = $argv[1] ?? '';
$opt = [];
for ($i = 2; $i < count($argv); $i += 2) {
    if (!in_array($argv[$i], ['--essai', '--envoyer', '--annee', '--produit'], true) || !isset($argv[$i + 1]) || isset($opt[$argv[$i]])) $fin($usage);
    $opt[$argv[$i]] = $argv[$i + 1];
}
if (!is_file($fichier) || isset($opt['--essai']) === isset($opt['--envoyer'])) $fin($usage);
$produit = $opt['--produit'] ?? null;
if (isset($opt['--annee']) && !(preg_match('/^\d{4}$/', $opt['--annee']) && annee_ok((int)$opt['--annee']))) $fin("Année illisible : {$opt['--annee']}");
$annee = isset($opt['--annee']) ? (int)$opt['--annee'] : null;
if ($produit !== null && !isset(config()['produits'][$produit])) $fin("Produit inconnu : $produit");

$brut = str_replace("\r\n", "\n", (string)preg_replace('/^\xEF\xBB\xBF/', '', (string)file_get_contents($fichier)));
[$sujet, $texte] = array_pad(preg_split('/\n\s*\n/', trim($brut), 2), 2, '');
[, $erreur] = analyser_message($sujet, $texte);
if ($erreur !== null) $fin($erreur);
$total = count(cibles_message($annee, $produit));
$qui = qui_message($annee, $produit);

if (isset($opt['--essai'])) {
    if (!mail_valide($opt['--essai'])) $fin('Adresse d\'essai illisible.');
    if (essayer_message($sujet, $texte, $annee, $produit, $opt['--essai']) === null) $fin('L\'essai n\'est pas parti. Le détail est dans le journal du serveur.');
    echo "Essai envoyé à {$opt['--essai']}. Relisez-le.\n$total $qui recevraient ce message.\n" . ($total ? "Pour l'envoyer : php prevenir.php " . escapeshellarg($fichier) . " --envoyer $total" . ($annee !== null ? " --annee $annee" : '') . ($produit !== null ? " --produit $produit" : '') . "\n" : '');
    exit;
}
$cle = cle_message($sujet, $texte, $annee, $produit);
if (empty(messages()[$cle]['essai_le'])) $fin('Ce texte n\'a pas encore été essayé avec ces réglages. Lancez d\'abord --essai et relisez le mail reçu.');
if ($opt['--envoyer'] !== (string)$total) $fin("$total $qui sont concernés, et non {$opt['--envoyer']}. Vérifiez les réglages, puis relancez avec ce nombre.");
$n = envoyer_lot($cle, PHP_INT_MAX) ?? $fin('Un envoi est déjà en cours.');
echo "Envoyés : {$n['partis']}. Déjà faits avant : {$n['deja']}. Adresses refusées : " . count($n['refuses']) . ". Restent à envoyer : {$n['reste']}.\n";
if ($n['refuses']) echo "Refusées par la messagerie, à joindre autrement :\n" . implode("\n", $n['refuses']) . "\n";
if ($n['reste']) echo "Relancez la même commande plus tard : seuls ceux qui restent recevront le message.\n";
exit($n['refuses'] || $n['reste'] ? 1 : 0);
