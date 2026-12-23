<?php
// Factures et avoirs : numérotation continue, PDF, envoi à l'adresse de l'achat. Demandés par facture.php.
//
// Une facture émise ne se modifie pas et ne s'efface pas : elle se corrige par un avoir. Factures et avoirs suivent la
// même série de numéros (CGI, annexe II, art. 242 nonies A). Tout ce qui est imprimé est figé dans factures.json : si le
// PDF disparaît, il est refait à l'identique.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'facturation.php') { http_response_code(404); exit; }

/** Réglages « facture » mal remplis (appelé par config(), donc sans appeler config() ici). */
function defauts_facture(mixed $f): array {
    if (!is_array($f)) return ['facture (tableau attendu)'];
    $m = [];
    if (!preg_match('/^[A-Z][A-Z0-9-]{0,11}$/', (string)($f['prefixe'] ?? ''))) $m[] = 'facture.prefixe (majuscules, chiffres et tirets, ex. LMNP-)';
    $v = $f['vendeur'] ?? null;
    if (!is_array($v) || count($v) < 3 || count($v) > 8 || array_filter($v, fn($x) => !is_string($x) || trim($x) === '' || mb_strlen($x) > 90 || str_contains($x, 'A_REMPLACER') || imprimable($x)[1] !== '')) $m[] = 'facture.vendeur (3 à 8 lignes : nom, adresse, SIREN…)';
    if (!in_array($f['tva'] ?? null, [0, 20], true)) $m[] = 'facture.tva (0 ou 20)';
    elseif ($f['tva'] === 0 && trim((string)($f['mention_tva'] ?? '')) === '') $m[] = 'facture.mention_tva (obligatoire sans TVA)';
    foreach ([(string)($f['mention_tva'] ?? ''), ...array_map('strval', (array)($f['mentions'] ?? []))] as $x) if (imprimable($x)[1] !== '') $m[] = 'facture : une mention contient un caractère impossible à imprimer';
    return $m;
}
function factures(): array { return is_file(dossier_donnees() . '/factures.json') || glob(dossier_donnees() . '/copies/factures-*.json') ? avec_fichier('factures.json', fn(array $l) => $l) : []; }
function lien_facture(string $id): string { return config()['site'] . '/facture.php?c=' . $id . '&s=' . signer_lien($id, 'facture'); }

/** Texte que le PDF sait imprimer (alphabet occidental). Renvoie [texte, caractères refusés] : rien n'est remplacé par « ? » en silence. */
function imprimable(string $s): array {
    static $t = null;
    if ($t === null) {
        $t = array_combine(mb_str_split('łŁőŐűŰąĄęĘćĆńŃśŚźŹżŻčČřŘěĚůŮďĎťŤňŇľĽğĞşŞıİțȚșȘăĂāĀēĒīĪōŌūŪđĐģĢķĶļĻņŅėĖįĮųŲ'), mb_str_split('lLoOuUaAeEcCnNsSzZzZcCrReEuUdDtTnNlLgGsSiItTsSaAaAeEiIoOuUdDgGkKlLnNeEiIuU'))
            + ["\u{2010}" => '-', "\u{2011}" => '-', "\u{202F}" => ' ', "\u{A0}" => ' '];
        // Accents écrits en deux caractères (texte collé depuis un Mac).
        foreach (["\u{300}" => ['aeiouAEIOU', 'àèìòùÀÈÌÒÙ'], "\u{301}" => ['aeiouyAEIOU', 'áéíóúýÁÉÍÓÚ'], "\u{302}" => ['aeiouAEIOU', 'âêîôûÂÊÎÔÛ'], "\u{308}" => ['aeiouyAEIOU', 'äëïöüÿÄËÏÖÜ'], "\u{303}" => ['anoANO', 'ãñõÃÑÕ'], "\u{327}" => ['cC', 'çÇ']] as $accent => [$a, $b])
            foreach (mb_str_split($a) as $i => $x) $t[$x . $accent] = mb_substr($b, $i, 1);
    }
    $s = strtr(mb_scrub($s, 'UTF-8'), $t);
    $non = array_filter(mb_str_split($s), fn($x) => $x < ' ' || $x === "\x7f" || mb_convert_encoding(mb_convert_encoding($x, 'Windows-1252', 'UTF-8'), 'UTF-8', 'Windows-1252') !== $x);
    return [$s, implode(' ', array_unique($non))];
}

// ---------------------------------------------------------------- création

/** Produits d'une facture qui n'ont pas encore fait l'objet d'un avoir. */
function reste_facture(string $no, array $l): array {
    $r = $l[$no]['lignes'];
    foreach ($l as $x) if ($x['type'] === 'avoir' && $x['sur'] === $no) $r = array_diff_key($r, $x['lignes']);
    return $r;
}
/** Numéro de la facture en cours d'une commande, ou null s'il n'y en a pas (ou plus : annulée par un avoir). */
function facture_de(string $id, ?array $l = null): ?string {
    foreach (array_reverse($l ??= factures(), true) as $no => $f) if ($f['type'] === 'facture' && $f['commande'] === $id && reste_facture((string)$no, $l)) return (string)$no;
    return null;
}
/** Numéro suivant. Les PDF déjà faits comptent aussi : après le retour à une ancienne copie, aucun numéro n'est donné deux fois. */
function numero_suivant(array $l, string $prefixe): string {
    $p = $prefixe . date('Y') . '-';
    $n = 0;
    foreach ([...array_map('strval', array_keys($l)), ...array_map(fn($f) => basename($f, '.pdf'), glob(dossier_donnees() . "/factures/$p*.pdf") ?: [])] as $k)
        if (preg_match('/^' . preg_quote($p, '/') . '(\d+)$/', $k, $m)) $n = max($n, (int)$m[1]);
    return $p . str_pad((string)($n + 1), 4, '0', STR_PAD_LEFT);
}

/** Crée la facture d'une commande payée et renvoie son numéro ; celle qui existe déjà est renvoyée telle quelle. */
function creer_facture(string $id, string $nom, array $adresse): string {
    $r = config()['facture'];
    $no = '';
    avec_fichier('factures.json', function (array $l) use ($id, $nom, $adresse, $r, &$no) {
        if ($no = (string)facture_de($id, $l)) return $l;
        $c = commande($id);   // relue sous le verrou des factures : un remboursement fait au même moment donnera son avoir ensuite
        $lignes = $c && !empty($c['code']) && $c['etat'] === 'paye' ? array_intersect_key((array)($c['prix'] ?? []), array_flip(produits_de($c))) : [];
        if (!$lignes) throw new RuntimeException('commande sans rien à facturer');
        $no = numero_suivant($l, (config()['mode'] === ESSAI ? 'ESSAI-' : '') . $r['prefixe']);
        $l[$no] = ['type' => 'facture', 'commande' => $id, 'numero_commande' => $c['numero'], 'le' => date('c'), 'commande_le' => $c['cree_le'], 'paye_le' => $c['paye_le'], 'nom' => $nom, 'adresse' => $adresse,
            'lignes' => $lignes, 'libelles' => array_map(fn($k) => 'LMNP pas à pas : ' . noms_produits([$k]) . ' ' . $c['annee'], array_combine(array_keys($lignes), array_keys($lignes))),
            'vendeur' => array_values($r['vendeur']), 'tva' => $r['tva'], 'mention_tva' => (string)($r['mention_tva'] ?? ''), 'mentions' => array_values((array)($r['mentions'] ?? [])), 'essai' => config()['mode'] === ESSAI, 'mail_le' => null];
        return $l;
    });
    pdf_de($no);
    return $no;
}
/** Avoir sur une facture, pour les produits donnés (null : tout ce qui reste). Reprend ce qui était imprimé sur la facture. */
function creer_avoir(string $sur, ?array $produits, string $motif): ?string {
    $no = null;
    avec_fichier('factures.json', function (array $l) use ($sur, $produits, $motif, &$no) {
        $f = $l[$sur] ?? null;
        if (!$f || $f['type'] !== 'facture') return $l;
        $lignes = reste_facture($sur, $l);
        if ($produits !== null) $lignes = array_intersect_key($lignes, array_flip($produits));
        if (!$lignes) return $l;
        $no = numero_suivant($l, (string)preg_replace('/\d{4}-\d+$/', '', $sur));
        $l[$no] = ['type' => 'avoir', 'sur' => $sur, 'sur_le' => $f['le'], 'motif' => $motif, 'le' => date('c'), 'lignes' => $lignes, 'mail_le' => null, 'mail_res' => null] + $f;
        return $l;
    });
    if ($no !== null) pdf_de($no);
    return $no;
}
/** Après un remboursement : l'avoir qui manque. Appelable autant de fois que l'on veut. */
function avoirs_dus(string $id): void {
    $c = commande($id);
    $rendus = !$c ? [] : ($c['etat'] === 'rembourse' ? null : array_values((array)($c['rembourses'] ?? [])));
    if ($rendus === []) return;
    // Facture faite par le vendeur lui-même : c'est à lui de faire l'avoir.
    if (!empty($c['facture_demandee_le'])) alerter("avoir-vendeur-$id-" . ($rendus === null ? 'tout' : implode('-', $rendus)), "Commande {$c['numero']} remboursée. Une facture avait été demandée le " . date('d/m/Y', strtotime($c['facture_demandee_le'])) . ' : si elle a été faite, faites aussi un avoir.');
    if (($no = facture_de($id)) && ($a = creer_avoir($no, $rendus, 'Remboursement'))) envoyer_facture($a);
}

/** Envoie une facture ou un avoir à l'adresse de l'achat. Un mail qui ne part pas est rejoué par rattrapage.php. */
function envoyer_facture(string $no): bool {
    $a_moi = false;
    $l = avec_fichier('factures.json', function (array $l) use ($no, &$a_moi) { if (isset($l[$no]) && mail_du($l[$no], 'mail')) { $l[$no] = mail_reserve($l[$no], 'mail'); $a_moi = true; } return $l; });
    $f = $l[$no] ?? null;
    if (!$f || !$a_moi) return !empty($f['mail_le']);
    $c = commande($f['commande']);
    $avoir = $f['type'] === 'avoir';
    $ok = $c && envoyer_blocs($c['mail'], ($avoir ? 'Votre avoir ' : 'Votre facture ') . $no, [['p', 'Bonjour,'],
        ['p', $avoir ? "Voici l'avoir $no. Il annule " . (count($f['lignes']) < count($l[$f['sur']]['lignes'] ?? []) ? 'une partie de ' : '') . "la facture {$f['sur']}. Gardez les deux documents." : "Voici la facture $no pour votre commande {$f['numero_commande']}. Elle est déjà payée."],
        ['petit', 'Une erreur dans ce document ? Répondez à ce mail.']], [[($avoir ? 'Avoir-' : 'Facture-') . $no . '.pdf', 'application/pdf', pdf_de($no)]]);
    avec_fichier('factures.json', function (array $l) use ($no, $ok) { if (isset($l[$no])) $l[$no] = mail_fini($l[$no], 'mail', $ok); return $l; });
    if (!$ok) alerter('mail-facture-' . date('Y-m-d'), "Le mail du document $no n'a pas pu partir. Nouvel essai au prochain passage de la tâche planifiée.");
    return $ok;
}

/** Même durée que les ventes : 10 ans après la fin de l'année. */
function effacer_vieilles_factures(int $limite): void {
    $partis = array_keys(array_filter(factures(), fn($f) => (int)date('Y', (int)strtotime($f['le'])) < $limite));
    if (!$partis) return;
    avec_fichier('factures.json', fn(array $l) => array_diff_key($l, array_flip($partis)));
    foreach ($partis as $no) @unlink(dossier_donnees() . "/factures/$no.pdf");
}

// ---------------------------------------------------------------- PDF

/** Le PDF d'une facture ou d'un avoir : relu s'il existe, sinon refait à partir de ce qui a été figé. */
function pdf_de(string $no): string {
    $f = factures()[$no] ?? throw new RuntimeException("document $no inconnu");
    $d = dossier_donnees() . '/factures';
    $chemin = "$d/$no.pdf";
    if (is_file($chemin) && str_starts_with($o = (string)file_get_contents($chemin), '%PDF') && str_ends_with($o, "%%EOF\n")) return $o;
    $o = pdf_facture($no, $f);
    if (!is_dir($d) && !mkdir($d, 0700) && !is_dir($d)) throw new RuntimeException('dossier des factures inaccessible');
    $tmp = $chemin . '.' . bin2hex(random_bytes(4));
    if (file_put_contents($tmp, $o) !== strlen($o) || !chmod($tmp, 0600) || !rename($tmp, $chemin)) { @unlink($tmp); throw new RuntimeException("PDF $no non écrit"); }
    return $o;
}
function euros2(int $centimes): string { return ($centimes < 0 ? '-' : '') . number_format(abs($centimes) / 100, 2, ',', ' ') . ' €'; }

function pdf_facture(string $no, array $f): string {
    $s = '';
    $chaine = fn(string $t) => '(' . strtr(mb_convert_encoding(imprimable($t)[0], 'Windows-1252', 'UTF-8'), ['\\' => '\\\\', '(' => '\\(', ')' => '\\)', "\r" => '', "\n" => ' ']) . ')';
    $ecrire = function (float $x, float $y, string $t, float $taille = 10, bool $gras = false) use (&$s, $chaine): void { $s .= sprintf("BT /%s %.1F Tf %.2F %.2F Td %s Tj ET\n", $gras ? 'F2' : 'F1', $taille, $x, 842 - $y, $chaine($t)); };
    // Aligné à droite : montants et en-têtes courts. Largeurs de l'Helvetica, en millièmes.
    $droite = function (float $x, float $y, string $t, float $taille = 10, bool $gras = false) use ($ecrire): void {
        $l = ['T' => 611, 'V' => 667, 'A' => 667, 'H' => 722, 'C' => 722, 'P' => 667, 'Q' => 778, 't' => 278, 'r' => 333, 'i' => 222, 'x' => 500, 'l' => 222];
        $n = array_sum(array_map(fn($c) => $l[$c] ?? (str_contains(' ,.', $c) ? 278 : ($c === '-' ? 333 : ($c === '%' ? 889 : 556))), mb_str_split($t)));
        $ecrire($x - $n * $taille / 1000, $y, $t, $taille, $gras);
    };
    $trait = function (float $y) use (&$s): void { $s .= sprintf("0.6 w 50 %.2F m 545 %.2F l S\n", 842 - $y, 842 - $y); };
    $jour = fn(string $d) => date('d/m/Y', strtotime($d));
    $avoir = $f['type'] === 'avoir';
    $signe = $avoir ? -1 : 1;

    if (!empty($f['essai'])) $ecrire(50, 34, 'DOCUMENT D\'ESSAI, SANS VALEUR', 10, true);
    $ecrire(50, 66, $avoir ? 'Avoir' : 'Facture', 22, true);
    $ecrire(50, 88, "Numéro : $no", 10, true);
    $ecrire(50, 103, 'Date : ' . $jour($f['le']));
    $y = 103;
    if ($avoir) { $ecrire(50, $y += 15, "Sur la facture {$f['sur']}"); $ecrire(50, $y += 15, 'du ' . $jour($f['sur_le']) . '. Motif : ' . mb_strtolower($f['motif']) . '.'); }
    $ecrire(50, $y += 15, "Commande {$f['numero_commande']} du " . $jour($f['commande_le']));
    $ecrire(50, $y += 15, 'Code fourni le ' . $jour($f['paye_le']));
    // Le vendeur en haut à droite, le client dessous à gauche.
    $bloc = function (float $x, float $y, string $titre, array $lignes, int $large) use ($ecrire): float {
        $ecrire($x, $y, $titre, 10, true);
        foreach ($lignes as $l) foreach (explode("\n", mb_wordwrap_fr($l, $large)) as $t) $ecrire($x, $y += 14, $t);
        return $y;
    };
    $y = max($y, $bloc(350, 60, 'Vendeur', $f['vendeur'], 36)) + 34;
    $y = $bloc(50, $y, 'Client', [$f['nom'], ...$f['adresse']], 64);

    $y += 36;
    $tva = (int)$f['tva'];
    $ecrire(50, $y, 'Désignation', 9, true);
    $droite(345, $y, 'Qté', 9, true);
    if ($tva) { $droite(420, $y, 'Prix HT', 9, true); $droite(480, $y, 'TVA', 9, true); }
    $droite(545, $y, $tva ? 'Prix TTC' : 'Prix', 9, true);
    $trait($y += 6);
    $total = $totalHt = 0;
    foreach ($f['lignes'] as $k => $ttc) {
        $ht = $tva ? (int)round($ttc * 100 / (100 + $tva)) : $ttc;
        $total += $ttc; $totalHt += $ht;
        $y += 18;
        $ecrire(50, $y, $f['libelles'][$k], 10);
        $droite(345, $y, '1');
        if ($tva) { $droite(420, $y, euros2($signe * $ht)); $droite(480, $y, "$tva %"); }
        $droite(545, $y, euros2($signe * $ttc));
    }
    $trait($y += 10);
    if ($tva) { $ecrire(350, $y += 18, 'Total HT'); $droite(545, $y, euros2($signe * $totalHt)); $ecrire(350, $y += 16, "TVA $tva %"); $droite(545, $y, euros2($signe * ($total - $totalHt))); }
    $ecrire(350, $y += 20, $tva ? 'Total TTC' : 'Total', 12, true);
    $droite(545, $y, euros2($signe * $total), 12, true);
    $y += 34;
    $fin = [$avoir ? ($f['motif'] === 'Remboursement' ? 'Somme rendue avec le moyen de paiement utilisé pour l\'achat.' : 'Cet avoir annule la facture citée. Il ne donne pas lieu à un remboursement.') : 'Payée par carte le ' . $jour($f['paye_le']) . '. Reste à payer : 0,00 €.'];
    if (!$tva) $fin[] = $f['mention_tva'];
    foreach ([...$fin, ...$f['mentions']] as $m) if (trim($m) !== '') foreach (explode("\n", mb_wordwrap_fr($m, 95)) as $x) { $ecrire(50, $y, $x, 9); $y += 13; }

    $objets = ['<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>', '<< /Type /Pages /Kids [6 0 R] /Count 1 >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        '<< /Title ' . $chaine(($avoir ? 'Avoir ' : 'Facture ') . $no) . ' /Producer (LMNP pas a pas) >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 7 0 R >>', '<< /Length ' . strlen($s) . " >>\nstream\n{$s}endstream"];
    $p = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"; $pos = [];
    foreach ($objets as $i => $o) { $pos[] = strlen($p); $p .= ($i + 1) . " 0 obj\n$o\nendobj\n"; }
    $x = strlen($p);
    return $p . "xref\n0 8\n0000000000 65535 f \n" . implode('', array_map(fn($n) => sprintf("%010d 00000 n \n", $n), $pos)) . "trailer\n<< /Size 8 /Root 1 0 R /Info 5 0 R >>\nstartxref\n$x\n%%EOF\n";
}
/** Coupe aux espaces, et au milieu d'un mot seulement s'il est plus long que la ligne. */
function mb_wordwrap_fr(string $t, int $n): string {
    $lignes = [''];
    foreach (explode(' ', $t) as $mot) foreach (mb_str_split($mot, $n) ?: [''] as $m) {
        $i = array_key_last($lignes);
        if ($lignes[$i] !== '' && mb_strlen($lignes[$i] . ' ' . $m) > $n) $lignes[] = $m; else $lignes[$i] = ltrim($lignes[$i] . ' ' . $m);
    }
    return implode("\n", $lignes);
}
