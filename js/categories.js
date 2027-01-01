// Catégories du journal. Chacune est rattachée à une ligne du compte de résultat (2033-B).
// plafond39C : la charge entre dans les « charges afférentes au bien » (art. 39 C II du CGI).
// reintegree : la charge est comptée en comptabilité puis réintégrée au résultat fiscal.
// Reprise du classeur d'origine.

export const CATEGORIES = [
  { id: 'loyers', label: 'Loyers (hors charges)', type: 'produit', ligne: 218, plafond39C: false, reintegree: false, aide: 'Loyer du mois, hors provision ou forfait de charges.' },
  { id: 'charges_refact', label: 'Charges refacturées au locataire', type: 'produit', ligne: 218, plafond39C: false, reintegree: false, aide: 'Forfait ou provisions de charges payés par le locataire.' },
  { id: 'indemn_impayes', label: "Indemnités d'assurance loyers impayés", type: 'produit', ligne: 218, plafond39C: false, reintegree: false, aide: "Indemnité versée par l'assurance à la place du loyer. Elle compte dans le seuil des 23 000 €." },
  { id: 'autres_produits', label: 'Autres produits', type: 'produit', ligne: 230, plafond39C: false, reintegree: false, aide: 'Indemnité de sinistre, remboursement divers.' },
  { id: 'energie', label: 'Énergie et eau', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Électricité, gaz, eau payés par le propriétaire.' },
  { id: 'internet', label: 'Internet et abonnements', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Box, abonnements liés au logement.' },
  { id: 'copro', label: 'Charges de copropriété courantes', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Appels de fonds du syndic, hors travaux et hors fonds ALUR.' },
  { id: 'travaux_copro', label: 'Travaux votés en copropriété', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: "Quote-part de travaux d'entretien votés en assemblée générale." },
  { id: 'alur', label: 'Fonds travaux ALUR', type: 'charge', ligne: 242, plafond39C: false, reintegree: true, aide: "Cotisation au fonds de travaux : non déductible tant que le syndic ne l'a pas utilisée." },
  { id: 'alur_utilise', label: 'Utilisation du fonds travaux ALUR', type: 'fiscal', ligne: null, plafond39C: false, reintegree: false, aide: 'Montant du fonds utilisé par le syndic (décompte annuel) : déduit fiscalement, dans la limite des cotisations réintégrées.' },
  { id: 'pno', label: 'Assurance propriétaire non occupant', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Assurance PNO du logement.' },
  { id: 'entretien', label: 'Entretien et réparations', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: "Réparation, remise en état, remplacement à l'identique." },
  { id: 'petit_equipement', label: "Petit équipement (500 € ou moins l'unité)", type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Vaisselle, linge, petit électroménager, petit meuble.' },
  { id: 'honoraires', label: "Honoraires d'agence ou de gestion", type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Mise en location, gestion, état des lieux.' },
  { id: 'compta', label: 'Frais de comptabilité', type: 'charge', ligne: 242, plafond39C: false, reintegree: false, aide: 'Logiciel, comptable, frais de télétransmission.' },
  { id: 'frais_pret', label: 'Frais du prêt (dossier, garantie, remboursement anticipé)', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: "Frais de dossier, garantie ou caution, courtier, pénalité de remboursement anticipé. Les intérêts se saisissent à l'étape 4." },
  { id: 'assurance_pret', label: 'Assurance du prêt, payée à part', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: "Assurance emprunteur prélevée par un assureur, absente du tableau de la banque. Déjà dans le tableau de l'étape 4 ? Ne la notez pas ici : elle compterait deux fois." },
  { id: 'banque', label: 'Frais bancaires', type: 'charge', ligne: 242, plafond39C: false, reintegree: false, aide: "Frais du compte utilisé pour la location. Les frais du prêt ont leur propre catégorie." },
  { id: 'non_deductible', label: 'Charge non déductible (amende, pénalité)', type: 'charge', ligne: 242, plafond39C: false, reintegree: true, aide: 'Majoration de retard, amende : comptée puis réintégrée au résultat fiscal.' },
  { id: 'autres_charges', label: 'Autres charges externes', type: 'charge', ligne: 242, plafond39C: true, reintegree: false, aide: 'Tout le reste : préciser dans la remarque.' },
  { id: 'taxe_fonciere', label: 'Taxe foncière (TEOM comprise)', type: 'charge', ligne: 244, plafond39C: true, reintegree: false, aide: "Montant total de l'avis de taxe foncière." },
  { id: 'cfe', label: 'CFE', type: 'charge', ligne: 244, plafond39C: false, reintegree: false, aide: "Cotisation foncière des entreprises (avis dans l'espace professionnel)." },
  { id: 'autres_impots', label: 'Autres impôts et taxes', type: 'charge', ligne: 244, plafond39C: true, reintegree: false, aide: 'Autre taxe liée au logement.' },
  { id: 'achat_amortissable', label: 'Achat amortissable (meuble de plus de 500 €, travaux)', type: 'immobilisation', ligne: null, plafond39C: false, reintegree: false, aide: "Ne passe pas en charge : à déclarer aussi à l'étape « Biens amortis »." },
  { id: 'depot_garantie', label: 'Caution du locataire (reçue ou rendue)', type: 'hors_resultat', ligne: null, plafond39C: false, reintegree: false, aide: "Le dépôt de garantie. Ni recette ni dépense : aucun effet sur l'impôt. L'appli met le bilan à jour toute seule." },
];

// Sans prototype : une catégorie « constructor » ou « __proto__ » venue d'un fichier ou d'un collage n'existe pas.
export const CAT = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))));

/**
 * « ligne » d'une catégorie : identifiant interne du regroupement (numéro de ligne du 2033-B au millésime 2026, stable
 * d'une année à l'autre). La case à afficher pour l'année du dossier est regles(annee).cases['2033-B'][POSTE_2033B[ligne]].
 */
export const POSTE_2033B = Object.freeze({ 218: 'productionServices', 230: 'autresProduits', 242: 'chargesExternes', 244: 'impots' });

export const POSTES = [
  { id: 'terrains', label: 'Terrain', aide: 'Ne s\'amortit pas.' },
  { id: 'constructions', label: 'Logement et travaux', aide: 'Gros œuvre, aménagements, installations : 10 à 75 ans selon le composant.' },
  { id: 'autres', label: 'Meubles et équipements', aide: 'Mobilier, électroménager : 5 à 10 ans.' },
];
