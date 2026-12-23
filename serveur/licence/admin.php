<?php
// Interface admin : ce qui demande une action, les ventes, les factures, les rétractations, les messages.
// Aucun script. Rien ne s'affiche sans mot de passe + code du téléphone. Les actions qui ne se défont pas (remboursement,
// message à tous, facture annulée, code offert) redemandent un code. Un code LMNP n'est jamais montré : il est renvoyé par mail.
declare(strict_types=1);
require __DIR__ . '/lib.php';
require __DIR__ . '/acces-admin.php';

$conf = config();
if (!admin_existe()) { http_response_code(404); page('Page introuvable', ''); }
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
if ($post && !origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Rechargez la page et réessayez.</p>'); }

const ONGLETS = ['jour' => 'À faire', 'ventes' => 'Ventes', 'factures' => 'Factures', 'retractations' => 'Rétractations', 'message' => 'Message', 'outils' => 'Outils'];
const FAIT = [
    'regle' => 'Noté comme réglé.', 'renvoye' => 'Le code vient de repartir.', 'deja' => 'Le code est déjà parti il y a moins d\'une heure.', 'adresse' => 'Adresse corrigée, le code vient de partir.',
    'rembourse' => 'Remboursement noté : l\'ancien code est annulé et l\'acheteur est prévenu.', 'offert' => 'Code créé et envoyé.', 'avoir' => 'Facture annulée par un avoir. L\'acheteur peut en demander une autre avec le même lien.',
    'essai' => 'Essai envoyé. Relisez le mail reçu avant d\'aller plus loin.', 'envoi' => 'Envoi lancé : il part par lots, toutes les 10 minutes.', 'arret' => 'Envoi arrêté.', 'mailok' => 'Le mail d\'essai est parti.',
    'mailpanne' => 'Le mail n\'a pas pu partir. Il sera réessayé tout seul ; regardez la messagerie du domaine.',
];

// ---------------------------------------------------------------- affichage

function jma(?string $iso, bool $heure = false): string { return $iso ? date($heure ? 'd/m/Y H:i' : 'd/m/Y', strtotime($iso)) : ''; }
function page_admin(string $titre, string $contenu, string $onglet = '', ?string $session = null): never {
    entetes_securite('text/html; charset=utf-8');
    $nav = '';
    foreach (ONGLETS as $k => $t) $nav .= '<a href="admin.php?v=' . $k . '"' . ($k === $onglet ? ' aria-current="page"' : '') . '>' . e($t) . '</a>';
    $fait = FAIT[parametre($_GET, 'ok', 20)] ?? '';
    echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . e($titre) . ' — Admin</title><style>'
        . '*{box-sizing:border-box}body{margin:0;font:17px/1.5 system-ui,sans-serif;background:#F2F6F6;color:#12393D}header{background:#0F5C63;color:#fff;padding:12px 20px;display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center}header b span{background:#F4D35E;color:#0F5C63;padding:2px 7px}nav{display:flex;flex-wrap:wrap;gap:4px;flex:1}nav a{color:#fff;text-decoration:none;padding:9px 13px;border-radius:8px}nav a[aria-current]{background:#fff;color:#0F5C63;font-weight:700}'
        . 'main{max-width:1080px;margin:24px auto;padding:0 20px 40px}h1{color:#0F5C63;font-size:27px;margin:0 0 16px}h2{color:#0F5C63;font-size:20px;margin:28px 0 10px}.carte{background:#fff;padding:18px 20px;margin:0 0 14px;box-shadow:0 2px 8px rgba(10,66,71,.12)}.carte h2{margin-top:0}a.num{white-space:nowrap}.carte>:first-child{margin-top:0}.carte>:last-child{margin-bottom:0}.rouge{border-left:6px solid #9C2B12}.ok{background:#E3F1E4;padding:12px 16px}.erreur{background:#FBE6DF;color:#9C2B12;padding:12px 16px;white-space:pre-line}.essai{background:#FFF6D6;color:#6B4E00;margin:0;padding:8px 16px;text-align:center}'
        . '.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.chiffres .carte{margin:0}.gros{font-size:28px;font-weight:700;color:#0F5C63;display:block}table{width:100%;border-collapse:collapse;background:#fff}th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #DCEBEA;vertical-align:top}th{font-size:15px;color:#3D6B70}td.n,th.n{text-align:right;white-space:nowrap}.pastille{display:inline-block;padding:1px 9px;border-radius:99px;background:#E3F1E4;font-size:15px;white-space:nowrap}.pastille.alerte{background:#FBE6DF;color:#9C2B12}.pastille.gris{background:#E6ECEC}'
        . 'label{display:block;margin:12px 0}input,select,textarea{width:100%;padding:11px;border:1px solid #3D8A91;border-radius:8px;font:inherit;background:#fff;color:inherit}input[type=checkbox]{width:22px;height:22px;vertical-align:middle;margin:0 8px 0 0;accent-color:#0F5C63}input.court{width:9em;letter-spacing:.15em}button,a.b{display:inline-block;padding:11px 18px;background:#F4D35E;color:#0F5C63;border:0;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}button.discret,a.discret{background:#fff;border:1px solid #0F5C63}header button{background:transparent;color:#fff;border:1px solid #fff;padding:7px 14px}'
        . '.ligne{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.ligne label{flex:1;min-width:190px;margin:0}.petit{font-size:15px;color:#3D6B70}a{color:#0F5C63}dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;margin:0}dt{color:#3D6B70}dd{margin:0;overflow-wrap:anywhere}details{margin:0 0 12px;background:#fff;box-shadow:0 2px 8px rgba(10,66,71,.12)}summary{padding:14px 20px;cursor:pointer;font-weight:700;color:#0F5C63}details>div{padding:0 20px 18px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#F2F6F6;padding:12px;font-size:15px}'
        . '@media(max-width:900px){header{padding:10px 12px;justify-content:space-between}nav{order:3;flex:0 0 100%;flex-wrap:nowrap;overflow-x:auto}nav a{flex:none}thead{display:none}tr{display:block;padding:10px 0;border-bottom:2px solid #DCEBEA}td,td.n{display:flex;justify-content:space-between;gap:14px;border:0;padding:4px 14px;text-align:right;white-space:normal;overflow-wrap:anywhere}td::before{content:attr(data-t);color:#3D6B70;text-align:left;flex:none}dl{grid-template-columns:1fr}dt{margin-top:8px}main{padding:0 12px 30px}}</style></head><body>'
        . (config()['mode'] === ESSAI ? '<p class="essai">Site d\'essai : aucun vrai paiement, aucun vrai code.</p>' : '')
        . '<header><b><span>LMNP</span> admin</b>' . ($session !== null ? '<nav aria-label="Rubriques">' . $nav . '</nav><form method="post" action="admin.php">' . caches($session, 'sortir') . '<button>Se déconnecter</button></form>' : '') . '</header><main><h1>' . e($titre) . '</h1>'
        . ($fait !== '' && $session !== null ? '<p class="ok" role="status">' . e($fait) . '</p>' : '') . $contenu . '</main></body></html>';
    exit;
}
function caches(string $session, string $action, array $x = []): string {
    $h = '<input type="hidden" name="f" value="' . e(jeton_formulaire($session)) . '"><input type="hidden" name="action" value="' . e($action) . '">';
    foreach ($x as $k => $v) $h .= '<input type="hidden" name="' . e($k) . '" value="' . e($v) . '">';
    return $h;
}
/** Tableau : sur téléphone, chaque ligne devient une fiche. Cellules déjà échappées. */
function tableau(array $titres, array $lignes, array $nombres = []): string {
    $h = '<table><thead><tr>'; foreach ($titres as $i => $t) $h .= '<th' . (in_array($i, $nombres, true) ? ' class="n"' : '') . '>' . e($t) . '</th>';
    $h .= '</tr></thead><tbody>';
    foreach ($lignes as $l) { $h .= '<tr>'; foreach ($l as $i => $c) $h .= '<td' . (in_array($i, $nombres, true) ? ' class="n"' : '') . ' data-t="' . e($titres[$i]) . '"><span>' . $c . '</span></td>'; $h .= '</tr>'; }
    return $h . '</tbody></table>';
}
function champ_code(): string { return '<label>Code à 6 chiffres du téléphone<br><input class="court" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="7"></label><p class="petit">Un code ne sert qu\'une fois : attendez le suivant si vous venez de l\'utiliser.</p>'; }
function pastille(array $c): string {
    [$t, $k] = match (true) {
        $c['etat'] === 'rembourse' => ['Remboursée', 'gris'], $c['etat'] === 'a_verifier' => ['Montant à vérifier', 'alerte'], $c['etat'] === 'renonce' => ['Annulée avant le code', 'alerte'],
        !empty($c['offert']) => ['Code offert', 'gris'], !empty($c['code']) && empty($c['mail_le']) => ['Payée, mail pas parti', 'alerte'],
        !empty($c['code']) && !empty($c['rembourses']) => ['Remboursée en partie', 'gris'], !empty($c['code']) => ['Payée', ''], $c['etat'] === 'refuse' => ['Paiement refusé', 'gris'], default => ['En attente', 'gris'],
    };
    return '<span class="pastille ' . $k . '">' . e($t) . '</span>';
}
/** Montant encaissé d'une vente et part remboursée, en centimes. */
function argent(array $c): array {
    if (!empty($c['offert']) || (empty($c['code']) && $c['etat'] !== 'rembourse')) return [0, 0];
    $rendu = $c['etat'] === 'rembourse' ? $c['centimes'] : array_sum(array_intersect_key((array)($c['prix'] ?? []), array_flip((array)($c['rembourses'] ?? []))));
    return [$c['centimes'], $rendu];
}
function taux_tva(): int { return (int)(config()['facture']['tva'] ?? config()['tva'] ?? 20); }
function hors_taxe(int $ttc): int { return (int)round($ttc * 100 / (100 + taux_tva())); }
/** Une cellule qui commence par = + - @ serait lue comme une formule par un tableur. */
function csv(string $nom, array $lignes): never {
    entetes_securite('text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $nom . '"');
    echo "\u{FEFF}";
    foreach ($lignes as $l) echo implode(';', array_map(fn($v) => '"' . str_replace('"', '""', preg_match('/^[=+\-@\t\r]/', (string)$v) && !preg_match('/^-?\d+(,\d+)?$/', (string)$v) ? "'" . $v : (string)$v) . '"', $l)) . "\r\n";
    exit;
}
function virgule(int $c): string { return number_format($c / 100, 2, ',', ''); }
function vers(string $u): never { header('Location: ' . config()['site'] . '/admin.php?' . $u, true, 303); exit; }

// ---------------------------------------------------------------- connexion

$session = session_admin();
if ($session === null) {
    $erreur = '';
    if ($post && isset($_POST['passe'])) {
        if (!essai_admin_permis()) { http_response_code(429); $erreur = 'Trop d\'essais. Réessayez dans une heure.'; }
        elseif (connecter_admin(parametre($_POST, 'passe', 72), parametre($_POST, 'code', 10))) vers('v=jour');
        else { http_response_code(401); $erreur = 'Mot de passe ou code incorrect. Un code déjà utilisé ne marche plus : attendez le suivant.'; }
    } elseif ($post || isset($_GET['v'])) $erreur = 'Votre session est terminée. Reconnectez-vous. Si vous veniez de valider quelque chose, vérifiez si c\'est fait.';
    page_admin('Connexion', ($erreur !== '' ? '<p class="erreur" role="alert">' . e($erreur) . '</p>' : '') . '<form method="post" action="admin.php" class="carte" style="max-width:460px"><label>Mot de passe<input type="password" name="passe" required maxlength="72" autocomplete="current-password"></label><label>Code à 6 chiffres du téléphone<br><input class="court" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="7"></label><p><button>Se connecter</button></p></form>');
}

// ---------------------------------------------------------------- actions

$erreur = '';
if ($post) {
    if (!hash_equals(jeton_formulaire($session), parametre($_POST, 'f', 64))) { http_response_code(403); page_admin('Demande refusée', '<p>Cette page était trop ancienne. Rechargez-la et réessayez.</p>', '', $session); }
    $action = parametre($_POST, 'action', 20);
    $id = parametre($_POST, 'id', 64);
    $c = commande($id);
    $no = $c['numero'] ?? substr($id, 0, 8);
    // Actions qui ne se défont pas : un code du téléphone à chaque fois.
    if (in_array($action, ['rembourser', 'avoir', 'offrir', 'envoyer', 'adresse'], true)) {
        if (!essai_admin_permis()) $erreur = 'Trop d\'essais. Réessayez dans une heure.';
        elseif (!totp_ok(parametre($_POST, 'code', 10))) $erreur = 'Code à 6 chiffres incorrect ou déjà utilisé. Rien n\'a changé. Attendez le code suivant.';
        else essai_admin_reussi();
    }
    if ($erreur === '') switch ($action) {
        case 'sortir': fermer_admin(); vers('');
        case 'regle':
            avec_fichier('alertes.json', function (array $l) use ($id) { foreach ($l as $k => $x) if (hash('sha256', (string)$k) === $id) $l[$k]['regle_le'] = date('c'); return $l; });
            noter_admin('Alerte réglée'); vers('v=jour&ok=regle');
        case 'traitee':
            avec_fichier('retractations.json', function (array $l) use ($id) { if (isset($l[$id])) $l[$id]['traitee_le'] = date('c'); return $l; });
            noter_admin("Rétractation $id traitée"); vers('v=retractations&ok=regle');
        case 'renvoyer':
            if (!$c || empty($c['code']) || $c['etat'] === 'rembourse') { $erreur = 'Cette commande n\'a pas de code valable.'; break; }
            $r = renvoyer_codes([['id' => $id] + $c]);
            noter_admin("Code renvoyé, commande $no"); vers("v=vente&id=$id&ok=" . ['envoye' => 'renvoye', 'deja' => 'deja', 'echec' => 'mailpanne'][$r]);
        case 'adresse':
            $m = trim(parametre($_POST, 'mail', 254));
            if (!mail_valide($m)) { $erreur = 'Cette adresse mail n\'est pas valable. Rien n\'a changé.'; break; }
            if (!$c || $c['etat'] === 'rembourse') { $erreur = 'Commande introuvable ou remboursée.'; break; }
            avec_fichier('commandes.json', function (array $l) use ($id, $m) { $l[$id]['mail'] = $m; $l[$id]['mail_le'] = $l[$id]['mail_res'] = null; return $l; });
            noter_admin("Adresse mail corrigée, commande $no"); envoyer_code($id);
            vers("v=vente&id=$id&ok=" . (empty(commande($id)['mail_le']) && !empty($c['code']) ? 'mailpanne' : 'adresse'));
        case 'rembourser':
            $voulus = lire_produits($_POST['p'] ?? []);
            if (!isset($_POST['rendu'])) { $erreur = 'Remboursez d\'abord l\'argent, puis cochez la case. Rien n\'a changé.'; break; }
            [$rendus, $reste] = annuler_produits($id, $voulus);
            if (!$rendus) { $erreur = 'Cochez ce qui a été remboursé. Rien n\'a changé.'; break; }
            noter_admin("Remboursement noté, commande $no : " . noms_produits($rendus));
            $ok = envoyer_remboursement($id);
            if ($reste) envoyer_code($id);
            alerter("publier-annulation-$id-" . implode('-', $rendus), "Commande $no remboursée : l'ancien code marche encore tant que l'appli publiée ne connaît pas la nouvelle liste (Outils, « Codes annulés »).");
            vers("v=vente&id=$id&ok=" . ($ok ? 'rembourse' : 'mailpanne'));
        case 'avoir':
            $f = parametre($_POST, 'no', 40);
            if (!isset(factures()[$f]) || ($a = creer_avoir($f, null, 'Correction')) === null) { $erreur = 'Cette facture est déjà annulée. Rien n\'a changé.'; break; }
            noter_admin("Facture $f annulée par $a"); vers('v=factures&ok=' . (envoyer_facture($a) ? 'avoir' : 'mailpanne'));
        case 'offrir':
            $ref = lire_reference(parametre($_POST, 'ref', 40)); $an = (int)parametre($_POST, 'annee', 4); $m = trim(parametre($_POST, 'mail', 254)); $motif = trim(parametre($_POST, 'motif', 400)); $p = lire_produits($_POST['p'] ?? []);
            if ($ref === '' || !annee_ok($an) || !mail_valide($m) || $motif === '' || !$p) { $erreur = 'Code non créé. Vérifiez la référence (16 caractères, affichée dans l\'appli à l\'étape 7), l\'année, l\'adresse, le motif et les cases.'; break; }
            $n = offrir_code($ref, $an, $m, $motif, $p);
            noter_admin('Code offert, commande ' . substr($n, 0, 8)); vers("v=vente&id=$n&ok=" . (empty(commande($n)['mail_le']) ? 'mailpanne' : 'offert'));
        case 'mailessai':
            $v = (string)$conf['alerte'];
            vers('v=outils&ok=' . (mail_valide($v) && envoyer_blocs($v, 'Essai de la messagerie', [['p', 'Ce mail montre que la messagerie du service fonctionne.']]) ? 'mailok' : 'mailpanne'));
        case 'essayer':
            $sujet = trim(str_replace(["\r", "\n"], ' ', parametre($_POST, 'sujet', 500))); $texte = trim(str_replace("\r\n", "\n", parametre($_POST, 'texte', 20000)));
            $an = (int)parametre($_POST, 'annee', 4) ?: null; $p = lire_produits(parametre($_POST, 'produit', 30))[0] ?? null; $a = trim(parametre($_POST, 'a', 254));
            [, $x] = analyser_message($sujet, $texte);
            if ($x !== null) { $erreur = $x; break; }
            if (!mail_valide($a)) { $erreur = 'Adresse d\'essai à vérifier.'; break; }
            $k = essayer_message($sujet, $texte, $an, $p, $a);
            if ($k === null) { $erreur = 'L\'essai n\'est pas parti : la messagerie ne répond pas.'; break; }
            vers("v=message&m=$k&ok=essai");
        case 'envoyer':
            $m = messages()[$id] ?? null;
            if (!$m || empty($m['essai_le'])) { $erreur = 'Message introuvable.'; break; }
            if (parametre($_POST, 'nombre', 9) !== (string)avancement_message($id, $m)[1]) { $erreur = 'Le nombre d\'acheteurs a changé depuis l\'ouverture de la page. Rien n\'est parti : relisez, puis recommencez.'; break; }
            avec_fichier('messages.json', function (array $l) use ($id) { $l[$id]['etat'] = 'envoi'; $l[$id]['lance_le'] ??= date('c'); return $l; });
            noter_admin('Message lancé : ' . $m['sujet']); vers("v=message&m=$id&ok=envoi");
        case 'arreter':
            avec_fichier('messages.json', function (array $l) use ($id) { if (($l[$id]['etat'] ?? '') === 'envoi') $l[$id]['etat'] = 'arrete'; return $l; });
            noter_admin('Message arrêté'); vers("v=message&m=$id&ok=arret");
        default: $erreur = 'Action inconnue.';
    }
}
$err = $erreur !== '' ? '<p class="erreur" role="alert">' . e($erreur) . '</p>' : '';
$v = $post ? (['adresse' => 'vente', 'renvoyer' => 'vente', 'rembourser' => 'vente', 'avoir' => 'factures', 'offrir' => 'outils', 'essayer' => 'message', 'envoyer' => 'message'][$action] ?? 'jour') : parametre($_GET, 'v', 20);
$id = parametre($post ? $_POST : $_GET, 'id', 64);
$an = parametre($_GET, 'an', 4);
$an = preg_match('/^\d{4}$/', $an) ? $an : date('Y');
$lienVente = fn(string $k, array $c) => '<a class="num" href="admin.php?v=vente&amp;id=' . e($k) . '">' . e($c['numero'] ?? substr($k, 0, 8)) . '</a>';

// ---------------------------------------------------------------- pages

if ($v === 'vente' && ($c = commande($id))) {
    $produits = produits_de($c); $f = facture_de($id); [$paye, $rendu] = argent($c);
    $h = $err . '<div class="carte"><dl><dt>État</dt><dd>' . pastille($c) . '</dd><dt>Achat</dt><dd>' . e(noms_produits((array)$c['produits'])) . ' ' . e($c['annee']) . '</dd><dt>Montant</dt><dd>' . (!empty($c['offert']) ? 'Offert : ' . e($c['offert']) : e(euros($c['centimes'])) . ' TTC' . ($rendu ? ', dont ' . e(euros($rendu)) . ' remboursés' : '')) . '</dd><dt>Adresse mail</dt><dd>' . e($c['mail']) . '</dd>'
        . '<dt>Commandé le</dt><dd>' . e(jma($c['cree_le'], true)) . '</dd>' . (empty($c['paye_le']) ? '' : '<dt>Payé le</dt><dd>' . e(jma($c['paye_le'], true)) . '</dd>') . '<dt>Mail du code</dt><dd>' . (empty($c['code']) ? 'pas de code' : (empty($c['mail_le']) ? 'pas encore parti' : 'parti le ' . e(jma($c['mail_le'], true)))) . '</dd>'
        . '<dt>Référence du dossier</dt><dd>' . e(afficher_reference($c['reference'])) . '</dd>' . (empty($c['paiement']) ? '' : '<dt>Numéro du paiement</dt><dd>' . e($c['paiement']) . '</dd>')
        . (empty($c['paye_le']) || !empty($c['offert']) ? '' : '<dt>Rétractation</dt><dd>dernier jour : ' . e(dernier_jour($c['paye_le'])->format('d/m/Y')) . '</dd>') . '<dt>Facture</dt><dd>' . ($f ? '<a href="admin.php?v=pdf&amp;no=' . e($f) . '">' . e($f) . '</a>' : (empty($c['facture_demandee_le']) ? 'pas demandée' : 'demandée le ' . e(jma($c['facture_demandee_le'])))) . '</dd></dl></div>';
    if (!empty($c['code']) && $c['etat'] !== 'rembourse') $h .= '<form method="post" action="admin.php" class="carte">' . caches($session, 'renvoyer', ['id' => $id]) . '<h2>Renvoyer le code</h2><p>À l\'adresse ci-dessus. Une fois par heure au plus.</p><p><button>Renvoyer le code</button></p></form>';
    if ($c['etat'] !== 'rembourse') $h .= '<details><summary>L\'adresse mail était mal écrite</summary><div><form method="post" action="admin.php">' . caches($session, 'adresse', ['id' => $id]) . '<p>Vérifiez d\'abord que la personne est bien l\'acheteur : demandez-lui la date, le montant et le numéro de commande. Celui qui reçoit le code peut s\'en servir.</p><label>Bonne adresse<input type="email" name="mail" required maxlength="254"></label>' . champ_code() . '<p><button>Corriger et envoyer le code</button></p></form></div></details>';
    if ($produits && $c['etat'] !== 'rembourse' && empty($c['offert']) && (!empty($c['code']) || in_array($c['etat'], ['renonce', 'a_verifier'], true))) {
        $cases = ''; foreach ($produits as $k) $cases .= '<label><input type="checkbox" name="p[]" value="' . e($k) . '">' . e(noms_produits([$k])) . ' : ' . e(euros($c['prix'][$k] ?? 0)) . '</label>';
        $h .= '<details><summary>Noter un remboursement</summary><div><form method="post" action="admin.php">' . caches($session, 'rembourser', ['id' => $id]) . '<p>Cette page ne rend pas l\'argent. Le remboursement se fait d\'abord chez le prestataire de paiement, ou par la coopérative. Ici, on annule le code, on prévient l\'acheteur et on fait l\'avoir.</p>' . $cases . '<label><input type="checkbox" name="rendu" required>L\'argent a bien été rendu</label>' . champ_code() . '<p><button>Noter le remboursement</button></p></form></div></details>';
    }
    page_admin('Commande ' . ($c['numero'] ?? substr($id, 0, 8)), $h . '<p><a href="admin.php?v=ventes">Retour aux ventes</a></p>', 'ventes', $session);
}
if ($v === 'pdf') {
    $no = parametre($_GET, 'no', 40);
    if (!isset(factures()[$no])) { http_response_code(404); page_admin('Facture introuvable', '', 'factures', $session); }
    $o = pdf_de($no);
    entetes_securite('application/pdf');
    header('Content-Disposition: attachment; filename="' . (factures()[$no]['type'] === 'avoir' ? 'Avoir-' : 'Facture-') . $no . '.pdf"');
    echo $o; exit;
}
if ($v === 'ventes') {
    $tout = array_reverse(commandes(), true);
    $q = trim(parametre($_GET, 'q', 254));
    $ventes = array_filter($tout, fn($c) => argent($c)[0] > 0);
    $mois = [];
    foreach ($ventes as $c) { $k = substr((string)($c['paye_le'] ?? $c['cree_le']), 0, 7); if (!str_starts_with($k, $an)) continue; [$p, $r] = argent($c); $mois[$k] ??= [0, 0, 0]; $mois[$k][0]++; $mois[$k][1] += $p; $mois[$k][2] += $r; }
    if (isset($_GET['csv'])) {
        $l = [['Commande', 'Payée le', 'Achat', 'Année', 'Total TTC', 'Remboursé TTC', 'Reste TTC', 'Reste HT', 'TVA', 'Numéro du paiement', 'Facture']];
        foreach (array_reverse($ventes, true) as $k => $c) { if (!str_starts_with((string)($c['paye_le'] ?? $c['cree_le']), $an)) continue; [$p, $r] = argent($c); $n = $p - $r; $l[] = [$c['numero'] ?? substr((string)$k, 0, 8), jma($c['paye_le'] ?? $c['cree_le']), noms_produits((array)$c['produits']), $c['annee'], virgule($p), virgule($r), virgule($n), virgule(hors_taxe($n)), virgule($n - hors_taxe($n)), $c['paiement'] ?? '', facture_de((string)$k) ?? '']; }
        noter_admin("Ventes $an téléchargées");
        csv("ventes-$an.csv", $l);
    }
    $cle = strtoupper((string)preg_replace('/[^A-Za-z0-9]/', '', $q));
    $vus = $q === '' ? array_filter($tout, fn($c) => str_starts_with((string)($c['paye_le'] ?? $c['cree_le']), $an)) : array_filter($tout, fn($c) => str_contains(strtolower($c['mail']), strtolower($q)) || ($cle !== '' && (str_starts_with((string)($c['numero'] ?? ''), $cle) || $c['reference'] === lire_reference($q) || strcasecmp((string)($c['paiement'] ?? ''), $q) === 0)));
    ksort($mois);
    $noms = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    $s = [0, 0, 0]; $lm = [];
    foreach ($mois as $k => $m) { $n = $m[1] - $m[2]; $lm[] = [e(ucfirst($noms[(int)substr($k, 5)])), $m[0], e(euros2($m[1])), e(euros2(-$m[2])), e(euros2($n)), e(euros2(hors_taxe($n))), e(euros2($n - hors_taxe($n)))]; foreach ([0, 1, 2] as $i) $s[$i] += $m[$i]; }
    $n = $s[1] - $s[2];
    $ans = array_unique([date('Y'), ...array_map(fn($c) => substr((string)($c['paye_le'] ?? $c['cree_le']), 0, 4), $ventes)]); rsort($ans);
    $choix = implode(' ', array_map(fn($a) => $a === $an ? '<strong>' . e($a) . '</strong>' : '<a href="admin.php?v=ventes&amp;an=' . e($a) . '">' . e($a) . '</a>', $ans));
    $liste = [];
    foreach (array_slice($vus, 0, 200, true) as $k => $c) $liste[] = [$lienVente((string)$k, $c), e(jma($c['paye_le'] ?? $c['cree_le'])), e(noms_produits((array)$c['produits'])) . ' ' . e($c['annee']), e($c['mail']), empty($c['offert']) ? e(euros($c['centimes'])) : '0 €', pastille($c)];
    page_admin('Ventes', $err . '<form method="get" action="admin.php" class="carte ligne"><input type="hidden" name="v" value="ventes"><label>Chercher une vente<input type="search" name="q" maxlength="254" placeholder="adresse mail, numéro de commande ou référence" value="' . e($q) . '"></label><button>Chercher</button></form>'
        . ($q === '' ? '<p>Année : ' . $choix . '</p><div class="chiffres"><div class="carte"><span class="gros">' . $s[0] . '</span>vente' . ($s[0] > 1 ? 's' : '') . ' en ' . e($an) . '</div><div class="carte"><span class="gros">' . e(euros2($n)) . '</span>encaissés TTC, remboursements déduits</div><div class="carte"><span class="gros">' . e(euros2(hors_taxe($n))) . '</span>hors taxes (TVA ' . taux_tva() . ' %)</div></div>'
            . ($lm ? '<h2>Mois par mois</h2>' . tableau(['Mois', 'Ventes', 'Payé TTC', 'Remboursé', 'Reste TTC', 'Reste HT', 'TVA'], $lm, [1, 2, 3, 4, 5, 6]) . '<p class="petit">À comparer avec le compte tenu par la coopérative. Les remboursements sont comptés dans le mois de la vente.</p><p><a class="b discret" href="admin.php?v=ventes&amp;an=' . e($an) . '&amp;csv=1">Télécharger pour la comptabilité (CSV)</a></p>' : '') . '<h2>Les commandes</h2>' : '<p>' . count($vus) . ' résultat(s). <a href="admin.php?v=ventes">Tout voir</a></p>')
        . ($liste ? tableau(['Commande', 'Date', 'Achat', 'Adresse mail', 'Montant', 'État'], $liste, [4]) . (count($vus) > 200 ? '<p class="petit">Les 200 plus récentes sont affichées. Utilisez la recherche pour les autres.</p>' : '') : '<div class="carte"><p>Aucune commande.</p></div>'), 'ventes', $session);
}
if ($v === 'factures') {
    $l = factures(); $h = $err;
    if (empty($conf['facture'])) $h .= '<div class="carte"><p>Les factures sont faites par la coopérative. Chaque demande arrive dans « À faire » et par mail.</p></div>';
    $lignes = [];
    foreach (array_reverse($l, true) as $no => $f) if (str_starts_with($f['le'], $an)) $lignes[] = ['<a class="num" href="admin.php?v=pdf&amp;no=' . e($no) . '">' . e($no) . '</a>', e($f['type'] === 'avoir' ? 'Avoir sur ' . $f['sur'] : 'Facture'), e(jma($f['le'])), e($f['nom']), e(euros2(($f['type'] === 'avoir' ? -1 : 1) * array_sum($f['lignes']))), empty($f['mail_le']) ? '<span class="pastille alerte">Mail pas parti</span>' : 'Envoyée le ' . e(jma($f['mail_le']))];
    $actives = array_filter(array_keys($l), fn($no) => $l[$no]['type'] === 'facture' && reste_facture((string)$no, $l));
    $choix = ''; foreach (array_slice(array_reverse($actives), 0, 200) as $no) $choix .= '<option>' . e($no) . '</option>';
    page_admin('Factures', $h . ($lignes ? tableau(['Numéro', 'Type', 'Date', 'Client', 'Total TTC', 'Envoi'], $lignes, [4]) : '<div class="carte"><p>Aucune facture en ' . e($an) . '.</p></div>')
        . ($choix !== '' ? '<h2>Une facture mal remplie</h2><details><summary>Annuler une facture</summary><div><form method="post" action="admin.php">' . caches($session, 'avoir') . '<p>Une facture ne se modifie pas : un avoir l\'annule, puis l\'acheteur en demande une autre avec le même lien. Son code reste valable. Aucun argent n\'est rendu.</p><label>Facture<select name="no">' . $choix . '</select></label>' . champ_code() . '<p><button>Annuler cette facture</button></p></form></div></details>' : ''), 'factures', $session);
}
if ($v === 'retractations') {
    $h = $err;
    $l = array_reverse(retractations(), true);
    uasort($l, fn($a, $b) => (int)!empty($a['traitee_le']) <=> (int)!empty($b['traitee_le']) ?: strcmp($b['le'], $a['le']));
    foreach ($l as $no => $r) {
        $achats = '';
        foreach (commandes() as $k => $x) if (strcasecmp((string)$x['mail'], $r['mail']) === 0 && array_intersect($r['produits'], (array)$x['produits'])) { $q = $x['paye_le'] ?? $x['cree_le']; $achats .= '<li>' . $lienVente((string)$k, $x) . ', ' . e(noms_produits((array)$x['produits'])) . ' ' . e($x['annee']) . ' ' . pastille($x) . (empty($x['paye_le']) ? '' : '<br>' . (substr($r['le'], 0, 10) <= dernier_jour($q)->format('Y-m-d') ? 'Demande dans le délai' : 'Demande hors délai') . ' (dernier jour : ' . e(dernier_jour($q)->format('d/m/Y')) . ').' . (empty($x['mail_le']) ? ' La confirmation n\'est jamais partie : le droit reste ouvert.' : '')) . '</li>'; }
        $h .= '<div class="carte' . (empty($r['traitee_le']) ? ' rouge' : '') . '"><h2>' . e($no) . '</h2><p>' . e($r['nom']) . ', ' . e($r['mail']) . '<br>Demande reçue le ' . e(jma($r['le'], true)) . ' pour : <strong>' . e(noms_produits($r['produits'])) . '</strong>' . ($r['ref'] !== '' ? '<br>Référence donnée : ' . e($r['ref']) : '') . '</p>'
            . ($achats !== '' ? '<ul>' . $achats . '</ul>' : '<p>Aucun achat trouvé avec cette adresse : répondez à la personne.</p>')
            . (empty($r['traitee_le']) ? '<p>Remboursement, s\'il est dû : <strong>avant le ' . e(date('d/m/Y', strtotime($r['le'] . ' +14 days'))) . '</strong>. Déclaration : le droit a pris fin si l\'acheteur a reçu son code et la confirmation par mail ; vous pouvez rembourser quand même. Ouvrez la commande pour noter un remboursement.</p><form method="post" action="admin.php">' . caches($session, 'traitee', ['id' => $no]) . '<button class="discret">C\'est traité</button></form>' : '<p class="petit">Traitée le ' . e(jma($r['traitee_le'])) . '.</p>') . '</div>';
    }
    page_admin('Rétractations', $h . ($l ? '' : '<div class="carte"><p>Aucune demande.</p></div>'), 'retractations', $session);
}
if ($v === 'message') {
    $cle = $post && $action === 'envoyer' ? $id : parametre($_GET, 'm', 64);
    $m = messages()[$cle] ?? null;
    if ($m) {
        [$faits, $reste] = avancement_message($cle, $m); [$blocs] = analyser_message($m['sujet'], $m['texte']);
        $qui = noms_produits($m['produit'] !== null ? [$m['produit']] : []) ?: 'tous les achats';
        $h = $err . '<div class="carte"><dl><dt>Sujet</dt><dd>' . e($m['sujet']) . '</dd><dt>Pour</dt><dd>' . e($qui) . ', ' . e($m['annee'] ?? 'toutes les années') . '</dd><dt>Avancement</dt><dd>' . $faits . ' fait(s), ' . $reste . ' à envoyer</dd></dl></div><h2>Le texte</h2><pre>' . e(mail_texte($blocs)) . '</pre>';
        if ($m['etat'] === 'envoi') $h .= '<form method="post" action="admin.php" class="carte">' . caches($session, 'arreter', ['id' => $cle]) . '<p>L\'envoi est en cours, par lots de 100, toutes les 10 minutes. Vous pouvez fermer cette page.</p><p><button class="discret">Arrêter l\'envoi</button></p></form>';
        elseif ($reste) $h .= '<form method="post" action="admin.php" class="carte rouge">' . caches($session, 'envoyer', ['id' => $cle, 'nombre' => $reste]) . '<h2>Envoyer à ' . $reste . ' acheteur' . ($reste > 1 ? 's' : '') . '</h2><p>Un mail parti ne se rattrape pas. Avez-vous relu l\'essai dans votre boîte ?</p>' . champ_code() . '<p><button>Envoyer à ' . $reste . ' acheteur' . ($reste > 1 ? 's' : '') . '</button></p></form>';
        else $h .= '<div class="carte"><p>Tous les acheteurs concernés ont été contactés.</p></div>';
        page_admin('Message', $h . '<p><a href="admin.php?v=message">Tous les messages</a></p>', 'message', $session);
    }
    $modeles = ['erreur' => ['Une erreur dans l\'appli', 'erreur-dans-l-appli.txt'], 'regle' => ['Une règle qui change', 'regle-qui-change.txt']];
    $sujet = parametre($_POST, 'sujet', 500); $texte = parametre($_POST, 'texte', 20000);
    if (!$post && ($x = $modeles[parametre($_GET, 'modele', 10)] ?? null)) [$sujet, $texte] = explode("\n\n", trim((string)file_get_contents(__DIR__ . '/modeles/' . $x[1])), 2);
    $ans = array_unique(array_column(commandes(), 'annee')); rsort($ans);
    $oa = '<option value="">Toutes les années</option>'; foreach ($ans as $a) $oa .= '<option' . (parametre($_POST, 'annee', 4) === (string)$a ? ' selected' : '') . '>' . e($a) . '</option>';
    $op = '<option value="">Tous les achats</option>'; foreach ($conf['produits'] as $k => $x) $op .= '<option value="' . e($k) . '"' . (parametre($_POST, 'produit', 30) === (string)$k ? ' selected' : '') . '>' . e($x['nom']) . '</option>';
    $l = []; foreach (array_reverse(messages(), true) as $k => $m) { [$f, $r] = avancement_message((string)$k, $m); $l[] = ['<a href="admin.php?v=message&amp;m=' . e($k) . '">' . e($m['sujet']) . '</a>', e(jma($m['le'])), e(['essai' => 'Essai seulement', 'envoi' => 'Envoi en cours', 'arrete' => 'Arrêté', 'fini' => 'Terminé'][$m['etat']] ?? ''), "$f sur " . ($f + $r)]; }
    page_admin('Message aux acheteurs', $err . '<div class="carte"><p>Pour une erreur de l\'appli, un formulaire modifié ou une règle qui change la déclaration achetée. <strong>Pas pour la publicité</strong> : les acheteurs n\'ont pas donné leur accord pour cela.</p><p>Partir d\'un modèle : ' . implode(', ', array_map(fn($k, $x) => '<a href="admin.php?v=message&amp;modele=' . $k . '">' . e(mb_strtolower($x[0])) . '</a>', array_keys($modeles), $modeles)) . '.</p></div>'
        . '<form method="post" action="admin.php" class="carte">' . caches($session, 'essayer') . '<label>Sujet<input name="sujet" required maxlength="120" value="' . e($sujet) . '"></label><label>Texte<textarea name="texte" required rows="16" maxlength="8000">' . "\n" . e($texte) . '</textarea></label><p class="petit">Remplacez chaque passage entre crochets. Une ligne vide sépare deux paragraphes. Des lignes qui commencent par « - » font une liste. [Texte](https://adresse), seul sur sa ligne, fait un lien.</p>'
        . '<div class="ligne"><label>Année achetée<select name="annee">' . $oa . '</select></label><label>Achat<select name="produit">' . $op . '</select></label><label>M\'envoyer l\'essai à<input type="email" name="a" required maxlength="254" value="' . e(parametre($_POST, 'a', 254) ?: $conf['alerte']) . '"></label></div><p><button>M\'envoyer un essai</button></p><p class="petit">Rien ne part aux acheteurs à cette étape.</p></form>' . ($l ? '<h2>Messages</h2>' . tableau(['Sujet', 'Créé le', 'État', 'Acheteurs'], $l, [3]) : ''), 'message', $session);
}
if ($v === 'outils') {
    $cases = ''; foreach ($conf['produits'] as $k => $x) $cases .= '<label><input type="checkbox" name="p[]" value="' . e($k) . '">' . e($x['nom']) . '</label>';
    $prix = []; foreach ($conf['produits'] as $k => $x) $prix[] = [e($x['nom']), e(euros(prix_de($k)) . (lancement_de($k) ? ' (' . rtrim(phrase_lancement($k), '.') . ')' : '')), e(isset($x['annees']) ? implode(', ', $x['annees']) : 'toutes')];
    $j = []; foreach (array_slice(array_reverse(avec_fichier('admin-journal.json', fn(array $l) => $l)), 0, 50) as $x) $j[] = [e(jma($x['le'], true)), e($x['quoi'])];
    $an2 = annulations();
    page_admin('Outils', $err . '<details' . ($post ? ' open' : '') . '><summary>Offrir un code</summary><div><form method="post" action="admin.php">' . caches($session, 'offrir') . '<p>Testeur, geste commercial, ou SIRET corrigé après l\'achat. Le code part par mail.</p><label>Référence affichée dans l\'appli, étape 7<input name="ref" required maxlength="40" autocomplete="off" value="' . e(parametre($_POST, 'ref', 40)) . '"></label><div class="ligne"><label>Année<input name="annee" required inputmode="numeric" maxlength="4" value="' . e(parametre($_POST, 'annee', 4)) . '"></label><label>Adresse mail<input type="email" name="mail" required maxlength="254" value="' . e(parametre($_POST, 'mail', 254)) . '"></label></div><label>Motif<input name="motif" required maxlength="200" value="' . e(parametre($_POST, 'motif', 400)) . '"></label>' . $cases . champ_code() . '<p><button>Créer et envoyer le code</button></p></form></div></details>'
        . '<details><summary>Tester la messagerie</summary><div><form method="post" action="admin.php">' . caches($session, 'mailessai') . '<p>Envoie un mail à ' . e($conf['alerte'] ?: 'l\'adresse « alerte », pas encore réglée') . '.</p><p><button>Envoyer un mail d\'essai</button></p></form></div></details>'
        . '<details><summary>Codes annulés (' . count($an2) . ')</summary><div><p>Un code remboursé cesse de marcher quand cette ligne est recopiée dans js/licence-cles.js et l\'appli publiée.</p><pre>' . e(ligne_annulations()) . '</pre></div></details>'
        . '<h2>Ce qui est en vente</h2>' . tableau(['Produit', 'Prix TTC', 'Années'], $prix, [1]) . '<p class="petit">Se change dans config.php et dans js/licence-cles.js, avec les mêmes valeurs. Pas ici : un prix différent des deux côtés bloquerait les ventes.</p>'
        . '<h2>Dernières actions</h2>' . ($j ? tableau(['Quand', 'Quoi'], $j) : '<div class="carte"><p>Aucune.</p></div>'), 'outils', $session);
}
// Accueil : ce qui demande une action, et rien d'autre.
$h = $err; $n = 0;
$passage = @filemtime(dossier_donnees() . '/dernier-passage');
if (!$passage || $passage < time() - 2400) { $n++; $h .= '<div class="carte rouge"><h2>La tâche planifiée est arrêtée</h2><p>' . ($passage ? 'Dernier passage le ' . e(date('d/m/Y à H:i', $passage)) . '.' : 'Elle n\'est encore jamais passée.') . ' Elle envoie les mails en retard et relit les paiements. Vérifiez chez l\'hébergeur que « php rattrapage.php » est lancé toutes les 10 minutes.</p></div>'; }
foreach (retractations() as $no => $r) if (empty($r['traitee_le'])) { $n++; $h .= '<div class="carte rouge"><h2>Rétractation à traiter</h2><p>' . e($r['nom']) . ', reçue le ' . e(jma($r['le'])) . '. Remboursement, s\'il est dû, avant le <strong>' . e(date('d/m/Y', strtotime($r['le'] . ' +14 days'))) . '</strong>.</p><p><a class="b" href="admin.php?v=retractations">Voir la demande</a></p></div>'; }
foreach (array_reverse(avec_fichier('alertes.json', fn(array $l) => $l), true) as $k => $x) if (empty($x['regle_le'])) {
    $n++;
    $co = preg_match('/[a-f0-9]{32}/', (string)$k, $z) && ($y = commande($z[0])) ? '<p>Commande ' . $lienVente($z[0], $y) . ' ' . pastille($y) . '</p>' : '';
    $h .= '<div class="carte rouge"><p class="petit">' . e(jma($x['le'], true)) . '</p><p>' . nl2br(e($x['texte'])) . '</p>' . $co . '<form method="post" action="admin.php">' . caches($session, 'regle', ['id' => hash('sha256', (string)$k)]) . '<button class="discret">C\'est réglé</button></form></div>';
}
$jour = [0, 0]; $mois = [0, 0];
foreach (commandes() as $c) { [$p, $r] = argent($c); if (!$p) continue; $d = (string)($c['paye_le'] ?? $c['cree_le']); if (str_starts_with($d, date('Y-m-d'))) { $jour[0]++; $jour[1] += $p - $r; } if (str_starts_with($d, date('Y-m'))) { $mois[0]++; $mois[1] += $p - $r; } }
$envois = ''; foreach (messages() as $k => $m) if ($m['etat'] === 'envoi') { [$f, $r] = avancement_message((string)$k, $m); $envois .= '<div class="carte"><p>Message en cours d\'envoi : <a href="admin.php?v=message&amp;m=' . e($k) . '">' . e($m['sujet']) . '</a>, ' . $f . ' sur ' . ($f + $r) . '.</p></div>'; }
page_admin('À faire', '<div class="chiffres"><div class="carte"><span class="gros">' . $jour[0] . '</span>vente' . ($jour[0] > 1 ? 's' : '') . ' aujourd\'hui, ' . e(euros($jour[1])) . '</div><div class="carte"><span class="gros">' . $mois[0] . '</span>vente' . ($mois[0] > 1 ? 's' : '') . ' ce mois-ci, ' . e(euros($mois[1])) . '</div><div class="carte"><span class="gros">' . $n . '</span>' . ($n > 1 ? 'points à traiter' : 'point à traiter') . '</div></div><br>' . $h . $envois . ($n ? '' : '<div class="carte"><p><strong>Rien à faire.</strong> Tout est parti et tout est à jour.</p></div>'), 'jour', $session);
