<?php
// Message aux acheteurs : erreur découverte dans l'appli, formulaire modifié, règle qui change la déclaration achetée.
// PAS pour la publicité : les acheteurs n'ont pas donné leur accord pour cela (la lettre d'info a son propre outil).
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
$annee = $opt['--annee'] ?? null;
$produit = $opt['--produit'] ?? null;
if ($annee !== null && !(preg_match('/^\d{4}$/', $annee) && annee_ok((int)$annee))) $fin("Année illisible : $annee");
if ($produit !== null && !isset(config()['produits'][$produit])) $fin("Produit inconnu : $produit");

// ---------------------------------------------------------------- le message
$brut = str_replace("\r\n", "\n", (string)preg_replace('/^\xEF\xBB\xBF/', '', (string)file_get_contents($fichier)));
if (!mb_check_encoding($brut, 'UTF-8')) $fin('Le fichier n\'est pas en UTF-8 : les accents seraient abîmés. Enregistrez-le de nouveau en UTF-8.');
[$sujet, $texte] = array_pad(preg_split('/\n\s*\n/', trim($brut), 2), 2, '');
if (trim($sujet) === '' || str_contains($sujet, "\n") || mb_strlen($sujet) > 120) $fin('La première ligne est le sujet (120 caractères au plus), suivie d\'une ligne vide.');
if (trim($texte) === '') $fin('Le texte est vide.');
$blocs = [];
foreach (preg_split('/\n\s*\n/', trim($texte)) as $p) {
    $p = trim($p);
    if (preg_match('#^\[([^\[\]\n]{2,120})\]\((https://[^\s()<>"]{4,300})\)$#', $p, $m)) $blocs[] = ['lien', $m[1], $m[2]];
    elseif (!array_filter(explode("\n", $p), fn($l) => !str_starts_with($l, '- '))) $blocs[] = ['liste', array_map(fn($l) => trim(substr($l, 2)), explode("\n", $p))];
    else $blocs[] = ['p', $p];
}
// Un crochet restant est un passage du modèle à compléter, ou un lien mal écrit.
foreach ([$sujet, ...array_merge(...array_map(fn($b) => is_array($b[1]) ? $b[1] : [$b[1]], $blocs))] as $x) if (preg_match('/[\[\]]|A_REMPLACER/', $x)) $fin("Passage à compléter, ou lien mal écrit :\n$x");
$blocs[] = ['petit', 'Vous recevez ce mail parce que vous avez acheté LMNP pas à pas. Il concerne votre achat : ce n\'est pas une publicité.' . (trim((string)(config()['vendeur'] ?? '')) !== '' ? "\nVendeur : " . config()['vendeur'] : '')];

// ---------------------------------------------------------------- les acheteurs
$cibles = [];
foreach (commandes() as $c) {
    if (empty($c['code']) || $c['etat'] === 'rembourse' || ($annee !== null && $c['annee'] !== (int)$annee) || ($produit !== null && !in_array($produit, produits_de($c), true))) continue;
    $cibles[strtolower($c['mail'])] ??= $c['mail'];
}
$qui = 'acheteur(s)' . ($produit !== null ? ' de ' . config()['produits'][$produit]['nom'] : '') . ($annee !== null ? " pour $annee" : ', toutes années');
$suite = ($annee !== null ? " --annee $annee" : '') . ($produit !== null ? " --produit $produit" : '');
$cle = hash('sha256', json_encode([$sujet, $texte, $annee, $produit], JSON_THROW_ON_ERROR));
$empreinte = fn(string $mail) => substr(hash_hmac('sha256', "message|$cle|$mail", config()['secret']), 0, 32);
$noter = fn(callable $f) => avec_fichier('messages.json', function (array $l) use ($cle, $sujet, $f) { $l[$cle] = $f($l[$cle] ?? ['le' => date('c'), 'sujet' => $sujet, 'essai_le' => null, 'faits' => []]); return $l; });

if (isset($opt['--essai'])) {
    if (!mail_valide($opt['--essai'])) $fin('Adresse d\'essai illisible.');
    if (!envoyer_blocs($opt['--essai'], $sujet, $blocs)) $fin('L\'essai n\'est pas parti. Le détail est dans le journal du serveur.');
    $noter(fn($m) => ['essai_le' => date('c')] + $m);
    echo "Essai envoyé à {$opt['--essai']}. Relisez-le.\n" . count($cibles) . " $qui recevraient ce message.\n" . ($cibles ? "Pour l'envoyer : php prevenir.php " . escapeshellarg($fichier) . ' --envoyer ' . count($cibles) . "$suite\n" : '');
    exit;
}

// ---------------------------------------------------------------- l'envoi
$verrou = fopen(dossier_donnees() . '/messages.envoi', 'c');
if (!$verrou || !flock($verrou, LOCK_EX | LOCK_NB)) $fin('Un envoi est déjà en cours.');
$m = avec_fichier('messages.json', fn(array $l) => $l)[$cle] ?? null;
if (empty($m['essai_le'])) $fin('Ce texte n\'a pas encore été essayé avec ces réglages. Lancez d\'abord --essai et relisez le mail reçu.');
if ($opt['--envoyer'] !== (string)count($cibles)) $fin(count($cibles) . " $qui sont concernés, et non {$opt['--envoyer']}. Vérifiez les réglages, puis relancez avec ce nombre.");
$n = ['partis' => 0, 'deja' => 0];
$refuses = [];
$suivis = 0;
foreach ($cibles as $k => $mail) {
    if (isset($m['faits'][$empreinte($k)])) { $n['deja']++; continue; }
    if (envoyer_blocs($mail, $sujet, $blocs)) {
        // Noté aussitôt parti : une coupure ici peut faire recevoir deux fois un message, jamais l'oublier.
        $noter(function ($m) use ($empreinte, $k) { $m['faits'][$empreinte($k)] = date('c'); return $m; });
        $n['partis']++; $suivis = 0;
    } elseif (adresse_refusee()) $refuses[] = $mail;
    elseif (++$suivis >= 5) break;   // messagerie en panne, ou limite d'envoi atteinte
    usleep(400000);   // ~150 mails par minute au plus
}
$manque = count($cibles) - $n['partis'] - $n['deja'] - count($refuses);
echo "Envoyés : {$n['partis']}. Déjà reçus avant : {$n['deja']}. Adresses refusées : " . count($refuses) . ". Restent à envoyer : $manque.\n";
if ($refuses) echo "Refusées par la messagerie, à joindre autrement :\n" . implode("\n", $refuses) . "\n";
if ($manque) echo "Relancez la même commande plus tard : seuls ceux qui restent recevront le message.\n";
exit($refuses || $manque ? 1 : 0);
