<?php
// Rétractations : enregistrement, accusé de réception à l'acheteur, message au vendeur. Une demande est TOUJOURS
// enregistrée ; seuls les mails sont limités, puis rejoués par rattrapage.php.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'retractations.php') { http_response_code(404); exit; }

const REFUS_MAX = 3;   // refus définitifs de l'adresse ; une messagerie en panne, elle, est réessayée sans limite
function retractations(): array { return avec_fichier('retractations.json', fn(array $l) => $l); }
function date_exacte(string $iso): string { return date('d/m/Y \à H:i:s', strtotime($iso)) . ' (heure de Paris)'; }
/** Une même boîte sous plusieurs écritures (nom+1@, nom+2@) compte pour une seule. */
function cle_boite(string $mail): string {
    [$n, $d] = explode('@', (string)preg_replace('/\+[^@]*@/', '@', strtolower($mail)), 2) + ['', ''];
    return (in_array($d, ['gmail.com', 'googlemail.com'], true) ? str_replace('.', '', $n) : $n) . '@' . $d;
}

function jour_ferie(DateTimeImmutable $d): bool {
    if (in_array($d->format('d/m'), ['01/01', '01/05', '08/05', '14/07', '15/08', '01/11', '11/11', '25/12'], true)) return true;
    // Dimanche de Pâques (calcul de Meeus), puis lundi de Pâques, Ascension et lundi de Pentecôte.
    $a = (int)$d->format('Y'); $g = $a % 19; $c = intdiv($a, 100);
    $h = ($c - intdiv($c, 4) - intdiv(8 * $c + 13, 25) + 19 * $g + 15) % 30;
    $i = $h - intdiv($h, 28) * (1 - intdiv(29, $h + 1) * intdiv(21 - $g, 11));
    $l = $i - (($a + intdiv($a, 4) + $i + 2 - $c + intdiv($c, 4)) % 7);
    $m = 3 + intdiv($l + 40, 44);
    $p = $d->setDate($a, $m, $l + 28 - 31 * intdiv($m, 4));
    return in_array($d->format('Y-m-d'), array_map(fn($n) => $p->modify("+$n days")->format('Y-m-d'), [1, 39, 50]), true);
}
/** Dernier jour pour se rétracter : 14 jours à partir du lendemain, reportés au premier jour ouvrable suivant. */
function dernier_jour(string $iso): DateTimeImmutable {
    $d = (new DateTimeImmutable($iso))->setTimezone(new DateTimeZone('Europe/Paris'))->setTime(0, 0)->modify('+14 days');
    while ((int)$d->format('N') > 5 || jour_ferie($d)) $d = $d->modify('+1 day');
    return $d;
}

/** Enregistre la demande et renvoie [numéro, demande]. La même demande renvoyée dans les dix minutes garde son numéro et son heure. */
function enregistrer_retractation(string $nom, string $mail, string $ref, array $produits): array {
    $no = '';
    $l = avec_fichier('retractations.json', function (array $l) use ($nom, $mail, $ref, $produits, &$no) {
        foreach ($l as $k => $r) if ([$r['nom'], $r['mail'], $r['ref'], $r['produits']] === [$nom, $mail, $ref, $produits] && strtotime($r['le']) > time() - 600) { $no = (string)$k; return $l; }
        do $no = strtoupper(bin2hex(random_bytes(4))); while (isset($l[$no]));
        // Clé en texte : un numéro fait de chiffres seulement deviendrait un nombre.
        $l[$no = 'R' . $no] = ['le' => date('c'), 'nom' => $nom, 'mail' => $mail, 'ref' => $ref, 'produits' => $produits, 'accuse_le' => null, 'refus' => 0, 'vendeur_le' => null];
        return $l;
    });
    // Achat pas encore servi, désigné par sa référence ou son numéro : il ne donnera pas de code.
    $cle = strtoupper((string)preg_replace('/[^A-Za-z0-9]/', '', $ref));
    if ($cle !== '') avec_fichier('commandes.json', function (array $c) use ($cle, $mail, $produits) {
        foreach ($c as $id => $x) if (strcasecmp((string)$x['mail'], $mail) === 0 && empty($x['code']) && in_array($x['etat'], ['attente', 'refuse'], true) && in_array($cle, [$x['reference'], $x['numero'] ?? ''], true) && !array_diff(produits_de($x), $produits)) $c[$id]['renonce_le'] ??= date('c');
        return $c;
    });
    return [$no, $l[$no]];
}

/** Accusés dus à une adresse, dans un seul mail : contenu, date et heure de chaque demande. Vrai si plus aucun n'est en attente. */
function envoyer_accuses(string $mail): bool {
    $c = config();
    $du = fn(array $r) => $r['mail'] === $mail && $r['refus'] < REFUS_MAX && mail_du($r, 'accuse');
    $tous = fn() => !array_filter(retractations(), fn($r) => $r['mail'] === $mail && empty($r['accuse_le']));
    if (!array_filter(retractations(), $du)) return $tous();
    if (!limite_ok('accuse', 3, cle_boite($mail)) || !limite_ok('accuse-total', 100, 'tous')) return false;   // partira au prochain passage
    $dus = [];
    avec_fichier('retractations.json', function (array $l) use ($du, &$dus) { foreach ($l as $no => $r) if ($du($r)) { $dus[$no] = $r; $l[$no] = mail_reserve($r, 'accuse'); } return $l; });
    if (!$dus) return $tous();
    $b = [['p', 'Bonjour ' . reset($dus)['nom'] . ',']];
    foreach ($dus as $no => $r) {
        $b[] = ['p', 'Nous avons bien reçu votre rétractation le ' . date_exacte($r['le']) . '.'];
        $b[] = ['liste', array_values(array_filter(["Numéro de la demande : $no", "Nom : {$r['nom']}", "Adresse mail : {$r['mail']}", $r['ref'] !== '' ? "Commande ou référence : {$r['ref']}" : null, 'Vous renoncez à : ' . noms_produits($r['produits'])]))];
    }
    $b[] = ['p', 'Si le remboursement est dû, il est fait au plus tard 14 jours après cette date, avec le moyen de paiement utilisé pour l\'achat. Le code correspondant est alors annulé.'];
    $b[] = ['p', 'Votre fichier et vos chiffres restent sur votre ordinateur.'];
    $b[] = ['petit', "Gardez ce mail : c'est votre preuve.\nVous n'avez rien demandé ? Ignorez-le : aucun code n'est annulé sans vérification de notre part." . (trim((string)$c['vendeur']) !== '' ? "\nVendeur : {$c['vendeur']}" : '')];
    $ok = envoyer_blocs($mail, 'Accusé de réception de votre rétractation', $b);
    $refus = !$ok && adresse_refusee();
    $abandon = [];
    avec_fichier('retractations.json', function (array $l) use ($dus, $ok, $refus, &$abandon) {
        foreach ($dus as $no => $_) if (isset($l[$no])) { $l[$no] = mail_fini($l[$no], 'accuse', $ok); if ($refus && ++$l[$no]['refus'] >= REFUS_MAX) $abandon[] = $no; }
        return $l;
    });
    foreach ($abandon as $no) alerter("accuse-$no", "L'accusé de réception de la rétractation $no est refusé par la messagerie du client (adresse inexistante ?). Voir retractations.json et répondre autrement.");
    return $ok;
}

/** Tout ce qui attend le vendeur part dans un seul mail, au plus 6 fois par heure. Rejoué tant qu'il n'est pas parti. */
function prevenir_vendeur(): bool {
    $a = (string)(config()['alerte'] ?? '');
    if (!mail_valide($a) || !array_filter(retractations(), fn($r) => mail_du($r, 'vendeur'))) return true;
    if (!limite_ok('vendeur', 6, 'tous')) return false;
    $dues = [];
    avec_fichier('retractations.json', function (array $l) use (&$dues) { foreach ($l as $no => $r) if (mail_du($r, 'vendeur')) { $dues[$no] = $r; $l[$no] = mail_reserve($r, 'vendeur'); } return $l; });
    if (!$dues) return true;
    $t = '';
    foreach ($dues as $no => $r) {
        $t .= "Rétractation $no, reçue le " . date_exacte($r['le']) . "\nNom : {$r['nom']}\nMail : {$r['mail']}\nRéférence donnée : " . ($r['ref'] ?: 'aucune') . "\nRenonce à : " . noms_produits($r['produits']) . "\n";
        $achats = '';
        foreach (commandes() as $id => $x) {
            if (strcasecmp((string)$x['mail'], $r['mail']) !== 0 || !array_intersect($r['produits'], (array)$x['produits'])) continue;
            $a_rendre = array_values(array_intersect($r['produits'], produits_de($x)));
            $quand = $x['paye_le'] ?? $x['cree_le'];
            $achats .= "\n- commande $id, " . noms_produits((array)$x['produits']) . " {$x['annee']}\n  " . match (true) {
                $x['etat'] === 'rembourse' || !$a_rendre => 'DÉJÀ REMBOURSÉE pour ces produits : ne rien rembourser de nouveau.',
                !empty($x['offert']) => 'code offert : rien à rembourser.',
                empty($x['code']) => "pas de code délivré (état : {$x['etat']}). Vérifier chez le prestataire si un paiement a été reçu.",
                default => 'payée le ' . date('d/m/Y H:i', strtotime($quand)) . '. Dernier jour pour se rétracter : ' . dernier_jour($quand)->format('d/m/Y') . (substr($r['le'], 0, 10) <= dernier_jour($quand)->format('Y-m-d') ? ', DEMANDE DANS LE DÉLAI' : ', demande hors délai') . '. Confirmation par mail : ' . (empty($x['mail_le']) ? 'NON envoyée (le droit de rétractation reste ouvert, déclaration comprise)' : 'envoyée') . ".\n  Après remboursement chez le prestataire : php annuler.php $id " . implode(',', $a_rendre),
            } . "\n";
        }
        $t .= 'Achats de cette adresse :' . ($achats ?: " aucun trouvé. Répondre à la personne.\n") . "\n";
    }
    $ok = envoyer_mail($a, count($dues) > 1 ? count($dues) . ' rétractations à traiter' : 'Rétractation à traiter', $t . "Un remboursement dû se fait sous 14 jours après la demande.\n");
    avec_fichier('retractations.json', function (array $l) use ($dues, $ok) { foreach ($dues as $no => $_) if (isset($l[$no])) $l[$no] = mail_fini($l[$no], 'vendeur', $ok); return $l; });
    return $ok;
}
