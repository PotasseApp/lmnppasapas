<?php
// Prestataire simulé : pour les essais seulement, refusé en production. Il garde ses « paiements » dans un fichier,
// et signe ses notifications comme un vrai (horodatage + corps, HMAC SHA-256).
declare(strict_types=1);
if (!function_exists('config') || config()['mode'] !== ESSAI) { http_response_code(404); exit; }

return new class implements Prestataire {
    public function creer(string $commande, int $centimes, string $mail, string $retour): array {
        $id = 'sim_' . bin2hex(random_bytes(12));
        avec_fichier('paiements-simules.json', function (array $l) use ($id, $commande, $centimes, $retour) {
            $l[$id] = ['etat' => 'attente', 'centimes' => $centimes, 'devise' => 'EUR', 'commande' => $commande, 'retour' => $retour];
            return $l;
        });
        return ['id' => $id, 'url' => config()['site'] . '/simulateur.php?p=' . $id];
    }
    public function lire(string $id): array {
        return avec_fichier('paiements-simules.json', fn(array $l) => $l)[$id] ?? ['etat' => 'inconnu'];
    }
    public function notification(string $corps, array $entetes): ?string {
        if (!preg_match('/^t=(\d{10}),v1=([a-f0-9]{64})$/', $entetes['x-signature'] ?? '', $m)) return null;
        if (abs(time() - (int)$m[1]) > 60) return null;
        if (!hash_equals(hash_hmac('sha256', $m[1] . '.' . $corps, $this->secret()), $m[2])) return null;
        $d = json_decode($corps, true);
        return is_array($d) && is_string($d['paiement'] ?? null) ? $d['paiement'] : null;
    }
    public function secret(): string { return hash_hmac('sha256', 'notification-simulee', config()['secret']); }
};
