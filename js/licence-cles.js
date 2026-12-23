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
  // Codes remboursés, refusés par l'appli : ligne donnée par « php annuler.php --liste » sur le serveur de licence.
  annules: Object.freeze([]),
  // Ce qui se vend. Un produit retiré de cette liste redevient gratuit dans l'appli. Les prix affichés ici sont repris
  // du serveur de licence (config.php, « produits ») : c'est lui qui fait payer, les deux doivent être identiques.
  // annees : années en vente, quand leurs formulaires officiels sont parus et vérifiés (js/millesimes/). Une autre année
  // reste en aperçu, sans bouton « Payer ». Sans « annees » : toutes les années.
  produits: Object.freeze({
    declaration: Object.freeze({ nom: 'Déclaration', prix: 39, annees: Object.freeze([2026]) }),
    quittances: Object.freeze({ nom: 'Option Quittances', prix: 12 }),
  }),
  // Adresse du serveur de licence, sans « / » final. Exemple : 'https://licence.lmnp-pas-a-pas.fr'
  adresse: '',
  // Clés publiques acceptées (point P-256 non compressé, en base64url).
  cles: Object.freeze([]),
});
