// Petites explications des « ? » : une par ligne du bilan (étape 2) et une par bien amorti (étape 3 et reprise de la liasse).
// Textes écrits par l'appli : aucune donnée du dossier n'y entre.
const sansAccents = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Autres postes du bilan : ce que c'est, avec un exemple. Clés : POSTES_BILAN (js/engine.js). */
export const AIDE_POSTE = Object.freeze({
  clients: 'Un loyer de l\'année que votre locataire n\'avait pas encore payé au 31 décembre. Exemple : le loyer de décembre, payé en janvier. Où : votre relevé de compte de janvier.',
  creances: 'De l\'argent qu\'on vous devait encore au 31 décembre, hors loyers. Exemple : un remboursement d\'assurance accordé, mais pas encore versé. Où : le courrier qui annonce la somme.',
  dispo: 'Le solde, au 31 décembre, du compte bancaire réservé à la location. Si vous n\'avez pas de compte réservé, cette case est le plus souvent vide.',
  cca: 'Une dépense déjà payée, mais qui concerne en partie l\'année d\'après. Exemple : 240 € d\'assurance payés le 1er octobre pour un an, 9 mois tombent l\'année d\'après : 180 €. Où : l\'avis d\'échéance. Comptabilité super-simplifiée : laissez vide pour ce qui revient chaque année.',
  depot: 'L\'argent versé par votre locataire à son arrivée, à lui rendre à son départ.',
  fournisseurs: 'Une facture de l\'année que vous n\'aviez pas encore payée au 31 décembre. Exemple : une réparation faite en décembre, réglée en janvier. Où : vos factures datées de l\'année et payées après.',
  autresDettes: 'De l\'argent que vous deviez encore au 31 décembre, hors prêt et factures. Exemple : un trop-perçu de charges à rendre à votre locataire. Où : le décompte de charges que vous lui avez remis.',
  pca: 'Un loyer reçu en avance, pour l\'année d\'après. Exemple : le loyer de janvier, payé en décembre. Où : votre relevé de compte de décembre.',
});

const LOGEMENT = [
  [/\b(notaire|frais d'(agence|acquisition|achat)|honoraires|droits d'enregistrement)\b/, 'Les frais payés à l\'achat, quand ils ont été ajoutés au prix du logement : ils s\'amortissent avec lui.'],
  [/amenagement|agencement/, 'L\'intérieur du logement : cloisons, sols, peintures, portes intérieures, cuisine et salle de bains fixées sur place. Les meubles et l\'électroménager n\'en font pas partie.'],
  [/etancheite|facade|ravalement|isolation/, 'Ce qui protège l\'immeuble de l\'eau et du froid : façades, ravalement, étanchéité. En appartement, c\'est votre part de l\'immeuble.'],
  [/toit|couverture/, 'La couverture de l\'immeuble : tuiles, ardoises, zinc. En appartement, c\'est votre part du toit, même si vous n\'habitez pas au dernier étage.'],
  [/gros ?-?(oe|œ)uvre|structure|\bmurs?\b|fondation/, 'La structure de l\'immeuble : fondations, murs porteurs, planchers. C\'est la partie qui dure le plus longtemps.'],
  [/electri/, 'Le réseau électrique : tableau, câbles, prises. Pas les lampes ni les appareils.'],
  [/plomberie|sanitaire|chauffage|chaudiere|ventilation|climatisation|ascenseur|installation|equipements? techniques?|\bigt\b/, 'Les installations fixes du logement ou de l\'immeuble : électricité, plomberie, chauffage, ventilation, ascenseur.'],
  [/menuiserie|fenetre|volet|\bportes?\b/, 'Les fenêtres, volets et portes posés dans le logement.'],
  [/cuisine|salle de bains?|salle d'eau|\bsols?\b|parquet|carrelage|peinture|cloison/, 'Un aménagement fixé dans le logement. S\'il se démonte et s\'emporte, comme un meuble, il va plutôt dans « Meubles et équipements ».'],
  [/travaux|renovation/, 'De gros travaux qui améliorent le logement et durent plusieurs années. Une simple réparation n\'est pas ici : c\'est une dépense de l\'année.'],
];
const EXPLICATION = {
  terrains: 'La part du sol dans le prix d\'achat, même pour un appartement. Un terrain ne s\'use pas : il ne s\'amortit jamais.',
  constructions: 'Le logement, sans le terrain. Il est souvent découpé en parties qui ne s\'usent pas à la même vitesse : gros œuvre, toiture, étanchéité, installations, aménagements intérieurs.',
  autres: 'Ce qui se déplace : lit, canapé, table, électroménager, vaisselle. Une ligne « Mobilier » ou « Inventaire » regroupe souvent plusieurs meubles.',
};
/** Ce que contient un bien amorti, d'après sa nature et son nom. */
export function aideBien(im) {
  const nom = sansAccents(im.designation).replace(/’/g, "'");
  const trouve = im.poste === 'constructions' && LOGEMENT.find(([re]) => re.test(nom));
  return trouve ? trouve[1] : EXPLICATION[im.poste] || EXPLICATION.autres;
}

/** Où trouver le montant d'une ligne du journal : quel papier, quelle ligne. Clés : CATEGORIES (js/categories.js). */
export const OU_CATEGORIE = Object.freeze({
  loyers: 'Où : le virement du locataire, sur votre relevé de compte, moins les charges écrites au bail. Par une agence ou une plateforme ? Prenez le loyer AVANT ses frais, sur son relevé de gestion, et notez ses frais en « Honoraires d\'agence ». La CAF vous verse une aide ? Ajoutez-la au loyer.',
  charges_refact: 'Où : sur le bail, ligne « forfait de charges » ou « provision pour charges ».',
  indemn_impayes: 'Où : le courrier de l\'assurance, ou son virement sur votre relevé de compte.',
  autres_produits: 'Où : le courrier ou le virement de celui qui vous a payé.',
  energie: 'Où : la facture du fournisseur, montant TTC. Seulement si c\'est vous qui la payez, pas le locataire.',
  internet: 'Où : la facture de l\'opérateur, montant TTC. Seulement si c\'est vous qui la payez.',
  copro: 'Où : l\'appel de fonds du syndic (souvent un par trimestre), ligne « charges courantes » ou « budget prévisionnel ». Notez à part les lignes « travaux » et « fonds de travaux ».',
  travaux_copro: 'Où : l\'appel de fonds du syndic, ligne « travaux ». Le procès-verbal d\'assemblée dit lesquels. Réparation ou entretien : ici. Amélioration (isolation, ascenseur neuf) : « Gros achat ».',
  alur: 'Où : l\'appel de fonds du syndic, ligne « fonds de travaux » ou « loi ALUR ».',
  alur_utilise: 'Où : le décompte annuel du syndic, ligne qui dit que le fonds de travaux a payé des travaux. Rien d\'écrit : n\'ajoutez pas cette ligne.',
  pno: 'Où : l\'avis d\'échéance de votre assurance « propriétaire non occupant ». Pas celle du locataire.',
  entretien: 'Où : la facture de l\'artisan ou du magasin, montant TTC.',
  petit_equipement: 'Où : la facture ou le ticket, montant TTC. Un objet à plus de 500 € va dans « Gros achat ».',
  honoraires: 'Où : la facture de l\'agence, ou son relevé de gestion, ligne « honoraires ».',
  compta: 'Où : la facture du comptable ou du logiciel, montant TTC.',
  frais_pret: 'Où : votre offre de prêt, ligne « frais de dossier » ou « garantie », ou la facture du courtier.',
  assurance_pret: 'Où : l\'échéancier de l\'assureur, ou votre relevé de compte. Notez ce qui a été prélevé dans l\'année, pour ce prêt seulement.',
  banque: 'Où : votre relevé de compte, ou le récapitulatif annuel des frais que la banque envoie en janvier.',
  non_deductible: 'Où : le courrier qui réclame l\'amende ou la majoration.',
  autres_charges: 'Où : la facture, montant TTC.',
  taxe_fonciere: 'Où : l\'avis de taxe foncière de septembre, dans votre espace particulier sur impots.gouv.fr. Prenez le total de l\'impôt de l\'année, pas le reste à payer si vous êtes mensualisé. Plusieurs logements sur l\'avis : seulement les lignes du logement loué.',
  cfe: 'Où : l\'avis de CFE de novembre, seulement dans votre espace professionnel sur impots.gouv.fr. Il n\'arrive pas par courrier. Pas d\'avis ? C\'est normal l\'année de la création, ou avec moins de 5 000 € de recettes : n\'ajoutez pas de ligne.',
  autres_impots: 'Où : l\'avis d\'impôt reçu.',
  achat_amortissable: 'Où : la facture, montant TTC.',
  depot_garantie: 'Où : le montant est sur le bail, la date sur votre relevé de compte. Une partie gardée pour des réparations : notez ici la caution entière, puis ajoutez une « Autre recette » du montant gardé.',
});
