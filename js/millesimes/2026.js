// Millésime 2026 : TOUT ce qui, dans la liasse, dépend de l'année fiscale. Appliqué aux dossiers de l'exercice 2026
// (et, faute de table plus ancienne, aux exercices précédents : voir js/millesimes/index.js).
//
// Numéros de cases relevés sur les formulaires 2031-SD, 2031 bis-SD, 2033-A-SD à 2033-G-SD et 2042-C-PRO publiés en
// 2026 (notice 2033-NOT-SD) ; contrôlés par le rejeu des liasses réellement déposées pour 2024 et 2025.
// À REVÉRIFIER, case par case, sur les formulaires publiés en 2027 (déclaration de l'exercice 2026, mai 2027).
//
// Pour un nouveau millésime : copier ce fichier en AAAA.js, le relire ligne à ligne contre les formulaires et la notice
// de l'année, puis l'ajouter à TABLES dans js/millesimes/index.js (et à FICHIERS dans sw.js).
// Les identifiants à gauche (productionServices, terrains…) sont ceux du code : ils ne changent pas d'une année à
// l'autre. Seules les valeurs à droite (numéros de cases, seuils, textes datés) se relisent.
//
// Ces règles sont des constantes du code : elles ne sont JAMAIS lues d'un fichier .lmnp (voir js/store.js).

export default {
  millesime: 2026,

  // ------------------------------------------------------------ seuils (en euros)
  seuils: {
    lmp: 23000,              // art. 155 IV du CGI : recettes au-delà desquelles on peut devenir LMP
    alerte: 20000,           // alerte « proche du seuil » (choix de l'appli)
    immo: 500,               // un objet de plus de 500 € HT s'amortit
    cotisations: 23000,      // CSS art. L.611-1 6° : courte durée au-delà de 23 000 € → affiliation sociale
    bilanFacultatif: 66000,  // dispense de bilan, années 2026 à 2028 (recettes N−1, HT) ; 61 000 € jusqu'en 2025 (engine.js)
    reelNormal: 286000,      // réel simplifié jusqu'à 286 000 € de recettes (services), années 2026 à 2028 ; au-delà, réel normal
    tableau2033E: 152500,    // 2033-E dû au-delà de ce chiffre d'affaires
  },
  // Les mêmes, tels qu'écrits dans les messages (tests/millesime.test.mjs vérifie qu'ils disent le même montant).
  seuilsTexte: {
    lmp: '23 000 €',
    immo: '500 €',
    cotisations: '23 000 €',
    bilanFacultatif: '66 000 €',
    reelNormal: '286 000 €',
    tableau2033E: '152 500 €',
  },

  // ------------------------------------------------------------ numéros de cases
  cases: {
    // N° 2033-A-SD — bilan simplifié. Actif : [colonne 1 brut, colonne 2 amortissements]. Passif : une case.
    '2033-A': {
      actif: {
        fondsCommercial: ['010', '012'],
        incorporellesAutres: ['014', '016'],
        corporelles: ['028', '030'],
        financieres: ['040', '042'],
        totalI: ['044', '048'],
        stocksMatieres: ['050', '052'],
        stocksMarchandises: ['060', '062'],
        avancesVersees: ['064', '066'],
        clients: ['068', '070'],          // créances clients : loyers à recevoir
        creances: ['072', '074'],         // autres créances
        valeursMobilieres: ['080', '082'],
        dispo: ['084', '086'],            // disponibilités
        cca: ['092', '094'],              // charges constatées d'avance
        totalII: ['096', '098'],
        totalGeneral: ['110', '112'],
      },
      passif: {
        capital: '120',
        ecartsReevaluation: '124',
        reserveLegale: '126',
        reservesReglementees: '130',
        autresReserves: '132',
        reportANouveau: '134',
        resultat: '136',
        provisionsReglementees: '140',
        totalI: '142',
        provisionsRisques: '154',
        emprunts: '156',                  // emprunts et dettes assimilées (dont dépôt de garantie reçu)
        avancesRecues: '164',
        fournisseurs: '166',
        dettesFiscales: '172',
        comptesCourants: '173',
        autresDettes: '175',
        pca: '174',                       // produits constatés d'avance
        totalIII: '176',
        totalGeneral: '180',
        dettesPlusUnAn: '195',
        acquisitions: '182',              // coût des immobilisations acquises dans l'exercice
        cessions: '184',
      },
    },

    // N° 2033-B-SD — compte de résultat simplifié.
    '2033-B': {
      impotRevenu: '018',                 // case à cocher « déposé au titre de l'impôt sur le revenu »
      ventesMarchandises: '210',
      productionBiens: '214',
      productionServices: '218',          // loyers et charges refacturées
      productionStockee: '222',
      productionImmobilisee: '224',
      subventions: '226',
      autresProduits: '230',
      totalProduits: '232',
      achatsMarchandises: '234',
      variationStockMarchandises: '236',
      achatsMatieres: '238',
      variationStockMatieres: '240',
      chargesExternes: '242',
      impots: '244',
      dontCfe: '243',
      remunerations: '250',
      cotisationsSociales: '252',
      dotations: '254',
      dotationsDepreciations: '256',
      autresCharges: '262',
      totalCharges: '264',
      resultatExploitation: '270',
      produitsFinanciers: '280',
      produitsExceptionnels: '290',
      chargesFinancieres: '294',
      chargesExceptionnelles: '300',
      impotBenefices: '306',
      resultat: '310',
      beneficeComptable: '312',
      deficitComptable: '314',
      remunerationsNonDeductibles: '316',
      amortissementsNonDeductibles: '318',
      provisionsNonDeductibles: '322',
      impotsNonDeductibles: '324',
      diversAReintegrer: '330',
      diversADeduire: '350',
      rfAvantBenefice: '352',
      rfAvantDeficit: '354',
      rfApresBenefice: '370',
      rfApresDeficit: '372',
    },

    // N° 2033-C-SD. Immobilisations : [valeur brute au début, augmentations, diminutions, valeur brute à la fin].
    // Amortissements : [au début, dotations, diminutions, à la fin].
    '2033-C': {
      immobilisations: {
        fondsCommercial: ['400', '402', '404', '406'],
        incorporellesAutres: ['410', '412', '414', '416'],
        terrains: ['420', '422', '424', '426'],
        constructions: ['430', '432', '434', '436'],
        installationsTechniques: ['440', '442', '444', '446'],
        installationsGenerales: ['450', '452', '454', '456'],
        transport: ['460', '462', '464', '466'],
        autres: ['470', '472', '474', '476'],
        financieres: ['480', '482', '484', '486'],
        total: ['490', '492', '494', '496'],
      },
      amortissements: {
        incorporellesAutres: ['500', '502', '504', '506'],
        terrains: ['510', '512', '514', '516'],
        constructions: ['520', '522', '524', '526'],
        installationsTechniques: ['530', '532', '534', '536'],
        installationsGenerales: ['540', '542', '544', '546'],
        transport: ['550', '552', '554', '556'],
        autres: ['560', '562', '564', '566'],
        total: ['570', '572', '574', '576'],
      },
      // Cadre III, immobilisations mises hors service : totaux.
      horsService: { valeurActif: '578', amortissements: '580', valeurResiduelle: '582', prixCession: '584' },
    },

    // N° 2033-D-SD, cadre III « Divers ».
    '2033-D': { prelevements: '399' },

    // N° 2031-SD, cadre C « Récapitulation des éléments d'imposition » : numéros de ligne (la liasse écrit « C » + ligne).
    '2031': {
      resultatFiscal: '1',
      revenusCapitaux: '2',
      total: '3',
      beneficeImposable: '4',
      plusValues: '5',
      exonerations: '6',
      bicNonProBenefice: '7a',
      bicNonProDeficit: '7b',
      comptaInformatisee: '9',
    },

    // N° 2031 bis-SD : cadre des BIC non professionnels.
    '2031 bis': { bicNonPro: 'I' },
  },

  // ------------------------------------------------------------ déclaration de revenus (2042-C-PRO)
  codes2042: {
    benefice: '5NA',             // déclarant 1
    beneficeDeclarant2: '5OA',
    deficit: '5NY',              // déclarant 1
    deficitDeclarant2: '5OY',
    // Déficits LMNP antérieurs non encore déduits, un code par année d'origine : de N−10 (5GA) à N−1 (5GJ).
    deficitsAnterieurs: ['5GA', '5GB', '5GC', '5GD', '5GE', '5GF', '5GG', '5GH', '5GI', '5GJ'],
  },

  // ------------------------------------------------------------ textes datés (affichés tels quels)
  notes: {
    impotRevenu: 'Case à cocher en haut du 2033-B (nouvelle en 2026).',
    adresse2042: 'Champ ajouté sur la 2042-C-PRO 2026.',
    annexe2031bis: 'Cadre « BIC non professionnels » (annexe « 2031 TER » dans la saisie en ligne).',
  },
};
