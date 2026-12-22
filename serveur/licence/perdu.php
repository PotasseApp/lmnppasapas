<?php
// « J'ai perdu mon code » : renvoie les codes à l'adresse du paiement, et à elle seule. La réponse est la même que
// l'adresse soit connue ou non, et elle part avant la recherche : sa durée ne renseigne pas non plus.
declare(strict_types=1);
require __DIR__ . '/lib.php';

config();
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!origine_ok()) { http_response_code(403); page('Demande refusée', '<p>Rechargez la page et réessayez.</p>'); }
    $mail = trim(parametre($_POST, 'mail', 254));
    if (!mail_valide($mail)) { http_response_code(400); page('Adresse à vérifier', '<p>Cette adresse mail n\'est pas valable.</p><p><a href="perdu.php">Revenir</a></p>'); }
    if (!limite_ok('perdu', 5)) { http_response_code(429); page('Trop de demandes', '<p>Réessayez dans une heure.</p>'); }
    if (function_exists('fastcgi_finish_request')) {
        register_shutdown_function(function () use ($mail) {
            fastcgi_finish_request();
            if ($miens = codes_de($mail)) renvoyer_codes($miens);
        });
    } else {
        // Réponse et recherche ne peuvent pas être séparées ici : la demande est notée, la tâche planifiée la traite.
        avec_fichier('renvois.json', function (array $l) use ($mail) { if (count($l) < 5000) $l[] = strtolower($mail); return $l; });
    }
    page('C\'est noté', '<p>Si un code a été acheté avec cette adresse, il y est renvoyé dans les minutes qui viennent. Regardez aussi dans les indésirables.</p><p class="petit">Un seul renvoi par heure et par adresse.</p>');
}
page('J\'ai perdu mon code', '<p>Indiquez l\'adresse mail utilisée pour payer : le code y est renvoyé.</p><form method="post" action="perdu.php"><label>Adresse mail<input type="email" name="mail" required maxlength="254" autocomplete="email"></label><p><button>Renvoyer mon code</button></p></form>');
