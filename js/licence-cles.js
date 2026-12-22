// Réglages de la vente. Tant que « ouverte » vaut false, rien n'est verrouillé : toute la liasse est accessible.
//
// Pour ouvrir la vente (voir serveur/licence/LISEZMOI.md) :
//   1. sur le serveur de licence, « php cles.php » crée la paire de clés et affiche la clé PUBLIQUE à copier ici ;
//   2. mettre l'adresse du serveur de licence, puis « ouverte: true ».
//
// Ce fichier ne contient que des clés publiques : elles vérifient un code, elles ne permettent pas d'en fabriquer.
// Une clé retirée de la liste n'est plus acceptée : les codes qu'elle a signés doivent être réémis (reemettre.php).
export const VENTE = Object.freeze({
  ouverte: false,
  // 'p' : codes vendus. 'e' : codes d'essai (site d'essai seulement, jamais la version publique).
  mode: 'p',
  prix: 39,
  // Adresse du serveur de licence, sans « / » final. Exemple : 'https://licence.lmnp-pas-a-pas.fr'
  adresse: '',
  // Clés publiques acceptées (point P-256 non compressé, en base64url).
  cles: Object.freeze([]),
});
