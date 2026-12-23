<?php
// Message à tous les acheteurs : lecture du texte, choix des destinataires, envoi par lots avec reprise.
// Partagé par prevenir.php (ligne de commande), admin.php (rédaction) et rattrapage.php (envoi).
// Pour une erreur, un formulaire ou une règle qui change : jamais pour la publicité.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'messagerie.php') { http_response_code(404); exit; }

function messages(): array { return is_file(dossier_donnees() . '/messages.json') ? avec_fichier('messages.json', fn(array $l) => $l) : []; }
function cle_message(string $sujet, string $texte, ?int $annee, ?string $produit): string { return hash('sha256', json_encode([$sujet, $texte, $annee, $produit], JSON_THROW_ON_ERROR)); }

/** Texte → blocs du mail. Renvoie [blocs, erreur] : une erreur empêche tout envoi. */
function analyser_message(string $sujet, string $texte): array {
    if (!mb_check_encoding($sujet . $texte, 'UTF-8')) return [[], 'Le texte n\'est pas en UTF-8 : les accents seraient abîmés. Enregistrez-le de nouveau en UTF-8.'];
    if (trim($sujet) === '' || str_contains($sujet, "\n") || mb_strlen($sujet) > 120) return [[], 'La première ligne est le sujet (120 caractères au plus), suivie d\'une ligne vide.'];
    if (trim($texte) === '') return [[], 'Le texte est vide.'];
    $blocs = [];
    foreach (preg_split('/\n\s*\n/', trim($texte)) as $p) {
        $p = trim($p);
        if (preg_match('#^\[([^\[\]\n]{2,120})\]\((https://[^\s()<>"]{4,300})\)$#', $p, $m)) $blocs[] = ['lien', $m[1], $m[2]];
        elseif (!array_filter(explode("\n", $p), fn($l) => !str_starts_with($l, '- '))) $blocs[] = ['liste', array_map(fn($l) => trim(substr($l, 2)), explode("\n", $p))];
        else $blocs[] = ['p', $p];
    }
    // Un crochet restant est un passage du modèle à compléter, ou un lien mal écrit.
    foreach ([$sujet, ...array_merge(...array_map(fn($b) => is_array($b[1]) ? $b[1] : [$b[1]], $blocs))] as $x) if (preg_match('/[\[\]]|A_REMPLACER/', $x)) return [[], "Passage à compléter, ou lien mal écrit :\n$x"];
    $v = trim((string)(config()['vendeur'] ?? ''));
    $blocs[] = ['petit', 'Vous recevez ce mail parce que vous avez acheté LMNP pas à pas. Il concerne votre achat : ce n\'est pas une publicité.' . ($v !== '' ? "\nVendeur : $v" : '')];
    return [$blocs, null];
}
/** Acheteurs concernés, une fois chacun : [adresse en minuscules => adresse]. Ni remboursés, ni commandes sans code. */
function cibles_message(?int $annee, ?string $produit): array {
    $r = [];
    foreach (commandes() as $c) {
        if (empty($c['code']) || $c['etat'] === 'rembourse' || ($annee !== null && $c['annee'] !== $annee) || ($produit !== null && !in_array($produit, produits_de($c), true))) continue;
        $r[strtolower($c['mail'])] ??= $c['mail'];
    }
    return $r;
}
function qui_message(?int $annee, ?string $produit): string { return 'acheteur(s)' . ($produit !== null ? ' de ' . noms_produits([$produit]) : '') . ($annee !== null ? " pour $annee" : ', toutes années'); }

/** Envoie l'essai à une seule adresse et garde le message, prêt à partir. Renvoie sa clé, ou null si le mail n'est pas parti. */
function essayer_message(string $sujet, string $texte, ?int $annee, ?string $produit, string $a): ?string {
    [$blocs, $erreur] = analyser_message($sujet, $texte);
    if ($erreur !== null || !envoyer_blocs($a, $sujet, $blocs)) return null;
    $cle = cle_message($sujet, $texte, $annee, $produit);
    avec_fichier('messages.json', function (array $l) use ($cle, $sujet, $texte, $annee, $produit) {
        $l[$cle] = ['essai_le' => date('c')] + ($l[$cle] ?? ['le' => date('c'), 'sujet' => $sujet, 'texte' => $texte, 'annee' => $annee, 'produit' => $produit, 'etat' => 'essai', 'faits' => []]);
        return $l;
    });
    return $cle;
}
/** Empreinte d'un destinataire : le journal ne contient aucune adresse lisible. */
function empreinte_message(string $cle, string $mail): string { return substr(hash_hmac('sha256', "message|$cle|$mail", config()['secret']), 0, 32); }
/** [partis ou refusés, à envoyer] */
function avancement_message(string $cle, array $m): array {
    $tous = array_keys(cibles_message($m['annee'], $m['produit']));
    $faits = count(array_filter($tous, fn($k) => isset($m['faits'][empreinte_message($cle, (string)$k)])));
    return [$faits, count($tous) - $faits];
}

/** Envoie au plus $max mails. Chaque envoi est noté aussitôt : une coupure peut faire recevoir deux fois, jamais oublier. */
function envoyer_lot(string $cle, int $max): ?array {
    $verrou = fopen(dossier_donnees() . '/messages.envoi', 'c');
    if (!$verrou || !flock($verrou, LOCK_EX | LOCK_NB)) return null;   // un envoi est déjà en cours
    $m = messages()[$cle] ?? null;
    $n = ['partis' => 0, 'deja' => 0, 'refuses' => [], 'reste' => 0];
    if (!$m) return $n;
    [$blocs, $erreur] = analyser_message($m['sujet'], $m['texte']);
    if ($erreur !== null) throw new RuntimeException($erreur);
    $cibles = cibles_message($m['annee'], $m['produit']);
    $noter = fn(string $k, string $v) => avec_fichier('messages.json', function (array $l) use ($cle, $k, $v) { if (isset($l[$cle])) $l[$cle]['faits'][empreinte_message($cle, $k)] = $v; return $l; });
    $suivis = $essais = 0;
    foreach ($cibles as $k => $mail) {
        $k = (string)$k;
        if (isset($m['faits'][empreinte_message($cle, $k)])) { $n['deja']++; continue; }
        if ($essais++ >= $max) break;
        if ($essais % 20 === 0 && (messages()[$cle]['etat'] ?? '') === 'arrete') break;   // arrêté depuis l'admin
        if (envoyer_blocs($mail, $m['sujet'], $blocs)) { $noter($k, date('c')); $n['partis']++; $suivis = 0; }
        elseif (adresse_refusee()) { $noter($k, 'refuse'); $n['refuses'][] = $mail; }
        elseif (++$suivis >= 5) break;   // messagerie en panne, ou limite d'envoi atteinte
        usleep(400000);   // ~150 mails par minute au plus
    }
    $n['reste'] = count($cibles) - $n['deja'] - $n['partis'] - count($n['refuses']);
    return $n;
}
/** Tâche planifiée : avance les envois lancés depuis l'admin, par lots de 100. */
function avancer_messages(): void {
    foreach (messages() as $cle => $m) if (($m['etat'] ?? '') === 'envoi' && ($n = envoyer_lot((string)$cle, 100))) {
        if ($n['refuses']) alerter("message-refus-$cle-" . date('Y-m-d-H-i'), count($n['refuses']) . " acheteur(s) n'ont pas pu recevoir « {$m['sujet']} » : adresse refusée. À joindre autrement.", "\n" . implode("\n", $n['refuses']));
        if ($n['reste'] === 0) avec_fichier('messages.json', function (array $l) use ($cle) { if (isset($l[$cle])) { $l[$cle]['etat'] = 'fini'; $l[$cle]['fini_le'] = date('c'); } return $l; });
        elseif (!$n['partis']) alerter("message-panne-$cle-" . date('Y-m-d'), "L'envoi de « {$m['sujet']} » n'avance pas : la messagerie ne répond pas, ou sa limite est atteinte. Il reprendra tout seul.");
    }
}
