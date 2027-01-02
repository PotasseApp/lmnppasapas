// src/avant.js
var define_DOSSIER_default = {
  format: "lmnp-pas-a-pas",
  version: 1,
  annee: 2026,
  bien: {
    nom: "EXEMPLE Camille",
    prenom: "Camille",
    siret: "123 456 789 00012",
    adresse: "12 rue des Lilas, 69003 Lyon",
    domicile: "8 avenue des Tilleuls, 69006 Lyon",
    sie: "SIE de Lyon 3e",
    activite: "Location meublée non professionnelle",
    debutActivite: "2024-01-01",
    courteDuree: "non"
  },
  optionSuperSimplifiee: true,
  reprise: {
    brut: 145e3,
    amort: 7e3,
    capitaux: 98e3,
    emprunt: 4e4,
    ard: 0,
    deficit: 0,
    alur: 0,
    pv: 0,
    ardImm: null,
    deficits: [],
    bilan: {
      clients: 0,
      creances: 0,
      dispo: 0,
      cca: 0,
      depot: 0,
      fournisseurs: 0,
      autresDettes: 0,
      pca: 0
    },
    premierReel: null
  },
  cloture: {
    clients: null,
    creances: null,
    dispo: 0,
    cca: null,
    depot: null,
    fournisseurs: null,
    autresDettes: null,
    pca: null
  },
  logements: [
    {
      id: "L1",
      adresse: "12 rue des Lilas, 69003 Lyon"
    }
  ],
  foyer: {
    autresRevenus: 28e3,
    rembN1: 3700
  },
  journal: [
    {
      id: "j1",
      date: "2026-01-05",
      libelle: "Loyer de janvier",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-01.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j2",
      date: "2026-02-05",
      libelle: "Loyer de février",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-02.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j3",
      date: "2026-03-05",
      libelle: "Loyer de mars",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-03.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j4",
      date: "2026-04-05",
      libelle: "Loyer de avril",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-04.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j5",
      date: "2026-05-05",
      libelle: "Loyer de mai",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-05.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j6",
      date: "2026-06-05",
      libelle: "Loyer de juin",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-06.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j7",
      date: "2026-07-05",
      libelle: "Loyer de juillet",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-07.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j8",
      date: "2026-08-05",
      libelle: "Loyer de août",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-08.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j9",
      date: "2026-09-05",
      libelle: "Loyer de septembre",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-09.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j10",
      date: "2026-10-05",
      libelle: "Loyer de octobre",
      categorie: "loyers",
      montant: 650,
      justificatif: "quittance-10.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j11",
      date: "2026-11-05",
      libelle: "Loyer de novembre",
      categorie: "loyers",
      montant: 650,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j12",
      date: "2026-12-05",
      libelle: "Loyer de décembre",
      categorie: "loyers",
      montant: 650,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j40",
      date: "2026-02-12",
      libelle: "Appel de fonds T1",
      categorie: "copro",
      montant: 312.4,
      justificatif: "syndic-T1.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j41",
      date: "2026-03-03",
      libelle: "Assurance PNO",
      categorie: "pno",
      montant: 148,
      justificatif: "attestation-pno.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j42",
      date: "2026-04-18",
      libelle: "Plombier — fuite évier",
      categorie: "entretien",
      montant: 96,
      justificatif: "facture-plombier.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j44",
      date: "2026-07-01",
      libelle: "Canapé convertible",
      categorie: "achat_amortissable",
      montant: 1200,
      justificatif: "facture-canape.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j45",
      date: "2026-10-02",
      libelle: "Taxe foncière 2026",
      categorie: "taxe_fonciere",
      montant: 812,
      justificatif: "avis-tf.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j46",
      date: "2026-11-14",
      libelle: "CFE 2026",
      categorie: "cfe",
      montant: 214,
      justificatif: "avis-cfe.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "j47",
      date: "2026-02-01",
      libelle: "Abonnement LMNP pas à pas",
      categorie: "compta",
      montant: 39,
      justificatif: "facture.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c1",
      date: "2026-01-05",
      libelle: "Charges de janvier",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c2",
      date: "2026-02-05",
      libelle: "Charges de février",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c3",
      date: "2026-03-05",
      libelle: "Charges de mars",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c4",
      date: "2026-04-05",
      libelle: "Charges de avril",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c5",
      date: "2026-05-05",
      libelle: "Charges de mai",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c6",
      date: "2026-06-05",
      libelle: "Charges de juin",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c7",
      date: "2026-07-05",
      libelle: "Charges de juillet",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c8",
      date: "2026-08-05",
      libelle: "Charges de août",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c9",
      date: "2026-09-05",
      libelle: "Charges de septembre",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c10",
      date: "2026-10-05",
      libelle: "Charges de octobre",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c11",
      date: "2026-11-05",
      libelle: "Charges de novembre",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    },
    {
      id: "c12",
      date: "2026-12-05",
      libelle: "Charges de décembre",
      categorie: "charges_refact",
      montant: 40,
      justificatif: "exemple.pdf",
      remarque: "",
      logement: "L1"
    }
  ],
  saisieFinie: true,
  validees: [
    1,
    2,
    3,
    4,
    6
  ],
  relus: [
    "Budget 2027|7bon5h"
  ],
  emprunt: {
    mois: [
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      },
      {
        capital: 300,
        interets: 100,
        assurance: 10
      }
    ],
    crdBanque: 36400,
    nouveau: null,
    aucun: null
  },
  immos: [
    {
      id: "t",
      designation: "Terrain",
      poste: "terrains",
      miseEnService: "2024-01-01",
      valeur: 3e4,
      duree: 0,
      cumulDebut: 0,
      sortie: "",
      prixSortie: null,
      logement: "L1"
    },
    {
      id: "c",
      designation: "Gros œuvre",
      poste: "constructions",
      miseEnService: "2024-01-01",
      valeur: 1e5,
      duree: 50,
      cumulDebut: 4e3,
      sortie: "",
      prixSortie: null,
      logement: "L1"
    },
    {
      id: "a",
      designation: "Aménagements intérieurs",
      poste: "constructions",
      miseEnService: "2024-01-01",
      valeur: 15e3,
      duree: 10,
      cumulDebut: 3e3,
      sortie: "",
      prixSortie: null,
      logement: "L1"
    },
    {
      id: "k",
      designation: "Canapé convertible",
      poste: "autres",
      miseEnService: "2026-07-01",
      valeur: 1200,
      duree: 5,
      cumulDebut: 0,
      sortie: "",
      prixSortie: null,
      logement: "L1"
    }
  ],
  liasseFaites: {},
  licences: [],
  gestion: {
    mailGestion: "",
    locNom: "MARTIN Alex",
    locMail: "alex.martin@exemple.fr",
    bailDebut: "2025-09-01",
    bailType: "meuble",
    loyerHC: 650,
    charges: 40,
    chargesMode: "provision",
    jourPaiement: 5,
    depot: 1300,
    irl: ""
  },
  recurrences: [],
  quittances: [],
  source: {
    annee: null,
    date: null
  }
};
var CLE = "lmnp-essai-appli:brouillon";
try {
  if (!localStorage.getItem(CLE)) localStorage.setItem(CLE, JSON.stringify(define_DOSSIER_default));
} catch {
}
if (false) {
  window.confirm = (m) => {
    console.info("Question (oui automatique) :", m);
    return true;
  };
  for (const k2 of ["showSaveFilePicker", "showOpenFilePicker", "showDirectoryPicker"]) {
    try {
      delete window[k2];
      if (window[k2]) window[k2] = void 0;
    } catch {
    }
  }
  try {
    Object.defineProperty(Navigator.prototype, "share", { value: void 0, configurable: true });
    Object.defineProperty(Navigator.prototype, "canShare", { value: void 0, configurable: true });
  } catch {
  }
}

// site/js/mots.js
var pl = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
var plat = (s3) => s3.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var motsDe = (s3) => String(s3 || "").trim().split(/\s+/).filter(Boolean);
function nomSeul(nom, prenom) {
  const n = motsDe(nom), p3 = motsDe(prenom), pareil = (l) => plat(l.join(" ")) === plat(p3.join(" "));
  if (!p3.length || n.length <= p3.length) return String(nom || "").trim();
  if (pareil(n.slice(-p3.length))) return n.slice(0, -p3.length).join(" ");
  if (pareil(n.slice(0, p3.length))) return n.slice(p3.length).join(" ");
  return n.join(" ");
}
var nomLoueur = (bien) => [nomSeul(bien?.nom, bien?.prenom), String(bien?.prenom || "").trim()].filter(Boolean).join(" ");

// site/js/aides-bilan.js
var sansAccents = (s3) => String(s3 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var AIDE_POSTE = Object.freeze({
  clients: "Un loyer de l'année que votre locataire n'avait pas encore payé au 31 décembre. Exemple : le loyer de décembre, payé en janvier. Où : votre relevé de compte de janvier.",
  creances: "De l'argent qu'on vous devait encore au 31 décembre, hors loyers. Exemple : un remboursement d'assurance accordé, mais pas encore versé. Où : le courrier qui annonce la somme.",
  dispo: "Le solde, au 31 décembre, du compte bancaire réservé à la location. Si vous n'avez pas de compte réservé, cette case est le plus souvent vide.",
  cca: "Une dépense déjà payée, mais qui concerne en partie l'année d'après. Exemple : 240 € d'assurance payés le 1er octobre pour un an, 9 mois tombent l'année d'après : 180 €. Où : l'avis d'échéance. Comptabilité super-simplifiée : laissez vide pour ce qui revient chaque année.",
  depot: "L'argent versé par votre locataire à son arrivée, à lui rendre à son départ.",
  fournisseurs: "Une facture de l'année que vous n'aviez pas encore payée au 31 décembre. Exemple : une réparation faite en décembre, réglée en janvier. Où : vos factures datées de l'année et payées après.",
  autresDettes: "De l'argent que vous deviez encore au 31 décembre, hors prêt et factures. Exemple : un trop-perçu de charges à rendre à votre locataire. Où : le décompte de charges que vous lui avez remis.",
  pca: "Un loyer reçu en avance, pour l'année d'après. Exemple : le loyer de janvier, payé en décembre. Où : votre relevé de compte de décembre."
});
var LOGEMENT = [
  [/\b(notaire|frais d'(agence|acquisition|achat)|honoraires|droits d'enregistrement)\b/, "Les frais payés à l'achat, quand ils ont été ajoutés au prix du logement : ils s'amortissent avec lui."],
  [/amenagement|agencement/, "L'intérieur du logement : cloisons, sols, peintures, portes intérieures, cuisine et salle de bains fixées sur place. Les meubles et l'électroménager n'en font pas partie."],
  [/etancheite|facade|ravalement|isolation/, "Ce qui protège l'immeuble de l'eau et du froid : façades, ravalement, étanchéité. En appartement, c'est votre part de l'immeuble."],
  [/toit|couverture/, "La couverture de l'immeuble : tuiles, ardoises, zinc. En appartement, c'est votre part du toit, même si vous n'habitez pas au dernier étage."],
  [/gros ?-?(oe|œ)uvre|structure|\bmurs?\b|fondation/, "La structure de l'immeuble : fondations, murs porteurs, planchers. C'est la partie qui dure le plus longtemps."],
  [/electri/, "Le réseau électrique : tableau, câbles, prises. Pas les lampes ni les appareils."],
  [/plomberie|sanitaire|chauffage|chaudiere|ventilation|climatisation|ascenseur|installation|equipements? techniques?|\bigt\b/, "Les installations fixes du logement ou de l'immeuble : électricité, plomberie, chauffage, ventilation, ascenseur."],
  [/menuiserie|fenetre|volet|\bportes?\b/, "Les fenêtres, volets et portes posés dans le logement."],
  [/cuisine|salle de bains?|salle d'eau|\bsols?\b|parquet|carrelage|peinture|cloison/, "Un aménagement fixé dans le logement. S'il se démonte et s'emporte, comme un meuble, il va plutôt dans « Meubles et équipements »."],
  [/travaux|renovation/, "De gros travaux qui améliorent le logement et durent plusieurs années. Une simple réparation n'est pas ici : c'est une dépense de l'année."]
];
var EXPLICATION = {
  terrains: "La part du sol dans le prix d'achat, même pour un appartement. Un terrain ne s'use pas : il ne s'amortit jamais.",
  constructions: "Le logement, sans le terrain. Il est souvent découpé en parties qui ne s'usent pas à la même vitesse : gros œuvre, toiture, étanchéité, installations, aménagements intérieurs.",
  autres: "Ce qui se déplace : lit, canapé, table, électroménager, vaisselle. Une ligne « Mobilier » ou « Inventaire » regroupe souvent plusieurs meubles."
};
function aideBien(im) {
  const nom = sansAccents(im.designation).replace(/’/g, "'");
  const trouve = im.poste === "constructions" && LOGEMENT.find(([re]) => re.test(nom));
  return trouve ? trouve[1] : EXPLICATION[im.poste] || EXPLICATION.autres;
}
var OU_CATEGORIE = Object.freeze({
  loyers: "Où : le virement du locataire, sur votre relevé de compte, moins les charges écrites au bail. Par une agence ou une plateforme ? Prenez le loyer AVANT ses frais, sur son relevé de gestion, et notez ses frais en « Honoraires d'agence ». La CAF vous verse une aide ? Ajoutez-la au loyer.",
  charges_refact: "Où : sur le bail, ligne « forfait de charges » ou « provision pour charges ».",
  indemn_impayes: "Où : le courrier de l'assurance, ou son virement sur votre relevé de compte.",
  autres_produits: "Où : le courrier ou le virement de celui qui vous a payé.",
  energie: "Où : la facture du fournisseur, montant TTC. Seulement si c'est vous qui la payez, pas le locataire.",
  internet: "Où : la facture de l'opérateur, montant TTC. Seulement si c'est vous qui la payez.",
  copro: "Où : l'appel de fonds du syndic (souvent un par trimestre), ligne « charges courantes » ou « budget prévisionnel ». Notez à part les lignes « travaux » et « fonds de travaux ».",
  travaux_copro: "Où : l'appel de fonds du syndic, ligne « travaux ». Le procès-verbal d'assemblée dit lesquels. Réparation ou entretien : ici. Amélioration (isolation, ascenseur neuf) : « Gros achat ».",
  alur: "Où : l'appel de fonds du syndic, ligne « fonds de travaux » ou « loi ALUR ».",
  alur_utilise: "Où : le décompte annuel du syndic, ligne qui dit que le fonds de travaux a payé des travaux. Rien d'écrit : n'ajoutez pas cette ligne.",
  pno: "Où : l'avis d'échéance de votre assurance « propriétaire non occupant ». Pas celle du locataire.",
  entretien: "Où : la facture de l'artisan ou du magasin, montant TTC.",
  petit_equipement: "Où : la facture ou le ticket, montant TTC. Un objet à plus de 500 € va dans « Gros achat ».",
  honoraires: "Où : la facture de l'agence, ou son relevé de gestion, ligne « honoraires ».",
  compta: "Où : la facture du comptable ou du logiciel, montant TTC.",
  frais_pret: "Où : votre offre de prêt, ligne « frais de dossier » ou « garantie », ou la facture du courtier.",
  assurance_pret: "Où : l'échéancier de l'assureur, ou votre relevé de compte. Notez ce qui a été prélevé dans l'année, pour ce prêt seulement.",
  banque: "Où : votre relevé de compte, ou le récapitulatif annuel des frais que la banque envoie en janvier.",
  non_deductible: "Où : le courrier qui réclame l'amende ou la majoration.",
  autres_charges: "Où : la facture, montant TTC.",
  taxe_fonciere: "Où : l'avis de taxe foncière de septembre, dans votre espace particulier sur impots.gouv.fr. Prenez le total de l'impôt de l'année, pas le reste à payer si vous êtes mensualisé. Plusieurs logements sur l'avis : seulement les lignes du logement loué.",
  cfe: "Où : l'avis de CFE de novembre, seulement dans votre espace professionnel sur impots.gouv.fr. Il n'arrive pas par courrier. Pas d'avis ? C'est normal l'année de la création, ou avec moins de 5 000 € de recettes : n'ajoutez pas de ligne.",
  autres_impots: "Où : l'avis d'impôt reçu.",
  achat_amortissable: "Où : la facture, montant TTC.",
  depot_garantie: "Où : le montant est sur le bail, la date sur votre relevé de compte. Une partie gardée pour des réparations : notez ici la caution entière, puis ajoutez une « Autre recette » du montant gardé."
});

// site/js/adresse.js
var net = (x) => String(x || "").replace(/\s+/g, " ").trim();
function decouperAdresse(ligne2) {
  const t = net(ligne2);
  const m = /^(.*?)[\s,]*(?<!\d)(\d{5})(?!\d)[\s,]*([^\d]*(?:\d{1,2}(?:er|e|ème)?)?[^\d]*)$/.exec(t);
  if (!m) return { rue: t, cp: "", ville: "" };
  return { rue: m[1].replace(/[\s,]+$/, ""), cp: m[2], ville: m[3].trim() };
}
function assemblerAdresse({ rue, cp, ville }) {
  const bas = [net(cp), net(ville)].filter(Boolean).join(" ");
  return [net(rue).replace(/[\s,]+$/, ""), bas].filter(Boolean).join(", ");
}
var codePostalValide = (cp) => !net(cp) || /^\d{5}$/.test(net(cp).replace(/\s/g, ""));

// site/js/figure-formulaires.js
var F = 'font-family="Outfit, sans-serif"';
var page = (fond, corps2, titre) => `<svg viewBox="0 0 220 250" role="img" aria-label="${titre}"><rect x="1" y="1" width="218" height="248" fill="${fond}" stroke="#9CC3C1"/>${corps2}</svg>`;
var texte = (x, y, t, { taille: taille3 = 11, gras = false, ancre = "start", coul = "#0A282C" } = {}) => `<text x="${x}" y="${y}" ${F} font-size="${taille3}" ${gras ? 'font-weight="700"' : ""} text-anchor="${ancre}" fill="${coul}">${t}</text>`;
var rond = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="#F5D45E" stroke-width="4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="#0F5C62" stroke-width="1.2"/>`;
var ligne = (y, nom, c, { fort = false } = {}) => `<path d="M12 ${y}H208" stroke="#C9D8D8"/>${texte(16, y - 7, nom, { taille: 10.5, gras: fort })}<path d="M142 ${y - 22}V${y}M166 ${y - 22}V${y}" stroke="#C9D8D8"/>${texte(154, y - 7, c, { taille: 11, gras: fort, ancre: "middle" })}`;
var F2033 = page("#fff", `${texte(110, 54, "BILAN SIMPLIFIÉ", { taille: 11, gras: true, ancre: "middle" })}
  ${texte(172, 32, "N° 2033-A-SD", { gras: true, ancre: "middle" })}${rond(127, 18, 88, 22)}
  <path d="M12 62H208V218H12Z" fill="none" stroke="#C9D8D8"/>
  ${ligne(84, "Immobilisations", "028")}${ligne(106, "Disponibilités", "084")}${ligne(128, "Total I", "142")}
  ${ligne(150, "Emprunts et dettes", "156", { fort: true })}${texte(204, 143, "12 345", { taille: 11, ancre: "end" })}${rond(139, 131, 30, 18)}
  ${ligne(172, "Fournisseurs", "166")}${ligne(194, "Autres dettes", "175")}`, "Page 2033-A : numéro du formulaire en haut à droite, numéro de case juste à gauche du montant");
var F2031 = page("#fff", `${texte(100, 58, "IMPÔT SUR LE REVENU", { taille: 11, gras: true, ancre: "middle" })}
  ${texte(178, 32, "N° 2031-SD", { gras: true, ancre: "middle" })}${rond(140, 18, 75, 22)}
  <path d="M12 74H208V94H12ZM12 104H208V218H12Z" fill="none" stroke="#C9D8D8"/>
  ${texte(16, 88, "Option comptabilité super-simplifiée", { taille: 9.5 })}<rect x="190" y="78" width="12" height="12" fill="none" stroke="#0A282C"/>
  ${[126, 148, 170, 192].map((y) => `<path d="M12 ${y}H208" stroke="#C9D8D8"/>`).join("")}
  ${texte(16, 207, "7. a – Bénéfice", { taille: 10.5 })}${texte(116, 207, "b – Déficit", { taille: 10.5 })}`, "Page 2031 : numéro du formulaire en haut à droite");
var F2042 = page("#E9EDF8", `${texte(44, 28, "2042 C PRO", { gras: true, ancre: "middle", coul: "#1B4F9C" })}${rond(8, 14, 72, 22)}
  ${texte(90, 28, "DÉCLARATION", { taille: 10.5, gras: true, coul: "#1B4F9C" })}${texte(90, 42, "COMPLÉMENTAIRE", { taille: 10.5, gras: true, coul: "#1B4F9C" })}
  ${texte(12, 86, "Locations meublées", { taille: 10.5, gras: true, coul: "#1B4F9C" })}${texte(12, 99, "non professionnelles", { taille: 10.5, gras: true, coul: "#1B4F9C" })}
  ${[["Bénéfice", "5NA", 124], ["Déficit", "5NY", 150], ["Déficits d'avant", "5GJ", 176]].map(([n, c, y]) => `${texte(12, y, n, { taille: 10.5, coul: "#1B4F9C" })}${texte(134, y, c, { taille: 11, gras: true, ancre: "middle", coul: "#1B4F9C" })}<rect x="152" y="${y - 12}" width="54" height="17" fill="#fff" stroke="#1B4F9C"/>`).join("")}${rond(119, 164, 30, 18)}`, "Page 2042 C PRO : numéro du formulaire en haut à gauche, numéro de case juste à gauche du montant");
var figureFormulaires = () => `<div class="figure-formulaires">
  <figure>${F2033}<figcaption><strong>Le bilan, 2033-A.</strong> Numéro du formulaire : en haut à droite. Numéro de la case : le petit nombre à gauche du montant.</figcaption></figure>
  <figure>${F2031}<figcaption><strong>La 2031.</strong> Numéro : en haut à droite. C'est la première page de la liasse.</figcaption></figure>
  <figure>${F2042}<figcaption><strong>La 2042-C-PRO.</strong> Numéro : en haut à gauche. Page bleue, dans votre déclaration de revenus.</figcaption></figure></div>
  <p class="note">Les pages 2033-B, 2033-C et les suivantes portent leur numéro au même endroit que la 2033-A. Dessins simplifiés : votre document a plus de lignes.</p>`;
var rappelFormulaires = () => `<details class="aide-annexe"><summary>Où lire le numéro du formulaire et de la case ?</summary>${figureFormulaires()}</details>`;
var exempleBilan = () => `<details class="aide-annexe"><summary>Voir une page 2033-A en exemple</summary>
  <p class="note">Jaune vif : les quatre cases à recopier en premier. Jaune pâle : les autres, souvent vides. Le numéro de la page est entouré, en haut à droite. Sur téléphone, faites glisser l'image.</p>
  <div class="exemple-formulaire" tabindex="0" role="region" aria-label="Exemple de page 2033-A"><img src="../img/aide/exemple-2033-a.webp" width="1000" height="1422" loading="lazy" alt="Page 2033-A avec des chiffres inventés : case 028, 200 000 ; case 030, 10 000 ; case 084, 700 ; case 142, 90 000 ; case 156, 100 700."></div></details>`;
var aideSuperSimplifiee = (N) => `<div class="explication">
  <p><strong>Ce que c'est :</strong> une façon plus simple de tenir ses comptes. Dans l'année, on note seulement l'argent reçu et l'argent payé. Une dépense qui revient régulièrement (assurance, internet, charges) compte en entier l'année où vous la payez.</p>
  <p><strong>Où trouver la réponse :</strong> votre liasse de l'an dernier, formulaire <strong>2031</strong>, page 1, tout en haut à droite, ligne « Option pour la comptabilité super-simplifiée ». Case cochée : répondez Oui. Case vide : répondez Non.</p>
  <figure class="figure-case"><img src="../img/aide/case-super-simplifiee.webp" width="900" height="405" loading="lazy" alt="Haut du formulaire 2031 : la case « Option pour la comptabilité super-simplifiée » est sur la deuxième ligne, sous « Régime simplifié d'imposition ».">
    <figcaption>Ne confondez pas avec « Régime simplifié d'imposition », la case juste au-dessus : ce n'est pas la même.</figcaption></figure>
  <details class="aide-annexe"><summary>Oui ou Non, qu'est-ce que ça change ?</summary>
    <p class="note"><strong>Exemple :</strong> le 1er octobre ${N}, vous payez 240 € d'assurance pour un an.</p>
    <ul class="note"><li><strong>Oui :</strong> 240 € de dépense en ${N}. Rien à découper.</li>
      <li><strong>Non :</strong> 60 € en ${N} (3 mois) et 180 € en ${N + 1} (9 mois). Ces 180 € se notent à l'étape 2, ligne « Charges constatées d'avance », colonne « Au 31/12/${N} ».</li></ul>
    <p class="note"><strong>Ce qui ne change pas, dans les deux cas :</strong> un loyer de décembre payé en janvier, ou une réparation pas encore payée au 31 décembre, se notent toujours à l'étape 2, colonne « Au 31/12/${N} ». Les gros achats s'amortissent toujours.</p></details>
  <details class="aide-annexe"><summary>Je n'ai pas de 2031, ou je ne trouve pas la case</summary>
    <p class="note"><strong>Première année au réel :</strong> vous n'avez pas encore de 2031. C'est vous qui choisissez, d'après l'exemple ci-dessus. L'appli vous dira de cocher la case, ou non, au moment de recopier la liasse.</p>
    <p class="note"><strong>Vous aviez un comptable ou un logiciel :</strong> demandez-lui le formulaire 2031 déposé l'an dernier. Ou cherchez-le vous-même sur impots.gouv.fr, espace professionnel : « Compte fiscal », « Consulter », « Accès par impôt ».</p>
    <p class="note"><strong>Pas de réponse aujourd'hui ?</strong> Choisissez « Je ne sais pas encore » et continuez : l'appli vous le rappellera à l'étape 6.</p></details>
  <p class="note">Ce choix se fait chaque année. Le plus simple : garder la même réponse que l'an dernier.</p></div>`;

// site/js/categories.js
var CATEGORIES = [
  { id: "loyers", label: "Loyers (hors charges)", type: "produit", ligne: 218, plafond39C: false, reintegree: false, aide: "Loyer du mois, hors provision ou forfait de charges." },
  { id: "charges_refact", label: "Charges refacturées au locataire", type: "produit", ligne: 218, plafond39C: false, reintegree: false, aide: "Forfait ou provisions de charges payés par le locataire." },
  { id: "indemn_impayes", label: "Indemnités d'assurance loyers impayés", type: "produit", ligne: 218, plafond39C: false, reintegree: false, aide: "Indemnité versée par l'assurance à la place du loyer. Elle compte dans le seuil des 23 000 €." },
  { id: "autres_produits", label: "Autres produits", type: "produit", ligne: 230, plafond39C: false, reintegree: false, aide: "Indemnité de sinistre, remboursement divers." },
  { id: "energie", label: "Énergie et eau", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Électricité, gaz, eau payés par le propriétaire." },
  { id: "internet", label: "Internet et abonnements", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Box, abonnements liés au logement." },
  { id: "copro", label: "Charges de copropriété courantes", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Appels de fonds du syndic, hors travaux et hors fonds ALUR." },
  { id: "travaux_copro", label: "Travaux votés en copropriété", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Quote-part de travaux d'entretien votés en assemblée générale." },
  { id: "alur", label: "Fonds travaux ALUR", type: "charge", ligne: 242, plafond39C: false, reintegree: true, aide: "Cotisation au fonds de travaux : non déductible tant que le syndic ne l'a pas utilisée." },
  { id: "alur_utilise", label: "Utilisation du fonds travaux ALUR", type: "fiscal", ligne: null, plafond39C: false, reintegree: false, aide: "Montant du fonds utilisé par le syndic (décompte annuel) : déduit fiscalement, dans la limite des cotisations réintégrées." },
  { id: "pno", label: "Assurance propriétaire non occupant", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Assurance PNO du logement." },
  { id: "entretien", label: "Entretien et réparations", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Réparation, remise en état, remplacement à l'identique." },
  { id: "petit_equipement", label: "Petit équipement (500 € ou moins l'unité)", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Vaisselle, linge, petit électroménager, petit meuble." },
  { id: "honoraires", label: "Honoraires d'agence ou de gestion", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Mise en location, gestion, état des lieux." },
  { id: "compta", label: "Frais de comptabilité", type: "charge", ligne: 242, plafond39C: false, reintegree: false, aide: "Logiciel, comptable, frais de télétransmission." },
  { id: "frais_pret", label: "Frais du prêt (dossier, garantie, remboursement anticipé)", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Frais de dossier, garantie ou caution, courtier, pénalité de remboursement anticipé. Les intérêts se saisissent à l'étape 4." },
  { id: "assurance_pret", label: "Assurance du prêt, payée à part", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Assurance emprunteur prélevée par un assureur, absente du tableau de la banque. Déjà dans le tableau de l'étape 4 ? Ne la notez pas ici : elle compterait deux fois." },
  { id: "banque", label: "Frais bancaires", type: "charge", ligne: 242, plafond39C: false, reintegree: false, aide: "Frais du compte utilisé pour la location. Les frais du prêt ont leur propre catégorie." },
  { id: "non_deductible", label: "Charge non déductible (amende, pénalité)", type: "charge", ligne: 242, plafond39C: false, reintegree: true, aide: "Majoration de retard, amende : comptée puis réintégrée au résultat fiscal." },
  { id: "autres_charges", label: "Autres charges externes", type: "charge", ligne: 242, plafond39C: true, reintegree: false, aide: "Tout le reste : préciser dans la remarque." },
  { id: "taxe_fonciere", label: "Taxe foncière (TEOM comprise)", type: "charge", ligne: 244, plafond39C: true, reintegree: false, aide: "Montant total de l'avis de taxe foncière." },
  { id: "cfe", label: "CFE", type: "charge", ligne: 244, plafond39C: false, reintegree: false, aide: "Cotisation foncière des entreprises (avis dans l'espace professionnel)." },
  { id: "autres_impots", label: "Autres impôts et taxes", type: "charge", ligne: 244, plafond39C: true, reintegree: false, aide: "Autre taxe liée au logement." },
  { id: "achat_amortissable", label: "Achat amortissable (meuble de plus de 500 €, travaux)", type: "immobilisation", ligne: null, plafond39C: false, reintegree: false, aide: "Ne passe pas en charge : à déclarer aussi à l'étape « Biens amortis »." },
  { id: "depot_garantie", label: "Caution du locataire (reçue ou rendue)", type: "hors_resultat", ligne: null, plafond39C: false, reintegree: false, aide: "Le dépôt de garantie. Ni recette ni dépense : aucun effet sur l'impôt. L'appli met le bilan à jour toute seule." }
];
var CAT = Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))));
var POSTE_2033B = Object.freeze({ 218: "productionServices", 230: "autresProduits", 242: "chargesExternes", 244: "impots" });
var POSTES = [
  { id: "terrains", label: "Terrain", aide: "Ne s'amortit pas." },
  { id: "constructions", label: "Logement et travaux", aide: "Gros œuvre, aménagements, installations : 10 à 75 ans selon le composant." },
  { id: "autres", label: "Meubles et équipements", aide: "Mobilier, électroménager : 5 à 10 ans." }
];

// site/js/ui.js
var $ = (s3) => document.querySelector(s3);
var esc = (s3) => String(s3 ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var euros = (n, dec = 0) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(Number(n) || 0) + " €";
var nombrePourSaisie = (n) => n === null || n === void 0 || n === "" ? "" : String(typeof n === "number" && Number.isFinite(n) ? Math.round(n * 100) / 100 : n).replace(".", ",");
var dateFr = (iso3) => iso3 && /^\d{4}-\d{2}-\d{2}$/.test(iso3) ? iso3.split("-").reverse().join("/") : "";
function lireNombre(s3) {
  const brut = String(s3 ?? "");
  let t = brut.replace(/[\s  €]/g, "").replace(/^−/, "-");
  if (t === "") return null;
  if (!/^-?[\d.,]+$/.test(t) || !/\d/.test(t)) return brut.trim();
  const iP = t.lastIndexOf("."), iV = t.lastIndexOf(",");
  if (iP >= 0 && iV >= 0) {
    const dec = Math.max(iP, iV), mil = dec === iP ? "," : ".";
    t = t.slice(0, dec).split(mil).join("") + "." + t.slice(dec + 1);
    if ((t.match(/\./g) || []).length !== 1) return brut.trim();
  } else if (iV >= 0) {
    if ((t.match(/,/g) || []).length !== 1) return brut.trim();
    t = t.replace(",", ".");
  } else if (iP >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.split(".").join("");
  } else if ((t.match(/\./g) || []).length > 1) return brut.trim();
  const n = Number(t);
  return Number.isFinite(n) && Math.abs(n) < 1e12 ? n : brut.trim();
}
var pointDeMilliers = (s3) => /^-?\d{1,3}(\.\d{3})+$/.test(String(s3 ?? "").replace(/[\s  €]/g, ""));
function toast(msg, { action = null, duree = 2600 } = {}) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.toggle("avec-action", !!action);
  t.classList.toggle("en-haut", [...document.querySelectorAll("dialog[open] :is(.reprise-pied, .rel-pied)")].some((p3) => p3.offsetHeight));
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast-action";
    b.textContent = action.libelle;
    b.addEventListener("click", () => {
      clearTimeout(toast.h);
      t.classList.remove("visible", "avec-action");
      t.textContent = "";
      action.fn();
    });
    t.append(" ", b);
  }
  t.removeAttribute("popover");
  if (t.showPopover && document.querySelector("dialog:modal")) {
    t.setAttribute("popover", "manual");
    t.showPopover();
  }
  t.classList.add("visible");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => {
    t.removeAttribute("popover");
    t.classList.remove("visible", "avec-action");
    if (action) t.textContent = msg;
  }, action ? Math.max(duree, 1e4) : duree);
}
var champ = (chemin, label, valeur2, { type = "text", aide = "", nombre = false, attrs = "", ou = "" } = {}) => {
  const id = "c-" + chemin.replace(/[^a-z0-9]/gi, "-");
  const v = nombre ? nombrePourSaisie(valeur2) : valeur2 ?? "";
  return `<div class="champ"><label for="${id}">${esc(label)}</label>
    <input id="${id}" type="${type}" ${nombre ? 'inputmode="decimal" class="nombre"' : ""} data-bind="${esc(chemin)}" ${nombre ? "data-nombre" : ""} value="${esc(v)}" ${type === "date" && !/max=/.test(attrs) ? 'max="2099-12-31" ' : ""}${attrs}>
    ${ou ? `<small class="note case-liasse">${ou}</small>` : ""}${aide ? `<span class="aide">${aide}</span>` : ""}</div>`;
};
var nBulleTexte = 0;
var bulleAide = (titre, texte3) => {
  const id = "aide-" + ++nBulleTexte;
  return { id, html: `<button type="button" class="bulle-btn" tabindex="-1" aria-label="Aide : ${esc(titre)}" aria-describedby="${id}" aria-expanded="false">?</button><div class="bulle" id="${id}" role="tooltip">${esc(texte3)}</div>` };
};
var nAideTitre = 0;
var titreAvecAide = (titre, aide) => {
  if (!aide) return `<h1>${esc(titre)}</h1>`;
  const id = "aide-titre-" + ++nAideTitre;
  return `<h1>${esc(titre)}<button type="button" class="titre-q" aria-label="Aide : ${esc(titre)}" aria-describedby="${id}" aria-expanded="false">?<span class="titre-bulle" id="${id}" role="tooltip">${aide}</span></button></h1>`;
};
var entete = (surTitre, titre, chapo) => `<div>${surTitre ? `<p class="sur-titre">${esc(surTitre)}</p>` : ""}${titreAvecAide(titre, chapo)}</div>`;

// site/js/recurrences.js
var PAS_MOIS = { mensuelle: 1, trimestrielle: 3, semestrielle: 6, annuelle: 12 };
var MAX_DATES_CHOISIES = 366;
var ESSAI_MIN = "2000-01-01";
var ESSAI_MAX = "2000-12-31";
var JUSTIFS = [
  ["echeance", "Un par échéance"],
  ["periode", "Un pour la période"],
  ["aucun", "Aucun"]
];
var SANS_JUSTIF = "Sans justificatif (récurrence)";
var CATEGORIES_EXCLUES = ["achat_amortissable", "depot_garantie"];
var NOMS_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
var joursMois = (a, m) => new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
var cleDe = (a, m, j) => `${a}-${String(m + 1).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
var parties = (cle3) => {
  const p3 = cle3.split("-");
  return [Number(p3[0]), Number(p3[1]) - 1, Number(p3[2])];
};
var cleValide = (s3) => !!lireDate(s3);
var affiche = (cle3) => cleValide(cle3) ? cle3.split("-").reverse().join("/") : String(cle3 ?? "");
function lendemain(cle3) {
  const p3 = parties(cle3);
  if (p3[2] < joursMois(p3[0], p3[1])) return cleDe(p3[0], p3[1], p3[2] + 1);
  return p3[1] < 11 ? cleDe(p3[0], p3[1] + 1, 1) : cleDe(p3[0] + 1, 0, 1);
}
function estActive(rec) {
  if (!rec) return false;
  if (typeof rec.active === "boolean") return rec.active;
  return String(rec.active || "Oui").trim().toLowerCase() !== "non";
}
function estVide(rec) {
  return !rec || ["libelle", "categorie", "debut", "montant", "dates", "remarque"].every((k2) => rec[k2] === null || rec[k2] === void 0 || String(rec[k2]).trim() === "");
}
function echeancesDetail(rec, mini, maxi) {
  const res = [], erreurs = [];
  const debut = rec.debut, fin = rec.fin || "9999-12-31";
  const bas = debut > mini ? debut : mini;
  const haut = fin < maxi ? fin : maxi;
  if (bas > haut) return { cles: res, erreurs };
  if (rec.frequence === "dates") {
    const aBas = parties(bas)[0], aHaut = parties(haut)[0];
    const vues = /* @__PURE__ */ new Set();
    const morceaux2 = String(rec.dates || "").split(/[,;]/);
    if (morceaux2.length > MAX_DATES_CHOISIES) erreurs.push(`trop de dates (${MAX_DATES_CHOISIES} au plus)`);
    morceaux2.slice(0, MAX_DATES_CHOISIES).forEach((brut) => {
      const t = brut.trim();
      if (!t) return;
      const m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
      if (!m) {
        erreurs.push(`date illisible « ${t} »`);
        return;
      }
      const j = Number(m[1]), mo = Number(m[2]) - 1;
      const annees = [];
      if (m[3]) annees.push(Number(m[3]));
      else for (let a = aBas; a <= aHaut; a++) annees.push(a);
      annees.forEach((a) => {
        if (!m[3] && mo === 1 && j === 29 && joursMois(a, 1) === 28) return;
        if (mo < 0 || mo > 11 || j < 1 || j > joursMois(a, mo)) {
          erreurs.push(`date impossible « ${t} »`);
          return;
        }
        const c = cleDe(a, mo, j);
        if (c >= bas && c <= haut && !vues.has(c)) {
          vues.add(c);
          res.push(c);
        }
      });
    });
    res.sort();
    return { cles: res, erreurs };
  }
  const pas = PAS_MOIS[rec.frequence];
  if (!pas) {
    erreurs.push(`fréquence inconnue « ${rec.frequence} »`);
    return { cles: res, erreurs };
  }
  const ancre = parties(debut);
  for (let k2 = 0; k2 < 1200; k2++) {
    const idx = ancre[1] + k2 * pas;
    const a2 = ancre[0] + Math.floor(idx / 12), m2 = idx % 12;
    const c23 = cleDe(a2, m2, Math.min(ancre[2], joursMois(a2, m2)));
    if (c23 > haut) break;
    if (c23 >= bas) res.push(c23);
  }
  return { cles: res, erreurs };
}
function libelleEcheance(rec, cle3) {
  const p3 = parties(cle3);
  if (rec.frequence === "annuelle") return `${rec.libelle} — ${p3[0]}`;
  return `${rec.libelle} — ${NOMS_MOIS[p3[1]]} ${p3[0]}`;
}
function probleme(rec) {
  if (estVide(rec)) return "";
  if (!rec.libelle || !rec.categorie || !rec.frequence || !cleValide(rec.debut)) return "ligne incomplète";
  if (!CAT[rec.categorie]) return "catégorie inconnue";
  if (rec.frequence !== "dates" && !PAS_MOIS[rec.frequence]) return "fréquence inconnue";
  if (!rec.variable && !(typeof rec.montant === "number" && rec.montant > 0)) return "montant fixe manquant";
  if (rec.frequence === "dates") {
    if (!String(rec.dates || "").trim()) return "dates choisies manquantes";
    const essai = echeancesDetail({ frequence: rec.frequence, debut: ESSAI_MIN, dates: rec.dates }, ESSAI_MIN, ESSAI_MAX);
    if (essai.erreurs.length) return "dates choisies : " + essai.erreurs[0];
  }
  if (rec.fin && rec.fin < rec.debut) return "fin avant la première échéance";
  return "";
}
function controler(dossier) {
  for (const r of dossier.recurrences || []) delete r.probleme;
  return dossier;
}
var numero = (s3) => {
  const m = /^R(\d+)$/.exec(String(s3 ?? "").trim());
  return m ? +m[1] : 0;
};
function dernierNumero(dossier) {
  let n = 0;
  for (const r of dossier.recurrences || []) n = Math.max(n, numero(r.id));
  for (const l of dossier.journal || []) n = Math.max(n, numero(String(l.ref || "").split("|")[0]));
  return n;
}
function numeroter(dossier) {
  const recs = dossier.recurrences || [];
  let max = dernierNumero(dossier);
  const libellesParId = {};
  for (const l of dossier.journal || []) {
    if (!l.ref) continue;
    const id = String(l.ref).split("|")[0];
    const base2 = String(l.libelle || "").split(" — ")[0];
    (libellesParId[id] = libellesParId[id] || {})[base2] = true;
  }
  const gardien = {};
  recs.forEach((r, i) => {
    if (estVide(r) || !numero(r.id)) return;
    const g = gardien[r.id];
    const connu = !!(libellesParId[r.id] && libellesParId[r.id][r.libelle]);
    if (g === void 0 || connu && !(libellesParId[r.id] && libellesParId[r.id][recs[g].libelle])) gardien[r.id] = i;
  });
  const neufs = [];
  recs.forEach((r, i) => {
    if (estVide(r)) return;
    if (!numero(r.id) || gardien[r.id] !== i) {
      const avait = !!numero(r.id);
      r.id = "R" + ++max;
      if (avait) r.jusqua = "";
      neufs.push(r);
    }
  });
  return neufs;
}
var compteur = 0;
var nouvelId = () => "g" + Date.now().toString(36) + (compteur++).toString(36) + Math.random().toString(36).slice(2, 6);
function periodeEcheance(r, cle3) {
  const a = cle3.slice(0, 4), m = Number(cle3.slice(5, 7));
  switch (r.frequence) {
    case "mensuelle":
      return `${a}-${cle3.slice(5, 7)}`;
    case "trimestrielle":
      return `${a}-T${Math.ceil(m / 3)}`;
    case "semestrielle":
      return `${a}-S${m <= 6 ? 1 : 2}`;
    case "annuelle":
      return a;
    default:
      return cle3;
  }
}
var memeLigne = (logements, l) => !!logements && (!l || logements.has("") || logements.has(l));
function borner(dossier, jusqua) {
  const deb = `${dossier.annee}-01-01`, fin = `${dossier.annee}-12-31`;
  if (!cleValide(jusqua)) return fin;
  return jusqua < deb ? deb : jusqua > fin ? fin : jusqua;
}
function generer(dossier, jusqua, { ecrire = false, uid: uid2 = nouvelId, seule = "", depuisDebut = false } = {}) {
  const annee = dossier.annee;
  const mini = cleDe(annee, 0, 1), maxi = cleDe(annee, 11, 31);
  const borne2 = cleValide(jusqua) && jusqua < maxi ? jusqua : maxi;
  const recsOrig = dossier.recurrences || [];
  const recs = ecrire ? recsOrig : recsOrig.map((r) => ({ ...r }));
  numeroter(ecrire ? dossier : { ...dossier, recurrences: recs });
  const journal = dossier.journal || [];
  const deja = {}, connues = {}, refs = [];
  for (const l of journal) {
    if (l.ref) {
      deja[l.ref] = true;
      refs.push(l.ref);
    }
    if (l.date) (connues[`${l.date}|${l.categorie}|${l.libelle}`] ||= /* @__PURE__ */ new Set()).add(l.logement || "");
  }
  const periodesFaites = (r) => new Set(refs.filter((x) => x.startsWith(`${r.id}|`)).map((x) => periodeEcheance(r, x.slice(r.id.length + 1))));
  const nouvelles = [], resume3 = [], ignorees = [], avancees = [];
  recs.forEach((r, index) => {
    if (estVide(r) || seule && r.id !== seule) return;
    const pb = probleme(r);
    const deja0 = depuisDebut ? "" : r.jusqua || "";
    const avance = !pb && (!deja0 || deja0 < borne2) && r.debut <= borne2;
    if (!estActive(r)) {
      if (avance) avancees.push(index);
      return;
    }
    if (pb) {
      ignorees.push(`${r.libelle || "Ligne " + (index + 1)} : ${pb}`);
      return;
    }
    const debutR = deja0 && deja0 >= mini ? lendemain(deja0) : mini;
    if (avance) avancees.push(index);
    const e = echeancesDetail(r, debutR, borne2);
    e.erreurs.forEach((m) => ignorees.push(`${r.libelle} : ${m}`));
    if (r.debut > borne2) ignorees.push(`${r.libelle} : première échéance le ${affiche(r.debut)}, après la date choisie`);
    let n = 0, n0 = 0;
    const dates = [];
    const faites = r.id ? periodesFaites(r) : /* @__PURE__ */ new Set();
    for (const cle3 of e.cles) {
      const ref = `${r.id || "R?"}|${cle3}`;
      const lib2 = libelleEcheance(r, cle3);
      const k2 = `${cle3}|${r.categorie}|${lib2}`;
      if (deja[ref] || memeLigne(connues[k2], r.logement) || faites.has(periodeEcheance(r, cle3))) {
        n0++;
        continue;
      }
      faites.add(periodeEcheance(r, cle3));
      const justificatif = r.justif === "aucun" ? SANS_JUSTIF : r.justif === "periode" ? String(r.lien || "") : "";
      nouvelles.push({ id: uid2(), date: cle3, libelle: lib2, categorie: r.categorie, montant: r.variable ? null : r.montant, justificatif, remarque: "", ...r.logement ? { logement: r.logement } : {}, ref });
      (connues[k2] ||= /* @__PURE__ */ new Set()).add(r.logement || "");
      dates.push(cle3);
      n++;
    }
    resume3.push({ id: r.id, libelle: r.libelle, nouvelles: n, deja: n0, dates });
  });
  if (ecrire) {
    for (const i of avancees) recs[i].jusqua = borne2;
    dossier.journal = journal;
    journal.push(...nouvelles);
    controler(dossier);
  }
  return { jusqua: borne2, total: nouvelles.length, resume: resume3, ignorees, nouvelles };
}
var textesGeneration = {
  apercu: (g) => `${pl(g.total, "ligne", "lignes")} à créer jusqu'au ${affiche(g.jusqua)}.`,
  ligne: (x) => `${x.libelle} : ${x.nouvelles} à créer, ${pl(x.deja, "déjà présente", "déjà présentes")}`,
  ignoree: (raison) => `Ignorée — ${raison}`,
  fait: (g) => `${pl(g.total, "ligne créée", "lignes créées")} dans le journal. Les montants variables sont à compléter.`
};
var DEBUT_INTERDIT = /^[=+\-@]/;
var TYPES_BAIL = ["Meublé 1 an", "Étudiant 9 mois", "Bail mobilité"];
var MODES_CHARGES = ["Forfait", "Provision"];
var TYPES_REGLAGES = {
  "bien.nom": "texte",
  "bien.prenom": "texte",
  "bien.domicile": "texte",
  "gestion.mailGestion": "mail",
  "bien.adresse": "texte",
  "bien.siret": "siret",
  "bien.sie": "texte",
  "gestion.locNom": "texte",
  "gestion.locMail": "mail",
  "gestion.bailDebut": "date",
  "gestion.bailType": "choix:" + TYPES_BAIL.join("|"),
  "gestion.loyerHC": "montant",
  "gestion.charges": "montant",
  "gestion.chargesMode": "choix:" + MODES_CHARGES.join("|"),
  "gestion.jourPaiement": "jour",
  "gestion.depot": "montant",
  "gestion.irl": "texte"
};
function verifierReglage(type, v) {
  const s3 = String(v === null || v === void 0 ? "" : v).trim();
  if (s3 === "") return { ok: true, valeur: "" };
  if (type === "montant") {
    const n = lireNombre(s3);
    if (typeof n !== "number") return { ok: false, msg: "montant illisible (exemple : 650 ou 650,50)" };
    if (n < 0) return { ok: false, msg: "un montant ne peut pas être négatif ici" };
    return n <= 1e7 ? { ok: true, valeur: Math.round(n * 100) / 100 } : { ok: false, msg: "montant trop grand" };
  }
  if (DEBUT_INTERDIT.test(s3)) return { ok: false, msg: "ne doit pas commencer par =, +, - ou @" };
  if (type === "mail") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s3) ? { ok: true, valeur: s3 } : { ok: false, msg: "adresse mail invalide" };
  if (type === "siret") return /^\d{14}$/.test(s3.replace(/\s/g, "")) ? { ok: true, valeur: s3.replace(/\s/g, "") } : { ok: false, msg: "le SIRET doit avoir 14 chiffres" };
  if (type === "date") return cleValide(s3) ? { ok: true, valeur: s3 } : { ok: false, msg: "date invalide" };
  if (type === "jour") {
    const j = Number(s3);
    return j >= 1 && j <= 31 && j === Math.floor(j) ? { ok: true, valeur: j } : { ok: false, msg: "jour entre 1 et 31" };
  }
  if (type.startsWith("choix:")) {
    return type.slice(6).split("|").includes(s3) ? { ok: true, valeur: s3 } : { ok: false, msg: "choix invalide" };
  }
  return { ok: true, valeur: s3 };
}
function recurrenceVide() {
  return { id: "", active: true, libelle: "", categorie: "", frequence: "mensuelle", debut: "", fin: "", variable: false, montant: null, justif: "echeance", dates: "", lien: "", remarque: "", jusqua: "" };
}
function lireRecurrence(d) {
  for (const [k2, nom] of [["libelle", "Libellé"], ["remarque", "Remarque"], ["dates", "Dates choisies"]]) {
    if (DEBUT_INTERDIT.test(String(d[k2] ?? "").trim())) return { ok: false, erreur: `${nom} : ne doit pas commencer par =, +, - ou @.` };
  }
  const variable = d.variable === true || d.variable === "variable" || d.variable === "Variable";
  let montant5 = null;
  if (!variable) {
    const m = verifierReglage("montant", d.montant);
    if (!m.ok) return { ok: false, erreur: `Montant : ${m.msg}.` };
    montant5 = m.valeur === "" ? null : m.valeur;
  }
  const fin = String(d.fin ?? "").trim();
  if (fin && !cleValide(fin)) return { ok: false, erreur: "Date de fin invalide." };
  const rec = {
    ...recurrenceVide(),
    libelle: String(d.libelle ?? "").trim(),
    categorie: d.categorie || "",
    frequence: d.frequence || "",
    debut: String(d.debut ?? "").trim(),
    fin,
    variable,
    montant: montant5,
    justif: JUSTIFS.some(([v]) => v === d.justif) ? d.justif : "echeance",
    lien: String(d.lien ?? "").trim(),
    dates: String(d.dates ?? "").trim(),
    remarque: String(d.remarque ?? "").trim(),
    ...d.logement ? { logement: String(d.logement) } : {}
  };
  if (rec.frequence === "dates" && rec.dates) {
    const essai = echeancesDetail({ frequence: "dates", debut: ESSAI_MIN, dates: rec.dates }, ESSAI_MIN, ESSAI_MAX);
    if (essai.erreurs.length) return { ok: false, erreur: `Dates choisies : ${[...new Set(essai.erreurs)].join(", ")}.` };
  }
  const pb = probleme(rec) || (estVide(rec) ? "ligne incomplète" : "");
  return pb ? { ok: false, erreur: `Récurrence non enregistrée : ${pb}.` } : { ok: true, rec };
}
function ajouterRecurrence(dossier, d) {
  const lu = lireRecurrence(d);
  if (!lu.ok) return lu;
  const { rec } = lu;
  dossier.recurrences = dossier.recurrences || [];
  rec.id = "R" + (dernierNumero(dossier) + 1);
  rec.active = true;
  rec.jusqua = "";
  dossier.recurrences.push(rec);
  return { ok: true, rec };
}
function modifierRecurrence(dossier, id, d) {
  const r = (dossier.recurrences || []).find((x) => x.id === id);
  if (!r) return { ok: false, erreur: "Récurrence introuvable." };
  const lu = lireRecurrence(d);
  if (!lu.ok) return lu;
  if (!lu.rec.logement) delete r.logement;
  Object.assign(r, lu.rec, { id: r.id, jusqua: r.jusqua || "", active: d.active !== false });
  return { ok: true, rec: r };
}
function recurrencesDuBail(dossier) {
  const G = dossier.gestion || {};
  const jour = Number(G.jourPaiement) || 1;
  let debut = cleDe(dossier.annee, 0, Math.min(jour, 31));
  if (cleValide(G.bailDebut) && G.bailDebut > debut) {
    const p3 = parties(G.bailDebut);
    let m = p3[2] > jour ? p3[1] + 1 : p3[1];
    const a = p3[0] + Math.floor(m / 12);
    m %= 12;
    debut = cleDe(a, m, Math.min(jour, joursMois(a, m)));
  }
  const existantes = (dossier.recurrences || []).filter((r) => !estVide(r) && estActive(r)).map((r) => r.categorie);
  const crees = [], faites = [], refus3 = [];
  for (const [libelle, categorie, montant5] of [["Loyer", "loyers", G.loyerHC], ["Charges", "charges_refact", G.charges]]) {
    if (!(Number(montant5) > 0)) continue;
    if (existantes.includes(categorie)) continue;
    const r = ajouterRecurrence(dossier, { libelle, categorie, frequence: "mensuelle", debut, fin: "", variable: false, montant: Number(montant5), justif: "aucun", dates: "", remarque: "Créée depuis le bail" });
    if (r.ok) {
      crees.push(r.rec);
      faites.push(libelle);
    } else refus3.push(r.erreur);
  }
  let raison = refus3.join(" ");
  if (!faites.length && !raison) {
    raison = Number(G.loyerHC) > 0 || Number(G.charges) > 0 ? "elles existent déjà (récurrences actives de même catégorie)" : "indiquez le loyer hors charges";
  }
  return { ok: faites.length > 0, crees, faites, raison };
}

// site/js/pieces.js
var SANS_JUSTIF2 = "Sans justificatif (récurrence)";
var etatPiece = (l) => l?.justificatif && l.justificatif !== SANS_JUSTIF2 ? "joint" : l?.enMain === true || l?.justificatif ? "garde" : "manque";
var MAX_PIECES = 20;
var fichiersDe = (l) => l?.justificatif && l.justificatif !== SANS_JUSTIF2 ? [l.justificatif, ...Array.isArray(l.autresPieces) ? l.autresPieces : []] : [];
function poserFichiers(l, L) {
  l.justificatif = L[0] || "";
  if (L.length > 1) l.autresPieces = L.slice(1);
  else delete l.autresPieces;
}
function ajouterPiece(l, chemin) {
  const L = fichiersDe(l);
  if (!chemin || L.includes(chemin) || L.length >= MAX_PIECES) return false;
  poserFichiers(l, [...L, chemin]);
  return true;
}
function retirerPiece(l, chemin) {
  const L = fichiersDe(l);
  if (!L.includes(chemin)) return false;
  poserFichiers(l, L.filter((x) => x !== chemin));
  return true;
}
var pieceManquante = (l) => etatPiece(l) === "manque";
var LIBELLE_PIECE = { joint: "justificatif joint", garde: "justificatif gardé chez vous", manque: "justificatif manquant" };
var DESSIN = {
  joint: '<path d="M20 11.5 12.3 19a5 5 0 0 1-7-7L13 4.3a3.3 3.3 0 0 1 4.7 4.7l-7.6 7.5a1.6 1.6 0 0 1-2.3-2.3l7-6.9"/>',
  garde: '<path d="M5 12.5 10 17.5 19 7"/>',
  manque: '<path d="M12 5v9M12 18.5v.1"/>'
};
var logoPiece = (l) => {
  const e = etatPiece(l);
  return `<span class="piece piece-${e}" title="${LIBELLE_PIECE[e]}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${e === "manque" ? 3 : 2.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DESSIN[e]}</svg><span class="sr-only">${LIBELLE_PIECE[e]}</span></span>`;
};
var legendePieces = () => `<p class="jl-legende">${[[{}, "manquant"], [{ enMain: true }, "gardé chez vous"], [{ justificatif: "x" }, "joint"]].map(([l, t]) => `<span>${logoPiece(l).replace(/<span class="sr-only">[^<]*<\/span>/, "")} ${t}</span>`).join("")}</p>`;

// site/js/deficits.js
var DUREE_REPORT = 10;
var cts = (x) => Math.round((Number(x) || 0) * 100);
var eur = (c) => c / 100;
function nettoyerDeficits(liste4, annee) {
  const parAnnee = /* @__PURE__ */ new Map();
  for (const l of Array.isArray(liste4) ? liste4 : []) {
    if (!l || typeof l !== "object") continue;
    const a = Number(l.annee), m = Math.round((Number(l.montant) || 0) + 1e-9) * 100;
    if (!Number.isInteger(a) || a < 1990 || a > 2100 || annee && a >= annee || !Number.isFinite(m) || !(m > 0) || m > 1e11) continue;
    parAnnee.set(a, (parAnnee.get(a) || 0) + m);
  }
  return [...parAnnee.entries()].sort((x, y) => x[0] - y[0]).map(([a, c]) => ({ annee: a, montant: eur(c) }));
}
var utilisable = (origine, annee) => origine >= annee - DUREE_REPORT && origine < annee;
function imputerDeficits(liste4, annee, rf) {
  const propres = nettoyerDeficits(liste4, annee);
  const perimes = propres.filter((l) => !utilisable(l.annee, annee));
  const utilisables = propres.filter((l) => utilisable(l.annee, annee));
  let dispo = Math.max(0, cts(rf));
  const lignes4 = utilisables.map((l) => {
    const avant = cts(l.montant);
    const impute2 = Math.min(avant, dispo);
    dispo -= impute2;
    return { annee: l.annee, avant: eur(avant), impute: eur(impute2), reste: eur(avant - impute2) };
  });
  const impute = eur(lignes4.reduce((s3, l) => s3 + cts(l.impute), 0));
  const fin = lignes4.filter((l) => cts(l.reste) > 0 && utilisable(l.annee, annee + 1)).map((l) => ({ annee: l.annee, montant: l.reste }));
  if (cts(rf) < 0) fin.push({ annee, montant: eur(-cts(rf)) });
  return {
    perimes,
    utilisables,
    lignes: lignes4,
    fin,
    impute,
    totalUtilisable: eur(utilisables.reduce((s3, l) => s3 + cts(l.montant), 0)),
    totalFin: eur(fin.reduce((s3, l) => s3 + cts(l.montant), 0)),
    perdusFinAnnee: eur(lignes4.filter((l) => cts(l.reste) > 0 && !utilisable(l.annee, annee + 1)).reduce((s3, l) => s3 + cts(l.reste), 0))
  };
}

// site/js/logements.js
var MAX_LOGEMENTS = 20;
function libelleLogement(d, id) {
  const i = (d.logements || []).findIndex((l) => l.id === id);
  if (i < 0) return "Non attribué";
  const a = String(d.logements[i].adresse || "").trim();
  return a || `Logement ${i + 1}`;
}
function logementDe(d, x) {
  const L = d.logements || [];
  if (L.length <= 1) return L[0]?.id || "";
  return L.some((l) => l.id === x.logement) ? x.logement : "";
}
function detailParLogement(d, resultat2) {
  const L = d.logements || [];
  const cles = [...L.map((l) => l.id), ""];
  const det = Object.fromEntries(cles.map((k2) => [k2, { id: k2, libelle: k2 ? libelleLogement(d, k2) : "Non attribué", recettes: 0, depenses: 0, dotations: 0 }]));
  const an2 = String(d.annee);
  for (const l of d.journal) {
    if (typeof l.date !== "string" || !l.date.startsWith(an2)) continue;
    const c = CAT[l.categorie];
    const m = Number(l.montant) || 0;
    if (!c || !m) continue;
    const k2 = logementDe(d, l);
    if (c.type === "produit") det[k2].recettes += m;
    else if (c.type === "charge") det[k2].depenses += m;
  }
  for (const im of resultat2.immos || []) det[logementDe(d, im)].dotations += Number(im.dotation) || 0;
  const r = (x) => Math.round(x);
  return cles.map((k2) => det[k2]).filter((x) => x.id || x.recettes || x.depenses || x.dotations).map((x) => ({ ...x, recettes: r(x.recettes), depenses: r(x.depenses), dotations: r(x.dotations), solde: r(x.recettes - x.depenses - x.dotations) }));
}
function nonAttribues(d) {
  const L = d.logements || [];
  if (L.length <= 1) return { lignes: 0, biens: 0 };
  const ok = new Set(L.map((l) => l.id));
  const an2 = String(d.annee);
  return {
    lignes: d.journal.filter((l) => typeof l.date === "string" && l.date.startsWith(an2) && !ok.has(l.logement)).length,
    biens: d.immos.filter((i) => !ok.has(i.logement)).length
  };
}

// site/js/millesimes/2026.js
var __default = {
  millesime: 2026,
  // ------------------------------------------------------------ seuils (en euros)
  seuils: {
    lmp: 23e3,
    // art. 155 IV du CGI : recettes au-delà desquelles on peut devenir LMP
    alerte: 2e4,
    // alerte « proche du seuil » (choix de l'appli)
    immo: 500,
    // un objet de plus de 500 € HT s'amortit
    cotisations: 23e3,
    // CSS art. L.611-1 6° : courte durée au-delà de 23 000 € → affiliation sociale
    bilanFacultatif: 66e3,
    // dispense de bilan, années 2026 à 2028 (recettes N−1, HT) ; 61 000 € jusqu'en 2025 (engine.js)
    reelNormal: 286e3,
    // réel simplifié jusqu'à 286 000 € de recettes (services), années 2026 à 2028 ; au-delà, réel normal
    tableau2033E: 152500
    // 2033-E dû au-delà de ce chiffre d'affaires
  },
  // Les mêmes, tels qu'écrits dans les messages (tests/millesime.test.mjs vérifie qu'ils disent le même montant).
  seuilsTexte: {
    lmp: "23 000 €",
    immo: "500 €",
    cotisations: "23 000 €",
    bilanFacultatif: "66 000 €",
    reelNormal: "286 000 €",
    tableau2033E: "152 500 €"
  },
  // ------------------------------------------------------------ numéros de cases
  cases: {
    // N° 2033-A-SD — bilan simplifié. Actif : [colonne 1 brut, colonne 2 amortissements]. Passif : une case.
    "2033-A": {
      actif: {
        fondsCommercial: ["010", "012"],
        incorporellesAutres: ["014", "016"],
        corporelles: ["028", "030"],
        financieres: ["040", "042"],
        totalI: ["044", "048"],
        stocksMatieres: ["050", "052"],
        stocksMarchandises: ["060", "062"],
        avancesVersees: ["064", "066"],
        clients: ["068", "070"],
        // créances clients : loyers à recevoir
        creances: ["072", "074"],
        // autres créances
        valeursMobilieres: ["080", "082"],
        dispo: ["084", "086"],
        // disponibilités
        cca: ["092", "094"],
        // charges constatées d'avance
        totalII: ["096", "098"],
        totalGeneral: ["110", "112"]
      },
      passif: {
        capital: "120",
        ecartsReevaluation: "124",
        reserveLegale: "126",
        reservesReglementees: "130",
        autresReserves: "132",
        reportANouveau: "134",
        resultat: "136",
        provisionsReglementees: "140",
        totalI: "142",
        provisionsRisques: "154",
        emprunts: "156",
        // emprunts et dettes assimilées (dont dépôt de garantie reçu)
        avancesRecues: "164",
        fournisseurs: "166",
        dettesFiscales: "172",
        comptesCourants: "173",
        autresDettes: "175",
        pca: "174",
        // produits constatés d'avance
        totalIII: "176",
        totalGeneral: "180",
        dettesPlusUnAn: "195",
        acquisitions: "182",
        // coût des immobilisations acquises dans l'exercice
        cessions: "184"
      }
    },
    // N° 2033-B-SD — compte de résultat simplifié.
    "2033-B": {
      impotRevenu: "018",
      // case à cocher « déposé au titre de l'impôt sur le revenu »
      ventesMarchandises: "210",
      productionBiens: "214",
      productionServices: "218",
      // loyers et charges refacturées
      productionStockee: "222",
      productionImmobilisee: "224",
      subventions: "226",
      autresProduits: "230",
      totalProduits: "232",
      achatsMarchandises: "234",
      variationStockMarchandises: "236",
      achatsMatieres: "238",
      variationStockMatieres: "240",
      chargesExternes: "242",
      impots: "244",
      dontCfe: "243",
      remunerations: "250",
      cotisationsSociales: "252",
      dotations: "254",
      dotationsDepreciations: "256",
      autresCharges: "262",
      totalCharges: "264",
      resultatExploitation: "270",
      produitsFinanciers: "280",
      produitsExceptionnels: "290",
      chargesFinancieres: "294",
      chargesExceptionnelles: "300",
      impotBenefices: "306",
      resultat: "310",
      beneficeComptable: "312",
      deficitComptable: "314",
      remunerationsNonDeductibles: "316",
      amortissementsNonDeductibles: "318",
      provisionsNonDeductibles: "322",
      impotsNonDeductibles: "324",
      diversAReintegrer: "330",
      diversADeduire: "350",
      rfAvantBenefice: "352",
      rfAvantDeficit: "354",
      rfApresBenefice: "370",
      rfApresDeficit: "372"
    },
    // N° 2033-C-SD. Immobilisations : [valeur brute au début, augmentations, diminutions, valeur brute à la fin].
    // Amortissements : [au début, dotations, diminutions, à la fin].
    "2033-C": {
      immobilisations: {
        fondsCommercial: ["400", "402", "404", "406"],
        incorporellesAutres: ["410", "412", "414", "416"],
        terrains: ["420", "422", "424", "426"],
        constructions: ["430", "432", "434", "436"],
        installationsTechniques: ["440", "442", "444", "446"],
        installationsGenerales: ["450", "452", "454", "456"],
        transport: ["460", "462", "464", "466"],
        autres: ["470", "472", "474", "476"],
        financieres: ["480", "482", "484", "486"],
        total: ["490", "492", "494", "496"]
      },
      amortissements: {
        incorporellesAutres: ["500", "502", "504", "506"],
        terrains: ["510", "512", "514", "516"],
        constructions: ["520", "522", "524", "526"],
        installationsTechniques: ["530", "532", "534", "536"],
        installationsGenerales: ["540", "542", "544", "546"],
        transport: ["550", "552", "554", "556"],
        autres: ["560", "562", "564", "566"],
        total: ["570", "572", "574", "576"]
      },
      // Cadre III, immobilisations mises hors service : totaux.
      horsService: { valeurActif: "578", amortissements: "580", valeurResiduelle: "582", prixCession: "584" }
    },
    // N° 2033-D-SD, cadre III « Divers ».
    "2033-D": { prelevements: "399" },
    // N° 2031-SD, cadre C « Récapitulation des éléments d'imposition » : numéros de ligne (la liasse écrit « C » + ligne).
    "2031": {
      resultatFiscal: "1",
      revenusCapitaux: "2",
      total: "3",
      beneficeImposable: "4",
      plusValues: "5",
      exonerations: "6",
      bicNonProBenefice: "7a",
      bicNonProDeficit: "7b",
      comptaInformatisee: "9"
    },
    // N° 2031 bis-SD : cadre des BIC non professionnels.
    "2031 bis": { bicNonPro: "I" }
  },
  // ------------------------------------------------------------ déclaration de revenus (2042-C-PRO)
  codes2042: {
    benefice: "5NA",
    // déclarant 1
    beneficeDeclarant2: "5OA",
    deficit: "5NY",
    // déclarant 1
    deficitDeclarant2: "5OY",
    // Déficits LMNP antérieurs non encore déduits, un code par année d'origine : de N−10 (5GA) à N−1 (5GJ).
    deficitsAnterieurs: ["5GA", "5GB", "5GC", "5GD", "5GE", "5GF", "5GG", "5GH", "5GI", "5GJ"]
  },
  // ------------------------------------------------------------ textes datés (affichés tels quels)
  notes: {
    impotRevenu: "Case à cocher en haut du 2033-B (nouvelle en 2026).",
    adresse2042: "Champ ajouté sur la 2042-C-PRO 2026.",
    annexe2031bis: "Cadre « BIC non professionnels » (annexe « 2031 TER » dans la saisie en ligne)."
  }
};

// site/js/millesimes/index.js
function gelerProfond(o) {
  if (o && typeof o === "object" && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) gelerProfond(v);
  }
  return o;
}
var TABLES = gelerProfond([__default]);
var ANNEES = TABLES.map((t) => t.millesime);
var cache = /* @__PURE__ */ new Map();
function regles(annee) {
  const a = Number.isInteger(annee) ? annee : null;
  if (a !== null && cache.has(a)) return cache.get(a);
  let table, approximatif;
  if (a === null) {
    table = TABLES[TABLES.length - 1];
    approximatif = true;
  } else if (ANNEES.includes(a)) {
    table = TABLES[ANNEES.indexOf(a)];
    approximatif = false;
  } else if (a > ANNEES[ANNEES.length - 1]) {
    table = TABLES[TABLES.length - 1];
    approximatif = true;
  } else if (a < ANNEES[0]) {
    table = TABLES[0];
    approximatif = false;
  } else {
    table = TABLES.filter((t) => t.millesime < a).pop();
    approximatif = true;
  }
  const r = Object.freeze({ ...table, anneeDemandee: a, approximatif });
  if (a !== null) cache.set(a, r);
  return r;
}

// site/js/engine.js
var R2026 = regles(2026);
var A2026 = R2026.cases["2033-A"];
var POSTES_ACTIF = [
  { cle: "clients", label: "Loyers à recevoir (clients)", c: A2026.actif.clients[0] },
  { cle: "creances", label: "Autres créances", c: A2026.actif.creances[0] },
  { cle: "dispo", label: "Disponibilités (compte bancaire de la location)", c: A2026.actif.dispo[0] },
  { cle: "cca", label: "Charges constatées d'avance", c: A2026.actif.cca[0] }
];
var POSTES_PASSIF = [
  { cle: "depot", label: "Caution de votre locataire (dépôt de garantie)", c: A2026.passif.emprunts },
  { cle: "fournisseurs", label: "Fournisseurs (factures non payées)", c: A2026.passif.fournisseurs },
  { cle: "autresDettes", label: "Autres dettes", c: A2026.passif.autresDettes },
  { cle: "pca", label: "Loyers perçus d'avance (produits constatés d'avance)", c: A2026.passif.pca }
];
var POSTES_BILAN = [...POSTES_ACTIF, ...POSTES_PASSIF];
var SEUILS = R2026.seuils;
var bilanVide = () => Object.fromEntries(POSTES_BILAN.map((p3) => [p3.cle, 0]));
var clotureVide = () => Object.fromEntries(POSTES_BILAN.map((p3) => [p3.cle, null]));
function arrondi(x) {
  const n = Number(x) || 0;
  const r = Math.sign(n) * Math.round(Math.abs(n) + 1e-9);
  return r === 0 ? 0 : r;
}
var cts2 = (x) => Math.round((Number(x) || 0) * 100);
var eur2 = (c) => c / 100;
function lireDate(s3) {
  if (typeof s3 !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s3);
  if (!m) return null;
  const a = +m[1], mo = +m[2], j = +m[3];
  const d = new Date(Date.UTC(a, mo - 1, j));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== j) return null;
  return { a, m: mo, j };
}
var cle = (d) => d.a * 1e4 + d.m * 100 + d.j;
function jours360(d1, d2) {
  const j1 = Math.min(d1.j, 30), j2 = Math.min(d2.j, 30);
  return (d2.a - d1.a) * 360 + (d2.m - d1.m) * 30 + (j2 - j1);
}
var anneeParDefaut = () => {
  const n = /* @__PURE__ */ new Date();
  return n.getMonth() >= 8 ? n.getFullYear() : n.getFullYear() - 1;
};
function dossierVide(annee = anneeParDefaut()) {
  return {
    format: "lmnp-pas-a-pas",
    version: 1,
    annee,
    bien: { nom: "", prenom: "", siret: "", adresse: "", domicile: "", sie: "", activite: "Location meublée non professionnelle", debutActivite: "", courteDuree: "" },
    optionSuperSimplifiee: null,
    // ardImm : part de l'immeuble dans « ard » (calculée d'une année à l'autre ; null = inconnue)
    // deficit : total (ancien format, gardé pour les fichiers existants) ; deficits : PAR ANNÉE D'ORIGINE (10 ans)
    reprise: { brut: 0, amort: 0, capitaux: 0, emprunt: 0, ard: 0, deficit: 0, alur: 0, pv: 0, ardImm: null, deficits: [], bilan: bilanVide(), premierReel: null },
    // premierReel : null tant que la question de l'étape 2 est sans réponse
    // Autres postes du bilan au 31 décembre (null = identique au 1er janvier)
    cloture: clotureVide(),
    logements: [{ id: "L1", adresse: "" }],
    foyer: { autresRevenus: null, rembN1: null },
    journal: [],
    saisieFinie: false,
    // étape 5 validée par la personne (elle a dit avoir tout saisi)
    validees: [],
    // autres étapes validées par la personne : 1, 2, 3, 4, 6 (js/etapes.js)
    relus: [],
    // étape 6 : titres des points « à vérifier » qu'elle a relus
    emprunt: { mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null, nouveau: null, aucun: null, ouAssurance: "" },
    // aucun : réponse à « Avez-vous un prêt ? » (true = pas de prêt)
    immos: [],
    liasseFaites: {},
    // Codes achetés pour CETTE année (js/licence.js), gardés avec le dossier
    licences: [],
    // Gestion locative (réglages du bail) — onglet Paramètres du classeur
    gestion: { mailGestion: "", locNom: "", locMail: "", bailDebut: "", bailType: "", loyerHC: null, charges: null, chargesMode: "", jourPaiement: null, depot: null, irl: "" },
    // Récurrences : { id:'R1', active:true, libelle, categorie, frequence:'mensuelle'|'trimestrielle'|'semestrielle'|'annuelle'|'dates', debut:'AAAA-MM-JJ', fin:'', variable:false, montant, justif:'echeance'|'periode'|'aucun', dates:'15/01, 15/04', lien:'', remarque:'', jusqua:'' }
    recurrences: [],
    // Catégories déjà choisies pour les opérations de la banque : { h: empreinte du nom, c: catégorie ou 'ignorer' } (js/habitudes.js)
    habitudes: [],
    // Catégories ajoutées par l'utilisateur : { id: 'P1', nom, base: catégorie de rattachement } (js/categories-perso.js)
    categoriesPerso: [],
    // Quittances validées par le bailleur : { id, mois:'AAAA-MM', loyer, charges, paiement, emise, lignes:[ids du journal], fichier }
    quittances: [],
    // Lien avec le dossier de l'année précédente (rempli par « Créer l'année suivante »)
    source: { annee: null, date: null }
  };
}
function cumulTheorique(im, annee, debutActivite) {
  const mes = lireDate(im.miseEnService), da = lireDate(debutActivite), d = mes && da && cle(da) > cle(mes) ? da : mes, v = Number(im.valeur) || 0, du = Number(im.duree) || 0;
  if (!d || !(du > 0) || im.poste === "terrains" || d.a >= annee) return 0;
  return Math.min(v, Math.round(v / du * (jours360(d, { a: annee - 1, m: 12, j: 31 }) + 1) / 360 * 100) / 100);
}
function calculerImmos(dossier) {
  const deb = { a: dossier.annee, m: 1, j: 1 };
  const fin = { a: dossier.annee, m: 12, j: 31 };
  return (dossier.immos || []).map((im) => {
    const d = lireDate(im.miseEnService);
    const v = Number(im.valeur) || 0;
    const du = Number(im.duree) || 0;
    const f = Number(im.cumulDebut) || 0;
    let statut = "";
    if (d) statut = cle(d) > cle(fin) ? "futur" : cle(d) >= cle(deb) ? "acquis" : "ancien";
    const so = lireDate(im.sortie);
    const sortDansEx = !!so && cle(so) >= cle(deb) && cle(so) <= cle(fin);
    const finDot = sortDansEx ? so : fin;
    let dotation = 0;
    if (v && d && im.poste !== "terrains" && du > 0 && statut !== "futur" && cle(d) <= cle(finDot)) {
      const depart2 = cle(d) > cle(deb) ? d : deb;
      dotation = Math.max(0, Math.min(v - f, v / du * (jours360(depart2, finDot) + 1) / 360));
    }
    const cumulFin = f + dotation;
    const prix = Number(im.prixSortie) || 0;
    const rebutOk = sortDansEx && im.poste !== "terrains" && prix === 0 && v - cumulFin < 5e-3;
    if (rebutOk) statut = "sorti";
    const problemes = [];
    if (!v || !im.poste || !d) problemes.push("Fiche incomplète");
    else {
      if (statut === "futur") problemes.push("Mise en service après la fin de l'exercice");
      if (im.poste === "terrains" && f > 0) problemes.push("Un terrain ne s'amortit pas : mettez son cumul à 0");
      if (im.poste === "terrains" && du > 0) problemes.push("Un terrain ne s'amortit pas : videz sa durée");
      if (im.poste !== "terrains" && du <= 0) problemes.push("Durée manquante");
      if (statut === "acquis" && f !== 0) problemes.push("Achat de l'année : le cumul au 1er janvier doit être vide");
      if (f > v) problemes.push("Cumul supérieur à la valeur");
      const theorique = cumulTheorique(im, dossier.annee, dossier.bien?.debutActivite);
      const debutLoc = lireDate(dossier.bien?.debutActivite), pasEncoreLoue = !!debutLoc && debutLoc.a === dossier.annee;
      if (statut === "ancien" && im.poste !== "terrains" && dossier.reprise?.premierReel === true && f > 0 && theorique > 0 && Math.abs(f - theorique) > Math.max(10, theorique * 0.1)) {
        problemes.push(`Cumul au 1er janvier de ${f.toFixed(2).replace(".", ",")} €, alors que l'amortissement déjà couru avant le réel est de ${theorique.toFixed(2).replace(".", ",")} €`);
      }
      if (statut === "ancien" && im.poste !== "terrains" && f === 0 && !pasEncoreLoue) {
        const passe = theorique;
        problemes.push(dossier.reprise?.premierReel === true && passe > 0 ? `Cumul au 1er janvier à indiquer : ${passe.toFixed(2).replace(".", ",")} € (amortissement déjà couru avant le réel)` : "Bien ancien sans cumul d'amortissement");
      }
      if (v < 0 || f < 0) problemes.push("Valeur ou cumul négatif");
    }
    const s3 = lireDate(im.sortie);
    if (im.sortie && !s3) problemes.push("Date de sortie illisible");
    else if (s3 && d && cle(s3) < cle(d)) problemes.push("Date de sortie antérieure à la mise en service : corrigez une des deux dates");
    else if (s3 && cle(s3) < cle(deb)) problemes.push(v - f < 5e-3 ? "Sorti avant l'exercice : supprimez-le, et retirez sa valeur des soldes repris à l'étape 2" : "Sorti avant l'exercice sans être totalement amorti : cette sortie devait figurer sur la liasse de l'an dernier, faites-vous accompagner");
    else if (s3 && cle(s3) <= cle(fin) && !rebutOk) problemes.push(prix > 0 ? "Vendu cette année : l'appli ne gère pas encore ce cas, faites-vous accompagner pour cette déclaration" : "Sorti cette année avant d'être totalement amorti : l'appli ne gère pas encore ce cas, faites-vous accompagner");
    return { ...im, statut, dotation, cumulFin, valeurNette: v - cumulFin, problemes };
  });
}
var PLAFOND_2027 = Object.freeze({ etatAu: "23 décembre 2026", annee: Object.freeze({ taux: 0.025, plafond: 1e4 }), tourisme: Object.freeze({ taux: 0.015, plafond: 5e3 }) });
function controlerPlafond2027(dossier, immos, add) {
  if (!(dossier.annee >= 2026)) return;
  const locaux = immos.filter((i) => i.poste === "constructions" && i.statut !== "futur");
  const dotation = locaux.reduce((t, i) => t + i.dotation, 0);
  if (!(dotation > 0)) return;
  const base2 = locaux.reduce((t, i) => t + (Number(i.valeur) || 0), 0);
  const L = dossier.bien?.courteDuree === "oui" ? PLAFOND_2027.tourisme : PLAFOND_2027.annee;
  const limite2 = Math.min(L.plafond, base2 * L.taux);
  const regle = `amortissement du logement limité à ${String(L.taux * 100).replace(".", ",")} % de sa valeur et à ${fmt(L.plafond)} par an et par foyer`;
  if (arrondi(dotation) <= arrondi(limite2)) return add("ok", 3, "Budget 2027", `Règle votée, pas encore en vigueur : ${regle}. Votre amortissement du logement (${fmt(dotation)}) est en dessous.`);
  add("verifier", 3, "Budget 2027", `Règle votée, pas encore en vigueur au ${PLAFOND_2027.etatAu} : ${regle}. Le vôtre est de ${fmt(dotation)} ; la limite serait d'environ ${fmt(limite2)}. ${dossier.annee === 2026 ? "On ne sait pas encore si 2026 est concernée." : "Elle est prévue pour 2027."} Rien à faire pour l'instant : continuez votre saisie. L'appli sera mise à jour une fois la loi publiée, avant la période de déclaration : attendez cette mise à jour pour déposer.`);
}
var PLAFOND_CAUTION = 5e3;
var plafondCaution = (d) => PLAFOND_CAUTION * Math.max(1, (d.logements || []).length);
var rempli = (x) => x !== null && x !== void 0 && x !== "";
var sansEcheance = (d) => !(Number(d.emprunt.nouveau) > 0) && d.emprunt.mois.every((m) => ["capital", "interets", "assurance"].every((k2) => !(Number(m[k2]) !== 0)));
var cautionSansPret = (d) => d.reprise.premierReel !== true && d.emprunt.aucun === true && sansEcheance(d) && Number(d.reprise.emprunt) > 0 && Number(d.reprise.emprunt) <= plafondCaution(d);
var pretADemander = (d) => !aUnEmprunt(d) || d.reprise.premierReel !== true && sansEcheance(d) && !rempli(d.emprunt.crdBanque) && (d.emprunt.aucun === true || Number(d.reprise.emprunt) <= plafondCaution(d));
function separerCaution(dossier) {
  const R = dossier.reprise, E = dossier.emprunt;
  const total3 = eur2(cts2(R.emprunt)), ouv = eur2(cts2(R.bilan?.depot));
  const capital = E.mois.reduce((s3, m) => s3 + cts2(m.capital), 0);
  const exces = R.premierReel !== true && total3 > 0 && rempli(E.crdBanque) && Number.isFinite(Number(E.crdBanque)) && empruntFait(dossier) ? eur2(cts2(total3) + cts2(Math.max(0, Number(E.nouveau) || 0)) - capital - cts2(E.crdBanque)) : null;
  const rien = { dossier, etat: "", montant: 0, exces };
  if (rempli(dossier.cloture?.depot)) return { ...rien, etat: "manuelle" };
  const mvts = (dossier.journal || []).filter((l) => l.categorie === "depot_garantie" && lireDate(l.date)?.a === dossier.annee && cts2(l.montant) !== 0).map((l) => ({ t: cle(lireDate(l.date)), c: cts2(l.montant) })).sort((a, b) => a.t - b.t || a.c - b.c);
  const sansPret = cautionSansPret(dossier);
  if (!mvts.length && !sansPret) return rien;
  const depart2 = cts2(ouv) + (sansPret ? cts2(total3) : 0);
  let solde = depart2, bas = depart2;
  let recu = false, croise = false;
  for (const m of mvts) {
    solde += m.c;
    bas = Math.min(bas, solde);
    if (m.c > 0) recu = true;
    else if (recu) croise = true;
  }
  const manque2 = eur2(Math.max(0, -bas));
  const rendu = eur2(-mvts.filter((m) => m.c < 0).reduce((s3, m) => s3 + m.c, 0));
  const ambigu = croise && !(eur2(depart2) + Math.max(0, exces ?? 0) >= rendu - 1);
  const avec = (emprunt2, depot2, clo) => ({ ...dossier, reprise: { ...R, emprunt: emprunt2, bilan: { ...R.bilan, depot: depot2 } }, cloture: { ...dossier.cloture, depot: clo } });
  const emprunt = sansPret ? 0 : R.emprunt, depot = sansPret ? eur2(depart2) : R.bilan?.depot ?? 0;
  if (!manque2) return { dossier: avec(emprunt, depot, eur2(solde)), etat: sansPret ? "sans_pret" : rendu ? "rendue" : "recue", montant: sansPret ? total3 : rendu || eur2(solde - depart2), exces: sansPret ? null : exces, ambigu };
  const fin = eur2(solde + cts2(manque2));
  if (R.premierReel === true) return { dossier: avec(emprunt, eur2(cts2(depot) + cts2(manque2)), fin), etat: "rendue", montant: rendu, exces: null, ambigu };
  const horsBilan = (etat6) => ({ dossier: avec(emprunt, depot, fin), etat: etat6, montant: manque2, exces, ambigu });
  const trop = () => ({ ...horsBilan("trop_rendue"), montant: rendu, compte: eur2(cts2(rendu) - cts2(manque2)) });
  if (sansPret) return trop();
  if (!(total3 > 0)) return depart2 > 0 ? trop() : horsBilan("absente");
  if (exces === null) return horsBilan("a_confirmer");
  if (exces < manque2 - 1) return depart2 > 0 ? trop() : horsBilan("absente");
  return { dossier: avec(eur2(cts2(total3) - cts2(arrondi(manque2))), eur2(cts2(depot) + cts2(manque2)), fin), etat: "deduite", montant: manque2, exces: eur2(cts2(exces) - cts2(manque2)), ambigu };
}
function calculer(original) {
  const caution = separerCaution(original);
  const dossier = caution.dossier;
  const annee = dossier.annee;
  const R = dossier.reprise;
  const foyer = dossier.foyer;
  const parCat = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  const lignes4 = (dossier.journal || []).map((l) => {
    const d = lireDate(l.date);
    const dansExercice = !!d && d.a === annee;
    const montantLisible = l.montant !== "" && l.montant !== null && l.montant !== void 0 && Number.isFinite(Number(l.montant));
    if (dansExercice && montantLisible && CAT[l.categorie]) parCat[l.categorie] += cts2(l.montant);
    return { ...l, d, dansExercice, montantLisible };
  });
  const totCat = (id) => eur2(parCat[id] || 0);
  const somme = (filtre) => eur2(CATEGORIES.filter(filtre).reduce((s3, c) => s3 + parCat[c.id], 0));
  const mois2 = dossier.emprunt.mois;
  const sEmp = (k2) => eur2(mois2.reduce((s3, m) => s3 + cts2(m[k2]), 0));
  const capRemb = sEmp("capital"), interets = sEmp("interets"), assurance = sEmp("assurance");
  const nouveauPret = Math.max(0, Number(dossier.emprunt.nouveau) || 0);
  const crdCalcule = eur2(cts2(R.emprunt) + cts2(nouveauPret) - cts2(capRemb));
  const immos = calculerImmos(dossier);
  const poste = {};
  for (const p3 of ["terrains", "constructions", "autres"]) {
    const de = immos.filter((i) => i.poste === p3);
    const sorti = (i) => i.statut === "sorti";
    const sum = (f) => de.reduce((t, i) => t + (Number(f(i)) || 0), 0);
    const ancien = (i) => i.statut === "ancien" || sorti(i) && lireDate(i.miseEnService) && cle(lireDate(i.miseEnService)) < cle({ a: dossier.annee, m: 1, j: 1 });
    const neuf = (i) => i.statut === "acquis" || sorti(i) && !ancien(i);
    const aSorti = de.some(sorti), aAcquis = de.some(neuf);
    const brutDeb = arrondi(sum((i) => ancien(i) ? i.valeur : 0));
    const brutFin = arrondi(sum((i) => i.statut === "ancien" || i.statut === "acquis" ? i.valeur : 0));
    let aug, dim2;
    if (!aSorti) {
      dim2 = 0;
      aug = brutFin - brutDeb;
    } else if (!aAcquis) {
      aug = 0;
      dim2 = brutDeb - brutFin;
    } else {
      dim2 = arrondi(sum((i) => sorti(i) ? i.valeur : 0));
      aug = brutFin - brutDeb + dim2;
    }
    const amoDeb = arrondi(sum((i) => i.statut !== "futur" ? i.cumulDebut : 0));
    const amoFin = arrondi(sum((i) => sorti(i) || i.statut === "futur" ? 0 : i.cumulFin));
    let dot, dimAmo2;
    if (!aSorti) {
      dimAmo2 = 0;
      dot = amoFin - amoDeb;
    } else {
      dimAmo2 = dim2;
      dot = amoFin - amoDeb + dimAmo2;
      if (dot < 0) {
        dot = 0;
        dimAmo2 = amoDeb - amoFin;
      }
    }
    poste[p3] = { brutDeb, brutFin, dim: dim2, aug, amoDeb, amoFin, dimAmo: dimAmo2, dot };
    if (R.premierReel) Object.assign(poste[p3], { tab: { brutDeb: 0, aug: aug + brutDeb, amoDeb: 0, dot: dot + amoDeb } });
  }
  const tot = (k2) => poste.terrains[k2] + poste.constructions[k2] + poste.autres[k2];
  const brut_deb = tot("brutDeb"), acq = tot("aug"), brut_fin = tot("brutFin"), dim = tot("dim");
  const amo_deb = tot("amoDeb"), c254 = tot("dot"), amo_fin = tot("amoFin"), dimAmo = tot("dimAmo");
  const vue2033C = (pk) => pk.tab ? { ...pk, ...pk.tab } : pk;
  const c2033 = R.premierReel ? { brut_deb: 0, acq: acq + brut_deb, amo_deb: 0, dot: c254 + amo_deb } : { brut_deb, acq, amo_deb, dot: c254 };
  const B0 = R.bilan || {}, B1 = dossier.cloture || {};
  const ouv = Object.fromEntries(POSTES_BILAN.map((p3) => [p3.cle, arrondi(Number(B0[p3.cle]) || 0)]));
  const clo = Object.fromEntries(POSTES_BILAN.map((p3) => [p3.cle, B1[p3.cle] === null || B1[p3.cle] === void 0 || B1[p3.cle] === "" ? ouv[p3.cle] : arrondi(Number(B1[p3.cle]) || 0)]));
  const saisi = (x) => x !== null && x !== void 0 && x !== "";
  const delta = (k2) => eur2((saisi(B1[k2]) ? cts2(B1[k2]) : cts2(B0[k2])) - cts2(B0[k2]));
  const varProduits = eur2(cts2(delta("clients")) - cts2(delta("pca")));
  const varCharges = eur2(cts2(delta("fournisseurs")) - cts2(delta("cca")));
  const recettesExactes = eur2(cts2(somme((c) => c.ligne === 218)) + cts2(varProduits));
  const p218 = arrondi(recettesExactes);
  const p230 = arrondi(somme((c) => c.ligne === 230));
  const p232 = p218 + p230;
  const c242 = arrondi(somme((c) => c.ligne === 242) + assurance + varCharges);
  const c243 = arrondi(totCat("cfe"));
  const c244 = arrondi(somme((c) => c.ligne === 244));
  const c264 = c242 + c244 + c254;
  const r270 = p232 - c264;
  const c294 = arrondi(interets);
  const r310 = r270 - c294;
  const alurUseLim = Math.max(0, Math.min(arrondi(totCat("alur_utilise")), Math.max(0, arrondi(R.alur)) + arrondi(totCat("alur"))));
  const plaf_ch = arrondi(somme((c) => c.plafond39C) + assurance + varCharges) + c294 + alurUseLim;
  const plaf = p218 - plaf_ch;
  const dot_ded = Math.min(c254, Math.max(0, plaf));
  const r318 = c254 - dot_ded;
  const r330 = arrondi(somme((c) => c.reintegree));
  const alurCotis = arrondi(totCat("alur"));
  const alurRepris = Math.max(0, arrondi(R.alur));
  const alur_use = Math.max(0, Math.min(arrondi(totCat("alur_utilise")), alurRepris + alurCotis));
  const avant_imp = r310 + r318 + r330 - alur_use;
  const ard = Math.max(0, arrondi(R.ard));
  const listeDef = nettoyerDeficits(R.deficits, annee);
  const deficit = listeDef.filter((l) => utilisable(l.annee, annee)).reduce((s3, l) => s3 + l.montant, 0);
  const ard_use = Math.min(ard, Math.max(0, plaf - c254), Math.max(0, avant_imp - deficit));
  const ard_fin = ard + r318 - ard_use;
  const d350 = ard_use + alur_use;
  const rf = r310 + r318 + r330 - d350;
  const c330 = r330 + (rf < 0 ? -rf : 0);
  const c350 = d350 + (rf > 0 ? rf : 0);
  const defs = imputerDeficits(listeDef, annee, rf);
  const def_imp = defs.impute;
  const def_fin = defs.totalFin;
  const imm_net = brut_fin - amo_fin;
  const bq = dossier.emprunt.crdBanque;
  const avecPret = (Number(R.emprunt) || 0) > 0 || nouveauPret > 0 || capRemb !== 0;
  const crdReprise = avecPret && Number(bq) >= 0 && bq !== null && bq !== "" && bq !== void 0 && Math.abs(Number(bq) - crdCalcule) <= 1 ? Number(bq) : crdCalcule < 0 && crdCalcule >= -1 ? 0 : crdCalcule;
  const emp_fin = arrondi(crdReprise);
  const emp_ouv = arrondi(R.emprunt);
  const remb = emp_ouv - emp_fin;
  const sommeP = (o, L) => L.reduce((s3, p3) => s3 + o[p3.cle], 0);
  const circ_ouv = sommeP(ouv, POSTES_ACTIF), circ_fin = sommeP(clo, POSTES_ACTIF);
  const dettes_ouv = sommeP(ouv, POSTES_PASSIF), dettes_fin = sommeP(clo, POSTES_PASSIF);
  const prelev = p232 - c242 - c244 - c294 - remb - acq - (circ_fin - circ_ouv) + (dettes_fin - dettes_ouv);
  const pr = R.premierReel === true;
  const ouvBrut = pr ? brut_deb : arrondi(R.brut), ouvAmort = pr ? amo_deb : arrondi(R.amort);
  const ouvCap = pr ? ouvBrut - ouvAmort + circ_ouv - emp_ouv - dettes_ouv : arrondi(R.capitaux);
  const ecart_ouv = ouvBrut - ouvAmort + circ_ouv - ouvCap - emp_ouv - dettes_ouv;
  const ouv_ok = Math.abs(ecart_ouv) <= 1;
  const arrondi_ouv = ouv_ok ? ecart_ouv : 0;
  const nAnciens = immos.filter((i) => Number(i.cumulDebut) || i.statut === "ancien").length;
  const tolBiens = Math.max(1, Math.min(3, Math.ceil(nAnciens / 2)));
  const ecartBiens = (a, b) => ({ ecart: a - b, ok: Math.abs(a - b) <= (nAnciens ? tolBiens : 0) });
  const repBrut = ecartBiens(brut_deb, ouvBrut), repAmort = ecartBiens(amo_deb, ouvAmort);
  const arrondi_biens = (repBrut.ok ? repBrut.ecart : 0) - (repAmort.ok ? repAmort.ecart : 0);
  const cap120 = ouvCap + arrondi_ouv + arrondi_biens - prelev;
  const cap142 = cap120 + r310;
  const passif = cap142 + emp_fin + dettes_fin;
  const actif2 = imm_net + circ_fin;
  const ecart = actif2 - passif;
  const rembConnu = foyer.rembN1 !== null && foyer.rembN1 !== void 0 && foyer.rembN1 !== "";
  const dette_lt = emp_fin > 0 && rembConnu ? Math.max(0, arrondi(crdReprise - Number(foyer.rembN1))) : emp_fin > 0 ? null : 0;
  const alur_fin = alurRepris + alurCotis - alur_use;
  const partImm = c254 === 0 ? 1 : poste.constructions.dot / c254;
  const origineConnue = saisi(R.ardImm) && Number(R.ardImm) >= 0 && Number(R.ardImm) <= ard + 1;
  const ardImm0 = origineConnue ? Math.min(ard, Number(R.ardImm)) : ard * partImm;
  const immUtilise = ard > 0 ? ard_use * ardImm0 / ard : 0;
  const ardImm_fin = Math.round((ardImm0 - immUtilise + r318 * partImm) * 100) / 100;
  const pv0 = Math.max(0, arrondi(R.pv));
  const pv_fin = origineConnue || ard === 0 ? pv0 + arrondi(dot_ded * partImm + immUtilise) : Math.max(pv0, Math.min(pv0 + arrondi(dot_ded * partImm + immUtilise), poste.constructions.amoFin + poste.constructions.dimAmo));
  const pv_ex = pv_fin - pv0;
  const moisQuitt = (dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === "string" && q.mois.slice(0, 4) === String(dossier.annee)).map((q) => Number(q.mois.slice(5, 7)));
  const moisConcerne = (l) => typeof l.mois === "string" ? l.mois.slice(0, 4) === String(annee) ? Number(l.mois.slice(5, 7)) : null : l.d.m;
  const moisLoyer = (/* @__PURE__ */ new Set([...lignes4.filter((l) => l.dansExercice && l.categorie === "loyers" && Number(l.montant) > 0).map(moisConcerne).filter((m) => m !== null), ...moisQuitt])).size;
  const debut = lireDate(dossier.bien?.debutActivite);
  const moisActivite = debut && debut.a === annee ? exercice(dossier).mois : 12;
  const recettes12 = eur2(cts2(recettesExactes) + correctionsAchat(dossier, lignes4, immos, varProduits).reduce((t, x) => t + cts2(x), 0));
  const lmp = recettes12 > regles(annee).seuils.lmp && foyer.autresRevenus !== null && foyer.autresRevenus !== void 0 && foyer.autresRevenus !== "" && recettes12 > Number(foyer.autresRevenus);
  const v = {
    recettes12,
    moisActivite,
    lmp,
    ardImm_fin,
    annee,
    poste,
    poste2033C: Object.fromEntries(Object.entries(poste).map(([k2, x]) => [k2, vue2033C(x)])),
    c2033,
    brut_deb,
    acq,
    brut_fin,
    dim,
    amo_deb,
    c254,
    amo_fin,
    dimAmo,
    p218,
    p230,
    p232,
    c242,
    c243,
    c244,
    c264,
    r270,
    c294,
    r310,
    plaf_ch,
    plaf,
    dot_ded,
    r318,
    r330,
    alur_use,
    avant_imp,
    ard_use,
    ard_fin,
    d350,
    rf,
    def_imp,
    def_fin,
    c330,
    c350,
    imm_net,
    emp_fin,
    remb,
    prelev,
    cap120,
    cap142,
    passif,
    actif: actif2,
    ecart,
    ecart_ouv,
    ouv_ok,
    arrondi_ouv,
    arrondi_biens,
    repBrut,
    repAmort,
    ouvCap,
    dette_lt,
    ouv,
    clo,
    circ_ouv,
    circ_fin,
    dettes_ouv,
    dettes_fin,
    defs,
    deficit_dispo: deficit,
    alur_fin,
    pv_ex,
    pv_fin,
    recettes: p218,
    recettesExactes,
    moisLoyer,
    caution: { etat: caution.etat, montant: caution.montant, exces: caution.exces, ambigu: !!caution.ambigu, compte: caution.compte ?? 0 },
    emprunt_ouv: Number(R.emprunt) || 0,
    crd_reprise: crdReprise,
    capRemb,
    interets,
    assurance,
    crdCalcule,
    nouveauPret,
    emp_ouv,
    varProduits,
    varCharges,
    totCat: Object.fromEntries(CATEGORIES.map((c) => [c.id, totCat(c.id)]))
  };
  const RG = regles(annee);
  return { valeurs: v, immos, lignes: lignes4, controles: controler2(dossier, v, lignes4, immos, RG), liasse: liasse(dossier, v, RG) };
}
var fmt = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n) + " €";
function aUnEmprunt(d) {
  if (cautionSansPret(d)) return false;
  return Number(d.reprise.emprunt) > 0 || Number(d.emprunt.nouveau) > 0 || d.emprunt.mois.some((m) => ["capital", "interets", "assurance"].some((k2) => Number(m[k2]) !== 0));
}
function repriseSaisie(d) {
  const R = d.reprise;
  return R.premierReel === true || Number(R.brut) > 0 || !!d.source?.annee;
}
function empruntFait(d, { strict = false } = {}) {
  if (!aUnEmprunt(d)) return d.emprunt.aucun === true || !!d.source?.annee;
  const plein = (x) => x !== null && x !== void 0 && x !== "";
  const M = d.emprunt.mois, nouveau = Number(d.emprunt.nouveau) > 0;
  const enCours2 = Number(d.reprise.emprunt) > (nouveau && !strict ? plafondCaution(d) : 0);
  if (!enCours2 && !nouveau) return false;
  const saisi = (m) => plein(m.capital) || !enCours2 && (plein(m.interets) || plein(m.assurance));
  const premier = M.findIndex(saisi);
  if (premier < 0) return !enCours2 && plein(d.emprunt.crdBanque);
  let dernier = 11;
  while (!saisi(M[dernier])) dernier--;
  const reste = (Number(d.reprise.emprunt) || 0) + (Number(d.emprunt.nouveau) || 0) - M.reduce((t, m) => t + (Number(m.capital) || 0), 0);
  const solde = Math.abs(reste) < 1 || !strict && plein(d.emprunt.crdBanque) && Number(d.emprunt.crdBanque) === 0;
  return M.slice(enCours2 ? 0 : premier, solde ? dernier + 1 : 12).every(saisi);
}
function correctionsAchat(dossier, lignes4, immos, varProduits) {
  const an2 = dossier.annee, L = dossier.logements || [], seul = L.length < 2;
  return (seul ? [null] : L).map((l) => {
    const sien = (x) => seul || x.logement === l.id;
    const murs = immos.filter((x) => x.poste === "constructions" && sien(x)), prix = murs.reduce((t, x) => t + (Number(x.valeur) || 0), 0);
    if (!murs.length || murs.some((x) => x.statut !== "acquis" || x.dejaPossede)) return 0;
    const dates = [...murs.map((x) => lireDate(x.miseEnService)), ...lignes4.filter((x) => x.dansExercice && x.categorie === "achat_amortissable" && sien(x) && Number(x.montant) >= prix / 2).map((x) => x.d)];
    const d = dates.sort((a, b) => cle(a) - cle(b))[0];
    const jours2 = Math.min(365, Math.round((Date.UTC(an2, 11, 31) - Date.UTC(d.a, d.m - 1, d.j)) / 864e5) + 1);
    const recettes = lignes4.filter((x) => x.dansExercice && x.montantLisible && CAT[x.categorie]?.ligne === 218 && sien(x)).reduce((t, x) => t + cts2(x.montant), 0) + (seul ? cts2(varProduits) : 0);
    return eur2(Math.round(recettes * 365 / jours2) - recettes);
  });
}
function moisSansLoyer(dossier, v, lignes4, immos) {
  const an2 = v.annee, da = lireDate(dossier.bien?.debutActivite), depart2 = da && da.a === an2 ? da.m : 1, L = dossier.logements || [];
  if (L.length < 2) {
    const total3 = 13 - depart2;
    return v.moisLoyer < total3 ? [`${v.moisLoyer} mois sur ${total3} ont un loyer${depart2 > 1 ? " depuis le début de la location" : ""}`] : [];
  }
  const out = [];
  for (const [i, l] of L.entries()) {
    const dates = immos.filter((x) => x.logement === l.id && x.poste === "constructions").map((x) => lireDate(x.miseEnService)).filter(Boolean);
    const achat = dates.length && dates.every((x) => x.a === an2) ? Math.min(...dates.map((x) => x.m)) : 1;
    const total3 = 13 - Math.max(depart2, achat);
    const n = new Set(lignes4.filter((x) => x.dansExercice && x.categorie === "loyers" && x.logement === l.id && Number(x.montant) > 0).map((x) => typeof x.mois === "string" ? x.mois.slice(0, 4) === String(an2) ? Number(x.mois.slice(5, 7)) : null : x.d.m).filter((m) => m !== null)).size;
    if (n < total3) out.push(`« ${l.adresse || `logement ${i + 1}`} » : ${n} mois sur ${total3} ont un loyer`);
  }
  return out;
}
function controler2(dossier, v, lignes4, immos, RG) {
  const out = [];
  const add = (niveau, etape2, titre, detail2, aller2) => out.push({ niveau, etape: etape2, titre, detail: detail2, ...aller2 ? { aller: aller2 } : {} });
  const S = RG.seuils, ST = RG.seuilsTexte, A = RG.cases["2033-A"];
  const vide7 = (x) => x === null || x === void 0 || x === "";
  if (RG.approximatif) add("verifier", 6, "Règles fiscales de l'année", `Règles de ${RG.millesime} utilisées pour ${Number.isInteger(RG.anneeDemandee) ? RG.anneeDemandee : "cette année"} : à vérifier. Les formulaires et les seuils de cette année ne sont pas encore intégrés à l'appli : contrôlez chaque case avec les formulaires officiels de l'année (ou mettez l'appli à jour) avant de déclarer.`);
  const aRevoir = (dossier.journal || []).filter((l) => l.aRevoir === true).length;
  if (aRevoir) add("verifier", 5, "Lignes à revoir", `${aRevoir} ligne${aRevoir > 1 ? "s sont marquées" : " est marquée"} « À revoir plus tard » dans vos recettes et dépenses. Revenez-y, puis décochez la case.`);
  const pb = (dossier.penseBete || []).filter((x) => !x.fait && x.texte);
  if (pb.length) add("verifier", 6, "Pense-bête", `${pb.length} point${pb.length > 1 ? "s" : ""} de votre pense-bête ${pb.length > 1 ? "ne sont pas cochés" : "n'est pas coché"} : ${pb.slice(0, 3).map((x) => `« ${x.texte} »`).join(", ")}${pb.length > 3 ? "…" : ""}. Vérifiez-les dans Ma boîte à outils, Pense-bête.`, "pense-bete");
  const F2 = dossier.foyer;
  const avecMontant = lignes4.filter((l) => l.montant !== "" && l.montant !== null && l.montant !== void 0);
  const autres = F2.autresRevenus;
  const rec = v.recettes12, partiel = rec > v.recettesExactes;
  const recTxt = partiel ? `${fmt(v.recettes)}, soit ${fmt(rec)} une fois ramenées à 12 mois (la règle pour un logement acheté dans l'année)` : rec > S.lmp && v.recettes <= S.lmp ? `${rec.toFixed(2).replace(".", ",")} €` : fmt(v.recettes);
  if (rec > S.lmp && autres !== null && rec > autres) {
    add("alerte", 6, "Statut de loueur professionnel", `Recettes de ${recTxt} : au-dessus de ${ST.lmp} et des autres revenus d'activité du foyer. Le statut LMP change les cotisations sociales et le régime des plus-values : faites-vous accompagner avant de déclarer.`);
  } else if (rec > S.lmp && autres === null) {
    add("verifier", 1, "Statut de loueur professionnel", `Recettes de ${recTxt} : au-dessus de ${ST.lmp}. Indiquez les autres revenus d'activité du foyer pour savoir si vous restez LMNP.`);
  } else if (rec > S.lmp) {
    add("verifier", 1, "Statut de loueur professionnel", `Recettes de ${recTxt} : au-dessus de ${ST.lmp}, mais pas des autres revenus d'activité du foyer (${fmt(Number(autres))}). Vous restez LMNP. Vérifiez ce montant : s'il baisse, vous pouvez passer loueur professionnel.`);
  } else if (rec > S.alerte) {
    add("verifier", 1, "Statut de loueur professionnel", `Recettes de ${recTxt} : proches du seuil de ${ST.lmp}.`);
  } else add("ok", 1, "Statut de loueur professionnel", `Recettes de ${fmt(v.recettes)} : LMNP.`);
  if (v.recettesExactes > S.reelNormal) add("alerte", 6, "Régime réel normal", `Recettes de ${fmt(v.recettes)} : au-delà de ${ST.reelNormal}, vous pouvez relever du régime réel normal, avec d'autres formulaires (2050 et suivants). L'appli ne gère pas ce cas : faites-vous accompagner.`);
  else if (v.p232 > S.tableau2033E) add("alerte", 6, "Tableau 2033-E", `Chiffre d'affaires de ${fmt(v.p232)} : au-delà de ${ST.tableau2033E}, le tableau 2033-E (valeur ajoutée) est à remplir. L'appli ne le calcule pas encore : faites-vous accompagner.`);
  const cd = dossier.bien?.courteDuree;
  const recCD = v.recettesExactes;
  if (cd === "oui" && recCD > S.cotisations) add("alerte", 1, "Location de courte durée", `Recettes de ${fmt(v.recettes)} en courte durée : au-delà de ${ST.cotisations}, vous relevez des cotisations sociales des indépendants et de lignes spéciales de la déclaration. L'appli ne gère pas encore ce cas : faites-vous accompagner.`);
  else if (cd !== "oui" && cd !== "non" && recCD > S.cotisations) add("alerte", 1, "Type de location", `Recettes de ${fmt(v.recettes)} : indiquez à l'étape 1 si vous louez à la nuitée ou à la semaine. Au-delà de ${ST.cotisations} en courte durée, la déclaration change.`);
  else if (cd !== "oui" && cd !== "non") add("verifier", 1, "Type de location", `Indiquez à l'étape 1 si vous louez à la nuitée ou à la semaine (courte durée) : cela change la déclaration au-delà de ${ST.cotisations}.`);
  const n = (f) => avecMontant.filter(f).length;
  const sansCat = n((l) => !l.categorie || !CAT[l.categorie]);
  add(sansCat ? "alerte" : "ok", 5, "Lignes sans catégorie", sansCat ? `${sansCat} ligne${sansCat > 1 ? "s ont" : " a"} un montant mais pas de catégorie.` : "Aucune.");
  const sansDate = n((l) => !l.d);
  add(sansDate ? "alerte" : "ok", 5, "Lignes sans date valable", sansDate ? `${sansDate} ligne${sansDate > 1 ? "s" : ""} sans date lisible, non comptée${sansDate > 1 ? "s" : ""}.` : "Aucune.");
  const hors = lignes4.filter((l) => l.d && !l.dansExercice);
  add(hors.length ? "alerte" : "ok", 5, "Dates hors de l'année", hors.length ? `${hors.length} ligne${hors.length > 1 ? "s" : ""} d'une autre année que ${v.annee}, non comptée${hors.length > 1 ? "s" : ""}.` : "Aucune.");
  const illisibles = n((l) => !l.montantLisible);
  add(illisibles ? "alerte" : "ok", 5, "Montants illisibles", illisibles ? `${illisibles} montant${illisibles > 1 ? "s" : ""} à ressaisir en chiffres.` : "Aucun.");
  const negatifs = lignes4.filter((l) => Number(l.montant) < 0 && l.categorie !== "depot_garantie").length;
  add(negatifs ? "verifier" : "ok", 5, "Montants négatifs", negatifs ? `${negatifs} montant${negatifs > 1 ? "s" : ""} en négatif. C'est normal seulement pour un remboursement reçu ou un trop-perçu de charges rendu au locataire.` : "Aucun.");
  const sansJustif = n(pieceManquante);
  add(sansJustif ? "verifier" : "ok", 5, "Justificatifs", sansJustif ? `${sansJustif} ligne${sansJustif > 1 ? "s" : ""} sans justificatif. Les pièces se gardent 6 ans.` : "Aucune ligne sans justificatif.");
  const na = nonAttribues(dossier);
  if (na.lignes || na.biens) add("verifier", na.lignes ? 5 : 3, "Logement de chaque ligne", `Sans logement : ${[na.lignes ? pl(na.lignes, "ligne du journal", "lignes du journal") : "", na.biens ? pl(na.biens, "bien", "biens") : ""].filter(Boolean).join(" et ")}. La liasse reste juste, mais le détail par logement est incomplet.`);
  const parMois = {};
  for (const l of lignes4) if (l.dansExercice && l.categorie === "loyers" && Number(l.montant) > 0) {
    const m = typeof l.mois === "string" ? l.mois.slice(0, 4) === String(dossier.annee) ? Number(l.mois.slice(5, 7)) : null : l.d.m;
    if (m === null) continue;
    const k2 = `${(dossier.logements || []).length > 1 ? l.logement || "" : ""}|${m}`;
    parMois[k2] = (parMois[k2] || 0) + 1;
  }
  const doublons3 = Object.entries(parMois).filter(([, n2]) => n2 > 1).map(([k2]) => Number(k2.split("|")[1]));
  if (doublons3.length) add("verifier", 5, "Deux loyers le même mois", `Mois concernés : ${[...new Set(doublons3)].sort((a, b) => a - b).map((m) => ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][m - 1]).join(", ")}. Normal pour une colocation, un loyer payé d'avance (à noter à l'étape 2, « Loyers perçus d'avance » au 31 décembre), une régularisation ou un rattrapage ; sinon, supprimez le doublon.`);
  for (const id of ["loyers", "alur", "alur_utilise", "non_deductible", "achat_amortissable"]) {
    const t = Number(v.totCat?.[id]) || 0;
    if (t < 0) add("alerte", 5, "Total négatif", `« ${CATEGORIES.find((c) => c.id === id)?.label || id} » : total de ${fmt(t)} sur l'année. Un total négatif fausserait la liasse : corrigez les lignes de cette catégorie (un avoir se saisit dans la catégorie de la dépense qu'il rembourse).`);
  }
  const aRecevoir = arrondi((dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === "string" && q.mois.slice(0, 4) === String(dossier.annee)).reduce((t, q) => t + Number(q.aRecevoir), 0));
  const cloClientsSaisi = !(dossier.cloture?.clients === null || dossier.cloture?.clients === void 0 || dossier.cloture?.clients === "");
  if (aRecevoir > 0 && v.clo.clients < aRecevoir) add("verifier", 2, "Loyers à recevoir", `Des loyers de ${dossier.annee} ont été payés l'année suivante (${fmt(aRecevoir)}). Ils comptent pour ${dossier.annee} : ajoutez-les à l'étape 2, dans « Loyers à recevoir » au 31 décembre (case ${A.actif.clients[0]}), où il y a ${fmt(v.clo.clients)} pour l'instant.`);
  if (v.ouv.clients > 0 && !cloClientsSaisi) add("verifier", 2, "Loyers à recevoir du 1er janvier", `Au 1er janvier, ${fmt(v.ouv.clients)} de loyers restaient à recevoir. S'ils ont été encaissés pendant l'année, indiquez à l'étape 2 le montant à recevoir au 31 décembre (0 s'il ne reste rien) : sinon ils seraient comptés deux fois.`);
  const vues = /* @__PURE__ */ new Map();
  for (const l of lignes4) if (l.dansExercice && CAT[l.categorie]?.type === "charge" && Number(l.montant) > 0) {
    const k2 = [l.date, l.categorie, Number(l.montant), String(l.libelle || "").trim().toLowerCase(), l.logement || ""].join("|");
    vues.set(k2, (vues.get(k2) || 0) + 1);
  }
  const doubles = [...vues.entries()].filter(([, n2]) => n2 > 1).map(([k2]) => k2.split("|"));
  if (doubles.length) add("verifier", 5, "Dépense en double ?", `${doubles.slice(0, 3).map(([date2, , m, lib2]) => `« ${lib2 || "sans libellé"} » du ${date2.split("-").reverse().join("/")} (${fmt(Number(m))})`).join(" ; ")} : saisie deux fois à l'identique. Supprimez la ligne en trop, sauf si vous avez bien payé deux fois.`);
  const loyers = moisSansLoyer(dossier, v, lignes4, immos);
  add(loyers.length ? "verifier" : "ok", 5, "Loyers des 12 mois", loyers.length ? `${loyers.join(" ; ")}. C'est normal si le logement était vide les autres mois.` : v.moisActivite < 12 ? "Chaque mois depuis le début de la location a un loyer." : "Les 12 mois ont un loyer.");
  add(dossier.saisieFinie === true ? "ok" : "verifier", 5, "Saisie de l'année", dossier.saisieFinie === true ? "Vous avez indiqué avoir tout saisi." : "Quand tous les loyers et toutes les dépenses de l'année sont notés, confirmez-le en bas de l'étape 5.");
  add(v.totCat.taxe_fonciere ? "ok" : "verifier", 5, "Taxe foncière", v.totCat.taxe_fonciere ? `Saisie : ${fmt(v.totCat.taxe_fonciere)}.` : "Pas encore saisie. L'avis arrive en septembre dans l'espace particulier.");
  add(v.c243 ? "ok" : "verifier", 5, "CFE", v.c243 ? `Saisie : ${fmt(v.c243)}.` : "Pas encore saisie. L'avis est dans l'espace professionnel en novembre (exonération possible la première année).");
  const seuil = S.immo;
  const gros = lignes4.filter((l) => l.dansExercice && l.categorie === "petit_equipement" && Number(l.montant) > seuil).length;
  add(gros ? "verifier" : "ok", 5, `Petit équipement de plus de ${ST.immo}`, gros ? `${pl(gros, "ligne", "lignes")} : un objet de plus de ${ST.immo} s'amortit. Normal si la ligne regroupe plusieurs petits achats.` : "Rien à signaler.");
  const apports = arrondi(immos.filter((i) => i.statut === "acquis" && i.dejaPossede).reduce((t, i) => t + (Number(i.valeur) || 0), 0));
  const jImmo = arrondi(v.totCat.achat_amortissable), achats = v.acq - apports;
  const nAcquis = immos.filter((i) => i.statut === "acquis").length;
  const tolerance = Math.max(1, Math.ceil(nAcquis / 2));
  const ecartImmo = Math.abs(jImmo - achats) > tolerance, manqueAuJournal = ecartImmo && achats > jImmo;
  add(ecartImmo ? "alerte" : "ok", manqueAuJournal ? 5 : 3, "Achats amortissables reportés", `Journal : ${fmt(jImmo)} · biens acquis dans l'année : ${fmt(achats)}${apports ? ` (plus ${fmt(apports)} déjà à vous avant)` : ""}. ${ecartImmo || jImmo === achats ? "Les deux doivent être égaux." : "Égaux, à l'arrondi près."}${!ecartImmo ? "" : manqueAuJournal ? (jImmo > 0 ? " Complétez les achats notés à l'étape 5 (« Gros achat »), ou" : " Notez l'achat à l'étape 5 (« Gros achat »), ou") + " corrigez la valeur ou la date du bien à l'étape 3. Si le bien était déjà à vous, cochez « Déjà à vous avant » à l'étape 3." : " Ajoutez le bien s'il manque à l'étape 3, ou corrigez le montant qui est faux."}`);
  const immoKO = immos.filter((i) => i.problemes.length);
  const commence = lignes4.length > 0;
  if (!immos.length) add(commence ? "alerte" : "verifier", 3, "Biens amortis", "Aucun bien n'est saisi : le logement et les meubles ne sont pas amortis, et vous paieriez trop d'impôt. Ajoutez-les à l'étape 3.");
  else add(immoKO.length ? "alerte" : "ok", 3, "Biens amortis", immoKO.length ? `${pl(immoKO.length, "bien", "biens")} à corriger : ${immoKO.slice(0, 5).map((i) => `${i.designation || "sans nom"} (${i.problemes[0]})`).join(" ; ")}.` : "Tous les biens sont complets.");
  if (immos.length && !immos.some((i) => i.poste === "constructions")) add("verifier", 3, "Logement absent des biens", "Vos biens ne comptent aucune construction : le logement n'est pas amorti. Normal seulement si vous n'en êtes pas propriétaire (sous-location).");
  else if (immos.length && !immos.some((i) => i.poste === "terrains")) add("verifier", 3, "Part du terrain", "Aucun terrain parmi vos biens. Le terrain ne s'amortit pas, même pour un appartement : retirez sa part du prix du logement et ajoutez-la comme bien « Terrain ».");
  else {
    const L = dossier.logements || [];
    if (L.length > 1) for (const [i, l] of L.entries()) {
      const nom = l.adresse || `logement ${i + 1}`, siens = immos.filter((x) => x.logement === l.id);
      const loue = lignes4.some((x) => x.dansExercice && x.categorie === "loyers" && x.logement === l.id);
      if (loue && !siens.some((x) => x.poste === "constructions")) add("verifier", 3, "Logement absent des biens", `« ${nom} » a des loyers, mais aucune construction : il n'est pas amorti. Normal seulement si vous n'en êtes pas propriétaire (sous-location).`);
      else if (siens.some((x) => x.poste === "constructions") && !siens.some((x) => x.poste === "terrains")) add("verifier", 3, "Part du terrain", `« ${nom} » n'a pas de bien « Terrain ». Le terrain ne s'amortit pas : retirez sa part du prix du logement.`);
    }
    const T = immos.filter((x) => x.poste === "terrains").reduce((t, x) => t + (Number(x.valeur) || 0), 0), K2 = immos.filter((x) => x.poste === "constructions").reduce((t, x) => t + (Number(x.valeur) || 0), 0);
    if (immos.length && T > 0 && K2 > 0 && T < 0.05 * (T + K2)) add("verifier", 3, "Part du terrain", `Le terrain représente ${(100 * T / (T + K2)).toFixed(1).replace(".", ",")} % du prix : c'est très peu (souvent 10 à 20 %). L'amortissement du logement serait trop élevé.`);
  }
  const longues = immos.filter((i) => i.poste === "constructions" && i.duree > 100 || i.poste === "autres" && i.duree > 20);
  if (longues.length) add("verifier", 3, "Durée très longue", `${longues.slice(0, 3).map((i) => `« ${i.designation || "sans nom"} » : ${i.duree} ans`).join(" ; ")}. Vérifiez la durée : souvent 5 à 10 ans pour un meuble, 20 à 80 ans pour un logement.`);
  const cumuls = dossier.reprise.premierReel === true ? [] : immos.filter((i) => {
    const t = i.statut === "ancien" ? cumulTheorique(i, v.annee, dossier.bien?.debutActivite) : 0, f = Number(i.cumulDebut) || 0;
    return t > 0 && f > 0 && Math.abs(f - t) > Math.max(50, t * 0.1);
  });
  if (cumuls.length) add("verifier", 3, "Cumul d'amortissement inhabituel", `${cumuls.slice(0, 3).map((i) => `« ${i.designation || "sans nom"} » : ${fmt(Number(i.cumulDebut))} au lieu d'environ ${fmt(cumulTheorique(i, v.annee, dossier.bien?.debutActivite))}`).join(" ; ")}, d'après sa date et sa durée. Vérifiez la date, la durée et le cumul dans la liasse de l'an dernier.`);
  const courtes = immos.filter((i) => i.poste === "constructions" && i.duree > 0 && i.duree < 10);
  if (courtes.length) add("verifier", 3, "Durée d'un logement", `${courtes.slice(0, 3).map((i) => `« ${i.designation || "sans nom"} » : ${i.duree} ans`).join(" ; ")}. C'est très court pour un logement (souvent 20 à 50 ans selon la partie) : l'amortissement serait trop élevé.`);
  controlerPlafond2027(dossier, immos, add);
  const B = dossier.bien || {};
  const da = lireDate(B.debutActivite);
  if (B.debutActivite && (!da || da.a > v.annee)) add("alerte", 1, "Début d'activité", "Date de début d'activité illisible ou postérieure à l'année du dossier.");
  const avant = da ? immos.filter((i) => {
    const x = lireDate(i.miseEnService);
    return x && i.poste !== "terrains" && cle(x) < cle(da);
  }) : [];
  if (avant.length) add(da.a === v.annee ? "alerte" : "verifier", 3, "Amortissement avant la location", `La location commence le ${B.debutActivite.split("-").reverse().join("/")} (étape 1), mais ${avant.slice(0, 3).map((i) => `« ${i.designation || "sans nom"} »`).join(", ")} ${avant.length > 1 ? "sont amortis" : "est amorti"} depuis une date antérieure. Un bien s'amortit à partir de sa mise en location.${da.a === v.annee ? ` Mettez cette date comme date de mise en service, et cochez « Déjà à vous avant » si vous l'avez acheté avant ${v.annee}.` : " Vérifiez les deux dates."}`);
  const nEch = dossier.emprunt.mois.filter((m) => m.capital !== null && m.capital !== "").length;
  const aEmprunt = (Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0 || v.capRemb !== 0;
  const assPart = v.totCat.assurance_pret, ou = dossier.emprunt.ouAssurance;
  if (assPart && v.assurance) {
    if (ou !== "deux") add(ou === "part" || ou === "non" ? "alerte" : "verifier", 4, "Assurance du prêt comptée deux fois ?", `${fmt(v.assurance)} dans le tableau de l'étape 4 et ${fmt(assPart)} dans les dépenses de l'étape 5. C'est la même assurance ? Videz l'une des deux. Ce sont deux assurances ? Répondez « Les deux » à l'étape 4.`);
  } else if (ou === "part" && v.assurance) add("verifier", 4, "Assurance du prêt", `Vous avez répondu qu'elle est payée à part, mais le tableau de l'étape 4 contient ${fmt(v.assurance)}, déjà comptés. Videz cette colonne et ajoutez l'assurance à l'étape 5, ou répondez « Dans le tableau de ma banque ».`);
  else if (aEmprunt && (ou === "part" || ou === "deux")) add(assPart ? "ok" : "verifier", 5, "Assurance du prêt", assPart ? `Payée à part : ${fmt(assPart)}.` : "Vous avez répondu qu'elle est payée à part (étape 4), mais elle n'est pas encore dans vos dépenses : ajoutez-la à l'étape 5, catégorie « Assurance du prêt, payée à part ».");
  else if (aEmprunt && ou !== "non" && !v.assurance && !assPart) add("verifier", 4, "Assurance du prêt", "Aucune assurance n'est notée. Presque tous les prêts en ont une, et elle se déduit. Répondez à l'étape 4 : « Où est l'assurance de votre prêt ? ».");
  const sansDepart = aEmprunt && !((Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0);
  if (sansDepart) add(
    "alerte",
    4,
    "Emprunt sans capital de départ",
    `Des remboursements de capital (${fmt(v.capRemb)}) sont saisis, mais ni capital restant dû au 1er janvier (étape 2) ni emprunt débloqué cette année : indiquez-les, sinon l'emprunt devient négatif au bilan.`,
    vide7(dossier.emprunt.mois[0].capital) ? 4 : 2
  );
  else if (!aEmprunt && (v.interets || v.assurance)) add("verifier", 4, "Intérêts sans emprunt déclaré", `Des intérêts ou une assurance (${fmt(v.interets + v.assurance)}) sont déduits, mais aucun prêt n'est déclaré : indiquez le capital restant dû au 1er janvier (étape 2) ou l'emprunt débloqué cette année (étape 4), sinon la dette manque au bilan.`);
  else if (v.caution.etat === "sans_pret") add("verifier", 4, "Prêt", `Vous avez répondu : pas de prêt. Les ${fmt(v.caution.montant)} de la case ${A.passif.emprunts} de l'an dernier sont donc comptés comme la caution de votre locataire. Si c'est autre chose, relisez votre liasse.`);
  else if (!aEmprunt && !dossier.source?.annee) add(dossier.emprunt.aucun === true ? "ok" : "verifier", 4, "Prêt", dossier.emprunt.aucun === true ? "Vous avez répondu : pas de prêt." : "Avez-vous un prêt pour ce logement ? Répondez à l'étape 4 : les intérêts et l'assurance se déduisent, et la dette doit figurer au bilan.");
  else if (aEmprunt) {
    const complet = empruntFait(dossier);
    if (complet && !empruntFait(dossier, { strict: true })) add("verifier", 4, "Échéances de l'emprunt", `${nEch} mois sur 12 renseignés. Votre prêt s'est terminé, ou a commencé, en cours d'année ? C'est bon. Sinon, des échéances manquent : ajoutez-les.`);
    else add(complet ? "ok" : "verifier", 4, "Échéances de l'emprunt", complet ? "Toutes les échéances sont renseignées." : `${nEch} mois sur 12 renseignés.`);
    if (Number(F2.rembN1) > v.crd_reprise + 1) add("alerte", 4, "Capital à rembourser l'an prochain", `${fmt(Number(F2.rembN1))} à rembourser l'an prochain, plus que le capital restant dû au 31 décembre (${fmt(v.crd_reprise)}). Corrigez l'un des deux.`);
    const b = dossier.emprunt.crdBanque;
    if (v.crdCalcule < -1) add("alerte", 4, "Capital restant dû", "Le capital remboursé dépasse le capital dû au 1er janvier.");
    else if (b === null || b === "") add("verifier", 4, "Capital restant dû", `Calculé : ${fmt(v.crdCalcule)}. Saisissez le montant de la banque au 31/12 pour le contrôler.`);
    else if (v.caution.exces > 1 && v.caution.exces <= plafondCaution(dossier) && v.caution.etat !== "manuelle") add("verifier", 4, "Capital restant dû", v.caution.etat === "deduite" ? `La caution rendue (${fmt(v.caution.montant)}) est retirée de la case ${A.passif.emprunts}, mais il reste ${fmt(v.caution.exces)} de plus que chez votre banque. Une autre caution encore chez vous ? Rien à faire. Une partie gardée pour des réparations ? Notez à l'étape 5 la caution entière comme rendue, puis le montant gardé en « Autre recette ».` : `Votre liasse de l'an dernier indique ${fmt(v.caution.exces)} de plus que votre banque. C'est souvent la caution de votre locataire, comptée dans la case ${A.passif.emprunts} : dans ce cas, vous n'avez rien à faire. Sinon, relisez la case ${A.passif.emprunts} (étape 2) et vérifiez qu'il ne manque aucune échéance.`);
    else add(Math.abs(v.crdCalcule - Number(b)) > 1 ? "alerte" : "ok", 4, "Capital restant dû", `Calculé : ${fmt(v.crdCalcule)} · banque : ${fmt(Number(b))}.`);
  }
  const R = dossier.reprise;
  if (R.premierReel) add("ok", 2, "Premier exercice au réel", `Ouverture calculée depuis vos biens et votre emprunt : capital d'ouverture ${fmt(v.ouvCap)}.`);
  else {
    const ou2 = Number(R.brut) > 0 ? 3 : 2;
    const conseil = (egal2) => egal2 ? "" : " Vérifiez vos biens à l'étape 3, puis le chiffre recopié à l'étape 2.";
    const arr = (x) => x.ok && x.ecart ? ` Écart de ${fmt(Math.abs(x.ecart))}, dû aux arrondis : l'appli l'absorbe, vous n'avez rien à corriger.` : "";
    add(v.repBrut.ok ? "ok" : "alerte", ou2, "Reprise : valeur des biens", `Biens anciens : ${fmt(v.brut_deb)} · liasse précédente : ${fmt(Number(R.brut) || 0)}.${arr(v.repBrut)}${conseil(v.repBrut.ok)}`);
    add(v.repAmort.ok ? "ok" : "alerte", ou2, "Reprise : amortissements cumulés", `Biens : ${fmt(v.amo_deb)} · liasse précédente : ${fmt(Number(R.amort) || 0)}.${arr(v.repAmort)}${conseil(v.repAmort.ok)}`);
    if (!(Number(R.brut) > 0) && !dossier.source?.annee) add(commence ? "alerte" : "verifier", 2, "Liasse de l'an dernier", R.premierReel === false ? "Vous avez répondu que vous aviez une liasse au réel l'an dernier, mais la valeur des biens (case 028) n'est pas recopiée." : "Aviez-vous une liasse au régime réel l'an dernier ? Répondez en haut de l'étape 2 : le bilan de départ en dépend.");
  }
  if (v.ecart_ouv !== 0 && v.ouv_ok) add("verifier", 2, "Reprise : écart d'arrondi de la liasse précédente", `Écart de ${fmt(v.ecart_ouv)} entre l'actif et le passif de la liasse précédente, dû à ses arrondis à l'euro : il est absorbé dans le capital (case ${A.passif.capital}). Vérifiez seulement que vous avez bien recopié chaque case.`);
  else add(v.ouv_ok ? "ok" : "alerte", 2, "Reprise : bilan d'ouverture équilibré", `Écart : ${fmt(v.ecart_ouv)} (actif ${R.premierReel ? "au 1er janvier" : "de la liasse précédente"} − passif). Un compte bancaire ou une dette de la liasse précédente se saisit à l'étape 2, « Autres postes du bilan ».`);
  for (const [k2, quoi, effet] of [
    ["fournisseurs", "de factures restaient à payer", "la dépense serait comptée deux fois"],
    ["pca", "de loyers étaient perçus d'avance", "ces loyers ne seraient jamais comptés"],
    ["cca", "de charges étaient payées d'avance", "cette dépense ne serait jamais comptée"]
  ]) {
    const x = dossier.cloture?.[k2];
    if (v.ouv[k2] > 0 && vide7(x)) add("verifier", 2, `${POSTES_BILAN.find((p3) => p3.cle === k2).label} au 1er janvier`, `Au 1er janvier, ${fmt(v.ouv[k2])} ${quoi}. Indiquez à l'étape 2 ce qu'il en reste au 31 décembre (0 s'il ne reste rien) : sinon ${effet}.`);
  }
  if (R.premierReel && (Number(R.ard) > 0 || nettoyerDeficits(R.deficits, v.annee).length)) add("verifier", 2, "Reports de la période avant le réel", "C'est votre première année au réel : le micro-BIC ne laisse ni déficit ni amortissement à reporter. Videz ces cases, sauf si vous étiez déjà passé au réel auparavant.");
  if (v.dette_lt === null) add("verifier", 4, "Capital à rembourser l'an prochain", `Non renseigné : la case ${A.passif.dettesPlusUnAn} du bilan (dettes à plus d'un an) reste à compléter. Le chiffre est dans le tableau d'amortissement de la banque.`);
  add(v.ecart === 0 ? "ok" : "alerte", 6, "Bilan de clôture équilibré", `Actif ${fmt(v.actif)} · passif ${fmt(v.passif)}.`);
  if (vide7(dossier.cloture?.dispo) && (v.ouv.dispo !== 0 || v.p232 > 0)) add(v.ouv.dispo !== 0 ? "alerte" : "verifier", 6, "Banque au 31 décembre", "Indiquez le solde du compte bancaire de la location au 31 décembre (étape 2, « Autres postes du bilan »). Sans ce solde, le bilan reprend celui du 1er janvier et les prélèvements sont faux. Si vous n'avez pas de compte dédié, saisissez 0.", 2);
  const neg = POSTES_BILAN.filter((p3) => v.clo[p3.cle] < 0 || v.ouv[p3.cle] < 0);
  if (neg.length) add("alerte", 6, "Montant négatif au bilan", `${neg.map((p3) => p3.label).join(", ")} : un montant du bilan ne peut pas être négatif. Un compte bancaire à découvert est une dette envers la banque : l'appli ne gère pas encore ce cas, faites-vous accompagner (ou indiquez 0 si le découvert était passager).`);
  const poche = -v.prelev - apports;
  if (v.prelev < 0) add(poche > 0 && (v.clo.dispo > 0 || v.ouv.dispo > 0) ? "verifier" : "ok", 6, "Apport de l'exploitant", poche > 0 ? `Les loyers n'ont pas couvert toutes les dépenses${achats > 0 ? ", les achats" : ""} et le prêt : vous avez complété de votre poche, pour ${fmt(poche)}. Si ce n'est pas le cas, vérifiez le solde bancaire et les autres postes au 31 décembre.` : `Des biens qui étaient à vous entrent dans la location, pour ${fmt(apports)} : c'est un apport.`);
  else if (v.prelev > v.p232 + Math.max(0, -v.remb)) add("verifier", 6, "Prélèvements de l'exploitant", `Prélèvements de ${fmt(v.prelev)}, plus que les loyers de l'année : vérifiez le solde bancaire et les autres postes au 31 décembre.`);
  const K = v.caution, c156 = `case ${A.passif.emprunts}`;
  if (K.ambigu) add("verifier", 5, "Caution reçue puis rendue", `Vous avez noté une caution reçue, puis une caution rendue la même année. L'appli suppose que c'est la même. Celle qui a été rendue était au locataire d'avant ? Donnez à son départ une date plus ancienne que l'arrivée du nouveau : la ${c156} se corrigera.`);
  if (K.etat === "recue") add("ok", 5, "Caution du locataire", `Caution reçue : ${fmt(K.montant)}, ajoutés à la ${c156} du bilan.`);
  else if (K.etat === "trop_rendue") add("verifier", 5, "Caution du locataire", `Caution rendue : ${fmt(K.montant)}, mais le bilan n'en comptait que ${fmt(K.compte)} : seuls ces ${fmt(K.compte)} sont retirés. Vérifiez le montant rendu.`);
  else if (K.etat === "rendue") add((dossier.logements || []).length > 1 ? "verifier" : "ok", 5, "Caution du locataire", `Caution rendue : ${fmt(K.montant)}, retirés du bilan.${(dossier.logements || []).length > 1 ? " Vous avez plusieurs logements : vérifiez que c'est bien la caution de ce locataire qui y était comptée." : ""}`);
  else if (K.etat === "deduite") add((dossier.logements || []).length > 1 ? "verifier" : "ok", 5, "Caution du locataire", `Caution rendue : ${fmt(K.montant)}, retirés de la ${c156}, où votre liasse de l'an dernier les comptait.${(dossier.logements || []).length > 1 ? " Vous avez plusieurs logements : vérifiez que c'est bien la caution de ce locataire qui y était comptée." : ""}`);
  else if (K.etat === "absente") add(K.exces > 1 ? "verifier" : "ok", 5, "Caution du locataire", K.exces > 1 ? `Caution rendue : ${fmt(K.montant)}, mais votre liasse de l'an dernier ne compte que ${fmt(K.exces)} de plus que votre banque. Rien n'est retiré de la ${c156} : vérifiez le montant rendu et le tableau de la banque.` : `Caution rendue : ${fmt(K.montant)}. Votre liasse de l'an dernier ne la comptait pas dans la ${c156} : rien à retirer.`);
  else if (K.etat === "a_confirmer" && pretADemander(dossier)) add("alerte", 4, "Caution ou prêt", `Caution rendue : ${fmt(K.montant)}. La ${c156} de l'an dernier est-elle un prêt, ou la caution de votre locataire ? Répondez à « Avez-vous un prêt pour ce logement ? » (étape 4).`);
  else if (K.etat === "a_confirmer") add("alerte", 4, "Caution rendue", `Caution rendue : ${fmt(K.montant)}. Pour savoir si votre liasse de l'an dernier la comptait dans la ${c156}, il faut les 12 mois du prêt et le capital restant dû au 31 décembre selon la banque (étape 4).`);
  else if (K.etat === "manuelle" && (K.exces > 1 || cautionSansPret(dossier))) add("alerte", 2, "Caution au 31 décembre", `La caution au 31 décembre (${fmt(v.clo.depot)}) a été tapée à la main à l'étape 2, alors que la ${c156} de l'an dernier la contient déjà${K.exces > 1 ? ` (${fmt(K.exces)} de plus que votre banque)` : ""} : elle serait comptée deux fois, ou pas retirée. Videz cette case : l'appli la calcule toute seule.`);
  else if (K.etat === "manuelle" && K.exces === null && !R.premierReel && Number(R.emprunt) > 0 && !(v.ouv.depot > 0)) add("verifier", 2, "Caution au 31 décembre", `La caution au 31 décembre (${fmt(v.clo.depot)}) a été tapée à la main à l'étape 2. La ${c156} de l'an dernier la comptait peut-être déjà : videz cette case, l'appli la calcule toute seule.`);
  else if (K.etat === "manuelle") {
    const mv = lignes4.filter((l) => l.dansExercice && l.categorie === "depot_garantie" && Number(l.montant));
    const mouvements = eur2(mv.reduce((t, l) => t + cts2(l.montant), 0)), attendu = v.ouv.depot + mouvements;
    if (mv.length && Math.abs(attendu - v.clo.depot) > 1) add("verifier", 6, "Caution au 31 décembre", `${fmt(v.ouv.depot)} au 1er janvier et ${fmt(mouvements)} de mouvements donnent ${fmt(attendu)}, mais ${fmt(v.clo.depot)} est indiqué au 31 décembre. Une caution rendue se note en négatif au journal.`, 2);
  }
  if (v.ard_fin > 0 && v.rf > 0 && !v.r318) add("ok", 6, "Amortissements encore de côté", `${fmt(v.ard_fin)} restent de côté alors que l'année est bénéficiaire : ils ne se déduisent que dans la limite des loyers moins les charges du logement. Ils serviront les années suivantes.`);
  if (v.r318 + v.ard_use > 0) add("verifier", 6, "Amortissements limités (art. 39 C)", `${v.plaf <= 0 ? "Vos charges dépassent déjà vos loyers : aucun amortissement ne se déduit cette année, il est gardé pour plus tard." : `Limite de l'année ${fmt(v.plaf)}`} · non déduits cette année ${fmt(v.r318)} · amortissements reportés utilisés ${fmt(v.ard_use)}${v.alur_use ? ` · fonds ALUR utilisé ${fmt(v.alur_use)}` : ""}. Gardez l'état de suivi.`);
  add(v.rf < 0 ? "verifier" : "ok", 6, "Résultat fiscal", v.rf < 0 ? `Déficit de ${fmt(-v.rf)} : reportable 10 ans sur les seuls bénéfices de location meublée non professionnelle.` : `Bénéfice de ${fmt(v.rf)}.`);
  add(dossier.optionSuperSimplifiee === null ? "verifier" : "ok", 1, "Comptabilité super-simplifiée", dossier.optionSuperSimplifiee === null ? "Répondez à l'étape 1. La réponse est en haut à droite de votre 2031 de l'an dernier, case « Option pour la comptabilité super-simplifiée »." : `Option : ${dossier.optionSuperSimplifiee ? "oui" : "non"}.`);
  if (v.dette_lt !== null) add("ok", 4, "Capital à rembourser l'an prochain", aEmprunt ? "Renseigné." : "Sans objet.");
  const aCompleter = lignes4.filter((l) => l.categorie && (l.montant === null || l.montant === "" || l.montant === void 0) && (!l.d || l.dansExercice)).length;
  add(aCompleter ? "verifier" : "ok", 5, "Montants à compléter", aCompleter ? `${aCompleter} ligne${aCompleter > 1 ? "s" : ""} sans montant, à compléter quand la facture arrive.` : "Aucun.");
  add(v.totCat.pno ? "ok" : "verifier", 5, "Assurance propriétaire non occupant", v.totCat.pno ? `Saisie : ${fmt(v.totCat.pno)}.` : "Pas encore saisie. Une échéance par an en général.");
  const recsKO = (dossier.recurrences || []).filter((r) => r && probleme(r)).length;
  if ((dossier.recurrences || []).length) add(recsKO ? "verifier" : "ok", 5, "Récurrences à corriger", recsKO ? `${recsKO} récurrence${recsKO > 1 ? "s" : ""} à corriger dans l'écran Récurrences. Sinon, les lignes risquent de ne pas être créées.` : "Toutes les récurrences sont complètes.", "recurrences");
  const alurUtilise = arrondi(v.totCat.alur_utilise), alurDispo = (Number(R.alur) || 0) + arrondi(v.totCat.alur);
  add(
    alurUtilise > alurDispo ? "alerte" : v.alur_use > 0 ? "verifier" : "ok",
    5,
    "Fonds travaux ALUR",
    alurUtilise > alurDispo ? `Utilisation déclarée (${fmt(alurUtilise)}) supérieure aux cotisations réintégrées (${fmt(alurDispo)}).` : v.alur_use > 0 ? `Déduction de ${fmt(v.alur_use)} (décompte du syndic à conserver). Cumul restant : ${fmt(v.alur_fin)}.` : `Cumul réintégré non utilisé : ${fmt(v.alur_fin)}.`
  );
  const listeDef = nettoyerDeficits(R.deficits, v.annee);
  const ancienTotal = Number(R.deficit) || 0;
  if (!listeDef.length && ancienTotal > 0) add("alerte", 2, "Déficits antérieurs à ventiler", `Ce dossier indique ${fmt(ancienTotal)} de déficits sans leur année d'origine. Saisissez-les année par année (étape 2) : un déficit de plus de 10 ans est perdu.`);
  else if (!listeDef.length) add("ok", 2, "Déficits antérieurs", "Aucun déficit antérieur.");
  else {
    const D = v.defs;
    add("ok", 2, "Déficits antérieurs", `${fmt(D.totalUtilisable)} utilisables cette année, par année d'origine. Imputés cette année : ${fmt(D.impute)}.`);
    if (D.perimes.length) add("verifier", 2, "Déficits périmés", `${D.perimes.map((l) => `${l.annee} (${fmt(l.montant)})`).join(", ")} : plus de 10 ans, ils ne sont plus déductibles. Ne les reportez plus sur la déclaration de revenus.`);
    if (D.perdusFinAnnee > 0) add("verifier", 6, "Déficits perdus à la fin de l'année", `${fmt(D.perdusFinAnnee)} de déficits arrivent à leurs 10 ans et ne pourront plus servir l'an prochain.`);
  }
  const G = dossier.gestion || {};
  if (G.bailType === "Bail mobilité") add(G.chargesMode === "Provision" || Number(G.depot) > 0 ? "verifier" : "ok", 1, "Bail mobilité", "Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit. Vérifiez dans Locataire et bail.", "reglages");
  if (dossier.source && dossier.source.annee) add("ok", 2, "Reprise à jour", `Soldes repris du dossier ${dossier.source.annee}${dossier.source.date ? " le " + String(dossier.source.date).split("-").reverse().join("/") : ""}. Si ce dossier a été corrigé depuis : écran Année suivante, « Mettre à jour les soldes d'ouverture ».`);
  add(autres === null ? "verifier" : "ok", 1, "Revenus d'activité du foyer", autres === null ? "À indiquer avant de déclarer : l'appli vérifie ainsi que vous restez loueur non professionnel." : "Renseignés.");
  return out;
}
function etatDossier(controles) {
  if (controles.some((c) => c.niveau === "alerte")) return "bloquant";
  if (controles.some((c) => c.niveau === "verifier")) return "a_revoir";
  return "pret";
}
function exercice(dossier) {
  const an2 = dossier.annee;
  const da = lireDate(dossier.bien?.debutActivite);
  const dd = (x) => `${String(x.j).padStart(2, "0")}/${String(x.m).padStart(2, "0")}/${x.a}`;
  const mois2 = (x) => {
    const nj = new Date(Date.UTC(x.a, x.m, 0)).getUTCDate();
    return Math.max(1, Math.round(12 - x.m + (nj - x.j + 1) / nj));
  };
  if (da && da.a === an2) return { ouvert: dd(da), clos: `31/12/${an2}`, mois: mois2(da), moisPrec: null };
  return { ouvert: `01/01/${an2}`, clos: `31/12/${an2}`, mois: 12, moisPrec: da && da.a === an2 - 1 ? mois2(da) : 12 };
}
function liasse(dossier, v, RG) {
  const L = [];
  const A = RG.cases["2033-A"], Ba = A.actif, Bp = A.passif, CR = RG.cases["2033-B"], IM = RG.cases["2033-C"];
  const L31 = RG.cases["2031"], K2042 = RG.codes2042, ST = RG.seuilsTexte;
  const add = (form, c, label, valeur2, aide = "") => L.push({ form, case: c, label, valeur: valeur2, aide });
  const pos = (x) => Math.max(0, x), neg = (x) => Math.max(0, -x);
  const p3 = v.poste, pc = v.poste2033C;
  const R0 = dossier.reprise || {};
  const B = dossier.bien || {};
  add("En-tête", "", "SIRET", B.siret || "—");
  const ex = exercice(dossier);
  add("En-tête", "", "Exercice ouvert le", ex.ouvert);
  add("En-tête", "", "Exercice clos le", ex.clos);
  add(
    "En-tête",
    "",
    "Durée de l'exercice / de l'exercice précédent (en mois)",
    `${ex.mois} / ${ex.moisPrec ?? "—"}`,
    ex.moisPrec === null ? "Premier exercice : pas d'exercice précédent." : ex.moisPrec < 12 ? "L'exercice précédent était le premier : il a duré moins de 12 mois." : ""
  );
  add("2033-B", CR.impotRevenu, "Formulaire déposé au titre de l'impôt sur le revenu", "Cocher", RG.notes.impotRevenu);
  add("2033-B", CR.productionServices, "Production vendue — services", v.p218, (v.varProduits ? `Loyers encaissés, corrigés des loyers à recevoir et perçus d'avance au 31/12 (${v.varProduits > 0 ? "+" : ""}${fmt(v.varProduits)}). ` : "") + "Vos loyers et les charges refacturées.");
  add("2033-B", CR.autresProduits, "Autres produits", v.p230);
  add("2033-B", CR.totalProduits, "Total des produits d'exploitation", v.p232);
  add("2033-B", CR.chargesExternes, "Autres charges externes", v.c242, "Copropriété, assurances, entretien, petit équipement, frais…");
  add("2033-B", CR.impots, "Impôts, taxes et versements assimilés", v.c244, "Taxe foncière et CFE.");
  add("2033-B", CR.dontCfe, "dont CFE", v.c243, `Le détail de la CFE, déjà comptée en ${CR.impots}.`);
  add("2033-B", CR.dotations, "Dotations aux amortissements", v.c254, "La part de l'année du prix du logement et des meubles.");
  add("2033-B", CR.totalCharges, "Total des charges d'exploitation", v.c264);
  add("2033-B", CR.resultatExploitation, "Résultat d'exploitation", v.r270, "Avec le signe moins si négatif.");
  add("2033-B", CR.chargesFinancieres, "Charges financières", v.c294, "Les intérêts de l'emprunt.");
  add("2033-B", CR.resultat, "Bénéfice ou perte", v.r310, "Avec le signe moins si c'est une perte.");
  add("2033-B", CR.beneficeComptable, "Report du bénéfice comptable", pos(v.r310));
  add("2033-B", CR.deficitComptable, "Report du déficit comptable", neg(v.r310));
  add("2033-B", CR.amortissementsNonDeductibles, "Amortissements non déductibles", v.r318, "Les amortissements se déduisent dans la limite des loyers moins les charges du logement : la part en trop est mise de côté pour les années suivantes.");
  const det330 = [v.r330 ? `fonds travaux ALUR et charges non déductibles ${fmt(v.r330)}` : "", v.rf < 0 ? `« Déficit LMNP non soumis aux CS » ${fmt(-v.rf)}` : ""].filter(Boolean).join(" ; ");
  const det350 = [v.ard_use ? `amortissements mis de côté les années précédentes ${fmt(v.ard_use)}` : "", v.alur_use ? `fonds ALUR utilisé ${fmt(v.alur_use)}` : "", v.rf > 0 ? `« Résultat LMNP non soumis aux CS » ${fmt(v.rf)}` : ""].filter(Boolean).join(" ; ");
  add("2033-B", CR.diversAReintegrer, "Divers à réintégrer", v.c330, det330 ? `Détail à saisir ligne par ligne : ${det330}.` : "");
  add("2033-B", CR.diversADeduire, "Divers à déduire", v.c350, det350 ? `Détail à saisir ligne par ligne : ${det350}. Le résultat de la location passe ensuite par le 2031 bis (cadre I) et votre déclaration de revenus.` : "");
  add("2033-B", CR.rfAvantBenefice, "Résultat fiscal avant imputation des déficits — bénéfice", 0, `Reste à 0 : le résultat de la location meublée non professionnelle est sorti en case ${CR.diversADeduire} ou ${CR.diversAReintegrer} (notice 2033-NOT-SD).`);
  add("2033-B", CR.rfAvantDeficit, "Résultat fiscal avant imputation des déficits — déficit", 0);
  add("2033-B", CR.rfApresBenefice, "Résultat fiscal après imputation des déficits — bénéfice", 0, "Reste à 0 : les déficits LMNP antérieurs se déduisent sur la déclaration de revenus.");
  add("2033-B", CR.rfApresDeficit, "Résultat fiscal après imputation des déficits — déficit", 0);
  add("2033-A", "", "Bilan simplifié", "À remplir", `Facultatif si vos recettes de l'année précédente ne dépassent pas ${dossier.annee < 2026 ? "61 000 €" : ST.bilanFacultatif} HT (notice 2033-NOT-SD) : les 2033-B à E restent obligatoires. Si vous ne le remplissez pas, reportez vos prélèvements et apports au cadre H du 2031 bis. Le remplir ne coûte rien et garde le suivi propre.`);
  add("2033-A", Ba.corporelles[0], "Immobilisations corporelles — brut (colonne 1)", v.brut_fin);
  add("2033-A", Ba.corporelles[1], "Immobilisations corporelles — amortissements (colonne 2)", v.amo_fin);
  add("2033-A", "", "Immobilisations corporelles — net (colonne 3)", v.imm_net, "Colonne 1 moins colonne 2.");
  add("2033-A", Ba.totalI[0], "Total I — brut", v.brut_fin);
  add("2033-A", Ba.totalI[1], "Total I — amortissements", v.amo_fin);
  add("2033-A", "", "Total I — net", v.imm_net);
  for (const pa of POSTES_ACTIF) if (v.clo[pa.cle]) add("2033-A", Ba[pa.cle][0], `${pa.label} — brut et net (colonnes 1 et 3)`, v.clo[pa.cle], "Même montant en colonne 1 et en colonne 3.");
  if (v.circ_fin) add("2033-A", Ba.totalII[0], "Total II (actif circulant) — brut et net", v.circ_fin);
  add("2033-A", Ba.totalGeneral[0], "Total général de l'actif — brut", v.brut_fin + v.circ_fin);
  add("2033-A", Ba.totalGeneral[1], "Total général de l'actif — amortissements", v.amo_fin);
  add("2033-A", "", "Total général de l'actif — net", v.actif, `Doit être égal au total général du passif (case ${Bp.totalGeneral}).`);
  add("2033-A", Bp.capital, "Capital individuel (compte de l'exploitant)", v.cap120);
  add("2033-A", Bp.resultat, "Résultat de l'exercice", v.r310, "Avec le signe moins si c'est une perte.");
  add("2033-A", Bp.totalI, "Total I du passif (capitaux propres)", v.cap142);
  add("2033-A", Bp.emprunts, "Emprunts et dettes assimilées", v.emp_fin + v.clo.depot, v.clo.depot ? `Dont dépôt de garantie reçu : ${fmt(v.clo.depot)} (compte 165 « Dépôts et cautionnements reçus »).` : "");
  if (v.clo.fournisseurs) add("2033-A", Bp.fournisseurs, "Fournisseurs et comptes rattachés", v.clo.fournisseurs);
  if (v.clo.pca) add("2033-A", Bp.pca, "Produits constatés d'avance", v.clo.pca);
  if (v.clo.autresDettes) add("2033-A", Bp.autresDettes, "Autres dettes", v.clo.autresDettes);
  add("2033-A", Bp.totalIII, "Total III (dettes)", v.emp_fin + v.dettes_fin);
  add("2033-A", Bp.totalGeneral, "Total général du passif", v.passif, "Doit être égal au total net de l'actif.");
  add("2033-A", Bp.acquisitions, "Coût des immobilisations acquises dans l'exercice", v.acq);
  add("2033-A", Bp.dettesPlusUnAn, "Dont dettes à plus d'un an", v.dette_lt === null ? "À compléter" : v.dette_lt, v.dette_lt === null ? "Indiquez à l'étape 4 le capital à rembourser l'an prochain (tableau de la banque) : la case vaut le capital restant dû moins ce montant." : "");
  for (const [lab, k2] of [["Terrains", "terrains"], ["Constructions", "constructions"], ["Autres immobilisations corporelles", "autres"]]) {
    const c = IM.immobilisations[k2];
    add("2033-C", c[0], `${lab} — valeur brute au début`, pc[k2].brutDeb);
    add("2033-C", c[1], `${lab} — augmentations`, pc[k2].aug);
    if (p3[k2].dim) add("2033-C", c[2], `${lab} — diminutions`, p3[k2].dim, "Biens sortis de l'actif (mis au rebut).");
    add("2033-C", c[3], `${lab} — valeur brute à la fin`, p3[k2].brutFin);
  }
  const Ti = IM.immobilisations.total, Ta = IM.amortissements.total, HS = IM.horsService;
  add("2033-C", Ti[0], "Total — valeur brute au début", v.c2033.brut_deb);
  add("2033-C", Ti[1], "Total — augmentations", v.c2033.acq, R0.premierReel ? "Premier exercice au réel : les biens déjà loués entrent en augmentations." : "");
  if (v.dim) add("2033-C", Ti[2], "Total — diminutions", v.dim);
  add("2033-C", Ti[3], "Total — valeur brute à la fin", v.brut_fin);
  for (const [lab, k2] of [["Constructions", "constructions"], ["Autres immobilisations corporelles", "autres"]]) {
    const c = IM.amortissements[k2];
    add("2033-C", c[0], `${lab} — amortissements au début`, pc[k2].amoDeb);
    add("2033-C", c[1], `${lab} — dotations`, pc[k2].dot);
    if (p3[k2].dimAmo) add("2033-C", c[2], `${lab} — diminutions (biens sortis)`, p3[k2].dimAmo);
    add("2033-C", c[3], `${lab} — amortissements à la fin`, p3[k2].amoFin);
  }
  add("2033-C", Ta[0], "Total — amortissements au début", v.c2033.amo_deb);
  add("2033-C", Ta[1], "Total — dotations", v.c2033.dot, R0.premierReel && v.c2033.dot !== v.c254 ? `Dont ${fmt(v.c2033.dot - v.c254)} d'amortissements de la période au micro-BIC : ils ne sont pas déduits (case ${CR.dotations} = ${fmt(v.c254)}).` : "");
  if (v.dimAmo) add("2033-C", Ta[2], "Total — diminutions (biens sortis)", v.dimAmo);
  if (v.dim) {
    add("2033-C", HS.valeurActif, "Cadre III (mise hors service) — valeur d'actif", v.dim, "Biens mis au rebut, totalement amortis : détaillez-les sur les lignes du cadre III.");
    add("2033-C", HS.amortissements, "Cadre III — amortissements", v.dimAmo);
    add("2033-C", HS.valeurResiduelle, "Cadre III — valeur résiduelle", v.dim - v.dimAmo);
    add("2033-C", HS.prixCession, "Cadre III — prix de cession", 0, "Aucun prix : bien jeté ou donné. Plus ou moins-value nulle.");
  }
  add("2033-C", Ta[3], "Total — amortissements à la fin", v.amo_fin);
  add("2033-D", "", "Provisions, amortissements dérogatoires, déficits", "Néant", "Aucune provision. Le cadre « déficits reportables » est réservé aux sociétés à l'IS : ne rien y saisir.");
  add("2033-D", RG.cases["2033-D"].prelevements, "Montant des prélèvements personnels de l'exploitant", pos(v.prelev), v.prelev < 0 ? `Pas de prélèvement : apport de ${fmt(-v.prelev)} (le capital, case ${Bp.capital}, en tient compte).` : "Cadre III « Divers ». L'argent de la location passé sur vos comptes personnels.");
  add("2033-E", "", "Effectifs et valeur ajoutée", v.p232 > RG.seuils.tableau2033E ? "À remplir" : "Néant", `Tableau dû seulement au-delà de ${ST.tableau2033E} de chiffre d'affaires.`);
  add("2033-F", "", "Composition du capital social", "Non concerné", "Entreprise individuelle. Cochez « Néant » seulement si l'écran l'impose.");
  add("2033-G", "", "Filiales et participations", "Non concerné", "Entreprise individuelle. Cochez « Néant » seulement si l'écran l'impose.");
  const opt = dossier.optionSuperSimplifiee;
  add("2031", "", "Régime", "Simplifié d'imposition", "Case à cocher en tête du formulaire.");
  add("2031", "", "Option pour la comptabilité super-simplifiée", opt === null || opt === void 0 ? "À renseigner" : opt ? "Cocher" : "Ne pas cocher", "Selon votre réponse à l'étape 1. Case en haut à droite de la page 1, sous « Régime simplifié d'imposition ».");
  add("2031", "", "Activité exercée", B.activite || "Location meublée non professionnelle");
  const ligne7 = L31.bicNonProBenefice.replace(/[a-z]$/, "");
  add("2031", `C${L31.resultatFiscal}`, `Résultat fiscal (cases ${CR.rfApresBenefice} / ${CR.rfApresDeficit})`, 0, `Reste à 0 : le résultat de la location meublée non professionnelle figure en ligne ${ligne7}.`);
  add("2031", `C${L31.total}`, "Total", 0);
  add("2031", `C${L31.beneficeImposable}`, "Bénéfice imposable ou déficit déductible", 0);
  add("2031", `C${L31.bicNonProBenefice}`, "dont BIC non professionnels — bénéfice", pos(v.rf));
  add("2031", `C${L31.bicNonProDeficit}`, "dont BIC non professionnels — déficit", neg(v.rf));
  add("2031", `C${L31.comptaInformatisee}`, "Comptabilité informatisée", "Oui", "Logiciel : LMNP pas à pas.");
  const bis = RG.cases["2031 bis"].bicNonPro;
  add("2031 bis", bis, "Autres locations meublées non professionnelles — bénéfice", pos(v.rf), RG.notes.annexe2031bis);
  add("2031 bis", bis, "Autres locations meublées non professionnelles — déficit", neg(v.rf));
  add("Suivi 39 C", "", "Amortissements non déduits au titre des exercices antérieurs", Math.max(0, arrondi(R0.ard)), "Annexe de texte libre, à joindre seulement si un montant est non nul.");
  add("Suivi 39 C", "", "Amortissements non déduits au titre de l'exercice", v.r318);
  add("Suivi 39 C", "", "Limite : loyers acquis diminués des autres charges", Math.max(0, v.plaf));
  add("Suivi 39 C", "", "Imputation des amortissements non déduits antérieurement", v.ard_use, `Hors fonds ALUR (qui figure en case ${CR.diversADeduire} avec ces amortissements).`);
  add("Suivi 39 C", "", "Amortissements restant à déduire sur les exercices ultérieurs", v.ard_fin);
  const adresses = (dossier.logements || []).map((l) => l.adresse).filter(Boolean);
  if (!adresses.length && B.adresse) adresses.push(B.adresse);
  if (adresses.length) add("2042-C-PRO", "", adresses.length > 1 ? "Adresses des locations" : "Adresse de la location", adresses.join(" ; "), adresses.length > 1 ? `Une seule activité : la liasse additionne tous les logements. ${RG.notes.adresse2042}` : RG.notes.adresse2042);
  add("2042-C-PRO", K2042.benefice, "Locations meublées non professionnelles au réel — bénéfice", pos(v.rf), `${K2042.benefice} pour le déclarant 1, ${K2042.beneficeDeclarant2} pour le déclarant 2.`);
  add("2042-C-PRO", K2042.deficit, "Locations meublées non professionnelles au réel — déficit", neg(v.rf), `${K2042.deficit} pour le déclarant 1, ${K2042.deficitDeclarant2} pour le déclarant 2. Imputable sur les seuls revenus LMNP des ${DUREE_REPORT} années suivantes.`);
  const G = K2042.deficitsAnterieurs;
  const defsAnt = v.defs.utilisables;
  if (!defsAnt.length) add("2042-C-PRO", `${G[0]} à ${G[G.length - 1]}`, "Déficits LMNP des années antérieures non encore déduits", 0, "Aucun.");
  for (const l of defsAnt) {
    const k2 = l.annee - (v.annee - DUREE_REPORT);
    add("2042-C-PRO", G[k2], `Déficit LMNP de ${l.annee} non encore déduit`, l.montant, k2 === 0 ? `Dernière année où ce déficit peut servir.` : "");
  }
  return L;
}

// site/js/categories-perso.js
var PERSO_MAX = 40;
var RE_PERSO = /^P\d{1,3}$/;
var BASES = CATEGORIES.filter((c) => (c.type === "produit" || c.type === "charge") && c.id !== "alur");
var basePermise = (id) => BASES.some((c) => c.id === id);
var norm = (s3) => String(s3 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
var trouver = (d, id) => (d?.categoriesPerso || []).find((p3) => p3.id === id) || null;
var valeurPerso = (id) => `perso:${id}`;
function lireChoix(d, valeur2) {
  const v = String(valeur2 ?? "");
  if (!v.startsWith("perso:")) return { categorie: CAT[v] ? v : "", perso: "" };
  const p3 = trouver(d, v.slice(6));
  return p3 ? { categorie: p3.base, perso: p3.id } : { categorie: "", perso: "" };
}
var baseDe = (d, choix2) => String(choix2 ?? "").startsWith("perso:") ? lireChoix(d, choix2).categorie : choix2;
var nomCategorieLigne = (d, l) => l.perso && trouver(d, l.perso)?.nom || CAT[l.categorie]?.label || "";
var nomChoix = (d, choix2) => choix2 === "loyers+charges" ? "Loyer + charges" : String(choix2 ?? "").startsWith("perso:") ? trouver(d, choix2.slice(6))?.nom || "" : CAT[choix2]?.label || "";
var choixLigne = (d, l) => l.perso && trouver(d, l.perso) ? valeurPerso(l.perso) : l.categorie || "";
function ajouterPerso(d, { nom, base: base2 }) {
  const n = String(nom || "").replace(/\s+/g, " ").trim().slice(0, 60), L = d.categoriesPerso || [];
  if (n.length < 2) return { erreur: "Donnez-lui un nom." };
  if (!basePermise(base2)) return { erreur: "Choisissez à quoi elle correspond : la liasse en a besoin." };
  if (L.some((p3) => norm(p3.nom) === norm(n)) || CATEGORIES.some((c) => norm(c.label) === norm(n))) return { erreur: `« ${n} » existe déjà.` };
  if (L.length >= PERSO_MAX) return { erreur: `${PERSO_MAX} catégories au plus.` };
  let k2 = 1;
  while (L.some((p3) => p3.id === `P${k2}`)) k2++;
  d.categoriesPerso = [...L, { id: `P${k2}`, nom: n, base: base2 }];
  return { id: `P${k2}` };
}
function supprimerPerso(d, id) {
  if (!trouver(d, id)) return 0;
  d.categoriesPerso = d.categoriesPerso.filter((p3) => p3.id !== id);
  d.habitudes = (d.habitudes || []).filter((h) => h.c !== valeurPerso(id));
  let n = 0;
  for (const l of d.journal) if (l.perso === id) {
    delete l.perso;
    n++;
  }
  return n;
}
function normaliserPerso(liste4, texte3) {
  const vus = /* @__PURE__ */ new Set(), noms2 = /* @__PURE__ */ new Set();
  return liste4.map((p3) => ({ id: typeof p3.id === "string" && RE_PERSO.test(p3.id) ? p3.id : "", nom: texte3(p3.nom, 60).trim(), base: p3.base })).filter((p3) => p3.id && p3.nom && basePermise(p3.base) && !vus.has(p3.id) && !noms2.has(norm(p3.nom)) && vus.add(p3.id) && noms2.add(norm(p3.nom)));
}

// site/js/habitudes.js
var HABITUDES_MAX = 500;
var PREFIXE = "Importé du relevé bancaire";
var norm2 = (s3) => String(s3 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
var mot = (s3) => norm2(s3).replace(/[^A-Z0-9]/g, "");
var BANQUE = new Set("VIR VIREMENT VIREMENTS VIRT VRT PRLV PRELEVEMENT PRELEVT PREL SEPA INSTANT INST INSTANTANE RECU RECUE EMIS EMISE FAVEUR DE DU DES LE LA VERS POUR PAR CB CARTE PAIEMENT PAIEMT ACHAT ACHATS FACTURE FACTURES CPTE COMPTE A EN WEB".split(" "));
var MOIS = new Set("JANVIER FEVRIER MARS AVRIL MAI JUIN JUILLET AOUT SEPTEMBRE OCTOBRE NOVEMBRE DECEMBRE JANV FEV FEVR AVR JUIL SEPT OCT NOV DEC".split(" "));
var CIVILITES = /* @__PURE__ */ new Set(["M", "MR", "MME", "MLLE", "MONSIEUR", "MADAME", "ET", "OU"]);
var VAGUES = new Set("CHEQUE CHQ REMISE RETRAIT DAB ESPECES PAYPAL PAIEMEN PAIEMENT REVOLUT LYDIA WERO SUMUP AMAZON MARKETPLACE VIREMENT PERMANENT INTERNE DIVERS FRA FR".split(" "));
var partie = (s3, balise) => {
  const x = new RegExp(`(?:^|\\s)/${balise}\\s+([^/]+)`, "i").exec(s3);
  return x ? x[1].trim() : "";
};
function nomOperation(libelle) {
  const brut = String(libelle || "").slice(0, 300).replace(/\s+/g, " ").trim();
  const tiers = partie(brut, /\bEMIS/i.test(brut) ? "BEN" : "DE") || partie(brut, "DE") || partie(brut, "BEN");
  let mots2 = (tiers || brut).replace(/\s[A-Z]{3}\s+\d[\d ]{0,12},\d{2}\s?EUR\b.*$/, "").replace(/(^|\s)\d{1,2}\/(\d{2}|\d{4})(?=\s|$)/g, " ").trim().split(/\s+/);
  const fin = mots2.findIndex((m, i) => i > 0 && (/^\//.test(m) || /^(ECH|ID|MDT|REF|LIB|EMETTEUR)\//i.test(m)));
  if (fin > 0) mots2 = mots2.slice(0, fin);
  mots2 = mots2.map((m) => m.replace(/[X*\d]{4,}\*?/g, "")).filter((m) => m && !/^\d{1,2}[/.]\d{1,2}([/.]\d{2,4})?$/.test(m) && mot(m));
  if (!tiers) while (mots2.length > 1 && BANQUE.has(mot(mots2[0]))) mots2.shift();
  const nom = mots2.join(" ").trim(), cheque = /^CH(E|È)QUE\D{0,6}(\d{4,9})\b/i.exec(brut);
  if (cheque) return `Chèque ${cheque[2]}`;
  return (/[A-Za-zÀ-ÿ]{2}/.test(nom) && !(mots2.length === 1 && BANQUE.has(mot(nom))) ? nom : brut).slice(0, 60).trim();
}
function motifOperation(libelle) {
  const t = partie(String(libelle || "").slice(0, 300).replace(/\s+/g, " "), "MOTIF").split(" ").filter((m) => !/\d.*\d.*\d/.test(m)).join(" ").slice(0, 60);
  return /[A-Za-zÀ-ÿ]{3}/.test(t) ? t : "";
}
function libelleJournal(libelle) {
  const nom = nomOperation(libelle), motif = motifOperation(libelle);
  return motif && !norm2(nom).includes(norm2(motif)) ? `${nom} : ${motif}` : nom;
}
var remarqueImport = (libelle) => `${PREFIXE} : ${String(libelle || "").slice(0, 300)}`;
var libelleBanque = (ligne2) => typeof ligne2?.remarque === "string" && ligne2.remarque.startsWith(`${PREFIXE} : `) ? ligne2.remarque.slice(PREFIXE.length + 3) : "";
function cleOperation(libelle, montant5) {
  const mots2 = norm2(nomOperation(libelle)).split(/[^A-Z0-9]+/).filter((m) => m.length > 1 && !/\d/.test(m) && !MOIS.has(m) && !CIVILITES.has(m) && !BANQUE.has(m)).slice(0, 4);
  return !montant5 || !mots2.length || mots2.every((m) => VAGUES.has(m)) ? "" : `${montant5 > 0 ? "+" : "-"}${mots2.join(" ")}`;
}
function empreinte(s3) {
  let a = 3735928559, b = 1103547991;
  for (let i = 0; i < s3.length; i++) {
    const c = s3.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
var RE_EMPREINTE = /^[0-9a-z]{1,11}$/;
var NON_RETENUES = ["achat_amortissable", "depot_garantie", "alur_utilise"];
var categorieHabitude = (c, dossier) => {
  const b = baseDe(dossier, c);
  return b === "ignorer" || b === "loyers+charges" || b === "repartir" || !!CAT[b] && !NON_RETENUES.includes(b);
};
var tropGros = (categorie, montant5) => ["petit_equipement", "entretien"].includes(categorie) && Math.abs(montant5) > 500;
function apprendre(dossier, libelle, montant5, categorie) {
  const cle3 = cleOperation(libelle, montant5);
  if (!cle3 || !categorieHabitude(categorie, dossier)) return false;
  const h = empreinte(cle3);
  dossier.habitudes = [...(dossier.habitudes || []).filter((x) => x.h !== h), { h, c: categorie }].slice(-HABITUDES_MAX);
  return true;
}
function apprendreRepartition(dossier, libelle, montant5, parts) {
  const cle3 = cleOperation(libelle, montant5);
  if (!cle3 || !Array.isArray(parts) || parts.length < 2) return false;
  const h = empreinte(cle3);
  dossier.habitudes = [...(dossier.habitudes || []).filter((x) => x.h !== h), { h, c: "repartir", r: parts.map((p3) => ({ c: p3.c, m: p3.m })) }].slice(-HABITUDES_MAX);
  return true;
}
function repartitionRetenue(dossier, libelle, montant5) {
  const cle3 = (dossier.habitudes || []).length ? cleOperation(libelle, montant5) : "";
  if (!cle3) return null;
  const x = dossier.habitudes.find((y) => y.h === empreinte(cle3));
  return x && x.c === "repartir" && Array.isArray(x.r) ? x.r.map((p3) => ({ ...p3 })) : null;
}
function habitude(dossier, libelle, montant5) {
  const cle3 = (dossier.habitudes || []).length ? cleOperation(libelle, montant5) : "";
  if (!cle3) return "";
  const h = empreinte(cle3), c = dossier.habitudes.find((x) => x.h === h)?.c || "";
  return c && categorieHabitude(c, dossier) && !tropGros(baseDe(dossier, c), montant5) ? c : "";
}
var memeOperation = (a, b, categorie, dossier) => {
  const k2 = cleOperation(a.libelle, a.montant);
  return !!k2 && categorie !== "repartir" && categorieHabitude(categorie, dossier) && k2 === cleOperation(b.libelle, b.montant) && !tropGros(baseDe(dossier, categorie), b.montant);
};
var montantBanque = (l) => (["produit", "hors_resultat"].includes(CAT[l.categorie]?.type) ? 1 : -1) * (Number(l.montant) || 0);

// site/js/repartition.js
var PARTS_MAX = 8;
var cts3 = (x) => Math.round(Number(x) * 100);
var permise = (d, c) => {
  const b = baseDe(d, c);
  return !!CAT[b] && !["alur_utilise", "depot_garantie"].includes(b);
};
function resteARepartir(parts, total3) {
  const somme = parts.reduce((s3, p3) => s3 + (Number.isFinite(p3.m) ? cts3(p3.m) : 0), 0);
  return (cts3(Math.abs(total3)) - somme) / 100;
}
function verifierRepartition(parts, total3, dossier) {
  const erreurs = [];
  if (!Array.isArray(parts) || parts.length < 2) erreurs.push("Il faut au moins deux postes pour répartir.");
  else if (parts.length > PARTS_MAX) erreurs.push(`${PARTS_MAX} postes au plus.`);
  (parts || []).forEach((p3, i) => {
    if (!p3.c || !permise(dossier, p3.c)) erreurs.push(`Ligne ${i + 1} : choisissez un poste.`);
    if (!(Number.isFinite(p3.m) && cts3(p3.m) > 0)) erreurs.push(`Ligne ${i + 1} : écrivez un montant plus grand que zéro.`);
  });
  const reste = resteARepartir(parts || [], total3);
  if (cts3(reste) > 0) erreurs.push(`Il reste ${reste.toFixed(2).replace(".", ",")} € à répartir.`);
  if (cts3(reste) < 0) erreurs.push(`Les montants dépassent l'opération de ${(-reste).toFixed(2).replace(".", ",")} €.`);
  return { ok: !erreurs.length, erreurs, reste };
}
function deduire(parts, total3, i, touches = []) {
  const out = parts.map((p3) => ({ ...p3 }));
  const autres = out.map((_, k2) => k2).filter((k2) => k2 !== i), libres = autres.filter((k2) => !touches.includes(k2));
  const j = libres.length ? libres[libres.length - 1] : autres.length ? autres[autres.length - 1] : -1;
  if (j < 0) return out;
  const somme = out.reduce((s3, p3, k2) => s3 + (k2 === j || !Number.isFinite(p3.m) ? 0 : cts3(p3.m)), 0);
  out[j].m = Math.max(0, cts3(Math.abs(total3)) - somme) / 100;
  return out;
}
var tombeJuste = (parts, total3) => Array.isArray(parts) && parts.length >= 2 && cts3(resteARepartir(parts, total3)) === 0;
function repartitionPropre(r, dossier) {
  if (!Array.isArray(r) || r.length < 2 || r.length > PARTS_MAX) return null;
  const out = r.map((p3) => ({ c: typeof p3?.c === "string" ? p3.c : "", m: Number(p3?.m) }));
  return out.every((p3) => permise(dossier, p3.c) && Number.isFinite(p3.m) && cts3(p3.m) > 0 && Math.abs(p3.m) < 1e9) ? out.map((p3) => ({ c: p3.c, m: cts3(p3.m) / 100 })) : null;
}

// site/js/pense-bete.js
var PENSE_BETE_MAX = 60;
var TEXTE_MAX = 200;
var EXEMPLES = [
  ["Taxe foncière (avis de taxe foncière)", "taxe_fonciere"],
  ["Assurance du logement : seulement la part du logement loué", "pno"],
  ["Internet", "internet"],
  ["Électricité et eau", "energie"],
  ["Charges de copropriété : sans le fonds de travaux, qui ne se déduit pas", "copro"],
  ["CFE (cotisation foncière des entreprises)", "cfe"],
  ["Plateforme de location : la recette avant frais, les frais en dépense", "honoraires"],
  ["Meubles achetés (surtout la première année) : achat amortissable si plus de 500 €", "achat_amortissable"],
  ["Travaux et réparations", "entretien"],
  ["Ménage entre deux locataires", "entretien"],
  ["Frais de comptabilité", "compta"],
  ["Assurance de l'emprunt : elle se note à l'étape 4, avec le prêt", ""],
  ["Trajets pour le logement (billets de train, par exemple)", "autres_charges"],
  ["Recettes : pas besoin de justificatif pour les loyers", ""],
  ["Dépôt de garantie : ne pas l'enregistrer, sauf la partie gardée", ""]
];
var posteValide = (d, p3) => typeof p3 === "string" && p3 !== "" && !!lireChoix(d, p3).categorie && !!CAT[lireChoix(d, p3).categorie];
function normaliserPenseBete(brut, d) {
  const vus = /* @__PURE__ */ new Set(), out = [];
  for (const x of Array.isArray(brut) ? brut.slice(0, PENSE_BETE_MAX) : []) {
    if (!x || typeof x !== "object") continue;
    const texte3 = String(x.texte ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, TEXTE_MAX);
    let id = typeof x.id === "string" && /^B\d{1,4}$/.test(x.id) && !vus.has(x.id) ? x.id : "";
    if (!id) {
      let k2 = 1;
      while (vus.has(`B${k2}`) || Array.isArray(brut) && brut.some((y) => y && y.id === `B${k2}`)) k2++;
      id = `B${k2}`;
    }
    vus.add(id);
    out.push({ id, texte: texte3, poste: posteValide(d, x.poste) ? x.poste : "", fait: x.fait === true });
  }
  return out;
}
function nouvelId2(liste4) {
  let k2 = 1;
  while (liste4.some((x) => x.id === `B${k2}`)) k2++;
  return `B${k2}`;
}
function lignesDuPoste(d, poste) {
  if (!poste) return null;
  const { categorie, perso } = lireChoix(d, poste);
  const L = (d.journal || []).filter((l) => String(l.date || "").startsWith(String(d.annee)) && l.categorie === categorie && (!perso || l.perso === perso));
  return { n: L.length, total: Math.round(L.reduce((s3, l) => s3 + (Number(l.montant) || 0), 0) * 100) / 100 };
}
var penseBeteAnneeSuivante = (liste4) => (liste4 || []).map((x) => ({ ...x, fait: false }));

// site/js/prix.js
var jourParis = (quand = /* @__PURE__ */ new Date()) => {
  const p3 = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(quand).map((x) => [x.type, x.value]));
  return `${p3.year}-${p3.month}-${p3.day}`;
};
var lancementValide = (produit) => {
  const l = produit?.lancement;
  return !!l && Number(l.prix) > 0 && Number(l.prix) < Number(produit.prix) && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(l.jusquau);
};
var enLancement = (produit, quand = /* @__PURE__ */ new Date()) => lancementValide(produit) && jourParis(quand) <= produit.lancement.jusquau;
var prixDuJour = (produit, quand = /* @__PURE__ */ new Date()) => enLancement(produit, quand) ? produit.lancement.prix : produit.prix;
var dateLongue = (jour) => new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(/* @__PURE__ */ new Date(`${jour}T12:00:00Z`));
var phraseLancement = (produit, quand = /* @__PURE__ */ new Date()) => enLancement(produit, quand) ? `Offre de lancement jusqu'au ${dateLongue(produit.lancement.jusquau)}, puis ${produit.prix} €.` : "";

// site/js/licence.js
var ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var DONNEES = 14;
var MODULE = 1021;
var LONGUEUR_MAX_CODE = 600;
var MAX_CODES = 20;
var octets = (s3) => new TextEncoder().encode(s3);
function versBase32(tab, n) {
  let tampon = 0, bits = 0, out = "";
  for (const o of tab) {
    tampon = tampon << 8 | o;
    bits += 8;
    while (bits >= 5 && out.length < n) {
      out += ALPHABET[tampon >>> bits - 5 & 31];
      bits -= 5;
      tampon &= (1 << bits) - 1;
    }
  }
  return out;
}
function deBase64url(s3) {
  if (!/^[A-Za-z0-9_-]*$/.test(s3)) return null;
  try {
    const b = atob(s3.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - s3.length % 4) % 4));
    return Uint8Array.from(b, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}
function controle(donnees) {
  let r = 0;
  for (const c of donnees) r = (r * 32 + ALPHABET.indexOf(c)) % MODULE;
  return ALPHABET[r >> 5] + ALPHABET[r & 31];
}
var siretPropre = (s3) => String(s3 ?? "").replace(/\s/g, "");
async function reference(siret, annee) {
  const s3 = siretPropre(siret), a = Number(annee);
  if (!/^\d{14}$/.test(s3) || !(Number.isInteger(a) && a >= 2e3 && a <= 2100)) return "";
  const h = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", octets(`lmnp-pas-a-pas|declaration|${s3}|${a}`)));
  const donnees = versBase32(h, DONNEES);
  return donnees + controle(donnees);
}
function lireReference(texte3) {
  const s3 = String(texte3 ?? "").toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (s3.length !== DONNEES + 2 || [...s3].some((c) => !ALPHABET.includes(c))) return "";
  return controle(s3.slice(0, DONNEES)) === s3.slice(DONNEES) ? s3 : "";
}
var afficherReference = (r) => (r.match(/.{1,4}/g) || []).join("-");
var nettoyerCode = (texte3) => lireCodes(texte3)[0];
function lireCodes(texte3) {
  const s3 = String(texte3 ?? "").slice(0, 3e4).replace(/[^A-Za-z0-9._-]/g, "");
  const m = s3.match(/LMNP1\.[A-Za-z0-9_-]{20,400}\.[A-Za-z0-9_-]{86}/g);
  return m ? [...new Set(m)].slice(0, MAX_CODES) : [s3.slice(0, LONGUEUR_MAX_CODE)];
}
async function signatureValable(cle3, message2, signature) {
  const brut = deBase64url(cle3);
  if (!brut || brut.length !== 65) return false;
  try {
    const k2 = await globalThis.crypto.subtle.importKey("raw", brut, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return await globalThis.crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k2, signature, message2);
  } catch {
    return false;
  }
}
async function verifierCode(code, { siret, annee, vente }) {
  const non = (raison) => ({ ok: false, raison });
  const c = nettoyerCode(code);
  if (!c) return non("Collez le code reçu par mail.");
  const m = c.match(/^LMNP1\.([A-Za-z0-9_-]{20,400})\.([A-Za-z0-9_-]{86})$/);
  if (!m) return non("Ce code est incomplet. Copiez-le en entier depuis le mail : il commence par « LMNP1. ».");
  if (!globalThis.crypto?.subtle) return non("Ce navigateur ne permet pas de vérifier un code. Ouvrez l'appli à son adresse habituelle (https), dans une version récente de Chrome, Edge, Firefox ou Safari.");
  const signature = deBase64url(m[2]);
  if (!signature || signature.length !== 64) return non("Ce code est incomplet. Copiez-le en entier depuis le mail : il commence par « LMNP1. ».");
  const message2 = octets(`LMNP1.${m[1]}`);
  let reconnu = false;
  for (const cle3 of vente.cles) if (await signatureValable(cle3, message2, signature)) {
    reconnu = true;
    break;
  }
  if (!reconnu) return non("Ce code n'est pas reconnu. Copiez-le de nouveau depuis le mail, ou demandez-en un autre avec « J'ai perdu mon code ».");
  const ailleurs = (raison) => ({ ...non(raison), authentique: true });
  let contenu;
  try {
    contenu = JSON.parse(new TextDecoder().decode(deBase64url(m[1])));
  } catch {
    contenu = null;
  }
  if (!contenu || typeof contenu !== "object" || contenu.v !== 1) return ailleurs("Ce code vient d'une version plus récente : mettez l'appli à jour en rechargeant la page.");
  if (Array.isArray(vente.annules) && vente.annules.includes(contenu.i)) return ailleurs("Ce code a été annulé après un remboursement. S'il vous reste un achat, un nouveau code vous a été envoyé par mail : collez-le ici.");
  if (contenu.m !== vente.mode) return non(contenu.m === "e" ? "C'est un code d'essai : il ne fonctionne pas ici." : "Ce code n'est pas prévu pour ce site d'essai.");
  if (contenu.a !== Number(annee)) return ailleurs(`Ce code est pour la déclaration ${Number(contenu.a) || "d'une autre année"}. Le dossier ouvert est celui de ${Number(annee)}.`);
  const attendue = await reference(siret, annee);
  if (!attendue) return ailleurs("Indiquez d'abord votre SIRET à l'étape 1 : le code est lié à ce numéro.");
  if (contenu.e !== attendue) return ailleurs("Ce code correspond à un autre SIRET. Vérifiez le SIRET à l'étape 1. Si vous l'avez corrigé après l'achat, écrivez-nous : le nouveau code est gratuit.");
  const produits = Array.isArray(contenu.p) ? contenu.p.filter((x) => typeof x === "string" && Object.prototype.hasOwnProperty.call(vente.produits, x)) : [];
  if (!produits.length) return ailleurs("Ce code n'ouvre rien dans cette version : mettez l'appli à jour en rechargeant la page.");
  return { ok: true, contenu, produits };
}
function adressePaiement(vente, ref, annee, produit = "declaration") {
  return `${vente.adresse}/payer.php?r=${encodeURIComponent(ref)}&a=${encodeURIComponent(annee)}&p=${encodeURIComponent(produit)}`;
}
var adresseCodePerdu = (vente) => `${vente.adresse}/perdu.php`;
var adresseRenoncer = (vente) => `${vente.adresse}/renoncer.php`;
var estPayant = (vente, produit) => venteActive(vente) && Object.prototype.hasOwnProperty.call(vente.produits, produit);
var enVente = (vente, produit, annee) => {
  const a = vente.produits?.[produit]?.annees;
  return !Array.isArray(a) || a.includes(Number(annee));
};
function venteActive(vente) {
  return vente.ouverte === true && ["p", "e"].includes(vente.mode) && !!vente.produits && Object.keys(vente.produits).length > 0 && Object.values(vente.produits).every((x) => Number(x?.prix) > 0 && typeof x.nom === "string" && (x.lancement === void 0 || lancementValide(x))) && Array.isArray(vente.cles) && vente.cles.length > 0 && vente.cles.every((c) => /^[A-Za-z0-9_-]{87}$/.test(c)) && /^https:\/\/[a-z0-9.-]+$|^http:\/\/127\.0\.0\.1:\d+$/.test(vente.adresse);
}

// site/js/chiffre.js
var FORMAT_PROTEGE = "lmnp-pas-a-pas-protege";
var LONGUEUR_MIN = 10;
var LONGUEUR_MAX = 200;
var VERSION = 1;
var TOURS = 6e5;
var TOURS_MIN = 1e5;
var TOURS_MAX = 2e6;
var SEL = 16;
var VECTEUR = 12;
var MotDePasseRefuse = class extends Error {
};
var aleatoire = (n) => crypto.getRandomValues(new Uint8Array(n));
function enBase64(octets2) {
  let s3 = "";
  for (let i = 0; i < octets2.length; i += 32768) s3 += String.fromCharCode(...octets2.subarray(i, i + 32768));
  return btoa(s3);
}
function deBase64(texte3, taille3 = null) {
  if (typeof texte3 !== "string" || !/^[A-Za-z0-9+/]*={0,2}$/.test(texte3)) throw new Error("fichier protégé abîmé");
  const octets2 = Uint8Array.from(atob(texte3), (c) => c.charCodeAt(0));
  if (taille3 !== null && octets2.length !== taille3) throw new Error("fichier protégé abîmé");
  return octets2;
}
var enTete = (o) => new TextEncoder().encode([o.format, o.version, o.tours, o.sel, o.vecteur].join("|"));
var chiffrementPossible = () => !!globalThis.crypto?.subtle;
var estProtegeFichier = (o) => !!o && typeof o === "object" && o.format === FORMAT_PROTEGE;
async function tirerCle(motDePasse, sel, tours) {
  const base2 = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(motDePasse).normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sel, iterations: tours }, base2, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
function critiquer(motDePasse, confirmation) {
  const n = [...String(motDePasse || "")].length;
  if (n < LONGUEUR_MIN) return `Au moins ${LONGUEUR_MIN} caractères : une phrase courte convient très bien.`;
  if (n > LONGUEUR_MAX) return `${LONGUEUR_MAX} caractères au plus.`;
  if ((/* @__PURE__ */ new Set([...motDePasse])).size < 4) return "Trop facile à deviner : variez les caractères.";
  if (motDePasse !== confirmation) return "Les deux mots de passe ne sont pas les mêmes.";
  return "";
}
async function creerCoffre(motDePasse) {
  const sel = aleatoire(SEL);
  return Object.freeze({ cle: await tirerCle(motDePasse, sel, TOURS), sel: enBase64(sel), tours: TOURS });
}
async function chiffrer(texte3, coffre2) {
  const o = { format: FORMAT_PROTEGE, version: VERSION, tours: coffre2.tours, sel: coffre2.sel, vecteur: enBase64(aleatoire(VECTEUR)) };
  const b = await crypto.subtle.encrypt({ name: "AES-GCM", iv: deBase64(o.vecteur), additionalData: enTete(o) }, coffre2.cle, new TextEncoder().encode(texte3));
  return JSON.stringify({ ...o, donnees: enBase64(new Uint8Array(b)) }, null, 1);
}
async function dechiffrer(o, motDePasse) {
  if (!estProtegeFichier(o)) throw new Error("Ce fichier n'est pas protégé par un mot de passe.");
  if (!(Number.isInteger(o.version) && o.version >= 1)) throw new Error("Ce fichier protégé est abîmé.");
  if (o.version > VERSION) throw new Error("Ce fichier a été protégé par une version plus récente de LMNP pas à pas : mettez l'appli à jour pour l'ouvrir.");
  if (!(Number.isInteger(o.tours) && o.tours >= TOURS_MIN && o.tours <= TOURS_MAX)) throw new Error("Ce fichier protégé est abîmé.");
  let sel, vecteur, donnees;
  try {
    sel = deBase64(o.sel, SEL);
    vecteur = deBase64(o.vecteur, VECTEUR);
    donnees = deBase64(o.donnees);
  } catch {
    throw new Error("Ce fichier protégé est abîmé.");
  }
  const cle3 = await tirerCle(motDePasse, sel, o.tours);
  let clair;
  try {
    clair = await crypto.subtle.decrypt({ name: "AES-GCM", iv: vecteur, additionalData: enTete(o) }, cle3, donnees);
  } catch {
    throw new MotDePasseRefuse("Mot de passe refusé.");
  }
  return { texte: new TextDecoder().decode(clair), coffre: Object.freeze({ cle: cle3, sel: o.sel, tours: o.tours }) };
}

// site/js/store.js
var PREFIXE_STOCKAGE = "lmnp-essai-appli:";
var CLE_BROUILLON = PREFIXE_STOCKAGE + "brouillon";
var CLE_ETAT = PREFIXE_STOCKAGE + "etat";
var CLE_COPIE = PREFIXE_STOCKAGE + "copie-navigateur";
var CLE_ONGLET = PREFIXE_STOCKAGE + "onglet";
var CLE_EFFACE = PREFIXE_STOCKAGE + "efface";
var coffre = null;
var estProtege = () => coffre !== null;
var coffreActuel = () => coffre;
async function proteger(motDePasse) {
  coffre = motDePasse === null ? null : await creerCoffre(motDePasse);
  if (coffre) effacerBrouillon();
  store.modifie = true;
}
var DossierTropGros = class extends Error {
};
async function texteFichier(dossier = store.dossier) {
  const texte3 = JSON.stringify(dossier, null, 2);
  if (!coffre) return texte3;
  const protege = await chiffrer(texte3, coffre);
  if (protege.length > TAILLE_MAX_DOSSIER) throw new DossierTropGros();
  return protege;
}
function copieNavigateur() {
  if (coffre) return false;
  try {
    const c = localStorage.getItem(CLE_COPIE);
    return c === "oui" || c !== "non" && localStorage.getItem(CLE_BROUILLON) !== null;
  } catch {
    return false;
  }
}
function choisirCopieNavigateur(oui) {
  try {
    if (oui) localStorage.setItem(CLE_COPIE, "oui");
    else {
      localStorage.setItem(CLE_COPIE, "non");
      localStorage.removeItem(CLE_BROUILLON);
      localStorage.removeItem(CLE_ETAT);
    }
  } catch {
  }
}
var ecouteurs = /* @__PURE__ */ new Set();
var store = {
  dossier: null,
  // chargé en fin de module, une fois toutes les règles de lecture définies
  fichier: null,
  // FileSystemFileHandle quand le navigateur le permet
  nomFichier: null,
  modifie: false,
  derniereSauvegarde: null,
  // Le dernier enregistrement a téléchargé une copie : le fichier d'avant n'a pas bougé (à dire, sinon on rouvre le mauvais).
  telecharge: false,
  // Nom du fichier où l'écriture vient d'échouer (déplacé, autorisation refusée), ou null.
  nonEcrit: null,
  // Compte les modifications : une écriture qui finit ne marque « enregistré » que ce qu'elle a vraiment écrit.
  revision: 0,
  // Enregistrement automatique : actif quand le navigateur a une poignée d'écriture sur le fichier (Chrome, Edge)
  auto: false,
  erreurAuto: "",
  // Ce que la dernière lecture (fichier ou copie de travail) a écarté ou corrigé : affiché en bandeau jusqu'à lecture.
  avis: [],
  // Augmente à chaque changement de dossier (remplacer) : les écrans remettent alors leur état à zéro.
  generation: 0,
  // Autre onglet de l'appli dans ce navigateur : null, 'ouvert', 'modifie' (il a écrit la copie de travail)
  // ou 'efface' (il a effacé ce que le navigateur gardait).
  autreOnglet: null,
  // Adresse du locataire : saisi = tapée dans les Réglages pendant cette visite ; confirme = déjà validée
  // par le bailleur au moment d'un envoi. Toute autre adresse vient d'un fichier ou de la copie de travail.
  destinataire: { saisi: null, confirme: null }
};
function abonner(fn) {
  ecouteurs.add(fn);
}
function notifier() {
  ecouteurs.forEach((fn) => fn(store));
}
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
var TAILLE_MAX_DOSSIER = 5 * 1024 * 1024;
var MAX = { journal: 5e3, immos: 500, recurrences: 200, liasse: 2e3, quittances: 600 };
var CLES_INTERDITES = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var VERSION_FORMAT = dossierVide().version;
var INVISIBLES = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff\ufff9-\ufffb]|\udb40[\udc00-\udc7f]/g;
var BLANCS_DE_LIGNE = /[\t\n\r]+/g;
var txt = (x, max = 300) => typeof x === "string" || typeof x === "number" ? String(x).replace(INVISIBLES, "").replace(BLANCS_DE_LIGNE, " ").slice(0, max) : "";
function autresPieces(l) {
  const premier = txt(l.justificatif, 500);
  if (!premier || premier === SANS_JUSTIF2 || !Array.isArray(l.autresPieces)) return {};
  const L = [...new Set(l.autresPieces.slice(0, 200).map((x) => typeof x === "string" ? txt(x, 500) : "").filter((x) => x && x !== premier && x !== SANS_JUSTIF2))].slice(0, MAX_PIECES - 1);
  return L.length ? { autresPieces: L } : {};
}
var nb = (x) => {
  if (x === null || x === void 0 || x === "") return null;
  const n = typeof x === "number" ? x : lireNombre(x);
  return typeof n === "number" && Number.isFinite(n) && Math.abs(n) < 1e12 ? n : null;
};
var date = (x) => typeof x === "string" && lireDate(x) ? x : "";
var choixDe = (x, liste4, defaut = "") => liste4.includes(x) ? x : defaut;
var bool = (x) => x === true || x === "true";
function idSur(x, vus) {
  let id = typeof x === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x) && !CLES_INTERDITES.has(x) ? x : uid();
  while (vus.has(id)) id = uid();
  vus.add(id);
  return id;
}
var liste = (x, max) => Array.isArray(x) ? x.slice(0, max).filter((e) => e && typeof e === "object" && !Array.isArray(e)) : [];
var nombreFr = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n);
var SEUILS_LEGAUX = [
  ["seuilLMP", "un seuil de recettes de loueur professionnel", "lmp"],
  ["seuilAlerte", "un seuil d'alerte de recettes", "alerte"],
  ["seuilImmo", "un seuil de petit équipement", "immo"]
];
function normaliser(brut, avis = []) {
  if (!brut || typeof brut !== "object" || Array.isArray(brut) || brut.format !== "lmnp-pas-a-pas") throw new Error("Ce fichier n'est pas un dossier LMNP pas à pas.");
  if (brut.annee !== void 0 && !(Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2e3 && Number(brut.annee) <= 2100)) throw new Error("L'année de ce dossier est illisible : le fichier n'a pas été ouvert.");
  if (typeof brut.version === "number" && brut.version > VERSION_FORMAT) throw new Error(`Ce fichier a été créé par une version plus récente de LMNP pas à pas (format ${nombreFr(brut.version)}) : mettez l'appli à jour pour l'ouvrir. Il n'a pas été modifié.`);
  if (brut.version !== VERSION_FORMAT) avis.push(`Ce fichier n'indique pas la version attendue du format (${VERSION_FORMAT}) : il a été relu comme un dossier de cette version. Vérifiez vos chiffres avant de l'enregistrer.`);
  const annee = Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2e3 && Number(brut.annee) <= 2100 ? Number(brut.annee) : void 0;
  const d = dossierVide(annee);
  const o = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
  const B = o(brut.bien), R = o(brut.reprise), F2 = o(brut.foyer), E = o(brut.emprunt), G = o(brut.gestion), S = o(brut.source);
  for (const k2 of Object.keys(d.bien)) d.bien[k2] = txt(B[k2], 200) || d.bien[k2];
  d.bien.nom = nomSeul(d.bien.nom, d.bien.prenom);
  d.bien.debutActivite = date(B.debutActivite) || "";
  d.bien.courteDuree = choixDe(B.courteDuree, ["oui", "non"], "");
  for (const k2 of ["brut", "amort", "capitaux", "emprunt", "ard", "deficit", "alur", "pv"]) d.reprise[k2] = nb(R[k2]) ?? 0;
  d.reprise.premierReel = R.premierReel === true ? true : R.premierReel === false && (d.reprise.brut > 0 || S.annee) ? false : null;
  d.saisieFinie = brut.saisieFinie === true;
  d.validees = Array.isArray(brut.validees) ? [1, 2, 3, 4, 6].filter((n) => brut.validees.includes(n)) : [];
  d.relus = Array.isArray(brut.relus) ? [...new Set(brut.relus.slice(0, 100).map((x) => txt(x, 100)).filter(Boolean))] : [];
  d.reprise.ardImm = nb(R.ardImm) >= 0 && nb(R.ardImm) !== null ? nb(R.ardImm) : null;
  for (const k2 of ["ard", "alur", "pv", "deficit"]) d.reprise[k2] = Math.max(0, d.reprise[k2]);
  d.reprise.deficits = nettoyerDeficits(Array.isArray(R.deficits) ? R.deficits.slice(0, 30) : [], d.annee);
  const RB = o(R.bilan), C = o(brut.cloture);
  for (const p3 of POSTES_BILAN) {
    d.reprise.bilan[p3.cle] = nb(RB[p3.cle]) ?? 0;
    d.cloture[p3.cle] = nb(C[p3.cle]);
  }
  for (const k2 of ["autresRevenus", "rembN1"]) d.foyer[k2] = nb(F2[k2]);
  const seuilsLegaux = regles(d.annee).seuils;
  for (const [k2, nom, cle3] of SEUILS_LEGAUX) {
    const legal = seuilsLegaux[cle3];
    const lu = nb(F2[k2]);
    if (lu !== null && lu !== legal) avis.push(`Le fichier indiquait ${nom} de ${nombreFr(lu)} € : l'appli applique la valeur légale, ${nombreFr(legal)} €. Si vous n'avez pas modifié ce fichier vous-même, vérifiez d'où il vient.`);
  }
  d.optionSuperSimplifiee = brut.optionSuperSimplifiee === true ? true : brut.optionSuperSimplifiee === false ? false : null;
  const mois2 = Array.isArray(E.mois) ? E.mois : [];
  d.emprunt.mois = Array.from({ length: 12 }, (_, i) => {
    const m = o(mois2[i]);
    return { capital: nb(m.capital), interets: nb(m.interets), assurance: nb(m.assurance) };
  });
  d.emprunt.crdBanque = nb(E.crdBanque);
  d.emprunt.nouveau = nb(E.nouveau);
  d.emprunt.ouAssurance = choixDe(E.ouAssurance, ["banque", "part", "deux", "non"]);
  d.emprunt.aucun = typeof E.aucun === "boolean" ? E.aucun : null;
  for (const k2 of Object.keys(d.gestion)) {
    d.gestion[k2] = ["loyerHC", "charges", "depot", "jourPaiement"].includes(k2) ? nb(G[k2]) : k2 === "bailDebut" ? date(G[k2]) : txt(G[k2], 200);
  }
  if (!(Number.isInteger(d.gestion.jourPaiement) && d.gestion.jourPaiement >= 1 && d.gestion.jourPaiement <= 31)) d.gestion.jourPaiement = null;
  d.source = { annee: Number.isInteger(S.annee) ? S.annee : null, date: date(S.date) || null };
  const vusL = /* @__PURE__ */ new Set();
  d.logements = liste(brut.logements, MAX_LOGEMENTS).map((l) => ({ id: idSur(l.id, vusL), adresse: txt(l.adresse, 200) }));
  if (!d.logements.length) d.logements = [{ id: idSur("L1", vusL), adresse: d.bien.adresse }];
  d.bien.adresse = d.logements[0].adresse;
  const idsL = new Set(d.logements.map((l) => l.id));
  const logement = (x) => typeof x === "string" && idsL.has(x) ? x : "";
  d.categoriesPerso = normaliserPerso(liste(brut.categoriesPerso, PERSO_MAX), txt);
  d.penseBete = normaliserPenseBete(brut.penseBete, d);
  const perso = (x, categorie) => d.categoriesPerso.some((p3) => p3.id === x && p3.base === categorie) ? { perso: x } : {};
  const vusJ = /* @__PURE__ */ new Set();
  d.journal = liste(brut.journal, MAX.journal).map((l) => ({
    id: idSur(l.id, vusJ),
    date: date(l.date),
    libelle: txt(l.libelle, 200),
    categorie: choixDe(l.categorie, CATEGORIES.map((c) => c.id)),
    montant: nb(l.montant),
    justificatif: txt(l.justificatif, 500),
    remarque: txt(l.remarque, 500),
    logement: logement(l.logement),
    ...autresPieces(l),
    ...l.enMain === true ? { enMain: true } : {},
    ...l.aRevoir === true ? { aRevoir: true } : {},
    ...perso(l.perso, l.categorie),
    // Mois concerné d'un loyer : celui de l'année du dossier ou de la précédente (décembre payé en janvier).
    ...typeof l.mois === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(l.mois) && [annee, annee - 1].includes(Number(l.mois.slice(0, 4))) ? { mois: l.mois } : {},
    ...typeof l.ref === "string" && /^R\d{1,5}\|\d{4}-\d{2}-\d{2}$/.test(l.ref) ? { ref: l.ref } : {}
  }));
  const vusI = /* @__PURE__ */ new Set();
  d.immos = liste(brut.immos, MAX.immos).map((i) => ({
    id: idSur(i.id, vusI),
    designation: txt(i.designation, 200),
    poste: choixDe(i.poste, ["terrains", "constructions", "autres"], "autres"),
    miseEnService: date(i.miseEnService),
    valeur: nb(i.valeur),
    duree: nb(i.duree),
    cumulDebut: nb(i.cumulDebut) ?? 0,
    sortie: date(i.sortie),
    prixSortie: nb(i.prixSortie),
    logement: logement(i.logement),
    ...i.dejaPossede === true ? { dejaPossede: true } : {}
  }));
  const vusR = /* @__PURE__ */ new Set();
  d.recurrences = liste(brut.recurrences, MAX.recurrences).map((r) => ({
    id: typeof r.id === "string" && /^R\d{1,5}$/.test(r.id) && !vusR.has(r.id) ? (vusR.add(r.id), r.id) : "",
    active: r.active === void 0 ? true : typeof r.active === "string" ? r.active.trim().toLowerCase() !== "non" : r.active !== false,
    libelle: txt(r.libelle, 200),
    categorie: choixDe(r.categorie, CATEGORIES.map((c) => c.id)),
    frequence: choixDe(r.frequence, ["mensuelle", "trimestrielle", "semestrielle", "annuelle", "dates"]),
    debut: date(r.debut),
    fin: date(r.fin),
    variable: bool(r.variable),
    montant: nb(r.montant),
    justif: choixDe(r.justif, ["echeance", "periode", "aucun"], "echeance"),
    dates: txt(r.dates, 300),
    lien: txt(r.lien, 500),
    remarque: txt(r.remarque, 500),
    jusqua: date(r.jusqua),
    ...logement(r.logement) ? { logement: r.logement } : {}
  }));
  const vusH = /* @__PURE__ */ new Set();
  d.habitudes = liste(brut.habitudes, HABITUDES_MAX).filter((x) => typeof x.h === "string" && RE_EMPREINTE.test(x.h) && categorieHabitude(x.c, d) && (x.c !== "repartir" || repartitionPropre(x.r, d)) && !vusH.has(x.h) && vusH.add(x.h)).map((x) => x.c === "repartir" ? { h: x.h, c: x.c, r: repartitionPropre(x.r, d) } : { h: x.h, c: x.c });
  const vusQ = /* @__PURE__ */ new Set(), moisVus = /* @__PURE__ */ new Set(), idsJournal = new Set(d.journal.map((l) => l.id));
  d.quittances = liste(brut.quittances, MAX.quittances).map((q) => ({
    id: idSur(q.id, vusQ),
    mois: typeof q.mois === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(q.mois) ? q.mois : "",
    loyer: nb(q.loyer) ?? 0,
    charges: nb(q.charges) ?? 0,
    paiement: date(q.paiement),
    emise: date(q.emise),
    lignes: Array.isArray(q.lignes) ? q.lignes.filter((x) => typeof x === "string" && idsJournal.has(x)).slice(0, 12) : [],
    fichier: txt(q.fichier, 500),
    ...date(q.envoyee) ? { envoyee: date(q.envoyee) } : {},
    ...q.pour && typeof q.pour === "object" && !Array.isArray(q.pour) ? { pour: { nom: txt(q.pour.nom, 200), mail: txt(q.pour.mail, 254), adresse: txt(q.pour.adresse, 200) } } : {},
    // « À recevoir » : seulement pour un paiement daté d'une année postérieure au mois, au plus loyer + charges.
    ...nb(q.aRecevoir) > 0 && date(q.paiement) && typeof q.mois === "string" && date(q.paiement).slice(0, 4) > q.mois.slice(0, 4) ? { aRecevoir: Math.min(nb(q.aRecevoir), (nb(q.loyer) ?? 0) + (nb(q.charges) ?? 0)) } : {}
  })).filter((q) => q.mois && !moisVus.has(q.mois) && moisVus.add(q.mois));
  const nbQuittances = d.quittances.length;
  d.quittances = d.quittances.filter((q) => q.loyer > 0 && q.loyer <= 1e6 && q.charges >= 0 && q.charges <= 1e6);
  if (d.quittances.length < nbQuittances) avis.push(`${pl(nbQuittances - d.quittances.length, "quittance écartée", "quittances écartées")} à la lecture : montant impossible (négatif, nul ou démesuré).`);
  for (const [cle3, nom] of [["journal", "lignes du journal"], ["immos", "biens amortis"], ["recurrences", "récurrences"], ["quittances", "quittances"]]) {
    if (Array.isArray(brut[cle3]) && brut[cle3].length > MAX[cle3]) avis.push(`Ce fichier contenait ${nombreFr(brut[cle3].length)} ${nom} : seules les ${nombreFr(MAX[cle3])} premières ont été lues.`);
  }
  d.liasseFaites = {};
  const LF = o(brut.liasseFaites);
  let sansMontant = 0;
  for (const k2 of Object.keys(LF).slice(0, MAX.liasse)) {
    if (CLES_INTERDITES.has(k2) || k2.length > 300) continue;
    if (k2.startsWith("depot:")) {
      if (LF[k2] === true) d.liasseFaites[k2] = true;
    } else if (k2.split("|").length === 3) {
      if (typeof LF[k2] === "string") d.liasseFaites[k2] = txt(LF[k2], 200);
      else if (LF[k2] === true) sansMontant++;
    }
  }
  if (sansMontant) avis.push(`${pl(sansMontant, "case de la liasse était cochée", "cases de la liasse étaient cochées")} « recopiée » sans son montant (ancienne version) : vérifiez-${sansMontant > 1 ? "les" : "la"} et recochez-${sansMontant > 1 ? "les" : "la"} à l'étape 7.`);
  d.licences = Array.isArray(brut.licences) ? [...new Set(brut.licences.slice(0, MAX_CODES).filter((c) => typeof c === "string" && c.length <= LONGUEUR_MAX_CODE && /^LMNP1\.[A-Za-z0-9._-]+$/.test(c)))] : [];
  return d;
}
function chargerBrouillon() {
  let s3 = null;
  try {
    s3 = localStorage.getItem(CLE_BROUILLON);
  } catch {
    return null;
  }
  if (!s3) return null;
  try {
    const avis = [];
    const d = normaliser(JSON.parse(s3), avis);
    store.avis = avis.slice(0, 20);
    return d;
  } catch (e) {
    console.warn("Copie de travail illisible, ignorée :", e && e.message);
    return null;
  }
}
function effacerBrouillon() {
  try {
    localStorage.removeItem(CLE_BROUILLON);
    localStorage.removeItem(CLE_ETAT);
  } catch {
  }
}
function magasin(nom) {
  try {
    return globalThis[nom] || null;
  } catch {
    return null;
  }
}
function confierContact() {
  if (!copieNavigateur()) return;
  const d = store.dossier;
  try {
    localStorage.setItem(PREFIXE_STOCKAGE + "contact", JSON.stringify({ prenom: d.bien.prenom || "", mail: d.gestion.mailGestion || "" }));
  } catch {
  }
}
function effacerStockage() {
  let n = 0;
  for (const nom of ["localStorage", "sessionStorage"]) {
    const m = magasin(nom);
    if (!m) continue;
    try {
      const cles = [];
      for (let i = 0; i < m.length; i++) {
        const k2 = m.key(i);
        if (typeof k2 === "string" && k2.startsWith(PREFIXE_STOCKAGE)) cles.push(k2);
      }
      for (const k2 of cles) {
        m.removeItem(k2);
        n++;
      }
    } catch {
    }
  }
  return n;
}
function noterEffacement() {
  try {
    magasin("sessionStorage")?.setItem(CLE_EFFACE, "1");
  } catch {
  }
}
function effacementRecent() {
  try {
    const m = magasin("sessionStorage");
    if (m && m.getItem(CLE_EFFACE)) {
      m.removeItem(CLE_EFFACE);
      return true;
    }
  } catch {
  }
  return false;
}
var idOnglet = Math.random().toString(36).slice(2, 10);
function signaler(mot2) {
  try {
    localStorage.setItem(CLE_ONGLET, `${mot2}:${idOnglet}:${Date.now()}`);
    localStorage.removeItem(CLE_ONGLET);
  } catch {
  }
}
function surStockage(e) {
  if (!e) return;
  if (e.key === CLE_BROUILLON) {
    store.autreOnglet = e.newValue === null ? "efface" : "modifie";
    notifier();
  } else if (e.key === CLE_ONGLET && typeof e.newValue === "string") {
    if (e.newValue.startsWith("bonjour:")) signaler("present");
    if (!store.autreOnglet) {
      store.autreOnglet = "ouvert";
      notifier();
    }
  } else if (e.key === null) {
    store.autreOnglet = "efface";
    notifier();
  }
}
function oublierAutreOnglet() {
  store.autreOnglet = null;
  notifier();
}
function surveillerOnglets() {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  window.addEventListener("storage", (e) => {
    try {
      if (e.storageArea === localStorage) surStockage(e);
    } catch {
    }
  });
  signaler("bonjour");
}
function ecrireCopie() {
  enregistrerBrouillon();
}
function enregistrerBrouillon() {
  if (!copieNavigateur()) return;
  try {
    localStorage.setItem(CLE_BROUILLON, JSON.stringify(store.dossier));
  } catch {
  }
  noterEtat();
}
function noterEtat() {
  if (!copieNavigateur()) return;
  try {
    localStorage.setItem(CLE_ETAT, JSON.stringify({ modifie: store.modifie === true, nomFichier: store.nomFichier || null }));
  } catch {
  }
}
function lireEtat() {
  try {
    const o = JSON.parse(localStorage.getItem(CLE_ETAT) || "null");
    if (!o || typeof o !== "object") return null;
    const nom = typeof o.nomFichier === "string" ? o.nomFichier.replace(INVISIBLES, "").replace(/[\\/:*?"<>|]/g, "").slice(0, 120) : "";
    return { modifie: o.modifie === true, nomFichier: /\.lmnp$/i.test(nom) ? nom : null };
  } catch {
    return null;
  }
}
var ID = "[A-Za-z0-9_-]{1,40}";
var CHAMPS_OPTIONNELS = /* @__PURE__ */ new Set(["premierReel", "sortie", "prixSortie", "dejaPossede", "nouveau", "aucun", "saisieFinie", "enMain", "aRevoir"]);
var CHEMINS_MODIFIABLES = [
  /^annee$/,
  /^optionSuperSimplifiee$/,
  /^saisieFinie$/,
  /^bien\.[A-Za-z]+$/,
  /^reprise\.[A-Za-z]+$/,
  /^gestion\.[A-Za-z]+$/,
  /^foyer\.(autresRevenus|rembN1)$/,
  /^emprunt\.(crdBanque|nouveau|aucun|ouAssurance)$/,
  /^emprunt\.mois\.([0-9]|1[01])\.(capital|interets|assurance)$/,
  // v0.11 : autres postes du bilan d'ouverture et de clôture (clés de POSTES_BILAN), logements, sorties de biens.
  /^reprise\.bilan\.[A-Za-z0-9]+$/,
  /^cloture\.[A-Za-z0-9]+$/,
  new RegExp(`^logements#${ID}\\.adresse$`),
  new RegExp(`^journal#${ID}\\.(date|libelle|categorie|montant|justificatif|remarque|logement|enMain|aRevoir)$`),
  new RegExp(`^immos#${ID}\\.(designation|poste|miseEnService|valeur|duree|cumulDebut|logement|sortie|prixSortie|dejaPossede)$`)
];
var cheminModifiable = (chemin) => typeof chemin === "string" && CHEMINS_MODIFIABLES.some((r) => r.test(chemin));
var DUREE_MEUBLE = 5;
function modifier(chemin, valeur2) {
  if (!cheminModifiable(chemin)) {
    console.warn("modifier() : chemin refusé (voir CHEMINS_MODIFIABLES dans js/store.js) :", String(chemin).slice(0, 80));
    return;
  }
  if (valeur2 !== null && !["string", "number", "boolean"].includes(typeof valeur2)) return;
  const morceaux2 = String(chemin).split(".");
  if (morceaux2.some((m) => m.split("#").some((x) => CLES_INTERDITES.has(x)))) return;
  let cible = store.dossier;
  for (let i = 0; i < morceaux2.length - 1; i++) {
    const m = morceaux2[i];
    if (m.includes("#")) {
      const [liste4, id] = m.split("#");
      cible = Array.isArray(cible[liste4]) ? cible[liste4].find((x) => x.id === id) : null;
    } else cible = Object.prototype.hasOwnProperty.call(cible, m) ? cible[m] : null;
    if (!cible) return;
  }
  const cle3 = morceaux2.at(-1);
  if (chemin === "annee" && !(Number.isInteger(valeur2) && valeur2 >= 2e3 && valeur2 <= 2100)) {
    console.warn("modifier() : année refusée");
    return;
  }
  const rattachement = cle3 === "logement" && /^(journal|immos)#/.test(morceaux2[0]) && morceaux2.length === 2;
  const optionnel = !rattachement && CHAMPS_OPTIONNELS.has(cle3) && !Object.prototype.hasOwnProperty.call(cible, cle3);
  if (rattachement) {
    if (valeur2 !== "" && !(store.dossier.logements || []).some((l) => l.id === valeur2)) return;
  } else if (!optionnel && (!Object.prototype.hasOwnProperty.call(cible, cle3) || typeof cible[cle3] === "function")) {
    console.warn("modifier() : champ absent du dossier :", String(chemin).slice(0, 80));
    return;
  }
  if (!rattachement && cible[cle3] !== null && typeof cible[cle3] === "object") return;
  cible[cle3] = valeur2;
  if (/^immos#/.test(morceaux2[0]) && cle3 === "poste") {
    if (valeur2 === "terrains" || valeur2 === "constructions" && cible.duree === DUREE_MEUBLE) cible.duree = null;
    else if (valeur2 === "autres" && !cible.duree) cible.duree = DUREE_MEUBLE;
  }
  if (/^logements#/.test(morceaux2[0]) && cle3 === "adresse" && store.dossier.logements[0] === cible) store.dossier.bien.adresse = valeur2;
  if (chemin === "bien.adresse" && Array.isArray(store.dossier.logements) && store.dossier.logements[0]) store.dossier.logements[0].adresse = valeur2;
  if (!enLot) changer();
}
function ajouterLignesJournal(lignes4) {
  const d = store.dossier;
  if (!Array.isArray(lignes4) || !lignes4.length || d.journal.length + lignes4.length > 5e3) return null;
  const idsL = new Set((d.logements || []).map((l) => l.id));
  const propres = [];
  for (const l of lignes4) {
    const m = typeof l.montant === "number" && Number.isFinite(l.montant) ? Math.round(l.montant * 100) / 100 : NaN;
    if (!l || typeof l.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(l.date) || Number(l.date.slice(0, 4)) !== d.annee) return null;
    if (!CATEGORIES.some((c) => c.id === l.categorie) || !m || Math.abs(m) >= 1e9) return null;
    if (l.logement && !idsL.has(l.logement)) return null;
    propres.push({ id: uid(), date: l.date, libelle: txt(l.libelle, 200), categorie: l.categorie, montant: m, justificatif: "", remarque: txt(l.remarque, 500), logement: l.logement || "", ...l.aRevoir === true ? { aRevoir: true } : {}, ...(d.categoriesPerso || []).some((p3) => p3.id === l.perso && p3.base === l.categorie) ? { perso: l.perso } : {} });
  }
  d.journal.push(...propres);
  changer();
  return propres.map((l) => l.id);
}
function retirerLignesJournal(ids) {
  const a = new Set(Array.isArray(ids) ? ids : []);
  const avant = store.dossier.journal.length;
  store.dossier.journal = store.dossier.journal.filter((l) => !a.has(l.id));
  const n = avant - store.dossier.journal.length;
  if (n) changer();
  return n;
}
var enLot = false;
var CHEMINS_LOT = [/^emprunt\.mois\.([0-9]|1[01])\.(capital|interets|assurance)$/, /^emprunt\.crdBanque$/, /^foyer\.rembN1$/];
function modifierMontants(liste4) {
  if (!Array.isArray(liste4) || !liste4.length || liste4.length > 64) return false;
  for (const x of liste4) {
    if (!x || !CHEMINS_LOT.some((r) => r.test(x.chemin)) || !cheminModifiable(x.chemin)) return false;
    if (!(x.apres === null || typeof x.apres === "number" && Number.isFinite(x.apres) && Math.abs(x.apres) < 1e10)) return false;
    let cible = store.dossier;
    const m = x.chemin.split(".");
    for (const k2 of m.slice(0, -1)) cible = cible && Object.prototype.hasOwnProperty.call(cible, k2) ? cible[k2] : null;
    if (!cible || !Object.prototype.hasOwnProperty.call(cible, m.at(-1))) return false;
  }
  enLot = true;
  try {
    for (const x of liste4) modifier(x.chemin, x.apres);
  } finally {
    enLot = false;
  }
  changer();
  return true;
}
function changer() {
  store.modifie = true;
  store.revision += 1;
  enregistrerBrouillon();
  notifier();
  programmerAuto();
}
var minuterie = null;
var enCours = false;
function programmerAuto() {
  if (!store.auto || !store.fichier) return;
  clearTimeout(minuterie);
  minuterie = setTimeout(ecrireAuto, 1200);
}
async function ecrireAuto() {
  if (!store.auto || !store.fichier || !store.modifie) return;
  if (enCours) {
    programmerAuto();
    return;
  }
  enCours = true;
  try {
    const perm = store.fichier.queryPermission ? await store.fichier.queryPermission({ mode: "readwrite" }) : "granted";
    if (perm !== "granted") throw new Error("permission");
    const rev = store.revision, fichier = store.fichier;
    await ecrireFichier(fichier, await texteFichier());
    if (fichier !== store.fichier) return;
    store.erreurAuto = "";
    terminer(rev);
  } catch {
    store.auto = false;
    store.erreurAuto = "L'enregistrement automatique s'est arrêté : cliquez sur la disquette, en haut à droite, pour le relancer.";
    notifier();
  } finally {
    enCours = false;
  }
}
async function ecrireFichier(handle, texte3) {
  const w = await handle.createWritable();
  await w.write(texte3);
  await w.close();
}
async function activerAuto(handle) {
  if (!handle || !handle.createWritable) return false;
  try {
    let perm = handle.queryPermission ? await handle.queryPermission({ mode: "readwrite" }) : "granted";
    if (perm !== "granted" && handle.requestPermission) perm = await handle.requestPermission({ mode: "readwrite" });
    store.auto = perm === "granted";
  } catch {
    store.auto = false;
  }
  store.erreurAuto = "";
  return store.auto;
}
function remplacer(dossier, { fichier = null, nomFichier: nomFichier3 = null, avis = [], protege = null } = {}) {
  store.dossier = dossier;
  coffre = protege;
  if (coffre) effacerBrouillon();
  store.generation += 1;
  store.destinataire = { saisi: null, confirme: null };
  store.avis = Array.isArray(avis) ? avis.slice(0, 20) : [];
  store.fichier = fichier;
  if (!fichier) store.auto = false;
  store.telecharge = false;
  store.derniereSauvegarde = null;
  store.nomFichier = nomFichier3;
  store.modifie = false;
  enregistrerBrouillon();
  notifier();
}
function nomCopie(nom, quand = /* @__PURE__ */ new Date()) {
  const d = (n) => String(n).padStart(2, "0");
  const base2 = String(nom || nomParDefaut()).replace(/\.lmnp$/i, "").replace(/( \(\d{1,3}\))+$/, "").replace(/ \d{4}-\d{2}-\d{2}( a)? \d{2}h\d{2}( \(\d{1,3}\))?$/, "").trim();
  return `${base2} ${quand.getFullYear()}-${d(quand.getMonth() + 1)}-${d(quand.getDate())} ${d(quand.getHours())}h${d(quand.getMinutes())}.lmnp`;
}
function nomFichierSur(nom) {
  let n = String(nom || "").replace(/\.lmnp$/i, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 _-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  if (!n) n = nomParDefaut().replace(/\.lmnp$/, "");
  return n + ".lmnp";
}
function nomParDefaut() {
  const n = (nomLoueur(store.dossier.bien) || "mon-meuble").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "-");
  return `LMNP-${n || "mon-meuble"}-${store.dossier.annee}.lmnp`;
}
async function enregistrer(options3 = {}) {
  try {
    return await enregistrerFichier(options3);
  } catch (e) {
    if (!(e instanceof DossierTropGros)) throw e;
    store.auto = false;
    store.erreurAuto = "Dossier trop gros pour un fichier avec mot de passe : retirez le mot de passe dans la fenêtre « Enregistrer », puis recommencez. Rien n'a été enregistré.";
    notifier();
    return false;
  }
}
async function enregistrerFichier({ sous = false, nom = null, lieu = null } = {}) {
  store.nonEcrit = null;
  if (lieu === "telechargements") {
    store.fichier = null;
    store.auto = false;
    return telecharger(await texteFichier(), nom || store.nomFichier || nomParDefaut());
  }
  if (lieu === "choisir") sous = true;
  if ("showSaveFilePicker" in window) {
    try {
      if (!store.fichier || sous) {
        store.fichier = await window.showSaveFilePicker({
          suggestedName: nom || store.nomFichier || nomParDefaut(),
          types: [{ description: "Dossier LMNP pas à pas", accept: { "application/json": [".lmnp"] } }]
        });
        store.nomFichier = store.fichier.name;
      }
      const rev = store.revision;
      await ecrireFichier(store.fichier, await texteFichier());
      store.auto = true;
      store.erreurAuto = "";
      return terminer(rev);
    } catch (e) {
      if (e && e.name === "AbortError") return false;
      if (e instanceof DossierTropGros) throw e;
      store.nonEcrit = store.nomFichier;
      store.fichier = null;
      store.auto = false;
    }
  }
  return telecharger(await texteFichier(), nom || store.nomFichier || nomParDefaut());
}
var choixEmplacementPossible = () => typeof window !== "undefined" && "showSaveFilePicker" in window;
function telecharger(texte3, nom) {
  const url = URL.createObjectURL(new Blob([texte3], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nomCopie(nom);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  store.nomFichier = a.download;
  terminer();
  store.telecharge = true;
  notifier();
  return true;
}
function terminer(rev = store.revision) {
  store.telecharge = false;
  store.modifie = rev !== store.revision;
  if (store.modifie) programmerAuto();
  store.derniereSauvegarde = /* @__PURE__ */ new Date();
  noterEtat();
  notifier();
  return true;
}
var demanderMotDePasse = null;
function surMotDePasse(fn) {
  demanderMotDePasse = fn;
}
async function ouvrirCoffre(enveloppe) {
  if (!demanderMotDePasse) throw new Error("Ce dossier est protégé par un mot de passe.");
  for (let erreur2 = ""; ; ) {
    const mdp = await demanderMotDePasse(erreur2);
    if (mdp === null) throw new Error("Ouverture annulée : le dossier est protégé par un mot de passe.");
    try {
      return await dechiffrer(enveloppe, mdp);
    } catch (e) {
      if (!(e instanceof MotDePasseRefuse)) throw e;
      erreur2 = "Ce mot de passe n'ouvre pas le dossier. Vérifiez les majuscules et réessayez.";
    }
  }
}
async function lireFichierDossier(file2) {
  if (!file2 || typeof file2.text !== "function" || !(file2.size <= TAILLE_MAX_DOSSIER)) throw new Error("Ce fichier est trop gros pour être un dossier LMNP pas à pas (5 Mo au plus).");
  const lire8 = (t) => {
    if (t.length > TAILLE_MAX_DOSSIER) throw new Error("Ce fichier est trop gros pour être un dossier LMNP pas à pas (5 Mo au plus).");
    try {
      return JSON.parse(t);
    } catch {
      throw new Error("Ce fichier est illisible : ce n'est pas un dossier LMNP pas à pas.");
    }
  };
  let brut = lire8(await file2.text()), protege = null;
  if (estProtegeFichier(brut)) {
    const r = await ouvrirCoffre(brut);
    brut = lire8(r.texte);
    protege = r.coffre;
  }
  const avis = [];
  return { dossier: normaliser(brut, avis), avis, protege };
}
async function ouvrirDepuisFichier(file2, handle = null) {
  const { dossier, avis, protege } = await lireFichierDossier(file2);
  remplacer(dossier, { fichier: handle, nomFichier: file2.name, avis, protege });
}
{
  const b = chargerBrouillon();
  store.dossier = b || dossierVide();
  store.depuisBrouillon = !!b;
  const e = b ? lireEtat() : null;
  if (e) {
    store.modifie = e.modifie;
    store.nomFichier = e.nomFichier;
  }
}
var CLE_INSCRIPTION = PREFIXE_STOCKAGE + "inscription";
function lireInscription() {
  try {
    const brut = sessionStorage.getItem(CLE_INSCRIPTION);
    sessionStorage.removeItem(CLE_INSCRIPTION);
    if (!brut || brut.length > 500) return null;
    const o = JSON.parse(brut);
    const t = (v) => typeof v === "string" ? v.replace(INVISIBLES, "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 60) : "";
    const r = { prenom: t(o && o.prenom), nom: t(o && o.nom) };
    return r.prenom || r.nom ? r : null;
  } catch {
    return null;
  }
}

// site/js/justificatifs.js
var SANS_JUSTIF3 = "Sans justificatif (récurrence)";
var TAILLE_MAX = 10 * 1024 * 1024;
var LONGUEUR_MAX_NOM = 100;
function nettoyerNom(texte3, longueurMax = LONGUEUR_MAX_NOM) {
  let s3 = String(texte3 ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ").trim();
  if (s3.length > longueurMax) s3 = s3.slice(0, longueurMax).trim();
  s3 = s3.replace(/^[.\s]+|[.\s]+$/g, "");
  return s3;
}
function extension(nomOrigine, type = "") {
  const m = String(nomOrigine || "").match(/\.([A-Za-z0-9]{1,5})$/);
  if (m) return "." + m[1].toLowerCase();
  const parType = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png", "image/heic": ".heic", "image/webp": ".webp", "image/gif": ".gif" }[type];
  return parType || "";
}
function verifierFichier(f) {
  if (!f) return "Choisissez d’abord un fichier.";
  const type = String(f.type || "");
  const ext = extension(f.name, type);
  if (type === "image/svg+xml" || ext === ".svg" || ext === ".svgz") return "Les images SVG ne sont pas acceptées : utilisez un PDF ou une photo (JPEG, PNG).";
  const accepte = type === "application/pdf" || /^image\/(jpeg|png|gif|webp|heic|heif|tiff)$/.test(type) || /^\.(pdf|jpe?g|png|heic|heif|webp|gif|tiff?)$/.test(ext);
  if (!accepte) return "Ce fichier n’est ni un PDF ni une image (photo).";
  if (!(f.size > 0)) return "Ce fichier est vide.";
  if (f.size > TAILLE_MAX) return `Ce fichier dépasse 10 Mo (${(f.size / 1048576).toFixed(1).replace(".", ",")} Mo). Réduisez-le ou scannez-le en qualité plus faible.`;
  return null;
}
function nomFichier(ligne2, nomOrigine, type = "", autres = 0, annee = null) {
  const date2 = /^\d{4}-\d{2}-\d{2}$/.test(ligne2?.date || "") ? ligne2.date : annee ? `${annee}-01-01` : "";
  const cat = CAT[ligne2?.categorie]?.label || "Divers";
  const libelle = String(ligne2?.libelle || "").trim() || String(nomOrigine || "").replace(/\.[^.]+$/, "") || "Justificatif";
  let base2 = `${date2} ${cat} - ${libelle}`.replace(/[\\/:*?"<>|#%\n\r\t]+/g, " ").replace(/\s+/g, " ").trim();
  if (base2.length > 110) base2 = base2.slice(0, 110).trim();
  return base2 + (autres > 0 ? ` (+${autres})` : "") + (extension(nomOrigine, type) || ".pdf");
}
function dossierCategorie(idCategorie) {
  const c = CAT[idCategorie];
  return nettoyerNom(c ? c.label : "") || "Sans catégorie";
}
function cheminJustificatif(annee, premiereLigne, nomOrigine, type = "", autres = 0) {
  const dossiers = [String(annee), dossierCategorie(premiereLigne?.categorie)];
  const nom = nomFichier(premiereLigne, nomOrigine, type, autres, annee);
  return { dossiers, nom, chemin: [...dossiers, nom].join("/") };
}
function avecNumero(nom, i) {
  const m = String(nom).match(/^(.*?)(\.[^.]+)?$/);
  return `${m[1]} (${i})${m[2] || ""}`;
}
function nomLibre(nom, estPris) {
  let n = nom;
  for (let i = 2; estPris(n) && i < 1e3; i++) n = avecNumero(nom, i);
  return n;
}
var nomsPris = (d) => {
  const pris = new Set(d.journal.flatMap(fichiersDe));
  return (n) => pris.has(n);
};
var aUnFichier = (l) => !!(l && l.justificatif && l.justificatif !== SANS_JUSTIF3);
function lireRef(ligne2) {
  const m = String(ligne2?.ref || "").match(/^([^|]+)\|(\d{4}-\d{2}-\d{2})$/);
  return m ? { rec: m[1], echeance: m[2] } : null;
}
function refCoherente(ligne2, rec) {
  const r = lireRef(ligne2);
  if (!r || !rec || r.rec !== rec.id) return false;
  if ((ligne2.categorie || "") !== (rec.categorie || "")) return false;
  return String(ligne2.date || "").slice(0, 7) === r.echeance.slice(0, 7);
}
function recurrencesPeriode(dossier, ids) {
  const out = [];
  for (const id of ids) {
    const l = dossier.journal.find((x) => x.id === id);
    const r = lireRef(l);
    if (!r) continue;
    const rec = (dossier.recurrences || []).find((x) => x.id === r.rec);
    if (rec && rec.justif === "periode" && refCoherente(l, rec) && !out.includes(rec)) out.push(rec);
  }
  return out;
}
function appliquerJustificatif(dossier, ids, chemin, { periode: periode2 = true } = {}) {
  let propagees = 0;
  const faites = [], pleines = [];
  const vus = new Set(ids);
  for (const id of ids) {
    const l = dossier.journal.find((x) => x.id === id);
    if (!l) continue;
    if (ajouterPiece(l, chemin) || fichiersDe(l).includes(chemin)) faites.push(id);
    else pleines.push(id);
  }
  const recs = periode2 ? recurrencesPeriode(dossier, faites) : [];
  for (const rec of recs) {
    if (!rec.lien || !dossier.journal.some((l) => fichiersDe(l).includes(rec.lien))) rec.lien = chemin;
    for (const l of dossier.journal) {
      if (vus.has(l.id)) continue;
      const r = lireRef(l);
      if (!r || r.rec !== rec.id) continue;
      if (!l.justificatif || l.justificatif === SANS_JUSTIF3) {
        l.justificatif = chemin;
        propagees++;
        vus.add(l.id);
      }
    }
  }
  return { lignes: faites.length, faites, pleines, propagees, recurrences: recs.map((r) => r.libelle || r.id) };
}
function lignesSansJustificatif(dossier) {
  const an2 = String(dossier.annee);
  return dossier.journal.filter((l) => pieceManquante(l) && (!l.date || l.date.startsWith(an2))).sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
}
var nomSimple = (s3) => String(s3 ?? "").normalize("NFC").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff\ufff9-\ufffb]/g, "").replace(/\s+/g, " ").trim();
function decouperChemin(chemin) {
  return String(chemin || "").split("/").map((s3) => s3.trim()).filter((s3) => s3 && s3 !== "." && s3 !== "..");
}
var surTelephone = () => typeof navigator !== "undefined" && (navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ""));
var apiDossierDisponible = () => typeof window !== "undefined" && !surTelephone() && "showDirectoryPicker" in window && typeof indexedDB !== "undefined";
var BASE = "lmnp-essai-appli";
var MAGASIN = "poignees";
var CLE2 = "justificatifs";
function base() {
  return new Promise((ok, ko) => {
    const req = indexedDB.open(BASE, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(MAGASIN);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => ko(req.error);
  });
}
async function transaction(mode2, fn) {
  const db = await base();
  return new Promise((ok, ko) => {
    const tx = db.transaction(MAGASIN, mode2);
    const req = fn(tx.objectStore(MAGASIN));
    tx.oncomplete = () => {
      db.close();
      ok(req && req.result);
    };
    tx.onerror = () => {
      db.close();
      ko(tx.error);
    };
  });
}
var memoriserDossier = (h) => transaction("readwrite", (s3) => s3.put(h, CLE2));
async function lireDossierMemorise() {
  try {
    if (typeof indexedDB.databases === "function" && !(await indexedDB.databases()).some((b) => b.name === BASE)) return null;
    return await transaction("readonly", (s3) => s3.get(CLE2));
  } catch {
    return null;
  }
}
var oublierDossier = () => transaction("readwrite", (s3) => s3.delete(CLE2));
async function oublierTout() {
  if (typeof indexedDB === "undefined") return false;
  try {
    await oublierDossier();
  } catch {
  }
  return new Promise((ok) => {
    try {
      const req = indexedDB.deleteDatabase(BASE);
      req.onsuccess = () => ok(true);
      req.onerror = () => ok(false);
      req.onblocked = () => ok(false);
    } catch {
      ok(false);
    }
  });
}
async function permission(h, demander = false) {
  if (!h) return "denied";
  const opts = { mode: "readwrite" };
  let p3;
  try {
    p3 = await h.queryPermission(opts);
  } catch {
    return "denied";
  }
  if (p3 === "granted" || !demander) return p3;
  try {
    return await h.requestPermission(opts);
  } catch (e) {
    return e?.name === "SecurityError" || e?.name === "NotAllowedError" ? "prompt" : "denied";
  }
}
async function existe(dir, nom) {
  try {
    await dir.getFileHandle(nom);
    return true;
  } catch {
    return false;
  }
}
async function copierDansDossier(racine2, dossiers, nom, fichier) {
  let dir = racine2;
  for (const d of dossiers) dir = await dir.getDirectoryHandle(d, { create: true });
  let final = nom;
  for (let i = 2; await existe(dir, final) && i < 1e3; i++) final = avecNumero(nom, i);
  nom = final;
  const h = await dir.getFileHandle(nom, { create: true });
  let w = null;
  try {
    w = await h.createWritable();
    await w.write(fichier);
    await w.close();
    if ((await h.getFile()).size !== fichier.size) throw new Error("copie incomplète");
  } catch (e) {
    try {
      await w?.abort();
    } catch {
    }
    try {
      await dir.removeEntry(nom);
    } catch {
    }
    throw e;
  }
  return [...dossiers, nom].join("/");
}
function telechargerCopie(fichier, nom) {
  const url = URL.createObjectURL(new Blob([fichier], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
}
async function lireDansDossier(racine2, chemin) {
  const morceaux2 = decouperChemin(chemin);
  if (!morceaux2.length) throw new Error("Chemin de justificatif vide.");
  let dir = racine2;
  const trouver3 = async (d, nom, dossier) => {
    try {
      return await (dossier ? d.getDirectoryHandle(nom) : d.getFileHandle(nom));
    } catch (e) {
      const voulu = nomSimple(nom);
      for await (const [n, x] of d.entries()) if (x.kind === "directory" === dossier && nomSimple(n) === voulu) return x;
      throw e;
    }
  };
  try {
    for (const d of morceaux2.slice(0, -1)) dir = await trouver3(dir, d, true);
    return await (await trouver3(dir, morceaux2.at(-1), false)).getFile();
  } catch {
    throw new Error(`Fichier introuvable dans le dossier « ${racine2.name} » : ${chemin}.${morceaux2.length === 1 ? " Il est peut-être dans vos téléchargements." : ""}`);
  }
}
async function typeOuvrableSur(fichier) {
  const t = new Uint8Array(await fichier.slice(0, 16).arrayBuffer());
  const debut = (...octets2) => octets2.every((o, i) => t[i] === o);
  if (debut(37, 80, 68, 70, 45)) return "application/pdf";
  if (debut(255, 216, 255)) return "image/jpeg";
  if (debut(137, 80, 78, 71, 13, 10, 26, 10)) return "image/png";
  if (debut(71, 73, 70, 56)) return "image/gif";
  if (debut(82, 73, 70, 70) && t[8] === 87 && t[9] === 69 && t[10] === 66 && t[11] === 80) return "image/webp";
  return null;
}

// site/js/filtres.js
var FILTRES_VIDES = Object.freeze({ texte: "", type: "", mois: "", justif: "", postes: Object.freeze([]), min: "", max: "", revoir: "", tri: "" });
var TRIS = ["date", "-date", "libelle", "-libelle", "poste", "-poste", "montant", "-montant"];
var TYPES = {
  recettes: ["produit"],
  depenses: ["charge", "fiscal"],
  amortissable: ["immobilisation"],
  hors: ["hors_resultat"]
};
var sansAccents2 = (s3) => String(s3 || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
var aJustificatif = (l) => etatPiece(l) === "joint" || l.enMain === true;
var borne = (x) => {
  const n = typeof x === "number" ? x : Number(String(x ?? "").replace(/\s/g, "").replace(",", "."));
  return String(x ?? "").trim() !== "" && Number.isFinite(n) && Math.abs(n) < 1e9 ? n : "";
};
function nettoyerFiltres(f = {}) {
  return {
    texte: String(f.texte || "").slice(0, 100),
    type: Object.hasOwn(TYPES, f.type) ? f.type : "",
    mois: /^(0[1-9]|1[0-2])$/.test(f.mois || "") ? f.mois : "",
    justif: f.justif === "avec" || f.justif === "sans" ? f.justif : "",
    postes: Array.isArray(f.postes) ? [...new Set(f.postes.filter((x) => typeof x === "string" && x.length <= 80))].slice(0, 80) : [],
    min: borne(f.min),
    max: borne(f.max),
    revoir: f.revoir === "oui" ? "oui" : "",
    tri: TRIS.includes(f.tri) && f.tri !== "date" ? f.tri : ""
  };
}
function filtrerJournal(lignes4, filtres2, nomCategorie2 = (l) => CAT[l.categorie]?.label || "") {
  const f = nettoyerFiltres(filtres2);
  const q = sansAccents2(f.texte.trim());
  return lignes4.filter((l) => {
    if (f.type) {
      const t = CAT[l.categorie]?.type;
      if (!TYPES[f.type].includes(t)) return false;
    }
    if (f.mois && (typeof l.date !== "string" || l.date.slice(5, 7) !== f.mois)) return false;
    if (f.justif === "avec" && !aJustificatif(l)) return false;
    if (f.justif === "sans" && aJustificatif(l)) return false;
    if (f.postes.length && !f.postes.includes(nomCategorie2(l))) return false;
    if (f.min !== "" && !(typeof l.montant === "number" && l.montant >= f.min)) return false;
    if (f.max !== "" && !(typeof l.montant === "number" && l.montant <= f.max)) return false;
    if (f.revoir === "oui" && l.aRevoir !== true) return false;
    if (q) {
      const champ3 = sansAccents2(`${l.libelle} ${nomCategorie2(l)} ${CAT[l.categorie]?.label || ""} ${l.remarque || ""}`);
      if (!champ3.includes(q)) return false;
    }
    return true;
  });
}
var filtresActifs = (f) => Object.entries(nettoyerFiltres(f)).some(([k2, v]) => k2 !== "tri" && (Array.isArray(v) ? v.length : v !== ""));
function trierJournal(lignes4, tri, nomCategorie2 = (l) => CAT[l.categorie]?.label || "") {
  const t = TRIS.includes(tri) ? tri : "date", sens = t.startsWith("-") ? -1 : 1, col = t.replace("-", "");
  const cle3 = (l) => col === "date" ? l.date || "" : col === "libelle" ? sansAccents2(l.libelle) : col === "poste" ? sansAccents2(nomCategorie2(l)) : typeof l.montant === "number" ? l.montant : "";
  const date2 = (a, b) => (a.date || "9999").localeCompare(b.date || "9999");
  return [...lignes4].sort((a, b) => {
    const x = cle3(a), y = cle3(b);
    if (x === "" || y === "") return (x === "") - (y === "") || date2(a, b);
    const c = typeof x === "number" ? x - y : x.localeCompare(y, "fr");
    return c * sens || date2(a, b);
  });
}

// site/js/salutation.js
function paques(a) {
  const b = Math.floor(a / 100), c = a % 100, d = Math.floor(b / 4), e = b % 4;
  const g = Math.floor((8 * b + 13) / 25), h = (19 * (a % 19) + b - d - g + 15) % 30;
  const l = (32 + 2 * e + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a % 19 + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return [Math.floor(n / 31), n % 31 + 1];
}
var SAISONS = [
  [1224, 1226, "Joyeux Noël"],
  [1220, 1231, "Bonnes fêtes"],
  [101, 115, "Bonne année"],
  [501, 501, "Bon 1er mai"],
  [621, 627, "Bel été"],
  [714, 714, "Bon 14 juillet"],
  [901, 907, "Bonne rentrée"]
];
function salutation(date2 = /* @__PURE__ */ new Date()) {
  const jour = (d) => (d.getMonth() + 1) * 100 + d.getDate();
  const [m, j] = paques(date2.getFullYear()), dimanche = new Date(date2.getFullYear(), m - 1, j), lundi = new Date(date2.getFullYear(), m - 1, j + 1);
  const n = jour(date2);
  if (n === jour(dimanche) || n === jour(lundi)) return "Joyeuses Pâques";
  const s3 = SAISONS.find(([du, au]) => n >= du && n <= au);
  if (s3) return s3[2];
  const h = date2.getHours();
  return h >= 5 && h < 18 ? "Bonjour" : "Bonsoir";
}

// site/js/cibles.js
var texte2 = (x) => String(x).replace(/["\\]/g, "\\$&").replace(/[\n\r\f]/g, " ");
var caseDe = (chemin) => /(^bien\.domicile|\.adresse)$/.test(chemin) ? `[data-adresse="${texte2(chemin)}"][data-part="rue"]` : `[data-bind="${texte2(chemin)}"]`;
var cases = (etape2, ...chemins) => ({ etape: etape2, sel: chemins.map(caseDe) });
var AJOUT_BIEN = { etape: 3, sel: ["#ajout-immo"] };
var AJOUT_LIGNE = { etape: 5, sel: ["#ajout-journal"] };
var vide = (x) => x === null || x === void 0 || x === "";
function champDuBien(im) {
  const p3 = im.problemes?.[0] || "";
  if (/incomplète/.test(p3)) return Number(im.valeur) ? "miseEnService" : "valeur";
  if (/durée/i.test(p3) && !/cumul/i.test(p3)) return "duree";
  if (/sortie|Sorti|Vendu/.test(p3)) return "sortie";
  if (/Mise en service/.test(p3)) return "miseEnService";
  return /cumul/i.test(p3) ? "cumulDebut" : "valeur";
}
var cibleBien = (im, champ3) => im ? { etape: 3, bien: im.id, sel: [caseDe(`immos#${im.id}.${champ3}`)] } : AJOUT_BIEN;
var lignes = (L, champ3) => L.length ? cases(5, ...L.map((l) => `journal#${l.id}.${champ3}`)) : AJOUT_LIGNE;
var FIXES = {
  "Statut de loueur professionnel": cases(1, "foyer.autresRevenus"),
  "Location de courte durée": cases(1, "bien.courteDuree"),
  "Type de location": cases(1, "bien.courteDuree"),
  "Début d'activité": cases(1, "bien.debutActivite"),
  "Comptabilité super-simplifiée": cases(1, "optionSuperSimplifiee"),
  "Adresse de votre domicile": cases(1, "bien.domicile"),
  "Service des impôts des entreprises": cases(1, "bien.sie"),
  "Banque au 31 décembre": cases(2, "cloture.dispo"),
  "Loyers à recevoir": cases(2, "cloture.clients"),
  "Loyers à recevoir du 1er janvier": cases(2, "cloture.clients"),
  "Caution au 31 décembre": cases(2, "cloture.depot"),
  "Caution rendue": cases(4, "emprunt.crdBanque"),
  "Caution ou prêt": cases(4, "emprunt.aucun"),
  "Reprise : bilan d'ouverture équilibré": { etape: 2, sel: ["#etat-ouverture"] },
  "Déficits antérieurs à ventiler": { etape: 2, sel: ["[data-deficit]"] },
  "Reports de la période avant le réel": cases(2, "reprise.ard"),
  "Logement absent des biens": AJOUT_BIEN,
  "Emprunt sans capital de départ": cases(4, "emprunt.nouveau"),
  "Intérêts sans emprunt déclaré": cases(4, "emprunt.nouveau"),
  "Prêt": cases(4, "emprunt.aucun"),
  "Capital à rembourser l'an prochain": cases(4, "foyer.rembN1"),
  "Capital restant dû": cases(4, "emprunt.crdBanque"),
  "Loyers des 12 mois": AJOUT_LIGNE,
  "Taxe foncière": AJOUT_LIGNE,
  CFE: AJOUT_LIGNE,
  "Assurance propriétaire non occupant": AJOUT_LIGNE,
  "Saisie de l'année": { etape: 5, sel: [".validation button"] }
};
function doublons(L, cle3) {
  const n = /* @__PURE__ */ new Map();
  for (const l of L) n.set(cle3(l), (n.get(cle3(l)) || 0) + 1);
  return L.filter((l) => n.get(cle3(l)) > 1);
}
function cibleControle(c, d, r) {
  const t = c.titre, I = r.immos, J = r.lignes, avec = J.filter((l) => !vide(l.montant));
  if (typeof c.aller === "string") return { vue: c.aller };
  if (t === "Liasse de l'an dernier") return d.reprise.premierReel === false ? cases(2, "reprise.brut") : { etape: 2, ouvrir: "reprise" };
  if (t === "Emprunt sans capital de départ" && c.aller === 2) return cases(2, "reprise.emprunt");
  if (FIXES[t]) return FIXES[t];
  const poste = POSTES_BILAN.find((p3) => t === `${p3.label} au 1er janvier`);
  if (poste) return cases(2, `cloture.${poste.cle}`);
  if (t === "Montant négatif au bilan") {
    const P = POSTES_BILAN.filter((p3) => c.detail.includes(p3.label));
    return P.length ? cases(2, ...P.map((p3) => `cloture.${p3.cle}`)) : { etape: 2 };
  }
  const cite = I.find((i) => c.detail.includes(`« ${i.designation || "sans nom"} »`));
  if (t === "Biens amortis") {
    const im = I.find((i) => i.problemes.length);
    return im ? cibleBien(im, champDuBien(im)) : AJOUT_BIEN;
  }
  if (t === "Durée très longue" || t === "Durée d'un logement") return cibleBien(cite, "duree");
  if (t === "Cumul d'amortissement inhabituel") return cibleBien(cite, "cumulDebut");
  if (t === "Amortissement avant la location") return cibleBien(cite, "miseEnService");
  if (t === "Part du terrain") {
    const T = I.filter((i) => i.poste === "terrains");
    return T.length && c.detail.startsWith("Le terrain représente") ? cibleBien(T[0], "valeur") : AJOUT_BIEN;
  }
  if (t === "Reprise : valeur des biens" || t === "Reprise : amortissements cumulés") return Number(d.reprise.brut) > 0 ? { etape: 3, sel: ["#total-biens"] } : cases(2, t.endsWith("biens") ? "reprise.brut" : "reprise.amort");
  if (t === "Achats amortissables reportés") return c.etape === 5 ? AJOUT_LIGNE : AJOUT_BIEN;
  if (t === "Échéances de l'emprunt") return cases(4, ...d.emprunt.mois.map((m, i) => vide(m.capital) ? `emprunt.mois.${i}.capital` : "").filter(Boolean));
  const ok = new Set(d.logements.map((l) => l.id));
  if (t === "Logement de chaque ligne") return c.etape === 3 ? cibleBien(I.find((i) => !ok.has(i.logement)), "logement") : lignes(J.filter((l) => !ok.has(l.logement)), "logement");
  if (t === "Lignes sans catégorie") return lignes(avec.filter((l) => !CAT[l.categorie]), "categorie");
  if (t === "Lignes sans date valable") return lignes(avec.filter((l) => !l.d), "date");
  if (t === "Dates hors de l'année") return lignes(J.filter((l) => l.d && !l.dansExercice), "date");
  if (t === "Montants illisibles") return lignes(avec.filter((l) => !l.montantLisible), "montant");
  if (t === "Montants à compléter") return lignes(J.filter((l) => l.categorie && vide(l.montant) && (!l.d || l.dansExercice)), "montant");
  if (t === "Montants négatifs") return lignes(J.filter((l) => Number(l.montant) < 0 && l.categorie !== "depot_garantie"), "montant");
  if (t === "Total négatif") return lignes(J.filter((l) => l.dansExercice && Number(l.montant) < 0 && c.detail.includes(`« ${CAT[l.categorie]?.label} »`)), "montant");
  if (t.startsWith("Petit équipement de plus de")) return lignes(J.filter((l) => l.dansExercice && l.categorie === "petit_equipement" && Number(l.montant) > regles(d.annee).seuils.immo), "categorie");
  if (t === "Dépense en double ?") return lignes(doublons(J.filter((l) => l.dansExercice && CAT[l.categorie]?.type === "charge" && Number(l.montant) > 0), (l) => [l.date, l.categorie, Number(l.montant), String(l.libelle || "").trim().toLowerCase(), l.logement || ""].join("|")), "libelle");
  if (t === "Deux loyers le même mois") return lignes(doublons(J.filter((l) => l.dansExercice && l.categorie === "loyers" && Number(l.montant) > 0), (l) => `${d.logements.length > 1 ? l.logement || "" : ""}|${typeof l.mois === "string" ? l.mois : String(l.date).slice(0, 7)}`), "date");
  if (t === "Justificatifs") {
    const L = avec.filter(pieceManquante);
    return L.length ? { etape: 5, sel: L.map((l) => `[data-action="j-preparer"][data-ligne="${texte2(l.id)}"]`) } : AJOUT_LIGNE;
  }
  return { etape: typeof c.aller === "number" ? c.aller : c.etape };
}

// site/js/etapes.js
var cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
var caseFaite = (d, l) => d.liasseFaites[cleLiasse(l)] === String(l.valeur);
var caseChangee = (d, l) => typeof d.liasseFaites[cleLiasse(l)] === "string" && !caseFaite(d, l);
var vide2 = (x) => x === null || x === void 0 || String(x).trim() === "";
var alertes = (d, r, n) => r.controles.filter((c) => c.etape === n && c.niveau === "alerte").map((c) => ({ texte: `${c.titre}. ${c.detail}`, cible: cibleControle(c, d, r) }));
var aVerifier = (r) => r.controles.filter((c) => c.niveau === "verifier");
var manques = (n, d, r) => pointsManquants(n, d, r).map((x) => x.texte);
function pointsManquants(n, d, r) {
  const m = [], dire3 = (texte3, cible) => m.push({ texte: texte3, cible });
  const B = d.bien;
  switch (n) {
    case 1: {
      if (vide2(B.nom)) dire3("Votre nom.", cases(1, "bien.nom"));
      if (vide2(B.prenom) && !/\S\s+\S/.test(String(B.nom || ""))) dire3("Votre prénom.", cases(1, "bien.prenom"));
      if (!/^\d{14}$/.test(String(B.siret).replace(/\s/g, ""))) dire3("Le numéro SIRET (14 chiffres).", cases(1, "bien.siret"));
      const L = d.logements, sans = L.map((l, i) => vide2(l.adresse) ? i + 1 : 0).filter(Boolean);
      if (sans.length) dire3(L.length > 1 ? `L'adresse ${sans.length > 1 ? "des logements" : "du logement"} ${sans.join(", ")}.` : "L'adresse du logement loué.", { etape: 1, logement: L[sans[0] - 1].id, sel: [caseDe(`logements#${L[sans[0] - 1].id}.adresse`)] });
      if (B.courteDuree !== "oui" && B.courteDuree !== "non") dire3("La réponse à « Louez-vous à la nuitée ou à la semaine ? ».", cases(1, "bien.courteDuree"));
      break;
    }
    case 2:
      if (!repriseSaisie(d)) {
        if (d.reprise.premierReel === false) dire3("La valeur des biens de votre liasse de l'an dernier (case 028).", cases(2, "reprise.brut"));
        else dire3("La réponse à « L'an dernier, aviez-vous déjà une liasse au régime réel ? ».", { etape: 2, ouvrir: "reprise" });
      } else if (!r.valeurs.ouv_ok) dire3("Le bilan au 1er janvier ne tombe pas juste : un montant est faux ou oublié.", { etape: 2, sel: ["#etat-ouverture"] });
      break;
    case 3:
      if (!d.immos.length) dire3("Au moins un bien : le terrain, le logement, les meubles.", { etape: 3, sel: ["#ajout-immo"] });
      break;
    case 4:
      if (!empruntFait(d)) {
        if (!aUnEmprunt(d)) dire3(...d.emprunt.aucun === false ? ["Le montant du prêt et ses échéances.", cases(4, "emprunt.nouveau")] : ["La réponse à « Avez-vous un prêt pour ce logement ? ».", cases(4, "emprunt.aucun")]);
        else if (Number(d.reprise.emprunt) > 0 || Number(d.emprunt.nouveau) > 0) dire3("Les échéances du prêt, mois par mois.", cases(4, ...d.emprunt.mois.map((x, i) => vide2(x.capital) ? `emprunt.mois.${i}.capital` : "").filter(Boolean)));
        else dire3("Le montant du prêt : au 1er janvier (étape 2), ou débloqué cette année.", cases(4, "emprunt.nouveau"));
      }
      break;
    case 5:
      if (!d.journal.length) dire3("Les loyers et les dépenses de l'année.", { etape: 5, sel: ["#ajout-journal"] });
      break;
    case 6: {
      const reste = [1, 2, 3, 4, 5].filter((e) => !etapeFaite(e, d, r));
      if (reste.length) dire3(`${reste.length > 1 ? "Les étapes" : "L'étape"} ${reste.join(", ")} : pas encore ${reste.length > 1 ? "terminées" : "terminée"}.`, { etape: reste[0] });
      const al = r.controles.filter((c) => c.niveau === "alerte");
      if (al.length) dire3(`${pl(al.length, "alerte", "alertes")} à corriger : ${[...new Set(al.map((c) => c.titre))].join(", ")}.`, cibleControle(al[0], d, r));
      break;
    }
    default:
  }
  return n < 6 ? [...m, ...m.length && (n === 2 || n === 3) ? [] : alertes(d, r, n)] : m;
}
function rappels(n, d, r) {
  const point2 = (c) => ({ titre: c.titre, detail: c.detail, cible: cibleControle({ etape: n, ...c }, d, r) });
  if (n === 6) return aVerifier(r).map(point2);
  const out = [];
  if (n === 1 && vide2(d.bien.domicile)) out.push(point2({ titre: "Adresse de votre domicile", detail: "Vide." }));
  if (n === 1 && vide2(d.bien.sie)) out.push(point2({ titre: "Service des impôts des entreprises", detail: "Vide." }));
  if (n === 2 && vide2(d.cloture.dispo)) out.push(point2({ titre: "Banque au 31 décembre", detail: `Le solde du compte de la location n'est pas indiqué. Vous pourrez le remplir une fois ${d.annee} terminée (0 si vous n'avez pas de compte à part).` }));
  return [...out, ...aVerifier(r).filter((c) => c.etape === n && c.titre !== TITRE_SAISIE).map(point2)];
}
var TITRE_SAISIE = "Saisie de l'année";
var empreinte2 = (c) => {
  let h = 5381;
  for (const x of c.detail) h = (h * 33 + x.codePointAt(0)) % 4294967296;
  return `${c.titre.slice(0, 80)}|${h.toString(36)}`;
};
function estValidee(n, d, r) {
  if (n === 5) return d.saisieFinie === true;
  if (n === 6) return d.validees.includes(6) && aVerifier(r).every((c) => d.relus.includes(empreinte2(c)));
  return d.validees.includes(n);
}
function valider(n, d, r, oui = true) {
  if (oui && manques(n, d, r).length) return false;
  if (n === 5) d.saisieFinie = oui;
  else d.validees = [.../* @__PURE__ */ new Set([...d.validees.filter((x) => x !== n), ...oui ? [n] : []])].sort();
  if (n === 6) d.relus = oui ? aVerifier(r).map(empreinte2) : [];
  return true;
}
function etapeFaite(n, d, r) {
  if (n === 7) return r.liasse.length > 0 && r.liasse.every((l) => caseFaite(d, l));
  if (!(n >= 1 && n <= 6) || !estValidee(n, d, r)) return false;
  return manques(n, d, r).length === 0 && (n < 6 || etatDossier(r.controles) !== "bloquant");
}

// site/js/vues/accueil.js
var ETAPES = [
  [1, "Votre bien"],
  [2, "Reprise de l'an dernier"],
  [3, "Biens amortis"],
  [4, "L'emprunt"],
  [5, "Recettes et dépenses"],
  [6, "Vérifications"],
  [7, "Liasse à recopier"]
];
var vide3 = (x) => x === null || x === void 0 || x === "";
var entier = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
function compteurs(d, r) {
  const v = r.valeurs;
  return {
    loyers: v.moisLoyer,
    echeances: d.emprunt.mois.filter((m) => !vide3(m.capital) && Number.isFinite(Number(m.capital))).length,
    taxeFonciere: v.totCat.taxe_fonciere,
    cfe: v.c243,
    pno: v.totCat.pno,
    // Journal : montant renseigné, justificatif vide (toutes les lignes, comme le classeur)
    sansJustif: d.journal.filter((l) => !vide3(l.montant) && pieceManquante(l)).length,
    // Journal : catégorie renseignée, montant vide, ligne de l'exercice (ou sans date)
    aCompleter: r.lignes.filter((l) => l.categorie && vide3(l.montant) && (!l.d || l.dansExercice)).length
  };
}
function detail(n, d, r, k2) {
  const v = r.valeurs;
  switch (n) {
    case 1: {
      return esc(nomLoueur(d.bien).slice(0, 80)) || "Nom, SIRET, adresse";
    }
    case 2:
      if (d.reprise.premierReel) return "Première année au réel";
      return Number(d.reprise.brut) > 0 ? v.ouv_ok ? "Bilan équilibré" : `Écart de ${entier(v.ecart_ouv)} €` : "Liasse de l'an dernier";
    case 3:
      return d.immos.length ? `${d.immos.length} bien${d.immos.length > 1 ? "s" : ""}` : "Logement, meubles, travaux";
    case 4:
      return aUnEmprunt(d) ? `${k2.echeances}/12 mois saisis` : d.emprunt.aucun === true ? "Pas de prêt" : "Aucun emprunt saisi";
    case 5:
      return d.journal.length ? `${d.journal.length} ligne${d.journal.length > 1 ? "s" : ""} · ${k2.loyers}/12 loyers` : "Loyers, charges, taxes";
    case 6:
      return "";
    case 7: {
      const f = r.liasse.filter((l) => caseFaite(d, l)).length;
      return `${f}/${r.liasse.length} cases recopiées`;
    }
    default:
      return "";
  }
}
var accueil_default = {
  id: "accueil",
  titre: "Tableau de bord",
  sous: "toutes les étapes",
  icone: "⌂",
  menu: false,
  rendre(ctx2) {
    const d = ctx2.dossier, r = ctx2.resultat, v = r.valeurs;
    const etat6 = etatDossier(r.controles);
    const k2 = compteurs(d, r);
    const faites = ETAPES.map(([n]) => etapeFaite(n, d, r));
    const nbFaites = faites.filter(Boolean).length;
    const prochaine = ETAPES.find(([n]) => !faites[n - 1]);
    const prenom = String(d.bien.prenom || "").trim().slice(0, 40);
    const salut = salutation();
    const suite2 = prochaine ? `<button type="button" class="heros-suite" data-etape="${prochaine[0]}"><span class="heros-suite-lib">Prochaine étape</span> <span class="heros-suite-n" aria-hidden="true">${prochaine[0]}</span> <span class="heros-suite-t">${esc(prochaine[1])}</span></button>` : `<p class="heros-suite fini">Tout est prêt : il ne reste plus qu'à déclarer.</p>`;
    const carte2 = ([n, t]) => {
      const al = r.controles.filter((c) => (n === 6 || c.etape === n) && c.niveau === "alerte").length;
      const enCours2 = prochaine && prochaine[0] === n;
      let lu, cls;
      if (al) {
        lu = `${al} alerte${al > 1 ? "s" : ""}`;
        cls = "alerte";
      } else if (faites[n - 1]) {
        lu = "Fait";
        cls = "cochee";
      } else if (enCours2) {
        lu = "À faire maintenant";
        cls = "";
      } else {
        lu = "À faire";
        cls = "";
      }
      const coche = cls === "alerte" ? '<span aria-hidden="true">!</span>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
      const vt = r.controles.filter((c) => c.niveau === "verifier").length, at = r.controles.filter((c) => c.niveau === "alerte").length;
      const attend = n < 7 && !al && !faites[n - 1] && !estValidee(n, d, r) && !manques(n, d, r).length;
      const det = attend ? "Rempli : à confirmer" : n === 6 ? { pret: "Prêt à déclarer", a_revoir: `${vt} point${vt > 1 ? "s" : ""} à relire`, bloquant: `${at} alerte${at > 1 ? "s" : ""} à corriger` }[etat6] : detail(n, d, r, k2);
      return `<button type="button" class="carte-etape ${enCours2 ? "active" : ""}" data-etape="${n}">
        <span class="carte-haut"><span class="num" aria-hidden="true">${n}</span><span class="case-etape ${cls}">${coche}<span class="sr-only">${lu}</span></span></span>
        <span class="carte-titre">${esc(t)}</span>
        <span class="carte-detail">${det}</span>
        <span class="carte-bas" aria-hidden="true">${enCours2 ? "Continuer" : "Ouvrir"}</span></button>`;
    };
    const M = ctx2.messageAccueil;
    const annonce = M ? `<section class="annonce" role="status"><div><p><strong>✓ ${esc(M.fait)}</strong></p>
      <p>${M.confirmer ? `Il reste à confirmer l'étape ${M.etape}, « ${esc(M.titre)} ».` : M.commencee ? `Maintenant, finissez l'étape ${M.etape}, « ${esc(M.titre)} » : ${esc(M.quoi)}.` : `Maintenant, remplissez l'étape ${M.etape}, « ${esc(M.titre)} » : ${esc(M.quoi)}.`}</p></div>
      <button type="button" class="bouton citron" data-etape="${M.etape}">${M.confirmer ? "Ouvrir" : M.commencee ? "Finir" : "Remplir"} l'étape ${M.etape}</button></section>` : "";
    return `<div class="m-accueil">${annonce}
    <section class="heros" aria-labelledby="t-heros">
      <div class="heros-texte">
        <h1 id="t-heros">${prenom ? `${salut} ${esc(prenom)}` : `${salut}, alors on commence ?`}<span class="sr-only"> — ${nbFaites} étape${nbFaites > 1 ? "s" : ""} sur 7 faite${nbFaites > 1 ? "s" : ""}</span></h1>
        ${suite2}
      </div>
      <div class="heros-droite">
        <div class="heros-chiffres">
          <div class="heros-tuile"><p>Recettes de l'année <span class="sr-only">(loyers, charges refacturées et autres recettes de la location)</span></p><strong>${entier(v.recettes)} €</strong></div>
          <div class="heros-tuile"><p>${v.rf < 0 ? "Déficit fiscal" : "Résultat fiscal"}</p><strong>${entier(Math.abs(v.rf))} €</strong></div>
        </div>
      </div>
    </section>

    <div class="grille-cartes">
      ${ETAPES.map(carte2).join("")}
      <button type="button" class="carte-etape carte-pdf" data-vue="formulaires">
        <span class="carte-haut"><span class="num" aria-hidden="true">★</span><span class="puce ${etat6 === "bloquant" || !d.journal.length ? "alerte" : "pdf"}">${etat6 === "bloquant" || !d.journal.length ? "Brouillon" : "À imprimer"}</span></span>
        <span class="carte-titre">La liasse en PDF</span>
        <span class="carte-detail">Au format officiel, à garder</span>
        <span class="carte-bas" aria-hidden="true">Ouvrir</span></button>
    </div>

    </div>`;
  }
};

// site/js/vues/recurrences.js
var limite = "";
var fen = null;
var aujourdhui = () => {
  const n = /* @__PURE__ */ new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};
var GROUPES = [["produit", "Recettes"], ["charge", "Dépenses"], ["fiscal", "Fonds ALUR"], ["immobilisation", "Achat amortissable"], ["hors_resultat", "Hors résultat"]];
var optionsCategorie = (sel) => '<option value="">Choisir…</option>' + GROUPES.map(([t, lab]) => `<optgroup label="${lab}">` + CATEGORIES.filter((c) => c.type === t && (!CATEGORIES_EXCLUES.includes(c.id) || c.id === sel)).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.label)}</option>`).join("") + "</optgroup>").join("");
var majuscule = (s3) => s3 ? s3[0].toUpperCase() + s3.slice(1) : s3;
var options = (liste4, sel) => liste4.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("");
var FREQ = [["mensuelle", "Tous les mois"], ["trimestrielle", "Tous les trimestres"], ["semestrielle", "Tous les six mois"], ["annuelle", "Tous les ans"], ["dates", "À des dates précises"]];
var PAR = { mensuelle: "par mois", trimestrielle: "par trimestre", semestrielle: "tous les six mois", annuelle: "par an", dates: "à chaque date" };
function carte(r, d) {
  const pb = probleme(r), actif2 = estActive(r);
  const quand = r.frequence === "dates" ? `Le ${r.dates}` : r.debut ? `${FREQ.find(([v]) => v === r.frequence)?.[1] || ""} depuis le ${dateFr(r.debut)}` : "";
  return `<button type="button" class="bien-carte${pb ? " a-corriger" : ""}${actif2 ? "" : " en-pause"}" id="rec-${esc(r.id)}" data-action="recOuvrir" data-id="${esc(r.id)}" aria-haspopup="dialog">
    <span class="bien-nature">${esc(CAT[r.categorie]?.label || "Catégorie à choisir")}</span><strong>${esc(r.libelle || "Sans nom")}</strong>
    <span class="bien-chiffres"><span><small>${esc(PAR[r.frequence] || "")}</small>${r.variable ? "Montant variable" : typeof r.montant === "number" ? euros(r.montant, 2) : "À compléter"}</span></span>
    ${quand ? `<span class="bien-note">${esc(quand)}${r.fin ? `, jusqu'au ${esc(dateFr(r.fin))}` : ""}</span>` : ""}
    ${d.logements.length > 1 ? `<span class="bien-note">${esc(r.logement ? libelleLogement(d, r.logement) : "Logement à choisir")}</span>` : ""}
    <span class="bien-note">${r.jusqua ? `Lignes créées jusqu'au ${esc(dateFr(r.jusqua))}` : "Aucune ligne créée"}</span>
    ${actif2 ? "" : '<span class="bien-alerte">En pause</span>'}
    ${pb ? `<span class="bien-alerte">${esc(majuscule(pb))}</span>` : ""}
    <span class="bien-modifier" aria-hidden="true">Modifier</span></button>`;
}
var dialogue = () => document.getElementById("dlg-rec");
var tete = (titre) => `<div class="dlg-tete"><h2 id="t-rec" tabindex="-1">${esc(titre)}</h2><button type="button" class="dlg-fermer" data-action="recFermer" aria-label="Fermer">✕</button></div>`;
var case_ = (nom, label, corps2, { aide = "", si = "" } = {}) => `<div class="champ"${si ? ` data-si="${si}"` : ""}><label for="ra-${nom}">${label}</label>${corps2}${aide ? `<span class="aide">${aide}</span>` : ""}</div>`;
function formulaire(d) {
  const { b, id, erreur: erreur2 } = fen;
  const v = (k2) => esc(b[k2] ?? "");
  const r = id ? d.recurrences.find((x) => x.id === id) : null;
  const plus = b.fin || b.remarque || b.justif !== "echeance" || b.active === false;
  return `${tete(id ? b.libelle || "Votre récurrence" : "Ajouter une récurrence")}
  <form id="form-rec" novalidate>
    <div class="champs champs-2">
      ${case_("libelle", "Nom", `<input id="ra-libelle" name="libelle" value="${v("libelle")}" maxlength="200" placeholder="Ex. charges de copropriété">`, { aide: "Il sera écrit sur chaque ligne, suivi du mois." })}
      ${case_("categorie", "Catégorie", `<select id="ra-categorie" name="categorie">${optionsCategorie(b.categorie)}</select>`)}
      ${case_("variable", "Le montant", `<select id="ra-variable" name="variable">${options([["fixe", "Toujours le même"], ["variable", "Change à chaque fois"]], b.variable ? "variable" : "fixe")}</select>`, { aide: "S'il change, la ligne est créée sans montant. Vous le complétez à l'étape 5 quand la facture arrive." })}
      ${case_("montant", "Montant (€)", `<input id="ra-montant" name="montant" inputmode="decimal" class="nombre" maxlength="14" autocomplete="off" value="${v("montant")}">`, { si: "fixe", aide: "Toujours positif, pour une recette comme pour une dépense." })}
      ${case_("frequence", "Fréquence", `<select id="ra-frequence" name="frequence">${options(FREQ, b.frequence)}</select>`)}
      ${case_("debut", "Première date", `<input id="ra-debut" name="debut" type="date" max="2099-12-31" value="${v("debut")}">`, { aide: "La date du premier paiement. Les suivants tombent le même jour. Un 31 devient le dernier jour des mois plus courts." })}
      ${case_("dates", "Les dates", `<input id="ra-dates" name="dates" value="${v("dates")}" maxlength="300" placeholder="15/01, 15/07">`, { si: "dates", aide: "Jour et mois, séparés par des virgules. Elles reviennent chaque année." })}
      ${d.logements.length > 1 ? case_("logement", "Logement", `<select id="ra-logement" name="logement"><option value="">Choisir…</option>${options(d.logements.map((l) => [l.id, libelleLogement(d, l.id)]), b.logement)}</select>`) : ""}
    </div>
    <details class="bien-sortie" ${plus ? "open" : ""}><summary>Plus d'options</summary><div class="champs champs-2">
      ${case_("fin", "Dernière date (facultatif)", `<input id="ra-fin" name="fin" type="date" max="2099-12-31" value="${v("fin")}">`, { aide: "Vide : elle continue sans fin." })}
      ${case_("justif", "Justificatif", `<select id="ra-justif" name="justif">${options(JUSTIFS, b.justif)}</select>`, { aide: "« Un par échéance » : une pièce à joindre à chaque ligne. « Un pour la période » : un seul document (contrat, échéancier) pour toutes les lignes. « Aucun » : les lignes sont marquées sans justificatif." })}
      ${case_("lien", "Nom du document", `<input id="ra-lien" name="lien" value="${v("lien")}" maxlength="500" placeholder="facultatif">`, { si: "periode", aide: "Il est recopié sur chaque ligne. Vous pourrez aussi le joindre plus tard, dans Justificatifs." })}
      ${case_("remarque", "Remarque", `<input id="ra-remarque" name="remarque" value="${v("remarque")}" maxlength="500">`)}
      ${id ? case_("active", "État", `<select id="ra-active" name="active">${options([["oui", "Active"], ["non", "En pause"]], b.active === false ? "non" : "oui")}</select>`, { aide: "En pause, elle ne crée plus de lignes. Les dates passées pendant la pause sont sautées." }) : ""}
    </div></details>
    ${r && r.jusqua ? `<p class="bien-calcul">Lignes déjà créées jusqu'au ${esc(dateFr(r.jusqua))} : elles ne changeront pas. <button type="button" class="lien-bouton" data-action="recManquantes">Chercher les lignes manquantes</button></p>` : ""}
    ${erreur2 ? `<p class="erreur" role="alert">${esc(erreur2)}</p>` : ""}
    <div class="dlg-actions">${id ? '<button type="button" class="bouton petit danger bien-suppr" data-action="recSupprimer">Supprimer</button>' : '<button type="button" class="bouton" data-action="recFermer">Annuler</button>'}<button type="submit" class="bouton citron">${id ? "Enregistrer" : "Ajouter"}</button></div>
  </form>`;
}
function proposition(d) {
  const { g } = fen, L = g.nouvelles;
  return `${tete(pl(g.total, "ligne à créer", "lignes à créer"))}
    <p>${esc(fen.b.libelle)} : l'appli peut noter ${g.total > 1 ? "ces lignes" : "cette ligne"} dans Recettes et dépenses, jusqu'au ${esc(dateFr(g.jusqua))}.</p>
    <ul class="apercu">${L.map((l) => `<li><span>${esc(dateFr(l.date))}</span><span>${l.montant === null ? "montant à compléter" : euros(l.montant, 2)}</span></li>`).join("")}</ul>
    ${g.jusqua < `${d.annee}-12-31` ? '<p class="note">Les suivantes se créent dans Ma boîte à outils, Récurrences.</p>' : ""}
    <div class="dlg-actions"><button type="button" class="bouton" data-action="recFermer">Plus tard</button><button type="button" class="bouton citron" data-action="recCreer">${g.total > 1 ? `Créer les ${g.total} lignes` : "Créer la ligne"}</button></div>`;
}
function accorder(form) {
  const f = new FormData(form);
  const oui = { fixe: f.get("variable") !== "variable", dates: f.get("frequence") === "dates", periode: f.get("justif") === "periode" };
  form.querySelectorAll("[data-si]").forEach((x) => {
    x.hidden = !oui[x.dataset.si];
  });
}
var lire = (form) => {
  const f = Object.fromEntries(new FormData(form).entries());
  return { ...f, variable: f.variable === "variable", active: f.active !== "non" };
};
var change = () => {
  const form = document.getElementById("form-rec");
  return !!form && !!fen && JSON.stringify(lire(form)) !== fen.depart;
};
function dessiner(ctx2, focus = "#ra-libelle") {
  const dlg5 = dialogue();
  if (!dlg5.dataset.pret) {
    dlg5.dataset.pret = "1";
    dlg5.addEventListener("cancel", (e) => {
      if (!quitter()) e.preventDefault();
    });
    dlg5.addEventListener("close", () => {
      const id = fen?.id;
      fen = null;
      (document.querySelector(`#principal [data-action="recOuvrir"][data-id="${CSS.escape(id || "")}"]`) || document.querySelector('#principal [data-action="recAjouter"]'))?.focus();
    });
  }
  ctx2.fenetre(dlg5, fen.g ? proposition(ctx2.dossier) : formulaire(ctx2.dossier));
  const form = document.getElementById("form-rec");
  if (form) {
    accorder(form);
    fen.depart ??= JSON.stringify(lire(form));
  }
  if (!dlg5.open) dlg5.showModal();
  dlg5.scrollTop = 0;
  dlg5.querySelector(focus)?.focus();
}
var quitter = () => !change() || confirm("Fermer sans enregistrer vos changements ?");
function ouvrir(ctx2, r, depart2 = {}) {
  const d = ctx2.dossier;
  fen = {
    id: r ? r.id : "",
    erreur: "",
    b: r ? { ...r, montant: r.variable ? "" : nombrePourSaisie(r.montant), active: estActive(r), justif: r.justif || "echeance", frequence: r.frequence || "mensuelle" } : { frequence: "mensuelle", debut: `${d.annee}-01-01`, justif: "echeance", ...depart2 }
  };
  dessiner(ctx2, r ? "#t-rec" : "#ra-libelle");
}
function proposer(ctx2, r, depuisDebut = false) {
  const jour = borner(ctx2.dossier, aujourdhui());
  const g = generer(ctx2.dossier, depuisDebut && r.jusqua > jour ? r.jusqua : jour, { seule: r.id, depuisDebut });
  if (g.total) {
    fen = { id: r.id, b: { libelle: r.libelle }, g, depuisDebut };
    dessiner(ctx2, '[data-action="recCreer"]');
  }
  return g.total;
}
function manque(f, d) {
  const m = [
    f.libelle.trim() ? "" : "le nom",
    f.categorie ? "" : "la catégorie",
    f.variable || f.montant.trim() ? "" : "le montant",
    f.debut ? "" : "la première date",
    f.frequence !== "dates" || f.dates.trim() ? "" : "les dates",
    d.logements.length < 2 || f.logement ? "" : "le logement"
  ].filter(Boolean);
  return m.length ? `Il manque ${m.length > 1 ? `${m.slice(0, -1).join(", ")} et ${m.at(-1)}` : m[0]}.` : "";
}
function blocGeneration(d) {
  const lim = borner(d, limite || aujourdhui());
  const g = generer(d, lim);
  const parRec = g.resume.map((x) => `<li><strong>${esc(x.id)}</strong> · ${esc(textesGeneration.ligne(x))}
      ${x.dates.length ? `<span class="dates">${x.dates.map((s3) => esc(dateFr(s3))).join(", ")}</span>` : ""}</li>`).join("");
  const ign = g.ignorees.map((x) => `<li>${esc(textesGeneration.ignoree(x))}</li>`).join("");
  return `<section class="carte"><div class="carte-tete"><h2>Créer les lignes</h2></div><div class="carte-corps">
    <div class="champs limite">
      <div class="champ"><label for="rec-limite">Jusqu'au</label>
        <input id="rec-limite" type="date" value="${esc(lim)}" min="${d.annee}-01-01" max="${d.annee}-12-31">
        <span class="aide">Aujourd'hui par défaut, dans l'année ${d.annee}.</span></div>
    </div>
    <h3>Aperçu</h3>
    <p class="total">${esc(textesGeneration.apercu(g))}</p>
    ${parRec ? `<ul class="apercu">${parRec}</ul>` : ""}
    ${ign ? `<ul class="apercu ignorees">${ign}</ul>` : ""}
    <div class="boutons">
      <button type="button" class="bouton plein" id="rec-creer" data-action="recGenerer" data-limite="${esc(lim)}" ${g.total ? "" : "disabled"}>${g.total ? `Créer ${pl(g.total, "ligne", "lignes")} dans le journal` : "Rien à créer"}</button>
      <button type="button" class="bouton" data-etape="5">Voir le journal</button>
    </div>
  </div></section>`;
}
var recurrences_default = {
  id: "recurrences",
  titre: "Récurrences",
  sous: "ce qui revient chaque mois",
  icone: "↻",
  /** Changement de dossier : la fenêtre et la date limite ne suivent pas. */
  reinitialiser() {
    limite = "";
    fen = null;
    const dlg5 = dialogue();
    if (dlg5?.open) dlg5.close();
  },
  rendre(ctx2) {
    const d = ctx2.dossier;
    d.recurrences = d.recurrences || [];
    numeroter(d);
    controler(d);
    const recs = d.recurrences;
    const nbKO = recs.filter((r) => probleme(r)).length;
    return entete("Outils", "Récurrences", "Notez une fois ce qui revient à date fixe : loyer, charges, assurance, abonnements. L'appli crée ensuite les lignes du journal pour vous.") + `<div class="m-recurrences">
      ${nbKO ? `<div class="etat a_revoir"><span>${pl(nbKO, "récurrence", "récurrences")} à corriger : rien ne sera créé pour ${nbKO > 1 ? "elles" : "elle"}. Ouvrez ${nbKO > 1 ? "les cartes signalées" : "la carte signalée"}.</span></div>` : ""}
      <section class="carte"><div class="carte-tete"><h2>Vos récurrences</h2><button type="button" class="bouton plein" id="rec-ajouter" data-action="recAjouter">+ Ajouter une récurrence</button></div>
        <div class="carte-corps">${recs.length ? `<div class="biens">${recs.map((r) => carte(r, d)).join("")}</div>` : `<p class="vide">Aucune récurrence pour l'instant. Pour le loyer et les charges, <button type="button" class="lien-bouton" data-vue="reglages">remplissez le bail</button> : elles se créent toutes seules.</p>`}</div>
      </section>
      ${recs.length ? blocGeneration(d) : ""}
    </div>`;
  },
  aside() {
    return `<div class="m-recurrences aside-rec"><div class="pourquoi"><h3>Créer les lignes</h3><p>L'appli crée les lignes du journal jusqu'à la date choisie. Si vous recommencez, elle ne fait pas de doublon.</p></div>
    <div class="encart"><h3>Un cas particulier ?</h3><p class="note">Loyer qui change en cours d'année, mois offert, bail qui s'arrête : ouvrez la carte et changez le montant ou la dernière date avant de créer les lignes, ou corrigez la ligne à l'étape 5.</p></div></div>`;
  },
  actions: {
    recAjouter(b, ctx2) {
      ouvrir(ctx2, null);
    },
    // Étape 4 : assurance du prêt payée à part. Un échéancier par an : un seul justificatif pour la période.
    recAssurancePret(b, ctx2) {
      ouvrir(ctx2, null, { libelle: "Assurance du prêt", categorie: "assurance_pret", justif: "periode" });
    },
    recOuvrir(b, ctx2) {
      const r = ctx2.dossier.recurrences.find((x) => x.id === b.dataset.id);
      if (r) ouvrir(ctx2, r);
    },
    recFermer() {
      if (quitter()) dialogue().close();
    },
    recManquantes(b, ctx2) {
      const r = ctx2.dossier.recurrences.find((x) => x.id === fen?.id);
      if (!r || !quitter()) return;
      if (!proposer(ctx2, r, true)) ctx2.toast("Aucune ligne ne manque.");
    },
    recCreer(b, ctx2) {
      if (!fen?.g) return;
      const g = generer(ctx2.dossier, fen.g.jusqua, { ecrire: true, uid: ctx2.uid, seule: fen.id, depuisDebut: fen.depuisDebut });
      const vides = g.nouvelles.some((l) => l.montant === null);
      ctx2.changer();
      dialogue().close();
      ctx2.toast(`${pl(g.total, "ligne créée", "lignes créées")} dans Recettes et dépenses.${vides ? " Montants à compléter." : ""}`);
    },
    recSupprimer(b, ctx2) {
      const d = ctx2.dossier;
      const r = d.recurrences.find((x) => x.id === fen?.id);
      if (!r) return;
      if (!confirm(`Supprimer la récurrence${r.libelle ? " « " + r.libelle + " »" : ""} ? Les lignes déjà créées restent dans le journal.`)) return;
      d.recurrences = d.recurrences.filter((x) => x !== r);
      ctx2.changer();
      dialogue().close();
      ctx2.toast("Récurrence supprimée.");
    },
    recGenerer(b, ctx2) {
      if (borner(ctx2.dossier, limite || aujourdhui()) !== b.dataset.limite) {
        ctx2.rendre();
        ctx2.toast("La date a changé : vérifiez le nouveau nombre de lignes, puis cliquez de nouveau.");
        return;
      }
      const g = generer(ctx2.dossier, b.dataset.limite, { ecrire: true, uid: ctx2.uid });
      ctx2.toast(textesGeneration.fait(g));
      ctx2.changer();
    }
  },
  onChange(el3, ctx2) {
    if (el3.id === "rec-limite") {
      limite = el3.value;
      ctx2.dessinerBientot();
      return true;
    }
    if (String(el3.dataset?.bind || "").startsWith("recurrences#")) return true;
    const form = el3.closest?.("#form-rec");
    if (!form) return false;
    accorder(form);
    return true;
  },
  onSubmit(form, ctx2) {
    if (form.id !== "form-rec" || !fen) return false;
    const d = ctx2.dossier, f = lire(form), id = fen.id;
    const avant = id ? { ...d.recurrences.find((x) => x.id === id) } : null;
    if (f.variable) f.montant = "";
    if (f.frequence !== "dates") f.dates = "";
    if (f.justif !== "periode") f.lien = "";
    const illisible = !f.variable && typeof lireNombre(f.montant) === "string";
    const m = illisible ? `« ${f.montant.slice(0, 30)} » n'est pas un montant : tapez des chiffres, par exemple 1 550,50.` : manque(f, d);
    const res = m ? { ok: false, erreur: m } : id ? modifierRecurrence(d, id, f) : ajouterRecurrence(d, f);
    if (!res.ok) {
      fen.b = { ...f };
      fen.erreur = res.erreur;
      dessiner(ctx2, "#t-rec");
      document.querySelector('#form-rec [role="alert"]')?.scrollIntoView({ block: "nearest" });
      return true;
    }
    ctx2.changer();
    const plusTot = !!avant && !!avant.jusqua && res.rec.debut < avant.debut;
    ctx2.toast(id ? `Récurrence modifiée.${avant.jusqua ? " Les lignes déjà créées ne changent pas." : ""}` : "Récurrence ajoutée.");
    if (id && !plusTot) {
      dialogue().close();
      return true;
    }
    if (!proposer(ctx2, res.rec, plusTot)) {
      fen.id = res.rec.id;
      dialogue().close();
      if (!id) ctx2.toast(`Récurrence ajoutée. Aucune ligne à créer pour l'instant : la première est prévue ${res.rec.frequence === "dates" ? "à la prochaine date" : `le ${dateFr(res.rec.debut)}`}.`);
    }
    return true;
  }
};

// site/js/vues/reglages.js
var messageBail = null;
var refus = {};
var LIBELLES = {
  "gestion.locNom": "Nom et prénom du locataire",
  "gestion.locMail": "Adresse e-mail du locataire",
  "gestion.bailDebut": "Début du bail",
  "gestion.bailType": "Type de bail",
  "gestion.loyerHC": "Loyer mensuel hors charges (€)",
  "gestion.charges": "Charges mensuelles (€)",
  "gestion.chargesMode": "Les charges sont",
  "gestion.jourPaiement": "Jour de paiement du loyer",
  "gestion.depot": "Dépôt de garantie (€)",
  "gestion.irl": "Indice de référence des loyers (IRL)"
};
var NOMBRES = /* @__PURE__ */ new Set(["gestion.loyerHC", "gestion.charges", "gestion.depot", "gestion.jourPaiement"]);
var lire2 = (d, chemin) => chemin.split(".").reduce((o, k2) => o ? o[k2] : void 0, d);
function caseReglage(d, chemin, o = {}) {
  const id = "rg-" + chemin.replace(/[^a-z0-9]/gi, "-");
  const r = refus[chemin];
  const valeur2 = r ? r.saisie : lire2(d, chemin);
  const decrit = [o.aide ? id + "-aide" : "", r ? id + "-err" : ""].filter(Boolean).join(" ");
  const communs = `id="${id}" data-reglage="${esc(chemin)}" ${decrit ? `aria-describedby="${decrit}"` : ""} ${r ? 'aria-invalid="true"' : ""}`;
  let saisie;
  if (o.options) {
    saisie = `<select ${communs}><option value="">Choisir…</option>${o.options.map((x) => `<option value="${esc(x)}" ${x === valeur2 ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
  } else {
    const nombre = NOMBRES.has(chemin);
    const v = nombre && !r ? nombrePourSaisie(valeur2) : valeur2 ?? "";
    saisie = `<input ${communs} type="${o.type || "text"}" ${nombre ? 'inputmode="decimal" class="nombre"' : ""} value="${esc(v)}" ${o.attrs || ""}>`;
  }
  return `<div class="champ ${r ? "en-erreur" : ""}"><label for="${id}">${esc(LIBELLES[chemin])}</label>${saisie}
    ${o.aide ? `<span class="aide" id="${id}-aide">${esc(o.aide)}</span>` : ""}
    ${r ? `<span class="erreur" id="${id}-err">${esc(r.msg)} : la valeur n'est pas enregistrée.</span>` : ""}</div>`;
}
var demande = false;
var demanderBail = () => {
  demande = true;
};
function carteBail(ctx2) {
  const d = ctx2.dossier;
  d.gestion = d.gestion || {};
  const G = d.gestion;
  const c = (chemin, o) => caseReglage(d, chemin, o);
  const recLoyer = (d.recurrences || []).find((r) => r.categorie === "loyers" && estActive(r));
  const mobilite = G.bailType === "Bail mobilité";
  const pret2 = !!d.gestion.locNom && Number(G.loyerHC) > 0, avant = globalThis.document?.getElementById("carte-bail");
  const ouverte = demande || (avant ? avant.open : !pret2);
  demande = false;
  return `<details class="carte m-reglages" id="carte-bail" ${ouverte ? "open" : ""}><summary class="carte-tete"><h2>Locataire et bail</h2><span class="note">${pret2 ? `${esc(G.locNom)}, ${nombrePourSaisie(G.loyerHC)} € par mois` : "À remplir une fois"}</span></summary>
    <div class="carte-corps"><div class="champs">
      ${c("gestion.locNom")}
      ${c("gestion.locMail", { type: "email" })}
    </div>
      <p class="note">Vous êtes responsable de ces informations. Dites à votre locataire que vous les utilisez pour ses quittances. Nous ne les recevons pas.</p>
      <p class="note"><strong>Où : tout est sur le bail signé.</strong> Loyer, charges et dépôt de garantie : article « Conditions financières ». IRL : article « Révision du loyer ». Un seul montant « charges comprises » ? Écrivez-le dans le loyer, et 0 dans les charges.</p>
      <div class="champs">
        ${c("gestion.bailDebut", { type: "date", aide: "Commencé en cours d'année ? Le premier loyer est souvent au prorata : corrigez-le à l'étape 5." })}
        ${c("gestion.bailType", { options: TYPES_BAIL })}
        ${c("gestion.loyerHC")}
        ${c("gestion.charges")}
        ${c("gestion.chargesMode", { options: MODES_CHARGES, aide: "Forfait : montant fixe, sans régularisation. Provision : régularisée chaque année." })}
        ${c("gestion.jourPaiement", { aide: "De 1 à 31. Un 31 devient le dernier jour des mois plus courts." })}
        ${c("gestion.depot", { aide: mobilite ? "Interdit en bail mobilité." : "Au plus 2 mois de loyer hors charges en meublé." })}
        ${c("gestion.irl", { aide: "Celui du bail : l'indice ou son trimestre (ex. T2 2026)." })}
      </div>
      ${mobilite ? '<div class="etat a_revoir"><span>Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit.</span></div>' : ""}
      <div class="creer-recs">
        <input type="checkbox" id="rg-creer-recs" ${recLoyer ? "checked disabled" : ""} aria-describedby="rg-creer-recs-aide">
        <div><label for="rg-creer-recs">Créer les récurrences Loyer et Charges</label>
          <p class="aide" id="rg-creer-recs-aide">${recLoyer ? `Déjà créée : ${esc(recLoyer.id)} · ${esc(recLoyer.libelle)}. Pour la modifier ou l'arrêter, passez par l'écran Récurrences.` : "Une ligne par mois, au jour de paiement : à partir de janvier, ou du premier paiement après le début du bail. Rien n'est créé en double."}</p>
          ${messageBail ? `<p class="message ${messageBail.ok ? "ok" : "ko"}" role="status">${esc(messageBail.texte)}</p>` : ""}
          ${recLoyer ? '<button type="button" class="bouton petit" data-vue="recurrences">Voir les récurrences</button>' : ""}
        </div>
      </div>
    </div></details>`;
}
var reglages_default = {
  id: "bail",
  /** Changement de dossier : une saisie refusée dans l'ancien dossier ne s'affiche pas dans le nouveau. */
  reinitialiser() {
    messageBail = null;
    for (const k2 of Object.keys(refus)) delete refus[k2];
  },
  onChange(el3, ctx2) {
    if (el3.id === "rg-creer-recs") {
      if (!el3.checked) return true;
      const r = recurrencesDuBail(ctx2.dossier);
      messageBail = r.ok ? { ok: true, texte: `Récurrences créées : ${r.faites.join(", ")} (${r.crees.map((x) => x.id).join(", ")}).` } : { ok: false, texte: `Le bail est enregistré, mais les récurrences du bail n'ont pas été créées : ${r.raison}.` };
      ctx2.toast(messageBail.texte);
      if (r.ok) ctx2.changer();
      else ctx2.rendre();
      return true;
    }
    const chemin = el3.dataset && el3.dataset.reglage;
    if (!chemin || !Object.prototype.hasOwnProperty.call(LIBELLES, chemin)) return false;
    const v = verifierReglage(TYPES_REGLAGES[chemin], el3.value);
    if (!v.ok) {
      refus[chemin] = { saisie: el3.value, msg: v.msg[0].toUpperCase() + v.msg.slice(1) };
      ctx2.toast(`${LIBELLES[chemin]} : ${v.msg}`);
      ctx2.rendre();
      return true;
    }
    const loyerHC = chemin === "gestion.loyerHC" ? v.valeur : Number(ctx2.dossier.gestion?.loyerHC) || 0;
    const depot = chemin === "gestion.depot" ? v.valeur : Number(ctx2.dossier.gestion?.depot) || 0;
    if (chemin === "gestion.depot" && loyerHC > 0 && depot > 2 * loyerHC + 5e-3) {
      const msg = `le dépôt de garantie d'un meublé est limité à deux mois de loyer hors charges, soit ${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(2 * loyerHC)} €`;
      refus[chemin] = { saisie: el3.value, msg: msg[0].toUpperCase() + msg.slice(1) };
      ctx2.toast(`${LIBELLES[chemin]} : ${msg}`);
      ctx2.rendre();
      return true;
    }
    const typeBail = chemin === "gestion.bailType" ? v.valeur : ctx2.dossier.gestion?.bailType;
    if (typeBail === "Bail mobilité" && (chemin === "gestion.depot" && Number(v.valeur) > 0 || chemin === "gestion.bailType" && Number(ctx2.dossier.gestion?.depot) > 0)) {
      const msg = "aucun dépôt de garantie ne peut être demandé dans un bail mobilité";
      refus[chemin] = { saisie: el3.value, msg: msg[0].toUpperCase() + msg.slice(1) };
      ctx2.toast(`${LIBELLES[chemin]} : ${msg}${chemin === "gestion.bailType" ? " (mettez le dépôt à 0 d'abord)" : ""}`);
      ctx2.rendre();
      return true;
    }
    if (TYPES_REGLAGES[chemin] === "montant" && pointDeMilliers(el3.value)) ctx2.toast(`${LIBELLES[chemin]} : « ${el3.value.trim()} » lu comme ${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(v.valeur)} €.`);
    delete refus[chemin];
    let valeur2 = v.valeur;
    if (NOMBRES.has(chemin) && valeur2 === "") valeur2 = null;
    if (chemin === "gestion.locMail" && ctx2.store && ctx2.store.destinataire) ctx2.store.destinataire.saisi = valeur2 || null;
    ctx2.modifier(chemin, valeur2);
    return true;
  }
};

// site/js/securite.js
var NB_ETAPES = 7;
function etapeDuHash(hash) {
  const m = /^#etape-([1-9])$/.exec(String(hash ?? ""));
  const n = m ? Number(m[1]) : 0;
  return n >= 1 && n <= NB_ETAPES ? n : 0;
}
function borneEtape(n) {
  const e = Math.trunc(Number(n));
  return Number.isFinite(e) ? Math.min(NB_ETAPES, Math.max(1, e)) : 1;
}
function lienExterne(s3) {
  const t = String(s3 ?? "").trim();
  if (t.length > 500 || !/^https:\/\/[^\s<>"'\\/][^\s<>"'\\]*$/i.test(t)) return null;
  let u;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || !u.hostname) return null;
  return { href: u.href, hote: u.hostname };
}

// site/js/vues/journal.js
var MOIS2 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
var mois = (l) => l.date ? `${MOIS2[Number(l.date.slice(5, 7)) - 1]} ${l.date.slice(0, 4)}` : "Sans date";
function montantSigne(l) {
  if (typeof l.montant !== "number") return "";
  const type = CAT[l.categorie]?.type, v = type === "produit" || type === "hors_resultat" || !type ? l.montant : -l.montant;
  return `${v > 0 && type === "produit" ? "+" : ""}${euros(v, 2)}`;
}
var ouverts = /* @__PURE__ */ new Map();
var oublierMois = () => ouverts.clear();
var retenirMois = (cle3, ouvert) => ouverts.set(cle3, ouvert);
var ouvrirTousLesMois = (lignes4, ouvert = true) => {
  for (const l of lignes4) ouverts.set(cleMois(l), ouvert);
};
var cleMois = (l) => l.date ? l.date.slice(0, 7) : "";
var total = (L, sens) => L.reduce((s3, l) => {
  const v = CAT[l.categorie]?.type === "produit" ? Number(l.montant) || 0 : ["charge", "immobilisation"].includes(CAT[l.categorie]?.type) ? -(Number(l.montant) || 0) : 0;
  return Math.sign(v) === sens ? s3 + v : s3;
}, 0);
function regrouperMois(lignes4, { tout = false } = {}) {
  const groupes = /* @__PURE__ */ new Map();
  for (const l of lignes4) {
    const k2 = cleMois(l);
    if (!groupes.has(k2)) groupes.set(k2, []);
    groupes.get(k2).push(l);
  }
  const cles = [...groupes.keys()], dernier = cles.filter(Boolean).at(-1);
  const ouvert = (k2) => tout || (ouverts.get(k2) ?? (cles.length <= 3 || k2 === dernier || !k2));
  return cles.map((k2) => {
    const L = groupes.get(k2);
    return { cle: k2, nom: mois(L[0]), lignes: L, plus: total(L, 1), moins: total(L, -1), manquants: L.filter(pieceManquante).length, ouvert: ouvert(k2) };
  });
}
var totauxMois = (g) => `<span class="jl-mois-total">${g.plus ? `<span>+${esc(euros(g.plus, 2))}</span>` : ""}${g.moins ? `<span>${esc(euros(g.moins, 2))}</span>` : ""}</span>`;
var infosMois = (g) => [`${g.lignes.length} ligne${g.lignes.length > 1 ? "s" : ""}`, g.manquants ? `${g.manquants} sans justificatif` : "justificatifs complets"].join(" · ");
function listeJournal(lignes4, d, { libelle, tout = false, aPlat = false }) {
  const G = regrouperMois(lignes4, { tout }), ferme = G.some((g) => !g.ouvert);
  const plusieurs = d.logements.length > 1;
  const ligne2 = (l) => {
    const cat = nomCategorieLigne(d, l), mt = montantSigne(l);
    const manque2 = [!l.date && "date", !cat && "catégorie", !mt && "montant"].filter(Boolean);
    const quoi = [l.date ? `${l.date.slice(8, 10)}/${l.date.slice(5, 7)}` : "", cat, plusieurs ? libelle(l.logement) || "Logement à choisir" : ""].filter(Boolean).join(" · ");
    const alerte = l.date && !l.date.startsWith(String(d.annee)) ? `Hors de ${d.annee}` : manque2.length ? `À compléter : ${manque2.join(", ")}` : "";
    return `<li${l.aRevoir === true ? ' class="a-revoir"' : ""}><button type="button" class="jl-ligne" data-jl="${esc(l.id)}" aria-haspopup="dialog">${logoPiece(l)}<span class="jl-qui"><strong>${esc(l.libelle || "Sans libellé")}</strong><small>${esc(quoi)}</small>${alerte ? `<span class="jl-alerte">${esc(alerte)}</span>` : ""}${l.aRevoir === true ? '<span class="revoir-marque">À revoir</span>' : ""}</span><span class="jl-montant${CAT[l.categorie]?.type === "produit" ? " credit" : ""}">${esc(mt || "—")}</span></button></li>`;
  };
  if (aPlat) return `<div class="jl-liste"><ul class="jl-plat">${lignes4.map(ligne2).join("")}</ul>${legendePieces()}</div>`;
  return `<div class="jl-liste">${G.length > 1 && !tout ? `<p class="jl-tout"><button type="button" class="lien-bouton" id="jl-tout" data-ouvrir="${ferme}">${ferme ? "Tout déplier" : "Tout replier"}</button></p>` : ""}
    ${G.map((g) => `<details class="jl-bloc" data-mois="${esc(g.cle)}" ${g.ouvert ? "open" : ""}><summary class="jl-mois"><span class="jl-mois-nom"><strong>${esc(g.nom)}</strong><small>${infosMois(g)}</small></span>${totauxMois(g)}</summary><ul>${g.lignes.map(ligne2).join("")}</ul></details>`).join("")}${legendePieces()}</div>`;
}
var caseJeLai = (l) => `<label class="je-lai"><input type="checkbox" data-bind="journal#${esc(l.id)}.enMain" ${l.enMain === true ? "checked" : ""} aria-label="J'ai le justificatif de ${esc(l.libelle || "cette ligne")}"> Je l'ai</label>`;
function boutonPieces(l) {
  const L = fichiersDe(l), qui = esc(l.libelle || "cette ligne");
  if (!L.length) return `${caseJeLai(l)} `;
  if (L.length === 1) {
    const lien = lienExterne(L[0]);
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" title="${esc(L[0])}" aria-label="${lien ? "Ouvrir le lien vers un site Internet, justificatif" : "Ouvrir le justificatif"} de ${qui}">${lien ? "Lien" : "Ouvrir"}</button> `;
  }
  return `<button type="button" class="bouton petit" data-jl="${esc(l.id)}" aria-haspopup="dialog" title="${esc(L.map((x) => x.split("/").pop()).join(" + "))}" aria-label="Voir les ${L.length} justificatifs de ${qui}">${L.length} fichiers</button> `;
}
function listePieces(l) {
  return `<ul class="jl-pieces" aria-label="Justificatifs de cette ligne">${fichiersDe(l).map((c) => {
    const lien = lienExterne(c), nom = lien ? `Lien vers le site ${lien.hote}` : c.split("/").pop();
    return `<li><span class="jl-piece-nom">${esc(nom)}</span>${apiDossierDisponible() || lien ? `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" data-chemin="${esc(c)}" aria-label="Ouvrir ${esc(nom)}">Ouvrir</button>` : ""}<button type="button" class="bouton petit" data-action="j-retirer" data-ligne="${esc(l.id)}" data-chemin="${esc(c)}" aria-label="Retirer ${esc(nom)} de cette ligne">Retirer</button></li>`;
  }).join("")}</ul>`;
}
function fenetreLigne(l, { categories, logements }) {
  const p3 = `journal#${esc(l.id)}`, banque2 = libelleBanque(l), piece = etatPiece(l) === "joint";
  const champ3 = (id, label, corps2) => `<div class="champ"><label for="jl-${id}">${label}</label>${corps2}</div>`;
  return `<div class="dlg-tete"><h2 id="t-jl">${esc(l.libelle || "Votre ligne")}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-jl" aria-label="Fermer">✕</button></div>
    <div class="champs jl-champs">
      ${champ3("libelle", "Libellé", `<input id="jl-libelle" data-bind="${p3}.libelle" value="${esc(l.libelle)}" maxlength="200">`)}
      ${champ3("categorie", "Catégorie", `<select id="jl-categorie" data-bind="${p3}.categorie">${categories}</select><button type="button" class="lien-bouton jl-plus" data-cat-perso="${esc(l.id)}">+ Ajouter une catégorie</button>`)}
      <div class="jl-deux">${champ3("date", "Date", `<input type="date" max="2099-12-31" id="jl-date" data-bind="${p3}.date" value="${esc(l.date)}">`)}
      ${champ3("montant", "Montant (€)", `<input id="jl-montant" class="nombre" inputmode="decimal" data-nombre data-bind="${p3}.montant" value="${esc(nombrePourSaisie(l.montant))}">`)}</div>
      ${logements ? champ3("logement", "Logement", `<select id="jl-logement" data-bind="${p3}.logement">${logements}</select>`) : ""}
    </div>
    <label class="revoir-fenetre"><input type="checkbox" data-bind="${p3}.aRevoir" ${l.aRevoir === true ? "checked" : ""}> À revoir plus tard <small>La ligne reste surlignée en jaune jusqu'à ce que vous décochiez.</small></label>
    <p class="note">Le montant est positif, pour une recette comme pour une dépense. Un montant négatif est un avoir ou un remboursement.</p>
    ${banque2 ? `<p class="note jl-banque">Sur le relevé : ${esc(banque2)}</p>` : ""}
    <div class="jl-justif">${logoPiece(l)}<span class="jl-justif-quoi">${!piece ? "Justificatif" : fichiersDe(l).length > 1 ? `${fichiersDe(l).length} justificatifs joints` : "1 justificatif joint"}</span>
      ${!piece ? caseJeLai(l) : ""}<button type="button" class="bouton" data-action="j-preparer" data-ligne="${esc(l.id)}">${piece ? "+ Ajouter un fichier" : "Joindre"}</button></div>
    ${piece ? listePieces(l) : ""}
    ${piece ? fichiersDe(l).every((c) => lienExterne(c) || c.includes("/")) ? "" : '<p class="note">Sa copie est dans les téléchargements de votre appareil, sous ce nom. Gardez-la 6 ans.</p>' : `<p class="note">« Je l'ai » : la pièce est chez vous, sur papier ou dans vos mails. Gardez-la 6 ans.</p>`}
    <div class="dlg-actions"><button type="button" class="bouton danger" data-suppr-journal="${esc(l.id)}">Supprimer</button><button type="button" class="bouton plein" data-fermer="dlg-jl">Terminé</button></div>`;
}

// site/js/emprunt-collage.js
var ROLES = ["capital", "interets", "assurance", "echeance", "crd", "autre", "mixte", "horsass"];
var LIBELLE_ROLE = {
  capital: "Capital remboursé",
  interets: "Intérêts",
  assurance: "Assurance",
  echeance: "Échéance (total)",
  crd: "Capital restant dû",
  autre: "Frais (compris dans l’échéance)",
  mixte: "Intérêts + assurance ensemble",
  horsass: "Échéance hors assurance",
  ignorer: "Ne pas utiliser"
};
var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
var LIMITE_CARACTERES = 1e5;
var LIMITE_LIGNES = 5e3;
var MAX_COLONNES = 12;
var TOL = 0.025;
var c2 = (x) => Math.round(x * 100) / 100;
var egal = (a, b, tol = TOL) => Math.abs(a - b) <= tol;
var liste2 = (ns, max = 6) => ns.slice(0, max).join(", ") + (ns.length > max ? ` et ${ns.length - max} autre${ns.length - max > 1 ? "s" : ""}` : "");
var lignes2 = (ns) => `ligne${ns.length > 1 ? "s" : ""} ${liste2(ns)}`;
var eurosTxt = (n) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " €";
var pluriel = (n, s3, p3 = s3 + "s") => `${n} ${n > 1 ? p3 : s3}`;
var MOIS_RE = "(janv(?:ier)?|january|jan|f[ée]vr?(?:ier)?|february|feb|mars|march|mar|avr(?:il)?|april|apr|mai|may|juin|june|jun|juil(?:let)?|july|jul|ao[uû]t|august|aug|sept(?:embre|ember)?|sep|oct(?:obre|ober)?|nov(?:embre|ember)?|d[ée]c(?:embre|ember)?)";
var MOIS_IDX = [[/^jan/, 1], [/^fe[vb]/, 2], [/^mar/, 3], [/^(avr|apr)/, 4], [/^(mai|may)/, 5], [/^jui?n/, 6], [/^jui?l/, 7], [/^(ao|aug)/, 8], [/^sep/, 9], [/^oct/, 10], [/^nov/, 11], [/^dec/, 12]];
var moisDe = (s3) => {
  const t = s3.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return (MOIS_IDX.find(([re]) => re.test(t)) || [0, 0])[1];
};
var an = (s3) => s3.length === 2 ? 2e3 + Number(s3) : Number(s3);
var NOM_MOIS = new RegExp(`(?<![\\p{L}\\d])(?:(\\d{1,2})(?:er)?\\s+)?${MOIS_RE}\\.?[\\s/-]*(\\d{4}|\\d{2})(?![\\d.,])`, "iu");
var DATES = [
  { re: /(?<![\d.,])(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?![\d.,])/, f: (x) => ({ a: +x[1], m: +x[2], j: +x[3] }) },
  { re: /(?<![\d.,])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d.,])/, f: (x) => ({ j: +x[1], m: +x[2], a: an(x[3]), permutable: true }) },
  { re: NOM_MOIS, f: (x) => ({ j: x[1] ? +x[1] : null, m: moisDe(x[2]), a: an(x[3]), nom: true }) },
  { re: /(?<![\d.,/-])(\d{4})[-/](\d{1,2})(?![\d.,/-])/, f: (x) => ({ j: null, m: +x[2], a: +x[1] }) },
  { re: /(?<![\d.,/-])(\d{1,2})[/-](\d{4})(?![\d.,/-])/, f: (x) => ({ j: null, m: +x[1], a: +x[2] }) }
];
function trouverDate(texte3) {
  for (const { re, f } of DATES) {
    const x = re.exec(texte3);
    if (!x) continue;
    const d = f(x);
    let debut = x.index;
    if (d.nom && d.j !== null && !(d.j >= 1 && d.j <= 31)) {
      d.j = null;
      debut = x.index + x[0].indexOf(x[1]) + x[1].length;
    }
    if (!(d.a >= 1990 && d.a <= 2100) || !(d.m >= 1 && d.m <= (d.permutable ? 31 : 12)) || d.j !== null && !(d.j >= 1 && d.j <= 31)) continue;
    return { date: d, reste: texte3.slice(0, debut) + " " + texte3.slice(x.index + x[0].length) };
  }
  return null;
}
var ENTETES = [
  ["ignorer", /^(n°|no\.?|num[ée]ro|rang)(\s|$)/],
  ["mixte", /int[ée]r[êe]t.*(\+|\bet\b|&|\/).*assur|assur.*(\+|\bet\b|&|\/).*int[ée]r[êe]t/],
  ["horsass", /hors\s+assur|sans\s+assur/],
  ["date", /date|p[ée]riode|^mois$|^month$/],
  ["crd", /restant|\bcrd\b|solde|encours|en[- ]cours|reste|capital\s+d[uû]|balance/],
  ["interets", /int[ée]r[êe]t|interest/],
  ["assurance", /assur|\badi\b|insurance/],
  ["autre", /frais|commission|accessoire|cotisation/],
  ["capital", /capital|amorti|amortissement|principal/],
  ["echeance", /[ée]ch[ée]ance|mensualit|montant|total|annuit|versement|pr[ée]l[èe]vement|paiement|payment/],
  ["ignorer", /taux|rate|n°|num[ée]ro|^n$|^no$|rang|dur[ée]e|^#$/]
];
function roleEntete(libelle) {
  const t = String(libelle || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (!t) return null;
  for (const [r, re] of ENTETES) if (re.test(t)) return r;
  return null;
}
var MOTS_ENTETE = new RegExp([
  "int[ée]r[êe]ts?\\s*(?:\\+|et|&|/)\\s*assurances?",
  "assurances?\\s*(?:\\+|et|&|/)\\s*int[ée]r[êe]ts?",
  "[ée]ch[ée]ances?\\s+(?:hors|sans)\\s+assurances?",
  "mensualit[ée]s?\\s+(?:hors|sans)\\s+assurances?",
  "n°\\s*(?:d['’]\\s*)?[ée]ch[ée]ance",
  "(?:rang|num[ée]ro)\\s+(?:de\\s+l['’]\\s*|d['’]\\s*)?[ée]ch[ée]ance",
  "date(?:\\s+(?:d['’]\\s*)?[ée]ch[ée]ance)?",
  "p[ée]riode",
  "(?:capital\\s+restant(?:\\s+d[uû])?|capital\\s+d[uû]|restant\\s+d[uû])(?:\\s+(?:apr[èe]s|avant)\\s+(?:l['’]\\s*)?[ée]ch[ée]ance)?",
  "\\bcrd\\b",
  "solde",
  "encours",
  "int[ée]r[êe]ts?",
  "assurances?",
  "\\badi\\b",
  "frais",
  "commissions?",
  "capital(?:\\s+(?:amorti|rembours[ée]e?|pay[ée]))?",
  "amortissement(?:\\s+du\\s+capital)?",
  "principal",
  "[ée]ch[ée]ances?(?:\\s+totale)?",
  "mensualit[ée]s?",
  "montant",
  "total",
  "annuit[ée]s?",
  "versements?",
  "taux",
  "n°",
  "num[ée]ro",
  "rang",
  "dur[ée]e"
].join("|"), "giu");
function titreLisible(libelle) {
  const t = String(libelle || "").replace(/\s+/g, " ").trim();
  MOTS_ENTETE.lastIndex = 0;
  const m = MOTS_ENTETE.exec(t.toLowerCase());
  MOTS_ENTETE.lastIndex = 0;
  if (!m) return "";
  const s3 = t.slice(m.index).trim();
  const court = s3.length > 40 ? `${s3.slice(0, 39).trimEnd()}…` : s3;
  return court.charAt(0).toUpperCase() + court.slice(1);
}
var MOTS_ENTETE_COURTS = new RegExp(MOTS_ENTETE.source.replace("date(?:\\s+(?:d['’]\\s*)?[ée]ch[ée]ance)?", "date(?:\\s+d['’]\\s*[ée]ch[ée]ance)?"), "giu");
var lire3 = (re, texte3) => [...String(texte3).matchAll(re)].map((x) => roleEntete(x[0])).filter(Boolean);
var rolesLigneEntete = (texte3) => [lire3(MOTS_ENTETE, texte3), lire3(MOTS_ENTETE_COURTS, texte3)];
var ROLES_UNIQUES = ["capital", "interets", "assurance", "echeance", "crd", "mixte", "horsass"];
var aDesDoublons = (roles) => ROLES_UNIQUES.some((r) => roles.filter((x) => x === r).length > 1);
var ESPACES = /[    ]/g;
var PIED_DE_PAGE = /\bpage\s*\d+\s*(?:\/|sur|of)\s*\d+\b/gi;
var MONTANT_ESP = /(?<![\d.,])-?(?:([1-9]\d{0,2})((?: \d{3})+[.,]\d{2})|\d{1,3}(?:\.\d{3})+,\d{2}|\d+(?:[.,]\d+)?)(?![\d])|(?<=^|\s)[-–—](?=\s|$)/g;
var POURCENT = /(?<![\d.,])-?\d+(?:[.,]\d+)?\s*%/g;
var MOTS_TOTAL = /total|cumul|report|sous-tot/i;
var DEBUT_TOTAL = /^[\s\d\t;,"]*?(?:total|cumul|report|sous-tot|[àa] reporter)/i;
function lireCellule(brut) {
  const t = String(brut ?? "").replace(ESPACES, " ").replace(/€|\beur\b/gi, "").trim();
  if (t === "" || /^[-–—]$/.test(t)) return { vide: true, texte: t };
  if (/%$/.test(t)) return { texte: t, pourcent: true };
  const d = trouverDate(t);
  if (d && !/\d/.test(d.reste)) return { date: d.date, texte: t };
  const n = lireNombre(t.replace(/^\((.*)\)$/, "-$1"));
  if (typeof n === "number") return { nombre: n, texte: t, entier: !/[.,]\d{1,2}$/.test(t) };
  return { texte: t };
}
function cellulesEspaces(brut) {
  let t = String(brut).replace(ESPACES, " ").replace(PIED_DE_PAGE, " ").replace(/€|\beur\b/gi, " ");
  t = t.replace(/\((\d[\d .,]*\d)\)/g, "-$1");
  const cellules = [];
  const d = trouverDate(t);
  if (d) {
    cellules.push({ date: d.date, texte: "" });
    t = d.reste;
    for (let k2 = 0, e = trouverDate(t); e && k2 < 3; k2++, e = trouverDate(t)) t = e.reste;
  }
  t = t.replace(POURCENT, " ");
  for (const x of t.matchAll(MONTANT_ESP)) {
    const s3 = x[0].replace(/\s/g, "");
    if (/^[-–—]$/.test(s3)) {
      cellules.push({ vide: true, texte: s3 });
      continue;
    }
    const c = lireCellule(x[0]);
    if (x[1]) c.ambigu = `${x[1]} et ${x[2].trim()}`;
    cellules.push(c);
  }
  return cellules;
}
function decouperCSV(ligne2, sep) {
  const out = [];
  let cour = "", guil = false;
  for (let i = 0; i < ligne2.length; i++) {
    const ch = ligne2[i];
    if (guil) {
      if (ch === '"' && ligne2[i + 1] === '"') {
        cour += '"';
        i++;
      } else if (ch === '"') guil = false;
      else cour += ch;
    } else if (ch === '"') guil = true;
    else if (ch === sep) {
      out.push(cour);
      cour = "";
    } else cour += ch;
  }
  out.push(cour);
  return out;
}
function decouper(texte3) {
  const brutes = texte3.split("\n");
  const non = brutes.map((b, i) => ({ n: i + 1, brut: b })).filter((l) => l.brut.replace(PIED_DE_PAGE, "").trim() !== "");
  const part = (f) => non.filter(f).length >= Math.max(2, non.length * 0.5);
  if (part((l) => l.brut.includes("	"))) return { mode: "colonnes", rangees: non.map((l) => ({ ...l, cellules: l.brut.split("	").map(lireCellule) })) };
  if (part((l) => decouperCSV(l.brut, ";").length >= 3)) return { mode: "colonnes", rangees: non.map((l) => ({ ...l, cellules: decouperCSV(l.brut, ";").map(lireCellule) })) };
  if (part((l) => decouperCSV(l.brut, ",").length >= 3 && !/\s/.test(l.brut.replace(/"[^"]*"/g, "").trim()))) {
    return { mode: "colonnes", rangees: non.map((l) => ({ ...l, cellules: decouperCSV(l.brut, ",").map(lireCellule) })) };
  }
  const parLigne = non.map((l) => ({ ...l, cel: cellulesEspaces(l.brut) }));
  const datees = parLigne.filter((l) => l.cel.some((c) => c.date));
  const nbMontants = (l) => l.cel.filter((c) => !c.date).length;
  if (datees.length >= 2 && datees.filter((l) => nbMontants(l) >= 2).length < datees.length * 0.3) {
    const rangees = [], entete3 = [];
    let cour = null;
    parLigne.forEach((l, i) => {
      const suivante = parLigne[i + 1];
      if (/^\s*\d{1,3}\s*$/.test(l.brut) && suivante && suivante.cel.some((c) => c.date)) return;
      const datee = l.cel.some((c) => c.date);
      const texteSeul = /\p{L}{3,}/u.test(l.brut.replace(/€|\beur\b/gi, "").replace(PIED_DE_PAGE, ""));
      if (datee || rangees.length && MOTS_TOTAL.test(l.brut)) {
        cour = { n: l.n, brut: l.brut.trim(), cellules: l.cel.slice() };
        rangees.push(cour);
      } else if (!rangees.length) entete3.push({ n: l.n, brut: l.brut, cellules: l.cel });
      else if (cour && !texteSeul) {
        cour.brut += " | " + l.brut.trim();
        cour.cellules.push(...l.cel);
      } else {
        cour = null;
        rangees.push({ n: l.n, brut: l.brut.trim(), cellules: l.cel, texteSeul: true });
      }
    });
    return { mode: "une-par-ligne", rangees: [...entete3, ...rangees], enteteUneParLigne: entete3 };
  }
  return { mode: "espaces", rangees: parLigne.map((l) => ({ n: l.n, brut: l.brut, cellules: l.cel })) };
}
var texteAutour = (brut) => /\p{L}{4,}/u.test(String(brut).replace(new RegExp(MOIS_RE, "giu"), " ").replace(/€|\beur\b/gi, " "));
var valeurCellule = (c) => {
  if (!c || c.vide) return 0;
  if (typeof c.nombre === "number") return c2(c.nombre);
  return { illisible: c.texte };
};
var num = (v) => typeof v === "number" ? v : null;
function construireTable(texte3) {
  const { mode: mode2, rangees, enteteUneParLigne } = decouper(texte3);
  const nbNombres = (r) => r.cellules.filter((c) => typeof c.nombre === "number").length;
  const datee = (r) => r.cellules.some((c) => c.date);
  const estTotal = (r) => !datee(r) && MOTS_TOTAL.test(r.brut) || DEBUT_TOTAL.test(r.brut.replace(/^\s*\d{1,3}(?=\s)/, ""));
  const estDonnee = (r) => !r.texteSeul && (nbNombres(r) >= 2 || nbNombres(r) >= 1 && estTotal(r));
  const donnees = rangees.filter(estDonnee);
  const table = { mode: mode2, colonnes: [], lignes: [], ignorees: [], entetes: null, avecDates: false, infos: [] };
  const ignorer = (r, raison) => table.ignorees.push({ n: r.n, texte: r.brut.trim(), raison });
  if (!donnees.length) {
    rangees.forEach((r) => ignorer(r, "pas de montants"));
    return table;
  }
  if (mode2 === "colonnes") {
    const nbCol = Math.max(...rangees.map((r) => r.cellules.length));
    const types = Array.from({ length: nbCol }, (_, k2) => {
      const cs2 = donnees.map((r) => r.cellules[k2]).filter((c) => c && !c.vide);
      if (!cs2.length) return "vide";
      if (cs2.filter((c) => c.date).length >= cs2.length * 0.6) return "date";
      if (cs2.filter((c) => typeof c.nombre === "number").length >= cs2.length * 0.6) return "nombre";
      return "texte";
    });
    types.forEach((t, k2) => {
      if (t !== "nombre") return;
      const vs = donnees.map((r) => r.cellules[k2]).filter((c) => c && typeof c.nombre === "number");
      if (vs.length >= 2 && vs.every((c) => c.entier) && vs.every((c, i) => i === 0 || Math.abs(c.nombre - vs[i - 1].nombre) <= 1) && new Set(vs.map((c) => c.nombre)).size > vs.length / 2) types[k2] = "rang";
    });
    const kDate = types.indexOf("date");
    const kNum = types.map((t, k2) => t === "nombre" ? k2 : -1).filter((k2) => k2 >= 0);
    table.avecDates = kDate >= 0;
    const premiere2 = rangees.indexOf(donnees[0]);
    const avant = rangees.slice(0, premiere2).filter((r) => r.cellules.some((c) => roleEntete(c.texte)));
    if (avant.length) {
      const h = avant.at(-1);
      const hDate = [h.cellules.findIndex((c) => /date/i.test(c.texte || "")), h.cellules.findIndex((c) => roleEntete(c.texte) === "date")].find((x) => x >= 0) ?? -1;
      let decalage = 0;
      const casesDonnees = Math.max(...donnees.map((r) => r.cellules.length));
      if (h.cellules.length === casesDonnees) decalage = 0;
      else if (hDate >= 0 && kDate >= 0) decalage = hDate - kDate;
      else decalage = null;
      if (decalage === null) table.infos.push("Les titres des colonnes n’ont pas le même nombre de cases que les lignes : ils ne sont pas utilisés.");
      else {
        table.entetes = kNum.map((k2) => h.cellules[k2 + decalage] ? h.cellules[k2 + decalage].texte : "");
        if (decalage) table.infos.push("Les titres des colonnes étaient décalés par rapport aux montants : ils ont été réalignés sur la colonne des dates.");
      }
      table.ligneEntete = h.n;
    }
    table.colonnes = kNum.map((k2, i) => ({ k: k2, libelle: table.entetes ? table.entetes[i] : "" }));
    for (const r of rangees) {
      if (table.ligneEntete === r.n) continue;
      if (!estDonnee(r)) {
        ignorer(r, datee(r) ? "ligne datée sans montants lisibles" : "pas de montants");
        continue;
      }
      const c = r.cellules;
      const dateCol = kDate >= 0 && c[kDate] ? c[kDate].date || null : null;
      table.lignes.push({
        n: r.n,
        brut: r.brut.trim(),
        date: dateCol,
        total: estTotal(r) || kDate >= 0 && c[kDate] && MOTS_TOTAL.test(c[kDate].texte),
        montants: kNum.map((k2) => valeurCellule(c[k2]))
      });
    }
    return table;
  }
  const montantsDe = (r) => r.cellules.filter((c) => !c.date);
  const reference2 = donnees.filter(datee).length >= 2 ? donnees.filter(datee) : donnees;
  const premiersEntiers = reference2.map((r) => montantsDe(r)[0]).filter((c) => c && c.entier && typeof c.nombre === "number");
  const avecRang = premiersEntiers.length >= reference2.length * 0.8 && premiersEntiers.every((c, i) => i === 0 || Math.abs(c.nombre - premiersEntiers[i - 1].nombre) <= 1);
  const compte = /* @__PURE__ */ new Map();
  for (const r of reference2) {
    const n = montantsDe(r).length - (avecRang ? 1 : 0);
    compte.set(n, (compte.get(n) || 0) + 1);
  }
  const K = [...compte.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  const tous = reference2.flatMap(montantsDe);
  const avecDecimales = tous.filter((c) => typeof c.nombre === "number" && !c.entier).length >= tous.length * 0.5;
  table.avecDates = donnees.filter(datee).length >= donnees.length * 0.6;
  const premiere = rangees.indexOf(donnees[0]);
  if (enteteUneParLigne && enteteUneParLigne.length) {
    const titres = enteteUneParLigne.map((r) => ({ t: r.brut.trim(), r: roleEntete(r.brut) })).filter((x) => x.r && x.r !== "date" && x.r !== "ignorer");
    if (titres.length === K) {
      table.rolesEntetes = titres.map((x) => x.r);
      table.entetes = titres.map((x) => x.t);
    } else if (titres.length) table.enteteIncompatible = { trouves: titres.length, colonnes: K };
  } else {
    let mieux = null;
    const utiles = (rs) => rs.filter((x) => x !== "date" && x !== "ignorer");
    for (const r of rangees.slice(0, premiere)) {
      const lectures = rolesLigneEntete(r.brut);
      const roles = lectures.find((rs) => utiles(rs).length === K) || lectures.sort((a, b) => b.length - a.length)[0];
      const bon = utiles(roles).length === K, mieuxBon = mieux && utiles(mieux.roles).length === K;
      if (roles.length >= 2 && (!mieux || bon && !mieuxBon || bon === mieuxBon && roles.length > mieux.roles.length)) mieux = { r, roles };
    }
    if (mieux) {
      const roles = mieux.roles.filter((x) => x !== "date" && x !== "ignorer");
      table.ligneEntete = mieux.r.n;
      if (roles.length === K) {
        table.rolesEntetes = roles;
        table.entetes = roles.map((x) => LIBELLE_ROLE[x]);
      } else table.enteteIncompatible = { trouves: roles.length, colonnes: K };
    }
  }
  table.colonnes = Array.from({ length: K }, (_, i) => ({ k: i, libelle: table.entetes ? table.entetes[i] : "" }));
  for (const r of rangees) {
    if (table.ligneEntete === r.n) continue;
    if ((enteteUneParLigne || []).includes(r)) {
      if (!estDonnee(r) && r.brut.trim()) ignorer(r, "en-tête");
      continue;
    }
    const vraiMontant = (c) => typeof c.nombre === "number" && (!c.entier || Math.abs(c.nombre) >= 100);
    if (!estDonnee(r) && !(datee(r) && montantsDe(r).some(vraiMontant))) {
      ignorer(r, datee(r) && !texteAutour(r.brut) ? "ligne datée sans montants lisibles" : "pas de montants");
      continue;
    }
    let ms = montantsDe(r);
    if (avecRang && ms[0] && ms[0].entier) ms = ms.slice(1);
    const date2 = (r.cellules.find((c) => c.date) || {}).date || null;
    const ligne2 = { n: r.n, brut: r.brut.trim(), date: date2, total: estTotal(r), montants: ms.map(valeurCellule), ambigus: ms.map((c) => c.ambigu || null) };
    if (ms.length !== K && !ligne2.total) {
      if (avecDecimales && !ms.some(vraiMontant) && texteAutour(r.brut)) {
        ignorer(r, "pas de montants");
        continue;
      }
      ligne2.decalee = ms.length;
      ligne2.montants = Array.from({ length: K }, () => null);
    }
    table.lignes.push(ligne2);
  }
  return table;
}
function* combinaisons(ks, min, max) {
  const n = ks.length;
  function* rec(debut, cour) {
    if (cour.length >= min) yield cour.slice();
    if (cour.length === max) return;
    for (let i = debut; i < n; i++) {
      cour.push(ks[i]);
      yield* rec(i + 1, cour);
      cour.pop();
    }
  }
  yield* rec(0, []);
}
function devinerRoles(table) {
  const K = table.colonnes.length;
  const lisibles = table.lignes.filter((l) => !l.total && l.decalee === void 0 && l.montants.every((v) => typeof v === "number"));
  const datees = lisibles.filter((l) => l.date);
  const L = datees.length >= 2 ? datees : lisibles;
  const roles = Array(K).fill(null);
  const res = { roles, crdAvant: false, faibles: [] };
  if (L.length < 2 || K < 2 || K > MAX_COLONNES) return res;
  const col = (k2) => L.map((l) => l.montants[k2]);
  let best = null;
  for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) {
    if (a === b) continue;
    const A = col(a), B = col(b);
    let ok = 0, okAvant = 0;
    for (let i = 1; i < L.length; i++) {
      if (A[i - 1] > 0 && B[i] > 0 && egal(A[i - 1] - B[i], A[i])) ok++;
      if (A[i - 1] > 0 && B[i - 1] > 0 && egal(A[i - 1] - B[i - 1], A[i])) okAvant++;
    }
    for (const [s3, avant] of [[ok / (L.length - 1), false], [okAvant / (L.length - 1), true]]) {
      if (s3 >= 0.6 && (!best || s3 > best.s)) best = { a, b, s: s3, avant };
    }
  }
  if (best) {
    roles[best.a] = "crd";
    roles[best.b] = "capital";
    res.crdAvant = best.avant;
  }
  const libres = () => roles.map((r, k2) => r ? -1 : k2).filter((k2) => k2 >= 0);
  let ech = null;
  for (const e of libres()) {
    const autres = [...libres().filter((k2) => k2 !== e), ...best ? [best.b] : []];
    for (const S of combinaisons(autres, 2, 4)) {
      if (best && !S.includes(best.b)) continue;
      let ok = 0;
      for (const l of L) if (egal(l.montants[e], S.reduce((s4, k2) => s4 + l.montants[k2], 0))) ok++;
      const s3 = ok / L.length;
      if (s3 >= 0.8 && (!ech || s3 > ech.s || s3 === ech.s && S.length > ech.S.length)) ech = { e, S, s: s3 };
    }
  }
  const variation = (k2) => {
    const v = col(k2);
    const m = v.reduce((s3, x) => s3 + x, 0) / v.length;
    return m ? Math.sqrt(v.reduce((s3, x) => s3 + (x - m) ** 2, 0) / v.length) / m : 0;
  };
  const tendance = (k2) => {
    const v = col(k2);
    return v.at(-1) - v[0];
  };
  const partager2 = (comp) => {
    if (!comp.length) return;
    const s3 = comp.slice().sort((a, b) => variation(b) - variation(a));
    roles[s3[0]] = "interets";
    if (s3[1] !== void 0) roles[s3[1]] = "assurance";
    if (s3[2] !== void 0) roles[s3[2]] = "autre";
    if (s3.length > 1) res.faibles.push(...s3.slice(0, 3));
  };
  if (ech) {
    roles[ech.e] = "echeance";
    let comp = ech.S.filter((k2) => !roles[k2]);
    if (!best) {
      const montants = comp.filter((k2) => col(k2).some((x) => x !== 0));
      if (montants.length >= 2) {
        const parTendance = montants.slice().sort((a, b) => tendance(b) - tendance(a));
        if (tendance(parTendance[0]) > 0) {
          roles[parTendance[0]] = "capital";
          comp = comp.filter((k2) => k2 !== parTendance[0]);
          res.faibles.push(parTendance[0]);
        }
      }
    }
    if (comp.length <= 3) partager2(comp);
  } else if (best) {
    const reste = libres();
    if (reste.length <= 2) partager2(reste);
  }
  return res;
}
function choisirFormatDates(L, dire3) {
  const datees = L.filter((l) => l.date);
  const invalides = datees.filter((l) => l.date.m > 12);
  const peutPermuter = datees.length > 0 && datees.every((l) => l.date.permutable && l.date.j !== null && l.date.j <= 12);
  const distincts = (f) => new Set(datees.map(f)).size;
  const tel = distincts((l) => `${l.date.a}-${l.date.m}`);
  const inv = peutPermuter ? distincts((l) => `${l.date.a}-${l.date.j}`) : 0;
  const permuter = peutPermuter && (invalides.length >= 2 || inv >= 2 * tel && tel <= datees.length / 3);
  if (permuter) {
    datees.forEach((l) => {
      const { j, m } = l.date;
      l.date = { ...l.date, j: m, m: j };
    });
    dire3("avertissement", "Les dates sont écrites mois/jour (format américain) : elles ont été lues ainsi. Vérifiez les mois ci-dessous.");
    return;
  }
  if (invalides.length) dire3("erreur", `Date impossible (mois supérieur à 12) : ${lignes2(invalides.map((l) => l.n))}. Corrigez la date dans le texte lu.`);
}
function analyserCollage(texte3, { annee, crdAttendu: crdAttendu2 = null, crdRepris = null, liasse: liasse2 = false, roles: rolesChoisis = null, debut = null, mode: mode2 = "remplacer" } = {}) {
  if (crdRepris === null || crdRepris === void 0) crdRepris = crdAttendu2;
  const constats = [];
  const dire3 = (niveau, texteC) => constats.push({ niveau, texte: texteC });
  const res = { constats, colonnes: [], roles: [], lignes: [], ignorees: [], mois: null, crdFin: null, rembN1: null, crdDebut: null, ok: false, besoinDebut: false, sourceRoles: null };
  const fin = () => {
    res.ok = !constats.some((c) => c.niveau === "erreur") && !!res.mois;
    return res;
  };
  const t = String(texte3 ?? "").replace(/\r\n?/g, "\n");
  if (!t.trim()) {
    dire3("erreur", "Rien à lire : le texte est vide.");
    return fin();
  }
  if (t.length > LIMITE_CARACTERES) {
    dire3("erreur", `Le texte lu est trop long (plus de ${LIMITE_CARACTERES.toLocaleString("fr-FR")} caractères). Copiez seulement le tableau d’amortissement.`);
    return fin();
  }
  if (t.split("\n").length > LIMITE_LIGNES) {
    dire3("erreur", `Le texte lu a plus de ${LIMITE_LIGNES} lignes. Copiez seulement le tableau d’amortissement.`);
    return fin();
  }
  if (!Number.isInteger(annee)) {
    dire3("erreur", "Année du dossier inconnue.");
    return fin();
  }
  const table = construireTable(t);
  res.colonnes = table.colonnes;
  res.ignorees = table.ignorees;
  res.mode = table.mode;
  res.lignes = table.lignes;
  if (!table.lignes.length) {
    dire3("erreur", "Aucune ligne de montants trouvée. Si votre tableau est une image (photo, scan), il ne peut pas être copié : saisissez les montants dans le tableau de l’étape 4.");
    return fin();
  }
  const K = table.colonnes.length;
  if (K > MAX_COLONNES) {
    dire3("erreur", `Le texte lu a ${K} colonnes de nombres (${MAX_COLONNES} au plus) : copiez seulement le tableau d’amortissement.`);
    return fin();
  }
  if (table.mode === "espaces" || table.mode === "une-par-ligne") {
    dire3("info", table.mode === "espaces" ? "Colonnes séparées par des espaces (copie d’un PDF ou d’une page) : la lecture est vérifiée par les calculs ci-dessous." : "Une valeur par ligne (copie d’un PDF) : les valeurs sont regroupées à partir de chaque date, et vérifiées par les calculs ci-dessous.");
  }
  table.infos.forEach((x) => dire3("info", x));
  const calcul = devinerRoles(table);
  const nomCol = (k2) => `colonne ${k2 + 1}${table.colonnes[k2] && table.colonnes[k2].libelle ? ` (« ${table.colonnes[k2].libelle} »)` : ""}`;
  let roles, faibles = [];
  if (Array.isArray(rolesChoisis) && rolesChoisis.length === K) {
    roles = rolesChoisis.map((r) => ROLES.includes(r) ? r : null);
    res.sourceRoles = "choix";
  } else {
    let parEntetes = table.rolesEntetes ? table.rolesEntetes.slice() : table.entetes ? table.entetes.map((e) => {
      const r = roleEntete(e);
      return r && r !== "date" && r !== "ignorer" ? r : null;
    }) : null;
    if (parEntetes && aDesDoublons(parEntetes)) {
      dire3("info", "Les titres des colonnes donnent deux fois le même nom : colonnes reconnues par le calcul.");
      parEntetes = null;
    }
    const utilisable2 = parEntetes && parEntetes.includes("capital") && (parEntetes.includes("interets") || parEntetes.includes("mixte"));
    if (utilisable2) {
      roles = parEntetes;
      res.sourceRoles = "entetes";
      const conflits = calcul.roles.map((r, k2) => r && r !== roles[k2] && !calcul.faibles.includes(k2) ? k2 : -1).filter((k2) => k2 >= 0);
      if (conflits.length) dire3("avertissement", `Les titres et les calculs ne disent pas la même chose : ${conflits.map((k2) => `${nomCol(k2)} titrée « ${LIBELLE_ROLE[roles[k2] || "ignorer"]} », mais les calculs y voient « ${LIBELLE_ROLE[calcul.roles[k2]]} »`).join(" ; ")}. Vérifiez les colonnes ci-dessous.`);
    } else {
      roles = calcul.roles;
      res.sourceRoles = "calcul";
      faibles = calcul.faibles;
      if (table.enteteIncompatible) dire3("info", `Titres de colonnes trouvés, mais ils ne correspondent pas aux ${K} colonnes de montants : colonnes reconnues par le calcul.`);
      else if (roles.some(Boolean)) dire3("info", "Pas de titres de colonnes utilisables : colonnes reconnues par le calcul.");
    }
  }
  res.roles = roles;
  const kc = (r) => roles.indexOf(r);
  for (const r of ROLES_UNIQUES) if (roles.filter((x) => x === r).length > 1) dire3("erreur", `Deux colonnes sont marquées « ${LIBELLE_ROLE[r]} ». Choisissez-en une seule.`);
  const titreMixte = table.colonnes.findIndex((c, k2) => roleEntete(c.libelle) === "mixte" && ["interets", "assurance"].includes(roles[k2]));
  if (titreMixte >= 0) roles[titreMixte] = "mixte";
  if (kc("mixte") >= 0 && kc("interets") >= 0 && kc("assurance") >= 0) roles[kc("mixte")] = null;
  if (kc("mixte") >= 0) dire3("erreur", "Une colonne regroupe intérêts et assurance : ils vont dans deux cases différentes de la liasse, l’appli ne peut pas les séparer. Si votre tableau a aussi une colonne d’assurance seule, choisissez les colonnes ci-dessous ; sinon saisissez les montants à la main.");
  if (kc("horsass") >= 0) {
    roles[kc("horsass")] = null;
    dire3("info", "Colonne « échéance hors assurance » non utilisée pour les contrôles.");
  }
  if (kc("capital") < 0 || kc("interets") < 0) {
    if (kc("mixte") < 0) dire3("erreur", "Les colonnes « Capital remboursé » et « Intérêts » n’ont pas été reconnues. Indiquez-les dans la liste au-dessus de chaque colonne.");
    return fin();
  }
  if (constats.some((c) => c.niveau === "erreur")) return fin();
  const peutVerifier = kc("echeance") >= 0 || kc("crd") >= 0;
  if (!peutVerifier) dire3("avertissement", "Ni « échéance » ni « capital restant dû » dans ce tableau : les colonnes ne peuvent pas être vérifiées par le calcul. Vérifiez sur les lignes ci-dessous que capital, intérêts et assurance sont dans la bonne colonne.");
  const faiblesUtiles = faibles.filter((k2) => ["capital", "interets", "assurance", "autre"].includes(roles[k2]));
  if (faiblesUtiles.length) {
    dire3("avertissement", `Sans titres de colonnes, ${faiblesUtiles.map((k2) => `« ${LIBELLE_ROLE[roles[k2]]} » (colonne ${k2 + 1})`).join(", ")} : déduit de l’évolution des montants, sans calcul qui le prouve. Vérifiez (une colonne de taux, par exemple, ressemble à une assurance).`);
  }
  const decalees = table.lignes.filter((l) => l.decalee !== void 0 && !l.total);
  let L = table.lignes.filter((l) => !l.total && l.decalee === void 0);
  const totaux = table.lignes.filter((l) => l.total && l.decalee === void 0 && /total/i.test(l.brut) && !/sous|report/i.test(l.brut));
  const reports = table.lignes.filter((l) => l.total && !totaux.includes(l));
  if (reports.length) dire3("info", `${pluriel(reports.length, "ligne")} de report ou de sous-total ignorée${reports.length > 1 ? "s" : ""} (${lignes2(reports.map((l) => l.n))}).`);
  if (!table.avecDates) {
    res.besoinDebut = true;
    if (!debut || !(debut.a >= 1990 && debut.a <= 2100 && debut.m >= 1 && debut.m <= 12)) {
      dire3("erreur", "Le tableau n’a pas de dates. Indiquez le mois de la première ligne (échéances mensuelles).");
      return fin();
    }
    L.forEach((l, i) => {
      const m0 = debut.m - 1 + i;
      l.date = { j: null, m: m0 % 12 + 1, a: debut.a + Math.floor(m0 / 12) };
    });
    dire3("avertissement", `Pas de dates dans le tableau : une échéance par mois à partir de ${MOIS_NOMS[debut.m - 1]} ${debut.a}. Vérifiez sur le tableau de la banque que les échéances sont bien mensuelles et sans interruption.`);
  } else {
    const datees = L.filter((l) => l.date);
    const nMin = Math.min(...datees.map((l) => l.n)), nMax = Math.max(...datees.map((l) => l.n));
    const sansDate = L.filter((l) => !l.date);
    const dedans = sansDate.filter((l) => l.n > nMin && l.n < nMax);
    const dehors = sansDate.filter((l) => !dedans.includes(l));
    if (dedans.length) dire3("erreur", `${pluriel(dedans.length, "ligne")} de montants sans date lisible au milieu du tableau (${lignes2(dedans.map((l) => l.n))}). Corrigez la date ou retirez ces lignes du texte lu.`);
    if (dehors.length) dire3("avertissement", `${pluriel(dehors.length, "ligne")} avec autant de montants qu’une échéance mais sans date lisible, juste avant ou après le tableau, non comptée${dehors.length > 1 ? "s" : ""} (${lignes2(dehors.map((l) => l.n))}). Échéance dont la date est mal copiée ? Vérifiez.`);
    L = datees;
    choisirFormatDates(L, dire3);
    L = L.filter((l) => l.date.m <= 12);
    const cle3 = (l) => l.date.a * 1e4 + l.date.m * 100 + (l.date.j || 0);
    const croissant = L.every((l, i) => i === 0 || cle3(l) >= cle3(L[i - 1]));
    const decroissant = L.every((l, i) => i === 0 || cle3(l) <= cle3(L[i - 1]));
    if (!croissant && decroissant) {
      L.reverse();
      dire3("info", "Tableau dans l’ordre inverse (le plus récent en haut) : remis dans l’ordre des dates.");
    } else if (!croissant) {
      L.sort((a, b) => cle3(a) - cle3(b));
      dire3("avertissement", "Les dates ne se suivent pas dans l’ordre : les lignes ont été triées par date. Vérifiez qu’aucune ligne n’a été mal copiée.");
    }
  }
  if (!L.length) {
    dire3("erreur", "Aucune échéance datée lisible.");
    return fin();
  }
  const utiles = roles.map((r, k2) => r ? k2 : -1).filter((k2) => k2 >= 0);
  const enjeu = (l) => l.date && (l.date.a === annee || l.date.a === annee + 1);
  const illisibles = L.filter((l) => utiles.some((k2) => l.montants[k2] !== null && typeof l.montants[k2] === "object"));
  if (illisibles.filter(enjeu).length) dire3("erreur", `Montant illisible ${lignes2(illisibles.filter(enjeu).map((l) => l.n))} : ${illisibles.filter(enjeu).slice(0, 3).map((l) => `« ${utiles.map((k2) => l.montants[k2]).find((x) => x && typeof x === "object").illisible} »`).join(", ")}.`);
  const datees0 = table.lignes.filter((l) => l.date);
  const n0 = datees0.length ? Math.min(...datees0.map((l) => l.n)) : 0, n1 = datees0.length ? Math.max(...datees0.map((l) => l.n)) : Infinity;
  const horsTableau = decalees.filter((l) => !l.date && (l.n < n0 || l.n > n1));
  if (horsTableau.length) dire3("info", `${pluriel(horsTableau.length, "ligne")} avec des nombres hors du tableau (résumé du prêt, pied de page) ignorée${horsTableau.length > 1 ? "s" : ""} : ${lignes2(horsTableau.map((l) => l.n))}.`);
  const dec = decalees.filter((l) => !horsTableau.includes(l) && (!l.date || enjeu(l)));
  if (dec.length) dire3("erreur", `${lignes2(dec.map((l) => l.n))} : nombre de montants différent des autres lignes (${dec[0].decalee} au lieu de ${K}). Une case vide ou deux colonnes collées ? Copiez le tableau depuis un tableur, ou complétez la ligne (0 ou « - » pour une case vide).`);
  else if (decalees.filter((l) => !horsTableau.includes(l)).length) dire3("avertissement", `${lignes2(decalees.filter((l) => !horsTableau.includes(l)).map((l) => l.n))} (hors ${annee} et ${annee + 1}) : nombre de montants différent, ligne${decalees.length > 1 ? "s" : ""} non lue${decalees.length > 1 ? "s" : ""}.`);
  const v = (l, r) => (kc(r) >= 0 ? num(l.montants[kc(r)]) : 0) ?? 0;
  const autres = (l) => roles.reduce((s3, x, k2) => s3 + (x === "autre" ? num(l.montants[k2]) ?? 0 : 0), 0);
  const lisibles = L.filter((l) => !illisibles.includes(l));
  const negatifs = lisibles.filter((l) => ["capital", "interets", "assurance"].some((r) => v(l, r) < 0));
  if (negatifs.filter(enjeu).length) {
    const differe = negatifs.filter(enjeu).some((l) => v(l, "capital") < 0);
    dire3("erreur", `Montant négatif dans le capital, les intérêts ou l’assurance : ${lignes2(negatifs.filter(enjeu).map((l) => l.n))}.${differe ? " Capital négatif : différé total (intérêts ajoutés au capital) ? Ce cas n’est pas pris en charge par le collage : saisissez les montants à la main." : ""}`);
  }
  const vus = /* @__PURE__ */ new Map(), doublons3 = [];
  for (const l of lisibles) {
    const k2 = `${l.date.a}-${l.date.m}-${l.date.j}|${l.montants.join("|")}`;
    if (vus.has(k2)) doublons3.push(l.n);
    else vus.set(k2, l.n);
  }
  if (doublons3.length) dire3("erreur", `Ligne en double : ${lignes2(doublons3)}. Retirez le doublon : il serait compté deux fois.`);
  if (!lisibles.length) return fin();
  let echeanceOk = false, chaineOk = false;
  if (kc("echeance") >= 0) {
    const fausses = lisibles.filter((l) => !egal(v(l, "echeance"), v(l, "capital") + v(l, "interets") + v(l, "assurance") + autres(l)));
    if (!fausses.length) {
      echeanceOk = true;
      dire3("ok", `Sur chaque ligne, capital + intérêts${kc("assurance") >= 0 ? " + assurance" : ""}${kc("autre") >= 0 ? " + frais" : ""} = échéance.`);
    } else if (fausses.length > lisibles.length / 2) dire3("erreur", `Sur la plupart des lignes, capital + intérêts${kc("assurance") >= 0 ? " + assurance" : ""} ne donne pas l’échéance : les colonnes sont sans doute mal reconnues. Vérifiez-les.`);
    else {
      const somme = `capital + intérêts${kc("assurance") >= 0 ? " + assurance" : ""}${kc("autre") >= 0 ? " + frais" : ""}`;
      const detail2 = (l) => {
        const s3 = c2(v(l, "capital") + v(l, "interets") + v(l, "assurance") + autres(l)), e = c2(v(l, "echeance") - s3);
        return `échéance du ${String(l.date.j).padStart(2, "0")}/${String(l.date.m).padStart(2, "0")}/${l.date.a} : le total de la banque est ${eurosTxt(v(l, "echeance"))}, mais ${somme} = ${eurosTxt(s3)} (écart de ${eurosTxt(Math.abs(e))})`;
      };
      const enumerer = (L2) => L2.slice(0, 3).map(detail2).join(" ; ") + (L2.length > 3 ? ` ; et ${L2.length - 3} autre${L2.length > 4 ? "s" : ""}` : "");
      const dansAnnee = fausses.filter((l) => l.date.a === annee), horsAnnee = fausses.filter((l) => l.date.a !== annee);
      if (dansAnnee.length) dire3("avertissement", `${enumerer(dansAnnee).replace(/^é/, "É")}. Sans doute des frais, ou une ligne mal copiée : vérifiez sur le tableau de la banque.`);
      if (horsAnnee.length) dire3("info", `${enumerer(horsAnnee).replace(/^é/, "É")}. Sans doute des frais (souvent sur la première échéance). ${horsAnnee.length > 1 ? "Ces échéances ne sont" : "Cette échéance n’est"} pas en ${annee} : aucun effet sur votre déclaration.`);
    }
  }
  let crdAvant = false;
  if (kc("crd") >= 0) {
    const rupt = (avantEch) => {
      const out = [];
      for (let i = 1; i < lisibles.length; i++) {
        const prec = lisibles[i - 1], cour = lisibles[i];
        if (!egal(v(prec, "crd") - v(avantEch ? prec : cour, "capital"), v(cour, "crd"))) out.push(cour.n);
      }
      return out;
    };
    let ruptures = rupt(false);
    const ruptAvant = rupt(true);
    if (ruptures.length > (lisibles.length - 1) / 2 && ruptAvant.length < ruptures.length) {
      crdAvant = true;
      ruptures = ruptAvant;
    }
    if (crdAvant) dire3("info", "Le capital restant dû du tableau est celui d’avant chaque échéance : pris en compte pour le 1er janvier et le 31 décembre.");
    if (!ruptures.length) {
      chaineOk = true;
      dire3("ok", "Le capital restant dû baisse exactement du capital remboursé, ligne après ligne.");
    } else if (ruptures.length > (lisibles.length - 1) / 2) dire3("erreur", "Le capital restant dû ne baisse pas du capital remboursé sur la plupart des lignes : colonnes sans doute mal reconnues. Vérifiez-les.");
    else dire3("avertissement", `Le capital restant dû ne baisse pas du capital remboursé ${lignes2(ruptures)}. Ligne manquante, remboursement anticipé ou différé ? Vérifiez sur le tableau de la banque.`);
  }
  const crdApres = (l) => crdAvant ? c2(v(l, "crd") - v(l, "capital")) : v(l, "crd");
  let depuis = 0;
  for (const tl of totaux) {
    const tot = num(tl.montants[kc("capital")]);
    if (tot === null) continue;
    const partiel = c2(lisibles.filter((l) => l.n > depuis && l.n < tl.n).reduce((s3, l) => s3 + v(l, "capital"), 0));
    depuis = tl.n;
    if (totaux.length > 1 && egal(tot, partiel, 0.05)) {
      dire3("ok", `Ligne ${tl.n} : le total de la banque correspond aux lignes qu’il couvre (capital ${eurosTxt(tot)}).`);
      continue;
    }
    const somme = c2(lisibles.reduce((s3, l) => s3 + v(l, "capital"), 0));
    if (egal(tot, somme, 0.05)) dire3("ok", `La ligne de total de la banque correspond à la somme des lignes (capital ${eurosTxt(somme)}).`);
    else dire3("avertissement", `Ligne ${tl.n} (total) : capital ${eurosTxt(tot)}, mais la somme des lignes fait ${eurosTxt(somme)}. Une ligne manque peut-être, ou le total couvre d’autres années.`);
  }
  const N = lisibles.filter((l) => l.date.a === annee);
  const N1 = L.filter((l) => l.date.a === annee + 1);
  const avant = lisibles.filter((l) => l.date.a < annee);
  const apres = L.filter((l) => l.date.a > annee + 1);
  if (!L.some((l) => l.date.a === annee)) {
    const as = [...new Set(L.map((l) => l.date.a))].sort();
    dire3("erreur", `Aucune échéance en ${annee} dans ce tableau (années trouvées : ${as.join(", ") || "aucune"}). Copiez la partie du tableau qui couvre ${annee}.`);
    return fin();
  }
  if (!N.length) return fin();
  const idx = (l) => l.date.a * 12 + l.date.m - 1;
  const ecarts = /* @__PURE__ */ new Map();
  lisibles.forEach((l, i) => {
    if (i) {
      const e = idx(l) - idx(lisibles[i - 1]);
      if (e > 0) ecarts.set(e, (ecarts.get(e) || 0) + 1);
    }
  });
  const pas = [...ecarts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 1;
  if (pas !== 1) dire3("info", `Échéances ${{ 3: "trimestrielles", 6: "semestrielles", 12: "annuelles" }[pas] ?? `tous les ${pas} mois`} : les mois sans échéance restent à zéro.`);
  const crdAvantLigne = (l, i) => {
    if (kc("crd") >= 0) {
      if (crdAvant) return v(l, "crd");
      const k2 = lisibles.indexOf(l);
      return k2 > 0 ? v(lisibles[k2 - 1], "crd") : c2(v(l, "crd") + v(l, "capital"));
    }
    if (crdAttendu2 && mode2 === "remplacer") return c2(crdAttendu2 - N.slice(0, i).reduce((s3, x) => s3 + v(x, "capital"), 0));
    return null;
  };
  const invrais = [], assuranceHaute = [];
  const ref0 = kc("crd") >= 0 ? Math.max(...lisibles.map((l) => v(l, "crd") + (crdAvant ? 0 : v(l, "capital")))) : crdAvantLigne(N[0], 0);
  N.forEach((l, i) => {
    const ref = crdAvantLigne(l, i);
    if (ref === null || ref <= 0) return;
    if (v(l, "interets") > ref * 0.01 * pas + 1) invrais.push(`ligne ${l.n} : intérêts ${eurosTxt(v(l, "interets"))} pour ${eurosTxt(ref)} restant dû`);
    else if (ref0 > 0 && v(l, "assurance") > ref0 * 5e-3 * pas + 1) {
      const msg = `ligne ${l.n} : assurance ${eurosTxt(v(l, "assurance"))} pour ${eurosTxt(ref0)} ${kc("crd") >= 0 ? "de capital (le plus haut du tableau)" : "restant dû en début d’année"}`;
      if (kc("crd") >= 0) invrais.push(msg);
      else assuranceHaute.push(msg);
    } else if (v(l, "capital") > ref + 1) invrais.push(`ligne ${l.n} : capital remboursé ${eurosTxt(v(l, "capital"))} pour ${eurosTxt(ref)} restant dû`);
  });
  if (assuranceHaute.length) dire3("avertissement", `Assurance élevée (${assuranceHaute[0]}). Possible en fin de prêt si l’assurance est calculée sur le capital emprunté ; sinon colonnes mal reconnues. Vérifiez.`);
  if (invrais.length) dire3("erreur", `Montants invraisemblables (${invrais.slice(0, 2).join(" ; ")}${invrais.length > 2 ? ` ; et ${invrais.length - 2} autre${invrais.length > 3 ? "s" : ""}` : ""}). Colonnes mal reconnues, ou deux nombres collés en un ? Vérifiez les colonnes.`);
  const serie = lisibles.length >= 6 ? lisibles : N;
  const baisse = (xs) => xs.every((x, i) => i === 0 || x < xs[i - 1]), monte = (xs) => xs.every((x, i) => i === 0 || x > xs[i - 1]);
  const constante = (xs) => xs.every((x) => egal(x, xs[0], 5e-3));
  if (!chaineOk && serie.length >= 6) {
    if (baisse(serie.map((l) => v(l, "capital"))) && monte(serie.map((l) => v(l, "interets")))) dire3("erreur", "Le « capital remboursé » baisse et les « intérêts » montent d’une échéance à l’autre : c’est l’inverse dans un prêt. Les deux colonnes semblent inversées : vérifiez-les.");
  }
  if (kc("assurance") >= 0 && serie.length >= 6 && constante(serie.map((l) => v(l, "interets"))) && baisse(serie.map((l) => v(l, "assurance")))) {
    dire3(res.sourceRoles === "choix" ? "avertissement" : "erreur", "Les « intérêts » sont les mêmes à chaque échéance et l’« assurance » baisse : c’est en général l’inverse. Vérifiez ces deux colonnes, et corrigez leur nom au-dessus du tableau.");
  }
  const ordreConfirme = serie.length >= 3 && !constante(serie.map((l) => v(l, "interets"))) && constante(serie.map((l) => v(l, "assurance")));
  if ((table.mode === "espaces" || table.mode === "une-par-ligne") && res.sourceRoles === "entetes" && kc("assurance") >= 0 && !ordreConfirme) {
    dire3("avertissement", "Copie de PDF : l’ordre des titres peut différer de celui des colonnes, et aucun calcul ne distingue les intérêts de l’assurance. Vérifiez sur les lignes ci-dessous que ces deux colonnes sont dans le bon ordre.");
  }
  const ambigus = N.flatMap((l) => (l.ambigus || []).map((a, k2) => a && utiles.includes(k2) ? { l, a } : null).filter(Boolean));
  if (ambigus.length && !(echeanceOk || chaineOk)) {
    dire3("avertissement", `Certains nombres peuvent se lire de deux façons (${ambigus.slice(0, 2).map((x) => `ligne ${x.l.n} : « ${x.a.replace(" et ", " ")} » ou bien ${x.a}`).join(" ; ")}) et aucun calcul ne permet de trancher. Vérifiez sur le tableau de la banque, ou copiez-le depuis un tableur.`);
  }
  const mois2 = Array.from({ length: 12 }, () => ({ capital: 0, interets: 0, assurance: 0, nb: 0 }));
  for (const l of N) {
    const m = mois2[l.date.m - 1];
    m.capital += v(l, "capital");
    m.interets += v(l, "interets");
    m.assurance += v(l, "assurance");
    m.nb++;
  }
  mois2.forEach((m) => {
    m.capital = c2(m.capital);
    m.interets = c2(m.interets);
    m.assurance = c2(m.assurance);
  });
  res.mois = mois2;
  dire3("ok", `${pluriel(N.length, "échéance")} en ${annee} : capital ${eurosTxt(c2(mois2.reduce((s3, m) => s3 + m.capital, 0)))}, intérêts ${eurosTxt(c2(mois2.reduce((s3, m) => s3 + m.interets, 0)))}, assurance ${eurosTxt(c2(mois2.reduce((s3, m) => s3 + m.assurance, 0)))}.`);
  const triples = mois2.map((m, i) => m.nb >= 3 ? MOIS_NOMS[i] : null).filter(Boolean);
  const doubles = mois2.map((m, i) => m.nb === 2 ? MOIS_NOMS[i] : null).filter(Boolean);
  if (triples.length) dire3("erreur", `Trois échéances ou plus le même mois (${triples.join(", ")}) : les dates sont sans doute mal lues. Vérifiez la colonne des dates.`);
  if (doubles.length) dire3("avertissement", `Deux échéances le même mois (${doubles.join(", ")}) : elles sont additionnées. Remboursement anticipé ou deuxième prêt ? Vérifiez.`);
  const premiereIdx = idx(lisibles[0]), derniereIdx = idx(lisibles.at(-1));
  const finDuPret = kc("crd") >= 0 && egal(crdApres(lisibles.at(-1)), 0, 0.5);
  const presentIdx = new Set(L.map(idx));
  const nomIdx = (x) => `${MOIS_NOMS[x % 12]} ${Math.floor(x / 12)}`;
  const couverture = (a) => {
    const att = Array.from({ length: 12 }, (_, m) => a * 12 + m).filter((x) => ((x - premiereIdx) % pas + pas) % pas === 0);
    return {
      trous: att.filter((x) => x > premiereIdx && x < derniereIdx && !presentIdx.has(x)),
      avantDebut: att.filter((x) => x < premiereIdx),
      apresFin: att.filter((x) => x > derniereIdx)
    };
  };
  const cN = couverture(annee);
  if (cN.trous.length) dire3("avertissement", `Pas d’échéance en ${cN.trous.map(nomIdx).join(", ")}, alors qu’il y en a avant et après. Ligne oubliée ?`);
  if (cN.avantDebut.length) {
    if (crdRepris > 0 && mode2 === "remplacer") dire3("avertissement", `Ce tableau commence en ${nomIdx(premiereIdx)}, mais l’étape 2 indique un emprunt en cours au 1er janvier : les échéances d’avant manquent. Copiez le tableau depuis le début de ${annee}.`);
    else if (kc("crd") < 0 && crdAttendu2 > 0) dire3("avertissement", `Première échéance en ${nomIdx(premiereIdx)}. Sans colonne « capital restant dû », rien ne prouve qu’il n’en manque pas avant : vérifiez que c’est bien la première échéance du prêt.`);
    else dire3("info", `Première échéance en ${nomIdx(premiereIdx)} : les mois précédents restent à zéro (prêt débloqué en cours d’année).`);
  }
  if (cN.apresFin.length) {
    if (finDuPret) dire3("info", `Dernière échéance en ${nomIdx(derniereIdx)} : le prêt est remboursé.`);
    else dire3("avertissement", `Ce tableau s’arrête en ${nomIdx(derniereIdx)}. Copiez aussi la fin de ${annee} et l’année ${annee + 1}.`);
  }
  if (kc("crd") >= 0) {
    res.crdDebut = avant.length ? crdApres(avant.at(-1)) : crdAvantLigne(N[0], 0);
    res.crdFin = crdApres(N.at(-1));
    if (mode2 === "ajouter") dire3("info", `Ce prêt : ${eurosTxt(res.crdDebut)} restant dû au 1er janvier. Le contrôle avec l’étape 2 porte sur l’ensemble de vos prêts : voyez l’étape 6.`);
    else if (crdAttendu2 !== null && crdAttendu2 !== void 0) {
      if (egal(res.crdDebut, crdAttendu2, 1)) dire3("ok", `Capital restant dû au 1er janvier : ${eurosTxt(res.crdDebut)}, comme à l’étape 2.`);
      else if (liasse2 && egal(crdAttendu2, crdRepris, 0.01) && crdAttendu2 > res.crdDebut && crdAttendu2 - res.crdDebut <= PLAFOND_CAUTION) dire3("avertissement", `Votre liasse de l’an dernier indique ${eurosTxt(c2(crdAttendu2 - res.crdDebut))} de plus que ce tableau au 1er janvier. C’est souvent la caution de votre locataire, comptée dans la case 156 : dans ce cas, vous n’avez rien à faire. Sinon, relisez la case 156 (étape 2).`);
      else dire3("avertissement", `Capital restant dû au 1er janvier selon ce tableau : ${eurosTxt(res.crdDebut)}. L’appli attend ${eurosTxt(crdAttendu2)} (étape 2, plus l’emprunt débloqué cette année). Prêt débloqué en ${annee} : indiquez-le dans « Emprunt débloqué » ; sinon vérifiez l’étape 2.`);
    }
    dire3("ok", `Capital restant dû au 31/12/${annee} selon la banque : ${eurosTxt(res.crdFin)}.`);
  } else dire3("info", "Pas de colonne « capital restant dû » : le capital au 31/12 ne sera pas rempli.");
  const c1 = couverture(annee + 1);
  const N1douteuses = N1.filter((l) => illisibles.includes(l)).length + decalees.filter((l) => l.date && l.date.a === annee + 1).length;
  if (N1douteuses) dire3("avertissement", `Montant illisible dans les échéances de ${annee + 1} : le capital à rembourser l’an prochain (case 195) n’est pas rempli.`);
  else if (finDuPret && derniereIdx < (annee + 1) * 12) {
    res.rembN1 = 0;
    dire3("ok", `Rien à rembourser en ${annee + 1} : le prêt se termine en ${annee}.`);
  } else if (c1.trous.length) dire3("avertissement", `Échéance${c1.trous.length > 1 ? "s" : ""} manquante${c1.trous.length > 1 ? "s" : ""} en ${c1.trous.map(nomIdx).join(", ")} : le capital à rembourser l’an prochain (case 195) n’est pas rempli. Vérifiez le texte collé.`);
  else if (c1.apresFin.length && !finDuPret) dire3("avertissement", `Ce tableau ne couvre pas toute l’année ${annee + 1} : le capital à rembourser l’an prochain (case 195) n’est pas rempli. Copiez aussi les échéances jusqu’en décembre ${annee + 1}, ou saisissez-le à la main.`);
  else {
    res.rembN1 = c2(N1.reduce((s3, l) => s3 + v(l, "capital"), 0));
    dire3("ok", `Capital à rembourser en ${annee + 1} : ${eurosTxt(res.rembN1)} (${pluriel(N1.length, "échéance")}${finDuPret ? ", fin du prêt" : ""}).`);
  }
  if (crdAttendu2 > 0 && mode2 === "remplacer") {
    const capN = c2(mois2.reduce((s22, m) => s22 + m.capital, 0));
    if (capN > crdAttendu2 + 1) dire3("erreur", `Capital remboursé en ${annee} (${eurosTxt(capN)}) supérieur au capital restant dû au 1er janvier (${eurosTxt(crdAttendu2)}) : lecture fausse ou étape 2 à vérifier.`);
    else if (res.rembN1 !== null && res.rembN1 > c2(crdAttendu2 - capN) + 1) dire3("erreur", `Capital à rembourser en ${annee + 1} (${eurosTxt(res.rembN1)}) supérieur à ce qui reste dû fin ${annee} (${eurosTxt(c2(crdAttendu2 - capN))}) : lecture fausse ou étape 2 à vérifier.`);
  }
  if (res.crdFin !== null && res.rembN1 !== null && res.rembN1 > res.crdFin + 1) dire3("erreur", `Capital à rembourser en ${annee + 1} (${eurosTxt(res.rembN1)}) supérieur au capital restant dû au 31/12 (${eurosTxt(res.crdFin)}) : lecture fausse.`);
  if (mode2 === "ajouter" && res.rembN1 === null) dire3("avertissement", `La case 195 (capital à rembourser en ${annee + 1}) gardera seulement le montant déjà saisi : ajoutez-y à la main la part de ce prêt, sinon elle sera trop basse.`);
  if (mode2 === "ajouter" && res.crdFin === null) dire3("avertissement", "Le capital restant dû au 31/12 gardera seulement le montant déjà saisi : ajoutez-y à la main celui de ce prêt.");
  if (kc("autre") >= 0) {
    const frais = c2(N.reduce((s3, l) => s3 + autres(l), 0));
    if (frais > 0) dire3("avertissement", `Frais compris dans les échéances de ${annee} : ${eurosTxt(frais)}. Ils ne sont pas repris ici : s’ils sont déductibles, saisissez-les à l’étape 5 (catégorie « Frais du prêt »).`);
  }
  const ign = table.ignorees.filter((x) => x.raison !== "en-tête" && x.texte);
  if (ign.length) dire3("info", `${pluriel(ign.length, "ligne")} sans montants ignorée${ign.length > 1 ? "s" : ""} (titres, textes) : ${lignes2(ign.map((x) => x.n))}.`);
  const dateesSans = table.ignorees.filter((x) => x.raison === "ligne datée sans montants lisibles");
  if (dateesSans.length) {
    const nMin = Math.min(...L.map((l) => l.n)), nMax = Math.max(...L.map((l) => l.n));
    const dansN = dateesSans.filter((x) => {
      const d = trouverDate(x.texte);
      return x.n > nMin && x.n < nMax && d && (d.date.a === annee || d.date.a === annee + 1);
    });
    if (dansN.length) dire3("erreur", `${lignes2(dansN.map((x) => x.n))} : une date de ${annee} ou ${annee + 1} sans montants lisibles. Ligne coupée ?`);
  }
  if (apres.length) dire3("info", `${pluriel(apres.length, "échéance")} après ${annee + 1} non utilisée${apres.length > 1 ? "s" : ""}.`);
  if (avant.length) dire3("info", `${pluriel(avant.length, "échéance")} avant ${annee} non utilisée${avant.length > 1 ? "s" : ""} (sauf pour le contrôle du 1er janvier).`);
  return fin();
}
function propositions(analyse, dossier, mode2 = "remplacer") {
  if (!analyse || !analyse.ok || !analyse.mois) return [];
  const out = [];
  const E = dossier.emprunt;
  const plus = (a, b) => c2((Number(a) || 0) + b);
  analyse.mois.forEach((m, i) => {
    for (const k2 of ["capital", "interets", "assurance"]) {
      const avant = E.mois[i][k2];
      const apres = mode2 === "ajouter" ? plus(avant, m[k2]) : m[k2];
      if (avant !== apres) out.push({ chemin: `emprunt.mois.${i}.${k2}`, avant, apres });
    }
  });
  const champ3 = (chemin, avant, lu) => {
    let apres;
    if (lu === null) apres = mode2 === "ajouter" ? avant : null;
    else apres = mode2 === "ajouter" ? plus(avant, lu) : lu;
    if (avant !== apres) out.push({ chemin, avant, apres });
  };
  champ3("emprunt.crdBanque", E.crdBanque, analyse.crdFin);
  champ3("foyer.rembN1", dossier.foyer.rembN1, analyse.rembN1);
  return out;
}
var dejaSaisi = (dossier) => dossier.emprunt.mois.some((m) => ["capital", "interets", "assurance"].some((k2) => Number(m[k2])));

// site/js/pdf-tableau.js
var PDF_MAX_OCTETS = 15 * 1024 * 1024;
var PDF_MAX_PAGES = 80;
var DELAI = 45e3;
var NOMBRE = /^[-–−(]?\s*\d[\d\s\u00a0\u202f.]*(?:,\d{1,2}|\.\d{1,2})?\s*\)?\s*(?:€|EUR)?$/i;
var TIRET = /^[-–—]$/;
var CENTIMES = /[.,]\d{2}\s*(?:€|EUR)?$/i;
var TOTAL = /total|cumul|report/i;
var propre = (s3) => String(s3).replace(/[\t\r\n]+/g, " ").replace(/\s+/g, " ").trim();
var COURT = 80;
var estDate = (s3) => {
  if (s3.length > COURT) return false;
  const d = trouverDate(s3);
  return !!d && !/[\p{L}\d]/u.test(d.reste);
};
var estNombre = (s3) => s3.length <= COURT && NOMBRE.test(s3) && !estDate(s3);
function rangeesDe(morceaux2) {
  const mots2 = [];
  for (const m of morceaux2) {
    const n = m.s.length || 1;
    for (const x of m.s.matchAll(/\S+/g)) mots2.push({ s: x[0], x: m.x + m.l * x.index / n, f: m.x + m.l * (x.index + x[0].length) / n, y: m.y, h: m.h || 8 });
  }
  mots2.sort((a, b) => a.y - b.y || a.x - b.x);
  const R = [];
  for (const m of mots2) {
    const r = R.at(-1);
    if (r && Math.abs(m.y - r.y) <= Math.min(m.h, r.h) * 0.5) r.mots.push(m);
    else R.push({ y: m.y, h: m.h, mots: [m] });
  }
  for (const r of R) {
    r.mots.sort((a, b) => a.x - b.x);
    r.cellules = [];
    for (const m of r.mots) {
      const c = r.cellules.at(-1), ecart = c ? m.x - c.f : 0;
      const coupe = !c || ecart > m.h * 0.75 || estDate(m.s) || TIRET.test(m.s) || TIRET.test(c.s) || (CENTIMES.test(c.s.slice(-20)) || estDate(c.s)) && /^[-–(]?\d/.test(m.s);
      if (coupe) r.cellules.push({ s: m.s, x: m.x, f: m.f });
      else {
        c.s += (ecart > m.h * 0.08 ? " " : "") + m.s;
        c.f = m.f;
      }
    }
    for (const c of r.cellules) {
      c.s = propre(c.s);
      c.date = estDate(c.s);
      c.nombre = !c.date && estNombre(c.s);
    }
  }
  return R;
}
function parColonnes(pages) {
  const toutes = pages.flat(), nb2 = (r) => r.cellules.filter((c) => c.nombre).length;
  const datees = toutes.filter((r) => r.cellules.some((c) => c.date) && nb2(r) >= 2);
  const reference2 = datees.length >= 2 ? datees : toutes.filter((r) => /^\d{1,3}$/.test(r.cellules[0]?.s) && nb2(r) >= 3);
  if (reference2.length < 2) return null;
  const cols = [];
  for (const c of reference2.flatMap((r) => r.cellules.filter((x) => x.date || x.nombre || TIRET.test(x.s))).sort((a, b) => a.x - b.x)) {
    const k2 = cols.at(-1);
    if (k2 && c.x < k2.f) k2.f = Math.max(k2.f, c.f);
    else cols.push({ x: c.x, f: c.f });
  }
  if (cols.length < 3) return null;
  const milieu = (i) => (cols[i].f + cols[i + 1].x) / 2;
  const colonne = (a, b) => {
    const m = (a + b) / 2;
    let i = 0;
    while (i < cols.length - 1 && m > milieu(i)) i++;
    return i;
  };
  const out = [];
  let conflit = false, entete3 = false;
  for (const R of pages) R.forEach((r, i) => {
    const utiles = r.cellules.filter((c) => c.date || c.nombre || TIRET.test(c.s)), total3 = TOTAL.test(r.cellules.map((c) => c.s).join(" "));
    const garde = reference2.includes(r) || total3 && nb2(r) >= 1 || r.cellules.some((c) => c.date) && r.cellules.every((c) => c.date || c.nombre);
    if (!garde) return;
    if (!entete3) {
      entete3 = true;
      const titres = cols.map(() => "");
      let j = i - 1;
      while (j >= 0 && i - j <= 5 && !R[j].mots.some((m) => CENTIMES.test(m.s)) && R[j + 1].y - R[j].y < r.h * 4) j--;
      for (const t of R.slice(j + 1, i)) for (const m of t.mots) {
        const k2 = colonne(m.x, m.f);
        titres[k2] = `${titres[k2]} ${m.s}`.trim();
      }
      if (titres.some(Boolean)) out.push(titres.join("	"));
    }
    const cases3 = cols.map(() => "");
    for (const c of utiles) {
      const k2 = colonne(c.x, c.f);
      if (cases3[k2]) conflit = true;
      cases3[k2] = c.s;
    }
    if (total3) {
      const k2 = cases3.findIndex((x) => !x);
      const mot2 = propre(r.cellules.filter((c) => !c.nombre && !c.date).map((c) => c.s).join(" "));
      if (k2 >= 0) cases3[k2] = mot2;
      else conflit = true;
    }
    out.push(cases3.join("	"));
  });
  return conflit ? null : out.join("\n");
}
function ligneALigne(pages) {
  const L = pages.flat().map((r) => r.cellules.map((c) => c.s).join(" "));
  const echeance = (t) => !!t && !!trouverDate(t) && (t.match(/\d[.,]\d{2}(?!\d)/g) || []).length >= 2;
  let i = L.findIndex((t, k2) => echeance(t) && echeance(L[k2 + 1]));
  if (i < 0) return L.join("\n");
  for (let k2 = 0; k2 < 4 && i > 0 && !/\d[.,]\d{2}(?!\d)/.test(L[i - 1]); k2++) i--;
  return L.slice(i).join("\n");
}
function lecturesPossibles(pages) {
  const P = pages.map(rangeesDe);
  return [parColonnes(P), ligneALigne(P)].filter(Boolean);
}
var lecteur = null;
async function chargerLecteur() {
  if (!lecteur) {
    const base2 = new URL("../lib/pdfjs/", import.meta.url).href;
    lecteur = await import("../lib/pdfjs/pdf.min.js").catch(() => {
      throw new Error("Le lecteur de PDF n'a pas pu se charger. Connectez-vous à Internet le temps de recharger la page, ou copiez-collez le tableau.");
    });
    lecteur.GlobalWorkerOptions.workerSrc = `${base2}pdf.worker.min.js`;
  }
  return lecteur;
}
var CONSEILS = {
  pages: "gardez seulement le tableau d'amortissement.",
  scan: "Demandez à votre banque le tableau en PDF, en Excel ou en CSV, ou saisissez les 12 mois à la main.",
  autrement: "copiez-collez le tableau"
};
async function lirePdf(octets2) {
  return lecturesPossibles(await lirePages(octets2));
}
async function lirePages(octets2, conseils = CONSEILS) {
  if (octets2.length > PDF_MAX_OCTETS) throw new Error("Ce PDF est trop lourd (plus de 15 Mo).");
  const L = await chargerLecteur();
  const tache = L.getDocument({ data: octets2, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
  let minuterie2 = 0;
  const lecture = (async () => {
    const doc = await tache.promise;
    if (doc.numPages > PDF_MAX_PAGES) throw new Error(`Ce PDF a ${doc.numPages} pages (${PDF_MAX_PAGES} au plus) : ${conseils.pages}`);
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page3 = await doc.getPage(n), vue4 = page3.getViewport({ scale: 1 }), { items } = await page3.getTextContent();
      pages.push(items.filter((i) => i.str && i.str.trim()).map((i) => {
        const t = L.Util.transform(vue4.transform, i.transform);
        return { s: i.str, x: t[4], y: t[5], l: i.width, h: Math.hypot(t[2], t[3]), droit: Math.abs(t[1]) < Math.abs(t[0]) * 0.1 && t[0] > 0 };
      }).filter((i) => i.droit));
    }
    if (!pages.some((p3) => p3.length)) throw new Error("Ce PDF ne contient pas de texte : c'est sans doute un scan ou une photo. " + conseils.scan);
    return pages;
  })();
  try {
    return await Promise.race([lecture, new Promise((_, non) => {
      minuterie2 = setTimeout(() => non(new Error(`Ce PDF est trop long à lire : ${conseils.autrement}.`)), DELAI);
    })]);
  } catch (e) {
    if (e?.name === "PasswordException") throw new Error(`Ce PDF est protégé par un mot de passe : ouvrez-le, puis ${conseils.autrement}.`, { cause: e });
    if (e?.name === "InvalidPDFException") throw new Error("Ce PDF est abîmé ou incomplet. Téléchargez-le de nouveau depuis votre banque.", { cause: e });
    throw e;
  } finally {
    clearTimeout(minuterie2);
    lecture.catch(() => {
    });
    tache.destroy().catch(() => {
    });
  }
}

// site/js/apercu.js
var PAGES_MAX = 20;
var COTE_MAX = 4096;
var $2 = (id) => document.getElementById(id);
function toile(l, h, libelle) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(l));
  c.height = Math.max(1, Math.round(h));
  c.setAttribute("role", "img");
  c.setAttribute("aria-label", libelle);
  return c;
}
function visionneuse(zone2, dire3, autrement = "Vous pouvez l'ouvrir dans un onglet.") {
  let numero3 = 0, tache = null;
  const vider = () => {
    numero3++;
    tache?.destroy().catch(() => {
    });
    tache = null;
    zone2.replaceChildren();
  };
  const echellePour = (l, h) => Math.min(Math.max(280, zone2.clientWidth - 32) * Math.min(2, window.devicePixelRatio || 1) / l, COTE_MAX / l, COTE_MAX / h);
  async function image(blob, nom, actuel) {
    const im = await createImageBitmap(blob);
    if (!actuel()) return im.close();
    const e = Math.min(1, echellePour(im.width, im.height)), c = toile(im.width * e, im.height * e, nom);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    im.close();
    zone2.append(c);
    dire3("");
  }
  async function pdf(blob, actuel) {
    if (blob.size > PDF_MAX_OCTETS) throw new Error("Ce PDF est trop lourd pour l'aperçu.");
    const L = await chargerLecteur(), data = new Uint8Array(await blob.arrayBuffer());
    if (!actuel()) return;
    const moi = tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, wasmUrl: new URL("../lib/pdfjs/", import.meta.url).href, isImageDecoderSupported: false, enableXfa: false, verbosity: 0 });
    const doc = await moi.promise;
    const n = Math.min(doc.numPages, PAGES_MAX);
    for (let i = 1; i <= n; i++) {
      const page3 = await doc.getPage(i), un = page3.getViewport({ scale: 1 }), vue4 = page3.getViewport({ scale: echellePour(un.width, un.height) });
      if (!actuel()) return;
      const c = toile(vue4.width, vue4.height, `Page ${i} sur ${doc.numPages}`);
      await page3.render({ canvas: c, viewport: vue4 }).promise;
      if (!actuel()) return;
      zone2.append(c);
      dire3(n > 1 ? `${i} page${i > 1 ? "s" : ""} sur ${doc.numPages}` : "");
    }
    if (n > 1) dire3(`${n} pages`);
    if (doc.numPages > n) dire3(`Les ${n} premières pages sur ${doc.numPages}. Pour tout voir, ouvrez-le dans un onglet.`);
  }
  return {
    vider,
    /** blob : son type a déjà été reconnu à son contenu (typeOuvrableSur). Ne lève jamais d'erreur. */
    async montrer(nom, blob) {
      vider();
      const moi = numero3, actuel = () => moi === numero3;
      dire3("Ouverture…");
      zone2.scrollTop = 0;
      try {
        if (blob.type === "application/pdf") await pdf(blob, actuel);
        else await image(blob, nom, actuel);
      } catch (e) {
        if (actuel()) dire3(`${e?.name === "PasswordException" ? "Ce PDF est protégé par un mot de passe." : "L'aperçu n'a pas pu s'afficher."} ${autrement}`);
      }
    }
  };
}
var onglet = null;
var retirer = null;
var vue = null;
function preparer() {
  if (vue) return;
  const dlg5 = $2("dlg-apercu");
  vue = visionneuse($2("ap-pages"), (t) => {
    $2("ap-info").textContent = t;
  });
  dlg5.addEventListener("close", () => {
    vue.vider();
    onglet = retirer = null;
  });
  $2("ap-onglet").addEventListener("click", () => {
    const f = onglet;
    dlg5.close();
    f?.();
  });
  $2("ap-retirer").addEventListener("click", () => {
    const f = retirer;
    dlg5.close();
    f?.();
  });
}
async function montrerApercu(nom, blob, dansOnglet, enlever = null) {
  preparer();
  onglet = dansOnglet;
  retirer = enlever;
  $2("ap-retirer").hidden = !enlever;
  $2("t-apercu").textContent = nom;
  if (!$2("dlg-apercu").open) $2("dlg-apercu").showModal();
  $2("ap-pages").focus();
  await vue.montrer(nom, blob);
}

// site/js/a-traiter.js
var NOM_MODE_EMPLOI = "Mode d’emploi.txt";
var MAX_FICHIERS = 200;
var MAX_CANDIDATS = 8;
var SEUIL_SUR = 60;
var SEUIL_PROPOSE = 15;
var ECART_SUR = 20;
var LONGUEUR_NOM = 200;
var LONGUEUR_TEXTE = 3e4;
var FIN_TEXTE = 1e4;
var MAX_MOTS_TEXTE = 4e3;
var MAX_DATES = 60;
var MAX_MONTANTS = 400;
var MAX_CENTIMES = 1e9;
var LIGATURES = { ﬁ: "fi", ﬂ: "fl", ﬀ: "ff", ﬃ: "ffi", ﬄ: "ffl", ﬅ: "st", ﬆ: "st", Ɵ: "ti", Ʃ: "tt", ƫ: "tti" };
var LIGATURE = /[ﬁﬂﬀﬃﬄﬅﬆƟƩƫ]/g;
function sansAccents3(s3) {
  return String(s3 ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").replace(LIGATURE, (x) => LIGATURES[x]).toLowerCase();
}
var MARQUE_IMAGE = "⁣";
var normaliser2 = (s3) => sansAccents3(String(s3 ?? "").replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, "")).replace(/\r\n?/g, "\n").replace(/[\u0080\u00a4]/g, "€").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, " ").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[\u2018\u2019\u02bc\u00b4`]/g, "'");
var VIDES = new Set("facture factures fact fac fa invoice invoices recu recus scan scans scanne numerisation img image images photo photos pdf jpg jpeg png heic heif webp gif tif tiff doc docs document documents copie copy avis releve de du des la le les et ou pour par sur en au aux un une mon ma mes ton ta tes son sa ses nos vos notre votre non no num numero ref reference www com fr net org whatsapp screenshot capture ecran dsc dcim pxl mvimg justificatif justificatifs justif piece pieces cmd commande devis avoir final version v1 v2 v3 nouveau nouvelle new bis ter the and of client clients date montant total ttc ht tva eur euro euros page pages camscanner scanned signal adobe janvier fevrier fev mars avril avr mai juin juillet juil aout septembre sept octobre oct novembre nov decembre dec".split(" "));
var BANALS = new Set("achat achats divers paiement prelevement virement reglement sepa prlv vir carte cheque service services appartement studio logement location meuble mois annuel annuelle trimestre mensuel mensuelle annee societe entreprise sarl sas sasu ville madame monsieur mme mlle bien maison immeuble adresse rue avenue paris france compte banque prix frai charge assurance garantie contrat numero telephone internet site mail email produit travail travaux entretien titre conseil tarif duree periode solde compris comprise hors autre proprietaire locataire professionnel taxe impot petit petite equipement plus moin unite dossier remboursement courante courant".split(" "));
var singulier = (m) => m.length > 3 && /[sx]$/.test(m) ? m.slice(0, -1) : m;
function mots(texte3, max = 50) {
  const out = [];
  const vus = /* @__PURE__ */ new Set();
  for (const brut of sansAccents3(texte3).split(/[^a-z0-9]+/)) {
    if (brut.length < 3 || /^\d+$/.test(brut) || VIDES.has(brut)) continue;
    if (/\d/.test(brut) && /[a-z]/.test(brut) && brut.length > 12) continue;
    const m = singulier(brut);
    if (vus.has(m)) continue;
    vus.add(m);
    out.push(m);
    if (out.length >= max) break;
  }
  return out;
}
var SUFFIXE = /(?:iers?|ieres?|eries?|iens?|iennes?|ites?|agistes?|ages?|ances?|eurs?|euses?|ements?|ations?|ures?|res?|ables?|abilites?)$/;
var SANS_FAMILLE = /* @__PURE__ */ new Set(["compteur", "interieur", "exterieur", "facture", "nature"]);
function racine(m) {
  if (m.length < 6 || SANS_FAMILLE.has(m)) return m;
  const r = m.replace(SUFFIXE, "");
  return r.length >= 4 ? r : m;
}
var FOURNISSEURS = [
  ["energie", "edf engie totalenergies ekwateur eni vattenfall ilek octopus mint veolia suez saur lyonnaise grdf enedis"],
  ["internet", "orange sosh free freebox sfr red bouygues bbox numericable"],
  ["copro", "foncia nexity citya syndic sergic"],
  ["honoraires", "foncia nexity citya orpi century laforet"],
  ["pno", "maif macif matmut maaf axa allianz groupama generali gmf pacifica luko"],
  ["petit_equipement", "ikea amazon darty boulanger leroy merlin castorama bricorama conforama fnac cdiscount gifi action"],
  ["entretien", "leroy merlin castorama bricorama brico bricomarche weldom mr bricolage"],
  ["taxe_fonciere", "dgfip impots"],
  ["cfe", "dgfip impots"]
];
var CATEGORIES_DE = /* @__PURE__ */ new Map();
for (const [cat, noms2] of FOURNISSEURS) for (const n of noms2.split(" ").map(singulier)) CATEGORIES_DE.set(n, [...CATEGORIES_DE.get(n) || [], cat]);
var ENERGIE = /* @__PURE__ */ new Set(["edf", "engie", "totalenergie", "ekwateur", "vattenfall", "veolia", "suez", "saur"]);
var NOMS_COURANTS = /* @__PURE__ */ new Set(["orange", "red", "free", "action", "mint", "eni", "century", "impot", "merlin", "leroy", "mr", "syndic", "boulanger"]);
var MOIS3 = [["janvier", "janv", "jan"], ["fevrier", "fevr", "fev"], ["mars", "mar"], ["avril", "avr"], ["mai"], ["juin"], ["juillet", "juil"], ["aout"], ["septembre", "sept", "sep"], ["octobre", "oct"], ["novembre", "nov"], ["decembre", "dec"]];
var MOIS_DE = new Map(MOIS3.flatMap((noms2, i) => noms2.map((n) => [n, i + 1])));
var NOMS_MOIS2 = MOIS3.flat().sort((a, b) => b.length - a.length).join("|");
var p2 = (n) => String(n).padStart(2, "0");
function isoValide(a, m, j) {
  if (!(a >= 2e3 && a <= 2100 && m >= 1 && m <= 12 && j >= 1 && j <= 31)) return null;
  const d = new Date(Date.UTC(a, m - 1, j));
  return d.getUTCMonth() === m - 1 && d.getUTCDate() === j ? `${a}-${p2(m)}-${p2(j)}` : null;
}
var CACHE = "";
var cacher = (x) => CACHE.repeat(x.length);
var RE_HORODATE = /(?<!\d)(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[-_ t]?(?:[01]\d|2[0-3])[0-5]\d[0-5]\d(?:\d{3})?(?!\d)/g;
var RE_AMJ = /(?<!\d|\d[.,])(20\d{2})([-_./ ])(0?[1-9]|1[0-2])\2(0[1-9]|[12]\d|3[01]|[1-9])(?!\d|[.,]\d)/g;
var RE_AMJ_COLLE = /(?<!\d|\d[.,])(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/g;
var RE_JMA = /(?<!\d|\d[.,])(0?[1-9]|[12]\d|3[01])([-_./ ])(0?[1-9]|1[0-2])\2(20\d{2}(?!\d)|\d{2}(?!\d|[.,]\d|\2\d))/g;
var MOIS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
var RE_MOIS_J_A = new RegExp(`(?<![a-z])(${MOIS_EN.join("|")}) (0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)? ?,? ?(20\\d{2})(?!\\d)`, "g");
var RE_J_MOIS_A_EN = new RegExp(`(?<!\\d|\\d[.,])(0?[1-9]|[12]\\d|3[01]) (${MOIS_EN.join("|")}) (20\\d{2})(?!\\d)`, "g");
var RE_MJA = /(?<!\d|\d[.,])(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/(20\d{2})(?!\d)/g;
var RE_JMA_COLLE = /(?<![a-z\d]|\d[.,])(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])(20\d{2})(?![a-z\d])/g;
var RE_J_MOIS_A = new RegExp(`(?<![a-z0-9]|\\d[.,])(0?[1-9]|[12]\\d|3[01])(?:er)?[ _.-]{0,2}(${NOMS_MOIS2})\\.?(?:[ _.-]{0,2}(20\\d{2}|\\d{2}(?!\\d|[.,]\\d| ?(?:€|e|eur|euros?)(?![a-z]))))?(?![a-z0-9])`, "g");
var RE_MOIS_A = new RegExp(`(?<![a-z0-9])(${NOMS_MOIS2})\\.?(?:[ _.-]{0,2}(20\\d{2}|\\d{2}(?!\\d|[.,]\\d| ?(?:€|e|eur|euros?)(?![a-z]))))?(?![a-z0-9])`, "g");
var RE_AM = /(?<!\d|\d[.,/-])(20\d{2})([-_./ ])(0[1-9]|1[0-2])(?!\d|[.,]\d|\2\d{1,2}(?!\d))/g;
var RE_MA = /(?<!\d|\d[.,/-])(0[1-9]|1[0-2])([-_./ ])(20\d{2})(?!\d|[.,]\d)/g;
var RE_AN = /(?<![a-z0-9]|\d[.,])(20\d{2})(?![a-z0-9]|[.,]\d)/g;
var NUMERO = /(?:^|[^a-z])(?:factures?|facts?|fac|fa|f|inv|invoice|n°|no|num|numero|ref|reference|commande|cmd|client|contrat|dossier|devis|bc|bl)[ _.:°#-]{0,3}$/;
var NUMERO_STRICT = /(?:^|[^a-z])(?:n°|no|num|numero|ref|reference|client|contrat|dossier|bc|bl|compteur|pdl|lot|appt?|apt|porte|etage)[ _.:°#-]{0,3}$/;
var APPAREIL = /^(?:(?:img|dsc|dscn|dscf|pxl|mvimg|vid|p\d{4}|whatsapp|signal|screen ?shot|capture|camscanner|adobe ?scan|numerisation|scanned|scanne|document ?scan(?:ne)?)(?![a-z])|(?:scan|photo|image|doc|document)[-_ ]?\d)/;
function trouverDates(t, annee, nomDeFichier) {
  const trouvees = [], appareil = nomDeFichier && APPAREIL.test(t);
  const loin = (a) => annee && Math.abs(a - annee) > 1;
  const noter1 = (o, pos, long, douteux) => {
    if (trouvees.length < MAX_MONTANTS) trouvees.push({ ...o, debut: pos, fin: pos + long, douteux: !!(douteux || appareil) });
  };
  const avant = (s4, pos, re) => re.test(s4.slice(Math.max(0, pos - 14), pos));
  let s3 = t;
  const passe = (re, fn) => {
    s3 = s3.replace(re, (...a) => {
      const x = a[0], pos = a.find((v, k2) => k2 > 0 && typeof v === "number");
      return fn(x, a.slice(1), pos, a.at(-1)) ?? x;
    });
  };
  const moisDabord = !nomDeFichier && /(?<!\d)(?:0?[1-9]|1[0-2])\/(?:1[3-9]|2\d|3[01])\/20\d{2}(?!\d)/.test(t) && !/(?<!\d)(?:1[3-9]|2\d|3[01])\/(?:0?[1-9]|1[0-2])\/20\d{2}(?!\d)/.test(t);
  const anglais = !nomDeFichier && !moisDabord && /(?<![a-z])(?:invoice|receipt)(?![a-z])/.test(t) && !/(?<![a-z])(?:facture|montant|paye[er]?|echeance)(?![a-z])/.test(t);
  const jour = (x, pos, a, m, j, douteux) => {
    const d = isoValide(a, m, j);
    if (!d) return null;
    noter1({ iso: d }, pos, x.length, douteux);
    return cacher(x);
  };
  const annee2 = (a) => !a ? null : a.length === 4 ? Number(a) : !annee || Math.abs(2e3 + Number(a) - annee) <= 2 ? 2e3 + Number(a) : null;
  const moisAnnee = (x, pos, a, creer2) => {
    const an2 = annee2(a);
    if (!an2 && !(nomDeFichier && annee)) return null;
    const garde = an2 || !a ? x.length : x.length - a.length;
    const o = creer2(an2 || annee);
    if (!o) return null;
    noter1(o, pos, garde, !an2);
    return cacher(x.slice(0, garde)) + x.slice(garde);
  };
  if (nomDeFichier) passe(RE_HORODATE, (x, [a, m, j], pos) => jour(x, pos, Number(a), Number(m), Number(j), true));
  passe(RE_AMJ, (x, [a, sep, m, j], pos) => sep === " " && !nomDeFichier ? null : jour(x, pos, Number(a), Number(m), Number(j)));
  if (nomDeFichier) {
    passe(RE_AMJ_COLLE, (x, [a, m, j], pos, tout) => jour(x, pos, Number(a), Number(m), Number(j), avant(tout, pos, NUMERO) || /[a-z]$/.test(tout.slice(0, pos))));
    passe(RE_JMA_COLLE, (x, [j, m, a], pos, tout) => jour(x, pos, Number(a), Number(m), Number(j), avant(tout, pos, NUMERO)));
  }
  if (moisDabord) passe(RE_MJA, (x, [m, j, a], pos) => jour(x, pos, Number(a), Number(m), Number(j)));
  passe(RE_JMA, (x, [j, sep, m, a], pos) => {
    if (anglais && sep === "/" && Number(j) <= 12 && Number(j) !== Number(m)) return jour(x, pos, a.length === 4 ? Number(a) : 2e3 + Number(a), Number(m), Number(j), true);
    if (a.length === 4) return sep === " " && !nomDeFichier ? null : jour(x, pos, Number(a), Number(m), Number(j));
    if (!nomDeFichier) return sep === " " ? null : jour(x, pos, 2e3 + Number(a), Number(m), Number(j));
    const jma = 2e3 + Number(a), amj = 2e3 + Number(j), inverse = j.length === 2 && isoValide(amj, Number(m), Number(a));
    if (inverse && annee && !loin(amj)) {
      if (loin(jma)) return jour(x, pos, amj, Number(m), Number(a), sep === " ");
      if (amj !== jma || j !== a) {
        noter1({ iso: inverse }, pos, x.length, true);
        return jour(x, pos, jma, Number(m), Number(j), true) ?? cacher(x);
      }
    }
    return jour(x, pos, jma, Number(m), Number(j), sep === " " || loin(jma));
  });
  if (!nomDeFichier) {
    passe(RE_MOIS_J_A, (x, [nom, j, a], pos) => jour(x, pos, Number(a), MOIS_EN.indexOf(nom) + 1, Number(j)));
    passe(RE_J_MOIS_A_EN, (x, [j, nom, a], pos) => jour(x, pos, Number(a), MOIS_EN.indexOf(nom) + 1, Number(j)));
  }
  passe(RE_J_MOIS_A, (x, [j, nom, a], pos) => moisAnnee(x, pos, a, (an2) => {
    const d = isoValide(an2, MOIS_DE.get(nom), Number(j));
    return d && { iso: d };
  }));
  passe(RE_MOIS_A, (x, [nom, a], pos) => {
    if (!annee2(a) && nom.length < 4 && nom !== "mai") return null;
    return moisAnnee(x, pos, a, (an2) => ({ mois: `${an2}-${p2(MOIS_DE.get(nom))}` }));
  });
  if (nomDeFichier) {
    passe(RE_AM, (x, [a, , m], pos, tout) => {
      noter1({ mois: `${a}-${m}` }, pos, x.length, avant(tout, pos, NUMERO));
      return cacher(x);
    });
    passe(RE_MA, (x, [m, , a], pos, tout) => {
      noter1({ mois: `${a}-${m}` }, pos, x.length, avant(tout, pos, NUMERO));
      return cacher(x);
    });
    passe(RE_AN, (x, [a], pos, tout) => {
      if (annee && Math.abs(Number(a) - annee) > 10) return null;
      noter1({ an: Number(a) }, pos, x.length, avant(tout, pos, NUMERO_STRICT));
      return cacher(x);
    });
  } else passe(RE_MA, (x, [m, sep, a], pos) => {
    if (sep !== "/") return null;
    noter1({ mois: `${a}-${m}` }, pos, x.length);
    return cacher(x);
  });
  return { trouvees: trouvees.sort((a, b) => a.debut - b.debut), masque: s3 };
}
var uniques = (L, max = MAX_DATES) => [...new Set(L)].slice(0, max);
function lireDates(t, annee = null, nomDeFichier = true) {
  const { trouvees, masque } = trouverDates(String(t), annee, nomDeFichier);
  const de = (k2) => uniques(trouvees.filter((x) => x[k2]).map((x) => x[k2]));
  const fermes = new Set(trouvees.filter((x) => !x.douteux).map((x) => x.iso || x.mois));
  return { jours: de("iso"), mois: de("mois"), annees: uniques(trouvees.filter((x) => x.an && !x.douteux).map((x) => x.an)), douteux: [...de("iso"), ...de("mois")].filter((x) => !fermes.has(x)), reste: masque.replace(/\u0001+/g, " ") };
}
var ENT = "(\\d{1,3}(?:([ .,'])\\d{3})(?:\\2\\d{3}){0,2}|\\d{1,9})";
var RE_CENT_COLLE = new RegExp(`(?<![a-z\\d]|\\d[.,])${ENT}(?:€|eur|e)(\\d{2})(?![\\da-z%€]|[.,]\\d| ?[%€])`, "g");
var RE_DECIMAL = new RegExp(`(?<!\\d|\\d[.,])${ENT}([.,])(\\d{2})(?!\\d|[.,]\\d)`, "g");
var RE_EUROS = new RegExp(`(?<!\\d|\\d[.,])${ENT}(?:[.,](\\d))? ?(?:€|euros?|eur)(?![a-z])`, "g");
var RE_EUROS_AVANT = new RegExp(`(?<=€ ?|(?<![a-z])eur ?)${ENT}(?:[.,](\\d))?(?!\\d|[.,]\\d)`, "g");
var RE_APRES_LIBELLE = new RegExp(`(?<=(?:ttc|a payer|a regler|ht|hors taxes?|tva) ?: {1,3})${ENT}(?:[.,](\\d))?(?= {0,3}(?:\\n|$))`, "g");
var RE_E = /(?<![a-z\d]|\d[.,])(\d{1,6})e(?![a-z\d]| ?(?:etage|arr|trim|sem|appel|ech|rappel))/g;
var RE_UN_CHIFFRE = /(?<![a-z\d]|\d[.,])(\d{2,6})[.,](\d)(?!\d|[.,]\d)/g;
var RE_ENTIER = /(?<![a-z\d]|\d[.,])([1-9]\d{0,3})(?![a-z\d]|[.,]\d)/g;
var DEVISE = /^ ?(?:€|euros?(?![a-z])|eur(?![a-z]))/;
var AUTRES = "chf|usd|gbp|cad|mad|dhs?|dirhams?|tnd|xof|xaf|f ?cfa|\\$|£|francs?|frf";
var DEVISE_ANNONCEE = new RegExp(`(?:devise|monnaie|currency) ?: ?(?:${AUTRES})(?![a-z])|\\((?:${AUTRES})(?: ttc)?\\)|(?<![a-z])(?:en|in) (?:${AUTRES}|us dollars?|dollars?|livres sterling)(?![a-z])`);
var AUTRE_DEVISE = new RegExp(`^ ?(?:${AUTRES}|f)(?![a-z])`);
var AUTRE_DEVISE_AVANT = new RegExp(`(?:^|[^a-z])(?:${AUTRES})[a-z]{0,2} ?$`);
var UNITE = /^ ?(?:%|(?:kwh|mwh|wh|kw|kva|va|m3|m³|m2|m²|km|cm|mm|kg|gr?|cl|ml|l|litres?|go|mo|mbps|gb|mb|h|hrs?|heures?|min|jours?|ans?|pts?|points?|degres?|x)(?![a-z'])|°)/;
var PAR_UNITE = /^ ?(?:ht |ttc )?(?:\/|par (?:mois|an|jour|kwh|m3|m2|trimestre|unite|piece|heure|personne|nuit))/;
var PAR_MESURE = /^ ?(?:ht |ttc )?(?:\/|par) ?(?:kwh|m3|m³|m2|m²|litres?|l|unite|piece|heure|h|personne)(?![a-z])/;
var RE_TELEPHONE = /(?<![\d+])(?:(?:\+|00)33 ?(?:\(0\) ?)?|0)[1-9](?:[ .-]?\d{2}){4}(?!\d)/g;
var RE_IBAN = /(?<![a-z\d])fr ?\d{2}(?: ?[a-z\d]{4}){5} ?[a-z\d]{3}(?![a-z\d])/g;
var RE_SIRET = /(?<!\d)\d{3} ?\d{3} ?\d{3} ?\d{5}(?![\d,.]\d|\d)/g;
var centimes = (ent, dec = "00") => Number(String(ent).replace(/[ .,']/g, "")) * 100 + Number(dec.length === 1 ? `${dec}0` : dec);
function trouverMontants(t, nomDeFichier) {
  const L = [];
  const garder2 = (o) => {
    if (L.length < MAX_MONTANTS * 2 && (o.taux || o.c > 0 && o.c <= MAX_CENTIMES)) L.push({ fort: true, ...o });
  };
  let s3 = t;
  const passe = (re, fn) => {
    s3 = s3.replace(re, (...a) => {
      const pos = a.find((v, k2) => k2 > 0 && typeof v === "number");
      return fn(a[0], a.slice(1), pos, a.at(-1)) ? cacher(a[0]) : a[0];
    });
  };
  for (const re of [RE_IBAN, RE_TELEPHONE, RE_SIRET]) passe(re, () => true);
  const ecrire = (ent, sep, dec, pos, long, tout, devise) => {
    const avant = tout.slice(Math.max(0, pos - 14), pos), fin = pos + long;
    const neg = /(?:^|[\s(:])-$/.test(avant) || /^(?: ?€)?-(?=\s|$)/.test(tout.slice(fin, fin + 4)) || !nomDeFichier && /(?:^|[\s:])- $/.test(avant);
    const o = { debut: pos, fin, neg, devise, parUnite: PAR_UNITE.test(tout.slice(fin, fin + 20)) };
    const numero3 = /[a-z]$/.test(avant) && !(nomDeFichier ? /(?:eur|euros?)$/ : /(?:eur|euros?|ttc|ht|tva|total|payer|regler|du|net|montant)$/).test(avant) || NUMERO_STRICT.test(avant);
    const c = centimes(ent, dec);
    if (sep === " ") {
      const i = ent.lastIndexOf(" "), seul = centimes(ent.slice(i + 1), dec), debutSeul = pos + i + 1;
      if (ent[0] === "0" || /\/$/.test(avant)) {
        garder2({ ...o, c: seul, debut: debutSeul });
        return;
      }
      const doute = numero3 || nomDeFichier && NUMERO.test(avant);
      garder2({ ...o, c, fort: !doute });
      garder2({ ...o, c: seul, debut: debutSeul, fort: false, alt: true });
      return;
    }
    if (/^0\d/.test(ent)) return;
    garder2({ ...o, c, fort: !numero3 });
  };
  passe(RE_CENT_COLLE, (x, [ent, sep, dec], pos, tout) => {
    ecrire(ent, sep, dec, pos, x.length, tout, true);
    return true;
  });
  passe(RE_DECIMAL, (x, [ent, sep, point2, dec], pos, tout) => {
    if (sep && sep === point2) return false;
    const suite2 = tout.slice(pos + x.length, pos + x.length + 16), long = x.length + (DEVISE.exec(suite2)?.[0].length || 0), devise = long > x.length || /(?:€|eur) ?$/.test(tout.slice(Math.max(0, pos - 4), pos));
    if (!devise && /^ ?%/.test(suite2)) {
      garder2({ taux: true, debut: pos, fin: pos + x.length + 1 });
      return true;
    }
    if (!devise && !nomDeFichier && (AUTRE_DEVISE.test(suite2) || AUTRE_DEVISE_AVANT.test(tout.slice(Math.max(0, pos - 9), pos)))) {
      garder2({ taux: true, etranger: true, debut: pos, fin: pos + x.length });
      return true;
    }
    if (!devise && UNITE.test(suite2)) return true;
    if (nomDeFichier && !devise && point2 === "." && !sep && Number(ent) >= 1 && Number(ent) <= 31 && Number(dec) >= 1 && Number(dec) <= 12) {
      garder2({ c: centimes(ent, dec), debut: pos, fin: pos + x.length, fort: false });
      return true;
    }
    ecrire(ent, sep, dec, pos, long, tout, devise);
    return true;
  });
  const entiers = (x, [ent, sep, dixieme], pos, tout) => {
    if (sep === "," || /^0/.test(ent)) return false;
    ecrire(ent, sep, dixieme || "00", pos, x.length, tout, true);
    return true;
  };
  if (!nomDeFichier) passe(RE_APRES_LIBELLE, (x, [ent, sep, d], pos, tout) => {
    if (/^0/.test(ent)) return false;
    ecrire(ent, sep, d || "00", pos, x.length, tout, false);
    return true;
  });
  passe(RE_EUROS, entiers);
  passe(RE_EUROS_AVANT, (x, a, pos, tout) => /\d ?(?:€|eur) ?$/.test(tout.slice(Math.max(0, pos - 6), pos)) || UNITE.test(tout.slice(pos + x.length, pos + x.length + 8)) ? false : entiers(x, a, pos, tout));
  passe(/(?<!\d|\d[.,])\d{1,3}(?:[.,]\d{1,3})? ?%/g, (x, a, pos) => {
    garder2({ taux: true, debut: pos, fin: pos + x.length });
    return true;
  });
  if (nomDeFichier) {
    passe(RE_E, (x, [ent], pos) => {
      if (Number(ent) < 21) return false;
      garder2({ c: centimes(ent), debut: pos, fin: pos + x.length });
      return true;
    });
    passe(RE_UN_CHIFFRE, (x, [ent, d], pos) => {
      garder2({ c: centimes(ent, d), debut: pos, fin: pos + x.length, fort: false });
      return true;
    });
    passe(RE_ENTIER, (x, [ent], pos, tout) => {
      const n = Number(ent);
      if (n >= 2e3 && n <= 2100 || NUMERO_STRICT.test(tout.slice(Math.max(0, pos - 14), pos)) || UNITE.test(tout.slice(pos + x.length, pos + x.length + 8))) return false;
      garder2({ c: n * 100, debut: pos, fin: pos + x.length, fort: false });
      return true;
    });
  }
  return L.sort((a, b) => a.debut - b.debut || b.fort - a.fort);
}
function lireMontants(t, nomDeFichier = true) {
  const L = trouverMontants(String(t), nomDeFichier).filter((m, i, T) => !m.taux && !(nomDeFichier && m.alt && T[i - 1]?.fort)), surs = uniques(L.filter((m) => m.fort).map((m) => m.c), MAX_MONTANTS);
  return { surs, faibles: uniques(L.filter((m) => !m.fort && !surs.includes(m.c)).map((m) => m.c), MAX_MONTANTS) };
}
var M1 = "(?: (?!ht|tva|hors)[a-z']{1,12}){0,2}";
var ETIQUETTES = [
  [0, "détail", "sous[- ]totaux?|(?:sous|s) ?[-/. ] ?total(?: (?:ht|ttc))?|subtotal|(?:prix|montant|tarif)s? unitaires?(?: (?:ht|ttc))?|p\\.?u\\.?(?: (?:ht|ttc))?(?![a-z])|quantites?|qte|designation|description|taux|base(?: (?:ht|hors taxes?|taxable|imposable))?(?![a-z])"],
  [0, "acompte", "(?:total (?:des )?)?(?:acomptes?|arrhes|avances?)(?: [a-z']{1,12}){0,2}|(?:total (?:des |de vos )?)?(?:mensualites?|(?:echeances?|prelevements?|reglements?|paiements?|versements?|montants?|sommes?)(?= deja ))(?: [a-z']{1,12}){0,3}|deja (?:regle|paye|verse|percu|facture|preleve|debite|encaisse|appele)e?s?"],
  [0, "remise", "(?:total (?:des )?)?(?:remises?|reductions?|rabais|avoirs?|escomptes?)(?: [a-z']{1,12}){0,2}|trop[- ]percu"],
  [0, "ancien solde", "(?:solde|montant|total|reste|rappel|report|facture)(?: [a-z']{1,12}){0,4} (?:precedent|anterieur)e?s?|(?:ancien|precedent) solde|solde (?:precedent|anterieur|initial|crediteur|debiteur|reporte|au)|report(?: [a-z]{1,12})?(?![a-z])|impayes?"],
  [0, "frais ou indemnité", "frais(?: [a-z']{1,12}){0,3}|indemnites?(?: [a-z']{1,12}){0,4}|penalites?(?: [a-z']{1,12}){0,2}|capital(?: [a-z]{1,12}){0,2}|franchise|plafond|depot de garantie|garanties?|eco[- ]?(?:participation|part|contribution)|d3e|livraison|port|rendu|especes"],
  [1, "montant en votre faveur", "(?:montant |solde |total )?(?:en votre faveur|a vous rembourser|rembourse(?:e?s?|r)?(?![a-z])|remboursement(?= ?(?:de|:)? ?$)|a votre credit)", true],
  [2, "total du loyer et des charges", "(?:total (?:du )?)?loyer (?:et|\\+|avec) (?:les )?(?:provisions? (?:pour |sur )?)?charges|(?:total (?:du )?)?loyer (?:charges comprises|cc|ttc)|total quittance"],
  [0, "loyer, charges ou abonnement", "(?:total |montant )?(?:du |des |de la )?(?:loyers?(?: (?:principal|nu|hors charges|hc|de base))?|provisions?(?: (?:pour |sur )?charges)?|charges?(?: [a-z]{1,12})?|consommations?|abonnements?|fonds (?:de )?travaux|fonds alur|cotisation alur)(?![a-z])"],
  [0, "montant hors taxes", "(?:total|montant|net|prix|somme)?(?: [a-z']{1,12}){0,2} ?(?:(?<![a-z])h\\.?t\\.?(?![a-z])|hors[- ](?:tax(?:es?)?|tva)(?![a-z]))"],
  [2, "total TTC", "(?:tva|taxes) (?:incluses?|comprises?)"],
  [0, "TVA", "(?:total |montant |dont )?(?:de la |de )?(?:tva|t\\.v\\.a\\.?|vat|(?:sales )?tax)(?![a-z])|(?:paye|acquitte)e?s? (?:sur|d'apres) les (?:encaissements|debits)|dont"],
  [1, "net à payer", `(?:net|montant|somme|total|solde|reste|restant)${M1} a (?:payer|regler|verser|debourser)|a payer|a regler|(?:net|reste|restant) (?:du|due)(?![a-z])`],
  [1, "montant dû", "(?:montant|somme|total|solde)(?: total| ttc| restant)? due?(?= ?(?:$|[:.=(#]|au #|le #|a ce jour))"],
  [1, "montant prélevé", "(?:montant|somme|total)(?: [a-z']{1,12}){0,2} (?:preleve|debite)e?s?|(?:sera|seront|est|sont|ete|serez|avons|etes) (?:automatiquement )?(?:preleve|debite)e?s?|prelevements?(?: automatique)?(?: sepa)?|preleve(?: automatiquement)?"],
  [1, "montant réglé", "(?:montant|somme|total) (?:regle|paye|acquitte|encaisse|recu|verse)e?s?|(?:paye|regle|reglement|paiement|acquitte)e?(?: recu)?(?: par)?(?: (?:cb|carte(?: bancaire)?|virement|cheque))?(?![a-z])|carte bancaire|cb(?![a-z])"],
  [1, "somme indiquée", "la somme (?:totale )?de|(?:un|d'un|du) montant(?: total)?(?: ttc)? de|s'eleve(?:nt)? a"],
  [1, "net à payer", "(?:amount|total|balance) (?:due|paid|payable|to pay)(?![a-z])|residual(?![a-z])"],
  [1, "solde", "solde"],
  [2, "total TTC", "(?:total|montant|net|somme|cout|prime|cotisation)(?: (?!ht|hors|tva)[a-z']{1,12}){0,2} (?:ttc|t\\.t\\.c\\.?|toutes taxes comprises)|ttc(?![a-z])|t\\.t\\.c\\.?|total general|grand total|invoice total|montant total|prix total|total (?:de )?(?:la |l'|votre )?(?:facture|commande|quittance|cotisation|prime|avis|appel)|montant (?:de )?(?:la |l'|votre |cet )?(?:facture|prime|cotisation|impot|avis|taxe|appel|echeance|commande|quittance)|(?:prime|cotisation) (?:annuelle|totale)"],
  [3, "total", "total|montant"]
];
var RE_ETIQUETTE = new RegExp(`(?<![a-z])(?:${ETIQUETTES.map(([, , e]) => `(${e})`).join("|")})`, "g");
function etiquettes(t) {
  const L = [];
  for (const m of t.matchAll(RE_ETIQUETTE)) {
    if (!m[0].trim()) continue;
    const k2 = m.findIndex((x, i) => i > 0 && x !== void 0) - 1, [rang, quoi, , credit] = ETIQUETTES[k2];
    L.push({ rang, quoi, credit: !!credit, debut: m.index, fin: m.index + m[0].length });
  }
  return L;
}
var ETIQUETTES_DATE = [
  ["autre", "", "(?:prochaine?|derniere?|precedente?)s?(?: [a-z']{1,15}){0,4}|imprime[a-z]* le|(?:valable|valide|validite)(?: [a-z']{1,12}){0,3}|expir[a-z]*|nee? le|(?:loi|decret|arrete|article|ordonnance|reglement)(?: [^ ]{1,15}){0,3} du|(?:contrat|bail|devis|commande|livraison|mise en service|releve|index|signe|adhesion|souscription|resiliation|mandat|sejour|assemblee(?: generale)?)(?: (?!emis|etabli|edite|facture|echeance)[^ ]{1,15}){0,4}(?: du| le| au)?|(?:realise|effectue|execute|intervention)e?s? (?:le|du)|depuis(?: le)?|a (?:compter|partir) du|periode(?: [a-z]{1,12}){0,3}|jusqu'au|edition (?:de|du)|construction|acquisition|(?:facture|avoir)s? (?:associe|lie|rectifie|corrige|cite|initial|precedent)e?s?|facture d'origine|date de (?:la )?facture (?:associe|lie|rectifie|corrige|cite|initial|precedent|d'origine)e?|order date|avoir sur(?: [^ ]{1,20}){1,6} du|(?:annule|remplace)[a-z]*(?: [^ ]{1,20}){1,6} du|livre[er]? le|mise en circulation|premiere circulation"],
  ["emission", "date d’émission", "date de (?:la )?facture ?/ ?date de (?:la )?livraison"],
  ["limite", "date limite de paiement", "due date(?: limit)?|date due|(?:paiement|reglement|cotisation) (?:fixee?|exigible|attendue?|due?) (?:au|le)|date limite(?: [a-z']{1,12}){0,3}|(?:a |au )(?:payer|regler|plus tard)(?: [a-z']{1,12}){0,3}(?: le)?|avant(?: le| ?:)|date d'(?:echeance|exigibilite)|echeance(?: [a-z]{1,12})?|exigible(?: le)?|payable(?: [a-z]{1,12}){0,2}"],
  ["prelevement", "date de prélèvement", "(?:preleve|debite)(?:e?s?|r|ments?)(?![a-z])(?: [a-z']{1,12}){0,4}|(?:date (?:de |du |d'))(?:prelevement|debit)"],
  ["paiement", "date de paiement", "(?:date (?:de |du ))(?:paiement|reglement)|(?:paye|regle|acquitte|encaisse)e?s?(?: [a-z]{1,12}){0,4} le|(?:paiement|reglement)(?: (?!avant)[a-z]{1,12}){0,3} (?:le|du)|recu le"],
  ["emission", "date d’émission", "date (?:de |d'|du )?(?:la |l'|votre )?(?:facture|facturation|emission|edition|etablissement|document|creation|quittance|avis|achat|vente|operation|ticket|piece|note|memoire)|(?:facture|quittance|avis|ticket|note|recu|avoir)(?: [^ ]{1,20}){0,5} (?:du|le|en date du)|(?:emis|etabli|edite|facture)e?s? le|fait (?:a [a-z' -]{1,24},? )?le|(?:invoice|issue|billing) date|date (?:of issue|issued)|date(?= ?:? ?$)|[a-z'-]{2,30}(?: cedex)?, ?le(?= ?$)"]
];
var RE_ETIQUETTE_DATE = new RegExp(`(?<![a-z])(?:${ETIQUETTES_DATE.map(([, , e]) => `(${e})`).join("|")})`, "g");
function etiquettesDate(t) {
  const L = [];
  for (const m of t.matchAll(RE_ETIQUETTE_DATE)) {
    const [role, quoi] = ETIQUETTES_DATE[m.findIndex((x, i) => i > 0 && x !== void 0) - 1];
    L.push({ role, quoi, debut: m.index, fin: m.index + m[0].length });
  }
  return L;
}
var extrait = (s3, a, b) => s3.slice(Math.max(0, a), b).replace(/\u0001+/g, "#").replace(/\s+/g, " ");
var LETTRES = /[a-z]{2}/;
function colonnes(t, a, b) {
  const L = [];
  for (const m of t.slice(a, Math.min(b, a + 400)).matchAll(/\S+(?: {1,2}\S+)*/g)) L.push({ debut: a + m.index, fin: a + m.index + m[0].length });
  return L;
}
function titreDeColonne(t, dessus, ligne2, pos) {
  const T = colonnes(t, ...dessus), V = colonnes(t, ...ligne2), k2 = V.findIndex((c) => c.debut <= pos && pos < c.fin);
  return T.length > 1 && T.length === V.length && k2 >= 0 ? extrait(t, T[k2].debut, T[k2].fin) : "";
}
var sansLien = (x) => x.replace(/(?<![a-z])(?:au|le|du|a partir du|a compter du|euros?|eur)(?![a-z])/g, "");
var PARENTHESE_HT = /\((?:net of tax|net|excl[^()]{0,14}|h\.?t\.?|hors taxes?|hors tva)\)/g;
var PARENTHESE_TTC = /\((?:inc[^()]{0,14}|(?:eur(?:os?)? )?t\.?t\.?c\.?(?: eur(?:os?)?)?)\)/g;
function nommerMontants(t, L) {
  const parLigne = /* @__PURE__ */ new Map();
  let n = 0, debutLigne = 0;
  const debuts = [0];
  for (let i = t.indexOf("\n"); i >= 0; i = t.indexOf("\n", i + 1)) debuts.push(i + 1);
  const finDe = (k2) => k2 + 1 < debuts.length ? debuts[k2 + 1] - 1 : t.length;
  for (const m of L) {
    if (m.alt) continue;
    while (n + 1 < debuts.length && debuts[n + 1] <= m.debut) {
      n++;
      debutLigne = debuts[n];
    }
    m.ligne = n;
    m.debutLigne = debutLigne;
    (parLigne.get(n) || parLigne.set(n, []).get(n)).push(m);
  }
  const ligneTexte = (k2) => k2 < 0 || k2 >= debuts.length ? "" : extrait(t, debuts[k2], Math.min(finDe(k2), debuts[k2] + 300));
  const precedente = (k2) => {
    for (let j = k2 - 1; j >= 0 && j >= k2 - 3; j--) if (/\S/.test(t.slice(debuts[j], finDe(j)))) return j;
    return -1;
  };
  for (const [k2, M] of parLigne) {
    const fin = finDe(k2);
    const nue = !LETTRES.test(sansLien([extrait(t, debuts[k2], M[0].debut), ...M.map((m, i) => extrait(t, m.fin, i + 1 < M.length ? M[i + 1].debut : Math.min(fin, m.fin + 60)).replace(/^ ?ttc(?![a-z])/, ""))].join(" ")));
    if (nue) {
      let j = precedente(k2), titres = j >= 0 && !parLigne.has(j) ? etiquettes(ligneTexte(j)) : [];
      for (let h = j - 1; M.length > 2 && titres.length !== M.length && h >= 0 && h >= k2 - 4 && !parLigne.has(h); h--) {
        const E = etiquettes(ligneTexte(h));
        if (E.length === M.length && colonnes(t, debuts[h], finDe(h)).length === M.length) {
          titres = E;
          j = h;
        }
      }
      if (M.length === 1 && titres.length > 1 && colonnes(t, debuts[j], finDe(j)).length === 1) titres = [titres.find((e) => e.rang === 1 && titres.at(-1).rang !== 0) || titres.at(-1)];
      const suivanteNue = parLigne.has(k2 + 1) && !LETTRES.test(ligneTexte(k2 + 1));
      const nommer = (m, e) => {
        m.rang = e.rang;
        m.quoi = e.quoi;
        m.credit = e.credit;
      };
      if (titres.length === M.length && !(M.length === 1 && suivanteNue)) M.forEach((m, i) => nommer(m, titres[i]));
      else if (j >= 0 && !parLigne.has(j) && !suivanteNue) for (const m of M) {
        const e = etiquettes(titreDeColonne(t, [debuts[j], finDe(j)], [debuts[k2], fin], m.debut)).at(-1);
        if (e) nommer(m, e);
      }
      continue;
    }
    M.forEach((m, i) => {
      if (m.taux && !m.etranger) return;
      let p3 = i - 1;
      while (p3 >= 0 && M[p3].taux && !LETTRES.test(extrait(t, M[p3].fin, M[p3 + 1].debut))) p3--;
      const avant = extrait(t, Math.max(p3 >= 0 ? M[p3].fin : debuts[k2], m.debut - 140), m.debut).replace(PARENTHESE_HT, " ht ").replace(PARENTHESE_TTC, " ttc ").replace(/\([^()]{0,40}\)/g, " ").replace(/ +/g, " "), E = etiquettes(avant);
      let e = E.at(-1);
      if (e?.rang === 2 && E.at(-2)?.rang === 1 && !LETTRES.test(avant.slice(E.at(-2).fin, e.debut))) e = E.at(-2);
      const apres = extrait(t, m.fin, Math.min(fin, m.fin + 40)).trim();
      const colle = e && (e.rang !== 3 || !LETTRES.test(avant.slice(e.fin).replace(/(?<![a-z])(?:euros?|eur|en|net|general)(?![a-z])/g, "")));
      if (colle && avant.length - e.fin <= 45) {
        m.rang = e.rang;
        m.quoi = e.quoi;
        m.credit = e.credit;
      }
      if (/^\(?(?:h\.?t\.?(?![a-z])|hors[- ]tax)/.test(apres)) {
        m.rang = 0;
        m.quoi = "montant hors taxes";
      } else if (/^\(?(?:ttc|t\.t\.c)/.test(apres) && m.rang === 3) {
        m.rang = 2;
        m.quoi = "total TTC";
      } else if (/^(?:ttc )?(?:a payer|a regler|(?:vous )?(?:sera|seront|est|a ete|ont ete) (?:preleve|debite))/.test(apres)) {
        m.rang = 1;
        m.quoi = /pre|deb/.test(apres) ? "montant prélevé" : "net à payer";
      }
      if (m.c === 4e3 && (m.rang === void 0 || /réglé|prélevé/.test(m.quoi)) && /indemnite|recouvrement/.test(t.slice(Math.max(0, m.debut - 250), m.debut))) {
        m.rang = 0;
        m.quoi = "frais ou indemnité";
      }
      if (m.parUnite && (m.rang !== 1 || PAR_MESURE.test(t.slice(m.fin, m.fin + 20)))) {
        m.rang = 0;
        m.quoi = "prix à l’unité";
      }
      const suivant2 = M[i + 1];
      if (m.rang && suivant2 && !LETTRES.test(extrait(t, m.fin, suivant2.debut))) {
        m.rang = void 0;
        m.quoi = void 0;
      }
    });
  }
}
function montantAPayer(L, t) {
  const de = (r) => L.filter((m) => m.rang === r && m.fort);
  const valeurs = (M) => new Set(M.map((m) => m.c));
  const choix2 = (M, net2 = true) => ({ c: M[0].c, quoi: M[0].quoi, net: net2, credit: M.some((m) => m.credit || m.neg) });
  const r1 = de(1), r2 = de(2), r3 = de(3);
  if (valeurs(r1).size > 1) return null;
  const reporte = L.some((m) => m.quoi === "ancien solde" && m.fort) && valeurs(r2).size > 0 && !valeurs(r2).has(r1[0]?.c);
  if (r1.length) return choix2(r1, !reporte && ![...r2, ...r3].some((m) => m.c > r1[0].c));
  if (valeurs(r2).size > 1) return null;
  if (r2.length) return L.some((m) => m.fort && m.rang !== 0 && m.c > r2[0].c) || L.some((m) => m.quoi === "acompte" && m.c < r2[0].c) ? null : choix2(r2);
  const max = (M) => L.every((m) => m.taux || m.alt || m.rang === 0 || m.c <= M[0].c);
  if (r3.length) return valeurs(r3).size === 1 && max(r3) ? choix2(r3) : null;
  const ht = L.filter((m) => m.fort && m.quoi === "montant hors taxes");
  if (ht.length && valeurs(ht).size === 1 && /tva non applicable|293 ?b|franchise (?:en base )?de (?:la )?tva|exonere[a-z]* de (?:la )?tva/.test(t) && L.every((m) => m.taux || m.c <= ht[0].c)) return { ...choix2(ht), quoi: "total (TVA non applicable)" };
  return null;
}
function nommerDates(t, trouvees, premierMontant = Infinity) {
  const J = trouvees.filter((x) => x.iso), out = [];
  J.forEach((d, i) => {
    const ligne2 = t.lastIndexOf("\n", d.debut - 1) + 1, finLigne = (t.indexOf("\n", d.fin) + 1 || t.length + 1) - 1;
    const avantBrut = t.slice(Math.max(ligne2, J[i - 1]?.fin || 0, d.debut - 110), d.debut), avant = avantBrut.replace(/\s+/g, " ").replace(/(?<![a-z])(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) $/, "");
    let role = "", quoi = "";
    const dire3 = (r, q) => {
      role = r;
      quoi = q;
    };
    const entre = i > 0 && d.debut - J[i - 1].fin < 14 ? t.slice(J[i - 1].fin, d.debut) : "";
    if (/^\s*(?:au|a|-)\s*$/.test(entre)) {
      role = "autre";
      const p3 = out[i - 1];
      p3.role = "autre";
      p3.quoi = "";
    } else {
      const e = etiquettesDate(avant).at(-1), p3 = out[i - 1];
      if (e && avant.length - e.fin <= 30) ({ role, quoi } = e);
      else if (i > 0 && J[i - 1].fin >= ligne2 && /^ ?(?:[,;/]|et) ?$/.test(avant)) ({ role, quoi } = p3);
      else if (!LETTRES.test(sansLien(extrait(t, ligne2, d.debut))) && ligne2 > 0) {
        const haut = t.lastIndexOf("\n", ligne2 - 2) + 1, dessus = extrait(t, haut, ligne2 - 1).slice(0, 300), E = etiquettesDate(`${dessus} `.replace(/date (?=[a-z]+ n|n°|facture n)/, "date : ")), ici = J.filter((x) => x.debut >= ligne2 && x.fin <= finLigne);
        const colonne = E.length ? etiquettesDate(titreDeColonne(t, [haut, ligne2 - 1], [ligne2, finLigne], d.debut)).at(-1) : null;
        if (colonne) ({ role, quoi } = colonne);
        else if (E.length === ici.length) ({ role, quoi } = E[ici.indexOf(d)]);
        else if (!E.length && ici.length === 1 && /^ ?date(?![a-z])/.test(dessus) && (dessus.match(/(?<![a-z])date/g) || []).length === 1) {
          role = "emission";
          quoi = "date d’émission";
        }
      }
    }
    if (/^(?:prelevement|paiement)$/.test(role) && /si vous|pour payer|vous (?:pouvez|avez jusqu)|en cas d/.test(extrait(t, ligne2, d.debut))) dire3("", "");
    if (d.douteux && role !== "autre") dire3("", "");
    else if (!role) {
      const bord = /(?:^|\n| {3})[ \u0001]{0,2}(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche),? )?(le )?$/.exec(t.slice(Math.max(0, d.debut - 30), d.debut)), suite2 = t.slice(d.fin, d.fin + 14);
      const nLigne = ligne2 > 0 ? extrait(t, t.lastIndexOf("\n", ligne2 - 2) + 1, ligne2 - 1) : "";
      if (/^(?: ?[-,a] ?| )\d{1,2} ?[h:]\d{2}(?!\d)/.test(suite2)) dire3("seule", "date du ticket");
      else if (bord?.[1] && /^ *(?:\n|$| {3})/.test(suite2)) dire3("emission", "date d’émission");
      else if (/^ ?n° ?[a-z\d][a-z\d /-]{2,25} du $/.test(avant) && /facture|avis/.test(nLigne) && !/contrat|devis|commande/.test(nLigne)) dire3("emission", "date d’émission");
      else if (bord && /^ *(?:\n|$| {3})/.test(suite2) && /(?<![a-z])facture(?![a-z])/.test(nLigne) && nLigne.length < 60 && !/#|facture (?:precedente|associee|d'origine)/.test(nLigne) && !LETTRES.test(avant)) dire3("emission", "date d’émission");
      else if (bord && /^ *(?:\n|$| {3})/.test(suite2) && !/(?:^|[^a-z])(?:le|du|au|au:|:) *$/.test(avant) && !etiquettesDate(`${nLigne} `).length) dire3("seule", "date en tête");
    }
    out.push({ iso: d.iso, role, quoi, debut: d.debut, operation: role === "emission" && /date d'operation ?:? ?$/.test(avant) });
  });
  if (out.some((x) => x.role === "emission" && !x.operation)) {
    for (const x of out) if (x.operation && !out.some((y) => y.iso === x.iso && y.role === "emission" && !y.operation)) {
      x.role = "autre";
      x.quoi = "";
    }
  }
  const bordPage = ({ debut }) => {
    const page3 = t.lastIndexOf("\n\n", debut), fin = t.indexOf("\n\n", debut), ligne2 = t.indexOf("\n", debut);
    return t.lastIndexOf("\n", debut) <= (page3 < 0 ? -1 : page3 + 1) || ligne2 < 0 || ligne2 === fin;
  };
  for (const x of out) if (x.quoi === "date du ticket" && ((x.impression = bordPage(x)) || out.some((y) => y.iso !== x.iso && y.role !== "autre"))) {
    x.role = "";
    x.quoi = "";
  }
  const tetes = new Set(out.filter((x) => x.quoi === "date en tête").map((x) => x.iso)), dite = out.some((x) => ["emission", "prelevement", "paiement"].includes(x.role) || !x.role);
  for (const x of out) if (x.quoi === "date en tête" && (tetes.size > 1 || dite || x.debut > premierMontant)) {
    x.role = "";
    x.quoi = "";
  }
  const distinctes = new Set(out.map((x) => x.iso));
  if (distinctes.size === 1) {
    for (const [i, x] of out.entries()) if (!x.role && !J[i].douteux && !x.impression) {
      x.role = "seule";
      x.quoi = "seule date du document";
    }
  }
  return out.map(({ iso: iso3, role, quoi }) => ({ iso: iso3, role, quoi }));
}
var EXTENSION = /(?:\.(?:pdf|jpe?g|png|heic|heif|webp|gif|tiff?|svgz?|docx?|xlsx?|txt|csv|zip))+$/;
var COPIE = /(?: ?\(\d{1,3}\)| ?-? copie(?: ?\(?\d{1,3}\)?)?| - copy)+ *$/;
function nomNormal(nom) {
  const t = normaliser2(String(nom ?? "").slice(0, LONGUEUR_NOM)).replace(/\n/g, " ").trim().replace(EXTENSION, "").replace(COPIE, "").replace(/^copie de /, "");
  const s3 = t.replace(/((?<!\d)20\d{2}[-_.]\d{2}[-_.]\d{2}[ _-])\d{2}([.:h_-])\d{2}\2\d{2}(?!\d)/, "$1 ");
  return APPAREIL.test(s3) ? s3.replace(/((?:^|[ _-])(?:a|at)) ?\d{1,2}[.:h]\d{2}(?:[.:m]\d{2}s?)?(?!\d|,\d)/, "$1 ") : s3;
}
function genreDocument(t, nom = false) {
  const p3 = (re) => t.search(re);
  const facture = p3(/(?<![a-z])(?:facture|quittance|recu|ticket)(?![a-z])/), devis = p3(/(?<![a-z])(?:devis(?! gratuit| offert|@)|pro ?forma|bon de commande|estimatif)(?![a-z])/);
  if (devis >= 0 && (facture < 0 || devis < facture) && !(nom && facture >= 0)) return "devis";
  if (/^ *(?:relance|rappel|(?:lettre|avis) de rappel|mise en demeure)(?![a-z])/m.test(t)) return "relance";
  if (nom ? /(?<![a-z])(?:avoir|remboursement|credit note)(?![a-z])/.test(t) : /(?<![a-z])(?:facture d'avoir|note de credit|avoir (?:n°|no|numero|client|du|sur|commercial)|montant de l'avoir)|(?<=^ {0,3}| {3})(?:facture (?:d')?)?avoir(?= *:| *$|   | [a-z]{1,4}[-_/ ]?\d| \d{3})/m.test(t)) return "avoir";
  if (/(?<![a-z])(?:echeancier|mensualisation|calendrier des (?:prelevements|paiements))(?![a-z])/.test(t) && nom) return "echeancier";
  if (/(?<![a-z])(?:quittance|recu|avis d'echeance)(?: de)?(?: [a-z]{1,8})? loyer(?![a-z])/.test(t)) return "quittance";
  return "";
}
function lireNom(nom, annee = null) {
  const t = nomNormal(nom), { reste, ...dates } = lireDates(t, annee), appareil = APPAREIL.test(t);
  const montants = lireMontants(reste);
  if (appareil) montants.faibles = [];
  return { montants, dates, mots: mots(reste.replace(/\d+/g, " ")), genre: genreDocument(t.replace(/_/g, " "), true), rembourse: /rembours/.test(t), appareil };
}
function euroPerdu(t) {
  if (/€|(?<![a-z])eur(?:os?)?(?![a-z])/.test(t) || (t.match(/\d[.,]\d{2} ?e(?![a-z\d])/g) || []).length < 2) return t;
  return t.replace(/(\d ?)e(?![a-z\d'])/g, "$1€");
}
function borner2(texte3) {
  const t = String(texte3 ?? "");
  if (t.length <= LONGUEUR_TEXTE) return t;
  return `${t.slice(0, LONGUEUR_TEXTE - FIN_TEXTE).replace(/\S{0,60}$/, "")}
${t.slice(-FIN_TEXTE).replace(/^\S{0,60}/, "")}`;
}
function ecarterCalendrier(t, L, datees, J) {
  const E = [];
  let k2 = 0;
  for (const m of L) {
    if (m.taux || m.alt) continue;
    while (k2 + 1 < J.length && J[k2 + 1].fin <= m.debut) k2++;
    if (J[k2]?.fin <= m.debut && /^[ \u0001]{0,20}$/.test(t.slice(J[k2].fin, m.debut).slice(0, 21))) E.push({ m, j: k2 });
  }
  if (E.length < 3 || !/(?<![a-z])facture/.test(t.slice(0, 2e3))) return false;
  const montants = new Set(E.map((e) => e.m)), rangs = new Set(E.map((e) => e.j)), autres = L.filter((m) => !m.taux && !m.alt && !montants.has(m) && m.rang === 1).map((m) => m.c);
  const somme = E.reduce((x, e) => x + e.m.c, 0), payer = new Set(autres.filter((c) => c !== somme));
  const avant = datees.filter((d, i) => !rangs.has(i) && ["emission", "prelevement", "paiement"].includes(d.role)).map((d) => d.iso).sort(), premiere = E.map((e) => J[e.j].iso).sort()[0];
  if (payer.size !== 1 || somme <= [...payer][0] || E.some((e) => payer.has(e.m.c)) || !avant.length || avant.at(-1) >= premiere) return false;
  for (const m of L) if (montants.has(m) || m.c === somme && m.rang >= 1) {
    m.rang = 0;
    m.quoi = "échéance à venir";
  }
  for (const i of rangs) {
    datees[i].role = "autre";
    datees[i].quoi = "";
  }
  return true;
}
function confirme(L, c) {
  const M = L.filter((m) => !m.taux && !m.alt), ht = M.filter((m) => m.quoi === "montant hors taxes"), tva = M.filter((m) => m.quoi === "TVA");
  return M.filter((m) => m.c === c).length > 1 || ht.some((a) => tva.some((b) => a.c + b.c === c));
}
function lireTexte(texte3, annee = null) {
  const image = String(texte3 ?? "").startsWith(MARQUE_IMAGE), t = euroPerdu(normaliser2(borner2(texte3))), { trouvees, masque } = trouverDates(t, annee, false);
  const L = trouverMontants(masque, false);
  nommerMontants(masque, L);
  const J = trouvees.filter((x) => x.iso), datees = nommerDates(masque, trouvees, (L.find((m) => !m.taux && m.fort && m.rang !== void 0 && m.quoi !== "frais ou indemnité") || {}).debut), calendrier = ecarterCalendrier(masque, L, datees, J);
  const detail2 = L.filter((m) => !m.taux).map(({ c, rang, quoi, fort, alt, neg, credit }) => ({ c, rang, quoi, fort, alt: !!alt, neg: !!neg, credit: !!credit }));
  const couples = /* @__PURE__ */ new Set();
  let k2 = 0;
  for (const m of L) {
    if (m.taux || m.alt || calendrier && m.quoi === "échéance à venir") continue;
    while (k2 + 1 < J.length && J[k2 + 1].debut < m.debut) k2++;
    if (k2 > 0 && /^ +$/.test(masque.slice(J[k2 - 1].fin, J[k2].debut).slice(0, 60))) continue;
    if (J[k2] && J[k2].debut < m.debut && m.debut - J[k2].fin <= 60 && !(J[k2 + 1] && J[k2 + 1].debut < m.debut)) couples.add(J[k2].iso);
  }
  const echeancier = !calendrier && /(?<![a-z])(?:echeancier|mensualisation|calendrier d)/.test(t);
  const reglees = new Set(datees.filter((d) => ["prelevement", "limite", "paiement"].includes(d.role)).map((d) => d.iso));
  const aPayer = montantAPayer(L.filter((m) => !m.taux), t);
  const douteux = image && !(aPayer && confirme(L, aPayer.c));
  if (image) {
    if (douteux && aPayer) aPayer.net = false;
    for (const d of datees) d.seule = d.quoi === "date en tête" || datees.filter((x) => x.iso === d.iso).length < 2;
  }
  return {
    montants: { surs: uniques(detail2.filter((m) => m.fort).map((m) => m.c), MAX_MONTANTS), faibles: [] },
    dates: { jours: uniques(J.map((x) => x.iso)), mois: uniques(trouvees.filter((x) => x.mois).map((x) => x.mois)) },
    mots: mots(masque.replace(/[\d\u0001]+/g, " "), MAX_MOTS_TEXTE),
    debut: new Set(mots(masque.slice(0, 1500).replace(/[\d\u0001]+/g, " "), 300)),
    image,
    douteux,
    etrangere: DEVISE_ANNONCEE.test(t) || L.some((m) => m.etranger && (m.rang >= 1 || !/€|(?<![a-z])eur(?:os?)?(?![a-z])/.test(t))),
    aPayer,
    detail: detail2,
    datees,
    genre: genreDocument(t),
    rembourse: /nous vous (?:versons|remboursons)|vous (?:sera|est|a ete) (?:verse|rembourse)|indemnisation|remboursement (?:de |du )?\d/.test(t),
    liste: couples.size >= 4 || reglees.size >= 4 || echeancier && Math.max(couples.size, reglees.size) >= 2
  };
}
var JOUR = 864e5;
var NOMBRE2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
var euros2 = (c) => `${NOMBRE2.format(c / 100)} €`;
var dateFr2 = (d) => d.split("-").reverse().join("/");
var NOMS_MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
var moisFr = (am) => `${NOMS_MOIS_FR[Number(am.slice(5, 7)) - 1]} ${am.slice(0, 4)}`;
var ecartTexte = (e) => `${Math.abs(e)} jour${Math.abs(e) > 1 ? "s" : ""} d’écart`;
function pointsEcart(e, role) {
  const a = Math.abs(e);
  if (role === "prelevement" || role === "paiement") return { points: e === 0 ? 30 : a <= 3 ? 26 : a <= 7 ? 18 : 0, preuve: a <= 7 };
  if (role === "limite") return { points: e === 0 ? 30 : e >= -4 && e <= 11 ? 22 : e >= -35 && e < -4 ? 10 : 0, preuve: e >= -4 && e <= 11 };
  return { points: e === 0 ? 30 : a <= 3 ? 26 : e > 0 && e <= 10 ? 22 : e > 0 && e <= 25 ? 15 : e < 0 && e >= -10 ? 10 : e > 0 && e <= 45 ? 5 : 0, preuve: e >= (role ? 0 : -2) && e <= 25 };
}
function comparerDates(D, M, annees, ligne2) {
  let mieux = { points: 0, texte: "", preuve: false }, proche = false, fermes = 0;
  let preuve2 = false;
  const essayer = (o) => {
    preuve2 ||= o.preuve;
    if (o.points > mieux.points || o.points === mieux.points && o.preuve && !mieux.preuve) mieux = o;
  };
  for (const d of D) {
    const e = Math.round((Date.parse(ligne2) - Date.parse(d.iso)) / JOUR), r = pointsEcart(e, d.role);
    if (!d.douteux) {
      fermes++;
      if (e >= -35 && e <= 75) proche = true;
    }
    if (r.points) essayer({ points: !d.douteux ? r.points : e === 0 ? 21 : Math.round(r.points * 0.5), preuve: r.preuve && !d.douteux, texte: e === 0 ? `même date (${dateFr2(d.iso)})` : `date proche (${dateFr2(d.iso)}, ${ecartTexte(e)})` });
  }
  for (const { mois: mois2, douteux } of M) {
    const e = (Number(ligne2.slice(0, 4)) - Number(mois2.slice(0, 4))) * 12 + Number(ligne2.slice(5, 7)) - Number(mois2.slice(5, 7));
    if (!douteux) {
      fermes++;
      if (e === 0 || e === 1) proche = true;
    }
    if (e === 0) essayer({ points: douteux ? 11 : 20, preuve: !douteux, texte: `même mois (${moisFr(mois2)})` });
  }
  const jours2 = D.filter((d) => !d.douteux).length;
  if (!fermes && annees.length) return { ...mieux, preuve: preuve2, contre: !annees.includes(Number(ligne2.slice(0, 4))), annee: annees.includes(Number(ligne2.slice(0, 4))), jours: jours2 };
  return { ...mieux, preuve: preuve2, contre: fermes > 0 && !proche, jours: jours2 };
}
function lire4(nomFichier3, contenu, annee) {
  const nom = lireNom(nomFichier3, annee), texte3 = contenu ? lireTexte(contenu, annee) : null, douteux = new Set(nom.dates.douteux);
  const fermes = [...nom.dates.jours, ...nom.dates.mois].filter((d) => !douteux.has(d)).concat((texte3?.datees || []).filter((d) => ROLES_SURS.has(d.role)).map((d) => d.iso));
  return { nom, texte: texte3, annees: uniques([...nom.dates.annees, ...fermes.map((d) => Number(d.slice(0, 4)))]) };
}
var ABONNEMENTS = /* @__PURE__ */ new Set(["internet", "pno", "assurance_pret", "copro", "banque", "honoraires"]);
var METIERS = new Set(["plombier", "serrurier", "electricien", "peintre", "vitrier", "menuisier", "chauffagiste", "ramoneur", "carreleur", "jardinier", "macon", "couvreur", "notaire", "comptable"].map(racine));
var metiersDe = (R) => [...R].filter((m) => METIERS.has(m));
var ACCESSOIRES = /* @__PURE__ */ new Set(["frais ou indemnité", "ancien solde"]);
var ROLES_SURS = /* @__PURE__ */ new Set(["emission", "prelevement", "paiement", "limite", "seule"]);
function motsLigne(l) {
  const lib2 = mots(`${l.libelle || ""} ${l.remarque || ""}`, 30);
  const cat = mots(CAT[l.categorie]?.label || "", 10).filter((m) => !lib2.includes(m));
  return { lib: lib2, cat, racines: new Map([...lib2, ...cat].map((m) => [m, racine(m)])) };
}
var racinesDe = /* @__PURE__ */ new WeakMap();
var racines = (L) => {
  let r = racinesDe.get(L);
  if (!r) {
    r = new Set(L.map(racine));
    racinesDe.set(L, r);
  }
  return r;
};
var guillemets = (L) => L.map((m) => `« ${m} »`).join(", ");
function noter(lu, l, prep = motsLigne(l)) {
  const raisons = [], manque2 = [], { nom, texte: texte3 } = lu;
  let points2 = 0, montant5 = false, date2 = false, mot2 = false, autreMontant = false, autreAnnee = false;
  const c = typeof l.montant === "number" && Number.isFinite(l.montant) ? Math.round(Math.abs(l.montant) * 100) : 0;
  const noms2 = nom.montants.surs, aPayer = texte3?.aPayer || null, vus = texte3 ? texte3.detail.filter((m) => m.c === c) : [];
  const ecrit = noms2.length > 0, autres = texte3 ? uniques(texte3.detail.filter((m) => m.fort && (m.rang === 1 || m.rang === 2)).map((m) => m.c)) : [];
  if (!c) manque2.push("La ligne n’a pas de montant.");
  else if (noms2.includes(c)) {
    points2 += 45;
    raisons.push(`même montant (${euros2(c)}) dans le nom`);
    if (noms2.length > 1) manque2.push("Le nom du fichier contient plusieurs montants.");
    else if (texte3 && texte3.montants.surs.length && !vus.length) manque2.push(`Ce montant est dans le nom du fichier, mais pas dans le fichier${aPayer ? ` (${aPayer.quoi} : ${euros2(aPayer.c)})` : ""}.`);
    else if (aPayer && aPayer.c !== c && !vus.some((m) => m.rang === 2)) manque2.push(`Dans le fichier, le montant à payer est ${euros2(aPayer.c)} (${aPayer.quoi}).`);
    else montant5 = true;
  } else if (aPayer && aPayer.c === c) {
    points2 += 45;
    raisons.push(`montant ${euros2(c)} trouvé dans le document (${aPayer.quoi})`);
    if (ecrit) manque2.push(`Le nom du fichier donne un autre montant (${euros2(noms2[0])}).`);
    else if (texte3.douteux) manque2.push("Ce document est un scan : vérifiez le montant, un chiffre peut être mal lu.");
    else montant5 = true;
  } else if (vus.length && !(aPayer && vus.every((m) => !m.fort || ACCESSOIRES.has(m.quoi)))) {
    const m = vus.slice().sort((a, b) => b.fort - a.fort || (a.rang || 9) - (b.rang || 9))[0], detaille = vus.every((x) => x.rang === 0);
    points2 += !m.fort ? 8 : detaille ? 12 : m.rang ? 35 : 25;
    raisons.push(`montant ${euros2(c)} trouvé dans le document`);
    manque2.push(!m.fort ? "Ce montant peut se lire autrement dans le fichier." : aPayer ? `Ce montant est dans le fichier${detaille ? ` comme « ${m.quoi} »` : ""}, mais le montant à payer est ${euros2(aPayer.c)} (${aPayer.quoi}).` : detaille ? `Ce montant est dans le fichier comme « ${m.quoi} », pas comme montant à payer.` : autres.length > 1 ? `Le fichier donne plusieurs montants à payer (${autres.slice(0, 3).map(euros2).join(", ")}).` : "Rien dans le fichier ne dit que c’est le montant à payer.");
  } else if (nom.montants.faibles.includes(c)) {
    points2 += 20;
    raisons.push(`le nombre ${String(c / 100).replace(".", ",")} du nom est le montant de la ligne`);
    manque2.push("Dans le nom, ce nombre n’est pas écrit comme un montant.");
  } else {
    autreMontant = ecrit || !!aPayer;
    if (autreMontant) points2 -= 20;
    manque2.push(autreMontant ? `Le montant du fichier est ${euros2(ecrit ? noms2[0] : aPayer.c)}, pas ${euros2(c)}.` : "Le montant n’a pas été trouvé dans le fichier.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date || "")) manque2.push("La ligne n’a pas de date.");
  else {
    const douteux = new Set(nom.dates.douteux), D = (L) => L.map((iso3) => ({ iso: iso3, role: "", douteux: douteux.has(iso3) }));
    const dn = comparerDates(D(nom.dates.jours), nom.dates.mois.map((m) => ({ mois: m, douteux: douteux.has(m) })), nom.dates.annees, l.date);
    let dt = { points: 0, texte: "", preuve: false, contre: false }, prelevee = false;
    const impot = ["taxe_fonciere", "cfe"].includes(l.categorie);
    if (texte3) {
      const quittance = texte3.genre === "quittance", M = texte3.dates.mois.map((m) => ({ mois: m, douteux: !quittance || texte3.dates.mois.length > 1 }));
      const de = (...roles) => texte3.datees.filter((x) => roles.includes(x.role)).map((x) => ({ ...x, douteux: texte3.liste }));
      const emise = de("emission", "seule"), tot = emise.map((x) => x.iso).sort(), eloignees = tot.length > 1 && (Date.parse(tot.at(-1)) - Date.parse(tot[0])) / JOUR > 7;
      if (eloignees) for (const x of emise) x.douteux = true;
      const payee = de("prelevement", "paiement").filter((x) => !tot.length || Date.parse(x.iso) >= Date.parse(tot[0]) - 3 * JOUR), autres2 = de("").map((x) => ({ ...x, douteux: true }));
      const limite2 = de("limite").map((x) => ({ ...x, douteux: x.douteux || emise.length + autres2.length > 0 && !impot }));
      prelevee = payee.length > 0;
      dt = comparerDates(quittance && M.length ? [] : prelevee ? payee : [...emise, ...limite2, ...autres2], M, [], l.date);
    }
    if (dt.jours && !dn.jours && texte3.datees.some((x) => x.role === "emission" || x.role === "prelevement")) dn.points = Math.min(dn.points, 8);
    const d = dn.points >= dt.points ? dn : dt;
    points2 += d.points;
    if (d.points) raisons.push(d === dt ? `${d.texte} dans le document` : d.texte);
    if (dn.contre || dt.contre) points2 -= 15;
    autreAnnee = (dn.contre || dt.contre) && !lu.annees.includes(Number(l.date.slice(0, 4)));
    const annuel = dn.annee && impot && nom.dates.annees.length === 1;
    if (annuel) {
      points2 += 10;
      raisons.push(`même année (${l.date.slice(0, 4)})`);
    }
    const loyer2 = ["loyers", "charges_refact"].includes(l.categorie), jourEcrit = dn.jours > 0 || dt.jours > 0;
    const moisSuffit = loyer2 || !jourEcrit && !ABONNEMENTS.has(l.categorie) && (prep.pareils || 1) === 1;
    date2 = (dt.preuve || annuel || dn.preuve && !prelevee && (dn.jours > 0 || moisSuffit)) && !dn.contre && !dt.contre;
    if (!date2) {
      const ferme = texte3 && texte3.datees.find((x) => ROLES_SURS.has(x.role));
      manque2.push(dn.contre ? "La date du nom du fichier n’est pas celle de la ligne." : dt.contre ? `La date du fichier${ferme ? ` (${dateFr2(ferme.iso)})` : ""} est loin de celle de la ligne (${dateFr2(l.date)}).` : texte3?.liste ? "Ce document énumère plusieurs dates : la date ne prouve rien." : nom.appareil && nom.dates.jours.length && d.points ? "La date est celle de la photo ou de la capture, pas celle du document." : d.points ? "La date ne suffit pas à être sûr." : "Aucune date proche de celle de la ligne n’a été trouvée.");
    }
  }
  const rNom = racines(nom.mots), dansNom = (m) => rNom.has(prep.racines.get(m)) || nom.mots.some((w) => w.length >= 4 && m.startsWith(w));
  const vusNom = prep.lib.filter(dansNom);
  if (vusNom.length) {
    points2 += Math.min(30, 15 * vusNom.length);
    mot2 = vusNom.some((m) => !BANALS.has(m)) || vusNom.length > 1;
    raisons.push(`${vusNom.length > 1 ? "mots" : "mot"} du libellé : ${guillemets(vusNom)}`);
  }
  if (texte3) {
    const rTexte = racines(texte3.mots), vusTexte = prep.lib.filter((m) => !vusNom.includes(m) && rTexte.has(prep.racines.get(m))), parlants = vusTexte.filter((m) => !BANALS.has(m));
    const catTexte = prep.cat.filter((m) => rTexte.has(prep.racines.get(m)));
    if (parlants.length) {
      points2 += Math.min(16, 8 * parlants.length);
      mot2 = true;
      raisons.push(`${parlants.length > 1 ? "mots" : "mot"} du libellé dans le document : ${guillemets(parlants)}`);
    } else if (vusTexte.length) points2 += 4;
    if (catTexte.length > 1 || catTexte.length && !BANALS.has(catTexte[0])) {
      points2 += 6;
      mot2 = true;
      if (!parlants.length) raisons.push(`catégorie dans le document : ${guillemets(catTexte)}`);
    }
  }
  const vusCat = prep.cat.filter(dansNom);
  if (vusCat.length) {
    points2 += 8;
    if (vusCat.some((m) => !BANALS.has(m))) mot2 = true;
    raisons.push(`catégorie : « ${vusCat[0]} »`);
  }
  const marque2 = [...nom.mots, ...texte3 ? [...texte3.debut].filter((m) => !NOMS_COURANTS.has(m)) : []].find((m) => CATEGORIES_DE.get(m)?.includes(l.categorie));
  if (marque2 && !vusNom.includes(marque2)) {
    points2 += 8;
    mot2 = true;
    raisons.push(`fournisseur : « ${marque2} »`);
  }
  const energie = [...nom.mots, ...texte3?.debut || []].find((m) => ENERGIE.has(m));
  if (energie && CAT[l.categorie] && l.categorie !== "energie" && !prep.lib.includes(energie)) mot2 = false;
  const metiers = metiersDe(new Set(prep.lib.map(racine))), ceux = metiers.length ? metiersDe(/* @__PURE__ */ new Set([...rNom, ...texte3 ? racines(texte3.mots) : []])) : [];
  if (ceux.length && !metiers.some((m) => ceux.includes(m))) mot2 = false;
  if (!mot2) manque2.push("Rien dans le fichier ne rappelle le libellé de la ligne.");
  const negative = c > 0 && l.montant < 0, avoir = nom.genre === "avoir" || texte3?.genre === "avoir" || !!aPayer?.credit;
  const loyer = texte3?.genre === "quittance" || nom.genre === "quittance", produit = CAT[l.categorie]?.type === "produit";
  const nature2 = texte3?.etrangere ? "Les montants de ce document ne sont pas en euros." : nom.genre === "devis" || texte3?.genre === "devis" ? "Ce document est un devis, pas une facture." : nom.genre === "relance" || texte3?.genre === "relance" ? "Ce document est une relance, pas la facture." : avoir && !negative && !produit ? "Ce document est un avoir ou un remboursement, pas une dépense." : nom.rembourse || texte3?.rembourse ? negative || produit ? "" : "Ce document parle d’une somme remboursée ou versée, pas d’une dépense." : !avoir && negative ? "La ligne est négative (un remboursement), pas le document." : nom.genre === "echeancier" || texte3?.liste ? "Ce document énumère plusieurs échéances ou opérations : il peut aller avec plusieurs lignes." : loyer && !produit && CAT[l.categorie] ? "Ce document est une quittance de loyer, la ligne n’est pas une recette." : "";
  if (nature2) {
    manque2.unshift(nature2);
    montant5 = false;
  }
  const ecarte = autreMontant ? "montant" : autreAnnee ? "annee" : avoir && !negative && !produit ? "avoir" : "";
  return { points: points2, raisons, montant: montant5, date: date2, mot: mot2, cite: vus.length > 0, ecarte, manque: manque2 };
}
function nomComparable(nom) {
  return normaliser2(nom).replace(EXTENSION, "").replace(/^copie de /, "").replace(COPIE, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function doublons2(fichiers, textes = []) {
  const parTaille = /* @__PURE__ */ new Map();
  return fichiers.map((f, i) => {
    const L = parTaille.get(f.size) || parTaille.set(f.size, []).get(f.size);
    const k2 = L.find((j) => textes[i] && textes[j] ? textes[i] === textes[j] : nomComparable(fichiers[j].name) === nomComparable(f.name));
    if (k2 !== void 0) return k2;
    L.push(i);
    return -1;
  });
}
function lignesExercice(dossier) {
  const an2 = String(dossier.annee);
  return (dossier.journal || []).filter((l) => !l.date || String(l.date).startsWith(an2));
}
function proposer2(fichiers, dossier, textes = []) {
  const annee = Number(dossier.annee) || null;
  const lignes4 = lignesExercice(dossier);
  const parMontant = /* @__PURE__ */ new Map();
  for (const l of lignes4) parMontant.set(Math.abs(l.montant), (parMontant.get(Math.abs(l.montant)) || 0) + 1);
  const preps = new Map(lignes4.map((l) => [l.id, { ...motsLigne(l), pareils: parMontant.get(Math.abs(l.montant)) }])), dates = new Map(lignes4.map((l) => [l.id, String(l.date || "9999")])), pieces = new Map(lignes4.map((l) => [l.id, fichiersDe(l).length]));
  const erreurs = fichiers.map(verifierFichier);
  const lisibles = fichiers.map((f, i) => i).filter((i) => !erreurs[i]), copies = doublons2(lisibles.map((i) => fichiers[i]), lisibles.map((i) => textes[i]));
  const copieDe = new Map(lisibles.map((i, k2) => [i, copies[k2] < 0 ? -1 : lisibles[copies[k2]]]));
  const res = fichiers.map((f, i) => {
    const r = { i, nom: String(f.name || ""), erreur: erreurs[i], doublonDe: copieDe.get(i) ?? -1, statut: "aucun", candidats: [], choix: null, coche: false, note: "" };
    if (r.erreur) return { ...r, statut: "ignore", note: r.erreur };
    const lu = lire4(f.name, textes[i], annee);
    const tous = lignes4.map((l) => ({ id: l.id, deja: pieces.get(l.id) > 0, pieces: pieces.get(l.id), ...noter(lu, l, preps.get(l.id)) })).filter((c) => c.points >= SEUIL_PROPOSE).sort((a, b) => b.points - a.points || a.deja - b.deja || dates.get(a.id).localeCompare(dates.get(b.id)));
    r.candidats = tous.slice(0, MAX_CANDIDATS);
    if (r.doublonDe >= 0) return { ...r, statut: "doublon", note: `C’est sans doute une copie de « ${fichiers[r.doublonDe].name} » (${textes[i] && textes[r.doublonDe] ? "même contenu" : "même nom et même taille"}).` };
    return { ...r, ...choisir(tous, lu) };
  });
  const surs = /* @__PURE__ */ new Map();
  for (const r of res) if (r.statut === "sur") (surs.get(r.choix) || surs.set(r.choix, []).get(r.choix)).push(r);
  for (const L of surs.values()) if (L.length > 1) for (const r of L) Object.assign(r, { statut: "verifier", coche: false, note: `${r.note.replace(/^Correspond/, "À vérifier")} « ${L.find((x) => x !== r).nom} » correspond à la même ligne.` });
  return res;
}
function choisir(tous, lu) {
  const demande2 = lu.nom.montants.surs[0] || lu.texte?.aPayer?.c || 0;
  const utiles = tous.filter((c) => !c.ecarte), libres = utiles.filter((c) => !c.deja), meilleur = utiles[0];
  const aucun = (note2) => ({ statut: "aucun", choix: null, coche: false, note: note2 });
  if (!meilleur) {
    const proche = tous.find((c) => c.ecarte !== "montant");
    if (proche?.ecarte === "annee") return aucun(`Ce fichier est daté de ${lu.annees.slice().sort().join(" et ")} : il ne concerne sans doute pas cette année.`);
    if (proche) return aucun("Ce document est un avoir ou un remboursement : aucune ligne négative de ce montant dans le journal.");
    if (!demande2) return aucun("Aucune ligne ne ressemble à ce fichier (montant, date, mots du libellé).");
    return aucun(`Aucune ligne de ${euros2(demande2)} ne ressemble à ce fichier : elle n’est peut-être pas encore dans le journal.`);
  }
  const choisi = libres[0] && libres[0].points >= meilleur.points - 10 ? libres[0] : meilleur;
  const egales = (choisi.deja ? utiles : libres).filter((c) => c.points === choisi.points), pareilles = egales.length;
  if (pareilles > 1 && egales.every((c) => c.cite) && new Set(egales.map((c) => c.raisons[0])).size > 1) return aucun(`${pareilles} lignes du journal figurent dans ce document, avec des montants différents : choisissez la bonne, ou les bonnes.`);
  if (pareilles > 1) return aucun(`${pareilles} lignes ressemblent autant à ce fichier (${choisi.raisons.join(", ")}) : choisissez la bonne.`);
  const citees = lu.texte?.liste ? utiles.filter((c) => c.cite).length : 0;
  if (citees > 1) return aucun(`Ce document énumère plusieurs échéances ou opérations : ${citees} lignes y figurent. Choisissez la bonne, ou les bonnes.`);
  const second = tous.find((c) => c !== choisi);
  const net2 = !second || second.points <= choisi.points - ECART_SUR;
  const sur = net2 && !choisi.deja && choisi.points >= SEUIL_SUR && choisi.montant && choisi.date && choisi.mot;
  const pourquoi = choisi.raisons.join(", ");
  if (sur) return { statut: "sur", choix: choisi.id, coche: true, note: `Correspond : ${pourquoi}.` };
  const reserves = [choisi.deja ? `Cette ligne a déjà ${choisi.pieces} justificatif${choisi.pieces > 1 ? "s" : ""} : celui-ci s’ajouterait.` : "", ...choisi.manque.slice(0, 2), !net2 ? "Une autre ligne lui ressemble presque autant." : ""].filter(Boolean);
  return { statut: "verifier", choix: choisi.id, coche: false, note: `À vérifier : ${pourquoi}. ${reserves.join(" ")}`.trim() };
}
function libelleDuNom(nom, annee) {
  const brut = String(nom ?? "").normalize("NFC").slice(0, LONGUEUR_NOM).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\ufeff]/g, "");
  let t = "";
  const place = [];
  for (const x of brut) {
    const n = normaliser2(x);
    for (let k3 = 0; k3 < n.length; k3++) place.push(t.length + k3);
    t += n;
  }
  const garde = new Array(t.length).fill(true);
  const oter = (a, b) => {
    for (let k3 = a; k3 < b; k3++) garde[k3] = false;
  };
  const fin = nomNormal(brut).length, appareil = APPAREIL.test(t);
  const ext = EXTENSION.exec(t);
  if (ext) oter(ext.index, t.length);
  const cop = COPIE.exec(t.slice(0, ext ? ext.index : void 0));
  if (cop) oter(cop.index, t.length);
  const { trouvees, masque } = trouverDates(t, annee, true), montants = trouverMontants(masque, true);
  for (const x of [...trouvees, ...montants]) oter(x.debut, x.fin);
  const reste = [...t].map((x, k3) => garde[k3] ? x : CACHE).join("");
  for (const re of [RE_TELEPHONE, /(?<![a-z\d])(?:n°|no|num|numero|ref|reference)[ _.:°-]{0,3}[a-z]{0,4}[-_]?\d[a-z\d/-]{0,30}/g, /(?<![a-z\d])[a-z]{0,4}[-_]?\d[a-z\d]{0,12}(?:[-_/][a-z]{0,4}\d{1,12}){1,4}(?![a-z\d])/g, /(?<![a-z\d])(?=[a-z]{0,20}\d{3})[a-z\d]{3,40}(?![a-z\d])/g, /(?<![a-z\d])(?:€|eur|euros?)(?![a-z\d])/g]) for (const m of reste.matchAll(re)) oter(m.index, m.index + m[0].length);
  if (appareil) for (const m of t.matchAll(/^[a-z]+(?: ?(?:image|d'ecran|d ecran|scan))?|(?<![a-z])(?:at|a)(?= ?\d)|\d{1,2}[.:h]\d{2}(?:[.:]\d{2})?|\d+/g)) oter(m.index, m.index + m[0].length);
  let out = "", k2 = 0;
  for (const x of brut) {
    const n = normaliser2(x).length, oui = n === 0 || garde[k2];
    out += oui ? x : " ";
    k2 += n;
  }
  out = out.replace(/_+/g, " ").replace(/(?:^|\s)[-–—+.,;:°()[\]#&/]+(?=\s|$)/g, " ").replace(/\(\s*\)|\[\s*\]/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—.,;:+()]+|[\s\-–—.,;:+(]+$/g, "").replace(/(?: (?:du|le|de|des|d['’]|a|à|au|en|pour|n°|tel|tél))+$/i, "");
  if (!fin || !mots(out).length) return "";
  if (out.length > 60) out = out.slice(0, 61).replace(/\s+\S*$/, "").slice(0, 60).trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}
function indices(nom, texte3, annee = null) {
  const an2 = Number(annee) || null, n = lireNom(nom, an2), t = texte3 ? lireTexte(texte3, an2) : null, aPayer = t?.aPayer || null;
  const nature2 = ["devis", "avoir", "relance", "echeancier"].some((g) => n.genre === g || t?.genre === g) || !!t?.liste || !!t?.etrangere || !!aPayer?.credit;
  const M = /* @__PURE__ */ new Map();
  const ajouter = (c, quoi, sur = false) => {
    if (!M.has(c)) M.set(c, { valeur: c / 100, quoi, sur });
  };
  const nomSeul2 = n.montants.surs.length === 1 ? n.montants.surs[0] : 0;
  if (aPayer) ajouter(aPayer.c, aPayer.quoi, aPayer.net && !nature2 && n.montants.surs.every((c) => c === aPayer.c));
  for (const c of n.montants.surs) ajouter(c, "dans le nom", c === nomSeul2 && !aPayer && !nature2 && (!t || !t.montants.surs.length || t.detail.some((m) => m.c === c && m.fort && m.rang !== 0)));
  const detail2 = (t?.detail || []).filter((m) => m.fort);
  for (const r of [1, 2, 3]) for (const m of detail2.filter((x) => x.rang === r).sort((a, b) => b.c - a.c)) ajouter(m.c, m.quoi);
  for (const m of detail2.filter((x) => x.rang === void 0).sort((a, b) => b.c - a.c).slice(0, 3)) ajouter(m.c, "dans le fichier");
  for (const c of n.montants.faibles) ajouter(c, "nombre dans le nom");
  for (const m of detail2.filter((x) => x.rang === 0).sort((a, b) => b.c - a.c)) ajouter(m.c, m.quoi);
  const plausible = (iso3) => {
    const a = Number(iso3.slice(0, 4));
    return an2 ? Math.abs(a - an2) <= 1 : a >= 2010 && a <= 2100;
  };
  const D = /* @__PURE__ */ new Map(), douteux = new Set(n.dates.douteux);
  const dater = (iso3, quoi, ferme2, payee = false) => {
    if (plausible(iso3) && !D.has(iso3)) D.set(iso3, { iso: iso3, quoi, ferme: ferme2, payee });
  };
  const ferme = !t?.liste;
  for (const role of ["prelevement", "paiement"]) for (const d of t?.datees || []) if (d.role === role) dater(d.iso, d.quoi, ferme && !d.seule, true);
  for (const iso3 of n.dates.jours) if (!douteux.has(iso3)) dater(iso3, "dans le nom", true);
  for (const role of ["emission", "seule", "limite"]) for (const d of t?.datees || []) if (d.role === role) dater(d.iso, d.quoi, ferme && !d.seule && role !== "limite");
  for (const iso3 of n.dates.jours) dater(iso3, n.appareil ? "date de la photo ou du scan" : "dans le nom, à vérifier", false);
  for (const d of t?.datees || []) if (!d.role) dater(d.iso, "dans le fichier", false);
  const dates = [...D.values()].slice(0, 6), fermes = [...D.values()].filter((d) => d.ferme);
  const payees = fermes.filter((d) => d.payee), une = fermes.length === 1 ? fermes[0] : payees.length === 1 && !fermes.some((d) => d !== payees[0] && d.quoi === "dans le nom") ? payees[0] : null;
  const seule = une && (!an2 || Number(une.iso.slice(0, 4)) === an2) ? une.iso : null;
  return { montants: [...M.values()].slice(0, 6), dates: dates.map(({ iso: iso3, quoi }) => ({ iso: iso3, quoi, sur: iso3 === seule })), libelle: libelleDuNom(nom, an2) };
}
var fichierSysteme = (nom) => nom === NOM_MODE_EMPLOI || /^(\.|~\$)|^(desktop\.ini|thumbs\.db|icon\r?)$/i.test(String(nom)) || /\.(crdownload|part|tmp)$/i.test(String(nom));
var CONSIGNE_CHOIX = "Dans la fenêtre qui s’ouvre : allez où vous voulez (par exemple dans Documents), cliquez sur « Nouveau dossier », donnez-lui le nom que vous voulez (par exemple « Justificatifs LMNP »), ouvrez-le, puis cliquez sur « Sélectionner un dossier » (sur Mac : « Sélectionner »). Vous avez déjà un dossier de factures ? Ouvrez-le et sélectionnez-le. Acceptez ensuite « Modifier les fichiers ».";
function messageChoixDossier(e) {
  const nom = e && e.name;
  if (nom === "AbortError") {
    return "Pas de dossier choisi. Le navigateur refuse Documents, le Bureau et les Téléchargements eux-mêmes : créez un dossier dedans (« Nouveau dossier ») et sélectionnez-le. Si ce message revient, utilisez « Choisir des fichiers à la place ».";
  }
  if (nom === "SecurityError" || nom === "NotAllowedError") {
    return "Le navigateur n’a pas ouvert la fenêtre de choix : elle ne s’ouvre que juste après un clic. Cliquez de nouveau sur le bouton.";
  }
  return `Le navigateur n’a pas pu utiliser ce dossier (${String(e && (e.message || e.name) || "erreur inconnue").slice(0, 120)}). Choisissez un dossier dans Documents, ou choisissez les fichiers à la place.`;
}
function messageAccesRefuse(nom, autre = "choisir les fichiers à la place") {
  return `Le navigateur refuse l’accès à « ${nom} » : sa question a été refusée ou fermée. Cliquez de nouveau et acceptez (« Modifier les fichiers »). Si aucune question ne s’affiche, l’accès est bloqué pour ce site : cliquez sur le cadenas à gauche de l’adresse, puis « Paramètres du site », et remettez « Modification des fichiers » sur « Demander ». Vous pouvez aussi ${autre}.`;
}

// site/js/dossier-justificatifs.js
var PROFONDEUR_MAX = 12;
var ENTREES_MAX = 2e4;
var CHEMIN_MAX = 500;
var cleChemin = (c) => String(c ?? "").split("/").map(nomSimple).filter(Boolean).join("/");
async function lireToutLeDossier(racine2, { deja = [], annee = 0, avancer = () => {
} } = {}) {
  const connus = new Set([...deja].map(cleChemin)), r = { fichiers: [], rattaches: 0, autresAnnees: [], ecartes: [], autres: 0, coupe: false };
  let entrees = 0;
  const visiter = async (dir, base2, niveau) => {
    const ici = [];
    try {
      for await (const [nom, x] of dir.entries()) {
        if (++entrees > ENTREES_MAX) {
          r.coupe = true;
          break;
        }
        ici.push([nom, x]);
      }
    } catch (e) {
      if (!base2) throw e;
      r.ecartes.push({ chemin: base2, pourquoi: "ce sous-dossier n’a pas pu être ouvert" });
      return;
    }
    ici.sort(([a], [b]) => a.localeCompare(b, "fr", { numeric: true }));
    const dossiers = [];
    for (const [nom, x] of ici) {
      const chemin = base2 ? `${base2}/${nom}` : nom;
      if (x.kind === "directory") {
        if (/^[.$~]|^__MACOSX$/.test(nom)) continue;
        if (!base2 && /^(19|20)\d{2}$/.test(nom) && Number(nom) !== annee) {
          r.autresAnnees.push(nom);
          continue;
        }
        if (niveau >= PROFONDEUR_MAX) r.ecartes.push({ chemin, pourquoi: "sous-dossier trop profond, pas lu" });
        else dossiers.push([x, chemin]);
        continue;
      }
      if (fichierSysteme(nom) || /\.lmnp$/i.test(nom)) continue;
      const homonyme = connus.has(cleChemin(nom));
      if (base2 && connus.has(cleChemin(chemin))) {
        r.rattaches++;
        continue;
      }
      if (chemin.length > CHEMIN_MAX) {
        r.ecartes.push({ chemin: `${chemin.slice(0, 80)}…`, pourquoi: "son chemin est trop long : raccourcissez le nom des sous-dossiers" });
        continue;
      }
      let f;
      try {
        f = await x.getFile();
      } catch {
        r.ecartes.push({ chemin, pourquoi: "il n’a pas pu être ouvert (resté en ligne, ou utilisé par un autre logiciel ?)" });
        continue;
      }
      const err = verifierFichier(f);
      if (!err) r.fichiers.push({ f, dir, nom, chemin, homonyme });
      else if (/ni un PDF ni une image/.test(err)) r.autres++;
      else r.ecartes.push({ chemin, pourquoi: err.replace(/^Ce fichier /, "il ").replace(/\.$/, "") });
      avancer(r.fichiers.length);
    }
    for (const [x, chemin] of dossiers) {
      if (r.coupe) return;
      await visiter(x, chemin, niveau + 1);
    }
  };
  await visiter(racine2, "", 0);
  return r;
}

// site/js/lecture-pdf.js
var DELAI_LECTURE = 8e3;
var PAGES_DEBUT = 4;
var PAGES_FIN = 2;
var MAX_ITEMS = 8e3;
var mediane = (L) => L.slice().sort((a, b) => a - b)[Math.floor(L.length / 2)];
function morceaux(items) {
  const M = [];
  for (const i of items || []) {
    if (M.length >= MAX_ITEMS) break;
    const s3 = typeof i?.str === "string" ? i.str.replace(/[\t\r\n]+/g, " ") : "";
    if (!s3.trim()) continue;
    const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = Array.isArray(i.transform) ? i.transform : [];
    const n = Math.hypot(a, b) || 1, h = Math.hypot(c, d) || i.height || 8, L = i.width > 0 ? i.width : 0;
    const u = (e * a + f * b) / n, v = (f * a - e * b) / n;
    if (![u, v, h].every(Number.isFinite)) continue;
    const debut = s3.length - s3.trimStart().length, fin = s3.length - s3.trimEnd().length, parLettre = L / s3.length;
    M.push({ s: s3.trim(), u: u + debut * parLettre, f: u + L - fin * parLettre, v, h, angle: Math.round(Math.atan2(b, a) * 180 / Math.PI) });
  }
  return M;
}
function sansDoubles(M) {
  const vus = /* @__PURE__ */ new Map();
  return M.filter((m) => {
    const L = vus.get(m.s) || vus.set(m.s, []).get(m.s);
    for (let k2 = L.length - 1; k2 >= 0 && k2 >= L.length - 40; k2--) if (Math.abs(L[k2].u - m.u) < m.h * 0.15 && Math.abs(L[k2].v - m.v) < m.h * 0.15) return false;
    L.push(m);
    return true;
  });
}
function redresserCentimes(M) {
  const petits = M.filter((m) => /^[€.,]?\d{2}(?: ?€)?$|^€$/.test(m.s));
  for (const p3 of petits.slice(0, 400)) {
    const voisin = M.find((m) => m !== p3 && m.h > p3.h * 1.15 && /[\d€.,]$/.test(m.s) && p3.v > m.v && p3.v - m.v < m.h * 0.8 && p3.u - m.f > -m.h * 0.15 && p3.u - m.f < m.h * 0.35);
    if (voisin) {
      p3.v = voisin.v;
      p3.h = voisin.h;
    }
  }
}
function texteLigne(L) {
  L.sort((a, b) => a.u - b.u);
  const ecarts = [], lettres = L.filter((m) => m.s.length === 1).length;
  for (let k2 = 1; k2 < L.length; k2++) ecarts.push(L[k2].u - L[k2 - 1].f);
  const serres = ecarts.filter((x) => x < L[0].h * 0.9);
  const espacee = L.length >= 5 && lettres >= L.length * 0.7 && serres.length ? Math.max(0, mediane(serres)) : 0;
  let t = L[0].s;
  for (let k2 = 1; k2 < L.length; k2++) {
    const h = Math.max(L[k2].h, L[k2 - 1].h), e = ecarts[k2 - 1];
    const chiffre = Math.max((L[k2].f - L[k2].u) / L[k2].s.length, (L[k2 - 1].f - L[k2 - 1].u) / L[k2 - 1].s.length);
    const nombres = !espacee && e > h * 0.42 && e > chiffre * 1.3 && /\d$/.test(L[k2 - 1].s) && /^\d/.test(L[k2].s);
    t += (nombres || e > h * 1.2 + espacee ? "   " : e > h * 0.15 + espacee * 1.1 ? " " : "") + L[k2].s;
  }
  return t;
}
function lignes3(M) {
  M.sort((a, b) => b.v - a.v || a.u - b.u);
  const R = [];
  for (const m of M) {
    const r = R.at(-1);
    if (r && Math.abs(r.v - m.v) <= Math.min(m.h, r.h) * 0.5) r.L.push(m);
    else R.push({ v: m.v, h: m.h, L: [m] });
  }
  return R.map((r) => texteLigne(r.L));
}
function texteDepuisItems(pages) {
  return (pages || []).map((items) => {
    const M = sansDoubles(morceaux(items));
    redresserCentimes(M);
    const sens = /* @__PURE__ */ new Map();
    for (const m of M) (sens.get(m.angle) || sens.set(m.angle, []).get(m.angle)).push(m);
    return [...sens.values()].sort((a, b) => b.length - a.length).flatMap(lignes3).join("\n");
  }).filter(Boolean).join("\n\n");
}
async function signaturePdf(f) {
  const o = new Uint8Array(await f.slice(0, 1024).arrayBuffer());
  for (let i = 0; i + 4 < o.length; i++) if (o[i] === 37 && o[i + 1] === 80 && o[i + 2] === 68 && o[i + 3] === 70 && o[i + 4] === 45) return true;
  return false;
}
function lisible(texte3) {
  const t = texte3.replace(/(?:num[ée]ris|scann)[ée]+ (?:avec|par) [\w ]{1,40}|scanned (?:with|by) [\w ]{1,40}/gi, " ");
  const utiles = (t.match(/[\p{L}\p{N}]/gu) || []).length, signes = (t.match(/\S/g) || []).length;
  const illisibles = (t.match(/[\u0000-\u0008\u000e-\u001f\ue000-\uf8ff\ufffd]/g) || []).length;
  return utiles >= 12 && utiles >= signes * 0.4 && illisibles <= signes * 0.2;
}
function pageImage(octets2, page3) {
  const t = new TextDecoder("latin1").decode(octets2), L = Math.abs(page3[2] - page3[0]), H = Math.abs(page3[3] - page3[1]);
  let n = 0;
  for (const m of t.matchAll(/\/Subtype\s{0,3}\/Image\b/g)) {
    if (++n > 500) break;
    const debut = Math.max(0, m.index - 600, t.lastIndexOf(" obj", m.index)), fin = t.indexOf("stream", m.index), d = t.slice(debut, Math.min(fin < 0 ? t.length : fin, m.index + 600));
    const l = Number(/\/Width\s{1,3}(\d{1,6})/.exec(d)?.[1]), h = Number(/\/Height\s{1,3}(\d{1,6})/.exec(d)?.[1]);
    for (const [a, b] of [[L, H], [H, L]]) {
      const x = l / a * 72, y = h / b * 72;
      if (x >= 96 && x <= 1300 && Math.abs(x / y - 1) < 0.03) return true;
    }
  }
  return false;
}
function avecAjouts(items, notes) {
  const N = (notes || []).filter((a) => Array.isArray(a?.rect) && /^(?:FreeText|Ink|Redact|Widget)$/.test(a.subtype)).slice(0, 300);
  const ajout = (a) => String(typeof a.fieldValue === "string" && a.fieldType !== "Btn" ? a.fieldValue : a.subtype === "FreeText" ? (a.textContent || []).join(" ") || a.contentsObj?.str || "" : "").replace(/\s+/g, " ").trim();
  const caches = N.filter((a) => a.subtype !== "Widget");
  const gardes = !caches.length ? items : items.map((i) => {
    const [a, b, , , x, y] = i.transform || [];
    if (!i.str || !(i.width > 0) || !(a > 0) || b) return i;
    const pas = i.width / i.str.length;
    let s3 = i.str;
    for (const { rect: [x0, y0, x1, y1] } of caches) if (y + i.height * 0.3 > y0 && y + i.height * 0.3 < y1 && x < x1 && x + i.width > x0) s3 = [...s3].map((c, k2) => x + (k2 + 0.5) * pas > x0 && x + (k2 + 0.5) * pas < x1 ? "~" : c).join("");
    return s3 === i.str ? i : { ...i, str: s3 };
  });
  return gardes.concat(N.map((a) => ({ a, s: ajout(a) })).filter((o) => o.s).map(({ a: { rect: [x0, y0, x1, y1] }, s: s3 }) => ({ str: s3, transform: [10, 0, 0, 10, x0 + 1, y1 - y0 > 24 ? y1 - 12 : y0 + 3], width: Math.min(x1 - x0, s3.length * 5), height: 10 })));
}
var pagesALire = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i + 1).filter((p3) => p3 <= PAGES_DEBUT || p3 > n - PAGES_FIN);
async function lirePdf2(fichier, { delai = DELAI_LECTURE } = {}) {
  let tache = null, minuterie2 = 0, fini = false, nb2 = 0, image = false;
  const rendre3 = (etat6, texte3 = "") => ({ texte: texte3, etat: etat6, pages: nb2 });
  const lecture = (async () => {
    if (!await signaturePdf(fichier)) return rendre3("pas_pdf");
    if (fichier.size > TAILLE_MAX) return rendre3("trop_long");
    let L;
    try {
      L = await chargerLecteur();
    } catch {
      return rendre3("trop_long");
    }
    const data = new Uint8Array(await fichier.arrayBuffer()), copie2 = data.slice();
    if (fini) return rendre3("trop_long");
    tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
    const doc = await tache.promise, pages = [];
    nb2 = doc.numPages;
    for (const n of pagesALire(nb2)) {
      if (fini) return rendre3("trop_long");
      const page3 = await doc.getPage(n);
      if (n === 1) image = pageImage(copie2, page3.view);
      pages.push(avecAjouts((await page3.getTextContent()).items, await page3.getAnnotations().catch(() => [])));
    }
    const texte3 = texteDepuisItems(pages);
    return lisible(texte3) ? rendre3("ok", (image ? MARQUE_IMAGE : "") + texte3) : rendre3("sans_texte");
  })().catch((e) => rendre3(e?.name === "PasswordException" ? "protege" : "abime"));
  try {
    return await Promise.race([lecture, new Promise((ok) => {
      minuterie2 = setTimeout(() => ok(rendre3("trop_long")), delai);
    })]);
  } finally {
    fini = true;
    clearTimeout(minuterie2);
    tache?.destroy().catch(() => {
    });
  }
}

// site/js/image-ocr.js
function enGris(rvba, l, h) {
  const g = new Uint8Array(l * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = rvba[j] * 77 + rvba[j + 1] * 150 + rvba[j + 2] * 29 >> 8;
  return { g, l, h };
}
function mettreAPlat(L, largeur2, hauteur) {
  const X = (x) => x / largeur2 - 0.5, Y = (y) => y / hauteur - 0.5;
  const P = L.filter((g) => g.x1 - g.x0 > g.h * 5 && Math.abs(g.pente) < 0.2).map((g) => ({ x: X((g.x0 + g.x1) / 2), y: Y(g.base), s: g.pente, w: g.x1 - g.x0 }));
  const N = P.length >= 10 ? 4 : 3, V = (p3) => [1, p3.x, p3.y, p3.x * p3.x].slice(0, N), dit = (p3) => V(p3).reduce((a, v, i) => a + v * K[i], 0);
  let K = [0, 0, 0, 0];
  for (let tour = 0; P.length >= 6 && tour < 5; tour++) {
    const A = Array.from({ length: N }, (_, i) => Array.from({ length: N + 1 }, (_2, j) => i === j ? i ? largeur2 * 0.02 : 1e-9 : 0));
    for (const p3 of P) {
      const v = V(p3), w = tour ? p3.w / (1 + (Math.abs(p3.s - dit(p3)) / 4e-3) ** 2) : p3.w;
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) A[i][j] += w * v[i] * v[j];
        A[i][N] += w * v[i] * p3.s;
      }
    }
    for (let i = 0; i < N; i++) for (let k2 = 0; k2 < N; k2++) if (k2 !== i) {
      const f = A[k2][i] / A[i][i];
      for (let j = i; j <= N; j++) A[k2][j] -= f * A[i][j];
    }
    K = [0, 0, 0, 0].map((_, i) => i < N ? A[i][N] / A[i][i] : 0);
  }
  return L.map((g) => {
    const m = (g.x0 + g.x1) / 2, y = g.base + g.pente * (m - g.x0), x = X(m);
    return y - largeur2 * (K[0] * x + K[1] * x * x / 2 + K[2] * Y(y) * x + K[3] * x ** 3 / 3);
  });
}
function itemsDeLignes(L, largeur2, hauteur) {
  const V = mettreAPlat(L, largeur2, hauteur);
  return L.flatMap((g, i) => g.mots.map((m) => ({ str: m.s, width: m.x1 - m.x0, transform: [g.h, 0, 0, g.h, m.x0, -V[i]] })));
}
var confianceDe = (M) => M.reduce((a, m) => a + m.c * m.s.length, 0) / (M.reduce((a, m) => a + m.s.length, 0) || 1);
var decoller = (t) => t.replace(/(?<![\p{L}])(somme|montant|net|reste|solde|total|facture|date|prélèvement|prélevé|payé|payer|limite|loyer|cotisation|mois|avis)(à|du|de|le|au|TTC|HT|N°|n°|d['’])(?![\p{Ll}])/giu, "$1 $2").replace(/(?<![\p{L}])(du|le|au)(?=\d{1,2}[/.-]\d{2}[/.-]\d{2,4})/giu, "$1 ");
function montantsRelus(L, seuil = 80) {
  const R = /* @__PURE__ */ new Set();
  for (const { mots: mots2 } of L) for (let i = 0; i < mots2.length; i++) {
    let s3 = "";
    for (let k2 = i; k2 < Math.min(mots2.length, i + 4) && mots2[k2].relu && mots2[k2].c >= seuil; k2++) {
      s3 += mots2[k2].s;
      const n = s3.replace(/€|EUR$/g, "");
      if (/^\d{1,7}[.,]\d{2}$/.test(n)) R.add(Number(n.replace(/[.,]/, "")));
    }
  }
  return [...R];
}
function bilan(L) {
  const M = L.flatMap((g) => g.mots).filter((m) => /[\p{L}\d]{2}/u.test(m.s));
  return { mots: M.length, confiance: M.length ? Math.round(confianceDe(M)) : 0 };
}

// site/js/lecture-image.js
var DELAI_IMAGE = 6e4;
var COTE = 2600;
var CONFIANCE_MIN = 60;
var MOTS_MIN = 5;
var MAX_POINTS = 12e7;
function natureImage(o) {
  const a = (i, t) => [...t].every((c, k2) => o[i + k2] === c.charCodeAt(0));
  if (o[0] === 255 && o[1] === 216 && o[2] === 255) return "jpeg";
  if (o[0] === 137 && a(1, "PNG")) return "png";
  if (a(0, "GIF8")) return "gif";
  if (a(0, "RIFF") && a(8, "WEBP")) return "webp";
  if (a(0, "BM")) return "bmp";
  if (a(0, "%PDF")) return "pdf";
  if (a(0, "II*\0") || a(0, "MM\0*")) return "tiff";
  if (a(4, "ftyp")) return a(8, "avif") || a(8, "avis") ? "avif" : /^(hei|hev|mif|msf)/.test(String.fromCharCode(...o.slice(8, 11))) ? "heic" : "";
  return "";
}
var pagesAVoir = (n) => [.../* @__PURE__ */ new Set([1, 2, 3, n])].filter((p3) => p3 >= 1 && p3 <= n);
var ouvrier = null;
var numero2 = 0;
var file = Promise.resolve();
var generation = 0;
var attentes = /* @__PURE__ */ new Map();
var rompre = (erreur2) => {
  const L = [...attentes.values()];
  attentes.clear();
  for (const a of L) a.non(erreur2);
};
function lancer() {
  if (ouvrier) return ouvrier;
  const w = ouvrier = new Worker(new URL("./ocr-ouvrier.js", import.meta.url));
  w.onmessage = ({ data }) => {
    const a = attentes.get(data.id);
    if (!a) return;
    if (!data.fini) return a.dire(data.part);
    attentes.delete(data.id);
    if (data.erreur) {
      if (ouvrier === w) fermer();
      a.non(new Error(data.erreur));
    } else a.oui(data);
  };
  w.onerror = (e) => {
    e.preventDefault?.();
    if (ouvrier === w) {
      fermer();
      rompre(new Error("ouvrier"));
    }
  };
  return w;
}
function fermer() {
  ouvrier?.terminate();
  ouvrier = null;
}
function arreterOcr() {
  generation++;
  fermer();
  rompre(new Error("arrêt"));
}
var lireGris = ({ g, l, h }, dire3) => new Promise((oui, non) => {
  const id = ++numero2;
  attentes.set(id, { oui, non, dire: dire3 });
  lancer().postMessage({ id, g: g.buffer, l, h }, [g.buffer]);
});
function toile2(l, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(l));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function pixels(c, x) {
  const im = enGris(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
  c.width = c.height = 0;
  return im;
}
function conclure(pages) {
  const L = pages.flatMap((p3) => p3.lignes), { mots: mots2, confiance } = bilan(L);
  if (mots2 < MOTS_MIN || confiance < CONFIANCE_MIN) return { texte: "", confiance, etat: "illisible", relus: [] };
  return { texte: decoller(texteDepuisItems(pages.map((p3) => itemsDeLignes(p3.lignes, p3.l, p3.h)))), confiance, etat: "ok", relus: montantsRelus(L) };
}
function aSonTour(faire, { delai = DELAI_IMAGE, signal } = {}) {
  const moi = generation, rien = (etat6, plus = {}) => ({ texte: "", confiance: 0, etat: etat6, relus: [], ...plus });
  const arrete = () => moi !== generation || !!signal?.aborted;
  const tour = file.then(async () => {
    if (arrete()) return rien("panne", { arrete: true });
    let minuterie2 = 0, surArret = null;
    const ctl = { fini: false, arrete: () => ctl.fini || arrete(), rien };
    const limite2 = new Promise((ok) => {
      minuterie2 = setTimeout(() => ok(rien("trop_long")), delai);
      surArret = () => ok(rien("panne", { arrete: true }));
      signal?.addEventListener("abort", surArret, { once: true });
    });
    const r = await Promise.race([Promise.resolve().then(() => faire(ctl)).catch(() => rien("panne", arrete() ? { arrete: true } : {})), limite2]);
    ctl.fini = true;
    clearTimeout(minuterie2);
    signal?.removeEventListener("abort", surArret);
    if (attentes.size) {
      fermer();
      rompre(new Error("abandon"));
    }
    return r;
  });
  file = tour.then(() => {
  }, () => {
  });
  return tour;
}
var suivre = (avancer) => (part) => {
  try {
    avancer?.(Math.min(1, Math.max(0, part)));
  } catch {
  }
};
function lireImage(blob, { delai, avancer, signal } = {}) {
  const dire3 = suivre(avancer);
  return aSonTour(async (ctl) => {
    const nature2 = natureImage(new Uint8Array(await blob.slice(0, 16).arrayBuffer()));
    if (!nature2 || nature2 === "pdf") return ctl.rien("illisible");
    if (blob.size > TAILLE_MAX) return ctl.rien("trop_long");
    let im;
    try {
      im = await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch {
      return ctl.rien(["heic", "avif", "tiff"].includes(nature2) ? "pas_lisible_ici" : "illisible");
    }
    if (ctl.arrete() || im.width * im.height > MAX_POINTS) {
      im.close();
      return ctl.rien("trop_long");
    }
    const e = Math.min(1, COTE / Math.max(im.width, im.height)), c = toile2(im.width * e, im.height * e), x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, 0, 0, c.width, c.height);
    im.close();
    return conclure([await lireGris(pixels(c, x), dire3)]);
  }, { delai, signal });
}
function lirePdfScanne(blob, { delai = DELAI_IMAGE * 2, avancer, signal } = {}) {
  const dire3 = suivre(avancer);
  return aSonTour(async (ctl) => {
    if (blob.size > TAILLE_MAX) return ctl.rien("trop_long");
    const L = await chargerLecteur();
    const tache = L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, wasmUrl: new URL("../lib/pdfjs/", import.meta.url).href, isImageDecoderSupported: false, enableXfa: false, verbosity: 0 });
    try {
      const doc = await tache.promise.catch(() => null);
      if (!doc) return ctl.rien("illisible");
      const N = pagesAVoir(doc.numPages), lues = [];
      for (const [i, n] of N.entries()) {
        const page3 = await doc.getPage(n), un = page3.getViewport({ scale: 1 }), viewport = page3.getViewport({ scale: COTE * 0.9 / Math.max(un.width, un.height) });
        if (ctl.arrete()) return ctl.rien("trop_long");
        const c = toile2(viewport.width, viewport.height), x = c.getContext("2d", { willReadFrequently: true });
        await page3.render({ canvas: c, viewport }).promise;
        if (ctl.arrete()) return ctl.rien("trop_long");
        lues.push(await lireGris(pixels(c, x), (part) => dire3((i + part) / N.length)));
      }
      return conclure(lues);
    } finally {
      tache.destroy().catch(() => {
      });
    }
  }, { delai, signal });
}

// site/js/a-traiter-fenetre.js
var TYPES2 = "application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.heic,.heif,.webp";
var LISTE_MAX = 60;
function el(tag, attrs = {}, ...enfants) {
  const x = document.createElement(tag);
  for (const [k2, v] of Object.entries(attrs)) {
    if (v === null || v === void 0 || v === false) continue;
    if (k2 === "classe") x.className = v;
    else if (k2 === "texte") x.textContent = v;
    else if (k2.startsWith("on")) x.addEventListener(k2.slice(2), v);
    else if (v === true) x.setAttribute(k2, "");
    else x.setAttribute(k2, String(v));
  }
  for (const e of enfants.flat()) if (e !== null && e !== void 0 && e !== false) x.append(e);
  return x;
}
var bouton = (texte3, fn, classe = "bouton", attrs = {}) => el("button", { type: "button", classe, texte: texte3, onclick: fn, ...attrs });
var s1 = (n, un, des = `${un}s`) => `${n} ${n > 1 ? des : un}`;
var montantLigne = (l) => typeof l.montant === "number" ? euros(l.montant, 2) : "à compléter";
var libelleLigne = (l) => `${l.date ? dateFr(l.date) : "sans date"} · ${l.libelle || "(sans libellé)"} · ${montantLigne(l)}`;
var sansAccents4 = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
var dlg = null;
var corps = null;
var erreur = null;
var champ2 = null;
var vue2 = null;
var ctxF = null;
var acces = null;
var s = null;
function fenetre() {
  if (dlg) return dlg;
  dlg = el("dialog", { classe: "dlg-enreg dlg-bien dlg-a-traiter", id: "dlg-a-traiter", "aria-labelledby": "t-a-traiter" });
  const x = bouton("✕", () => {
    if (!s?.occupe) dlg.close();
  }, "dlg-fermer", { "aria-label": "Fermer" });
  dlg.append(el("div", { classe: "dlg-tete" }, el("h2", { id: "t-a-traiter", tabindex: "-1", texte: "Rattacher des justificatifs" }), x));
  corps = el("div", { classe: "at-corps" });
  erreur = el("p", { classe: "nl-erreur", role: "alert" });
  champ2 = el("input", { type: "file", multiple: true, accept: TYPES2, hidden: true, id: "at-fichiers", "aria-label": "Choisir les fichiers des justificatifs" });
  champ2.addEventListener("change", () => {
    const liste4 = [...champ2.files || []];
    if (liste4.length) commencer(liste4.map((f) => ({ f, dir: null, nom: f.name, chemin: f.name })), "fichiers");
  });
  dlg.append(erreur, corps, champ2);
  for (const t of ["change", "input"]) dlg.addEventListener(t, (e) => e.stopPropagation());
  dlg.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (s?.occupe) e.preventDefault();
    else if (s?.creation) {
      e.preventDefault();
      s.creation = null;
      dire("");
      panneau("#at-nouvelle");
    }
  });
  dlg.addEventListener("cancel", (e) => {
    if (s?.occupe) e.preventDefault();
  });
  dlg.addEventListener("close", () => {
    const neuf = s?.dossierChoisi;
    vue2?.vider();
    vue2 = null;
    arreterOcr();
    champ2.value = "";
    s = null;
    if (neuf) {
      ctxF?.rendre?.();
      document.querySelector("[data-action=at-ouvrir]")?.focus();
    }
  });
  document.body.append(dlg);
  return dlg;
}
function dire(texte3) {
  erreur.textContent = texte3 || "";
}
function montrer(...enfants) {
  corps.replaceChildren(...enfants.flat().filter((e) => e !== null && e !== void 0 && e !== false));
}
function taille(large) {
  dlg.classList.toggle("at-large", large);
  if (!large) {
    vue2?.vider();
    vue2 = null;
  }
}
var modeDossier = () => apiDossierDisponible();
function ouvrirATraiter(ctx2, a, { lire: lire8 = false } = {}) {
  ctxF = ctx2;
  acces = a;
  fenetre();
  depart();
  if (!dlg.open) dlg.showModal();
  dlg.querySelector("h2").focus();
  if (lire8 && modeDossier() && acces.racine()) lireDossier();
}
function choisirFichiers() {
  dire("");
  champ2.value = "";
  champ2.click();
}
function depart(info = "") {
  s = { vue: "depart", info, dossierChoisi: s?.dossierChoisi };
  dire("");
  vueDepart();
}
function vueDepart() {
  taille(false);
  const intro = el("p", { classe: "dlg-intro", texte: "L’appli lit vos factures et vous les montre une par une : le document à gauche, la ligne qui lui correspond à droite. Vous vérifiez, puis vous confirmez : rien n’est rattaché sans vous." });
  const info = s.info ? el("p", { classe: "etat pret at-info", role: "status", texte: s.info }) : null;
  if (!modeDossier()) {
    montrer(
      intro,
      info,
      el(
        "ol",
        { classe: "at-etapes" },
        el("li", { texte: "Cliquez sur « Choisir les fichiers »." }),
        el("li", { texte: surTelephone() ? "Touchez chaque facture (PDF ou photo) pour la sélectionner, puis « Ouvrir » ou « OK »." : "Sélectionnez toutes vos factures d’un coup : maintenez la touche Ctrl (Cmd sur Mac) enfoncée en cliquant sur chacune, puis « Ouvrir »." }),
        el("li", { texte: "Pour chaque fichier, vérifiez la ligne proposée, puis « Rattacher »." })
      ),
      el("p", { classe: "note", texte: `PDF ou photos, 10 Mo au plus chacun. Une copie renommée (date, catégorie, libellé) de chaque fichier rattaché ira dans vos téléchargements.${surTelephone() ? "" : " Avec Chrome, Edge ou Opera sur un ordinateur, l’appli peut aussi lire et ranger un dossier de justificatifs."}` }),
      el("div", { classe: "dlg-actions" }, bouton("Annuler", () => dlg.close()), bouton("Choisir les fichiers", choisirFichiers, "bouton plein", { id: "at-choisir" }))
    );
    return;
  }
  const racine2 = acces.racine();
  if (!racine2) {
    montrer(
      intro,
      info,
      el("h3", { classe: "at-titre", texte: "D’abord, votre dossier de justificatifs (une seule fois)" }),
      el("p", { texte: "Vous le créez où vous voulez, avec le nom que vous voulez, ou vous prenez celui que vous avez déjà, même avec des sous-dossiers." }),
      el("p", { classe: "at-consigne", texte: CONSIGNE_CHOIX }),
      el("div", { classe: "dlg-actions" }, bouton("Choisir des fichiers à la place", choisirFichiers, "bouton", { id: "at-choisir" }), bouton("Créer mon dossier de justificatifs", choisirTravail, "bouton plein", { id: "at-travail" }))
    );
    return;
  }
  const accord = acces.perm() === "granted";
  montrer(
    intro,
    info,
    el(
      "ol",
      { classe: "at-etapes" },
      el("li", {}, "Mettez vos factures (PDF ou photos) dans votre dossier ", el("strong", { texte: `« ${racine2.name} »` }), " sur votre ordinateur, avec ou sans sous-dossiers."),
      el("li", { texte: "Cliquez sur « Lire le dossier »." }),
      el("li", { texte: "Pour chaque fichier, vérifiez la ligne proposée, puis « Rattacher ». Vos sous-dossiers restent comme vous les avez rangés ; un fichier posé en haut du dossier est rangé dans un sous-dossier de l’année puis de la catégorie." })
    ),
    accord ? null : el("p", { classe: "note", texte: `Le navigateur va demander l’accès à « ${racine2.name} » : acceptez (« Modifier les fichiers »).` }),
    el(
      "div",
      { classe: "dlg-actions" },
      bouton("Changer de dossier", choisirTravail, "lien-bouton at-changer", { id: "at-travail" }),
      bouton("Choisir des fichiers à la place", choisirFichiers, "bouton", { id: "at-choisir" }),
      bouton("Lire le dossier", lireDossier, "bouton plein", { id: "at-lire" })
    )
  );
}
async function choisirTravail() {
  dire("");
  const r = await acces.choisir();
  if (!dlg.open) return;
  if (r.erreur) {
    dire(r.erreur);
    vueDepart();
    return;
  }
  s.dossierChoisi = true;
  s.info = `C’est prêt : votre dossier de justificatifs est « ${r.racine.name} ». Mettez-y vos factures, puis cliquez sur « Lire le dossier ».`;
  vueDepart();
}
async function lireDossier() {
  dire("");
  const racine2 = acces.racine();
  if (!racine2) return vueDepart();
  if (await acces.autoriser() !== "granted") {
    if (dlg.open) {
      dire(messageAccesRefuse(racine2.name));
      vueDepart();
    }
    return;
  }
  if (!dlg.open) return;
  const d = ctxF.dossier, moi = s, etat6 = el("p", { classe: "at-progres", role: "status", texte: "Lecture du dossier et de ses sous-dossiers…" });
  montrer(etat6);
  let lu;
  try {
    lu = await lireToutLeDossier(racine2, { deja: d.journal.flatMap(fichiersDe), annee: d.annee, avancer: (n) => {
      etat6.textContent = `Lecture du dossier et de ses sous-dossiers : ${s1(n, "fichier trouvé", "fichiers trouvés")}…`;
    } });
  } catch (e) {
    if (s !== moi) return;
    vueDepart();
    dire(`Le dossier « ${racine2.name} » n’a pas pu être lu (${e?.message || e?.name || "erreur"}). A-t-il été déplacé ou renommé ? Cliquez sur « Changer de dossier », ou choisissez les fichiers à la place.`);
    return;
  }
  if (s !== moi) return;
  const notes = [
    lu.rattaches && `${s1(lu.rattaches, "fichier déjà rattaché, pas remontré", "fichiers déjà rattachés, pas remontrés")}.`,
    lu.autresAnnees.length && `${lu.autresAnnees.length > 1 ? "Dossiers" : "Dossier"} ${lu.autresAnnees.map((x) => `« ${x} »`).join(", ")} : ${lu.autresAnnees.length > 1 ? "autres années" : "autre année"}, pas ${lu.autresAnnees.length > 1 ? "lus" : "lu"} (votre déclaration est celle de ${d.annee}).`,
    lu.autres && `${s1(lu.autres, "fichier qui n’est ni un PDF ni une photo, laissé de côté", "fichiers qui ne sont ni des PDF ni des photos, laissés de côté")}.`,
    lu.coupe && "Ce dossier est trop grand : tout n’a pas été lu. Choisissez un dossier qui ne contient que vos justificatifs."
  ].filter(Boolean);
  if (!lu.fichiers.length) {
    vueDepart();
    dire(`${lu.rattaches ? `Tout est déjà rattaché dans « ${racine2.name} »` : `Aucune facture à rattacher dans « ${racine2.name} »`}. ${lu.rattaches ? "" : "Mettez-y vos factures (PDF ou photos), puis cliquez de nouveau sur « Lire le dossier ». "}${notes.join(" ")}${lu.ecartes.length ? ` Pas lus : ${lu.ecartes.slice(0, 5).map((x) => `${x.chemin} (${x.pourquoi})`).join(" ; ")}${lu.ecartes.length > 5 ? "…" : ""}` : ""}`.trim());
    return;
  }
  commencer(lu.fichiers.map((x) => ({ ...x, enPlace: x.chemin.includes("/") ? x.chemin : "" })), "boite", notes, lu.ecartes);
}
async function commencer(entrees, source, notes = [], ecartes = []) {
  dire("");
  taille(false);
  arreterOcr();
  const d = ctxF.dossier, lot = entrees.slice(0, MAX_FICHIERS);
  const moi = s = { vue: "lecture", dossier: d, source, entrees: lot, suite: entrees.slice(MAX_FICHIERS), notes, ecartes, n: 0, occupe: false, garde: 0, creation: null, recherche: "", tout: false, dossierChoisi: s?.dossierChoisi };
  const etat6 = el("p", { classe: "at-progres", role: "status", texte: "Lecture des fichiers…" });
  montrer(etat6);
  for (const [i, e] of lot.entries()) {
    etat6.textContent = `Lecture des fichiers : ${i + 1} sur ${lot.length}…`;
    e.lu = await lirePdf2(e.f);
    if (s !== moi) return;
  }
  if (ctxF.dossier !== d) return depart("Un autre dossier a été ouvert entre-temps : recommencez.");
  const props = proposer2(lot.map((e) => e.f), d, lot.map((e) => e.lu.texte || null));
  lot.forEach((e, i) => {
    e.prop = props[i];
    e.ids = props[i].choix ? [props[i].choix] : [];
    e.fait = null;
    e.enPlace ||= "";
    e.touche = false;
    e.photo = e.prop.statut !== "ignore" && ["sans_texte", "pas_pdf"].includes(e.lu.etat) ? { etape: "attente", part: 0, etat: "" } : null;
  });
  s.vue = "rapprochement";
  aller(0);
  lirePhotos(moi);
}
async function lirePhotos(moi) {
  for (; ; ) {
    const attend = (e2) => e2.photo?.etape === "attente" && !e2.fait, e = attend(moi.entrees[moi.n]) ? moi.entrees[moi.n] : moi.entrees.find(attend);
    if (s !== moi || !e) return;
    e.photo.etape = "encours";
    rafraichir(e);
    const r = await (e.lu.etat === "pas_pdf" ? lireImage : lirePdfScanne)(e.f, { avancer: (part) => {
      e.photo.part = part;
      const x = s === moi && courante() === e && dlg.querySelector("#at-photo-part");
      if (x) x.textContent = `${Math.round(part * 100)} %`;
    } });
    if (s !== moi) return;
    e.photo.etape = "finie";
    e.photo.etat = r.etat;
    if (r.etat === "ok") {
      e.lu = { ...e.lu, texte: MARQUE_IMAGE + r.texte, relus: r.relus };
      if (!e.fait) {
        const p3 = proposer2(moi.entrees.map((x) => x.f), moi.dossier, moi.entrees.map((x) => x.lu.texte || null))[moi.entrees.indexOf(e)];
        if (p3.statut === "sur") {
          p3.statut = "verifier";
          p3.coche = false;
        }
        e.prop = p3;
        if (!e.touche) e.ids = p3.choix ? [p3.choix] : [];
      }
    }
    rafraichir(e);
  }
}
function rafraichir(e) {
  if (s?.vue !== "rapprochement" || courante() !== e || e.fait || s.occupe || !dlg.querySelector("#at-droite")) return;
  if (s.creation) {
    if (s.creation.touchee) return;
    s.creation = { ...depuisFichier(e), choix: s.creation.choix };
  }
  const id = dlg.contains(document.activeElement) ? document.activeElement.id : "";
  panneau(id ? `#${CSS.escape(id)}` : "");
}
var ETIQUETTES2 = { sur: ["Correspond", "ok"], verifier: ["À vérifier", "verif"], aucun: ["À choisir", "neutre"], ignore: ["Pas utilisable", "neutre"], doublon: ["Doublon ?", "verif"] };
var courante = () => s.entrees[s.n];
var restantes = () => s.entrees.filter((e) => !e.fait && e.prop.statut !== "ignore");
var marque = (e) => e.fait ? "✓ " : "";
function prochain() {
  const N = s.entrees.length;
  for (let k2 = 1; k2 <= N; k2++) {
    const i = (s.n + k2) % N, e = s.entrees[i];
    if (!e.fait && e.prop.statut !== "ignore") return i;
  }
  return -1;
}
function aller(i, { entete: entete3 = true } = {}) {
  if (!s || s.occupe) return;
  s.n = i;
  s.creation = null;
  s.recherche = "";
  s.tout = false;
  dire("");
  vueRapprochement();
  if (entete3) dlg.querySelector("#at-titre-fichier")?.focus({ preventScroll: true });
}
function suivant() {
  const i = prochain();
  if (i < 0 || i === s.n && courante().fait) vueFin();
  else aller(i);
}
function vueRapprochement() {
  taille(true);
  const e = courante(), N = s.entrees.length, faits = s.entrees.filter((x) => x.fait).length;
  const sel = el("select", { id: "at-fichier", "aria-label": "Aller à un fichier" }, s.entrees.map((x, i) => el("option", { value: i, texte: `${marque(x)}${i + 1}. ${x.chemin}` })));
  sel.value = String(s.n);
  sel.addEventListener("change", () => aller(Number(sel.value)));
  const barre = el(
    "div",
    { classe: "at-barre" },
    bouton("‹ Précédent", () => aller((s.n + N - 1) % N), "bouton", { id: "at-precedent", disabled: N < 2 }),
    el("div", { classe: "at-ou-suis-je" }, sel, el("span", { classe: "note", role: "status", texte: `Fichier ${s.n + 1} sur ${N} · ${s1(faits, "rattaché", "rattachés")}` })),
    bouton("Suivant ›", () => aller((s.n + 1) % N), "bouton", { id: "at-suivant", disabled: N < 2 }),
    bouton("Terminer", vueFin, "lien-bouton", { id: "at-terminer" })
  );
  const infoDoc = el("p", { classe: "note at-doc-info", role: "status" }), pages = el("div", { classe: "at-pages", id: "at-pages", tabindex: "0", "aria-label": `Document : ${e.nom}` });
  const doc = el(
    "section",
    { classe: "at-doc", "aria-labelledby": "at-titre-fichier" },
    el(
      "div",
      { classe: "at-doc-tete" },
      el("h3", { id: "at-titre-fichier", tabindex: "-1", texte: e.nom }),
      bouton("Agrandir", () => agrandir(e), "bouton petit", { id: "at-agrandir", "aria-label": `Agrandir ${e.nom}` })
    ),
    e.chemin.includes("/") && s.source === "boite" ? el("p", { classe: "note at-doc-chemin", texte: `Dans : ${e.chemin.split("/").slice(0, -1).join(" › ")}` }) : null,
    infoDoc,
    pages
  );
  const droite = el("section", { classe: "at-droite", id: "at-droite", "aria-label": "Ligne de Recettes et dépenses" });
  montrer(barre, el("div", { classe: "at-deux" }, doc, droite, el("div", { classe: "at-pied", id: "at-pied" })));
  panneau();
  vue2?.vider();
  vue2 = visionneuse(pages, (t) => {
    infoDoc.textContent = t;
  }, "Ouvrez-le depuis votre ordinateur pour le vérifier.");
  dessiner2(e, infoDoc);
}
async function dessiner2(e, info) {
  const v = vue2, type = await typeOuvrableSur(e.f).catch(() => null);
  if (v !== vue2) return;
  if (type) await v.montrer(e.nom, new Blob([e.f], { type }));
  else info.textContent = /\.hei[cf]$/i.test(e.nom) ? "Photo d’iPhone (HEIC) : ce navigateur ne sait pas l’afficher. Ouvrez-la depuis votre ordinateur pour la vérifier ; elle peut quand même être rattachée." : "Ce fichier ne peut pas être montré ici (ni PDF, ni image courante). Ouvrez-le depuis votre ordinateur pour le vérifier.";
}
async function agrandir(e) {
  const type = await typeOuvrableSur(e.f).catch(() => null);
  if (!type) {
    dire(`« ${e.nom} » ne peut pas être montré ici.`);
    return;
  }
  const b = new Blob([e.f], { type });
  await montrerApercu(e.nom, b, () => {
    const url = URL.createObjectURL(b), a = el("a", { href: url, target: "_blank", rel: "noopener noreferrer" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
  });
}
function cases2(l) {
  const d = ctxF.dossier, L = fichiersDe(l);
  const c = (nom, valeur2, classe = "") => el("div", { classe: `at-case ${classe}` }, el("dt", { texte: nom }), el("dd", { texte: valeur2 }));
  return el(
    "dl",
    { classe: "at-cases" },
    c("Date", l.date ? dateFr(l.date) : "sans date"),
    c("Prix", montantLigne(l), "at-prix"),
    c("Libellé", l.libelle || "(sans libellé)", "at-tout"),
    c("Catégorie", nomCategorieLigne(d, l) || "à choisir", "at-tout"),
    d.logements.length > 1 ? c("Logement", l.logement ? libelleLogement(d, l.logement) : "à choisir", "at-tout") : null,
    L.length ? c(L.length > 1 ? "Justificatifs déjà joints" : "Justificatif déjà joint", L.map((x) => x.split("/").pop()).join(" + "), "at-tout at-deja") : null
  );
}
var lignesTriees = () => lignesExercice(ctxF.dossier).slice().sort((a, b) => String(a.date || "9999").localeCompare(String(b.date || "9999")));
function panneau(focus = "") {
  const zone2 = dlg.querySelector("#at-droite"), e = courante(), d = ctxF.dossier;
  if (!zone2) return;
  const ligne2 = (id) => d.journal.find((l) => l.id === id);
  e.ids = e.ids.filter(ligne2);
  const poser = (...x) => {
    const L = x.flat().filter(Boolean), pied = L.filter((k2) => k2.classList.contains("at-pied"));
    zone2.replaceChildren(...L.filter((k2) => !pied.includes(k2)));
    dlg.querySelector("#at-pied").replaceChildren(...pied.flatMap((k2) => [...k2.childNodes]));
    if (focus) dlg.querySelector(focus)?.focus();
  };
  if (e.prop.statut === "ignore") return poser(el("p", { classe: "etat a_revoir" }, el("span", { texte: `${e.prop.note} Il ne peut pas être rattaché.` })), el("div", { classe: "at-pied" }, el("div", { classe: "dlg-actions" }, bouton("Fichier suivant", suivant, "bouton plein", { id: "at-passer" }))));
  if (e.fait) return poser(...panneauFait(e, ligne2));
  if (s.creation) return poser(...formulaire2(e));
  const [etiq, genre] = e.ids.length && e.prop.choix !== e.ids[0] ? ["Choisi par vous", "ok"] : ETIQUETTES2[e.ids.length || e.prop.statut !== "verifier" && e.prop.statut !== "sur" ? e.prop.statut : "aucun"];
  const note2 = e.prop.note.replace(/^(Correspond|À vérifier)[\s\u00a0]: ./, (x) => x.at(-1).toUpperCase());
  const lecture = { protege: "Ce PDF est protégé par un mot de passe : l’appli n’a pu lire que son nom.", abime: "Ce PDF est abîmé : l’appli n’a pu lire que son nom.", trop_long: "Ce PDF est trop long à lire : seul son nom a servi." }[e.lu.etat];
  const choisies = e.ids.map((id) => {
    const l = ligne2(id);
    return el("li", { "data-at-choisie": id }, cases2(l), bouton("Ce n’est pas cette ligne", () => {
      e.ids = e.ids.filter((x) => x !== id);
      e.touche = true;
      panneau("#at-recherche");
    }, "lien-bouton", { "aria-label": `Enlever la ligne ${libelleLigne(l)}` }));
  });
  const champRecherche = el("input", { type: "search", id: "at-recherche", maxlength: 100, autocomplete: "off", placeholder: "Libellé, montant, date…", value: s.recherche });
  const liste4 = el("div", { id: "at-autres" });
  const majListe2 = () => liste4.replaceChildren(...autresLignes(e));
  champRecherche.addEventListener("input", () => {
    s.recherche = champRecherche.value;
    s.tout = false;
    majListe2();
  });
  majListe2();
  poser(
    el("p", { classe: "at-statut" }, el("span", { classe: `j-etiquette ${genre}`, texte: etiq }), " ", etiq === "Choisi par vous" ? "" : note2),
    e.homonyme ? el("p", { classe: "note", texte: "Une ligne porte déjà un fichier de ce nom. Est-ce le même document ? Si oui, passez-le." }) : null,
    etatPhoto(e) || (lecture ? el("p", { classe: "note", texte: lecture }) : null),
    e.ids.length ? el("h3", { classe: "at-titre", texte: e.ids.length > 1 ? `Ce fichier sera rattaché à ces ${e.ids.length} lignes` : "Ce fichier sera rattaché à cette ligne" }) : null,
    e.ids.length ? el("ul", { classe: "at-choisies" }, choisies) : null,
    el("div", { classe: "at-nouvelle" }, bouton("+ Ajouter une ligne", () => {
      s.creation = depuisFichier(e);
      panneau("#at-n-date");
    }, "bouton", { id: "at-nouvelle" }), el("span", { classe: "note", texte: "La dépense n’est pas encore dans votre tableau ? Créez-la ici, avec ce fichier." })),
    el("div", { classe: "champ at-chercher" }, el("label", { for: "at-recherche", texte: e.ids.length ? "Ce fichier vaut aussi pour une autre ligne ?" : "Choisissez la ligne" }), champRecherche),
    liste4,
    piedRattacher(e)
  );
}
function etatPhoto(e) {
  const p3 = e.photo;
  if (!p3) return null;
  const quoi = e.lu.etat === "pas_pdf" ? "la photo" : "la page scannée";
  if (p3.etape !== "finie") return el("p", { classe: "note at-photo", role: "status" }, p3.etape === "encours" ? `L’appli lit ${quoi}, ici, sur votre appareil : ` : `L’appli va lire ${quoi} (quelques secondes). `, p3.etape === "encours" ? el("span", { id: "at-photo-part", texte: `${Math.round(p3.part * 100)} %` }) : null, " Vous pouvez déjà choisir la ligne.");
  return el("p", { classe: "note at-photo" }, {
    ok: "Texte lu sur une image : un chiffre peut être faux. Comparez le prix et la date avec le document.",
    illisible: `L’appli n’a pas réussi à lire ${quoi} (floue, sombre ou trop petite) : seul son nom a servi.`,
    pas_lisible_ici: "Photo d’iPhone (HEIC) : ce navigateur ne sait pas l’ouvrir, seul son nom a servi. Sur l’iPhone, choisissez Réglages, Appareil photo, Formats, « Le plus compatible » pour les prochaines.",
    trop_long: `La lecture de ${quoi} a été trop longue : seul son nom a servi.`,
    panne: `Le lecteur de photos n’a pas pu démarrer (pas d’Internet la première fois ?) : seul le nom du fichier a servi.`
  }[p3.etat]);
}
function autresLignes(e) {
  const toutes = lignesTriees().filter((l) => !e.ids.includes(l.id)), parId2 = new Map(toutes.map((l) => [l.id, l]));
  const d = ctxF.dossier, q = sansAccents4(s.recherche.trim()), tout = s.tout;
  const proches = e.prop.candidats.map((c) => parId2.get(c.id)).filter(Boolean);
  const texte3 = (l) => sansAccents4([l.libelle, nomCategorieLigne(d, l), dateFr(l.date), montantLigne(l), typeof l.montant === "number" ? nombrePourSaisie(l.montant) : "", l.remarque].join(" ")).replace(/[\u00a0\u202f]/g, " ");
  const trouvees = q ? toutes.filter((l) => q.split(/\s+/).every((m) => texte3(l).includes(m))) : tout ? toutes : proches;
  const rang = (l) => el("li", {}, el(
    "button",
    { type: "button", classe: "at-ligne", "data-at-ligne": l.id, "aria-label": `${e.ids.length ? "Ajouter aussi" : "Choisir"} la ligne ${libelleLigne(l)}`, onclick: () => {
      e.ids.push(l.id);
      e.touche = true;
      s.recherche = "";
      s.tout = false;
      panneau("#at-rattacher");
    } },
    el("span", { classe: "at-l-date", texte: l.date ? dateFr(l.date) : "sans date" }),
    el("span", { classe: "at-l-prix", texte: montantLigne(l) }),
    el("span", { classe: "at-l-lib" }, el("strong", { texte: l.libelle || "(sans libellé)" }), el("small", { texte: [nomCategorieLigne(d, l) || "sans catégorie", fichiersDe(l).length ? `${s1(fichiersDe(l).length, "justificatif")} déjà` : ""].filter(Boolean).join(" · ") }))
  ));
  const titre = q ? trouvees.length ? `${s1(trouvees.length, "ligne trouvée", "lignes trouvées")}` : "Aucune ligne ne correspond à votre recherche." : tout ? `Toutes les lignes (${toutes.length})` : proches.length ? "Lignes qui ressemblent à ce fichier" : "";
  return [
    titre ? el("p", { classe: "note at-liste-titre", role: "status", texte: titre }) : null,
    trouvees.length ? el("ul", { classe: "at-lignes" }, trouvees.slice(0, LISTE_MAX).map(rang)) : null,
    trouvees.length > LISTE_MAX ? el("p", { classe: "note", texte: `Les ${LISTE_MAX} premières seulement : précisez la recherche.` }) : null,
    !q && !tout && toutes.length > proches.length ? bouton(`Voir toutes les lignes (${toutes.length})`, () => {
      s.tout = true;
      s.recherche = "";
      panneau(".at-ligne");
    }, "lien-bouton", { id: "at-toutes" }) : null
  ].filter(Boolean);
}
var rangement = () => s.forcerTelechargement || !modeDossier() || !acces.racine() ? "telechargements" : "dossier";
function piedRattacher(e) {
  const ou = e.enPlace ? "Ce fichier reste où il est." : rangement() === "dossier" ? `Il sera rangé dans « ${acces.racine().name} », par année puis catégorie${s.source === "boite" ? "" : " ; l’original reste où il est"}.` : "Une copie renommée ira dans vos téléchargements.";
  const b = bouton(e.ids.length > 1 ? `Rattacher aux ${e.ids.length} lignes` : "Rattacher", () => rattacher(e), "bouton plein", { id: "at-rattacher", "aria-disabled": e.ids.length ? null : "true" });
  return el("div", { classe: "at-pied" }, el("p", { classe: "note at-ou", texte: ou }), el("div", { classe: "dlg-actions" }, bouton("Passer", suivant, "bouton", { id: "at-passer" }), b));
}
function panneauFait(e, ligne2) {
  const L = e.fait.ids.map(ligne2).filter(Boolean);
  return [
    el("p", { classe: "etat pret at-info", role: "status", texte: `Rattaché à ${s1(L.length, "ligne")}.${e.fait.propagees ? ` Il vaut aussi pour ${s1(e.fait.propagees, "autre échéance", "autres échéances")} de la même récurrence.` : ""}` }),
    e.fait.pleines.length ? el("p", { classe: "at-alerte", texte: `Pas ajouté à ${e.fait.pleines.map(ligne2).filter(Boolean).map(libelleLigne).join(" ; ")} : déjà ${MAX_PIECES} justificatifs, le maximum.` }) : null,
    el("ul", { classe: "at-choisies" }, L.map((l) => el("li", {}, cases2(l)))),
    el("p", { classe: "note j-chemin", texte: e.fait.chemin }),
    el("div", { classe: "at-pied" }, el(
      "div",
      { classe: "dlg-actions" },
      bouton(e.fait.nouvelle ? "Annuler, et retirer la ligne ajoutée" : "Annuler ce rattachement", () => detacher(e), "bouton", { id: "at-detacher" }),
      bouton(restantes().length ? "Fichier suivant" : "Terminer", suivant, "bouton plein", { id: "at-passer" })
    ))
  ];
}
function detacher(e) {
  const d = ctxF.dossier, { chemin, avant, nouvelle } = e.fait;
  if (d !== s.dossier) return;
  for (const l of [...d.journal]) {
    if (!fichiersDe(l).includes(chemin)) continue;
    const [premier, autres] = avant.lignes.get(l.id) || [""];
    if (fichiersDe({ justificatif: premier, autresPieces: autres }).includes(chemin)) continue;
    retirerPiece(l, chemin);
    if (l.id === nouvelle && !fichiersDe(l).length) d.journal.splice(d.journal.indexOf(l), 1);
    else if (!l.justificatif && premier) l.justificatif = premier;
  }
  for (const r of d.recurrences || []) if (r.lien === chemin) r.lien = avant.liens.get(r.id) || "";
  e.ids = e.fait.ids.filter((id) => d.journal.some((l) => l.id === id));
  e.enPlace = chemin;
  e.fait = null;
  ctxF.changer();
  vueRapprochement();
  dlg.querySelector(e.ids.length ? "#at-rattacher" : "#at-nouvelle")?.focus();
}
function depuisFichier(e) {
  const d = ctxF.dossier, lu = indices(e.nom, e.lu.texte || "", d.annee), an2 = String(d.annee);
  const dates = lu.dates.filter((x) => x.iso.startsWith(an2)), m = lu.montants.find((x) => x.sur && (!e.lu.relus || e.lu.relus.includes(Math.round(x.valeur * 100)))), j = dates.find((x) => x.sur);
  return { date: j?.iso || "", montant: m ? nombrePourSaisie(m.valeur) : "", libelle: lu.libelle || "", choix: "", logement: d.logements.length > 1 ? "" : d.logements[0].id, montants: lu.montants, dates, horsAnnee: lu.dates.length > 0 && !dates.length ? lu.dates[0].iso : "" };
}
function formulaire2(e) {
  const c = s.creation, d = ctxF.dossier;
  const entree = (id, nom, attrs, cle3) => {
    const x = el("input", { id, value: c[cle3], ...attrs });
    x.addEventListener("input", () => {
      c[cle3] = x.value;
      c.touchee = true;
    });
    x.addEventListener("change", () => {
      c[cle3] = x.value;
    });
    return el("div", { classe: "champ" }, el("label", { for: id, texte: nom }), x);
  };
  const puces = (liste4, texte3, cle3, valeur2, id) => liste4.length ? el("p", { classe: "at-puces" }, el("span", { classe: "note", texte: "Lu dans le fichier : " }), liste4.slice(0, 5).map((x) => bouton(texte3(x), () => {
    c[cle3] = valeur2(x);
    c.touchee = true;
    const i = dlg.querySelector(id);
    i.value = c[cle3];
    i.focus();
  }, "bouton petit"))) : null;
  const cat = el(
    "select",
    { id: "at-n-cat" },
    el("option", { value: "", texte: "Choisir…" }),
    d.categoriesPerso?.length ? el("optgroup", { label: "Vos catégories" }, d.categoriesPerso.map((p3) => el("option", { value: valeurPerso(p3.id), texte: p3.nom }))) : null,
    [["charge", "Dépenses"], ["produit", "Recettes"], ["immobilisation", "Achat amortissable"], ["fiscal", "Fonds ALUR"], ["hors_resultat", "Hors résultat"]].map(([t, nom]) => el("optgroup", { label: nom }, CATEGORIES.filter((x) => x.type === t).map((x) => el("option", { value: x.id, texte: x.label }))))
  );
  const aide = el("p", { classe: "note", id: "at-n-aide" });
  const majAide = () => {
    const { categorie } = lireChoix(d, c.choix);
    aide.textContent = CAT[categorie]?.aide || "";
  };
  cat.value = c.choix;
  majAide();
  cat.addEventListener("change", () => {
    c.choix = cat.value;
    majAide();
  });
  let lg = null;
  if (d.logements.length > 1) {
    const x = el("select", { id: "at-n-logement" }, el("option", { value: "", texte: "Choisir…" }), d.logements.map((l) => el("option", { value: l.id, texte: libelleLogement(d, l.id) })));
    x.value = c.logement;
    x.addEventListener("change", () => {
      c.logement = x.value;
    });
    lg = el("div", { classe: "champ" }, el("label", { for: "at-n-logement", texte: "Logement" }), x);
  }
  return [
    el("h3", { classe: "at-titre", texte: "Nouvelle ligne, avec ce fichier" }),
    e.photo?.etape === "encours" || e.photo?.etape === "attente" ? etatPhoto(e) : el("p", { classe: "note", texte: e.photo?.etat === "ok" ? "Lu sur une photo : un chiffre peut être faux. Vérifiez chaque case sur le document." : "Vérifiez chaque case sur le document." }),
    el(
      "div",
      { classe: "at-formulaire" },
      entree("at-n-date", `Date du paiement (en ${d.annee})`, { type: "date", min: `${d.annee}-01-01`, max: `${d.annee}-12-31` }, "date"),
      puces(c.dates, (x) => `${dateFr(x.iso)}${x.quoi ? ` (${x.quoi})` : ""}`, "date", (x) => x.iso, "#at-n-date"),
      c.horsAnnee ? el("p", { classe: "note", texte: `Le fichier porte la date du ${dateFr(c.horsAnnee)}, hors de ${d.annee}. Seules les sommes payées en ${d.annee} se notent ici.` }) : null,
      entree("at-n-montant", "Prix (€)", { classe: "nombre", inputmode: "decimal", autocomplete: "off", maxlength: 14 }, "montant"),
      puces(c.montants, (x) => `${euros(x.valeur, 2)}${x.quoi ? ` (${x.quoi})` : ""}`, "montant", (x) => nombrePourSaisie(x.valeur), "#at-n-montant"),
      entree("at-n-libelle", "Libellé", { maxlength: 200, autocomplete: "off", placeholder: "Plombier, fuite évier" }, "libelle"),
      el("div", { classe: "champ" }, el("label", { for: "at-n-cat", texte: "Catégorie" }), cat),
      aide,
      lg
    ),
    e.ids.length ? el("p", { classe: "note", texte: `Le fichier sera aussi rattaché à : ${e.ids.map((id) => libelleLigne(d.journal.find((l) => l.id === id))).join(" ; ")}.` }) : null,
    el("div", { classe: "at-pied" }, el(
      "div",
      { classe: "dlg-actions" },
      bouton("Annuler", () => {
        s.creation = null;
        dire("");
        panneau("#at-nouvelle");
      }, "bouton", { id: "at-n-annuler" }),
      bouton("Ajouter la ligne et rattacher", () => creer(e), "bouton plein", { id: "at-n-creer" })
    ))
  ];
}
function creer(e) {
  if (s.occupe || performance.now() < s.garde) return;
  const c = s.creation, d = ctxF.dossier, m = lireNombre(c.montant), { categorie, perso } = lireChoix(d, c.choix);
  const faute = !/^\d{4}-\d{2}-\d{2}$/.test(c.date) ? ["Indiquez la date du paiement.", "#at-n-date"] : !c.date.startsWith(String(d.annee)) ? [`Cette date n’est pas en ${d.annee} : seules les sommes payées dans l’année se notent ici.`, "#at-n-date"] : typeof m !== "number" || m === 0 ? ["Indiquez le prix, par exemple 120,50.", "#at-n-montant"] : !CAT[categorie] ? ["Choisissez la catégorie.", "#at-n-cat"] : d.logements.length > 1 && !d.logements.some((l) => l.id === c.logement) ? ["Choisissez le logement.", "#at-n-logement"] : null;
  if (faute) {
    dire(faute[0]);
    dlg.querySelector(faute[1])?.focus();
    return;
  }
  rattacher(e, { id: ctxF.uid(), date: c.date, libelle: c.libelle.trim().slice(0, 200) || d.categoriesPerso?.find((p3) => p3.id === perso)?.nom || CAT[categorie].label, categorie, montant: m, justificatif: "", remarque: "", logement: c.logement || d.logements[0].id, ...perso ? { perso } : {} });
}
var photographier = (d) => ({ lignes: new Map(d.journal.map((l) => [l.id, [l.justificatif, l.autresPieces]])), liens: new Map((d.recurrences || []).map((r) => [r.id, r.lien])) });
async function rattacher(e, nouvelle = null) {
  const moi = s;
  if (!moi || moi.occupe || performance.now() < moi.garde) return;
  moi.occupe = true;
  let fini = false;
  try {
    fini = await ranger(e, nouvelle, moi);
  } finally {
    moi.occupe = false;
  }
  if (!fini) return;
  if (s !== moi) {
    ctxF.toast(`« ${e.nom} » est rattaché.`, { duree: 5e3 });
    return;
  }
  moi.creation = null;
  const reste = prochain();
  if (reste < 0) return vueFin();
  aller(reste);
  moi.garde = performance.now() + 700;
}
async function ranger(e, nouvelle, moi) {
  const d = ctxF.dossier;
  if (d !== moi.dossier) {
    dire("Un autre dossier a été ouvert entre-temps : rien n’a été rattaché. Fermez cette fenêtre et recommencez.");
    return false;
  }
  const ids = [...e.ids, ...nouvelle ? [nouvelle.id] : []];
  if (!ids.length) {
    dire("Choisissez d’abord la ligne, ou ajoutez-en une.");
    dlg.querySelector("#at-recherche")?.focus();
    return false;
  }
  dire("");
  const ou = rangement(), racine2 = acces.racine();
  if (!e.enPlace && ou === "dossier" && await acces.autoriser() !== "granted") {
    if (s !== moi) return false;
    dire(messageAccesRefuse(racine2.name));
    erreur.append(" ", bouton("Mettre les copies dans mes téléchargements à la place", () => {
      s.forcerTelechargement = true;
      dire("");
      panneau("#at-rattacher");
    }, "bouton", { id: "at-vers-telechargements" }));
    return false;
  }
  const premiere = e.ids.length ? d.journal.find((l) => l.id === e.ids[0]) : nouvelle;
  if (s !== moi || ctxF.dossier !== d || !premiere) return false;
  let chemin = e.enPlace, original = true;
  try {
    if (!chemin) {
      const { dossiers, nom } = cheminJustificatif(d.annee, premiere, e.nom, e.f.type, ids.length - 1);
      if (ou === "dossier") {
        chemin = await copierDansDossier(racine2, dossiers, nom, e.f);
        if (moi.source === "boite") try {
          await e.dir.removeEntry(e.nom);
        } catch {
          original = false;
        }
      } else {
        chemin = nomLibre(nom, nomsPris(d));
        telechargerCopie(e.f, chemin);
        await pause(300);
      }
    }
  } catch (x) {
    dire(`« ${e.nom} » n’a pas pu être rangé (${x?.message || x?.name || "erreur"}) : rien n’a été rattaché.`);
    return false;
  }
  e.enPlace = chemin;
  if (ctxF.dossier !== d) {
    dire(`Un autre dossier a été ouvert entre-temps : ce fichier n’a pas été rattaché.${ou === "dossier" ? ` Il est rangé ici : ${chemin}.` : ""}`);
    return false;
  }
  const avant = photographier(d);
  if (nouvelle) d.journal.push(nouvelle);
  const r = appliquerJustificatif(d, ids, chemin, { periode: true });
  if (!r.faites.length) {
    dire(`${ids.length > 1 ? "Ces lignes ont" : "Cette ligne a"} déjà ${MAX_PIECES} justificatifs, le maximum : retirez-en un d’abord, dans Recettes et dépenses.`);
    return false;
  }
  e.ids = r.faites;
  e.fait = { chemin, ids: r.faites, pleines: r.pleines, propagees: r.propagees, original, nouvelle: nouvelle?.id || "", avant };
  ctxF.changer();
  return true;
}
function vueFin() {
  dire("");
  taille(false);
  const d = ctxF.dossier, faits = s.entrees.filter((e) => e.fait), restent = restantes(), ligne2 = (id) => d.journal.find((l) => l.id === id);
  const gardes = faits.filter((e) => e.fait.original === false);
  montrer(
    el("p", { classe: "etat pret at-info", role: "status", texte: faits.length ? `${faits.length > 1 ? `${faits.length} justificatifs rattachés` : "1 justificatif rattaché"}.` : "Aucun justificatif n’a été rattaché." }),
    faits.length ? el("ul", { classe: "at-liste at-faits" }, faits.map((e) => el("li", {}, el("strong", { texte: e.nom }), ` → ${e.fait.ids.map(ligne2).filter(Boolean).map(libelleLigne).join(" ; ")}`, e.fait.nouvelle ? " (ligne ajoutée)" : "", e.fait.pleines.length ? ` (pas sur ${s1(e.fait.pleines.length, "autre ligne, déjà pleine", "autres lignes, déjà pleines")})` : "", " ", bouton("Revoir", () => aller(s.entrees.indexOf(e)), "lien-bouton", { "aria-label": `Revoir ${e.nom}` })))) : null,
    gardes.length ? el("p", { classe: "at-alerte", texte: `L’original est resté en haut de « ${acces.racine()?.name} », supprimez-le vous-même : ${gardes.map((e) => e.nom).join(", ")}.` }) : null,
    restent.length ? el("p", {}, `${s1(restent.length, "fichier n’est pas encore rattaché", "fichiers ne sont pas encore rattachés")}. Vous les retrouverez la prochaine fois. `, bouton("Les revoir maintenant", () => {
      s.n = s.entrees.indexOf(restent[0]);
      aller(s.n);
    }, "lien-bouton", { id: "at-revoir" })) : null,
    s.suite.length ? el("p", {}, `Il y a encore ${s1(s.suite.length, "fichier")} à lire dans ce dossier. `, bouton("Lire la suite", () => commencer(s.suite, s.source, s.notes, s.ecartes), "bouton", { id: "at-lire-suite" })) : null,
    s.ecartes.length ? el("div", {}, el("p", { classe: "at-alerte", texte: "Pas lus :" }), el("ul", { classe: "at-liste" }, s.ecartes.slice(0, 50).map((x) => el("li", {}, el("strong", { texte: x.chemin }), ` : ${x.pourquoi}.`)))) : null,
    s.notes.map((t) => el("p", { classe: "note", texte: t })),
    faits.length ? el("p", { classe: "note", texte: "Pensez à enregistrer votre dossier (la disquette, en haut à droite)." }) : null,
    el("div", { classe: "dlg-actions" }, bouton("Rattacher d’autres justificatifs", () => depart(), "bouton"), bouton("Fermer", () => dlg.close(), "bouton plein", { id: "at-fermer" }))
  );
  dlg.querySelector("h2").focus();
}

// site/js/confirmer.js
function confirmer({ titre, intro = "", lignes: lignes4 = [], note: note2 = "", oui, non = "Annuler", danger = false }) {
  const el3 = (tag, classe, texte3) => {
    const x2 = document.createElement(tag);
    if (classe) x2.className = classe;
    if (texte3 !== void 0) x2.textContent = texte3;
    return x2;
  };
  const dlg5 = el3("dialog", "dlg-enreg dlg-confirmer");
  const id = `t-confirmer-${Date.now().toString(36)}`;
  dlg5.setAttribute("aria-labelledby", id);
  const tete3 = el3("div", "dlg-tete"), h = el3("h2", "", titre), x = el3("button", "dlg-fermer", "✕");
  h.id = id;
  h.tabIndex = -1;
  x.type = "button";
  x.setAttribute("aria-label", "Fermer sans rien changer");
  tete3.append(h, x);
  dlg5.append(tete3);
  if (intro) dlg5.append(el3("p", "dlg-intro", intro));
  if (lignes4.length) {
    const dl = el3("dl", "confirmer-lignes");
    for (const [k2, v] of lignes4) dl.append(el3("dt", "", k2), el3("dd", "", v || "—"));
    dlg5.append(dl);
  }
  if (note2) dlg5.append(el3("p", "note", note2));
  const actions = el3("div", "dlg-actions"), bNon = el3("button", "bouton", non), bOui = el3("button", danger ? "bouton rouge" : "bouton citron", oui);
  bNon.type = bOui.type = "button";
  actions.append(bNon, bOui);
  dlg5.append(actions);
  document.body.append(dlg5);
  return new Promise((fin) => {
    let reponse = false;
    x.addEventListener("click", () => dlg5.close());
    bNon.addEventListener("click", () => dlg5.close());
    bOui.addEventListener("click", () => {
      reponse = true;
      dlg5.close();
    });
    dlg5.addEventListener("close", () => {
      dlg5.remove();
      fin(reponse);
    });
    dlg5.showModal();
    (danger ? bNon : bOui).focus();
  });
}

// site/js/vues/justificatifs.js
var etat = {
  fichier: null,
  // File choisi
  coches: /* @__PURE__ */ new Set(),
  // ids des lignes cochées, dans l'ordre où elles ont été cochées
  recherche: "",
  sansSeulement: false,
  periode: true,
  racine: null,
  // FileSystemDirectoryHandle du dossier « Justificatifs »
  perm: "denied",
  // 'granted' | 'prompt' | 'denied'
  enCours: false,
  dernier: null,
  // { chemin, lignes, propagees, recurrences, repli }
  aide: "",
  // pourquoi le choix du dossier de travail n'a pas abouti, et quoi faire
  lmnpIci: null
  // le fichier .lmnp ouvert est-il dans le dossier de travail ? (null : pas encore vérifié)
};
var ctxCourant = null;
var TYPES_ACCEPTES = "application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.heic";
var nomCat = (id) => CAT[id] ? CAT[id].label : "Sans catégorie";
var taille2 = (o) => o < 1048576 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / 1048576).toFixed(1).replace(".", ",")} Mo`;
var montant = (m) => typeof m === "number" ? euros(m, 2) : "—";
function ouvrirOnglet(url) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.append(a);
  a.click();
  a.remove();
}
function lignesTriees2(d) {
  return [...d.journal].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
}
function idsCoches(d) {
  const existants = new Set(d.journal.map((l) => l.id));
  for (const id of etat.coches) if (!existants.has(id)) etat.coches.delete(id);
  return [...etat.coches];
}
function etatJustif(l) {
  if (!l.justificatif) return l.enMain === true ? '<span class="j-etiquette neutre">Gardé chez vous</span>' : '<span class="j-etiquette manque">Sans justificatif</span>';
  if (l.justificatif === SANS_JUSTIF3) return `<span class="j-etiquette neutre">${esc(SANS_JUSTIF3)}</span>`;
  const L = fichiersDe(l);
  return `<span class="j-etiquette ok">${L.length > 1 ? `${L.length} joints` : "Joint"}</span> <span class="j-chemin">${esc(L.map((c) => c.split("/").pop()).join(" + "))}</span>`;
}
function listeLignes(ctx2) {
  const d = ctx2.dossier;
  const q = etat.recherche.trim().toLowerCase();
  const lignes4 = lignesTriees2(d).filter((l) => {
    if (etat.coches.has(l.id)) return true;
    if (etat.sansSeulement && aUnFichier(l)) return false;
    if (!q) return true;
    const texte3 = [l.libelle, nomCat(l.categorie), dateFr(l.date), l.date, montant(l.montant), l.remarque].join(" ").toLowerCase();
    return texte3.includes(q);
  });
  if (!d.journal.length) return '<p class="vide">Le journal est vide. Saisissez d’abord vos lignes à l’étape 5.</p>';
  if (!lignes4.length) return '<p class="vide">Aucune ligne ne correspond à votre recherche.</p>';
  return `<ul class="j-lignes" aria-label="Lignes du journal">${lignes4.map((l) => {
    const id = "jc-" + esc(l.id);
    const coche = etat.coches.has(l.id);
    return `<li class="${coche ? "cochee" : ""}"><input type="checkbox" id="${id}" data-jcoche="${esc(l.id)}" ${coche ? "checked" : ""}>
      <label for="${id}"><span class="j-date">${esc(dateFr(l.date) || "sans date")}</span>
      <span class="j-lib"><strong>${esc(l.libelle || "(sans libellé)")}</strong><small>${esc(nomCat(l.categorie))}</small></span>
      <span class="j-mt">${montant(l.montant)}</span>
      <span class="j-etat">${etatJustif(l)}</span></label></li>`;
  }).join("")}</ul>`;
}
function resume(ctx2) {
  const d = ctx2.dossier;
  const ids = idsCoches(d);
  const lignes4 = ids.map((id) => d.journal.find((l) => l.id === id));
  const parts = [];
  if (!etat.fichier) parts.push("<p>1. Choisissez le fichier.</p>");
  if (!ids.length) parts.push("<p>2. Cochez au moins une ligne du journal.</p>");
  if (etat.fichier && ids.length) {
    const { chemin, nom } = cheminJustificatif(d.annee, lignes4[0], etat.fichier.name, etat.fichier.type, lignes4.length - 1);
    parts.push(apiDossierDisponible() ? `<p>Il sera copié dans votre dossier ${etat.racine ? `« ${esc(etat.racine.name)} »` : "des justificatifs"}, sous le nom :</p><p class="j-chemin-long">${esc(chemin)}</p>` : `<p>Une copie ira dans vos téléchargements, sous le nom :</p><p class="j-chemin-long">${esc(nom)}</p>`);
  }
  const deja = lignes4.filter(aUnFichier).length;
  if (deja) parts.push(`<p class="note">${deja > 1 ? `${deja} lignes cochées ont` : "1 ligne cochée a"} déjà un justificatif : celui-ci s’ajoutera à la suite.</p>`);
  const recs = recurrencesPeriode(d, ids);
  const option = recs.length ? `<div class="j-option"><input type="checkbox" id="j-periode" ${etat.periode ? "checked" : ""}>
      <label for="j-periode"><strong>Justificatif pour la période.</strong> Le rattacher aussi à toutes les échéances sans justificatif de ${recs.map((r) => `« ${esc(r.libelle || r.id)} »`).join(", ")}, y compris celles générées plus tard dans l’année.</label></div>` : "";
  return `<p class="j-compte"><strong>${ids.length}</strong> ${ids.length > 1 ? "lignes cochées" : "ligne cochée"}</p>${parts.join("")}${option}
    <button type="button" class="bouton plein" data-action="j-joindre" ${etat.enCours ? 'aria-disabled="true"' : ""}>${etat.enCours ? "Copie en cours…" : "Joindre le justificatif"}</button>`;
}
function boutonDossier() {
  return `<button type="button" class="bouton" data-action="at-ouvrir">${libelleATraiter()}</button>`;
}
function libelleATraiter() {
  return apiDossierDisponible() && etat.racine ? `Lire le dossier « ${esc(etat.racine.name)} »` : "Rattacher des justificatifs";
}
var accesTravail = (ctx2) => ({
  racine: () => etat.racine,
  perm: () => etat.perm,
  autoriser: async () => {
    etat.perm = await permission(etat.racine, true);
    return etat.perm;
  },
  choisir: () => choisirDossier(ctx2, { muet: true })
});
function carteDossier() {
  if (!apiDossierDisponible()) {
    return `<section class="carte"><div class="carte-tete"><h2>Où sont rangés vos justificatifs</h2></div><div class="carte-corps">
      <p>À chaque pièce jointe, une copie va dans les <strong>téléchargements</strong> de votre ${surTelephone() ? "téléphone" : "ordinateur"}, avec un nom clair : date, catégorie, libellé. Ce nom s’inscrit dans la ligne du journal.</p>
      <p class="note">Gardez ces copies 6 ans : mettez-les de temps en temps dans un dossier à vous. ${surTelephone() ? "Sur un téléphone, le navigateur ne laisse pas l’appli les ranger ni les rouvrir. Chrome, Edge et Opera le permettent sur un ordinateur." : "Avec Chrome, Edge ou Opera, l’appli les range elle-même dans un dossier de justificatifs et sait les rouvrir."}</p></div></section>`;
  }
  const aide = etat.aide ? `<p class="nl-erreur j-aide" role="alert">${esc(etat.aide)}</p>` : "";
  let corps2;
  if (!etat.racine) {
    corps2 = `<p>Créez une fois pour toutes votre dossier de justificatifs, où vous voulez sur votre ordinateur et avec le nom que vous voulez. Vous y déposez vos factures ; l’appli les lit et les y range, par année puis par catégorie.</p>
      <p class="j-consigne">${esc(CONSIGNE_CHOIX)}</p>${aide}
      <button type="button" class="bouton plein" data-action="j-choisir-dossier">Créer mon dossier de justificatifs</button>`;
  } else if (etat.perm !== "granted") {
    corps2 = `<p>Dossier de justificatifs : <strong>« ${esc(etat.racine.name)} »</strong>. Le navigateur demande votre accord à chaque nouvelle visite : cliquez, puis acceptez (« Modifier les fichiers »).</p>${aide}
      <div class="j-boutons"><button type="button" class="bouton plein" data-action="j-autoriser">Autoriser l’accès à ce dossier</button>
      <button type="button" class="bouton" data-action="j-choisir-dossier">Choisir un autre dossier</button></div>`;
  } else {
    const lmnp = !choixEmplacementPossible() ? "" : etat.lmnpIci ? `<p class="j-ok">Votre fichier ${esc(store.nomFichier || "")} est aussi dans ce dossier.</p>` : `<p class="note">Votre fichier .lmnp ${store.fichier ? `(${esc(store.nomFichier || "")}) est ailleurs` : "n’est pas encore enregistré ici"}. Tout au même endroit, c’est plus simple à sauvegarder :</p>
        <button type="button" class="bouton" data-action="j-lmnp-ici">Enregistrer aussi mon fichier .lmnp dans ce dossier</button>`;
    corps2 = `<p class="j-ok">Dossier de justificatifs : <strong>« ${esc(etat.racine.name)} »</strong>, accessible.</p>
      <ul class="j-contenu"><li><strong>Vos sous-dossiers</strong> : lus eux aussi. L’appli ne déplace pas ce que vous y avez rangé.</li>
      <li><strong>En haut du dossier</strong> : déposez-y vos factures en vrac. Une fois rattachées, l’appli les range dans un sous-dossier de l’année, puis de la catégorie.</li>
      <li><strong>Une autre année</strong> : un dossier « ${Number(store.dossier.annee) - 1} », par exemple, n’est pas lu.</li></ul>
      ${lmnp}${aide}
      <p class="note">Pensez à sauvegarder ce dossier (clé USB, cloud) avec votre fichier .lmnp.</p>
      <button type="button" class="bouton" data-action="j-choisir-dossier">Choisir un autre dossier</button>`;
  }
  return `<section class="carte"><div class="carte-tete"><h2>Votre dossier de justificatifs</h2></div><div class="carte-corps">${corps2}</div></section>`;
}
function carteATraiter() {
  const ou = apiDossierDisponible() ? etat.racine ? `Mettez vos factures dans « ${esc(etat.racine.name)} », puis cliquez ici : l’appli lit le dossier et ses sous-dossiers.` : "La fenêtre vous guide pour créer votre dossier de justificatifs, ou pour choisir les fichiers directement." : "Choisissez toutes vos factures d’un coup (PDF ou photos).";
  return `<section class="carte"><div class="carte-tete"><h2>Plusieurs justificatifs d’un coup</h2></div><div class="carte-corps">
    <p>${ou} Chaque document s’affiche à gauche, la ligne qui lui correspond à droite ; vous vérifiez, puis vous confirmez.</p>
    <button type="button" class="bouton plein" data-action="at-ouvrir">${libelleATraiter()}</button></div></section>`;
}
function carteDernier() {
  const r = etat.dernier;
  if (!r) return "";
  const extra = r.propagees ? ` et à ${pl(r.propagees, "autre échéance", "autres échéances")} de ${r.recurrences.map((x) => `« ${esc(x)} »`).join(", ")}` : "";
  return `<div class="etat pret j-dernier" role="status"><span>Justificatif joint à ${pl(r.lignes, "ligne", "lignes")}${extra}${r.repli ? ", copie dans vos téléchargements" : ""} : ${esc(r.chemin)}. Pensez à enregistrer votre dossier.</span>
    ${!r.repli ? `<button type="button" class="bouton petit" data-action="j-ouvrir" data-chemin="${esc(r.chemin)}">Ouvrir</button>` : ""}</div>`;
}
function boutonOuvrir(l, chemin) {
  const lien = lienExterne(chemin);
  if (lien) {
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" data-chemin="${esc(chemin)}" title="Lien vers le site ${esc(lien.hote)}" aria-label="Ouvrir le lien vers le site ${esc(lien.hote)}, justificatif de ${esc(l.libelle || "cette ligne")}">Lien</button>`;
  }
  if (apiDossierDisponible()) {
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" data-chemin="${esc(chemin)}" aria-label="Ouvrir le justificatif de ${esc(l.libelle || "cette ligne")}">Ouvrir</button>`;
  }
  return "";
}
function carteSans(ctx2) {
  const d = ctx2.dossier;
  const sans = lignesSansJustificatif(d);
  const parRec = d.journal.filter((l) => l.justificatif === SANS_JUSTIF3).length;
  const corps2 = sans.length ? `<div class="defile"><table class="grille fige-libelle"><thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Catégorie</th><th scope="col" class="num">Montant</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
      ${sans.map((l) => `<tr><td>${esc(dateFr(l.date) || "—")}</td><td>${esc(l.libelle || "(sans libellé)")}</td><td>${esc(nomCat(l.categorie))}</td><td class="num">${montant(l.montant)}</td>
        <td><button type="button" class="bouton petit" data-action="j-preparer" data-ligne="${esc(l.id)}" aria-label="Joindre un justificatif à ${esc(l.libelle || "cette ligne")}">Joindre</button> ${caseJeLai(l)}</td></tr>`).join("")}
      </tbody></table></div>` : '<p class="vide">Toutes les lignes de l’exercice ont un justificatif.</p>';
  return `<section class="carte" id="j-sans"><div class="carte-tete"><h2>Lignes sans justificatif (${sans.length})</h2></div>${corps2}
    ${parRec ? `<p class="note j-pied">${parRec > 1 ? `${parRec} lignes portent` : "1 ligne porte"} la mention « ${esc(SANS_JUSTIF3)} » : la pièce existe ailleurs (le bail, les quittances).</p>` : ""}</section>`;
}
function carteJoints(ctx2) {
  const d = ctx2.dossier;
  const joints = lignesTriees2(d).filter(aUnFichier);
  if (!joints.length) return "";
  return `<section class="carte"><div class="carte-tete"><h2>Justificatifs déjà joints (${joints.length})</h2></div>
    <div class="defile"><table class="grille fige-libelle"><thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Fichier</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
    ${joints.flatMap((l) => fichiersDe(l).map((c) => `<tr><td>${esc(dateFr(l.date) || "—")}</td><td>${esc(l.libelle || "(sans libellé)")}</td><td class="j-chemin">${esc(c)}</td><td>${boutonOuvrir(l, c)}</td></tr>`)).join("")}
    </tbody></table></div></section>`;
}
function majListe(ctx2) {
  const el3 = document.getElementById("j-zone-lignes");
  if (el3) el3.innerHTML = listeLignes(ctx2);
}
function majResume(ctx2) {
  const el3 = document.getElementById("j-resume");
  if (el3) el3.innerHTML = resume(ctx2);
}
async function choisirDossier(ctx2, { muet = false } = {}) {
  let h;
  try {
    h = await window.showDirectoryPicker({ id: "lmnp-justificatifs", startIn: "documents" });
  } catch (e) {
    etat.aide = messageChoixDossier(e);
    if (!muet) ctx2.rendre();
    return { erreur: etat.aide };
  }
  const perm = await permission(h, true);
  if (perm === "denied") {
    etat.aide = messageAccesRefuse(h.name);
    if (!muet) ctx2.rendre();
    return { erreur: etat.aide };
  }
  etat.racine = h;
  etat.perm = perm;
  etat.aide = "";
  etat.lmnpIci = null;
  verifierLmnpIci();
  if (copieNavigateur()) {
    try {
      await memoriserDossier(h);
    } catch {
    }
  }
  if (!muet) ctx2.toast(`Dossier de justificatifs prêt : « ${h.name} ». Déposez-y vos factures.${copieNavigateur() ? "" : " Ce navigateur ne le retiendra pas."}`, { duree: 7e3 });
  ctx2.rendre();
  return { racine: h };
}
async function verifierLmnpIci() {
  const avant = etat.lmnpIci;
  try {
    etat.lmnpIci = !!(store.fichier && etat.racine?.resolve && await etat.racine.resolve(store.fichier));
  } catch {
    etat.lmnpIci = false;
  }
  if (avant !== etat.lmnpIci && ctxCourant && /vue-justificatifs/.test(location.hash)) ctxCourant.rendre();
}
async function lmnpIci(ctx2) {
  if (!etat.racine || etat.perm !== "granted") return;
  const nom = nomFichierSur(store.nomFichier && !store.telecharge ? store.nomFichier : nomParDefaut());
  let existe2 = false;
  try {
    await etat.racine.getFileHandle(nom);
    existe2 = true;
  } catch {
  }
  const oui = await confirmer({
    titre: `Enregistrer votre dossier dans « ${etat.racine.name} » ?`,
    lignes: [["Fichier", nom], ["Dossier de justificatifs", etat.racine.name], ["Fichier actuel", store.fichier ? store.nomFichier : store.nomFichier ? `${store.nomFichier} (copie téléchargée)` : "pas encore enregistré"]],
    note: `${existe2 ? `Un fichier ${nom} existe déjà dans ce dossier : il sera remplacé par le dossier ouvert. ` : ""}Ensuite, c’est ce fichier qui se met à jour tout seul. ${store.nomFichier ? "L’ancien ne change plus : c’est le nouveau qu’il faudra rouvrir." : ""}`,
    oui: existe2 ? "Remplacer et enregistrer ici" : "Enregistrer ici"
  });
  if (!oui) return;
  const ancien = { fichier: store.fichier, nomFichier: store.nomFichier };
  try {
    store.fichier = await etat.racine.getFileHandle(nom, { create: true });
    store.nomFichier = nom;
    if (!await enregistrer({})) throw new Error("écriture refusée");
    if (store.telecharge || !store.fichier) throw new Error("le fichier n’a pas pu être écrit dans ce dossier");
  } catch (e) {
    if (!store.telecharge) {
      store.fichier = ancien.fichier;
      store.nomFichier = ancien.nomFichier;
    }
    ctx2.toast(`Le fichier n’a pas été enregistré dans « ${etat.racine.name} » (${e?.message || e?.name}). Votre dossier n’est pas perdu : enregistrez-le avec la disquette.`, { duree: 8e3 });
    ctx2.rendre();
    return;
  }
  etat.lmnpIci = true;
  ctx2.toast(`Dossier enregistré dans « ${etat.racine.name} » : ${nom}. C’est ce fichier qu’il faudra rouvrir.`, { duree: 7e3 });
  ctx2.rendre();
}
function retirer2(ctx2, l, chemin) {
  const d = ctx2.dossier, avant = { justificatif: l.justificatif, autresPieces: l.autresPieces };
  if (!d.journal.includes(l) || !retirerPiece(l, chemin)) return;
  ctx2.changer();
  ctx2.toast("Justificatif retiré de la ligne. Le fichier reste sur votre ordinateur.", { duree: 6e3, action: { libelle: "Annuler", fn: () => {
    if (ctx2.dossier !== d || !d.journal.includes(l)) return;
    l.justificatif = avant.justificatif;
    if (avant.autresPieces) l.autresPieces = avant.autresPieces;
    else delete l.autresPieces;
    ctx2.changer();
  } } });
}
async function ouvrirChemin(chemin, ctx2, l = null) {
  const voirLigne = l ? { action: { libelle: "Voir la ligne", fn: () => ctx2.ouvrirLigne(l.id) } } : {};
  const lien = lienExterne(chemin);
  if (lien) {
    if (!confirm(`Ce justificatif n'est pas un fichier de votre ordinateur : c'est un lien vers un site Internet.

Site : ${lien.hote}

L'ouvrir dans un nouvel onglet ?
Ne saisissez jamais vos identifiants (impôts, banque) sur une page ouverte depuis un dossier.`)) return;
    ouvrirOnglet(lien.href);
    return;
  }
  if (!apiDossierDisponible()) return ctx2.toast(`À ouvrir depuis les téléchargements de votre appareil : ${chemin}`, { duree: 7e3, ...voirLigne });
  if (!etat.racine) return ctx2.toast("Choisissez d’abord le dossier des justificatifs.");
  etat.perm = await permission(etat.racine, true);
  if (etat.perm !== "granted") {
    ctx2.rendre();
    return ctx2.toast("L’accès au dossier a été refusé.");
  }
  try {
    const f = await lireDansDossier(etat.racine, chemin);
    const type = await typeOuvrableSur(f);
    if (type) {
      const b = new Blob([f], { type });
      await montrerApercu(f.name, b, () => {
        const url = URL.createObjectURL(b);
        ouvrirOnglet(url);
        setTimeout(() => URL.revokeObjectURL(url), 6e4);
      }, l && (() => retirer2(ctx2, l, chemin)));
    } else {
      telechargerCopie(f, f.name);
      ctx2.toast("Ce fichier ne peut pas être montré ici (ni PDF, ni image courante) : il est téléchargé.", { duree: 6e3 });
    }
  } catch (e) {
    ctx2.toast(e.message, { duree: 8e3, ...voirLigne });
  }
}
async function joindre(ctx2) {
  if (etat.enCours) return;
  const err = verifierFichier(etat.fichier);
  if (err) return ctx2.toast(err);
  const ids = idsCoches(ctx2.dossier);
  if (!ids.length) return ctx2.toast("Cochez au moins une ligne du journal.");
  await rattacher2(ctx2, { fichier: etat.fichier, ids, periode: etat.periode, outil: true });
}
async function rattacher2(ctx2, demande2, { telechargement = !apiDossierDisponible() } = {}) {
  if (etat.enCours) return;
  const { fichier, ids, periode: periode2, outil } = demande2, d = ctx2.dossier;
  const premiere = d.journal.find((l) => l.id === ids[0]);
  if (!premiere) return ctx2.toast("Cette ligne n’est plus dans le journal : rien n’a été joint.");
  const { dossiers, nom } = cheminJustificatif(d.annee, premiere, fichier.name, fichier.type, ids.length - 1);
  let chemin = nom;
  if (telechargement) {
    chemin = nomLibre(nom, nomsPris(d));
    telechargerCopie(fichier, chemin);
  } else {
    if (!etat.racine) return demanderOuRanger(ctx2, demande2);
    etat.perm = await permission(etat.racine, false);
    if (etat.perm !== "granted" && navigator.userActivation && !navigator.userActivation.isActive) return demanderOuRanger(ctx2, demande2, "", true);
    if (etat.perm !== "granted") etat.perm = await permission(etat.racine, true);
    if (etat.perm !== "granted") return demanderOuRanger(ctx2, demande2, messageAccesRefuse(etat.racine.name, "mettre la copie dans vos téléchargements (bouton « Mes téléchargements »)"));
    etat.enCours = true;
    majResume(ctx2);
    try {
      chemin = await copierDansDossier(etat.racine, dossiers, nom, fichier);
    } catch (e) {
      return demanderOuRanger(ctx2, demande2, "La copie dans ce dossier a échoué : " + (e.message || e.name));
    } finally {
      etat.enCours = false;
      majResume(ctx2);
    }
  }
  if (ctx2.dossier !== d) return ctx2.toast("Un autre dossier a été ouvert entre-temps : le justificatif n’a pas été joint.");
  const res = appliquerJustificatif(d, ids, chemin, { periode: periode2 });
  if (!res.lignes) {
    fermerOuRanger();
    return ctx2.toast(`Cette ligne a déjà ${MAX_PIECES} justificatifs, le maximum : retirez-en un d’abord.`, { duree: 6e3 });
  }
  if (outil) {
    etat.dernier = { chemin, repli: telechargement, ...res };
    etat.fichier = null;
    etat.coches.clear();
    etat.recherche = "";
    etat.periode = true;
  }
  fermerOuRanger();
  ctx2.changer();
  const extra = res.propagees ? ` Il vaut aussi pour ${pl(res.propagees, "autre échéance", "autres échéances")} de ${res.recurrences.map((x) => `« ${x} »`).join(", ")}.` : "";
  ctx2.toast((telechargement ? `Justificatif joint. Sa copie est dans vos téléchargements : ${chemin}` : `Justificatif joint, et rangé dans « ${etat.racine.name} ».`) + extra, { duree: telechargement || extra ? 5500 : 3500 });
}
var champFichier = null;
var idFichier = null;
var ctxFichier = null;
function choisirPour(id, ctx2) {
  if (!champFichier) {
    champFichier = document.createElement("input");
    Object.assign(champFichier, { type: "file", id: "piece-fichier", accept: TYPES_ACCEPTES, hidden: true });
    champFichier.addEventListener("change", (e) => {
      e.stopPropagation();
      const f = champFichier.files?.[0];
      if (!f) return;
      const err = verifierFichier(f);
      if (err) return ctxFichier.toast(err, { duree: 6e3 });
      rattacher2(ctxFichier, { fichier: f, ids: [idFichier], periode: true });
    });
    document.body.append(champFichier);
  }
  idFichier = id;
  ctxFichier = ctx2;
  champFichier.value = "";
  champFichier.click();
}
var demandeEnCours = null;
var ctxRanger = null;
var rangerPret = false;
var parId = (id) => document.getElementById(id);
function fermerOuRanger() {
  demandeEnCours = null;
  const dlg5 = parId("dlg-ranger");
  if (dlg5?.open) dlg5.close();
}
function demanderOuRanger(ctx2, demande2, erreur2 = "", autoriser = false) {
  const dlg5 = parId("dlg-ranger");
  if (!rangerPret) {
    rangerPret = true;
    parId("rg-dossier").addEventListener("click", async () => {
      const q = demandeEnCours;
      if (q && parId("rg-dossier").dataset.autoriser) return rattacher2(ctxRanger, q);
      if (!q) return;
      const r = await choisirDossier(ctxRanger, { muet: true });
      if (r.erreur) {
        parId("rg-erreur").textContent = r.erreur.replace("choisir les fichiers à la place", "mettre la copie dans vos téléchargements (bouton « Mes téléchargements »)");
        return;
      }
      if (demandeEnCours === q) await rattacher2(ctxRanger, q);
    });
    parId("rg-telecharger").addEventListener("click", () => {
      if (demandeEnCours) rattacher2(ctxRanger, demandeEnCours, { telechargement: true });
    });
    dlg5.addEventListener("close", () => {
      demandeEnCours = null;
    });
    const consigne = document.createElement("p");
    consigne.className = "note rg-consigne";
    consigne.id = "rg-consigne";
    parId("rg-dossier").closest(".dlg-actions").before(consigne);
  }
  parId("rg-consigne").textContent = etat.racine ? "" : CONSIGNE_CHOIX;
  demandeEnCours = demande2;
  ctxRanger = ctx2;
  parId("rg-quoi").textContent = demande2.fichier.name;
  parId("rg-erreur").textContent = erreur2;
  const b = parId("rg-dossier");
  b.textContent = autoriser ? `Autoriser « ${etat.racine.name} »` : etat.racine ? "Choisir un autre dossier" : "Choisir un dossier";
  if (autoriser) b.dataset.autoriser = "1";
  else delete b.dataset.autoriser;
  if (!dlg5.open) dlg5.showModal();
  if (/vue-justificatifs/.test(location.hash)) ctx2.rendre();
}
var justificatifs_default = {
  id: "justificatifs",
  titre: "Justificatifs",
  sous: "factures et quittances",
  icone: "J",
  /** Changement de dossier : fichier choisi, lignes cochées et dernier chemin ne suivent pas. Le dossier des justificatifs reste. */
  reinitialiser() {
    etat.fichier = null;
    etat.coches.clear();
    etat.recherche = "";
    etat.sansSeulement = false;
    etat.periode = true;
    etat.enCours = false;
    etat.dernier = null;
    fermerOuRanger();
  },
  rendre(ctx2) {
    ctxCourant = ctx2;
    const d = ctx2.dossier;
    idsCoches(d);
    const f = etat.fichier;
    return `<div class="m-justificatifs">
    ${entete("Outils", "Justificatifs", "Joignez chaque facture, quittance ou avis à sa ligne du journal. Un même justificatif pour plusieurs lignes ? Cochez-les ici. Les pièces se gardent 6 ans.")}
    ${carteDernier()}
    ${carteATraiter()}
    ${carteDossier()}
    <section class="carte" aria-labelledby="j-titre-joindre"><div class="carte-tete"><h2 id="j-titre-joindre">Joindre un justificatif</h2></div><div class="carte-corps j-grille">
      <div class="j-etape">
        <h3>1. Le fichier</h3>
        ${f ? `<p class="j-fichier-choisi"><strong>${esc(f.name)}</strong> <span class="note">(${taille2(f.size)})</span></p>` : '<p class="note">PDF ou photo, 10 Mo au maximum.</p>'}
        <label class="j-label" for="j-fichier">${f ? "Choisir un autre fichier" : "Choisir le fichier"}</label>
        <input type="file" id="j-fichier" class="j-fichier" accept="${TYPES_ACCEPTES}">
      </div>
      <div class="j-etape j-etape-lignes">
        <h3>2. La ou les lignes concernées</h3>
        <div class="j-filtres">
          <div class="champ"><label for="j-recherche">Rechercher une ligne</label><input id="j-recherche" type="search" value="${esc(etat.recherche)}" placeholder="libellé, catégorie, date, montant" autocomplete="off"></div>
          <div class="j-option"><input type="checkbox" id="j-filtre" ${etat.sansSeulement ? "checked" : ""}><label for="j-filtre">Sans justificatif seulement</label></div>
        </div>
        <div id="j-zone-lignes" class="j-zone-lignes">${listeLignes(ctx2)}</div>
      </div>
      <div class="j-etape" id="j-resume" aria-live="polite">${resume(ctx2)}</div>
    </div></section>
    ${carteSans(ctx2)}
    ${carteJoints(ctx2)}
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>Pourquoi garder les pièces ?</h3><p>En cas de contrôle, chaque recette et chaque dépense doit pouvoir être prouvée. Les justificatifs se gardent 6 ans.</p></div>
    <div class="encart"><h3>Comment c’est rangé</h3><p>Chrome, Edge et Opera copient le fichier dans votre dossier de justificatifs : année, puis catégorie de la première ligne cochée, puis « date libellé ». Ailleurs, la copie va dans vos téléchargements. Le nom s’inscrit dans la colonne Justificatif du journal.</p></div>
    <div class="encart"><h3>Le navigateur refuse un dossier ?</h3><p>« Ce dossier contient des fichiers système » : Chrome, Edge et Opera refusent Documents, le Bureau et les Téléchargements eux-mêmes. Créez un dossier dedans (« Nouveau dossier », avec le nom que vous voulez) et choisissez celui-là.</p></div>
    <div class="encart"><h3>Un document pour l’année</h3><p>Échéancier, avis de taxe, attestation d’assurance : si la récurrence est réglée sur « justificatif pour la période », joignez-le une fois. Il est rattaché à toutes ses échéances, même celles générées plus tard.</p></div>
    <div class="encart"><h3>À sauvegarder aussi</h3><p class="note">Votre fichier .lmnp ne contient pas les justificatifs eux-mêmes. Sauvegardez aussi leur dossier.</p></div>`;
  },
  actions: {
    "j-choisir-dossier": (b, ctx2) => {
      choisirDossier(ctx2);
    },
    "at-ouvrir": (b, ctx2) => {
      ouvrirATraiter(ctx2, accesTravail(ctx2), { lire: apiDossierDisponible() && !!etat.racine });
    },
    "j-lmnp-ici": (b, ctx2) => {
      lmnpIci(ctx2);
    },
    "j-autoriser": async (b, ctx2) => {
      etat.perm = await permission(etat.racine, true);
      etat.aide = etat.perm === "granted" ? "" : messageAccesRefuse(etat.racine.name);
      if (etat.perm === "granted") verifierLmnpIci();
      ctx2.rendre();
    },
    "j-joindre": (b, ctx2) => {
      joindre(ctx2);
    },
    // Journal (étape 5) et liste des lignes sans justificatif : data-action="j-preparer" data-ligne="<id>"
    "j-preparer": (b, ctx2) => choisirPour(b.dataset.ligne, ctx2),
    // Fenêtre d'une ligne : enlever un fichier de la ligne (il reste sur l'ordinateur). « Annuler » le remet.
    "j-retirer": (b, ctx2) => {
      const l = ctx2.dossier.journal.find((x) => x.id === b.dataset.ligne);
      if (l) retirer2(ctx2, l, b.dataset.chemin);
    },
    // Ici et depuis le journal : data-action="j-ouvrir" data-ligne="<id>" (ou data-chemin)
    "j-ouvrir": (b, ctx2) => {
      const l = b.dataset.ligne ? ctx2.dossier.journal.find((x) => x.id === b.dataset.ligne) : null;
      const chemin = b.dataset.chemin || l?.justificatif;
      if (!chemin || chemin === SANS_JUSTIF3) return ctx2.toast("Cette ligne n’a pas de justificatif.");
      ouvrirChemin(chemin, ctx2, l);
    }
  },
  onChange(el3, ctx2) {
    if (el3.id === "j-fichier") {
      const f = el3.files && el3.files[0];
      if (!f) return true;
      const err = verifierFichier(f);
      if (err) {
        ctx2.toast(err);
        el3.value = "";
        return true;
      }
      etat.fichier = f;
      etat.dernier = null;
      ctx2.rendre();
      document.getElementById("j-fichier")?.focus({ preventScroll: true });
      return true;
    }
    if (el3.dataset && el3.dataset.jcoche !== void 0) {
      const id = el3.dataset.jcoche;
      if (el3.checked) etat.coches.add(id);
      else etat.coches.delete(id);
      el3.closest("li")?.classList.toggle("cochee", el3.checked);
      majResume(ctx2);
      return true;
    }
    if (el3.id === "j-filtre") {
      etat.sansSeulement = el3.checked;
      majListe(ctx2);
      return true;
    }
    if (el3.id === "j-periode") {
      etat.periode = el3.checked;
      return true;
    }
    if (el3.id === "j-recherche") {
      etat.recherche = el3.value;
      return true;
    }
    return false;
  },
  init(ctx2) {
    ctxCourant = ctx2;
    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "j-recherche" && ctxCourant) {
        etat.recherche = e.target.value;
        majListe(ctxCourant);
      }
    });
    if (apiDossierDisponible()) {
      lireDossierMemorise().then(async (h) => {
        if (!h) return;
        etat.racine = h;
        etat.perm = await permission(h, false);
        if (etat.perm === "granted") verifierLmnpIci();
        if (/vue-justificatifs/.test(location.hash)) ctx2.rendre();
      }).catch(() => {
      });
    }
  }
};

// site/js/vues/formulaires.js
var nf0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
var nf2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
var num2 = (x) => typeof x === "number" ? x : Number(x);
var f0 = (x) => {
  const n = num2(x);
  return Number.isFinite(n) && Math.round(n) !== 0 ? nf0.format(Math.round(n)).replace("-", "−") : "";
};
var f2 = (x) => {
  const n = num2(x);
  return Number.isFinite(n) && Math.round(n * 100) !== 0 ? nf2.format(n).replace("-", "−") : "";
};
var fTiret = (x) => f0(x) || "-";
var dateFr3 = (iso3) => /^\d{4}-\d{2}-\d{2}$/.test(iso3 || "") ? iso3.split("-").reverse().join("/") : "";
var lib = (txt3, opts = {}) => ({ t: "lib", txt: txt3, ...opts });
var cs = (txt3) => ({ t: "case", txt: txt3 });
var val = (v, cle3 = "", fmt2 = f0) => ({ t: "val", v, cle: cle3, fmt: fmt2 });
var txt2 = (s3, opts = {}) => ({ t: "txt", s: s3, ...opts });
var gris = (span = 1) => ({ t: "gris", span });
var vide4 = (span = 1) => ({ t: "vide", span });
var sec = (...cols) => ({ type: "sec", cols });
var sub = (texte3) => ({ type: "sub", texte: texte3 });
var row = (cells, { total: total3 = false, retrait = false } = {}) => ({ type: "row", cells, total: total3, retrait });
var blanc = () => ({ type: "blanc" });
var note = (texte3) => ({ type: "note", texte: texte3 });
var FORMULAIRE_EXEMPLE = "2033-C";
var CACHE2 = "•••";
function rendreCellule(c, premiere, masque) {
  const span = c.span && c.span > 1 ? ` colspan="${c.span}"` : "";
  switch (c.t) {
    case "lib":
      return premiere ? `<th scope="row" class="lib${c.retrait ? " retrait" : ""}"${span}>${esc(c.txt)}</th>` : `<td class="lib"${span}>${esc(c.txt)}</td>`;
    case "case":
      return `<td class="cs">${esc(c.txt)}</td>`;
    case "val":
      return `<td class="mt"${c.cle ? ` data-case="${esc(c.cle)}"` : ""}>${masque ? CACHE2 : esc(c.fmt(c.v))}</td>`;
    case "txt":
      return `<td class="tx${c.centre ? " centre" : ""}"${span}>${esc(c.s)}</td>`;
    case "gris":
      return `<td class="gr"${span}><span class="sr-only">case non servie</span></td>`;
    default:
      return `<td class="vd"${span}></td>`;
  }
}
function rendreLigne(l, nbCol, masque) {
  switch (l.type) {
    case "sec":
      return `<tr class="sec">${l.cols.map(([t, span], i) => `<th scope="col"${span > 1 ? ` colspan="${span}"` : ""}${i === 0 ? ' class="lib"' : ""}>${esc(t)}</th>`).join("")}</tr>`;
    case "sub":
      return `<tr class="sub"><th scope="colgroup" colspan="${nbCol}">${esc(l.texte)}</th></tr>`;
    case "blanc":
      return `<tr class="blanc" aria-hidden="true"><td colspan="${nbCol}"></td></tr>`;
    case "note":
      return `<tr class="note-l"><td colspan="${nbCol}">${esc(l.texte)}</td></tr>`;
    default:
      return `<tr class="${l.total ? "tot" : ""}${l.retrait ? " retrait" : ""}">${l.cells.map((c, i) => rendreCellule(c, i === 0, masque)).join("")}</tr>`;
  }
}
var MENTION = "Document de travail établi à partir de la comptabilité tenue dans LMNP pas à pas. La déclaration est souscrite en ligne dans l'espace professionnel impots.gouv.fr ; ce document en est la copie de contrôle et d'archive.";
function formulaires(ctx2) {
  const d = ctx2.dossier;
  const v = ctx2.resultat.valeurs;
  const p3 = v.poste, pc = v.poste2033C;
  const pos = (x) => Math.max(0, x), neg = (x) => Math.max(0, -x);
  const bic = (x, c1, c23) => [cs(c1), val(pos(x), `2031:${c1}`), cs(c23), val(neg(x), `2031:${c23}`)];
  const RG = regles(d.annee);
  const L31 = RG.cases["2031"], KA = RG.cases["2033-A"].actif, KP = RG.cases["2033-A"].passif, KB = RG.cases["2033-B"];
  const KI = RG.cases["2033-C"].immobilisations, KM = RG.cases["2033-C"].amortissements, KH = RG.cases["2033-C"].horsService;
  const ligne7 = L31.bicNonProBenefice.replace(/[a-z]$/, "");
  const f2031 = {
    id: "2031",
    onglet: "2031",
    classe: "f-2031",
    cols: 5,
    titre: "N° 2031-SD   —   IMPÔT SUR LE REVENU — BÉNÉFICES INDUSTRIELS ET COMMERCIAUX",
    sous: "Déclaration de résultat — régime simplifié d'imposition (art. 53 A et 302 septies A bis du CGI)",
    lignes: [
      sub("A — IDENTIFICATION"),
      row([lib("Activité exercée"), vide4(), txt2(d.bien.activite, { span: 3 })]),
      row([lib("Adresse du domicile de l'exploitant"), vide4(), txt2(d.bien.domicile, { span: 3 })]),
      row([lib("Service des impôts des entreprises"), vide4(), txt2(d.bien.sie, { span: 3 })]),
      blanc(),
      sec(["C — RÉCAPITULATION DES ÉLÉMENTS D'IMPOSITION", 1], ["Col. 1 — Bénéfice", 2], ["Col. 2 — Déficit", 2]),
      row([lib(`${L31.resultatFiscal}. Résultat fiscal (report des cases ${KB.rfApresBenefice} ou ${KB.rfApresDeficit} du 2033-B)`), ...bic(0, L31.resultatFiscal, L31.resultatFiscal)], { total: true }),
      row([lib(`${L31.revenusCapitaux}. Revenus de valeurs et capitaux mobiliers`), gris(), gris(), gris(), gris()]),
      row([lib(`${L31.total}. Total`), ...bic(0, L31.total, L31.total)]),
      row([lib(`${L31.beneficeImposable}. Bénéfice imposable ou déficit déductible`), ...bic(0, L31.beneficeImposable, L31.beneficeImposable)], { total: true }),
      note(`Lignes ${L31.resultatFiscal}, ${L31.total} et ${L31.beneficeImposable} à 0 : le résultat de la location meublée non professionnelle figure en ligne ${ligne7} (notice 2033-NOT-SD).`),
      row([lib(`${L31.plusValues}. Plus-values`), gris(), gris(), gris(), gris()]),
      row([lib(`${L31.exonerations}. Exonérations, abattements et crédits d'impôt`), gris(), gris(), gris(), gris()]),
      row([lib(`${ligne7}. dont BIC non professionnels (2031 bis)`), ...bic(v.rf, L31.bicNonProBenefice, L31.bicNonProDeficit)], { total: true }),
      row([lib(`${L31.comptaInformatisee}. Comptabilité informatisée`), vide4(), txt2("Oui"), vide4(), txt2("LMNP pas à pas")]),
      blanc(),
      sec(["N° 2031 bis-SD — CADRE I — BIC NON PROFESSIONNELS", 1], ["Bénéfice", 2], ["Déficit", 2]),
      row([lib("Autres locations meublées non professionnelles"), vide4(), val(pos(v.rf), "2031 bis:I+"), vide4(), val(neg(v.rf), "2031 bis:I-")]),
      row([lib(`Résultat avant imputation des déficits antérieurs (à reporter case ${L31.bicNonProBenefice} / ${L31.bicNonProDeficit})`), vide4(), val(pos(v.rf)), vide4(), val(neg(v.rf))], { total: true })
    ]
  };
  const actifVide = (l, [c1, c23]) => row([lib(l), cs(c1), vide4(), cs(c23), vide4(), vide4(), vide4()]);
  const circ = (l, cle3) => {
    const [c1, c23] = KA[cle3];
    return row([lib(l), cs(c1), val(v.clo[cle3], `2033-A:${c1}`), cs(c23), vide4(), vide4(), val(v.clo[cle3], `net:${c1}`)]);
  };
  const passif = (l, k2, x, controle2, total3 = false) => row([lib(l), gris(), gris(), gris(), gris(), cs(KP[k2]), val(x, controle2 ? `2033-A:${KP[k2]}` : "")], { total: total3 });
  const f2033A = {
    id: "2033-A",
    onglet: "2033-A",
    classe: "f-2033a",
    cols: 7,
    titre: "N° 2033-A-SD   —   BILAN SIMPLIFIÉ",
    sous: "Formulaire obligatoire (article 302 septies A bis du CGI)",
    lignes: [
      sec(["ACTIF", 1], ["Brut", 2], ["Amortissements — provisions", 2], ["Net", 2]),
      sub("Actif immobilisé"),
      actifVide("Immobilisations incorporelles — fonds commercial", KA.fondsCommercial),
      actifVide("Immobilisations incorporelles — autres", KA.incorporellesAutres),
      row([lib("Immobilisations corporelles"), cs(KA.corporelles[0]), val(v.brut_fin, `2033-A:${KA.corporelles[0]}`), cs(KA.corporelles[1]), val(v.amo_fin, `2033-A:${KA.corporelles[1]}`), vide4(), val(v.imm_net, "net:corporelles")]),
      actifVide("Immobilisations financières", KA.financieres),
      row([lib("Total I"), cs(KA.totalI[0]), val(v.brut_fin, `2033-A:${KA.totalI[0]}`), cs(KA.totalI[1]), val(v.amo_fin, `2033-A:${KA.totalI[1]}`), vide4(), val(v.imm_net, "net:I")], { total: true }),
      sub("Actif circulant"),
      actifVide("Stocks — matières premières, approvisionnements", KA.stocksMatieres),
      actifVide("Stocks — marchandises", KA.stocksMarchandises),
      actifVide("Avances et acomptes versés sur commandes", KA.avancesVersees),
      circ("Créances — clients et comptes rattachés", "clients"),
      circ("Créances — autres", "creances"),
      actifVide("Valeurs mobilières de placement", KA.valeursMobilieres),
      circ("Disponibilités", "dispo"),
      circ("Charges constatées d'avance", "cca"),
      row([lib("Total II"), cs(KA.totalII[0]), val(v.circ_fin, `2033-A:${KA.totalII[0]}`), cs(KA.totalII[1]), vide4(), vide4(), val(v.circ_fin, "net:II")], { total: true }),
      row([lib("Total général (I + II)"), cs(KA.totalGeneral[0]), val(v.brut_fin + v.circ_fin, `2033-A:${KA.totalGeneral[0]}`), cs(KA.totalGeneral[1]), val(v.amo_fin, `2033-A:${KA.totalGeneral[1]}`), vide4(), val(v.actif, "net:actif")], { total: true }),
      blanc(),
      sec(["PASSIF", 1], ["", 2], ["", 2], ["Exercice N", 2]),
      sub("Capitaux propres"),
      passif("Capital social ou individuel", "capital", v.cap120, true),
      passif("Écarts de réévaluation", "ecartsReevaluation", 0),
      passif("Réserve légale", "reserveLegale", 0),
      passif("Réserves réglementées", "reservesReglementees", 0),
      passif("Autres réserves", "autresReserves", 0),
      passif("Report à nouveau", "reportANouveau", 0),
      passif("Résultat de l'exercice", "resultat", v.r310, true),
      passif("Provisions réglementées", "provisionsReglementees", 0),
      passif("Total I", "totalI", v.cap142, true, true),
      passif("Provisions pour risques et charges — Total II", "provisionsRisques", 0, false, true),
      sub("Dettes"),
      passif("Emprunts et dettes assimilées (dont dépôt de garantie reçu)", "emprunts", v.emp_fin + v.clo.depot, true),
      passif("Avances et acomptes reçus sur commandes en cours", "avancesRecues", 0),
      passif("Fournisseurs et comptes rattachés", "fournisseurs", v.clo.fournisseurs, true),
      passif("Dettes fiscales et sociales", "dettesFiscales", 0),
      passif("Comptes courants d'associés", "comptesCourants", 0),
      passif("Autres dettes", "autresDettes", v.clo.autresDettes, true),
      passif("Produits constatés d'avance", "pca", v.clo.pca, true),
      passif("Total III", "totalIII", v.emp_fin + v.dettes_fin, true, true),
      passif("Total général (I + II + III)", "totalGeneral", v.passif, true, true),
      sub("Renvois"),
      passif("Dont dettes à plus d'un an", "dettesPlusUnAn", v.dette_lt ?? 0, true),
      passif("Coût de revient des immobilisations acquises ou créées", "acquisitions", v.acq, true),
      passif("Prix de vente hors TVA des immobilisations cédées", "cessions", 0)
    ]
  };
  const b = (l, k2, x, opts = {}) => {
    const c = KB[k2];
    return row([lib(l, { retrait: opts.retrait }), cs(c), val(x, x === void 0 ? "" : `2033-B:${c}`)], opts);
  };
  const f2033B = {
    id: "2033-B",
    onglet: "2033-B",
    classe: "f-3col",
    cols: 3,
    titre: "N° 2033-B-SD   —   COMPTE DE RÉSULTAT SIMPLIFIÉ DE L'EXERCICE (en liste)",
    sous: "Formulaire obligatoire (article 302 septies A bis du CGI)",
    lignes: [
      row([lib("Formulaire déposé au titre de l'impôt sur le revenu"), cs(KB.impotRevenu), txt2("X")]),
      sec(["A — RÉSULTAT COMPTABLE", 1], ["Exercice N", 2]),
      sub("Produits d'exploitation"),
      b("Ventes de marchandises", "ventesMarchandises"),
      b("Production vendue — biens", "productionBiens"),
      b("Production vendue — services", "productionServices", v.p218),
      b("Production stockée", "productionStockee"),
      b("Production immobilisée", "productionImmobilisee"),
      b("Subventions d'exploitation reçues", "subventions"),
      b("Autres produits", "autresProduits", v.p230),
      b("Total des produits d'exploitation hors TVA (I)", "totalProduits", v.p232, { total: true }),
      sub("Charges d'exploitation"),
      b("Achats de marchandises", "achatsMarchandises"),
      b("Variation de stock (marchandises)", "variationStockMarchandises"),
      b("Achats de matières premières et autres approvisionnements", "achatsMatieres"),
      b("Variation de stock (matières premières et approvisionnements)", "variationStockMatieres"),
      b("Autres charges externes", "chargesExternes", v.c242),
      b("Impôts, taxes et versements assimilés", "impots", v.c244),
      b("dont cotisation foncière des entreprises", "dontCfe", v.c243, { retrait: true }),
      b("Rémunérations du personnel", "remunerations"),
      b("Cotisations sociales", "cotisationsSociales"),
      b("Dotations aux amortissements", "dotations", v.c254),
      b("Dotations aux dépréciations", "dotationsDepreciations"),
      b("Autres charges", "autresCharges"),
      b("Total des charges d'exploitation (II)", "totalCharges", v.c264, { total: true }),
      b("1 — RÉSULTAT D'EXPLOITATION (I − II)", "resultatExploitation", v.r270, { total: true }),
      b("Produits financiers (III)", "produitsFinanciers"),
      b("Produits exceptionnels (IV)", "produitsExceptionnels"),
      b("Charges financières (V)", "chargesFinancieres", v.c294),
      b("Charges exceptionnelles (VI)", "chargesExceptionnelles"),
      b("Impôt sur les bénéfices (VII)", "impotBenefices"),
      b("2 — BÉNÉFICE OU PERTE : produits (I + III + IV) − charges (II + V + VI + VII)", "resultat", v.r310, { total: true }),
      blanc(),
      sec(["B — RÉSULTAT FISCAL", 1], ["Exercice N", 2]),
      b("Bénéfice comptable (col. 1)", "beneficeComptable", pos(v.r310)),
      b("Déficit comptable (col. 2)", "deficitComptable", neg(v.r310)),
      sub("Réintégrations"),
      b("Rémunérations et avantages personnels non déductibles", "remunerationsNonDeductibles"),
      b("Amortissements excédentaires et autres amortissements non déductibles", "amortissementsNonDeductibles", v.r318),
      b("Provisions non déductibles", "provisionsNonDeductibles"),
      b("Impôts et taxes non déductibles", "impotsNonDeductibles"),
      b(v.rf < 0 ? "Divers à réintégrer — fonds ALUR, charges non déductibles, déficit LMNP non soumis aux CS" : "Divers à réintégrer — fonds de travaux ALUR, charges non déductibles", "diversAReintegrer", v.c330),
      sub("Déductions"),
      b(v.rf > 0 ? "Divers à déduire — amortissements reportés, fonds ALUR utilisé, résultat LMNP non soumis aux CS" : "Divers à déduire — amortissements reportés (art. 39 C) et fonds ALUR utilisé", "diversADeduire", v.c350),
      sub("Résultat fiscal"),
      b("Résultat fiscal avant imputation des déficits antérieurs — bénéfice (col. 1)", "rfAvantBenefice", 0, { total: true }),
      b("Résultat fiscal avant imputation des déficits antérieurs — déficit (col. 2)", "rfAvantDeficit", 0, { total: true }),
      b("Résultat fiscal après imputation des déficits — bénéfice (col. 1)", "rfApresBenefice", 0, { total: true }),
      b("Résultat fiscal après imputation des déficits — déficit (col. 2)", "rfApresDeficit", 0, { total: true })
    ]
  };
  const c4 = (l, codes, xs = [], prefixe = "") => row([lib(l), ...codes.flatMap((c, i) => [cs(c), val(xs[i], xs[i] === void 0 ? "" : `2033-C:${c}`)])], { total: prefixe === "tot" });
  const imm = (l, k2, servi) => c4(l, KI[k2], servi ? [pc[k2].brutDeb, pc[k2].aug, p3[k2].dim || void 0, p3[k2].brutFin] : []);
  const amo = (l, k2, servi) => c4(l, KM[k2], servi ? [pc[k2].amoDeb, pc[k2].dot, p3[k2].dimAmo || void 0, p3[k2].amoFin] : []);
  const f2033C = {
    id: "2033-C",
    onglet: "2033-C",
    classe: "f-2033c",
    cols: 9,
    titre: "N° 2033-C-SD   —   IMMOBILISATIONS — AMORTISSEMENTS — PLUS-VALUES — MOINS-VALUES",
    sous: "Formulaire obligatoire (article 302 septies A bis du CGI)",
    lignes: [
      sec(["I — IMMOBILISATIONS", 1], ["Valeur brute au début de l'exercice", 2], ["Augmentations", 2], ["Diminutions", 2], ["Valeur brute à la fin de l'exercice", 2]),
      imm("Immobilisations incorporelles — fonds commercial", "fondsCommercial"),
      imm("Immobilisations incorporelles — autres", "incorporellesAutres"),
      imm("Terrains", "terrains", true),
      imm("Constructions", "constructions", true),
      imm("Installations techniques, matériel et outillage", "installationsTechniques"),
      imm("Installations générales, agencements, aménagements", "installationsGenerales"),
      imm("Matériel de transport", "transport"),
      imm("Autres immobilisations corporelles", "autres", true),
      imm("Immobilisations financières", "financieres"),
      c4("TOTAL", KI.total, [v.c2033.brut_deb, v.c2033.acq, v.dim || void 0, v.brut_fin], "tot"),
      blanc(),
      sec(["II — AMORTISSEMENTS", 1], ["Amortissements au début de l'exercice", 2], ["Augmentations : dotations de l'exercice", 2], ["Diminutions", 2], ["Amortissements à la fin de l'exercice", 2]),
      amo("Immobilisations incorporelles — autres", "incorporellesAutres"),
      amo("Terrains", "terrains"),
      amo("Constructions", "constructions", true),
      amo("Installations techniques, matériel et outillage", "installationsTechniques"),
      amo("Installations générales, agencements, aménagements", "installationsGenerales"),
      amo("Matériel de transport", "transport"),
      amo("Autres immobilisations corporelles", "autres", true),
      c4("TOTAL", KM.total, [v.c2033.amo_deb, v.c2033.dot, v.dimAmo || void 0, v.amo_fin], "tot"),
      blanc(),
      ...v.dim ? [
        sub("III — IMMOBILISATIONS MISES HORS SERVICE (biens jetés ou donnés, totalement amortis, sans prix)"),
        row([lib("Total — valeur d'actif / amortissements / valeur résiduelle / prix de cession"), cs(KH.valeurActif), val(v.dim, `2033-C:${KH.valeurActif}`), cs(KH.amortissements), val(v.dimAmo, `2033-C:${KH.amortissements}`), cs(KH.valeurResiduelle), val(v.dim - v.dimAmo, `2033-C:${KH.valeurResiduelle}`), cs(KH.prixCession), val(0, `2033-C:${KH.prixCession}`)]),
        note("Plus ou moins-value : néant.")
      ] : [sub("III — PLUS-VALUES, MOINS-VALUES : néant (aucune cession dans l'exercice)")]
    ]
  };
  const neant = (l, s3) => row([lib(l), vide4(), txt2(s3)]);
  const f2033D = {
    id: "2033-D",
    onglet: "2033-D à G",
    classe: "f-3col",
    cols: 3,
    titre: "N° 2033-D à 2033-G-SD   —   PROVISIONS, DÉFICITS, EFFECTIFS, CAPITAL, FILIALES",
    sous: "Formulaires obligatoires (article 302 septies A bis du CGI et article 38 de l'annexe III)",
    lignes: [
      sec(["N° 2033-D-SD", 1], ["Exercice N", 2]),
      neant("I — Provisions et amortissements dérogatoires", "Néant"),
      neant("II — Déficits reportables (cadre réservé aux sociétés soumises à l'impôt sur les sociétés)", "Sans objet"),
      row([lib("III — Divers : montant des prélèvements personnels de l'exploitant"), cs(RG.cases["2033-D"].prelevements), val(Math.max(0, v.prelev), `2033-D:${RG.cases["2033-D"].prelevements}`)]),
      blanc(),
      sec(["N° 2033-E-SD — EFFECTIFS ET VALEUR AJOUTÉE", 1], ["Exercice N", 2]),
      neant(`Tableau dû au-delà de ${RG.seuilsTexte.tableau2033E} de chiffre d'affaires`, v.p232 > RG.seuils.tableau2033E ? "À remplir" : "Néant"),
      blanc(),
      sec(["N° 2033-F-SD et 2033-G-SD", 1], ["Exercice N", 2]),
      neant("Composition du capital social (2033-F) — entreprise individuelle", "Non concerné"),
      neant("Filiales et participations (2033-G) — entreprise individuelle", "Non concerné")
    ]
  };
  const detail2 = (ligne2) => CATEGORIES.filter((c) => c.ligne === ligne2).map((c) => row([lib(c.label), vide4(), val(v.totCat[c.id], "", f2)]));
  const a3 = (l, c, x, cle3, total3 = true) => row([lib(l), c ? cs(c) : vide4(), val(x, cle3)], { total: total3 });
  const kc = (ligne2) => KB[POSTE_2033B[ligne2]];
  const fA1 = {
    id: "annexe-1",
    onglet: "Annexe 1",
    classe: "f-3col",
    cols: 3,
    titre: "ANNEXE 1   —   FORMATION DU RÉSULTAT ET SUIVIS",
    sous: "Détail des montants portés dans la liasse",
    lignes: [
      sec(["A — Produits et charges par nature (au centime ; totaux arrondis = cases de la liasse)", 1], ["Montant", 2]),
      sub(`Production vendue — services — case ${kc(218)}`),
      ...detail2(218),
      ...v.varProduits ? [row([lib("Loyers à recevoir et perçus d'avance : variation de l'année"), vide4(), val(v.varProduits, "", f2)])] : [],
      a3(`Total arrondi — case ${kc(218)}`, kc(218), v.p218, `2033-B:${kc(218)}`),
      sub(`Autres produits — case ${kc(230)}`),
      ...detail2(230),
      a3(`Total arrondi — case ${kc(230)}`, kc(230), v.p230, `2033-B:${kc(230)}`),
      sub(`Autres charges externes — case ${kc(242)}`),
      ...detail2(242),
      row([lib("Assurance emprunteur"), vide4(), val(v.assurance, "", f2)]),
      ...v.varCharges ? [row([lib("Factures à payer et charges payées d'avance : variation de l'année"), vide4(), val(v.varCharges, "", f2)])] : [],
      a3(`Total arrondi — case ${kc(242)}`, kc(242), v.c242, `2033-B:${kc(242)}`),
      sub(`Impôts, taxes et versements assimilés — case ${kc(244)}`),
      ...detail2(244),
      a3(`Total arrondi — case ${kc(244)}`, kc(244), v.c244, `2033-B:${kc(244)}`),
      a3("Dotations aux amortissements", KB.dotations, v.c254, `2033-B:${KB.dotations}`),
      a3("Intérêts d'emprunt", KB.chargesFinancieres, v.c294, `2033-B:${KB.chargesFinancieres}`),
      a3("Résultat comptable", KB.resultat, v.r310, `2033-B:${KB.resultat}`),
      blanc(),
      sec(["B — Passage du résultat comptable au résultat fiscal", 1], ["Montant", 2]),
      a3("Résultat comptable", KB.resultat, v.r310, `2033-B:${KB.resultat}`, false),
      a3("+ Amortissements non déduits (art. 39 C)", KB.amortissementsNonDeductibles, v.r318, `2033-B:${KB.amortissementsNonDeductibles}`, false),
      a3("+ Fonds de travaux ALUR et charges non déductibles", KB.diversAReintegrer, v.r330, `suivi:${KB.diversAReintegrer}`, false),
      a3("− Amortissements reportés imputés et fonds ALUR utilisé", KB.diversADeduire, v.d350, `suivi:${KB.diversADeduire}`, false),
      a3("Résultat fiscal", "", v.rf, "rf"),
      a3("Déficits LMNP antérieurs restant à reporter après cet exercice", "", v.def_fin, "", false)
    ]
  };
  const R = d.reprise, F2 = d.foyer;
  const autres = F2.autresRevenus === null || F2.autresRevenus === "" ? null : Number(F2.autresRevenus);
  const lmp = v.lmp;
  const fA2 = {
    id: "annexe-2",
    onglet: "Annexe 2",
    classe: "f-3col",
    cols: 3,
    titre: "ANNEXE 2   —   SUIVIS : AMORTISSEMENTS REPORTÉS, EMPRUNT, CAPITAUX, STATUT",
    sous: "Détail des montants portés dans la liasse",
    lignes: [
      sec(["A — Limitation des amortissements (article 39 C II du CGI) — état de suivi", 1], ["Montant", 2]),
      a3("Loyers acquis", "", v.p218, "", false),
      a3("Charges afférentes au bien, hors amortissements", "", v.plaf_ch, "", false),
      row([lib("Limite de déduction des amortissements"), vide4(), val(Math.max(0, v.plaf), "", fTiret)], { total: true }),
      a3("Amortissements non déduits au titre des exercices antérieurs", "", Number(R.ard) || 0, "", false),
      a3("Amortissements de l'exercice", "", v.c254, "", false),
      a3("Amortissements de l'exercice non déduits", "", v.r318, "", false),
      a3("Imputation des amortissements non déduits antérieurement", "", v.ard_use, "", false),
      a3("Amortissements restant à déduire sur les exercices ultérieurs", "", v.ard_fin, ""),
      blanc(),
      sec(["B — Emprunt et compte de l'exploitant", 1], ["Montant", 2]),
      a3("Capital restant dû au 1er janvier", "", v.emprunt_ouv, "", false),
      ...v.nouveauPret ? [a3("Emprunt débloqué dans l'exercice", "", arrondi(v.nouveauPret), "", false)] : [],
      a3("Capital remboursé dans l'exercice", "", arrondi(v.capRemb), "", false),
      a3(v.caution.exces > 1 ? "Capital restant dû au 31 décembre (caution éventuelle comprise)" : "Capital restant dû au 31 décembre (hors dépôt de garantie)", "", v.emp_fin, "suivi:crd"),
      a3("Capitaux propres au 1er janvier", "", Number(R.capitaux) || 0, "", false),
      a3("Prélèvements nets de l'exploitant (− si apport)", "", v.prelev, "", false),
      a3("Résultat de l'exercice", KP.resultat, v.r310, `2033-A:${KP.resultat}`, false),
      a3("Capitaux propres au 31 décembre", KP.totalI, v.cap142, `2033-A:${KP.totalI}`),
      blanc(),
      sec(["C — Statut du loueur (article 155 IV du CGI)", 1], ["Montant", 2]),
      a3("Recettes de location meublée de l'année", "", v.recettes, "", false),
      ...arrondi(v.recettes12) !== v.recettes ? [a3("Recettes ramenées à 12 mois (logement acheté dans l'année)", "", arrondi(v.recettes12), "", false)] : [],
      a3("Seuil de recettes", "", RG.seuils.lmp, "", false),
      a3("Autres revenus d'activité du foyer fiscal", "", autres ?? 0, "", false),
      row([lib("Statut"), vide4(), txt2(lmp ? "LMP — à vérifier" : "LMNP")], { total: true }),
      blanc(),
      sec(["D — Suivis pluriannuels", 1], ["Montant", 2]),
      a3("Fonds travaux ALUR réintégré, cumul au 31 décembre (à déduire à l'utilisation du fonds)", "", v.alur_fin, "", false),
      a3("Amortissements de l'immeuble admis en déduction dans l'exercice", "", v.pv_ex, "", false),
      a3("Amortissements de l'immeuble admis en déduction, cumul (plus-value future)", "", v.pv_fin, "")
    ]
  };
  const biens = ctx2.resultat.immos.filter((i) => num2(i.valeur));
  const lignesBiens = biens.map((i) => row([lib(i.designation || ""), txt2(dateFr3(i.miseEnService), { centre: true }), val(i.valeur), txt2(num2(i.duree) ? String(Math.round(num2(i.duree))) : "", { centre: true }), val(i.cumulDebut), val(i.dotation), val(i.cumulFin), val(i.valeurNette)]));
  while (lignesBiens.length < 30) lignesBiens.push(row([lib(""), vide4(), vide4(), vide4(), vide4(), vide4(), vide4(), vide4()]));
  const fA3 = {
    id: "annexe-3",
    onglet: "Annexe 3",
    classe: "f-a3",
    cols: 8,
    titre: "ANNEXE 3   —   TABLEAU DES IMMOBILISATIONS ET DES AMORTISSEMENTS",
    sous: "Détail par bien — amortissement linéaire, prorata en jours sur 360",
    lignes: [
      sec(["Désignation", 1], ["Mise en service", 1], ["Valeur brute", 1], ["Durée (ans)", 1], ["Amort. au 1er janvier", 1], ["Dotation de l'exercice", 1], ["Amort. au 31 décembre", 1], ["Valeur nette", 1]),
      ...lignesBiens,
      row([lib("TOTAL (= cases de la liasse)"), vide4(), val(v.brut_fin, `suivi:${KI.total[3]}`), vide4(), val(v.amo_deb, `suivi:${KM.total[0]}`), val(v.c254, `suivi:${KM.total[1]}`), val(v.amo_fin, `2033-C:${KM.total[3]}`), val(v.imm_net, "suivi:net-immos")], { total: true }),
      blanc(),
      note("Le cumul des amortissements déduits est à conserver : en cas de vente, il est réintégré dans le calcul de la plus-value (loi de finances pour 2025).")
    ]
  };
  return [f2031, f2033A, f2033B, f2033C, f2033D, fA1, fA2, fA3];
}
var actif = "2031";
function feuille(f, d, brouillon, verrouille) {
  const masque = verrouille && f.id !== FORMULAIRE_EXEMPLE;
  const ident = [
    ["Désignation de l'entreprise", nomLoueur(d.bien)],
    ["Adresse de l'entreprise", d.bien.adresse],
    ["SIRET", d.bien.siret],
    ["Exercice", (() => {
      const ex = exercice(d);
      return `du ${ex.ouvert} au ${ex.clos}  (durée : ${ex.mois} mois${ex.moisPrec === null ? ", premier exercice" : `, exercice précédent : ${ex.moisPrec} mois`})`;
    })()]
  ];
  return `<section class="feuille ${f.classe}${f.id === actif ? " active" : ""}" id="feuille-${esc(f.id)}" aria-labelledby="titre-${esc(f.id)}"${f.id === actif ? "" : " hidden"}>
    ${verrouille ? '<p class="filigrane apercu" aria-hidden="true">APERÇU</p>' : brouillon ? '<p class="filigrane" aria-hidden="true">BROUILLON</p>' : ""}
    <h2 class="f-titre" id="titre-${esc(f.id)}">${esc(f.titre)}${brouillon ? ' <span class="f-brouillon">— BROUILLON</span>' : ""}</h2>
    <p class="f-sous">${esc(f.sous)}</p>
    <dl class="f-ident">${ident.map(([k2, x]) => `<div><dt>${esc(k2)} :</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
    <table class="f-table">
      <caption class="sr-only">${esc(f.onglet)} — exercice ${esc(d.annee)}</caption>
      <colgroup>${Array.from({ length: f.cols }, (_, i) => `<col class="k${i + 1}">`).join("")}</colgroup>
      <tbody>${f.lignes.map((l) => rendreLigne(l, f.cols, masque)).join("")}</tbody>
    </table>
    <p class="f-mention">${esc(MENTION)}</p>
  </section>`;
}
function titreImpression(ctx2) {
  const brouillon = etatDossier(ctx2.resultat.controles) === "bloquant" || !(ctx2.dossier.journal || []).length;
  return `Liasse LMNP ${ctx2.dossier.annee}${brouillon ? " - BROUILLON" : ""}`;
}
var titreAvant = null;
function avantImpression(ctx2) {
  if (!document.querySelector(".m-formulaires")) return;
  if (titreAvant === null) titreAvant = document.title;
  document.title = titreImpression(ctx2);
}
function apresImpression() {
  if (titreAvant !== null) {
    document.title = titreAvant;
    titreAvant = null;
  }
  document.querySelector(".m-formulaires")?.classList.remove("imprimer-seul");
}
function imprimer(ctx2, seul) {
  if (ctx2.acces && !ctx2.acces.ouvert) return;
  const racine2 = document.querySelector(".m-formulaires");
  if (!racine2) return;
  racine2.classList.toggle("imprimer-seul", !!seul);
  avantImpression(ctx2);
  window.print();
  setTimeout(apresImpression, 0);
}
var formulaires_default = {
  id: "formulaires",
  titre: "La liasse en PDF",
  sous: "la liasse au format officiel",
  icone: "▤",
  rendre(ctx2) {
    const d = ctx2.dossier;
    const brouillon = etatDossier(ctx2.resultat.controles) === "bloquant" || !(ctx2.dossier.journal || []).length;
    const forms = formulaires(ctx2);
    if (!forms.some((f) => f.id === actif)) actif = forms[0].id;
    const courant = forms.find((f) => f.id === actif);
    const verrouille = ctx2.acces ? !ctx2.acces.ouvert : false;
    return `<div class="m-formulaires">
      <div class="ecran-seul">
        ${entete("Étape 7", "La liasse en PDF", "La liasse présentée comme les formulaires officiels : 2031, 2033-A à G et trois annexes. Imprimez-la ou enregistrez-la en PDF pour garder une copie de contrôle et d'archive. La déclaration elle-même se fait en ligne, à l'étape 7.")}
        ${brouillon ? `<div class="etat bloquant" role="alert"><span>${(ctx2.dossier.journal || []).length ? "Il reste des alertes à l'étape 6 : les formulaires sont marqués « BROUILLON » tant qu'elles ne sont pas corrigées." : "Le journal de l'étape 5 est vide : les formulaires restent marqués « BROUILLON » tant que les recettes et les dépenses ne sont pas saisies."}</span>
          ${(ctx2.dossier.journal || []).length ? '<button type="button" class="bouton petit" data-etape="6">Voir les vérifications</button>' : `<button type="button" class="bouton petit" data-etape="5">Aller à l'étape 5</button>`}</div>` : ""}
        ${verrouille ? ctx2.blocDeblocage() : `<div class="f-barre">
          <button type="button" class="bouton plein" data-action="formulairesToutImprimer">Tout imprimer / enregistrer en PDF</button>
          <button type="button" class="bouton" data-action="formulairesImprimerUn">Imprimer seulement le ${esc(courant.onglet)}</button>
        </div>
        <p class="note">Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF », format A4 portrait. Un formulaire par page.</p>`}
        <div class="f-onglets" role="tablist" aria-label="Formulaires">${forms.map((f) => `<button type="button" role="tab" id="onglet-${esc(f.id)}" aria-controls="feuille-${esc(f.id)}" aria-selected="${f.id === actif}" tabindex="${f.id === actif ? 0 : -1}" data-action="formulairesOnglet" data-form="${esc(f.id)}">${esc(f.onglet)}</button>`).join("")}</div>
      </div>
      <div class="feuilles${brouillon ? " brouillon" : ""}">${forms.map((f) => feuille(f, d, brouillon, verrouille)).join("")}</div>
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>À quoi servent ces formulaires ?</h3><p>Ils reprennent la liasse case par case, dans la présentation des formulaires officiels. Une case vide vaut zéro ; une case grisée n'existe pas pour cette ligne.</p></div>
      <div class="encart"><h3>Annexes</h3><p>Les trois annexes détaillent la formation du résultat, l'état de suivi des amortissements non déduits (art. 39 C) et le tableau des biens amortis. Gardez-les avec vos justificatifs.</p></div>`;
  },
  actions: {
    formulairesOnglet(b, ctx2) {
      actif = b.dataset.form;
      ctx2.rendre();
      document.getElementById("onglet-" + actif)?.focus();
    },
    formulairesToutImprimer(b, ctx2) {
      imprimer(ctx2, false);
    },
    formulairesImprimerUn(b, ctx2) {
      imprimer(ctx2, true);
    }
  },
  init(ctx2) {
    window.addEventListener("beforeprint", () => avantImpression(ctx2));
    window.addEventListener("afterprint", apresImpression);
    document.addEventListener("keydown", (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || !t.closest(".m-formulaires .f-onglets") || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      const tabs = [...document.querySelectorAll('.m-formulaires .f-onglets [role="tab"]')];
      const i = tabs.indexOf(t);
      const j = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      tabs[j].click();
    });
  }
};

// site/js/annee.js
var REPRISE = [
  { cle: "brut", source: "brut_fin", label: "Valeur des biens (brut)" },
  { cle: "amort", source: "amo_fin", label: "Amortissements cumulés" },
  { cle: "capitaux", source: "cap142", label: "Capitaux propres" },
  // Non arrondi : l'arrondi à l'euro ne se fait que sur la liasse, sinon il s'accumule d'année en année.
  { cle: "emprunt", source: "crd_reprise", label: "Capital restant dû de l'emprunt" },
  { cle: "ard", source: "ard_fin", label: "Amortissements mis de côté (art. 39 C)" },
  { cle: "deficit", source: "def_fin", label: "Déficits LMNP non encore utilisés" },
  { cle: "alur", source: "alur_fin", label: "Fonds travaux ALUR réintégré (cumul)" },
  { cle: "pv", source: "pv_fin", label: "Amortissements de l'immeuble déduits (cumul)" }
];
var copie = (x) => JSON.parse(JSON.stringify(x));
var aujourdhui2 = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function soldesCloture(original, resultat2 = calculer(original)) {
  const dossier = separerCaution(original).dossier;
  const v = resultat2.valeurs;
  const reprise = Object.fromEntries(REPRISE.map((r) => [r.cle, v[r.source]]));
  reprise.ardImm = v.ardImm_fin;
  reprise.deficits = v.defs.fin.map((l) => ({ ...l }));
  const saisi = (x) => x !== null && x !== void 0 && x !== "";
  reprise.bilan = Object.fromEntries(Object.keys(v.clo).map((k2) => {
    const x = saisi(dossier.cloture?.[k2]) ? dossier.cloture[k2] : dossier.reprise.bilan?.[k2];
    return [k2, Number.isFinite(Number(x)) ? Math.round(Number(x) * 100) / 100 : v.clo[k2]];
  }));
  const immos = resultat2.immos.map((i) => ({
    id: i.id,
    designation: i.designation,
    cumulFin: i.cumulFin,
    bien: { id: i.id, designation: i.designation, poste: i.poste, miseEnService: i.miseEnService, valeur: i.valeur, duree: i.duree, ...i.dejaPossede ? { dejaPossede: true } : {}, sortie: i.statut === "sorti" ? i.sortie : "", logement: i.logement || "" }
  }));
  return { annee: dossier.annee, reprise, immos, etat: etatDossier(resultat2.controles), ecart: v.ecart };
}
function avertissementsCreation(dossier, resultat2 = calculer(dossier), date2 = /* @__PURE__ */ new Date()) {
  const out = [];
  if (etatDossier(resultat2.controles) === "bloquant") out.push("Il reste des alertes à l'étape 6 : les soldes repris risquent d'être faux. Vous pourrez les mettre à jour plus tard.");
  if (date2 < new Date(Number(dossier.annee) + 1, 0, 1)) out.push(`L'année ${dossier.annee} n'est pas terminée : les soldes repris sont provisoires. Pensez à les mettre à jour une fois l'année close.`);
  return out;
}
function construireAnneeSuivante(dossier, { date: date2 = aujourdhui2(), resultat: resultat2 = calculer(dossier) } = {}) {
  const s3 = soldesCloture(dossier, resultat2);
  const d = copie(dossier);
  d.annee = Number(dossier.annee) + 1;
  d.reprise = { ...s3.reprise, deficits: s3.reprise.deficits.map((l) => ({ ...l })), bilan: { ...s3.reprise.bilan } };
  d.cloture = Object.fromEntries(POSTES_BILAN.map((p3) => [p3.cle, null]));
  const fins = new Map(s3.immos.map((i) => [i.id, i.cumulFin]));
  const sortis = new Set(resultat2.immos.filter((i) => i.statut === "sorti").map((i) => i.id));
  d.immos = d.immos.filter((im) => !sortis.has(im.id)).map((im) => ({ ...im, cumulDebut: fins.has(im.id) ? fins.get(im.id) : Number(im.cumulDebut) || 0 }));
  d.journal = [];
  d.saisieFinie = false;
  d.validees = [];
  d.relus = [];
  d.quittances = [];
  d.emprunt = { ...d.emprunt, mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null, nouveau: null, aucun: null };
  d.foyer = { ...d.foyer, rembN1: null, autresRevenus: null };
  d.recurrences = (d.recurrences || []).map((r) => ({ ...r, jusqua: "", lien: "" }));
  d.liasseFaites = {};
  d.penseBete = penseBeteAnneeSuivante(d.penseBete);
  d.licences = [];
  d.source = { annee: Number(dossier.annee), date: date2 };
  return d;
}
function controleOuverture(dossierN1) {
  return calculer(dossierN1).valeurs.ecart_ouv;
}
function associerBiens(immos, sources, anneeSource) {
  const parId2 = new Map(sources.map((s3) => [s3.id, s3]));
  const nom = (x) => String(x.designation || "").trim().toLowerCase();
  const compte = (L) => L.reduce((m, x) => m.set(nom(x), (m.get(nom(x)) || 0) + 1), /* @__PURE__ */ new Map());
  const nI = compte(immos), nS = compte(sources);
  const prisesParId = new Set(immos.map((im) => parId2.get(im.id)?.id).filter(Boolean));
  const parNom = new Map(sources.filter((s3) => nom(s3) && nS.get(nom(s3)) === 1 && !prisesParId.has(s3.id)).map((s3) => [nom(s3), s3]));
  const achatAnnee = (im) => anneeSource && typeof im.miseEnService === "string" && im.miseEnService > `${anneeSource}-12-31`;
  return immos.map((im) => parId2.get(im.id) || (nom(im) && nI.get(nom(im)) === 1 && !achatAnnee(im) ? parNom.get(nom(im)) : null) || null);
}
function changementsOuverture(dossier, soldes) {
  const out = [];
  const cents = (x) => Math.round((Number(x) || 0) * 100);
  for (const r of REPRISE) {
    const avant = Number(dossier.reprise[r.cle]) || 0, apres = Number(soldes.reprise[r.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: r.label, avant, apres });
  }
  if (Number(soldes.reprise.ard) > 0 && cents(dossier.reprise.ardImm ?? -1) !== cents(soldes.reprise.ardImm ?? -1)) out.push({ label: "Part de l'immeuble dans les amortissements mis de côté", avant: Number(dossier.reprise.ardImm) || 0, apres: Number(soldes.reprise.ardImm) || 0 });
  for (const p3 of POSTES_BILAN) {
    const avant = Number(dossier.reprise.bilan?.[p3.cle]) || 0, apres = Number(soldes.reprise.bilan?.[p3.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: p3.label, avant, apres });
  }
  const annees = new Set([...dossier.reprise.deficits || [], ...soldes.reprise.deficits || []].map((l) => l.annee));
  for (const a of [...annees].sort()) {
    const m = (L) => Number((L || []).find((l) => l.annee === a)?.montant) || 0;
    if (cents(m(dossier.reprise.deficits)) !== cents(m(soldes.reprise.deficits))) out.push({ label: `Déficit de ${a} restant`, avant: m(dossier.reprise.deficits), apres: m(soldes.reprise.deficits) });
  }
  for (const b of biensManquants(dossier, soldes)) out.push({ label: `Bien ajouté : ${b.designation || "bien sans nom"}`, avant: 0, apres: Number(b.valeur) || 0 });
  const assoc = associerBiens(dossier.immos, soldes.immos, soldes.annee);
  dossier.immos.forEach((im, i) => {
    const s3 = assoc[i];
    if (!s3) return;
    const avant = Number(im.cumulDebut) || 0;
    if (cents(avant) !== cents(s3.cumulFin)) out.push({ label: `Cumul au 1er janvier : ${im.designation || "bien sans nom"}`, avant, apres: s3.cumulFin });
  });
  return out;
}
function appliquerSoldes(dossier, soldes, date2 = aujourdhui2()) {
  const d = copie(dossier);
  d.reprise = { ...d.reprise, ...soldes.reprise, deficits: (soldes.reprise.deficits || []).map((l) => ({ ...l })), bilan: { ...soldes.reprise.bilan || d.reprise.bilan } };
  const assoc = associerBiens(d.immos, soldes.immos, soldes.annee);
  d.immos = d.immos.map((im, i) => assoc[i] ? { ...im, cumulDebut: assoc[i].cumulFin } : im).filter((im, i) => !(assoc[i] && assoc[i].bien && assoc[i].bien.sortie));
  for (const s3 of biensManquants(dossier, soldes)) d.immos.push({ ...s3.bien, cumulDebut: s3.cumulFin });
  d.source = { annee: soldes.annee, date: date2 };
  return d;
}
function biensManquants(dossier, soldes) {
  const pris = new Set(associerBiens(dossier.immos, soldes.immos, soldes.annee).filter(Boolean).map((s3) => s3.id));
  return soldes.immos.filter((s3) => s3.bien && !pris.has(s3.id) && !s3.bien.sortie);
}
function biensNonRattaches(dossier, soldes) {
  const assoc = associerBiens(dossier.immos, soldes.immos, soldes.annee);
  return dossier.immos.filter((im, i) => !assoc[i] && !(im.miseEnService || "").startsWith(String(dossier.annee)));
}
function nomFichier2(dossier) {
  const n = (nomLoueur(dossier.bien) || "mon-meuble").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "-");
  return `LMNP-${n || "mon-meuble"}-${dossier.annee}.lmnp`;
}

// site/js/vues/annee.js
var cree = null;
var maj = null;
var message = null;
var TYPES3 = [{ description: "Dossier LMNP pas à pas", accept: { "application/json": [".lmnp"] } }];
function nomSuivant(ctx2, d1) {
  const n = ctx2.store.nomFichier, a = String(ctx2.dossier.annee);
  if (n && n.includes(a)) return n.split(a).join(String(d1.annee)).replace(/\.json$/i, ".lmnp");
  return nomFichier2(d1);
}
async function enregistrerNouveau(dossier, nom) {
  if ("showSaveFilePicker" in window) {
    try {
      const fichier = await window.showSaveFilePicker({ suggestedName: nom, types: TYPES3 });
      const texte3 = await texteFichier(dossier);
      const w = await fichier.createWritable();
      await w.write(texte3);
      await w.close();
      return { fichier, nom: fichier.name };
    } catch (e) {
      if (e && e.name === "AbortError") return null;
    }
  }
  const url = URL.createObjectURL(new Blob([await texteFichier(dossier)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  return { fichier: null, nom };
}
async function lireDossierPrecedent(file2, ctx2) {
  const { dossier: prec } = await lireFichierDossier(file2);
  const attendu = Number(ctx2.dossier.annee) - 1;
  if (Number(prec.annee) !== attendu) throw new Error(`Ce dossier est celui de ${prec.annee}. Choisissez le dossier ${attendu}, l'année juste avant celle-ci.`);
  const r = calculer(prec);
  const soldes = soldesCloture(prec, r);
  maj = { soldes, changements: changementsOuverture(ctx2.dossier, soldes), nonRattaches: biensNonRattaches(ctx2.dossier, soldes), nom: file2.name, etat: etatDossier(r.controles) };
  message = null;
  ctx2.rendre();
}
var montant2 = (x) => euros(x, Number.isInteger(Math.round(x * 100) / 100) ? 0 : 2);
var LIB_ETAT = { pret: "PRÊT", a_revoir: "À REVOIR", bloquant: "BLOQUANT" };
function carteCreation(ctx2) {
  const d = ctx2.dossier, r = ctx2.resultat;
  const s3 = soldesCloture(d, r);
  const av = avertissementsCreation(d, r);
  const etat6 = etatDossier(r.controles);
  return `<section class="carte" aria-labelledby="t-creer"><div class="carte-tete"><h2 id="t-creer">Créer le dossier ${d.annee + 1}</h2>
      <span class="etat-mini ${etat6}">Dossier ${d.annee} : ${LIB_ETAT[etat6]}</span></div>
    <div class="carte-corps">
      <p>L'appli prépare un nouveau fichier pour ${d.annee + 1}. Votre dossier ${d.annee} reste tel quel.</p>
      <div class="deux">
        <div><h3>Ce qui est repris</h3>
          <table class="grille soldes"><caption class="sr-only">Soldes de clôture ${d.annee} repris au 1er janvier ${d.annee + 1}</caption>
          <tbody>${REPRISE.map((x) => `<tr><th scope="row">${esc(x.label)}</th><td class="num">${euros(s3.reprise[x.cle])}</td></tr>`).join("")}</tbody></table>
          <ul class="liste">
            <li>Vos biens amortis : le cumul au 31 décembre devient le cumul au 1er janvier.</li>
            <li>Votre bien, votre locataire et votre bail et vos revenus du foyer.</li>
            <li>Vos récurrences (charges qui reviennent).</li>
          </ul></div>
        <div><h3>Ce qui repart à zéro</h3>
          <ul class="liste">
            <li>Le journal des recettes et dépenses.</li>
            <li>Les 12 lignes de l'emprunt et le capital restant dû selon la banque.</li>
            <li>Le capital à rembourser l'an prochain.</li>
            <li>Les cases de la liasse cochées.</li>
            <li>Dans les récurrences : la date « générée jusqu'au » et le lien du justificatif.</li>
          </ul></div>
      </div>
      ${av.length ? `<div class="etat a_revoir avert"><span>${av.map(esc).join("<br>")}</span></div>` : ""}
      ${s3.ecart !== 0 ? `<div class="etat bloquant avert"><span>Le bilan ${d.annee} n'est pas équilibré (écart de ${euros(s3.ecart)}). Le bilan d'ouverture ${d.annee + 1} ne le sera pas non plus.</span></div>` : ""}
      ${ctx2.store.modifie ? `<p class="note">Votre dossier ${d.annee} a des modifications non enregistrées. Enregistrez-le d'abord.</p>` : ""}
      <div class="boutons">
        ${ctx2.store.modifie ? `<button type="button" class="bouton" data-action="annee-enregistrer">Enregistrer le dossier ${d.annee}</button>` : ""}
        <button type="button" class="bouton plein" data-action="annee-creer">Créer le dossier ${d.annee + 1}</button>
      </div>
    </div></section>`;
}
function carteCree() {
  if (!cree) return "";
  const ok = cree.ecart === 0;
  return `<section class="carte cree" aria-labelledby="t-cree" role="status"><div class="carte-tete"><h2 id="t-cree">Dossier ${cree.dossier.annee} enregistré</h2></div>
    <div class="carte-corps">
      <p>Fichier : <strong>${esc(cree.nom)}</strong>${cree.fichier ? "" : " (dans vos téléchargements)"}.</p>
      <div class="etat ${ok ? "pret" : "bloquant"} avert"><span>${ok ? `Bilan d'ouverture ${cree.dossier.annee} équilibré.` : `Écart de ${euros(cree.ecart)} dans le bilan d'ouverture ${cree.dossier.annee}. Corrigez le dossier ${cree.dossier.annee - 1}, puis utilisez « Mettre à jour les soldes d'ouverture ». Si l'écart persiste, faites-vous accompagner.`}</span></div>
      <div class="boutons"><button type="button" class="bouton citron" data-action="annee-ouvrir">Ouvrir le dossier ${cree.dossier.annee}</button>
      <button type="button" class="bouton" data-action="annee-fermer">Rester sur ce dossier</button></div>
    </div></section>`;
}
function carteMaj(ctx2) {
  const d = ctx2.dossier, src = d.source || {};
  const lien = src.annee ? `<p>Soldes repris du dossier <strong>${esc(src.annee)}</strong>${src.date ? ` le <strong>${esc(dateFr(src.date))}</strong>` : ""}.</p>` : `<p>Ce dossier n'a pas été créé à partir d'un dossier ${d.annee - 1}.</p>`;
  let detail2 = "";
  if (maj) {
    const ch = maj.changements;
    detail2 = `<div class="maj" aria-live="polite"><h3>Dossier ${maj.soldes.annee} lu : ${esc(maj.nom)}</h3>
      ${maj.etat === "bloquant" ? `<div class="etat bloquant avert"><span>Ce dossier ${maj.soldes.annee} est encore BLOQUANT : ses soldes risquent d'être faux.</span></div>` : ""}
      ${maj.nonRattaches.length ? `<div class="etat a_revoir avert"><span>${pl(maj.nonRattaches.length, "bien de ce dossier introuvable", "biens de ce dossier introuvables")} dans le dossier ${maj.soldes.annee} : leur cumul n'est pas modifié (${maj.nonRattaches.map((i) => esc(i.designation || "sans nom")).join(", ")}).</span></div>` : ""}
      ${ch.length ? `<div class="defile"><table class="grille"><caption class="sr-only">Changements proposés</caption><thead><tr><th scope="col">Solde</th><th scope="col" class="num">Actuel</th><th scope="col" class="num">Nouveau</th></tr></thead>
        <tbody>${ch.map((c) => `<tr><th scope="row">${esc(c.label)}</th><td class="num">${montant2(c.avant)}</td><td class="num">${montant2(c.apres)}</td></tr>`).join("")}</tbody></table></div>
        <div class="boutons"><button type="button" class="bouton plein" data-action="annee-appliquer">Appliquer ${pl(ch.length, "changement", "changements")}</button><button type="button" class="bouton" data-action="annee-annuler">Annuler</button></div>` : `<p>Les soldes d'ouverture sont déjà à jour : rien à changer.</p><div class="boutons"><button type="button" class="bouton" data-action="annee-annuler">Fermer</button></div>`}
    </div>`;
  }
  return `<section class="carte" aria-labelledby="t-maj"><div class="carte-tete"><h2 id="t-maj">Mettre à jour les soldes d'ouverture</h2></div>
    <div class="carte-corps">
      ${lien}
      <p>Vous avez corrigé le dossier ${d.annee - 1} après avoir créé celui-ci ? Choisissez le fichier ${d.annee - 1} : l'appli recalcule ses soldes de clôture et vous montre ce qui change avant de remplacer quoi que ce soit.</p>
      <div class="boutons"><button type="button" class="bouton" data-action="annee-choisir">Choisir le dossier ${d.annee - 1}</button></div>
      <label class="sr-only" for="annee-fichier-prec">Dossier ${d.annee - 1}</label>
      <input type="file" id="annee-fichier-prec" accept=".lmnp,.json,application/json" hidden>
      ${detail2}
    </div></section>`;
}
var annee_default = {
  id: "annee",
  titre: "Année suivante",
  sous: "reprise des soldes",
  icone: "→",
  /** Changement de dossier : rien de l'ancien ne reste à l'écran. */
  reinitialiser() {
    cree = null;
    maj = null;
    message = null;
  },
  rendre(ctx2) {
    return `<div class="m-annee">` + entete("Outils", "Année suivante", "Une comptabilité se continue d'une année sur l'autre. Une fois l'année close, l'appli crée le dossier suivant avec les bons chiffres de départ.") + (message ? `<div class="etat ${message.type}" role="status"><span>${esc(message.texte)}</span></div>` : "") + carteCree() + carteCreation(ctx2) + carteMaj(ctx2) + `</div>`;
  },
  aside(ctx2) {
    return `<div class="pourquoi"><h3>Quand le faire ?</h3><p>Après la clôture de l'année, en janvier, ou après avoir déposé la liasse au printemps.</p><p>Si vous corrigez ensuite l'ancien dossier, mettez à jour les soldes d'ouverture du nouveau.</p></div>
      <div class="encart"><h3>Deux fichiers, deux années</h3><p>Chaque année a son propre fichier .lmnp. Gardez-les tous : ils servent de justificatif pendant 6 ans.</p></div>`;
  },
  actions: {
    "annee-enregistrer": async (b, ctx2) => {
      if (await ctx2.enregistrer()) ctx2.toast("Dossier enregistré sur votre ordinateur.");
    },
    "annee-creer": async (b, ctx2) => {
      const d = ctx2.dossier, r = ctx2.resultat;
      const av = avertissementsCreation(d, r);
      if (av.length && !confirm(av.join("\n\n") + `

Créer quand même le dossier ${d.annee + 1} ?`)) return;
      const d1 = construireAnneeSuivante(d, { date: aujourdhui2(), resultat: r });
      const res = await enregistrerNouveau(d1, nomSuivant(ctx2, d1));
      if (!res) return;
      cree = { dossier: d1, nom: res.nom, fichier: res.fichier, protege: coffreActuel(), ecart: controleOuverture(d1) };
      message = null;
      ctx2.toast(`Dossier ${d1.annee} enregistré.`);
      ctx2.rendre();
    },
    "annee-ouvrir": (b, ctx2) => {
      if (!cree) return;
      if (ctx2.store.modifie && !confirm(`Votre dossier ${ctx2.dossier.annee} a des modifications non enregistrées. Ouvrir le dossier ${cree.dossier.annee} quand même ?`)) return;
      const c = cree;
      cree = null;
      ctx2.remplacer(c.dossier, { fichier: c.fichier, nomFichier: c.nom, protege: c.protege });
      ctx2.toast(`Dossier ${c.dossier.annee} ouvert.`);
      ctx2.aller("accueil");
    },
    "annee-fermer": (b, ctx2) => {
      cree = null;
      ctx2.rendre();
    },
    "annee-choisir": async (b, ctx2) => {
      let file2 = null;
      if ("showOpenFilePicker" in window) {
        try {
          const [h] = await window.showOpenFilePicker({ types: [{ description: "Dossier LMNP pas à pas", accept: { "application/json": [".lmnp", ".json"] } }] });
          file2 = await h.getFile();
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      if (!file2) return document.getElementById("annee-fichier-prec")?.click();
      try {
        await lireDossierPrecedent(file2, ctx2);
      } catch (e) {
        maj = null;
        message = { type: "bloquant", texte: e.message };
        ctx2.rendre();
      }
    },
    "annee-appliquer": (b, ctx2) => {
      if (!maj) return;
      if (Number(maj.soldes.annee) !== Number(ctx2.dossier.annee) - 1) {
        maj = null;
        message = { type: "bloquant", texte: `Ces soldes ne sont pas ceux de ${ctx2.dossier.annee - 1} : choisissez de nouveau le dossier ${ctx2.dossier.annee - 1}.` };
        return ctx2.rendre();
      }
      const n = maj.changements.length;
      const nouveau = appliquerSoldes(ctx2.dossier, maj.soldes, aujourdhui2());
      Object.assign(ctx2.dossier, nouveau);
      maj = null;
      const { ecart_ouv: ecart, ouv_ok: ok } = calculer(ctx2.dossier).valeurs;
      message = ok ? { type: "pret", texte: `${pl(n, "solde", "soldes")} mis à jour. Bilan d'ouverture équilibré. Pensez à enregistrer.` } : { type: "bloquant", texte: `${pl(n, "solde", "soldes")} mis à jour, mais le bilan d'ouverture a un écart de ${euros(ecart)}. Vérifiez le dossier ${ctx2.dossier.annee - 1} ; si l'écart persiste, faites-vous accompagner.` };
      ctx2.changer();
    },
    "annee-annuler": (b, ctx2) => {
      maj = null;
      ctx2.rendre();
    }
  },
  onChange(el3, ctx2) {
    if (el3.id !== "annee-fichier-prec") return false;
    const f = el3.files && el3.files[0];
    el3.value = "";
    if (f) lireDossierPrecedent(f, ctx2).catch((e) => {
      maj = null;
      message = { type: "bloquant", texte: e.message };
      ctx2.rendre();
    });
    return true;
  }
};

// site/js/categorie-fenetre.js
var suite = null;
var dlg2 = () => $("#dlg-cat-perso");
function ouvrirAjoutCategorie({ sens = "depense", apres }) {
  preparer2();
  suite = apres;
  const types = sens === "recette" ? ["produit", "charge"] : ["charge", "produit"];
  $("#cp-base").replaceChildren(new Option("Choisir…", ""), ...types.map((t) => {
    const g = document.createElement("optgroup");
    g.label = t === "produit" ? "Recettes" : "Dépenses";
    g.append(...BASES.filter((c) => c.type === t).map((c) => new Option(c.label, c.id)));
    return g;
  }));
  $("#cp-nom").value = "";
  $("#cp-erreur").textContent = "";
  dlg2().showModal();
  $("#cp-nom").focus();
}
var pret = false;
function preparer2() {
  if (pret) return;
  pret = true;
  $("#form-cat-perso").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = ajouterPerso(store.dossier, { nom: $("#cp-nom").value, base: $("#cp-base").value });
    if (r.erreur) {
      $("#cp-erreur").textContent = r.erreur;
      ($("#cp-nom").value.trim().length < 2 ? $("#cp-nom") : $("#cp-base")).focus();
      return;
    }
    const f = suite;
    suite = null;
    dlg2().close();
    f?.(r.id);
  });
  $("#form-cat-perso").addEventListener("input", () => {
    $("#cp-erreur").textContent = "";
  });
}

// site/js/vues/categories.js
var TYPES4 = { produit: "Recette", charge: "Dépense", fiscal: "Fiscal", immobilisation: "Achat amortissable", hors_resultat: "Hors résultat" };
function miennes(d) {
  const L = d.categoriesPerso || [], total3 = (id) => d.journal.filter((l) => l.perso === id && String(l.date).startsWith(String(d.annee))).reduce((s3, l) => s3 + (Number(l.montant) || 0), 0);
  return `<section class="carte"><div class="carte-tete"><h2>Vos catégories</h2><button type="button" class="bouton plein" data-action="catAjouter">+ Ajouter une catégorie</button></div>
    ${L.length ? `<ul class="c-miennes">${L.map((p3) => `<li><span><strong>${esc(p3.nom)}</strong><small>compte comme : ${esc(CAT[p3.base].label)}</small></span><span class="c-total">${euros(total3(p3.id), 2)}</span><button type="button" class="bouton petit danger" data-action="catSupprimer" data-id="${esc(p3.id)}" aria-label="Supprimer la catégorie ${esc(p3.nom)}">Supprimer</button></li>`).join("")}</ul>` : '<p class="vide">Un nom à vous, par exemple « Ménage entre deux locataires ». Il sert à vous y retrouver : la liasse utilise la catégorie à laquelle vous le rattachez.</p>'}</section>`;
}
var ouiNon = (b) => b ? '<span class="c-oui">Oui</span>' : '<span class="c-non">Non</span>';
var categories_default = {
  id: "categories",
  titre: "Catégories",
  sous: "aide-mémoire du journal",
  icone: "≡",
  rendre(ctx2) {
    const tot = ctx2.resultat && ctx2.resultat.valeurs && ctx2.resultat.valeurs.totCat || {};
    const an2 = ctx2.dossier.annee;
    const KB = regles(an2).cases["2033-B"];
    const lignes4 = CATEGORIES.map((c) => {
      const t = Number(tot[c.id]) || 0;
      return `<tr>
        <th scope="row">${esc(c.label)}</th>
        <td><span class="c-type c-${esc(c.type)}">${esc(TYPES4[c.type] || c.type)}</span></td>
        <td class="num">${c.ligne ? esc(KB[POSTE_2033B[c.ligne]]) : '<span class="c-non" aria-label="aucune">—</span>'}</td>
        <td>${ouiNon(c.plafond39C)}</td>
        <td>${ouiNon(c.reintegree)}</td>
        <td class="c-aide">${esc(c.aide)}</td>
        <td class="num c-total">${t ? euros(t, 2) : '<span class="c-non" aria-label="zéro">—</span>'}</td></tr>`;
    }).join("");
    return `<div class="m-categories">
    ${entete("Outils", "Catégories du journal", "Chaque catégorie est rattachée à une ligne du compte de résultat (2033-B). Vous choisissez la catégorie dans le journal : l’appli range le montant dans la bonne case de la liasse.")}
    ${miennes(ctx2.dossier)}
    <section class="carte"><div class="carte-tete"><h2>Les ${CATEGORIES.length} catégories et leur total ${esc(an2)}</h2></div>
      <div class="defile"><table class="grille c-table">
        <caption class="sr-only">Catégories du journal : type, ligne de la 2033-B, plafond 39 C, réintégration, usage et total de l’exercice ${esc(an2)}</caption>
        <thead><tr><th scope="col">Catégorie</th><th scope="col">Type</th><th scope="col" class="num">Ligne 2033-B</th><th scope="col">Dans le plafond 39 C</th><th scope="col">Réintégrée fiscalement</th><th scope="col">À utiliser pour…</th><th scope="col" class="num">Total de l’exercice</th></tr></thead>
        <tbody>${lignes4}</tbody>
      </table></div>
      <p class="c-note"><strong>Intérêts d’emprunt et assurance emprunteur :</strong> ils se saisissent à l’étape 4 « L’emprunt », pas dans le journal. Seule exception : une assurance payée à part, qui n’est pas dans le tableau de la banque. <button type="button" class="bouton petit" data-etape="4">Aller à l’étape 4</button></p>
    </section>
    </div>`;
  },
  actions: {
    catAjouter: (b, ctx2) => ouvrirAjoutCategorie({ apres: () => ctx2.changer() }),
    catSupprimer: (b, ctx2) => {
      const p3 = (ctx2.dossier.categoriesPerso || []).find((x) => x.id === b.dataset.id);
      if (!p3) return;
      const n = ctx2.dossier.journal.filter((l) => l.perso === p3.id).length;
      if (!confirm(`Supprimer la catégorie « ${p3.nom} » ?${n ? ` ${n} ligne${n > 1 ? "s" : ""} du journal ${n > 1 ? "resteront" : "restera"}, dans « ${CAT[p3.base].label} ». La liasse ne change pas.` : ""}`)) return;
      supprimerPerso(ctx2.dossier, p3.id);
      ctx2.changer();
      ctx2.toast("Catégorie supprimée.");
    }
  },
  aside(ctx2) {
    const KB = regles(ctx2?.dossier?.annee).cases["2033-B"];
    return `<div class="pourquoi"><h3>Comment lire ce tableau</h3>
      <p><strong>Ligne 2033-B :</strong> la case du compte de résultat où le montant est reporté. ${esc(KB.productionServices)} : recettes ; ${esc(KB.autresProduits)} : autres produits ; ${esc(KB.chargesExternes)} : charges externes ; ${esc(KB.impots)} : impôts et taxes.</p>
      <p><strong>Plafond 39 C :</strong> en LMNP, l’amortissement ne peut pas créer de déficit. Les charges marquées « Oui » réduisent la part d’amortissement déductible ; le reste est mis de côté pour les années suivantes.</p>
      <p><strong>Réintégrée :</strong> comptée en charge, puis ajoutée au résultat fiscal car non déductible.</p></div>
      <div class="encart"><h3>Un doute sur une dépense ?</h3><p>Un objet de plus de 500 € ou des travaux qui améliorent le logement ne sont pas des charges : choisissez « Achat amortissable » et ajoutez le bien à l’étape 3.</p></div>`;
  }
};

// site/js/pdf.js
var WINANSI = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "œ": 156, "Œ": 140, " ": 160, " ": 32 };
function winAnsi(texte3) {
  const out = [];
  for (const c of String(texte3 ?? "")) {
    const code = c.codePointAt(0);
    if (WINANSI[c] !== void 0) out.push(WINANSI[c]);
    else if (code >= 32 && code <= 126 || code >= 160 && code <= 255) out.push(code);
    else if (c === "	") out.push(32);
    else out.push(63);
  }
  return out;
}
function chainePdf(texte3) {
  let s3 = "(";
  for (const b of winAnsi(texte3)) {
    if (b === 40 || b === 41 || b === 92) s3 += "\\" + String.fromCharCode(b);
    else if (b < 32 || b > 126) s3 += "\\" + b.toString(8).padStart(3, "0");
    else s3 += String.fromCharCode(b);
  }
  return s3 + ")";
}
var CHASSE = { " ": 278, " ": 278, ",": 278, ".": 278, ":": 278, ";": 278, "-": 333, "'": 191, "(": 333, ")": 333, "/": 278, "i": 222, "j": 222, "l": 222, "f": 278, "t": 278, "r": 333, "I": 278, "m": 833, "w": 722, "M": 833, "W": 944, "€": 556 };
var largeur = (texte3, taille3) => [...String(texte3)].reduce((n, c) => n + (CHASSE[c] ?? 556), 0) * taille3 / 1e3;
function couper(texte3, taille3, max) {
  const lignes4 = [];
  let ligne2 = "";
  for (const mot2 of String(texte3).split(/\s+/).filter(Boolean)) {
    const essai = ligne2 ? ligne2 + " " + mot2 : mot2;
    if (largeur(essai, taille3) > max && ligne2) {
      lignes4.push(ligne2);
      ligne2 = mot2;
    } else ligne2 = essai;
  }
  if (ligne2) lignes4.push(ligne2);
  return lignes4;
}
function construirePdf(elements, { titre = "Document" } = {}) {
  const H = 842;
  let flux = "";
  for (const e of elements) {
    if (e.t === "trait") {
      flux += `${(e.epaisseur ?? 0.8).toFixed(2)} w ${e.x1.toFixed(2)} ${(H - e.y1).toFixed(2)} m ${e.x2.toFixed(2)} ${(H - e.y2).toFixed(2)} l S
`;
    } else {
      const taille3 = e.taille ?? 11;
      const x = e.droite ? e.x - largeur(e.texte, taille3) : e.x;
      flux += `BT /${e.gras ? "F2" : "F1"} ${taille3} Tf ${x.toFixed(2)} ${(H - e.y).toFixed(2)} Td ${chainePdf(e.texte)} Tj ET
`;
    }
  }
  const objets = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    null,
    // flux de contenu
    `<< /Title ${chainePdf(titre)} /Producer (LMNP pas a pas) >>`
  ];
  const octets2 = [];
  const ajouter = (s3) => {
    for (let i = 0; i < s3.length; i++) octets2.push(s3.charCodeAt(i) & 255);
  };
  const decalages = [];
  ajouter("%PDF-1.4\n%âãÏÓ\n");
  objets.forEach((o, i) => {
    decalages.push(octets2.length);
    if (o === null) ajouter(`${i + 1} 0 obj
<< /Length ${flux.length} >>
stream
${flux}endstream
endobj
`);
    else ajouter(`${i + 1} 0 obj
${o}
endobj
`);
  });
  const xref = octets2.length;
  ajouter(`xref
0 ${objets.length + 1}
0000000000 65535 f 
`);
  for (const d of decalages) ajouter(String(d).padStart(10, "0") + " 00000 n \n");
  ajouter(`trailer
<< /Size ${objets.length + 1} /Root 1 0 R /Info ${objets.length} 0 R >>
startxref
${xref}
%%EOF
`);
  return new Uint8Array(octets2);
}

// site/js/quittances.js
var MAX_QUITTANCES = 600;
var NOMS_MOIS3 = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
var arrondi2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
var euros22 = (n) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(arrondi2(n)) + " €";
var dateFr4 = (iso3) => /^\d{4}-\d{2}-\d{2}$/.test(iso3 || "") ? iso3.split("-").reverse().join("/") : "";
var joursDansMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
var moisValide = (m) => typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
function nomMois(mois2) {
  if (!moisValide(mois2)) return "";
  const [a, m] = mois2.split("-").map(Number);
  return `${NOMS_MOIS3[m - 1]} ${a}`;
}
function periode(mois2) {
  if (!moisValide(mois2)) return "";
  const [a, m] = mois2.split("-").map(Number);
  return `du 1er ${NOMS_MOIS3[m - 1]} ${a} au ${joursDansMois(a, m)} ${NOMS_MOIS3[m - 1]} ${a}`;
}
function paiementPropose(mois2, jour) {
  if (!moisValide(mois2)) return "";
  const [a, m] = mois2.split("-").map(Number);
  const j = Math.min(Math.max(1, Math.round(Number(jour) || 1)), joursDansMois(a, m));
  return `${mois2}-${String(j).padStart(2, "0")}`;
}
function manquants(d) {
  const G = d.gestion || {}, B = d.bien || {};
  const m = [];
  if (!B.nom) m.push("votre nom (bailleur)");
  if (!B.domicile) m.push("votre adresse");
  if (!B.adresse) m.push("l'adresse du logement loué");
  if (!G.locNom) m.push("le nom du locataire");
  return m;
}
function verifier(d, { mois: mois2, loyer, charges, paiement }) {
  const p3 = [];
  if (!moisValide(mois2)) p3.push("Choisissez le mois.");
  else if (Number(mois2.slice(0, 4)) !== d.annee) p3.push(`Le mois doit être en ${d.annee}, l'année de ce dossier.`);
  if (!(Number(loyer) > 0) || Number(loyer) > 1e6) p3.push("Indiquez le loyer hors charges encaissé.");
  if (charges !== null && charges !== "" && (Number(charges) < 0 || Number(charges) > 1e6 || !Number.isFinite(Number(charges)))) p3.push("Le montant des charges est incorrect.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paiement || "")) p3.push("Indiquez la date à laquelle le locataire a payé.");
  return p3;
}
function relecture(d, { mois: mois2, loyer, charges, paiement }) {
  const G = d.gestion || {}, f = euros22, L = Number(loyer) || 0, C = Number(charges) || 0;
  const duL = Number(G.loyerHC) || 0, duC = Number(G.charges) || 0, alertes2 = [], notes = [];
  const partiel = "Une quittance ne se délivre que pour un paiement complet : pour un paiement partiel, la loi prévoit un reçu.";
  const comparees = duC > 0 || C === 0;
  const trop = comparees ? L + C - duL - duC : L - duL;
  if (!(duL > 0)) notes.push("Indiquez le loyer dans Locataire et bail : l'appli pourra vérifier ce montant.");
  else {
    if (L < duL - 5e-3) alertes2.push(`Le loyer reçu (${f(L)}) est inférieur au loyer indiqué dans Locataire et bail (${f(duL)}). ${partiel}`);
    if (duC > 0 && C < duC - 5e-3) alertes2.push(L + C > duL + duC - 5e-3 ? `Le loyer reçu (${f(L)}) contient sans doute les charges (${f(duC)} prévues) : séparez les deux montants avec « Modifier ».` : `Les charges reçues (${f(C)}) sont inférieures aux charges indiquées dans Locataire et bail (${f(duC)}). ${partiel}`);
    if (!comparees) notes.push(`Les charges (${f(C)}) ne sont pas dans Locataire et bail : ajoutez-les pour que l'appli les vérifie.`);
    if (trop > duL * 0.1) alertes2.push(`Le montant reçu (${f(comparees ? L + C : L)}) dépasse nettement celui du bail (${f(comparees ? duL + duC : duL)}). Un loyer noté deux fois, ou le retard d'un autre mois ? La quittance ne doit porter que ce mois.`);
    else if (trop > 5e-3) notes.push(`Le montant reçu dépasse de ${f(trop)} celui du bail. Si le loyer ou les charges ont été révisés, mettez à jour Locataire et bail.`);
  }
  const autre = (d.quittances || []).find((x) => x.mois === mois2);
  if (autre) alertes2.push(`Une quittance de ${nomMois(mois2)} existe déjà (${f((Number(autre.loyer) || 0) + (Number(autre.charges) || 0))}, payée le ${dateFr4(autre.paiement)}). Si vous validez, la nouvelle la remplace dans votre dossier.`);
  if (avantLeBail(d, mois2)) alertes2.push(`Le bail commence le ${dateFr4(G.bailDebut)} : ce mois concerne peut-être un autre locataire que ${uneLigne(G.locNom)}.`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(paiement || "") && paiement > aujourdhuiLocal()) alertes2.push("La date de paiement est dans le futur : une quittance se délivre une fois l'argent reçu.");
  const lignes4 = lignesDuMois(d, mois2);
  if (["loyers", "charges_refact"].some((c) => lignes4.filter((l) => l.categorie === c).length > 1)) notes.push(`Lignes du journal pour ce mois : ${lignes4.slice(0, 8).map((l) => `${uneLigne(l.libelle).slice(0, 60) || "sans libellé"} (${f(l.montant)}, ${dateFr4(l.date)})`).join(" ; ")}${lignes4.length > 8 ? " ; …" : ""}.`);
  return { alertes: alertes2, notes };
}
var aujourdhuiLocal = () => {
  const n = /* @__PURE__ */ new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};
function avantLeBail(d, mois2) {
  const b = d.gestion?.bailDebut;
  return moisValide(mois2) && /^\d{4}-\d{2}-\d{2}$/.test(b || "") && mois2 < b.slice(0, 7);
}
function lignesDuMois(d, mois2) {
  const L1 = (d.logements || []).length > 1 ? d.logements[0].id : "";
  return (d.journal || []).filter((l) => ["loyers", "charges_refact"].includes(l.categorie) && (!L1 || !l.logement || l.logement === L1) && (typeof l.mois === "string" ? l.mois : String(l.date || "").slice(0, 7)) === mois2);
}
function moisAvantLeBail(d) {
  const faits = new Set((d.quittances || []).map((q) => q.mois));
  const m = (d.journal || []).filter((l) => l.categorie === "loyers").map((l) => typeof l.mois === "string" ? l.mois : String(l.date || "").slice(0, 7));
  return new Set(m.filter((x) => String(d.annee) === x.slice(0, 4) && avantLeBail(d, x) && !faits.has(x))).size;
}
function loyersSansQuittance(d, aujourdhui5 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  const L1 = (d.logements || []).length > 1 ? d.logements[0].id : "";
  const faits = new Set((d.quittances || []).map((q) => q.mois));
  const parMois = /* @__PURE__ */ new Map();
  for (const l of d.journal || []) {
    if (l.categorie !== "loyers" && l.categorie !== "charges_refact") continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date || "") || l.date > aujourdhui5 || !Number.isFinite(Number(l.montant)) || L1 && l.logement && l.logement !== L1) continue;
    const mois2 = typeof l.mois === "string" ? l.mois : l.date.slice(0, 7);
    if (!moisValide(mois2) || Number(mois2.slice(0, 4)) !== Number(d.annee) || faits.has(mois2) || avantLeBail(d, mois2)) continue;
    const x = parMois.get(mois2) || { mois: mois2, loyer: 0, charges: 0, paiement: "" };
    x[l.categorie === "loyers" ? "loyer" : "charges"] += Number(l.montant);
    if (l.date > x.paiement) x.paiement = l.date;
    parMois.set(mois2, x);
  }
  return [...parMois.values()].map((x) => ({ ...x, loyer: arrondi2(x.loyer), charges: arrondi2(x.charges) })).filter((x) => x.loyer > 0).sort((a, b) => a.mois.localeCompare(b.mois));
}
function messageQuittance(d, q) {
  return {
    sujet: `Quittance de loyer — ${nomMois(q.mois)}`,
    texte: `Bonjour,

Veuillez trouver ci-joint votre quittance de loyer pour la période ${periode(q.mois)}.

Bien cordialement,
${uneLigne(nomLoueur(d.bien)).slice(0, 200)}`
  };
}
function nomFichierQuittance(q, locataire) {
  const nom = String(locataire || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 _-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  return `Quittance ${q.mois}${nom ? " " + nom : ""}.pdf`;
}
function valider2(d, saisie, { aujourdhui: aujourdhui5 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), uid: uid2 = () => Math.random().toString(36).slice(2, 10) } = {}) {
  const pb = verifier(d, saisie);
  if (pb.length) throw new Error(pb.join(" "));
  const q = {
    id: uid2(),
    mois: saisie.mois,
    loyer: arrondi2(saisie.loyer),
    charges: arrondi2(saisie.charges || 0),
    paiement: saisie.paiement,
    emise: aujourdhui5,
    lignes: [],
    // À qui et pour quoi elle a été validée : un changement de locataire ne réécrit pas les quittances passées.
    pour: { nom: uneLigne(d.gestion?.locNom), mail: String(d.gestion?.locMail || "").trim(), adresse: uneLigne(d.bien?.adresse) }
  };
  d.journal = d.journal || [];
  const ajoutees = [], reprises = [], ecarts = [], dejaDansLAnnee = [], peutEtreDecembre = [];
  const apres = Number(String(q.paiement).slice(0, 4)) > Number(d.annee);
  const L1 = (d.logements || []).length > 1 ? d.logements[0].id : "";
  const dansLeMois = (l) => (typeof l.mois === "string" ? l.mois : typeof l.date === "string" ? l.date.slice(0, 7) : "") === q.mois && (!L1 || !l.logement || l.logement === L1);
  for (const [categorie, montant5, libelle] of [["loyers", q.loyer, "Loyer"], ["charges_refact", q.charges, "Charges"]]) {
    if (!(montant5 > 0)) continue;
    const lignes4 = d.journal.filter((l) => l.categorie === categorie && dansLeMois(l));
    const existante = lignes4[0];
    if (existante) {
      const total3 = arrondi2(lignes4.reduce((s3, l) => s3 + (Number(l.montant) || 0), 0));
      q.lignes.push(...lignes4.map((l) => l.id));
      reprises.push(existante);
      if (apres) dejaDansLAnnee.push(existante);
      if (q.mois.endsWith("-01") && typeof existante.mois !== "string" && (Number(d.reprise?.bilan?.clients) || 0) > 0) peutEtreDecembre.push(existante);
      if (total3 !== montant5) ecarts.push({ libelle: existante.libelle, journal: total3, quittance: montant5 });
    } else if (apres) {
      q.aRecevoir = arrondi2((q.aRecevoir || 0) + montant5);
    } else {
      const l = { id: uid2(), date: q.paiement, libelle: `${libelle} — ${nomMois(q.mois)}`, categorie, montant: montant5, justificatif: "", remarque: "Quittance émise", ...q.paiement.slice(0, 7) !== q.mois ? { mois: q.mois } : {}, ...L1 ? { logement: L1 } : {} };
      d.journal.push(l);
      q.lignes.push(l.id);
      ajoutees.push(l);
    }
  }
  d.quittances = (d.quittances || []).filter((x) => x.mois !== q.mois);
  d.quittances.push(q);
  d.quittances.sort((a, b) => a.mois.localeCompare(b.mois));
  if (d.quittances.length > MAX_QUITTANCES) d.quittances = d.quittances.slice(-MAX_QUITTANCES);
  return { quittance: q, ajoutees, reprises, ecarts, dejaDansLAnnee, peutEtreDecembre };
}
function destinataire(d, q) {
  const G = d.gestion || {}, p3 = q.pour;
  if (!p3 && avantLeBail(d, q.mois) && q.emise) return { nom: "", mail: "", adresse: d.bien?.adresse || "", perdu: true };
  if (!p3) return { nom: G.locNom || "", mail: String(G.locMail || "").trim(), adresse: d.bien?.adresse || "" };
  return { nom: p3.nom, mail: uneLigne(G.locNom) === p3.nom ? String(G.locMail || "").trim() : p3.mail, adresse: p3.adresse };
}
var uneLigne = (s3) => String(s3 ?? "").replace(/\s+/g, " ").trim();
function phraseQuittance(d, q) {
  const B = d.bien || {}, qui = destinataire(d, q);
  const total3 = arrondi2((Number(q.loyer) || 0) + (Number(q.charges) || 0));
  return `Je soussigné(e) ${uneLigne(nomLoueur(B))}, bailleur du logement désigné ci-dessus, déclare avoir reçu de ${uneLigne(qui.nom)} la somme de ${euros22(total3)} au titre du loyer${Number(q.charges) > 0 ? " et des charges" : ""} de la période ${periode(q.mois)}, et lui en donne quittance, sous réserve de tous mes droits.`;
}
function alertesTexte(d) {
  const B = d.bien || {}, G = d.gestion || {};
  const a = [];
  for (const [nom, valeur2] of [["du bailleur", nomLoueur(B)], ["du locataire", G.locNom]]) {
    const v = uneLigne(valeur2);
    if (/[0-9€]/.test(v) || v.length > 80 || /quittance|somme de|solde de/i.test(v)) a.push(`Le nom ${nom} contient autre chose qu'un nom (chiffres, montant ou phrase) : relisez la phrase ci-dessous, c'est elle que vous signez.`);
  }
  return a;
}
function pdfQuittance(d, q) {
  const B = d.bien || {}, G = d.gestion || {}, qui = destinataire(d, q);
  const total3 = arrondi2(q.loyer + q.charges);
  const libCharges = G.chargesMode === "Forfait" ? "Charges (forfait)" : G.chargesMode === "Provision" ? "Provision pour charges" : "Charges";
  const E = [];
  const t = (x, y2, texte3, o = {}) => E.push({ t: "texte", x, y: y2, texte: texte3, ...o });
  const trait = (y2) => E.push({ t: "trait", x1: 60, y1: y2, x2: 535, y2, epaisseur: 0.6 });
  t(60, 80, "QUITTANCE DE LOYER", { taille: 20, gras: true });
  t(60, 102, `Période ${periode(q.mois)}`, { taille: 11 });
  trait(118);
  t(60, 145, "Bailleur", { taille: 9, gras: true });
  t(60, 160, nomLoueur(B), { taille: 11 });
  couper(B.domicile || "", 10, 220).slice(0, 3).forEach((l, i) => t(60, 175 + i * 13, l, { taille: 10 }));
  t(320, 145, "Locataire", { taille: 9, gras: true });
  t(320, 160, qui.nom || "", { taille: 11 });
  t(60, 225, "Logement loué", { taille: 9, gras: true });
  couper(qui.adresse || "", 10, 470).slice(0, 2).forEach((l, i) => t(60, 240 + i * 13, l, { taille: 10 }));
  const phrase = phraseQuittance(d, q);
  let y = 290;
  for (const l of couper(phrase, 10.5, 475)) {
    t(60, y, l, { taille: 10.5 });
    y += 15;
  }
  y += 18;
  trait(y - 12);
  t(60, y, "Détail du paiement", { taille: 11, gras: true });
  y += 22;
  t(60, y, "Loyer hors charges", { taille: 11 });
  t(535, y, euros22(q.loyer), { taille: 11, droite: true });
  y += 18;
  if (q.charges > 0) {
    t(60, y, libCharges, { taille: 11 });
    t(535, y, euros22(q.charges), { taille: 11, droite: true });
    y += 18;
  }
  trait(y - 8);
  t(60, y + 6, "Total reçu", { taille: 12, gras: true });
  t(535, y + 6, euros22(total3), { taille: 12, gras: true, droite: true });
  y += 34;
  t(60, y, `Paiement reçu le ${dateFr4(q.paiement)}.`, { taille: 10.5 });
  y += 30;
  t(60, y, `Fait le ${dateFr4(q.emise)}.`, { taille: 10.5 });
  y += 18;
  t(60, y, `${nomLoueur(B)}, bailleur`, { taille: 10.5, gras: true });
  const mention = "Cette quittance annule tous les reçus qui auraient pu être établis précédemment en cas de paiement partiel du montant du présent terme. Elle est remise gratuitement au locataire (article 21 de la loi du 6 juillet 1989).";
  let ym = 760;
  for (const l of couper(mention, 8.5, 475)) {
    t(60, ym, l, { taille: 8.5 });
    ym += 11;
  }
  return construirePdf(E, { titre: `Quittance de loyer ${nomMois(q.mois)}` });
}

// site/js/vues/quittances.js
var etat2 = { saisie: null, apercu: false, message: null, erreurs: [], envoi: "" };
var aujourdhui3 = () => {
  const n = /* @__PURE__ */ new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};
var MAIL = /^[^\s@<>()"'\\,;:]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
function moisParDefaut(d) {
  const faits = new Set((d.quittances || []).map((q) => q.mois));
  const now = /* @__PURE__ */ new Date();
  if (now.getFullYear() === d.annee) {
    const m = `${d.annee}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    if (!faits.has(m)) return m;
  }
  for (let i = 1; i <= 12; i++) {
    const m = `${d.annee}-${String(i).padStart(2, "0")}`;
    if (!faits.has(m)) return m;
  }
  return `${d.annee}-12`;
}
function saisieParDefaut(d) {
  const G = d.gestion || {};
  const mois2 = moisParDefaut(d);
  return { mois: mois2, loyer: G.loyerHC ?? null, charges: G.charges ?? null, paiement: paiementPropose(mois2, G.jourPaiement || 1) };
}
var fichierDe = (d, q) => new File([pdfQuittance(d, q)], nomFichierQuittance(q, destinataire(d, q).nom), { type: "application/pdf" });
function telecharger2(fichier) {
  const url = URL.createObjectURL(fichier);
  const a = document.createElement("a");
  a.href = url;
  a.download = fichier.name;
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4e3);
}
function partagePossible(f) {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch {
    return false;
  }
}
async function partager(d, q, ctx2) {
  const f = fichierDe(d, q), m = messageQuittance(d, q);
  try {
    await navigator.share({ files: [f], title: m.sujet, text: m.texte });
  } catch (e) {
    if (e && e.name === "AbortError") return;
    ctx2.toast("Le partage n’a pas fonctionné : enregistrez le PDF, puis ouvrez le message.", { duree: 6e3 });
  }
}
function ouvrirMessage(d, q, ctx2) {
  const mail = destinataire(d, q).mail;
  if (!MAIL.test(mail)) return ctx2.toast("Ajoutez l’adresse mail du locataire dans Locataire et bail.");
  const dest = ctx2.store.destinataire || {};
  if (dest.saisi !== mail && dest.confirme !== mail) {
    if (!confirm(`Le message va être préparé pour cette adresse :

${mail}

Elle vient du dossier ouvert, pas d'une saisie faite pendant cette visite. Est-ce bien l'adresse de votre locataire ?`)) {
      return ctx2.toast("Message non préparé : corrigez l’adresse du locataire dans Locataire et bail.", { duree: 6e3 });
    }
    if (ctx2.store.destinataire) ctx2.store.destinataire.confirme = mail;
  }
  const m = messageQuittance(d, q);
  const [local, domaine] = [mail.slice(0, mail.lastIndexOf("@")), mail.slice(mail.lastIndexOf("@") + 1)];
  location.href = `mailto:${encodeURIComponent(local)}@${domaine}?subject=${encodeURIComponent(m.sujet)}&body=${encodeURIComponent(m.texte)}`;
}
var PERDU = "Cette quittance date d'avant le bail actuel, et le nom de l'ancien locataire n'y est pas noté. Envoyez le PDF enregistré à l'époque, pour ne pas l'adresser au nouveau locataire.";
function carteEnvoi(d, q) {
  const qui = destinataire(d, q);
  if (qui.perdu) return `<section class="carte q-envoi" aria-labelledby="t-envoi"><div class="carte-tete"><h2 id="t-envoi" tabindex="-1">Quittance de ${esc(nomMois(q.mois))}</h2></div><div class="carte-corps">
    <p>${esc(PERDU)} Si c'est toujours le même locataire, cliquez d'abord sur « PDF » dans la liste : l'appli vous demandera de le confirmer.</p><div class="q-actions"><button type="button" class="bouton" data-action="q-plus-tard">Fermer</button></div></div></section>`;
  const m = messageQuittance(d, q), mail = destinataire(d, q).mail, ok = MAIL.test(mail);
  const f = fichierDe(d, q), partage = partagePossible(f), id = esc(q.id);
  return `<section class="carte q-envoi" aria-labelledby="t-envoi"><div class="carte-tete"><h2 id="t-envoi" tabindex="-1">Envoyer la quittance de ${esc(nomMois(q.mois))}</h2></div><div class="carte-corps">
    <dl class="q-message"><div><dt>À</dt><dd>${ok ? esc(mail) : q.pour && uneLigne(d.gestion?.locNom) !== q.pour.nom ? `Quittance validée pour ${esc(q.pour.nom)}, sans adresse mail. Si c'est la même personne que ${esc(uneLigne(d.gestion?.locNom))}, validez de nouveau ce mois.` : 'Adresse mail du locataire à compléter <button type="button" class="bouton petit" data-vue="reglages">Réglages</button>'}</dd></div>
      <div><dt>Objet</dt><dd>${esc(m.sujet)}</dd></div>
      <div><dt>Message</dt><dd class="q-texte">${esc(m.texte)}</dd></div>
      <div><dt>Pièce jointe</dt><dd>${esc(f.name)}</dd></div></dl>
    ${partage ? `<p class="q-pas"><button type="button" class="bouton plein" data-action="q-partager" data-q="${id}">Envoyer avec le PDF joint</button> <span class="aide">Choisissez votre messagerie, puis le locataire.</span></p>
      <p class="aide">Votre messagerie n'est pas proposée ? Faites-le en deux temps :</p>` : ""}
    <ol class="q-etapes"><li><button type="button" class="bouton${partage ? "" : " plein"}" data-action="q-pdf" data-q="${id}">Enregistrer le PDF</button></li>
      <li><button type="button" class="bouton${partage ? "" : " plein"}" data-action="q-message" data-q="${id}" ${ok ? "" : "disabled"}>Ouvrir le message</button> <span class="aide">Joignez-y le PDF, puis envoyez.</span></li></ol>
    <div class="q-actions"><button type="button" class="bouton" data-action="q-plus-tard">Plus tard</button><button type="button" class="bouton plein" data-action="q-envoyee" data-q="${id}">C'est envoyé</button></div>
  </div></section>`;
}
function carteLoyers(liste4, manque2, avant) {
  const note2 = avant ? `<p class="aide">${esc(pl(avant, "mois d'avant le bail actuel n'est pas proposé", "mois d'avant le bail actuel ne sont pas proposés"))} : ${avant > 1 ? "ils concernent" : "il concerne"} peut-être un autre locataire.</p>` : "";
  if (!liste4.length) return note2;
  return `<section class="carte"><div class="carte-tete"><h2>Loyers à confirmer</h2><span class="note">${liste4.length} mois sans quittance</span></div><div class="carte-corps">
    <p class="aide">Ces loyers sont dans votre journal. Avez-vous bien reçu l'argent ? Confirmez, relisez la quittance, puis envoyez-la.</p>
    <table class="q-liste"><thead><tr><th scope="col">Mois</th><th scope="col" class="nombre">Montant</th><th scope="col">Date au journal</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
    ${liste4.map((x) => `<tr><td>${esc(nomMois(x.mois))}</td><td class="nombre">${euros(x.loyer + x.charges, 2)}</td><td>${esc(dateFr(x.paiement))}</td>
      <td class="q-boutons"><button type="button" class="bouton petit" data-action="q-recu" data-mois="${esc(x.mois)}" ${manque2 ? "disabled" : ""} aria-label="J'ai reçu le loyer de ${esc(nomMois(x.mois))}">Loyer reçu</button></td></tr>`).join("")}
    </tbody></table>${note2}</div></section>`;
}
async function ranger2(d, q) {
  if (!apiDossierDisponible()) return { range: false, raison: "navigateur" };
  const racine2 = await lireDossierMemorise();
  if (!racine2) return { range: false, raison: "dossier" };
  if (await permission(racine2, true) !== "granted") return { range: false, raison: "permission" };
  const premiere = d.journal.find((l) => l.id === q.lignes[0]) || { date: q.paiement, categorie: "loyers", libelle: `Quittance ${nomMois(q.mois)}` };
  const f = fichierDe(d, q);
  const { dossiers, nom } = cheminJustificatif(d.annee, { ...premiere, libelle: `Quittance ${nomMois(q.mois)}` }, f.name, f.type);
  const chemin = await copierDansDossier(racine2, dossiers, nom, f);
  q.fichier = chemin;
  appliquerJustificatif(d, q.lignes, chemin, { periode: false });
  return { range: true, chemin };
}
function apercuHtml(d, s3) {
  const total3 = (Number(s3.loyer) || 0) + (Number(s3.charges) || 0);
  return `<div class="q-apercu" aria-label="Aperçu de la quittance">
    <p class="q-titre">Quittance de loyer</p>
    <p>Période ${esc(periode(s3.mois))}</p>
    <div class="q-parties"><p><strong>Bailleur</strong><br>${esc(nomLoueur(d.bien))}<br>${esc(d.bien?.domicile)}</p><p><strong>Locataire</strong><br>${esc(d.gestion?.locNom)}</p></div>
    <p><strong>Logement</strong> : ${esc(d.bien?.adresse)}</p>
    <table class="q-detail"><tbody>
      <tr><th scope="row">Loyer hors charges</th><td>${euros(s3.loyer, 2)}</td></tr>
      ${Number(s3.charges) > 0 ? `<tr><th scope="row">Charges</th><td>${euros(s3.charges, 2)}</td></tr>` : ""}
      <tr class="q-total"><th scope="row">Total reçu</th><td>${euros(total3, 2)}</td></tr>
    </tbody></table>
    <p>Paiement reçu le ${esc(dateFr(s3.paiement))}.</p>
    <p class="q-phrase"><strong>Le texte que vous signez</strong><br>${esc(phraseQuittance(d, s3))}</p>
  </div>
  ${[...relecture(d, s3).alertes, ...alertesTexte(d)].map((a) => `<div class="etat a_revoir q-alerte" role="alert"><span>${esc(a)}</span></div>`).join("")}
  ${relecture(d, s3).notes.map((n) => `<p class="aide q-note">${esc(n)}</p>`).join("")}`;
}
var accessible = (ctx2) => !ctx2.acces || ctx2.acces.quittances === true;
var reserver = (actions) => Object.fromEntries(Object.entries(actions).map(([nom, f]) => [nom, (b, ctx2, e) => accessible(ctx2) ? f(b, ctx2, e) : ctx2.rendre()]));
var trouver2 = (b, ctx2) => (ctx2.dossier.quittances || []).find((x) => x.id === b.dataset.q);
function montrerEnvoi() {
  setTimeout(() => {
    const t = document.getElementById("t-envoi");
    if (t) {
      t.scrollIntoView({ block: "center" });
      t.focus({ preventScroll: true });
    }
  }, 0);
}
var quittances_default = {
  id: "quittances",
  titre: "Quittances",
  sous: "chaque mois, en un clic",
  icone: "✉",
  /** Changement de dossier : la saisie en cours (loyer, charges, aperçu) ne suit pas. */
  reinitialiser() {
    etat2.saisie = null;
    etat2.apercu = false;
    etat2.message = null;
    etat2.erreurs = [];
    etat2.envoi = "";
  },
  rendre(ctx2) {
    const d = ctx2.dossier;
    if (!accessible(ctx2)) {
      etat2.saisie = null;
      etat2.apercu = false;
      etat2.envoi = "";
      etat2.message = null;
      etat2.erreurs = [];
      const n = (d.quittances || []).length;
      return entete("Outils", "Quittances", "Préparez la quittance du mois, vérifiez-la, puis envoyez-la.") + `<div class="m-quittances">${ctx2.blocDeblocage("quittances")}${n ? `<div class="etat a_revoir" role="note"><span>${pl(n, "quittance déjà validée reste", "quittances déjà validées restent")} dans votre dossier. Vous y aurez de nouveau accès avec l'option.</span></div>` : ""}${carteBail(ctx2)}</div>`;
    }
    const manque2 = manquants(d);
    const s3 = etat2.saisie || (etat2.saisie = saisieParDefaut(d));
    const qs = (d.quittances || []).filter((q) => q.mois.startsWith(String(d.annee)));
    const aEnvoyer = etat2.envoi && qs.find((q) => q.id === etat2.envoi);
    const optionsMois = Array.from({ length: 12 }, (_, i) => `${d.annee}-${String(i + 1).padStart(2, "0")}`).map((m) => `<option value="${m}" ${m === s3.mois ? "selected" : ""}>${esc(nomMois(m))}${qs.some((q) => q.mois === m) ? " (déjà émise)" : ""}</option>`).join("");
    return entete("Outils", "Quittances", "Préparez la quittance du mois, vérifiez-la, puis validez.") + `<div class="m-quittances">
      ${manque2.length ? `<div class="etat a_revoir" role="status"><span>Il manque ${esc(manque2.join(", "))} pour établir la quittance.</span> ${!d.bien.nom || !d.bien.domicile || !d.bien.adresse ? `<button type="button" class="bouton petit" data-etape="1">Compléter l'étape 1</button>` : ""} ${d.gestion?.locNom ? "" : '<button type="button" class="bouton petit" data-vue="reglages">Compléter le locataire</button>'}</div>` : ""}
      ${(d.logements || []).length > 1 ? `<div class="etat a_revoir" role="note"><span>Les quittances concernent le logement 1 (${esc(d.logements[0].adresse || "adresse à compléter")}) et le locataire indiqué dans Locataire et bail. Pour les autres logements, les quittances ne sont pas encore prises en charge.</span></div>` : ""}
      ${etat2.message ? `<div class="etat ${etat2.message.ok ? "pret" : "a_revoir"}" role="status"><span>${esc(etat2.message.texte)}</span></div>` : ""}

      ${aEnvoyer ? carteEnvoi(d, aEnvoyer) : ""}
      ${etat2.apercu || aEnvoyer ? "" : carteLoyers(loyersSansQuittance(d, aujourdhui3()), manque2.length > 0, moisAvantLeBail(d))}

      ${aEnvoyer ? "" : `<section class="carte"><div class="carte-tete"><h2>${etat2.apercu ? "Vérifiez la quittance" : "Nouvelle quittance"}</h2></div><div class="carte-corps">
      ${etat2.apercu ? `${apercuHtml(d, s3)}
        <div class="q-actions">
          <button type="button" class="bouton" data-action="q-modifier">Modifier</button>
          <button type="button" class="bouton plein" data-action="q-valider">Valider la quittance</button>
        </div>
        <p class="aide">En validant, le loyer${Number(s3.charges) > 0 ? " et les charges" : ""} du mois sont rangés dans votre journal (sans doublon), et le PDF est rangé avec vos justificatifs si vous avez choisi leur dossier.</p>` : `<form id="form-quittance" class="champs" novalidate>
          <div class="champ"><label for="q-mois">Mois</label><select id="q-mois" name="mois">${optionsMois}</select></div>
          <div class="champ"><label for="q-loyer">Loyer hors charges reçu (€)</label><input id="q-loyer" name="loyer" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s3.loyer))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-charges">Charges reçues (€)</label><input id="q-charges" name="charges" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s3.charges))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-paiement">Payé le</label><input id="q-paiement" name="paiement" type="date" value="${esc(s3.paiement)}" min="${d.annee}-01-01" max="${d.annee + 1}-01-31"></div>
          <p class="note toute-largeur">Où : le virement du locataire, sur votre relevé de compte. Le partage entre loyer et charges est sur le bail.</p>
          ${etat2.erreurs.length ? `<p class="erreur" role="alert">${esc(etat2.erreurs.join(" "))}</p>` : ""}
          <div class="q-actions"><button type="submit" class="bouton plein" ${manque2.length ? "disabled" : ""}>Voir la quittance</button></div>
        </form>`}
      </div></section>`}

      <section class="carte"><div class="carte-tete"><h2>Quittances ${esc(String(d.annee))}</h2></div><div class="carte-corps">
      ${qs.length ? `<table class="q-liste"><thead><tr><th scope="col">Mois</th><th scope="col" class="nombre">Montant</th><th scope="col">Payé le</th><th scope="col">Envoyée</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${qs.map((q) => `<tr><td>${esc(nomMois(q.mois))}</td><td class="nombre">${euros(q.loyer + q.charges, 2)}</td><td>${esc(dateFr(q.paiement))}</td><td>${q.envoyee ? `Le ${esc(dateFr(q.envoyee))}` : "À envoyer"}</td>
          <td class="q-boutons"><button type="button" class="bouton petit" data-action="q-pdf" data-q="${esc(q.id)}" aria-label="Télécharger la quittance de ${esc(nomMois(q.mois))}">PDF</button>
          <button type="button" class="bouton petit" data-action="q-envoyer" data-q="${esc(q.id)}" aria-label="Envoyer la quittance de ${esc(nomMois(q.mois))}">Envoyer</button>
          <button type="button" class="bouton petit q-danger" data-action="q-suppr" data-q="${esc(q.id)}" aria-label="Retirer la quittance de ${esc(nomMois(q.mois))}">Retirer</button></td></tr>`).join("")}
        </tbody></table>` : '<p class="note">Aucune quittance validée pour cette année.</p>'}
      </div></section>
      ${carteBail(ctx2)}
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>Pourquoi des quittances ?</h3><p>Le locataire peut en demander une chaque mois, gratuitement. Elle prouve qu'il a payé. Pour vous, c'est aussi le justificatif du loyer encaissé.</p></div>
    <div class="encart"><h3>Envoyer la quittance</h3><p>L'appli prépare le PDF et le message. Ils partent de votre propre messagerie, quand vous le décidez : rien ne passe par nous.</p></div>
    <div class="encart"><h3>Où sont ces informations ?</h3><p>Votre nom et les adresses se saisissent à l'étape 1, le locataire et le loyer en bas de cette page. Ils restent dans votre dossier, sur votre ordinateur : nous ne les recevons pas.</p></div>
    <div class="encart"><h3>Paiement partiel</h3><p>Si le locataire n'a payé qu'une partie, la loi prévoit un simple reçu, pas une quittance. Saisissez alors le montant à l'étape 5.</p></div>`;
  },
  onSubmit(form, ctx2) {
    if (form.id !== "form-quittance") return false;
    if (!accessible(ctx2)) {
      ctx2.rendre();
      return true;
    }
    const s3 = {
      mois: form.elements.mois.value,
      loyer: lireNombre(form.elements.loyer.value),
      charges: lireNombre(form.elements.charges.value),
      paiement: form.elements.paiement.value
    };
    if (typeof s3.loyer === "string") s3.loyer = NaN;
    if (typeof s3.charges === "string") s3.charges = NaN;
    etat2.saisie = s3;
    etat2.message = null;
    etat2.erreurs = verifier(ctx2.dossier, s3);
    etat2.apercu = etat2.erreurs.length === 0;
    ctx2.rendre();
    return true;
  },
  onChange(el3, ctx2) {
    if (el3.id !== "q-mois") return false;
    const pay = document.getElementById("q-paiement");
    if (pay) pay.value = paiementPropose(el3.value, ctx2.dossier.gestion?.jourPaiement || 1);
    return true;
  },
  actions: reserver({
    "q-modifier": (b, ctx2) => {
      etat2.apercu = false;
      ctx2.rendre();
    },
    "q-valider": async (b, ctx2) => {
      const d = ctx2.dossier;
      let r;
      if (!etat2.saisie || !etat2.apercu) return;
      const avert = relecture(d, etat2.saisie).alertes;
      if (avert.length && !confirm(`À relire avant de signer :

${avert.join("\n\n")}

Valider quand même cette quittance ?`)) return;
      try {
        r = valider2(d, etat2.saisie, { uid: ctx2.uid });
      } catch (e) {
        etat2.apercu = false;
        etat2.erreurs = [e.message];
        return ctx2.rendre();
      }
      const generation2 = ctx2.store.generation;
      etat2.apercu = false;
      etat2.erreurs = [];
      etat2.saisie = saisieParDefaut(d);
      etat2.envoi = r.quittance.id;
      ctx2.changer();
      let rangement2 = { range: false };
      try {
        rangement2 = await ranger2(d, r.quittance);
      } catch {
        rangement2 = { range: false, raison: "erreur" };
      }
      if (generation2 !== ctx2.store.generation) return;
      const morceaux2 = [`Quittance de ${nomMois(r.quittance.mois)} validée.`];
      if (r.ajoutees.length) morceaux2.push(`${pl(r.ajoutees.length, "ligne ajoutée", "lignes ajoutées")} au journal.`);
      if (r.peutEtreDecembre.length) morceaux2.push(`Attention : la ligne reprise (« ${r.peutEtreDecembre[0].libelle} ») est peut-être le paiement du loyer de décembre de l'an dernier, puisqu'il restait des loyers à recevoir au 1er janvier. Si c'est le cas, supprimez cette quittance, ressaisissez ce paiement avec « Nouvelle ligne » et « Mois concerné : décembre », puis revalidez la quittance de janvier.`);
      if (r.dejaDansLAnnee.length) morceaux2.push(`Ce loyer est déjà dans le journal de ${d.annee} (ligne « ${r.dejaDansLAnnee[0].libelle} »), alors qu'il a été payé en ${r.quittance.paiement.slice(0, 4)}. Le total de l'année est juste. L'an prochain, ne ressaisissez pas ce paiement : il serait compté deux fois.`);
      if (r.quittance.aRecevoir > 0) morceaux2.push(`Payé en ${r.quittance.paiement.slice(0, 4)} : ${euros(r.quittance.aRecevoir, 2)} ne sont pas ajoutés au journal de ${d.annee}, mais appartiennent pourtant à ${d.annee}. Ajoutez-les aux « Loyers à recevoir » de clôture (étape 2, case 068). L'an prochain, saisissez ce paiement au journal avec « Mois concerné : ${nomMois(r.quittance.mois)} », et mettez à jour cette case.`);
      if (r.reprises.length) morceaux2.push("Le loyer était déjà dans le journal : rien en double.");
      for (const e of r.ecarts) morceaux2.push(`Attention : « ${e.libelle} » vaut ${euros(e.journal, 2)} dans le journal et ${euros(e.quittance, 2)} sur la quittance.`);
      morceaux2.push(rangement2.range ? "PDF rangé avec vos justificatifs." : rangement2.raison === "dossier" ? "Pour ranger le PDF automatiquement, choisissez le dossier des justificatifs (écran Justificatifs)." : "");
      etat2.message = { ok: r.ecarts.length === 0, texte: morceaux2.filter(Boolean).join(" ") };
      if (rangement2.range) ctx2.changer();
      else ctx2.rendre();
      montrerEnvoi();
    },
    "q-pdf": (b, ctx2) => {
      const q = (ctx2.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      if (destinataire(ctx2.dossier, q).perdu) {
        const nom = uneLigne(ctx2.dossier.gestion?.locNom);
        if (!nom || !confirm(`Cette quittance de ${nomMois(q.mois)} date d'avant le début du bail actuel, et le nom du locataire n'y est pas noté.

Ce locataire était-il déjà ${nom} ?

OK : oui, le PDF est établi à ce nom.
Annuler : non, c'était quelqu'un d'autre.`)) return ctx2.toast(PERDU, { duree: 9e3 });
        q.pour = { nom, mail: String(ctx2.dossier.gestion?.locMail || "").trim(), adresse: uneLigne(ctx2.dossier.bien?.adresse) };
        ctx2.changer();
      }
      telecharger2(fichierDe(ctx2.dossier, q));
    },
    "q-envoyer": (b, ctx2) => {
      const q = (ctx2.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      etat2.envoi = q.id;
      etat2.apercu = false;
      etat2.message = null;
      ctx2.rendre();
      montrerEnvoi();
    },
    "q-recu": (b, ctx2) => {
      const x = loyersSansQuittance(ctx2.dossier, aujourdhui3()).find((l) => l.mois === b.dataset.mois);
      if (!x) return;
      etat2.saisie = { mois: x.mois, loyer: x.loyer, charges: x.charges, paiement: x.paiement };
      etat2.message = null;
      etat2.erreurs = verifier(ctx2.dossier, etat2.saisie);
      etat2.apercu = etat2.erreurs.length === 0;
      ctx2.rendre();
    },
    "q-partager": (b, ctx2) => {
      const q = trouver2(b, ctx2);
      if (q) partager(ctx2.dossier, q, ctx2);
    },
    "q-message": (b, ctx2) => {
      const q = trouver2(b, ctx2);
      if (q) ouvrirMessage(ctx2.dossier, q, ctx2);
    },
    "q-plus-tard": (b, ctx2) => {
      etat2.envoi = "";
      ctx2.rendre();
    },
    "q-envoyee": (b, ctx2) => {
      const q = trouver2(b, ctx2);
      if (!q) return;
      q.envoyee = aujourdhui3();
      etat2.envoi = "";
      etat2.message = { ok: true, texte: `Quittance de ${nomMois(q.mois)} notée comme envoyée le ${dateFr(q.envoyee)}.` };
      ctx2.changer();
    },
    "q-suppr": (b, ctx2) => {
      const d = ctx2.dossier;
      const q = (d.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      if (!confirm(`Retirer la quittance de ${nomMois(q.mois)} de la liste ? Les lignes du journal et le PDF déjà rangé ne sont pas supprimés.`)) return;
      d.quittances = d.quittances.filter((x) => x.id !== q.id);
      if (etat2.envoi === q.id) etat2.envoi = "";
      etat2.message = { ok: true, texte: `Quittance de ${nomMois(q.mois)} retirée de la liste.` };
      ctx2.changer();
    }
  })
};

// site/js/vues/pense-bete.js
var liste3 = (d) => {
  if (!Array.isArray(d.penseBete)) d.penseBete = [];
  return d.penseBete;
};
function options2(d, v) {
  const miennes2 = (d.categoriesPerso || []).map((p3) => `<option value="${esc(valeurPerso(p3.id))}" ${v === valeurPerso(p3.id) ? "selected" : ""}>${esc(p3.nom)}</option>`).join("");
  const officielles = CATEGORIES.filter((c) => !["alur_utilise", "terrains", "constructions", "autres"].includes(c.id) && CAT[c.id]).map((c) => `<option value="${esc(c.id)}" ${v === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("");
  return `<option value="">Aucune catégorie</option>${miennes2 ? `<optgroup label="Vos catégories">${miennes2}</optgroup>` : ""}<optgroup label="Catégories de l'appli">${officielles}</optgroup>`;
}
function point(d, x, i) {
  const L = lignesDuPoste(d, x.poste);
  const info = !x.poste ? "" : L.n ? `${L.n} ligne${L.n > 1 ? "s" : ""} en ${d.annee} · ${euros(L.total, 2)}` : `Aucune ligne en ${d.annee} pour l'instant`;
  return `<li class="pb-point${x.fait ? " fait" : ""}">
    <input type="checkbox" id="pb-fait-${esc(x.id)}" data-pb-fait="${esc(x.id)}" ${x.fait ? "checked" : ""} aria-label="Fait : ${esc(x.texte || `point ${i + 1}`)}">
    <div class="pb-corps">
      <label class="sr-only" for="pb-texte-${esc(x.id)}">Point ${i + 1}</label>
      <textarea id="pb-texte-${esc(x.id)}" class="pb-texte" rows="2" data-pb-texte="${esc(x.id)}" maxlength="${TEXTE_MAX}" placeholder="Par exemple : facture d'eau de la copropriété">${esc(x.texte)}</textarea>
      <div class="pb-poste"><label for="pb-poste-${esc(x.id)}">Catégorie</label><select id="pb-poste-${esc(x.id)}" data-pb-poste="${esc(x.id)}">${options2(d, x.poste)}</select>${info ? `<span class="note">${esc(info)}</span>` : ""}</div>
    </div>
    <button type="button" class="bouton petit danger" data-action="pbSupprimer" data-id="${esc(x.id)}" aria-label="Retirer : ${esc(x.texte || `point ${i + 1}`)}">✕</button></li>`;
}
var pense_bete_default = {
  id: "pense-bete",
  titre: "Pense-bête",
  sous: "ce qu'il ne faut pas oublier",
  icone: "✓",
  rendre(ctx2) {
    const d = ctx2.dossier, L = liste3(d), faits = L.filter((x) => x.fait && x.texte).length, avecTexte = L.filter((x) => x.texte).length;
    const corps2 = L.length ? `<p class="pb-compte">${faits} point${faits > 1 ? "s" : ""} coché${faits > 1 ? "s" : ""} sur ${avecTexte}.${faits ? ' <button type="button" class="lien-bouton" data-action="pbDecocher">Tout décocher</button>' : ""}</p>
        <ul class="pb-liste">${L.map((x, i) => point(d, x, i)).join("")}</ul>` : `<p class="vide">Votre pense-bête est vide. Notez-y ce que vous devez penser à chercher pour votre déclaration : une facture annuelle, un avis d'impôt, une règle à retenir.</p>
        <p><button type="button" class="bouton plein" data-action="pbExemples">Partir d'exemples</button> <span class="note">${EXEMPLES.length} points courants, à garder, changer ou effacer.</span></p>`;
    return `<div class="m-pense-bete">
    ${entete("Outils", "Pense-bête", `Votre liste de ce qu'il ne faut pas oublier pour ${d.annee}. Cochez un point quand c'est fait. Elle est gardée dans votre fichier ; l'année suivante, la même liste revient, toute décochée.`)}
    <section class="carte"><div class="carte-tete"><h2>Votre liste ${esc(d.annee)}</h2><button type="button" class="bouton plein" data-action="pbAjouter" ${L.length >= PENSE_BETE_MAX ? "disabled" : ""}>+ Ajouter un point</button></div>
    <div class="carte-corps">${corps2}</div></section></div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>À quoi sert la catégorie ?</h3><p>Rattachez un point à une catégorie : l'appli vous dit combien de lignes de l'année s'y trouvent. « Aucune ligne » : la facture n'est peut-être pas encore notée à l'étape 5.</p>
      <p>La catégorie ne change rien à votre déclaration : c'est un repère pour vous.</p></div>`;
  },
  actions: {
    pbAjouter: (b, ctx2) => {
      const L = liste3(ctx2.dossier);
      if (L.length >= PENSE_BETE_MAX) return;
      const id = nouvelId2(L);
      L.push({ id, texte: "", poste: "", fait: false });
      ctx2.changer();
      ctx2.rendre();
      document.getElementById(`pb-texte-${id}`)?.focus();
    },
    pbExemples: (b, ctx2) => {
      const L = liste3(ctx2.dossier);
      for (const [texte3, poste] of EXEMPLES) if (L.length < PENSE_BETE_MAX) L.push({ id: nouvelId2(L), texte: texte3, poste, fait: false });
      ctx2.changer();
      ctx2.toast(`${EXEMPLES.length} points ajoutés : gardez, changez ou retirez ce qui ne vous concerne pas.`);
    },
    pbDecocher: (b, ctx2) => {
      liste3(ctx2.dossier).forEach((x) => {
        x.fait = false;
      });
      ctx2.changer();
    },
    pbSupprimer: async (b, ctx2) => {
      const d = ctx2.dossier, x = liste3(d).find((y) => y.id === b.dataset.id);
      if (!x) return;
      if (x.texte && !await confirmer({ titre: "Retirer ce point ?", lignes: [["Point", x.texte]], oui: "Retirer", danger: true })) return;
      if (ctx2.dossier !== d) return;
      d.penseBete = liste3(d).filter((y) => y.id !== x.id);
      ctx2.changer();
    }
  },
  onChange(el3, ctx2) {
    const ds = el3.dataset || {}, id = ds.pbFait || ds.pbTexte || ds.pbPoste;
    if (!id) return false;
    const x = liste3(ctx2.dossier).find((y) => y.id === id);
    if (!x) return true;
    if (ds.pbFait) x.fait = el3.checked;
    if (ds.pbTexte) x.texte = String(el3.value).replace(/\s+/g, " ").trim().slice(0, TEXTE_MAX);
    if (ds.pbPoste) x.poste = el3.value;
    ctx2.changer();
    return true;
  }
};

// site/js/vues/index.js
var MODULES = [accueil_default, quittances_default, recurrences_default, reglages_default, justificatifs_default, formulaires_default, annee_default, categories_default, pense_bete_default];

// site/js/biens.js
var nature = (im) => POSTES.find((p3) => p3.id === im.poste) || POSTES[2];
var vide5 = (x) => x === null || x === void 0 || x === "";
var bienVide = (im) => !String(im.designation || "").trim() && !Number(im.valeur) && !im.miseEnService && !Number(im.cumulDebut) && !im.sortie;
function points(im) {
  if (!/incomplète/.test(im.problemes[0] || "")) return im.problemes;
  const m = [Number(im.valeur) ? "" : "la valeur", im.miseEnService ? "" : "la date", im.poste !== "terrains" && !Number(im.duree) ? "la durée" : ""].filter(Boolean);
  return [m.length ? `Il manque ${m.length > 1 ? `${m.slice(0, -1).join(", ")} et ${m.at(-1)}` : m[0]}` : "À compléter"];
}
function cartesBiens(immos, d, { avant = false, libelle = () => "" } = {}) {
  const rang = (im) => POSTES.findIndex((p3) => p3.id === im.poste);
  return `<div class="biens">${[...immos].sort((a, b) => rang(a) - rang(b)).map((im) => {
    const terrain = im.poste === "terrains", v = Number(im.valeur) || 0, P = points(im);
    const infos = [
      v ? ["Valeur", euros(v)] : null,
      avant ? terrain ? null : [`Amorti au 31/12/${d.annee - 1}`, euros(Number(im.cumulDebut) || 0)] : terrain || !v ? null : [`Amorti en ${d.annee}`, euros(im.dotation)],
      avant || terrain || !v ? null : ["Reste à amortir", euros(im.valeurNette)]
    ].filter(Boolean);
    const duree = terrain ? "Ne s'amortit pas" : im.duree ? `Sur ${pl(im.duree, "an", "ans")}` : "";
    const date2 = im.sortie ? `sorti le ${dateFr(im.sortie)}` : im.miseEnService && !terrain ? `depuis le ${dateFr(im.miseEnService)}` : "";
    const aide = bulleAide(im.designation || nature(im).label, aideBien(im));
    return `<div class="bien-boite"><button type="button" class="bien-carte${P.length ? " a-corriger" : ""}" data-bien="${esc(im.id)}" aria-haspopup="dialog" aria-describedby="${aide.id}">
      <span class="bien-nature">${esc(nature(im).label)}</span><strong>${esc(im.designation || "Sans nom")}</strong>
      ${d.logements.length > 1 ? `<span class="bien-note">${esc(libelle(im.logement))}</span>` : ""}
      ${infos.length ? `<span class="bien-chiffres">${infos.map(([t, x]) => `<span><small>${t}</small>${x}</span>`).join("")}</span>` : ""}
      ${duree || date2 ? `<span class="bien-note">${[duree, date2].filter(Boolean).join(", ")}</span>` : ""}
      ${avant && im.statut === "acquis" ? `<span class="bien-note">Acheté en ${d.annee} : il ne fait pas partie de la liasse ${d.annee - 1}.</span>` : ""}
      ${P.length ? `<span class="bien-alerte">${esc(P.join(". "))}</span>` : ""}
      <span class="bien-modifier" aria-hidden="true">Modifier</span></button>${aide.html}</div>`;
  }).join("")}</div>`;
}
function totalBiens(lignes4) {
  return `<dl class="biens-total" id="total-biens" tabindex="-1">${lignes4.map(([t, x]) => `<div><dt>${t}</dt><dd>${euros(x)}</dd></div>`).join("")}</dl>`;
}
var EXEMPLE = { terrains: "Ex. terrain", constructions: "Ex. gros œuvre, toiture, cuisine", autres: "Ex. canapé, lave-linge" };
function fenetreBien(im, d, { options: options3, sortie = false }) {
  const p3 = `immos#${im.id}`, N = d.annee, terrain = im.poste === "terrains", acquis = im.statut === "acquis";
  const P = im.problemes.filter((x) => !/incomplète/.test(x));
  const cumul = acquis || terrain ? !!Number(im.cumulDebut) : true;
  const cas = !acquis && d.source?.annee ? "suite" : !acquis && !d.reprise.premierReel ? "copie" : "neuf";
  const ou = (copie2, neuf) => ({ suite: `Repris de votre dossier ${N - 1} : ne changez rien.`, copie: copie2, neuf })[cas];
  return `<div class="dlg-tete"><h2 id="t-bien" tabindex="-1">${esc(im.designation || "Votre bien")}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-bien" aria-label="Fermer (vos saisies sont gardées)">✕</button></div>
    <fieldset class="bien-natures"><legend class="sr-only">Nature du bien</legend>${POSTES.map((x) => `<label><input type="radio" name="bien-poste" data-bind="${esc(p3)}.poste" value="${x.id}" ${x.id === im.poste ? "checked" : ""}><span><strong>${esc(x.label)}</strong><small>${esc(x.aide)}</small></span></label>`).join("")}</fieldset>
    <div class="champs champs-2">
      ${champ(`${p3}.designation`, "Nom du bien", im.designation, { aide: esc(aideBien(im)), ou: ou("Où : le nom de la ligne, dans le tableau d'amortissement de votre comptable.", "Un nom simple, que vous reconnaîtrez."), attrs: `placeholder="${EXEMPLE[im.poste] || ""}" maxlength="200"` })}
      ${champ(`${p3}.valeur`, "Valeur (€)", im.valeur, {
    nombre: true,
    aide: terrain ? "La part du terrain dans le prix du logement." : im.poste === "constructions" ? "Sans la part du terrain, à mettre sur une carte à part." : "Le prix payé.",
    ou: ou("Où : même ligne, colonne « Valeur d'origine », « Valeur brute » ou « Prix d'achat ».", terrain ? "Où : le prix total est dans l'acte de vente du notaire. La part du terrain est souvent de 10 à 20 % de ce prix." : im.poste === "constructions" ? "Où : l'acte de vente du notaire (prix total moins le terrain), ou la facture des travaux." : "Où : la facture ou le ticket, montant TTC.")
  })}
      ${champ(`${p3}.miseEnService`, "Mise en service", im.miseEnService, { type: "date", aide: "Le jour où ce bien a commencé à servir à la location.", ou: ou("Où : même ligne, colonne « Mise en service », « Date d'entrée » ou « Date d'acquisition ».", "Où : la date de début du premier bail. Acheté pendant la location : la date de la facture.") })}
      ${terrain && !im.duree ? "" : champ(`${p3}.duree`, "Durée (en années)", im.duree, {
    nombre: true,
    aide: esc(terrain ? "Un terrain ne s'amortit pas : videz cette case." : POSTES.find((x) => x.id === im.poste)?.aide || ""),
    ou: ou("Où : même ligne, colonne « Durée ». Un taux à la place ? Divisez 100 par le taux : 20 % font 5 ans.", terrain ? "" : im.poste === "constructions" ? "Repères : gros œuvre 50 à 75 ans, toiture et étanchéité 25, installations 20 à 30, aménagements 10 à 15." : "Repères : meubles et électroménager, 5 à 10 ans.")
  })}
      ${cumul ? champ(`${p3}.cumulDebut`, `Déjà amorti au 1er janvier ${N} (€)`, im.cumulDebut || null, {
    nombre: true,
    aide: "Tout ce qui a déjà été amorti sur ce bien, depuis le début.",
    ou: ou(`Où : même ligne, colonne « Cumul au 31/12/${N - 1} ». Deux colonnes, « antérieurs » et « dotation ${N - 1} » ? Additionnez-les.`, `Laissez vide. Si vous louiez déjà avant ${N}, l'appli affiche plus bas le montant exact à recopier, une fois la valeur, la date et la durée remplies.`),
    attrs: 'placeholder="0"'
  }) : ""}
      ${d.logements.length > 1 ? `<div class="champ"><label for="bien-logement">Logement</label><select id="bien-logement" data-bind="${esc(p3)}.logement">${options3(im.logement)}</select></div>` : ""}
    </div>
    ${acquis ? `<label class="bien-deja"><input type="checkbox" data-bind="${esc(p3)}.dejaPossede" ${im.dejaPossede ? "checked" : ""}><span><strong>Déjà à vous avant</strong> de le mettre en location</span></label>
      <p class="note">${im.dejaPossede ? "Rien à noter à l'étape 5." : `Acheté en ${N} : notez aussi l'achat à l'étape 5 (« Gros achat »), pour le même montant.`}</p>` : ""}
    <details class="bien-sortie" ${sortie || im.sortie || !vide5(im.prixSortie) ? "open" : ""}><summary>Il a été jeté, donné ou vendu</summary><div class="champs champs-2">
      ${champ(`${p3}.sortie`, "Date de sortie", im.sortie || "", { type: "date", ou: "Le jour où il a quitté le logement." })}
      ${champ(`${p3}.prixSortie`, "Prix de vente (€)", im.prixSortie, { nombre: true, aide: "Vide s'il est jeté ou donné.", ou: "Vendu, ou pas encore entièrement amorti ? L'appli ne sait pas encore le calculer : faites-vous aider avant de déposer." })}</div></details>
    ${P.length ? `<div class="bien-points" role="status">${P.map((x) => `<p>${esc(x)}.</p>`).join("")}</div>` : ""}
    <p class="bien-calcul" role="status">${terrain ? "Un terrain ne s'amortit pas : il figure seulement au bilan." : im.dotation > 0 ? `Amortissement ${N} : <strong>${euros(im.dotation, 2)}</strong>. Il restera <strong>${euros(im.valeurNette, 2)}</strong> à amortir.` : ""}</p>
    <div class="dlg-actions"><button type="button" class="bouton petit danger bien-suppr" data-suppr-immo="${esc(im.id)}">Supprimer ce bien</button><button type="button" class="bouton citron" data-fermer="dlg-bien">Terminé</button></div>`;
}
function questionsBiens(N) {
  const Q = [
    ["Pourquoi séparer le terrain du logement ?", "<p>Le terrain ne s'amortit pas, même pour un appartement. Retirez sa part du prix (souvent 10 à 20 %) et ajoutez-la sur une carte « Terrain ».</p>"],
    ["Quelle durée choisir ?", "<p>Meubles et équipements : 5 à 10 ans. Logement et travaux : 10 à 75 ans, selon la partie (gros œuvre, toiture, installations).</p><p>Vous recopiez une liasse ? Gardez ses durées.</p>"],
    ["Où mettre les frais de notaire et d'agence ?", "<p>Au choix :</p><ul><li><strong>dans le prix du logement</strong> : ils s'amortissent avec lui, répartis entre terrain et construction ;</li><li><strong>en charges</strong>, mais seulement l'année de l'achat. À l'étape 5 : les taxes dans « Autres impôts et taxes », les honoraires dans « Autres charges externes ».</li></ul><p>Où : le décompte du notaire, reçu après la vente.</p><p>Vous avez acheté avant de passer au réel ? Mettez-les dans le prix.</p>"],
    [`J'ai acheté un bien en ${N}`, "<ol><li>Ajoutez-le ici.</li><li>Notez l'achat à l'étape 5 (« Gros achat »).</li></ol><p>L'appli vérifie que les deux montants sont égaux.</p>"],
    ["Je l'avais déjà avant de le louer", `<p>Loué depuis ${N} ? Mettez la date de mise en location, puis cochez « Déjà à vous avant ». Rien à noter à l'étape 5.</p>`],
    ["J'ai jeté, donné ou vendu un bien", "<p>Ne le supprimez pas : la liasse doit montrer cette sortie (2033-C). Ouvrez sa carte et indiquez la date, et le prix s'il est vendu.</p><p>L'appli ne gère pas encore les ventes.</p>"]
  ];
  return `<section class="carte"><div class="carte-tete"><h2>Vos questions</h2></div><div class="questions">${Q.map(([q, r]) => `<details name="questions-biens"><summary>${esc(q)}</summary><div>${r}</div></details>`).join("")}</div></section>`;
}

// site/js/typo.js
var AVANT = / (?=[?!;:»€%])/g;
var APRES = /« /g;
var typo = (t) => t.replace(AVANT, " ").replace(APRES, "« ");
var IGNORES = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "TEXTAREA", "OPTION"]);
function corriger(noeud) {
  if (noeud.nodeType === 3) {
    if (IGNORES.has(noeud.parentNode?.nodeName)) return;
    const t = noeud.nodeValue, n = typo(t);
    if (n !== t) noeud.nodeValue = n;
    return;
  }
  if (noeud.nodeType !== 1 || IGNORES.has(noeud.nodeName)) return;
  const pas = document.createTreeWalker(noeud, NodeFilter.SHOW_TEXT);
  while (pas.nextNode()) corriger(pas.currentNode);
}
function typographie() {
  corriger(document.body);
  new MutationObserver((L) => {
    for (const m of L) m.addedNodes.forEach(corriger);
  }).observe(document.body, { childList: true, subtree: true });
}

// site/js/loyers.js
var MOIS4 = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
var moisDuLoyer = (l, an2) => {
  if (l.categorie !== "loyers") return 0;
  const m = /^(\d{4})-(\d{2})$/.exec(l.mois || "") || /^(\d{4})-(\d{2})-\d{2}$/.exec(l.date || "");
  return m && m[1] === an2 ? Number(m[2]) : 0;
};
function creerLoyersAnnee(d, { hc, ch = 0, jour = 5, debut = 1, uid: uid2, logement = "" }) {
  if (typeof hc !== "number" || !Number.isFinite(hc) || hc <= 0) throw new Error("loyer");
  const j = Math.min(28, Math.max(1, Math.trunc(Number(jour)) || 1));
  const m0 = Math.min(12, Math.max(1, Math.trunc(Number(debut)) || 1));
  const charges = typeof ch === "number" && Number.isFinite(ch) && ch > 0 ? ch : 0;
  const an2 = String(d.annee);
  const dejaFaits = new Set(d.journal.filter((l) => !logement || (l.logement || "") === logement).map((l) => moisDuLoyer(l, an2)));
  let n = 0;
  for (let m = m0; m <= 12; m++) {
    if (dejaFaits.has(m)) continue;
    const date2 = `${an2}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
    d.journal.push({ id: uid2(), date: date2, libelle: `Loyer — ${MOIS4[m - 1]} ${an2}`, categorie: "loyers", montant: hc, justificatif: "", remarque: "", logement });
    if (charges) d.journal.push({ id: uid2(), date: date2, libelle: `Charges — ${MOIS4[m - 1]} ${an2}`, categorie: "charges_refact", montant: charges, justificatif: "", remarque: "", logement });
    n++;
  }
  return n;
}
function moisACreer(d, debut = 1, logement = "") {
  const an2 = String(d.annee);
  const deja = new Set(d.journal.filter((l) => !logement || (l.logement || "") === logement).map((l) => moisDuLoyer(l, an2)));
  let n = 0;
  for (let m = Math.min(12, Math.max(1, debut)); m <= 12; m++) if (!deja.has(m)) n++;
  return n;
}

// site/js/nouvelle-ligne.js
var eur3 = (n) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
var jourFr = (iso3) => `${iso3.slice(8, 10)}/${iso3.slice(5, 7)}/${iso3.slice(0, 4)}`;
var MOIS5 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
var TUILES = {
  depense: [
    ["taxe_fonciere", "Taxe foncière", "L'avis de septembre, total de l'année"],
    ["copro", "Copropriété", "Les appels de fonds du syndic"],
    ["pno", "Assurance du logement", "Assurance propriétaire non occupant"],
    ["entretien", "Entretien, réparation", "Plombier, peinture, remise en état"],
    ["petit_equipement", "Petit équipement", "500 € ou moins l'objet"],
    ["achat_amortissable", "Gros achat", "Meuble de plus de 500 €, travaux"]
  ],
  recette: [
    ["loyers", "Loyer", "Le loyer du mois, hors charges"],
    ["charges_refact", "Charges", "Les charges payées par le locataire"],
    ["indemn_impayes", "Assurance loyers impayés", "L'indemnité versée à la place du loyer"],
    ["autres_produits", "Autre recette", "Indemnité, remboursement divers"]
  ]
};
var etat3 = null;
var nomCaution = (id) => id !== "depot_garantie" ? "" : etat3.sens === "recette" ? "Caution reçue du locataire" : "Caution rendue au locataire";
function aujourdhui4(annee) {
  const d = /* @__PURE__ */ new Date();
  const iso3 = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return d.getFullYear() === annee ? iso3 : `${annee}-12-31`;
}
function tete2(n, titre) {
  return `<div class="nl-tete"><div><p class="nl-pas" aria-hidden="true">Étape ${n} sur 3</p><h2 id="nl-titre">${titre}</h2></div><button type="button" class="nl-fermer" data-nl="fermer" aria-label="Fermer">✕</button></div>
    <div class="nl-progres" aria-hidden="true">${[1, 2, 3].map((k2) => `<i class="${k2 <= n ? "fait" : ""}"></i>`).join("")}</div>`;
}
function champLogement(ctx2) {
  const L = ctx2.dossier.logements || [];
  if (L.length < 2) return "";
  return `<div class="champ"><label for="nl-logement">Logement</label><select id="nl-logement" required>
    <option value="" ${etat3.logement ? "" : "selected"}>Choisir…</option>
    ${L.map((l, i) => `<option value="${esc(l.id)}" ${l.id === etat3.logement ? "selected" : ""}>${esc(l.adresse || `Logement ${i + 1}`)}</option>`).join("")}</select></div>`;
}
function logementChoisi(ctx2) {
  const L = ctx2.dossier.logements || [];
  if (L.length < 2) return L[0]?.id || "";
  return L.some((l) => l.id === etat3.logement) ? etat3.logement : null;
}
function rendre(ctx2) {
  const dlg5 = document.getElementById("dlg-ligne");
  const sensLib = etat3.sens === "recette" ? "Recette" : "Dépense";
  if (etat3.pas === 1) {
    dlg5.innerHTML = `<div class="nl">
      ${tete2(1, "Nouvelle ligne : recette ou dépense ?")}
      <div class="nl-choix-sens">
        <button type="button" class="nl-gros" data-nl-sens="recette"><strong>Recette</strong><span>De l'argent qui rentre : loyer, charges payées par le locataire…</span></button>
        <button type="button" class="nl-gros" data-nl-sens="depense"><strong>Dépense</strong><span>De l'argent qui sort : facture, taxe, assurance, travaux…</span></button>
      </div>
      <div class="nl-actions"><button type="button" class="bouton" data-nl="fermer">Annuler</button></div>
    </div>`;
    return;
  }
  if (etat3.pas === 2) {
    const tuiles = TUILES[etat3.sens].map(([id, t, d]) => `<button type="button" class="nl-tuile" data-nl-cat="${id}" aria-pressed="${etat3.categorie === id && !etat3.perso}"><strong>${esc(t)}</strong><span>${esc(d)}</span></button>`).join("");
    const miennes2 = (ctx2.dossier.categoriesPerso || []).filter((p3) => CAT[p3.base].type === "produit" === (etat3.sens === "recette")).map((p3) => `<button type="button" class="nl-tuile" data-nl-cat="${esc(valeurPerso(p3.id))}" aria-pressed="${etat3.perso === p3.id}"><strong>${esc(p3.nom)}</strong><span>${esc(CAT[p3.base].label)}</span></button>`).join("");
    const autres = CATEGORIES.filter((c) => (etat3.sens === "recette" ? c.type === "produit" || c.id === "depot_garantie" : c.type !== "produit") && !TUILES[etat3.sens].some(([id]) => id === c.id));
    dlg5.innerHTML = `<div class="nl">
      ${tete2(2, `${sensLib} : c'est quoi ?`)}
      <p class="nl-ajout"><button type="button" class="bouton" data-nl="categorie">+ Ajouter une catégorie</button></p>
      ${miennes2 ? `<div class="nl-grille" role="group" aria-label="Vos catégories">${miennes2}</div>` : ""}
      <div class="nl-grille" role="group" aria-label="C'est quoi ?">${tuiles}</div>
      <label class="nl-autre">Autre catégorie
        <select id="nl-autre"><option value="">—</option>${autres.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select></label>
      <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button></div>
    </div>`;
    return;
  }
  const aide = etat3.categorie && CAT[etat3.categorie] ? CAT[etat3.categorie].aide : "";
  const mienne = (ctx2.dossier.categoriesPerso || []).find((p3) => p3.id === etat3.perso);
  const nomCat2 = mienne?.nom || TUILES[etat3.sens].find(([id]) => id === etat3.categorie)?.[1] || CAT[etat3.categorie]?.label || "";
  const loyer = etat3.categorie === "loyers";
  const recap2 = `<p class="nl-recap"><span>${esc(sensLib)}</span><span>${esc(nomCat2)}</span><button type="button" class="nl-lien" data-nl="retour">Changer</button></p>`;
  const periode2 = loyer ? `<fieldset class="nl-quand"><legend>Pour quelle période ?</legend>
      <label><input type="radio" name="nl-periode" value="mois" ${etat3.periode !== "annee" ? "checked" : ""}> Un seul mois</label>
      <label><input type="radio" name="nl-periode" value="annee" ${etat3.periode === "annee" ? "checked" : ""}> Tous les mois de l'année</label>
    </fieldset>` : "";
  if (loyer && etat3.periode === "annee") {
    const debut = Number(etat3.debut) || 1;
    const lg = logementChoisi(ctx2), n = lg === null ? 13 - debut : moisACreer(ctx2.dossier, debut, (ctx2.dossier.logements || []).length > 1 ? lg : "");
    dlg5.innerHTML = `<form method="dialog" class="nl" id="form-nl" novalidate>
    ${tete2(3, "Les informations")}
    ${recap2}
    ${periode2}
    <div class="nl-deux">
      ${champLogement(ctx2)}
      <div class="champ"><label for="nl-hc">Loyer mensuel hors charges (€)</label><input id="nl-hc" class="nombre" inputmode="decimal" value="${esc(etat3.hc)}" autocomplete="off" maxlength="14" required></div>
      <div class="champ"><label for="nl-ch">Charges mensuelles (€)</label><input id="nl-ch" class="nombre" inputmode="decimal" value="${esc(etat3.ch)}" autocomplete="off" maxlength="14"></div>
    </div>
    <div class="nl-deux">
      <div class="champ"><label for="nl-jour">Jour du paiement</label><input id="nl-jour" type="number" min="1" max="28" value="${esc(etat3.jour)}"></div>
      <div class="champ"><label for="nl-debut">À partir de</label><select id="nl-debut">${MOIS5.map((m, i) => `<option value="${i + 1}" ${debut === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></div>
    </div>
    <p class="nl-note">Les mois déjà saisis ne sont pas recréés. Pour que les loyers se créent tout seuls chaque mois, <button type="button" class="lien-bouton" data-nl="bail">remplissez le bail</button>.</p>
    <p class="nl-erreur" id="nl-erreur" role="alert">${esc(etat3.erreur || "")}</p>
    <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button><button type="submit" class="bouton citron" ${n ? "" : "disabled"}>${n ? `Créer ${n === 12 ? "les 12 mois" : `${n} mois`}` : "Tous les mois sont déjà saisis"}</button></div>
  </form>`;
    return;
  }
  dlg5.innerHTML = `<form method="dialog" class="nl" id="form-nl" novalidate>
    ${tete2(3, "Les informations")}
    ${recap2}
    ${periode2}
    ${aide ? `<p class="nl-aide">${esc(aide)}</p>` : ""}${OU_CATEGORIE[etat3.categorie] ? `<p class="nl-aide"><strong>${esc(OU_CATEGORIE[etat3.categorie])}</strong></p>` : ""}
    ${etat3.categorie === "achat_amortissable" ? `<p class="nl-aide nl-attention">Un gros achat ne se déduit pas d'un coup : il doit aussi figurer à l'étape 3, « Biens amortis ».</p>` : ""}
    <div class="nl-deux">
      <div class="champ"><label for="nl-date">${etat3.sens === "recette" ? "Mois du loyer ou date" : "Date du paiement"}</label><input id="nl-date" type="date" value="${esc(etat3.date)}" min="${ctx2.dossier.annee}-01-01" max="${ctx2.dossier.annee}-12-31" required></div>
      <div class="champ"><label for="nl-montant">Montant (€)</label><input id="nl-montant" class="nombre" inputmode="decimal" value="${esc(etat3.montant)}" autocomplete="off" maxlength="14" required></div>
    </div>
    ${champMois(ctx2)}
    ${champLogement(ctx2)}
    <div class="champ"><label for="nl-libelle">Libellé</label><input id="nl-libelle" value="${esc(etat3.libelle)}" maxlength="200" placeholder="${etat3.sens === "recette" ? "Loyer de janvier" : "Plombier — fuite évier"}"></div>
    ${etat3.sens === "recette" ? "" : `<p class="note">Date du paiement : le jour où l'argent a quitté votre compte. Facture de ${ctx2.dossier.annee} payée seulement en ${ctx2.dossier.annee + 1} ? N'ajoutez pas de ligne : notez-la à l'étape 2, « Fournisseurs ».</p>`}
    <p class="note">Justificatif : une fois la ligne ajoutée, utilisez « Joindre » sur la ligne de l'étape 5 pour ranger la facture dans votre dossier de justificatifs.</p>
    <p class="nl-erreur" id="nl-erreur" role="alert">${esc(etat3.erreur || "")}</p>
    <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button><button type="submit" class="bouton citron">Enregistrer la ligne</button></div>
  </form>`;
}
function choisirCategorie(id, dossier) {
  lireFormulaire();
  const P = dossier?.categoriesPerso || [], mienne = P.find((p3) => valeurPerso(p3.id) === id), avant = P.find((p3) => p3.id === etat3.perso)?.nom || TUILES[etat3.sens]?.find(([x]) => x === etat3.categorie)?.[1] || CAT[etat3.categorie]?.label;
  etat3.perso = mienne?.id || "";
  if (mienne) id = mienne.base;
  etat3.categorie = id;
  if (!etat3.libelle || etat3.libelle === avant || /^Caution (reçue du|rendue au) locataire$/.test(etat3.libelle)) etat3.libelle = mienne?.nom || TUILES[etat3.sens].find(([x]) => x === id)?.[1] || nomCaution(id) || CAT[id].label;
  etat3.erreur = "";
  etat3.pas = 3;
}
function focusPas(dlg5) {
  const cible = etat3.pas === 1 ? dlg5.querySelector(".nl-gros") : etat3.pas === 2 ? dlg5.querySelector('.nl-tuile[aria-pressed="true"]') || dlg5.querySelector(".nl-tuile") : dlg5.querySelector("#nl-hc") || dlg5.querySelector("#nl-montant");
  cible?.focus();
}
var MOIS_NOMS2 = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function champMois(ctx2) {
  if (!["loyers", "charges_refact"].includes(etat3.categorie) || etat3.periode === "annee") return "";
  const a = ctx2.dossier.annee;
  const options3 = [`${a - 1}-12`, ...Array.from({ length: 12 }, (_, i) => `${a}-${String(i + 1).padStart(2, "0")}`)];
  const choisi = etat3.mois || (typeof etat3.date === "string" ? etat3.date.slice(0, 7) : "");
  return `<div class="champ"><label for="nl-mois">Mois concerné</label><select id="nl-mois">
    ${options3.map((m) => `<option value="${m}" ${m === choisi ? "selected" : ""}>${MOIS_NOMS2[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}</option>`).join("")}</select>
    <span class="note">Le mois que paie ce loyer. Décembre ${a - 1} payé en janvier ${a} : choisissez « décembre ${a - 1} », puis indiquez à l'étape 2 ce qui reste à recevoir au 31 décembre.</span></div>`;
}
function lireFormulaire() {
  const v = (id, cle3) => {
    const el3 = document.getElementById(id);
    if (el3) etat3[cle3] = el3.value;
  };
  v("nl-hc", "hc");
  v("nl-ch", "ch");
  v("nl-jour", "jour");
  v("nl-debut", "debut");
  etat3.date = document.getElementById("nl-date")?.value ?? etat3.date;
  etat3.montant = document.getElementById("nl-montant")?.value ?? etat3.montant;
  etat3.libelle = document.getElementById("nl-libelle")?.value ?? etat3.libelle;
  etat3.logement = document.getElementById("nl-logement")?.value ?? etat3.logement;
  etat3.mois = document.getElementById("nl-mois")?.value ?? etat3.mois;
  const f = document.getElementById("nl-justif")?.files?.[0];
  if (f) etat3.justif = f.name;
}
function ouvrirNouvelleLigne(ctx2, { categorie = "" } = {}) {
  let dlg5 = document.getElementById("dlg-ligne");
  if (!dlg5) {
    dlg5 = document.createElement("dialog");
    dlg5.id = "dlg-ligne";
    dlg5.className = "dlg";
    dlg5.setAttribute("aria-labelledby", "nl-titre");
    document.body.append(dlg5);
    dlg5.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.nl === "fermer") return dlg5.close();
      if (t.dataset.nl === "retour") {
        lireFormulaire();
        etat3.erreur = "";
        etat3.pas = Math.max(1, etat3.pas - 1);
        rendre(ctx2);
        return focusPas(dlg5);
      }
      if (t.dataset.nlSens) {
        if (t.dataset.nlSens !== etat3.sens) etat3.categorie = etat3.perso = "";
        etat3.sens = t.dataset.nlSens;
        etat3.erreur = "";
        etat3.pas = 2;
        rendre(ctx2);
        return focusPas(dlg5);
      }
      if (t.dataset.nlCat) {
        choisirCategorie(t.dataset.nlCat, ctx2.dossier);
        rendre(ctx2);
        return focusPas(dlg5);
      }
      if (t.dataset.nl === "categorie") return ouvrirAjoutCategorie({ sens: etat3.sens, apres: (id) => {
        ctx2.changer();
        choisirCategorie(valeurPerso(id), ctx2.dossier);
        rendre(ctx2);
        focusPas(dlg5);
      } });
      if (t.dataset.nl === "bail") {
        dlg5.close();
        return ctx2.aller("reglages");
      }
    });
    dlg5.addEventListener("change", (e) => {
      if (e.target.id === "nl-autre" && CAT[e.target.value]) {
        choisirCategorie(e.target.value);
        rendre(ctx2);
        focusPas(dlg5);
      }
      if (e.target.name === "nl-periode") {
        lireFormulaire();
        etat3.periode = e.target.value === "annee" ? "annee" : "mois";
        etat3.erreur = "";
        rendre(ctx2);
        dlg5.querySelector('input[name="nl-periode"]:checked')?.focus();
      }
      if (e.target.id === "nl-debut" || e.target.id === "nl-logement" && etat3.periode === "annee") {
        const id = e.target.id;
        lireFormulaire();
        rendre(ctx2);
        dlg5.querySelector("#" + id)?.focus();
      }
      if (e.target.id === "nl-mois") etat3.moisChoisi = true;
      if (e.target.id === "nl-date" && !etat3.moisChoisi) {
        const sel = dlg5.querySelector("#nl-mois"), m = String(e.target.value || "").slice(0, 7);
        if (sel && [...sel.options].some((o) => o.value === m)) sel.value = m;
      }
    });
    let enCours2 = false;
    dlg5.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (enCours2) return;
      lireFormulaire();
      if (etat3.categorie === "loyers" && etat3.periode === "annee") {
        const hc = lireNombre(etat3.hc), ch = lireNombre(etat3.ch);
        if (typeof hc !== "number" || hc <= 0) {
          etat3.erreur = "Indiquez le loyer hors charges (par exemple 610).";
          rendre(ctx2);
          return;
        }
        if (etat3.ch !== "" && etat3.ch !== "0" && (typeof ch !== "number" || ch < 0)) {
          etat3.erreur = "Les charges doivent être un montant (ou 0).";
          rendre(ctx2);
          return;
        }
        const lg = logementChoisi(ctx2);
        if (lg === null) {
          etat3.erreur = "Choisissez le logement.";
          rendre(ctx2);
          return;
        }
        const debut = Number(etat3.debut) || 1, nb2 = moisACreer(ctx2.dossier, debut, (ctx2.dossier.logements || []).length > 1 ? lg : "");
        const chiffre = typeof ch === "number" ? ch : 0;
        enCours2 = true;
        const ok2 = await confirmer({
          titre: "Récapitulatif",
          intro: `Voici ${nb2 > 1 ? `les ${nb2} lignes de loyer qui vont être ajoutées` : "la ligne de loyer qui va être ajoutée"} :`,
          oui: "Ajouter",
          non: "Modifier",
          lignes: [["Quoi", "Loyer de chaque mois"], ["De", `${MOIS5[debut - 1]} à décembre ${ctx2.dossier.annee}`], ["Le", `${Number(etat3.jour) || 5} de chaque mois`], ["Loyer hors charges", eur3(hc)], ["Charges", eur3(chiffre)], ...lg ? [["Logement", libelleLogement(ctx2.dossier, lg)]] : []],
          note: "Les mois déjà saisis ne sont pas recréés."
        }).finally(() => {
          enCours2 = false;
        });
        if (!ok2) return dlg5.querySelector("#nl-hc")?.focus();
        const n = creerLoyersAnnee(ctx2.dossier, { hc, ch: typeof ch === "number" ? ch : 0, jour: etat3.jour, debut: etat3.debut, uid: ctx2.uid, logement: lg });
        dlg5.close();
        ctx2.toast(n ? `${n} mois ajoutés au journal.` : "Tous les mois sont déjà saisis.");
        ctx2.changer();
        return;
      }
      let m = lireNombre(etat3.montant);
      if (etat3.sens === "depense" && etat3.categorie === "depot_garantie" && typeof m === "number") m = -Math.abs(m);
      if (!etat3.categorie) etat3.erreur = "Choisissez ce que c'est.";
      else if (typeof m !== "number" || m === 0) etat3.erreur = "Indiquez un montant (par exemple 96,50).";
      else if (m < 0 && ["alur", "alur_utilise", "non_deductible", "achat_amortissable"].includes(etat3.categorie)) etat3.erreur = "Pas de montant négatif pour cette catégorie : un avoir se saisit dans la catégorie de la dépense qu'il rembourse.";
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(etat3.date) || !etat3.date.startsWith(String(ctx2.dossier.annee))) etat3.erreur = `La date doit être en ${ctx2.dossier.annee}.`;
      else if (logementChoisi(ctx2) === null) etat3.erreur = "Choisissez le logement.";
      else etat3.erreur = "";
      if (etat3.erreur) {
        if (!etat3.categorie) etat3.pas = 2;
        rendre(ctx2);
        return;
      }
      const lgId = logementChoisi(ctx2), libelle = etat3.libelle.trim() || nomCaution(etat3.categorie) || CAT[etat3.categorie].label;
      const nomPoste = (ctx2.dossier.categoriesPerso || []).find((x) => x.id === etat3.perso)?.nom || CAT[etat3.categorie].label;
      enCours2 = true;
      const ok = await confirmer({
        titre: "Récapitulatif",
        intro: "Voici la ligne qui va être ajoutée :",
        oui: "Ajouter",
        non: "Modifier",
        lignes: [
          ["Type", etat3.sens === "recette" ? "Recette" : "Dépense"],
          ["Date", jourFr(etat3.date)],
          ["Libellé", libelle],
          ["Poste", nomPoste],
          ["Montant", eur3(m)],
          ...lgId ? [["Logement", libelleLogement(ctx2.dossier, lgId)]] : [],
          ["Justificatif", etat3.justif || "Aucun pour l'instant"]
        ],
        note: m < 0 && etat3.categorie !== "depot_garantie" ? "Montant négatif : c'est un avoir ou un remboursement, il viendra en déduction." : ""
      }).finally(() => {
        enCours2 = false;
      });
      if (!ok) return dlg5.querySelector("#nl-montant")?.focus();
      ctx2.dossier.journal.push({
        id: ctx2.uid(),
        date: etat3.date,
        libelle,
        categorie: etat3.categorie,
        montant: m,
        justificatif: etat3.justif || "",
        remarque: "",
        logement: lgId,
        ...etat3.perso ? { perso: etat3.perso } : {},
        // Mois concerné écrit seulement s'il diffère du mois de la date : sinon, corriger la date à l'étape 5 suffit.
        ...["loyers", "charges_refact"].includes(etat3.categorie) && /^\d{4}-(0[1-9]|1[0-2])$/.test(etat3.mois || "") && etat3.mois !== String(etat3.date).slice(0, 7) ? { mois: etat3.mois } : {}
      });
      dlg5.close();
      ctx2.changer();
      const aVoir = etat3.categorie === "achat_amortissable" && ctx2.resultat.controles.some((c) => c.titre === "Achats amortissables reportés" && c.niveau === "alerte" && c.etape === 3);
      if (aVoir) ctx2.toast(ctx2.resultat.valeurs.acq > 0 ? "Ligne ajoutée. Vérifiez vos biens à l'étape 3 : le total des achats de l'année n'est pas le même." : "Ligne ajoutée. Il reste à ajouter le bien à l'étape 3.", { action: { libelle: "Ouvrir l'étape 3", fn: () => ctx2.aller(3) } });
      else ctx2.toast("Ligne ajoutée au journal.");
    });
  }
  const Ls = ctx2.dossier.logements || [];
  const periode2 = (Ls.length > 1 ? Ls.some((l) => moisACreer(ctx2.dossier, 1, l.id) === 12) : moisACreer(ctx2.dossier, 1) === 12) ? "annee" : "mois";
  etat3 = { perso: "", mois: "", moisChoisi: false, logement: "", pas: 1, sens: "", categorie: "", date: aujourdhui4(ctx2.dossier.annee), montant: "", libelle: "", justif: "", erreur: "", periode: periode2, hc: "", ch: "0", jour: "5", debut: "1" };
  if (CAT[categorie]?.type === "charge") {
    etat3.sens = "depense";
    etat3.categorie = categorie;
    etat3.libelle = CAT[categorie].label;
    etat3.pas = 3;
  }
  rendre(ctx2);
  dlg5.showModal();
  focusPas(dlg5);
}

// site/js/releve-csv.js
var LIMITE_OPERATIONS = 2500;
var LIMITE_COLONNES = 40;
var ESPACES2 = /[\u00a0\u202f\u2007\u2009]/g;
var norm3 = (s3) => String(s3 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
var finDeMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
var iso = (d) => `${d.a}-${String(d.m).padStart(2, "0")}-${String(d.j).padStart(2, "0")}`;
var cts4 = (x) => Math.round(x * 100);
var s2 = (n) => n > 1 ? "s" : "";
var RE_RESUME = /^\s*(ANCIEN |NOUVEAU )?(SOLDE|TOTAL|REPORT|CUMUL|SOUS-TOTAL)\b/;
var AUCUNE = "Aucune opération datée trouvée. Exportez le relevé au format Excel, CSV ou OFX depuis le site de votre banque, ou copiez le tableau des opérations.";
var propre2 = (x) => x.replace(ESPACES2, " ").replace(/\s+/g, " ").trim();
var DEBUT_LIGNE = /^\s*"?\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}"?\s*[\t;,|]/;
function guillemets2(t, i, sep) {
  let v = "", lignes4 = 0;
  for (let k2 = i; k2 < t.length && k2 < i + 3e3; k2++) {
    if (t[k2] === "\n") {
      const f = t.indexOf("\n", k2 + 1), suite2 = t.slice(k2 + 1, f < 0 ? k2 + 1500 : Math.min(f, k2 + 1500));
      if (++lignes4 > 12 || DEBUT_LIGNE.test(suite2) || estOperation({ c: suite2.split(sep) })) return null;
      v += " ";
    } else if (t[k2] !== '"') v += t[k2];
    else if (t[k2 + 1] === '"') {
      v += '"';
      k2++;
    } else {
      let f = k2 + 1;
      while (t[f] === " " && f < k2 + 20) f++;
      if (f >= t.length || t[f] === sep || t[f] === "\n") return { fin: f, valeur: v };
      v += '"';
    }
  }
  return null;
}
function decouper2(t, sep) {
  const out = [];
  let i = 0, n = 1, large = 0, faux = 0;
  const ouvrir2 = (k2) => {
    const g = faux < 200 ? guillemets2(t, k2, sep) : null;
    if (!g) faux++;
    return g;
  };
  while (i < t.length) {
    const debut = i, ligne2 = n, c = [];
    for (; ; ) {
      let j = i;
      while (t[j] === " " || t[j] === " ") j++;
      const g = t[j] === '"' ? ouvrir2(j + 1) : t[j] === "=" && t[j + 1] === '"' ? ouvrir2(j + 2) : null;
      if (g) {
        c.push(propre2(g.valeur));
        i = g.fin;
      } else {
        while (i < t.length && t[i] !== sep && t[i] !== "\n") i++;
        c.push(propre2(t.slice(j, Math.max(j, i))).replace(/^"(?=[^"]*$)/, ""));
      }
      if (t[i] !== sep) break;
      i++;
    }
    const brut = t.slice(debut, i);
    n += brut.split("\n").length;
    i++;
    large = Math.max(large, c.length);
    if (c.some(Boolean)) out.push({ n: ligne2, brut: propre2(brut).slice(0, 300), c });
  }
  return { lignes: out, large };
}
var HEURE = /(?:T|\s|à|,) ?\d{1,2}[:h]\d{2}(?::\d{2}(?:[.,]\d{1,6})?)?(?: ?(?:Z|UTC|[+-]\d{2}:?\d{2}))?$/i;
var JOUR2 = /^(lun|mar|mer|jeu|ven|sam|dim)[a-z]*\.?,? /i;
var possible = (a, m, j) => m >= 1 && m <= 12 && j >= 1 && j <= finDeMois(a, m);
function dateCase(x) {
  const t = String(x || "").replace(ESPACES2, " ").trim();
  if (t.length < 6 || t.length > 45 || !/\d/.test(t)) return null;
  const c = /^(20\d{2})(\d{2})(\d{2})$/.exec(t);
  if (c) return possible(+c[1], +c[2], +c[3]) ? { a: +c[1], m: +c[2], j: +c[3] } : null;
  const d = trouverDate(t.replace(HEURE, "").replace(JOUR2, ""));
  if (!d || /[\p{L}\d]/u.test(d.reste) || !d.date.j) return null;
  const { a, m, j, permutable } = d.date;
  return possible(a, m, j) || permutable && possible(a, j, m) ? { a, m, j, ...permutable ? { permutable } : {} } : null;
}
var TIRET2 = /^[-–—]+$/;
var dansLOrdre = (d, moisDabord) => {
  const [m, j] = moisDabord && d.permutable ? [d.j, d.m] : [d.m, d.j];
  return possible(d.a, m, j) ? iso({ a: d.a, m, j }) : null;
};
function chiffres(x) {
  let t = String(x || "").replace(ESPACES2, " ").replace(/€|¤|\b(?:EUR|EUROS?)\b/gi, "").replace(/[\s'’]/g, ""), signe = 1;
  const p3 = /^\((.+)\)$/.exec(t);
  if (p3) {
    t = p3[1];
    signe = -1;
  }
  const lettre = /^([^A-Z]*\d)(D|DB|DR|C|CR)$/i.exec(t);
  if (lettre) {
    t = lettre[1];
    if (/^D/i.test(lettre[2])) signe = -1;
  }
  if (/^[-−–]/.test(t)) {
    t = t.slice(1);
    signe = -signe;
  } else if (t[0] === "+") t = t.slice(1);
  else if (/[-−–]$/.test(t)) {
    t = t.slice(0, -1);
    signe = -signe;
  }
  return /^[\d.,]{1,20}$/.test(t) && /\d/.test(t) ? { signe, t } : null;
}
var estNombre2 = (x) => chiffres(x) !== null;
function ecriture(valeurs, sinon = null) {
  let point2 = false, virgule = false, trois = false;
  for (const x of valeurs) {
    const c = chiffres(x);
    if (!c) continue;
    if (/\.\d{1,2}$/.test(c.t)) point2 = true;
    if (/,\d{1,2}$/.test(c.t)) virgule = true;
    if (/^\d{1,3}(\.\d{3})+$/.test(c.t)) trois = true;
  }
  return point2 && !virgule ? "en" : virgule ? "fr" : sinon ?? (trois ? "doute" : "fr");
}
function montantCase(x, langue = "fr") {
  const c = chiffres(x);
  if (!c) return null;
  const { t } = c;
  if (langue !== "en" && /^\d{1,3}(,\d{3})+$/.test(t)) return null;
  if (langue !== "fr" && /^\d{1,3}(\.\d{3})+$/.test(t)) return null;
  let u = null;
  const fr = () => /^\d{1,3}(\.\d{3})+(,\d*)?$/.test(t) || /^\d*(,\d*)?$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : null;
  const en = () => /^\d{1,3}(,\d{3})+(\.\d*)?$/.test(t) || /^\d*(\.\d*)?$/.test(t) ? t.replace(/,/g, "") : null;
  u = langue === "en" ? en() ?? fr() : fr() ?? en();
  const n = u === null || u === "." ? NaN : Number(u);
  return Number.isFinite(n) && n < 1e10 && Math.abs(cts4(n) - n * 100) < 1e-4 ? c.signe * cts4(n) / 100 || 0 : null;
}
var titreNet = (t) => norm3(String(t || "").slice(0, 80).replace(/([a-z])([A-Z])/g, "$1 $2")).toLowerCase().replace(/[_\s]+/g, " ").trim();
var ROLES_TITRES = [
  ["libelle", /^references? (de |du )?(paiement|virement)|^payment reference/],
  [null, /^(n°|nº|no\b|numero|num\b|id\b|identifiant|ref\b|references?\b|codes?\b|rib|iban|bic|pointage|solde pointe|exchange|taux)|categor|\biban\b|\b(numero|nom|libelle|intitule|label|name|type|number|num) (de |du )?(compte|account)|^(compte|account|carte|card)\b(?!.*(debit|credit|balance|solde))|transaction id/],
  ["solde", /solde|balance/],
  ["etat", /^(etat|state|statut|status)( (de )?(l')?(operation|transaction|paiement|virement))?$/],
  ["frais", /^(fees?|frais|tax)( \(?eur\)?)?$/],
  ["devise", /^(devise|currency|monnaie)$/],
  ["valeur", /valeur|value date|date val\b/],
  ["date", /\bdate|date\b|^jour$|^le$|^datum$|\bdate ?time\b/],
  ["sens", /^sens\b|^types?\b|^direction$|^debit ?\/ ?credit|^credit ?\/ ?debit|^d ?\/ ?c$/],
  ["debit", /debit|sortie|sortant|retrait|depense|decaissement|(paid|money) out|withdraw/],
  ["credit", /credit|entree|entrant|recette|encaissement|versement|(paid|money) in|deposit/],
  ["montant", /montant|amount|somme|^net$|^brut$|^gross$|betrag|bedrag/],
  ["libelle", /libell|descri|operation|detail|intitul|nature|label|motif|tiers|beneficiaire|payee|partner name|counterpart|merchant|marchand|recipient|communication|\bmemo\b|payment reference|informations? compl|^transaction$|^nom$|^name$|empfanger|verwendungszweck|omschrijving/]
];
var roleTitre = (t) => {
  const x = titreNet(t);
  if (!x) return null;
  for (const [r, re] of ROLES_TITRES) if (re.test(x)) return r;
  return null;
};
function rolesTitres(l) {
  const r = l.c.map(roleTitre), S = r.map((x, k2) => x === "solde" ? k2 : -1).filter((k2) => k2 >= 0);
  if (S.length === 2 && titreNet(l.c[S[0]]) === titreNet(l.c[S[1]]) && !["montant", "debit", "credit"].some((x) => r.includes(x))) r[S[0]] = "montant";
  return r;
}
var estTitre = (l) => {
  if (l.c.some((x) => dateCase(x) || estNombre2(x))) return 0;
  const r = rolesTitres(l);
  if (r.filter(Boolean).length < 2) return 0;
  return (r.includes("date") || r.includes("valeur")) && ["montant", "debit", "credit"].some((x) => r.includes(x)) && l.c.filter(Boolean).length >= 3 ? 2 : 1;
};
var SENS = (x) => {
  const t = norm3(x).trim().replace(/\.$/, "");
  return /^(D|DB|DR|DEBIT|DEBITEUR|SORTIE|OUT|-)$/.test(t) ? -1 : /^(C|CR|CREDIT|CREDITEUR|ENTREE|IN|\+)$/.test(t) ? 1 : 0;
};
var SENS_LETTRE = (x) => /[A-Z]/.test(norm3(x)) ? SENS(x) : 0;
var PAS_FAITE = /\b(REVERT|DECLIN|FAIL|CANCEL|PENDING|PROCESSING|REFUS|ANNUL|REJET|REVISE|ECHOU|EXPIR|VOID|IMPAYE|UNPAID|INCOMPLET|INVALID)|\bEN (ATTENTE|COURS)\b|\bA VENIR\b|\bNON (EXECUT|COMPTABIL|ABOUTI|REGLE|PAYE|TERMIN|EFFECTU)/;
var FAITE = /^(C|OK)$|\b(COMPLET|TERMIN|EXECUT|SETTLED|VALID|COMPTABIL|REGLE|EFFECTU|TRAITE|DONE|PAID|PAYE|BOOKED|POSTED)/;
var ROLES_CHOISIS = ["date", "libelle", "montant", "debit", "credit", "sens"];
function noteMontant(titre) {
  const t = titreNet(titre).replace(/\(?(incl\.?|including) vat\)?|\(?ttc\)?/, " ttc");
  return (/\beur|€/.test(t) ? 3 : 0) + (/ ttc/.test(t) ? 1 : 0) + (/^net$/.test(t) ? 2 : /^gross$|^brut$|\bbrut\b/.test(t) ? -1 : 0) - (/franc|\bfrf\b/.test(t) ? 9 : 0) - (/devise|origin|local|foreign|etrang/.test(t) ? 5 : 0) - (/\bht\b|hors|excl|\btva\b|\bvat\b|\btax|frais|\bfees?\b|initial/.test(t) ? 6 : 0);
}
var noteDate = (titre) => {
  const t = titreNet(titre);
  return t === "date" ? 2.5 : /operation|\bop\b|transaction/.test(t) ? 3 : /complet|\bfin\b|comptab|booking|settle|reglement|execut/.test(t) ? 2 : /debut|start|creat|valeur|value|\bval\b/.test(t) ? 0 : 1;
};
var noteLocale = (titre) => /local/.test(titreNet(titre)) ? 0.5 : 0;
var resume2 = (l) => !l.c.some(dateCase) && !l.c.some((x) => /\btotal ?[ée]nergies?\b/i.test(x)) && /^\s*((votre|vos|le|ancien|nouveau|sous)[ -])*(solde|total|report|cumul)/i.test(l.c.filter((x) => x && !estNombre2(x)).join(" ")) && l.c.filter((x) => x && !dateCase(x) && !estNombre2(x)).length <= 1;
var estOperation = (l) => {
  if (l.c.length < 3) return false;
  const d = l.c.map(dateCase);
  return d.some(Boolean) && l.c.some((x, k2) => !d[k2] && estNombre2(x));
};
function colonnes2(titres, donnees, nbCol, choisis) {
  const tous = Array.from({ length: nbCol }, (_, k2) => k2), titre = (k2) => titres ? titres.c[k2] || "" : "";
  const valeurs = tous.map((k2) => donnees.map((l) => l.c[k2]).filter(Boolean));
  const type = valeurs.map((vs) => {
    const v = vs.filter((x) => !TIRET2.test(x));
    return !vs.length ? "vide" : !v.length ? "texte" : v.filter(dateCase).length >= v.length * 0.6 ? "date" : v.filter(estNombre2).length >= v.length * 0.6 ? "nombre" : "texte";
  });
  const roles = titres ? rolesTitres(titres) : [], brut = tous.map((k2) => roles[k2] ?? null);
  const est = (role) => tous.filter((k2) => r[k2] === role);
  let r = brut.slice(), devine = false, hesite = null, sensMis = -1;
  if (choisis) r = choisis.map((x) => ROLES_CHOISIS.includes(x) ? x : null);
  else {
    r = r.map((x, k2) => {
      if (x === "sens") return type[k2] === "nombre" ? /debit.*credit|credit.*debit/.test(titreNet(titre(k2))) && !brut.includes("montant") ? "montant" : null : valeurs[k2].length && valeurs[k2].every(SENS) ? x : null;
      if (["debit", "credit", "montant"].includes(x) && (type[k2] === "texte" || type[k2] === "date")) return /nature|libell|motif|detail/.test(titreNet(titre(k2))) ? "libelle" : null;
      if (x === "date" && (type[k2] === "nombre" || type[k2] === "texte")) return null;
      if (x === "libelle" && (type[k2] === "nombre" || type[k2] === "date" || type[k2] === "vide")) return null;
      return x;
    });
    const M = est("montant");
    if (M.length > 1) {
      const [garde, autre] = M.slice().sort((a, b) => noteMontant(titre(b)) - noteMontant(titre(a)) || a - b);
      if (noteMontant(titre(garde)) === noteMontant(titre(autre)) && valeurs[garde].join() !== valeurs[autre].join()) hesite = [titre(garde), titre(autre)];
      M.forEach((k2) => {
        if (k2 !== garde) r[k2] = null;
      });
    }
    if (est("montant").length && est("debit").length && est("credit").length) {
      const k2 = est("montant")[0];
      if (valeurs[k2].some((x) => chiffres(x)?.signe < 0)) {
        r = r.map((x) => x === "debit" || x === "credit" ? null : x);
      } else r[k2] = null;
    }
    for (const role of ["debit", "credit"]) est(role).slice(1).forEach((k2) => {
      r[k2] = null;
    });
    if (est("libelle").length > 1) est("libelle").filter((k2) => /simplif/.test(titreNet(titre(k2)))).forEach((k2) => {
      r[k2] = null;
    });
    if (!est("date").length) {
      const k2 = est("valeur")[0] ?? tous.find((i) => type[i] === "date");
      if (k2 !== void 0) r[k2] = "date";
    }
    if (!est("libelle").length) {
      const long = (k3) => valeurs[k3].reduce((n, x) => n + x.length, 0);
      const k2 = tous.filter((i) => type[i] === "texte" && !r[i] && !valeurs[i].every(SENS)).sort((a, b) => (brut[a] === null && titre(a) ? 1 : 0) - (brut[b] === null && titre(b) ? 1 : 0) || long(b) - long(a))[0];
      if (k2 !== void 0) r[k2] = "libelle";
      if (!titres) tous.forEach((i) => {
        if (type[i] === "texte" && !r[i] && !valeurs[i].every(SENS)) r[i] = "libelle";
      });
    }
    if (!est("montant").length && !(est("debit").length && est("credit").length)) {
      const N = tous.filter((k2) => type[k2] === "nombre" && !r[k2] && !(titres && titre(k2) && /^(n°|numero|num\b|id\b|identifiant|code|compte|account)/.test(titreNet(titre(k2)))) && noteMontant(titre(k2)) > -9);
      const centimes2 = N.filter((k2) => valeurs[k2].some((x) => /[.,]\d{1,2}\D*$/.test(x)));
      if (centimes2.length === 1) {
        for (const k2 of N.slice()) if (k2 !== centimes2[0] && donnees.every((l) => !l.c[k2] || l.c[centimes2[0]])) N.splice(N.indexOf(k2), 1);
      }
      if (N.length === 1 && !est("debit").length && !est("credit").length) r[N[0]] = "montant";
      else if (N.length === 2 && donnees.every((l) => !N.every((k2) => cts4(montantCase(l.c[k2]) || 0)))) {
        r[N[0]] = "debit";
        r[N[1]] = "credit";
        devine = "montants";
      }
    }
    const m = est("montant")[0];
    const kS = est("sens")[0], negatif = (l) => chiffres(l.c[m])?.signe < 0;
    const D2 = kS === void 0 ? [] : donnees.filter((l) => SENS(l.c[kS]) < 0), utile = D2.length && D2.length < donnees.length && D2.filter(negatif).length < D2.length / 2;
    if (m === void 0 || donnees.some(negatif) && !utile) {
      if (m !== void 0 && kS !== void 0) sensMis = kS;
      r = r.map((x) => x === "sens" ? null : x);
    } else if (!est("sens").length) {
      const k2 = tous.find((i) => type[i] === "texte" && !r[i] && valeurs[i].every(SENS_LETTRE) && valeurs[i].some((y) => SENS(y) > 0) && valeurs[i].some((y) => SENS(y) < 0));
      if (k2 !== void 0) r[k2] = "sens";
    }
  }
  const D = est("date");
  if (D.length > 1) {
    const garde = D.slice().sort((a, b) => noteDate(titre(b)) + noteLocale(titre(b)) - noteDate(titre(a)) - noteLocale(titre(a)) || a - b)[0];
    D.forEach((k2) => {
      if (k2 !== garde) r[k2] = null;
    });
  }
  const date2 = est("date")[0];
  const dates = tous.filter((k2) => k2 !== date2 && type[k2] === "date").sort((a, b) => noteDate(titre(b)) - noteDate(titre(a)));
  const { moisDabord, doute } = date2 === void 0 ? {} : ordreDates(valeurs[date2], titres ? titres.c.some((t) => /\b(amount|balance|currency|booking|withdraw|deposit|paid)\b/.test(titreNet(t))) : false);
  return {
    r,
    type,
    titre,
    doute,
    hesite,
    sensMis,
    devine: !titres && !choisis ? "titres" : devine,
    dates,
    moisDabord,
    langue: tous.map((k2) => ecriture(valeurs[k2], ecriture(tous.filter((i) => ["montant", "debit", "credit"].includes(r[i]) || brut[i] === "solde").flatMap((i) => valeurs[i])))),
    frais: est("montant").some((k2) => /^net$/.test(titreNet(titre(k2)))) ? [] : tous.filter((k2) => brut[k2] === "frais" && type[k2] === "nombre"),
    devise: est("montant").some((k2) => /\beur|€/.test(titreNet(titre(k2)))) ? -1 : tous.find((k2) => brut[k2] === "devise" && type[k2] === "texte") ?? -1,
    etat: tous.find((k2) => brut[k2] === "etat" && type[k2] === "texte") ?? -1,
    solde: tous.find((k2) => brut[k2] === "solde" && type[k2] === "nombre") ?? -1
  };
}
function ordreDates(textes, anglais) {
  const vues = textes.map((x) => ({ x, d: dateCase(x) })).filter((v) => v.d?.permutable);
  if (!vues.length || vues.some((v) => v.d.j > 12)) return { moisDabord: false, doute: false };
  if (vues.some((v) => v.d.m > 12)) return { moisDabord: true, doute: true };
  if (!anglais && !vues.some((v) => /^\d[/.-]|[/.-]\d[/.-]/.test(v.x))) return { moisDabord: false, doute: false };
  const rangees = (f) => {
    const v = vues.map((y) => f(y.d));
    return v.every((x, i) => !i || x >= v[i - 1]) || v.every((x, i) => !i || x <= v[i - 1]);
  };
  return { moisDabord: vues.length >= 4 && !rangees((d) => d.a * 1e4 + d.m * 100 + d.j) && rangees((d) => d.a * 1e4 + d.j * 100 + d.m), doute: true };
}
var serre = (x) => norm3(x).replace(/[^A-Z0-9]/g, "");
function reunir(parties2) {
  const P = parties2.filter((x) => x && /[\p{L}\d]/u.test(x));
  return P.filter((x, i) => {
    const a = serre(x);
    return !P.some((y, j) => j !== i && serre(y).includes(a) && (serre(y) !== a || j < i));
  }).join(" ").slice(0, 200);
}
function preuve(ops, montant5) {
  const P = ops.filter((o) => o.solde !== null && montant5(o) !== null);
  if (P.length < 3 || P.length < ops.length * 0.9 || new Set(P.map((o) => cts4(o.solde))).size < 3) return null;
  const ecarts = (L) => L.slice(1).map((o, i) => ({ o, d: cts4(o.solde) - cts4(L[i].solde) })).filter((x) => x.d !== cts4(montant5(x.o)));
  const [a, b] = [ecarts(P), ecarts(P.slice().reverse())], E = a.length <= b.length ? a : b;
  const total3 = P.length - 1, justes = total3 - E.length;
  const lignes4 = E.map((x) => x.o.n), inverses = E.filter((x) => x.d && x.d === -cts4(montant5(x.o))).map((x) => x.o.n);
  const suit = (f) => [P, P.slice().reverse()].some((L) => L.slice(1).every((o, i) => f(cts4(o.solde) - cts4(L[i].solde), cts4(montant5(o)))));
  return { justes, total: total3, lignes: lignes4, inverses, contraire: justes < total3 && suit((d, m) => Math.abs(d) === Math.abs(m)), progressif: new Set(P.map((o) => cts4(o.solde))).size >= P.length * 0.9 };
}
function lireTableau({ titres, lignes: lignes4, avant, dernier, coupe }, choisis) {
  const donnees = lignes4.filter((l) => !resume2(l) && estOperation(l));
  const nbCol = Math.max(...[titres, ...lignes4].filter(Boolean).map((l) => l.c.length));
  const X = colonnes2(titres, donnees, nbCol, choisis?.length === nbCol ? choisis : null);
  const { r, titre, moisDabord, langue } = X, k2 = (role) => r.indexOf(role);
  const cols = r.map((x, i) => ({ titre: titre(i), role: ROLES_CHOISIS.includes(x) ? x : null, exemple: donnees[0]?.c[i] || "" }));
  const kD = k2("date"), kM = k2("montant"), kDe = k2("debit"), kCr = k2("credit"), kS = k2("sens"), kL = r.map((x, i) => x === "libelle" ? i : -1).filter((i) => i >= 0);
  if (kD < 0 || kM < 0 && (kDe < 0 || kCr < 0)) return { colonnes: cols, ops: [], constats: [], erreur: "Colonnes non reconnues : indiquez la date, le libellé et le montant (ou le débit et le crédit) dans les listes au-dessus des colonnes." };
  const lire8 = (l, i) => i < 0 ? null : montantCase(l.c[i], langue[i]);
  const negatifs = (i) => {
    const v = donnees.map((l) => lire8(l, i)).filter(Boolean);
    return v.filter((x) => x < 0).length > v.length / 2;
  };
  const deNeg = kM < 0 && negatifs(kDe), crNeg = kM < 0 && negatifs(kCr);
  const montantDe = (l) => {
    if (titres && l.c.slice(titres.c.length).some(Boolean)) return null;
    if (kM >= 0) {
      const m = lire8(l, kM);
      if (m === null || kS < 0) return m;
      const sg = SENS(l.c[kS]);
      return sg ? sg * m || 0 : null;
    }
    const de = lire8(l, kDe), cr = lire8(l, kCr);
    const illisible = (x, n) => x && n === null && !TIRET2.test(x);
    if (illisible(l.c[kDe], de) || illisible(l.c[kCr], cr) || de && cr) return null;
    return de ? deNeg ? de : -de : cr ? crNeg ? -cr : cr : de === 0 || cr === 0 ? 0 : null;
  };
  const dateDe = (l) => {
    for (const i of [kD, ...l.c[kD] ? [] : X.dates]) {
      const d = dateCase(l.c[i]);
      if (d) return dansLOrdre(d, moisDabord);
    }
    return null;
  };
  const signes = X.frais.some((i) => donnees.some((l) => lire8(l, i) < 0));
  const fraisDe = (l) => X.frais.reduce((n, i) => n + (signes ? -1 : 1) * cts4(lire8(l, i) || 0), 0) / 100;
  let autreDate = 0;
  const constats = [], ops = [], pasFaites = [], sansDate = [], etranges = /* @__PURE__ */ new Set(), enDevise = /* @__PURE__ */ new Map();
  const egarees = avant.filter((l) => l.c.length >= 3 && dateCase(l.c[kD]) && montantDe(l) !== null && kL.some((i) => l.c[i]));
  if (egarees.length) constats.push({ niveau: "avertissement", texte: `${egarees.length} opération${s2(egarees.length)} au-dessus des titres du tableau : vérifiez qu'elle${s2(egarees.length)} ${egarees.length > 1 ? "sont" : "est"} bien à vous.` });
  const premiere = lignes4.indexOf(donnees[0]), derniere = lignes4.indexOf(donnees.at(-1));
  for (const [i, l] of [...egarees.map((x) => [premiere, x]), ...lignes4.entries()]) {
    if (resume2(l)) {
      if (i > premiere && i < derniere && kL.some((x) => l.c[x]) && montantDe(l)) sansDate.push(l.n);
      continue;
    }
    const date2 = dateDe(l), montant5 = montantDe(l), lib2 = reunir(kL.map((x) => l.c[x]));
    if (!date2 && montant5 === null && !l.c.some(dateCase)) {
      if (i < premiere) continue;
      const pleines = l.c.map((x, q) => x ? q : -1).filter((q) => q >= 0), prec = ops.at(-1);
      if (prec && pleines.length === 1 && kL.includes(pleines[0]) && !RE_RESUME.test(norm3(l.c[pleines[0]]))) {
        prec.base ??= prec.libelle;
        prec.libelle = `${prec.libelle} ${l.c[pleines[0]]}`.slice(0, 200);
      }
      if (pleines.length >= 3 && (dernier || i < derniere || l.c.some(estNombre2)) && !(l.tampon && !l.c.some(estNombre2))) ops.push({ n: l.n, date: null, libelle: lib2, montant: null, brut: l.brut });
      continue;
    }
    if (X.etat >= 0 && PAS_FAITE.test(norm3(l.c[X.etat]))) {
      pasFaites.push(l.n);
      continue;
    }
    if (X.etat >= 0 && l.c[X.etat] && !FAITE.test(norm3(l.c[X.etat]))) etranges.add(l.c[X.etat].slice(0, 30));
    const devise = X.devise >= 0 ? norm3(l.c[X.devise]).trim() : "";
    if (devise && !/^(EUR|EUROS?|E|€|¤|\u0080)$/.test(devise)) {
      enDevise.set(devise, (enDevise.get(devise) || 0) + 1);
      continue;
    }
    if (!l.c[kD] && date2) autreDate++;
    ops.push({ n: l.n, date: date2, libelle: lib2, montant: montant5, brut: l.brut, solde: lire8(l, X.solde), frais: fraisDe(l), ...RE_RESUME.test(norm3(lib2)) ? { resume: true } : {} });
  }
  const l0 = lignes4.at(-1), o0 = ops.at(-1);
  if (coupe && o0 && l0 && o0.n === coupe && l0.n === coupe && o0.montant !== null) {
    const autres = donnees.filter((x) => x !== l0), large = titres ? titres.c.filter(Boolean).length : 0;
    const court = large > 0 && l0.c.length < large && autres.filter((x) => x.c.length >= large).length >= autres.length * 0.9;
    const cases3 = [kM, kDe, kCr].filter((i) => i >= 0), dec = (x) => /[.,](\d*)\D*$/.exec(x)?.[1].length ?? 0;
    const vus = autres.flatMap((x) => cases3.map((i) => x.c[i]).filter((y) => y && estNombre2(y)));
    const centimes2 = vus.length >= 3 && vus.every((y) => dec(y) === 2);
    if (court || centimes2 && cases3.some((i) => l0.c[i] && estNombre2(l0.c[i]) && dec(l0.c[i]) !== 2)) {
      o0.montant = null;
      constats.push({ niveau: "avertissement", texte: `Le fichier s'arrête au milieu de sa dernière ligne (ligne ${l0.n}) : téléchargement interrompu ? Son montant n'est pas lu. Téléchargez le relevé de nouveau.` });
    }
  }
  const net2 = (o) => o.montant === null ? null : (cts4(o.montant) - cts4(o.frais || 0)) / 100, sansFrais = preuve(ops, (o) => o.montant);
  let P = sansFrais;
  if (ops.some((o) => o.frais)) {
    const avec = preuve(ops, net2);
    if (!avec || avec.justes >= (sansFrais?.justes || 0)) {
      P = avec;
      const n = ops.filter((o) => o.frais).length;
      ops.forEach((o) => {
        o.montant = net2(o);
      });
      constats.push({ niveau: "info", texte: `Frais de la banque compris dans le montant de ${n} opération${s2(n)} (colonne « ${titre(X.frais[0])} »).` });
    }
  }
  if (P && P.justes === P.total) {
    constats.push({ niveau: "ok", texte: "Montants vérifiés : ligne après ligne, ils donnent bien les soldes écrits par la banque." });
    const rangs = /* @__PURE__ */ new Map();
    for (const o of ops) {
      const c = `${o.date}|${o.libelle}|${o.montant}`, n = rangs.get(c) || 0;
      rangs.set(c, n + 1);
      if (n) o.rang = n;
    }
  } else if (P && P.justes >= P.total * 0.7) constats.push({ niveau: "avertissement", texte: `Les soldes écrits par la banque ne suivent pas les montants à ${P.total - P.justes} endroit${s2(P.total - P.justes)} (ligne${s2(P.lignes.length)} ${P.lignes.slice(0, 4).join(", ")} du fichier) : ${P.inverses.length === P.lignes.length ? `le solde y montre le sens contraire (un débit lu comme un crédit, ou l'inverse). Vérifiez ${P.lignes.length > 1 ? "ces opérations" : "cette opération"} sur votre relevé.` : "il manque peut-être une opération dans ce fichier. Comparez avec votre relevé."}` });
  else if (P?.contraire) constats.push({ niveau: "erreur", texte: "Les soldes écrits par la banque montrent que des dépenses et des recettes ont été inversées. Indiquez les colonnes au-dessus du tableau, ou choisissez le relevé en PDF ou en OFX." });
  else if (P?.progressif) constats.push({ niveau: "avertissement", texte: "Les montants lus ne donnent pas les soldes écrits par la banque. Comparez quelques opérations avec votre relevé." });
  if (pasFaites.length) constats.push({ niveau: "avertissement", texte: `${pasFaites.length} opération${s2(pasFaites.length)} annulée${s2(pasFaites.length)}, refusée${s2(pasFaites.length)} ou en attente (colonne « ${titre(X.etat)} ») : non lue${s2(pasFaites.length)}.` });
  if (sansDate.length) constats.push({ niveau: "avertissement", texte: `Ligne${s2(sansDate.length)} ${sansDate.slice(0, 4).join(", ")} : sans date, et commence par « Solde », « Total » ou « Report ». Non lue${s2(sansDate.length)}. Vérifiez que ce n'est pas une opération.` });
  if (autreDate) constats.push({ niveau: "avertissement", texte: `${autreDate} opération${s2(autreDate)} sans date dans la colonne « ${titre(kD)} » : l'autre date de la ligne a été prise (« ${titre(X.dates[0])} »).` });
  if (X.sensMis >= 0) {
    const parN2 = new Map(lignes4.map((l) => [l.n, l])), sg = (o) => SENS(parN2.get(o.n)?.c[X.sensMis]);
    const avis = ops.filter((o) => o.montant && sg(o)), contre = avis.filter((o) => Math.sign(o.montant) !== sg(o));
    if (contre.length && avis.some((o) => sg(o) > 0) && avis.some((o) => sg(o) < 0) && contre.length * 2 < avis.length) constats.push({ niveau: "avertissement", texte: `Ligne${s2(contre.length)} ${contre.slice(0, 4).map((o) => o.n).join(", ")} : le signe du montant contredit la colonne « ${titre(X.sensMis)} » (D / C). Le signe a été gardé : vérifiez ${contre.length > 1 ? "ces opérations" : "cette opération"}.` });
  }
  if (X.hesite) constats.push({ niveau: "avertissement", texte: `Deux colonnes de montant : « ${X.hesite[0]} » a été lue, pas « ${X.hesite[1]} ». Vérifiez une opération que vous connaissez.` });
  if (etranges.size) constats.push({ niveau: "avertissement", texte: `Colonne « ${titre(X.etat)} » : l'appli ne connaît pas « ${[...etranges].slice(0, 3).join(" », « ")} ». Vérifiez que ces opérations ont bien eu lieu.` });
  if (enDevise.size) constats.push({ niveau: "avertissement", texte: `Opérations qui ne sont pas en euros, non lues : ${[...enDevise].map(([d, n]) => `${n} en ${d}`).join(", ")}. Si l'une d'elles concerne le logement, ajoutez-la à la main, en euros.` });
  if (X.doute && !moisDabord) constats.push({ niveau: "avertissement", texte: `Dates lues jour/mois/année, mais ce fichier peut les écrire mois/jour/année : « ${donnees[0].c[kD]} » par exemple. Vérifiez une date que vous connaissez.` });
  if (moisDabord) constats.push({ niveau: "avertissement", texte: `Les dates de ce fichier semblent écrites mois/jour/année : « ${donnees.map((l) => l.c[kD]).find((x) => dateCase(x)?.m > 12) || donnees[0].c[kD]} » par exemple. Vérifiez une date que vous connaissez.` });
  for (const o of ops) {
    delete o.solde;
    delete o.frais;
  }
  const tiers = r.some((_, i) => /beneficiaire|payee/.test(titreNet(titre(i))));
  const kC = r.findIndex((_, i) => /^(account (num|name|label)|compte|account|(nom|libelle) (du )?compte)$/.test(titreNet(titre(i))) || !tiers && /^numero (de |du )?compte$/.test(titreNet(titre(i))));
  return { colonnes: cols, ops, constats, devine: X.devine, comptes: kC < 0 ? [] : [...new Set(donnees.map((l) => l.c[kC]).filter(Boolean))] };
}
function lireTableauBanque(t, choisis = null) {
  let mieux = null;
  for (const sep of ["	", ";", ",", "|"]) {
    if (!t.includes(sep)) continue;
    const { lignes: lignes4, large } = decouper2(t, sep), nb3 = lignes4.filter(estOperation).length;
    if (nb3 > (mieux?.nb || 0)) mieux = { lignes: lignes4, large, nb: nb3 };
  }
  if (!mieux) return null;
  const L = mieux.lignes;
  if (L.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  if (mieux.large > LIMITE_COLONNES) return { erreur: `Plus de ${LIMITE_COLONNES} colonnes : ce fichier n'est pas un relevé de compte.`, ops: [] };
  const operation = (l) => !resume2(l) && estOperation(l);
  if (!L.some(operation)) return { erreur: AUCUNE, ops: [] };
  const enTete2 = (l) => l.c.some((x) => /^[*X]{3,} ?\d{3,4}$/i.test(x));
  const pareil = (a, b) => a.c.join("|") === b.c.join("|");
  let tableaux = [], repetes = 0;
  const places = L.map((l, i) => estTitre(l) === 2 ? i : -1).filter((i) => i >= 0);
  places.forEach((p3, q) => {
    const lignes4 = L.slice(p3 + 1, places[q + 1] ?? L.length), prec = tableaux.at(-1);
    if (!lignes4.some((l) => operation(l) || !resume2(l) && l.c.filter(Boolean).length >= 3 && l.c.some((x) => dateCase(x) || estNombre2(x)))) return;
    if (prec && pareil(prec.titres, L[p3])) {
      repetes++;
      const fin = prec.lignes.findLastIndex(operation);
      prec.lignes = [...prec.lignes.filter((l, i) => i <= fin || !enTete2(l)).map((l, i) => i > fin ? { ...l, tampon: true } : l), ...lignes4];
    } else tableaux.push({ titres: L[p3], lignes: lignes4, avant: tableaux.length ? [] : L.slice(0, p3) });
  });
  if (!tableaux.length) {
    const premiere = L.findIndex(operation), p3 = L.slice(0, premiere).findLastIndex((l) => estTitre(l));
    let lignes4 = p3 >= 0 ? L.slice(p3 + 1) : L.filter((l) => !enTete2(l));
    if (p3 < 0) lignes4 = lignes4.slice(Math.max(0, lignes4.findIndex((l) => !resume2(l) && l.c.some(dateCase))));
    if (p3 < 0) {
      const nbDates = [], solde = (l) => l && estOperation(l) && l.c.filter((x) => x && !dateCase(x) && !estNombre2(x)).every((x) => /^[\dX*\s]*[A-Z]?$/i.test(x)) && l.c.some((x) => /^\d{4,6} ?\d{5,}/.test(x));
      for (const l of lignes4) l.c.forEach((x, k2) => {
        if (dateCase(x)) nbDates[k2] = (nbDates[k2] || 0) + 1;
      });
      const kD = nbDates.reduce((m, n, k2) => n > (nbDates[m] || 0) ? k2 : m, 0), a = lignes4.findIndex((l) => dateCase(l.c[kD]));
      if (nbDates[kD] > 1) lignes4 = lignes4.slice(a);
      if (lignes4.length > 1 && solde(lignes4[0])) lignes4 = lignes4.slice(1);
      if (lignes4.length > 1 && solde(lignes4.at(-1))) lignes4 = lignes4.slice(0, -1);
    }
    tableaux = [{ titres: p3 >= 0 ? L[p3] : null, lignes: lignes4, avant: [] }];
  }
  const nb2 = (x) => x.lignes.filter(operation).length;
  if (tableaux.some((x) => x.titres?.c.some((t2) => /^(qte|quantite|quantity|ticker)\b/.test(titreNet(t2))))) return { erreur: "Ce fichier est l'historique d'un compte de bourse. Il faut celui du compte où arrive le loyer.", ops: [] };
  const principal = tableaux.reduce((a, b) => nb2(b) > nb2(a) ? b : a);
  const lus = tableaux.map((x, i) => lireTableau({ ...x, dernier: i === tableaux.length - 1, coupe: t.slice(t.trimEnd().length).includes("\n") ? 0 : L.at(-1).n }, x === principal ? choisis : null)), P = lus[tableaux.indexOf(principal)];
  if (P.erreur) return { format: "CSV", ops: [], colonnes: P.colonnes, erreur: P.erreur };
  const constats = lus.flatMap((x) => x.constats);
  lus.forEach((x, i) => {
    if (x.erreur) constats.push({ niveau: "erreur", texte: `Un second tableau (ligne ${tableaux[i].titres.n} du fichier) n'a pas pu être lu. Exportez chaque compte séparément.` });
  });
  const noms2 = [...new Set(lus.flatMap((x) => x.comptes || []))];
  const ops = lus.flatMap((x) => x.ops), comptes = Math.max(lus.length, repetes + 1, noms2.length);
  ops.slice(0, -1).forEach((o) => {
    delete o.base;
  });
  return { format: "CSV", ops, colonnes: P.colonnes, ...constats.length ? { constats } : {}, ...P.devine ? { devine: P.devine } : {}, ...comptes > 1 ? { plusieursComptes: comptes } : {}, ...noms2.length ? { comptes: noms2 } : {} };
}
function lireQIF(t) {
  const fiches = [];
  let f = {}, n = 0, debut = 1, lit = false, fiche = false, compte = "";
  for (const l of t.split("\n")) {
    n++;
    if (/^\s*!/.test(l)) {
      fiche = /^\s*!Account/i.test(l);
      if (!/^\s*!Option/i.test(l)) lit = /^\s*!Type:\s*(Bank|CCard|Cash|Oth)/i.test(l);
      f = {};
      debut = n + 1;
      continue;
    }
    if (fiche) {
      if (l[0] === "N") compte = propre2(l.slice(1)).slice(0, 60);
      continue;
    }
    if (!lit) continue;
    if (l[0] === "^") {
      if (f.D || f.T) fiches.push({ ...f, n: debut, compte });
      f = {};
      debut = n + 1;
      continue;
    }
    if (/^[DTUPM]/.test(l)) f[l[0]] = propre2(l.slice(1));
  }
  const coupee = (f.D || f.T) && fiches.length > 0;
  if (f.D || f.T) fiches.push({ ...f, n: debut, compte, ...coupee ? { coupee } : {} });
  if (fiches.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  if (!fiches.length) return { erreur: AUCUNE, ops: [] };
  const brutes = fiches.map((x) => (x.D || "").replace(/'\s?/, "/").replace(/\s/g, "")), D = brutes.map(dateCase), langue = ecriture(fiches.map((x) => x.T ?? x.U));
  const { moisDabord, doute } = /^\s*!Option:\s*MDY/im.test(t) ? { moisDabord: true, doute: true } : ordreDates(brutes, true);
  const ops = fiches.map((x, i) => ({ n: x.n, date: D[i] ? dansLOrdre(D[i], moisDabord) : null, libelle: reunir([x.P, x.M]), montant: montantCase(x.T ?? x.U, langue), brut: propre2(`${x.D || ""} ${x.T || ""} ${x.P || ""}`).slice(0, 300) }));
  const comptes = [...new Set(fiches.map((x) => x.compte).filter(Boolean))];
  const constats = doute ? [{ niveau: "avertissement", texte: `Dates lues ${moisDabord ? "mois/jour/année" : "jour/mois/année"} : « ${brutes[0]} » par exemple. Vérifiez une date que vous connaissez.` }] : [];
  if (fiches.at(-1).coupee) {
    ops.at(-1).montant = null;
    constats.push({ niveau: "avertissement", texte: "La dernière opération du fichier n'est pas terminée (pas de « ^ ») : téléchargement interrompu ? Elle n'est pas lue. Téléchargez le relevé de nouveau." });
  }
  return { format: "QIF", ops, colonnes: null, ...comptes.length ? { comptes } : {}, ...comptes.length > 1 ? { plusieursComptes: comptes.length } : {}, ...constats.length ? { constats } : {} };
}
function assemblerFichiers(fichiers) {
  const ops = [], constats = [];
  for (const { nom, lecture: L } of fichiers) {
    if (L.erreur) throw new Error(`« ${nom} » : ${L.erreur}${L.colonnes ? " Choisissez ce fichier seul pour cela." : ""}`);
    if (L.devine) throw new Error(`« ${nom} » n'a pas de titres de colonnes reconnus : choisissez-le seul, pour vérifier ses colonnes.`);
    for (const o of L.ops) ops.push({ ...o, n: ops.length + 1 });
    for (const c of L.constats || []) constats.push({ ...c, texte: `« ${nom} » : ${c.texte}` });
  }
  const vus = /* @__PURE__ */ new Map(), cle3 = (o) => `${o.date}|${o.montant}`;
  let rang = 0, proches = 0;
  for (const { lecture: L } of fichiers) {
    rang++;
    for (const o of L.ops) {
      const v = o.date && o.montant && vus.get(cle3(o));
      if (v && v.rang !== rang && v.lib !== serre(o.libelle)) proches++;
    }
    for (const o of L.ops) if (!vus.has(cle3(o))) vus.set(cle3(o), { rang, lib: serre(o.libelle) });
  }
  if (proches) constats.push({ niveau: "avertissement", texte: `${proches} opération${s2(proches)} avec la même date et le même montant dans deux fichiers, mais un autre libellé : le même mois a peut-être été choisi deux fois. Ne les gardez qu'une fois.` });
  const comptes = Math.max(new Set(fichiers.flatMap((f) => f.lecture.comptes || [])).size, ...fichiers.map((f) => f.lecture.plusieursComptes || 1));
  return { format: fichiers.every((f) => f.lecture.format === "CSV") ? "CSV" : "fichiers", ops, colonnes: null, constats, ...comptes > 1 ? { plusieursComptes: comptes } : {} };
}

// site/js/releve.js
var LIMITE_CARACTERES2 = 2e6;
var ECART_JOURS = 10;
var c22 = (x) => Math.round(x * 100) / 100;
var cts5 = (x) => Math.round(x * 100);
var eurosTxt2 = (n) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " €";
var ESPACES3 = /[\u00a0\u202f\u2007\u2009]/g;
var NUM_JOUR = /* @__PURE__ */ new Map();
var numJour = (a) => {
  let n = NUM_JOUR.get(a);
  if (n === void 0) {
    if (NUM_JOUR.size > 5e3) NUM_JOUR.clear();
    n = Math.round(Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) / 864e5);
    NUM_JOUR.set(a, n);
  }
  return n;
};
var jours = (a, b) => numJour(a) - numJour(b);
function decoderFichier(octets2) {
  if (octets2[0] === 255 && octets2[1] === 254) return new TextDecoder("utf-16le").decode(octets2.subarray(2));
  if (octets2[0] === 254 && octets2[1] === 255) return new TextDecoder("utf-16be").decode(octets2.subarray(2));
  const u = new TextDecoder("utf-8", { fatal: false }).decode(octets2);
  if (!u.includes("�")) return u.replace(/^\ufeff/, "");
  return new TextDecoder("windows-1252").decode(octets2);
}
var ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
var entites = (s3) => s3.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,6});/gi, (t, e) => {
  if (e[0] !== "#") return ENTITES[e.toLowerCase()] ?? t;
  const c = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return c > 31 && c < 1114112 && !(c >= 127 && c <= 159) ? String.fromCodePoint(c) : " ";
});
function montantOFX(s3) {
  const t = String(s3 || "").replace(/\s/g, "").replace(/^\+/, "").replace(/^[−–]/, "-");
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return null;
  const en = /^-?(\d{1,3}(,\d{3})+|\d+)\.\d+$/.test(t), fr = /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t);
  const n = en ? Number(t.replace(/,/g, "")) : fr ? Number(t.replace(/\./g, "").replace(",", ".")) : NaN;
  return Number.isFinite(n) && n < 1e10 && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? n : null;
}
function lireOFX(texte3) {
  const ops = [];
  const comptes = new Set([...texte3.matchAll(/<ACCTID>\s*([^<\r\n]*)/gi)].map((x) => x[1].trim()));
  const blocs = texte3.split(/<STMTTRN>/i).slice(1);
  blocs.forEach((b, i) => {
    const champ3 = (nom) => {
      const x = new RegExp(`<${nom}>([^<\\r\\n]*)`, "i").exec(b);
      return x ? entites(x[1]).trim() : "";
    };
    const dt = champ3("DTPOSTED");
    let m = /^(\d{4})(\d{2})(\d{2})/.exec(dt);
    if (m && !(m[2] >= 1 && m[2] <= 12 && m[3] >= 1 && m[3] <= finDeMois(Number(m[1]), Number(m[2])))) m = null;
    const montant5 = montantOFX(champ3("TRNAMT"));
    const libelle = reunir([champ3("NAME"), champ3("MEMO")].map((x) => x.replace(/\s+/g, " ").trim()));
    ops.push({ n: i + 1, date: m ? `${m[1]}-${m[2]}-${m[3]}` : null, libelle, montant: typeof montant5 === "number" ? c22(montant5) : null, brut: `${dt} ${champ3("TRNAMT")} ${libelle}` });
  });
  const devise = [...texte3.matchAll(/<CURDEF>\s*([A-Z]{3})/gi)].map((x) => x[1].toUpperCase()).find((d) => d !== "EUR");
  const constats = devise ? [{ niveau: "erreur", texte: `Ce compte est en ${devise}, pas en euros : ses montants ne peuvent pas aller tels quels dans le journal.` }] : [];
  if (ops.length && !/<\/(BANKTRANLIST|CCSTMTRS|STMTRS|OFX)>/i.test(texte3) && !/<\/STMTTRN>/i.test(blocs.at(-1))) {
    ops.at(-1).montant = null;
    constats.push({ niveau: "avertissement", texte: "Le fichier s'arrête au milieu d'une opération : téléchargement interrompu ? La dernière n'est pas lue. Téléchargez le relevé de nouveau." });
  }
  return { format: "OFX", ops, colonnes: null, comptes: [...comptes].filter(Boolean), ...constats.length ? { constats } : {}, ...comptes.size > 1 ? { plusieursComptes: comptes.size } : {} };
}
function lireReleve(texte3, { roles = null } = {}) {
  const t = String(texte3 ?? "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  if (!t.trim()) return { erreur: "Rien n’a été collé ni choisi.", ops: [] };
  if (t.length > LIMITE_CARACTERES2) return { erreur: "Le relevé est trop long (plus de 2 Mo) : exportez une seule année.", ops: [] };
  if (/<STMTTRN>/i.test(t)) return lireOFX(t);
  if (/^\s*!(Type|Account|Option)\b/i.test(t)) return lireQIF(t);
  const tableau = lireTableauBanque(t, Array.isArray(roles) ? roles : null);
  if (tableau) return tableau;
  const lignes4 = t.split("\n").map((b, i) => ({ n: i + 1, brut: b })).filter((l) => l.brut.trim());
  if (lignes4.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  return lireEspaces(lignes4);
}
function lireEspaces(lignes4) {
  const ops = [];
  for (const l of lignes4) {
    const t = l.brut.replace(ESPACES3, " ");
    const d = trouverDate(t);
    if (!d || !d.date.j || d.date.m > 12 || d.date.j > finDeMois(d.date.a, d.date.m)) continue;
    const reste = d.reste.replace(/€|eur\b/gi, " ");
    const montants = [...reste.matchAll(/(?<![\d.,])([+\-−]\s?)?\d{1,3}(?:[ .]\d{3}){0,3},\d{2}(?![\d])/g)];
    if (montants.length !== 1) {
      ops.push({ n: l.n, date: iso(d.date), libelle: reste.trim().slice(0, 200), montant: null, brut: l.brut.slice(0, 300), ambigu: montants.length > 1 });
      continue;
    }
    const m = montants[0];
    const n = lireNombre(m[0].replace("−", "-").replace(/\s/g, "").replace(/^\+/, ""));
    const libelle = (reste.slice(0, m.index) + " " + reste.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim().slice(0, 200);
    ops.push({ n: l.n, date: iso(d.date), libelle, montant: typeof n === "number" ? c22(n) : null, brut: l.brut.slice(0, 300), sansSigne: !m[1], ...!m[1] && /\d[ ]\d/.test(m[0]) ? { milliers: true } : {}, ...RE_RESUME.test(norm3(libelle)) ? { resume: true } : {} });
  }
  if (!ops.length) return { erreur: AUCUNE, ops: [] };
  return { format: "texte", ops, colonnes: null };
}
var REGLES = [
  { sens: -1, re: /\b(EDF|ENGIE|TOTALENERGIES|TOTAL ENERGIES|EKWATEUR|ENI GAS|VEOLIA|SAUR|SUEZ|EAU DE|EAUX DE|ENERCOOP|MINT ENERGIE|OHM ENERGIE)\b/, cat: "energie" },
  { sens: -1, re: /(?<!\b(?:M|MR|MME|MLLE|MONSIEUR|MADAME) )\b(ORANGE|SFR|FREE|FREE MOBILE|BOUYGUES|SOSH|RED BY SFR|B&YOU|BBOX|LIVEBOX)\b/, cat: "internet" },
  { sens: -1, re: /\b(SYNDIC|COPRO|COPROPRIETE|FONCIA|NEXITY|CITYA|SERGIC|ORALIA|LAMY|SQUARE HABITAT)\b/, cat: "copro" },
  { sens: -1, re: /\b(PNO|PROPRIETAIRE NON OCCUPANT)\b/, cat: "pno" },
  { sens: -1, re: /\bTAXE FONCIERE|\bTAXES FONCIERES|\bIMPOT FONCIER/, cat: "taxe_fonciere" },
  { sens: -1, re: /\bCFE\b|COTISATION FONCIERE/, cat: "cfe" },
  { sens: -1, re: /\bNOTAIRE|\bNOTARIAL/, cat: "", note: "Frais de notaire : liés à l'achat du bien, ils s'ajoutent en général à sa valeur (étape 3) ; à classer avec votre comptable si besoin." },
  { sens: -1, re: /\b(AGENCE|GESTION LOCATIVE|HONORAIRES|ADMINISTRATEUR DE BIENS)\b/, cat: "honoraires" },
  { sens: -1, re: /\b(FRAIS|COTISATION CARTE|COTISATION COMPTE|COTIS\.? CARTE|COMMISSION|AGIOS|TENUE DE COMPTE|OFFRE GROUPEE|PACKAGE)\b/, cat: "banque" },
  { sens: 0, re: /\b(DEPOT DE GARANTIE|CAUTION)\b/, cat: "depot_garantie" },
  { sens: 1, re: /\bLOYER/, cat: "loyers" },
  { sens: 1, re: /\b(CAF|APL|ALLOCATION LOGEMENT)\b/, cat: "loyers", note: "Aide au logement versée au propriétaire (tiers payant) : elle compte comme loyer." }
];
var RE_EMPRUNT = /\b(PRET|EMPRUNT|ECH\.? PRET|ECHEANCE (DE |DU )?(PRET|EMPRUNT|CREDIT)|REMB(OURSEMENT)? PRET|CREDIT IMMO(BILIER)?)\b/;
var RE_ASSURANCE_PRET = /\bASS(UR(ANCES?)?)?\.? (DE |DU )?(PRETS?|EMPRUNTS?|EMPRUNTEURS?|CREDITS?)\b/;
var RE_ACHAT = /\b(IKEA|CONFORAMA|BUT|DARTY|BOULANGER|LEROY MERLIN|CASTORAMA|BRICOMAN|BRICORAMA|BRICO DEPOT|MR BRICOLAGE|MAISONS DU MONDE|FNAC|AMAZON|CDISCOUNT)\b/;
function analyserReleve(lecture, dossier) {
  const annee = dossier.annee;
  const constats = [...lecture.constats || []];
  const dire3 = (niveau, texte3) => constats.push({ niveau, texte: texte3 });
  const ops = (lecture.ops || []).slice(0, LIMITE_OPERATIONS);
  if ((lecture.ops || []).length > LIMITE_OPERATIONS) dire3("erreur", `Plus de ${LIMITE_OPERATIONS} opérations : exportez une seule année.`);
  const lignes4 = ops.map((o) => ({ ...o, statut: "", categorie: "", propose: false, note: "" }));
  const journal = (dossier.journal || []).filter((l) => typeof l.date === "string" && l.date.startsWith(String(annee)) && Number.isFinite(Number(l.montant)) && CAT[l.categorie]);
  const signe = (l) => {
    const t = CAT[l.categorie].type;
    return t === "produit" || t === "hors_resultat" ? 1 : -1;
  };
  const prises = /* @__PURE__ */ new Set();
  const echeances = (dossier.emprunt?.mois || []).map((m, i) => ({ i, total: cts5((Number(m.capital) || 0) + (Number(m.interets) || 0) + (Number(m.assurance) || 0)) })).filter((x) => x.total);
  const MOIS8 = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const G = dossier.gestion || {};
  const vus = /* @__PURE__ */ new Map();
  const sansMontant = (dossier.journal || []).filter((l) => typeof l.date === "string" && l.date.startsWith(String(annee)) && CAT[l.categorie] && (l.montant === null || l.montant === "" || l.montant === void 0));
  const assurancePart = ["part", "deux"].includes(dossier.emprunt?.ouAssurance);
  const proposition2 = (o) => {
    const L = norm3(o.base ?? o.libelle);
    const dg = REGLES.find((x) => x.cat === "depot_garantie" && (x.sens === 0 || Math.sign(o.montant) === x.sens) && x.re.test(L));
    if (dg) return { categorie: dg.cat, note: "" };
    const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
    if (o.montant > 0 && hc && chg && cts5(o.montant) === cts5(hc + chg)) return { categorie: "loyers+charges", note: `Loyer ${eurosTxt2(hc)} + charges ${eurosTxt2(chg)} (votre bail) : deux lignes.` };
    if (o.montant > 0 && hc && cts5(o.montant) === cts5(hc)) return { categorie: "loyers", note: "Montant du loyer de votre bail." };
    const h = habitude(dossier, o.base ?? o.libelle, o.montant);
    if (h === "repartir") {
      const parts = repartitionRetenue(dossier, o.base ?? o.libelle, o.montant);
      if (parts) return { categorie: "repartir", note: tombeJuste(parts, o.montant) ? "Réparti comme la dernière fois." : "Réparti la dernière fois, mais le montant a changé : à répartir de nouveau.", habitude: true, parts };
    } else if (h && h !== "loyers+charges") return { categorie: h, note: "", habitude: true };
    if (assurancePart && o.montant < 0 && RE_ASSURANCE_PRET.test(L)) return { categorie: "assurance_pret", note: "Assurance du prêt, payée à part (votre réponse à l'étape 4)." };
    const regle = REGLES.find((x) => (x.sens === 0 || Math.sign(o.montant) === x.sens) && x.re.test(L));
    if (regle) return { categorie: regle.cat, note: regle.note || "" };
    return null;
  };
  const aRapprocher = [];
  for (const o of lignes4) {
    if (!o.date || o.montant === null) {
      o.statut = "illisible";
      continue;
    }
    if (!o.date.startsWith(String(annee))) {
      o.statut = "hors";
      continue;
    }
    if (o.montant === 0) {
      o.statut = "hors";
      o.note = "Montant nul.";
      continue;
    }
    const cle3 = `${o.date}|${norm3(o.libelle)}|${o.montant}|${o.rang || 0}`;
    if (vus.has(cle3)) {
      o.statut = "doublon";
      o.note = `Identique à la ligne ${vus.get(cle3)} du relevé.`;
      continue;
    }
    vus.set(cle3, o.n);
    if (o.resume) {
      o.statut = "resume";
      o.note = "Ligne de solde ou de total ? Non importée, sauf si vous lui choisissez une catégorie.";
      continue;
    }
    o.prop = proposition2(o);
    aRapprocher.push(o);
  }
  const journalBanque = journal.filter((l) => l.categorie !== "alur_utilise");
  const cleM = (l) => cts5(l.montant) * signe(l);
  const parMontant = /* @__PURE__ */ new Map();
  for (const l of journalBanque) {
    const k2 = cleM(l);
    if (!parMontant.has(k2)) parMontant.set(k2, []);
    parMontant.get(k2).push(l);
  }
  const paires = [];
  for (const o of aRapprocher) for (const l of parMontant.get(cts5(o.montant)) || []) {
    const dj = Math.abs(jours(l.date, o.date));
    if (dj <= ECART_JOURS) paires.push({ o, l, dj, memeCat: baseDe(dossier, o.prop?.categorie) === l.categorie || o.prop?.categorie === "loyers+charges" && l.categorie === "loyers" ? 0 : 1, sensNormal: Number(l.montant) > 0 ? 0 : 1 });
  }
  paires.sort((a, b) => a.dj - b.dj || a.memeCat - b.memeCat || a.sensNormal - b.sensNormal || a.o.n - b.o.n);
  for (const { o, l } of paires) {
    if (o.statut || prises.has(l.id)) continue;
    o.statut = "deja";
    o.rapprochee = [l.id];
    prises.add(l.id);
    o.note = `Déjà dans le journal : « ${l.libelle} » du ${l.date.split("-").reverse().join("/")}.`;
    if (o.prop?.categorie && o.prop.categorie !== "ignorer" && baseDe(dossier, o.prop.categorie) !== l.categorie && !(o.prop.categorie === "loyers+charges" && l.categorie === "loyers")) {
      o.note += ` Attention : classée « ${CAT[l.categorie].label} », alors que le libellé de la banque fait penser à « ${nomChoix(dossier, o.prop.categorie) || "loyer + charges"} ». Vérifiez que c'est la même opération.`;
      o.douteux = true;
    }
  }
  for (const o of lignes4) {
    if (o.statut !== "doublon" && o.statut !== "resume") continue;
    const l = journalBanque.find((x) => !prises.has(x.id) && x.date === o.date && cts5(x.montant) * signe(x) === cts5(o.montant) && norm3(libelleBanque(x) || x.libelle) === norm3(o.libelle));
    if (l) {
      prises.add(l.id);
      o.statut = "deja";
      o.rapprochee = [l.id];
      o.note = `Déjà dans le journal : « ${l.libelle} » du ${l.date.split("-").reverse().join("/")}.`;
    }
  }
  const echPrises = /* @__PURE__ */ new Set();
  const loyersJournal = journalBanque.filter((l) => l.categorie === "loyers"), chargesJournal = journalBanque.filter((l) => l.categorie === "charges_refact");
  for (const o of aRapprocher) {
    if (o.statut) continue;
    if (o.montant > 0) {
      const proche = (l) => !prises.has(l.id) && Math.abs(jours(l.date, o.date)) <= ECART_JOURS;
      const loy = loyersJournal.filter(proche), ch = loy.length ? chargesJournal.filter(proche) : [];
      const chPar = new Map(ch.slice().reverse().map((b) => [`${b.date}|${cts5(b.montant)}`, b]));
      const a = loy.find((x) => chPar.has(`${x.date}|${cts5(o.montant) - cts5(x.montant)}`));
      const paire = a && [a, chPar.get(`${a.date}|${cts5(o.montant) - cts5(a.montant)}`)];
      if (paire) {
        o.statut = "deja";
        o.rapprochee = paire.map((x) => x.id);
        o.note = `Déjà dans le journal : loyer et charges du ${paire[0].date.split("-").reverse().join("/")}.`;
        paire.forEach((x) => prises.add(x.id));
        continue;
      }
    }
    const mo = Number(o.date.slice(5, 7)) - 1;
    const autreChose = o.prop?.categorie && o.prop.categorie !== "ignorer" && (o.prop.categorie === "assurance_pret" || !RE_EMPRUNT.test(norm3(o.libelle)));
    const ech = o.montant < 0 && !autreChose && echeances.filter((e) => !echPrises.has(e.i) && e.total === cts5(-o.montant) && Math.abs(e.i - mo) <= 1).sort((a, b) => Math.abs(a.i - mo) - Math.abs(b.i - mo))[0];
    const L = norm3(o.libelle);
    if (ech || o.montant < 0 && o.prop?.categorie !== "assurance_pret" && RE_EMPRUNT.test(L)) {
      if (ech) echPrises.add(ech.i);
      o.statut = "emprunt";
      o.note = ech ? `Égale à l'échéance de ${MOIS8[ech.i]} saisie à l'étape 4. Si ce n'en est pas une, choisissez sa catégorie.` : (echeances.length ? "Libellé d'emprunt, mais montant différent des échéances de l'étape 4 : vérifiez l'étape 4." : "Libellé d'emprunt, mais aucune échéance n'est saisie à l'étape 4 : remplissez-la.") + " Si ce n'est pas une échéance, choisissez sa catégorie.";
      if (!ech) o.alerte = true;
      continue;
    }
    o.statut = "nouvelle";
    const memeMontant = autreChose && o.montant < 0 && echeances.find((e) => e.total === cts5(-o.montant) && Math.abs(e.i - mo) <= 1);
    if (memeMontant) o.note = `Même montant que l'échéance de ${MOIS8[memeMontant.i]} (étape 4) : si c'est elle, choisissez « Ne pas importer ».`;
    if (o.prop) {
      o.categorie = o.prop.categorie;
      o.propose = !!o.prop.categorie;
      if (o.prop.habitude) o.habitude = true;
      if (o.prop.parts) o.parts = o.prop.parts;
      o.note = [o.note, o.prop.note].filter(Boolean).join(" ");
    } else if (o.montant < 0 && RE_ACHAT.test(L)) o.note = -o.montant > 500 ? "Achat de plus de 500 € : sans doute un bien amortissable (à ajouter aussi à l'étape 3)." : "Achat : petit équipement ou entretien ?";
    const vide7 = sansMontant.find((l) => Math.abs(jours(l.date, o.date)) <= ECART_JOURS && (!o.categorie || l.categorie === baseDe(dossier, o.categorie) || o.categorie === "loyers+charges" && l.categorie === "loyers"));
    if (vide7) {
      o.note = `${o.note ? o.note + " " : ""}Le journal a une ligne sans montant proche (« ${vide7.libelle} » du ${vide7.date.split("-").reverse().join("/")}) : complétez-la plutôt que d'importer, ou supprimez-la après.`;
      o.ligneVide = true;
    }
  }
  for (const o of lignes4) delete o.prop;
  const n = (s3) => lignes4.filter((o) => o.statut === s3).length;
  const nAnnee = lignes4.filter((o) => o.date && o.date.startsWith(String(annee))).length;
  if (!ops.length) dire3("erreur", "Aucune opération lue.");
  else if (!nAnnee) dire3("erreur", `Aucune opération en ${annee} dans ce relevé.`);
  else dire3("ok", `${nAnnee} opération${nAnnee > 1 ? "s" : ""} en ${annee}.`);
  if (n("deja")) dire3("ok", `${n("deja")} déjà dans le journal (même montant, à moins de ${ECART_JOURS} jours) : non importée${n("deja") > 1 ? "s" : ""}.`);
  if (n("emprunt")) dire3(lignes4.some((o) => o.alerte) ? "avertissement" : "info", `${n("emprunt")} échéance${n("emprunt") > 1 ? "s" : ""} d'emprunt : elles se saisissent à l'étape 4 (capital, intérêts, assurance), pas dans le journal.${lignes4.some((o) => o.alerte) ? echeances.length ? " Certaines ne correspondent à aucune échéance de l'étape 4 : vérifiez-la." : " Aucune échéance n'est saisie à l'étape 4 : remplissez-la." : ""}`);
  if (n("resume")) dire3("avertissement", `${n("resume")} ligne${n("resume") > 1 ? "s" : ""} datée${n("resume") > 1 ? "s" : ""} qui commence${n("resume") > 1 ? "nt" : ""} par « Solde », « Total » ou « Report » : non importée${n("resume") > 1 ? "s" : ""}, sauf si vous choisissez une catégorie (vérifiez que ce n'est pas une vraie opération).`);
  const douteux = lignes4.filter((o) => o.douteux).length;
  if (douteux) dire3("avertissement", `${douteux} opération${douteux > 1 ? "s" : ""} rapprochée${douteux > 1 ? "s" : ""} d'une ligne du journal d'une autre catégorie : vérifiez que c'est la même opération.`);
  const vides = lignes4.filter((o) => o.ligneVide).length;
  if (vides) dire3("avertissement", `${vides} opération${vides > 1 ? "s" : ""} près d'une ligne du journal sans montant : complétez plutôt ces lignes, sinon elles feront double emploi.`);
  if (lecture.devine) dire3("avertissement", (lecture.devine === "montants" ? "Les titres des deux colonnes de montants n'ont pas été reconnus" : "Le relevé n'a pas de ligne de titres") + " : les colonnes ont été devinées (avec deux colonnes de montants, la première est prise pour le débit). Vérifiez le sens d'une opération connue : un loyer doit être un crédit (+).");
  if (lecture.plusieursComptes) dire3("avertissement", `Le fichier contient ${lecture.plusieursComptes} comptes bancaires : seules les opérations du compte de la location doivent être importées (« Ne pas importer » pour les autres).`);
  const dansAnnee = lignes4.filter((o) => o.date && o.date.startsWith(String(annee)) && o.montant !== null && o.montant !== 0);
  const debit = (o) => /^(PRLV|PRELEVEMENT|CB|CARTE|RETRAIT|ACHAT|FACTURE CARTE|PAIEMENT)\b/.test(norm3(o.libelle));
  if (["CSV", "QIF", "fichiers"].includes(lecture.format) && dansAnnee.every((o) => o.montant > 0) && (dansAnnee.length >= 3 || dansAnnee.some(debit))) dire3("avertissement", "Toutes les opérations sont des crédits : le relevé ne donne sans doute pas le sens des montants. Indiquez la colonne « Sens » (D / C) ou les colonnes débit et crédit au-dessus du tableau.");
  if (n("doublon")) dire3("avertissement", `${n("doublon")} opération${n("doublon") > 1 ? "s" : ""} en double dans le relevé (relevés qui se chevauchent ?) : non importée${n("doublon") > 1 ? "s" : ""}, sauf si vous la choisissez.`);
  if (n("hors")) dire3("info", `${n("hors")} opération${n("hors") > 1 ? "s" : ""} d'une autre année (ou de montant nul) ignorée${n("hors") > 1 ? "s" : ""}.`);
  if (n("illisible")) {
    const dansAnnee2 = lignes4.filter((o) => o.statut === "illisible" && (!o.date || o.date.startsWith(String(annee))));
    dire3(dansAnnee2.length ? "erreur" : "info", `${n("illisible")} ligne${n("illisible") > 1 ? "s" : ""} illisible${n("illisible") > 1 ? "s" : ""} (date ou montant) : ${lignes4.filter((o) => o.statut === "illisible").slice(0, 4).map((o) => `ligne ${o.n}`).join(", ")}.${dansAnnee2.length ? " Corrigez le relevé ou ajoutez ces opérations à la main." : ""}`);
  }
  for (const o of lignes4) if (o.milliers && o.statut !== "hors") o.note = `Montant à vérifier : lu ${eurosTxt2(o.montant)}, mais le premier chiffre appartient peut-être au libellé. ${o.note}`.trim();
  const milliers = lignes4.filter((o) => o.milliers && o.statut !== "hors").length;
  if (milliers) dire3("avertissement", `${milliers} montant${milliers > 1 ? "s" : ""} à vérifier : un chiffre du libellé a pu être pris pour des milliers (« APPT 3 700,00 »).`);
  if (lignes4.some((o) => o.sansSigne)) dire3("avertissement", "Copie de page sans signe + ou − : impossible de savoir si une opération est un débit ou un crédit. Exportez plutôt le relevé en Excel, CSV ou OFX depuis le site de la banque.");
  return { lignes: lignes4, constats, annee };
}
var CATEGORIES_RELEVE = CATEGORIES.filter((c) => c.id !== "alur_utilise");
function lignesAEcrire(analyse, choix2, dossier, logement, { repartitions = {}, revoir = {} } = {}) {
  const erreurs = [], out = [];
  const G = dossier.gestion || {};
  const logements = (dossier.logements || []).map((l) => l.id);
  if (logements.length > 1 && !logements.includes(logement)) erreurs.push("Choisissez le logement concerné.");
  const lg = logements.includes(logement) ? logement : logements[0] || "";
  for (const o of analyse.lignes) {
    if (o.statut !== "nouvelle" && !((o.douteux || ["doublon", "resume", "emprunt"].includes(o.statut)) && choix2[o.n] && choix2[o.n] !== "ignorer")) continue;
    const brut = choix2[o.n] ?? o.categorie, c = baseDe(dossier, brut), { perso } = lireChoix(dossier, brut);
    if (!c) {
      erreurs.push(`Opération du ${o.date.split("-").reverse().join("/")} (${o.libelle || "sans libellé"}, ${eurosTxt2(o.montant)}) : choisissez une catégorie, ou « Ne pas importer ».`);
      continue;
    }
    if (c === "ignorer") continue;
    const base2 = { date: o.date, libelle: libelleJournal(o.libelle), remarque: remarqueImport(o.libelle), logement: lg, ...perso ? { perso } : {}, ...revoir[o.n] ? { aRevoir: true } : {} };
    if (c === "repartir") {
      const parts = repartitions[o.n], v = verifierRepartition(parts, o.montant, dossier), quand = o.date.split("-").reverse().join("/");
      if (!v.ok) {
        erreurs.push(`Opération du ${quand} (${o.libelle || "sans libellé"}) : ${v.erreurs[0]}`);
        continue;
      }
      for (const p3 of parts) {
        const { categorie: pc, perso: pp } = lireChoix(dossier, p3.c), cat2 = CAT[pc], signe = Math.sign(o.montant);
        const m = (cat2.type === "produit" || cat2.type === "hors_resultat" ? signe : -signe) * p3.m;
        if (m < 0 && ["alur", "non_deductible", "achat_amortissable"].includes(pc)) {
          erreurs.push(`Opération du ${quand} : « ${cat2.label} » ne peut pas recevoir une part de ce ${o.montant > 0 ? "crédit" : "débit"}.`);
          continue;
        }
        const { perso: _p, ...sans } = base2;
        out.push({ ...sans, ...pp ? { perso: pp } : {}, categorie: pc, montant: c22(m), ...m < 0 && cat2.type !== "hors_resultat" ? { sensContraire: true } : {} });
      }
      continue;
    }
    if (c === "loyers+charges") {
      const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
      if (cts5(hc + chg) !== cts5(o.montant)) {
        erreurs.push(`Opération du ${o.date.split("-").reverse().join("/")} : loyer + charges ne font plus ${eurosTxt2(o.montant)} (bail modifié ?).`);
        continue;
      }
      out.push({ ...base2, categorie: "loyers", montant: c22(hc) }, { ...base2, categorie: "charges_refact", montant: c22(chg) });
      continue;
    }
    const cat = CAT[c];
    if (!cat || c === "alur_utilise") {
      erreurs.push(`Opération du ${o.date.split("-").reverse().join("/")} : catégorie inconnue.`);
      continue;
    }
    const montant5 = cat.type === "produit" || cat.type === "hors_resultat" ? o.montant : -o.montant;
    if (montant5 < 0 && ["alur", "non_deductible", "achat_amortissable"].includes(c)) {
      erreurs.push(`Opération du ${o.date.split("-").reverse().join("/")} : un ${o.montant > 0 ? "crédit" : "débit"} ne peut pas être classé « ${cat.label} ».`);
      continue;
    }
    out.push({ ...base2, categorie: c, montant: c22(montant5), ...montant5 < 0 && cat.type !== "hors_resultat" ? { sensContraire: true } : {} });
  }
  return { ok: !erreurs.length, erreurs, lignes: out };
}

// site/js/tableur.js
var TABLEUR_LIMITES = { decompresse: 60 * 1024 * 1024, lignes: 2e4, colonnes: 200 };
var CONSEIL = "Dans votre tableur, choisissez « Enregistrer sous », puis CSV. Ou copiez-collez le tableau ci-dessous.";
var ABIME = `Ce fichier Excel est abîmé ou incomplet. Téléchargez-le de nouveau. Sinon : ${CONSEIL.charAt(0).toLowerCase()}${CONSEIL.slice(1)}`;
var PROTEGE = `Ce fichier Excel est protégé par un mot de passe. Ouvrez-le avec Excel, enregistrez-le sans mot de passe, puis choisissez-le de nouveau.`;
var refus2 = (m) => Object.assign(new Error(m), { tableur: true });
var debute = (o, ...codes) => codes.every((c, i) => o[i] === c);
var deux = (n) => String(n).padStart(2, "0");
var DATES_RESERVEES = /* @__PURE__ */ new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58]);
var HEURES_RESERVEES = /* @__PURE__ */ new Set([18, 19, 20, 21, 32, 33, 34, 35, 45, 46, 47]);
var POURCENTS_RESERVES = /* @__PURE__ */ new Set([9, 10]);
var DECIMALES_RESERVEES = /* @__PURE__ */ new Set([2, 4, 7, 8, 39, 40, 43, 44]);
function genreFormat(id, code) {
  if (code === void 0 || code === null || code === "") {
    return DATES_RESERVEES.has(id) ? "date" : HEURES_RESERVEES.has(id) ? "heure" : POURCENTS_RESERVES.has(id) ? "pourcent" : DECIMALES_RESERVEES.has(id) ? "decimales" : "";
  }
  const c = String(code).slice(0, 300).replace(/"[^"]*"/g, "").replace(/\[[^\]]*\]/g, "").replace(/[\\_*]./g, "").split(";")[0].toLowerCase();
  if (/general|standard/.test(c)) return "";
  if (/[yd]/.test(c) && !/[0#]/.test(c.replace(/\.0+/g, ""))) return "date";
  if (/[hs]/.test(c) && !/#/.test(c)) return "heure";
  if (/m/.test(c) && !/[0#]/.test(c)) return "date";
  if (c.includes("%")) return "pourcent";
  return /[.,]0/.test(c) && /\.0/.test(c) ? "decimales" : "";
}
function dateExcel(n, depuis1904 = false) {
  const jour = Math.floor(n + 1e-9);
  if (!(jour >= 1 && jour < 2958466)) return null;
  const d = new Date((depuis1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, jour < 60 ? 31 : 30)) + jour * 864e5);
  return `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`;
}
function ecrireNombre(n, decimales) {
  if (!Number.isFinite(n)) return "";
  const a = Math.abs(n);
  if (a >= 1e15) return String(n);
  const c = a < 1e-6 ? 0 : Math.round(Number(`${Number(a.toPrecision(15))}e2`));
  const t = c % 100 || decimales ? `${Math.floor(c / 100)},${deux(c % 100)}` : String(c / 100);
  return n < 0 && c ? `-${t}` : t;
}
function ecrireValeur(n, genre, depuis1904) {
  if (genre === "date") {
    const d = dateExcel(n, depuis1904);
    if (d) return d;
  }
  if (genre === "heure" && n >= 0) {
    if (n >= 367) {
      const d = dateExcel(n, depuis1904);
      if (d) return d;
    }
    const m = Math.round(n % 1 * 1440) % 1440;
    return `${deux(Math.floor(m / 60))}:${deux(m % 60)}`;
  }
  if (genre === "pourcent") return `${String(Math.round(n * 1e6) / 1e4).replace(".", ",")}%`;
  return ecrireNombre(n, genre === "decimales");
}
var propre3 = (s3) => String(s3 ?? "").replace(/_x000[dDaA9]_/g, " ").replace(/"/g, "'").replace(/[\s\u0000-\u001f]+/g, " ").trim().slice(0, 1e3);
var Feuille = class {
  constructor(nom, masquee = false) {
    this.nom = propre3(nom).slice(0, 60) || "Feuille";
    this.masquee = masquee;
    this.lignes = /* @__PURE__ */ new Map();
  }
  poser(l, c, valeur2) {
    const v = propre3(valeur2);
    if (!v || !(c >= 0) || c >= TABLEUR_LIMITES.colonnes || !(l >= 0)) return;
    if (l >= TABLEUR_LIMITES.lignes) throw refus2(`Plus de ${TABLEUR_LIMITES.lignes} lignes dans ce fichier : exportez une seule année.`);
    let r = this.lignes.get(l);
    if (!r) this.lignes.set(l, r = /* @__PURE__ */ new Map());
    r.set(c, v);
  }
  /** Colonnes entièrement vides retirées ; les autres restent alignées. */
  texte() {
    const colonnes3 = [...new Set([...this.lignes.values()].flatMap((r) => [...r.keys()]))].sort((a, b) => a - b);
    const derniere = Math.max(-1, ...this.lignes.keys());
    return Array.from({ length: derniere + 1 }, (_, l) => {
      const r = this.lignes.get(l);
      return r ? colonnes3.map((c) => r.get(c) || "").join("	") : "";
    }).join("\n");
  }
};
var ENTITES2 = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", eacute: "é", egrave: "è", ecirc: "ê", agrave: "à", acirc: "â", ccedil: "ç", ocirc: "ô", ucirc: "û", ugrave: "ù", icirc: "î", iuml: "ï", euml: "ë", deg: "°", Eacute: "É", Egrave: "È", Agrave: "À" };
var entites2 = (s3) => s3.includes("&") ? s3.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (t, e) => {
  if (e[0] !== "#") return ENTITES2[e] ?? ENTITES2[e.toLowerCase()] ?? t;
  const c = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return c > 31 && c < 1114112 && !(c >= 55296 && c <= 57343) ? String.fromCodePoint(c) : " ";
}) : s3;
function parcourir(x, { ouvre, ferme, texte: texte3 }) {
  let i = 0;
  while (i < x.length) {
    const d = x.indexOf("<", i);
    if (d < 0) {
      texte3(entites2(x.slice(i)));
      return;
    }
    if (d > i) texte3(entites2(x.slice(i, d)));
    if (x.startsWith("<!--", d)) {
      const f3 = x.indexOf("-->", d + 4);
      if (f3 < 0) return;
      i = f3 + 3;
      continue;
    }
    if (x.startsWith("<![CDATA[", d)) {
      const f3 = x.indexOf("]]>", d + 9);
      if (f3 < 0) return;
      texte3(x.slice(d + 9, f3));
      i = f3 + 3;
      continue;
    }
    let f = d + 1, g = "";
    for (; f < x.length; f++) {
      const ch = x[f];
      if (g) {
        if (ch === g) g = "";
      } else if (ch === ">") break;
      else if (ch === '"' || ch === "'") g = ch;
    }
    if (f >= x.length) return;
    const b = x.slice(d + 1, f);
    i = f + 1;
    if (b[0] === "!" || b[0] === "?") continue;
    const nom = /^\/?([\w:.-]{1,80})/.exec(b);
    if (!nom) continue;
    const court = nom[1].slice(nom[1].indexOf(":") + 1).toLowerCase();
    if (b[0] === "/") {
      ferme(court);
      continue;
    }
    const vide7 = b.endsWith("/");
    ouvre(court, b.slice(nom[0].length, vide7 ? -1 : void 0), vide7);
    if (vide7) ferme(court);
  }
}
function attribut(attrs, nom) {
  for (const m of attrs.matchAll(/([\w:.-]{1,60})\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]{1,200}))/g)) {
    if (m[1].slice(m[1].indexOf(":") + 1).toLowerCase() === nom) return entites2(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return null;
}
var vrai = (s3) => /^(1|true|on)$/i.test(s3 || "");
var CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k2 = 0; k2 < 8; k2++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
  return n;
});
var crc32 = (o) => {
  let c = 4294967295;
  for (let i = 0; i < o.length; i++) c = CRC[(c ^ o[i]) & 255] ^ c >>> 8;
  return (c ^ 4294967295) >>> 0;
};
async function ouvrirZip(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  let fin = -1;
  for (let i = o.length - 22; i >= Math.max(0, o.length - 65558); i--) if (v.getUint32(i, true) === 101010256) {
    fin = i;
    break;
  }
  if (fin < 0) throw refus2(ABIME);
  const nb2 = v.getUint16(fin + 10, true), entrees = /* @__PURE__ */ new Map();
  let p3 = v.getUint32(fin + 16, true);
  for (let k2 = 0; k2 < nb2; k2++) {
    if (p3 + 46 > o.length || v.getUint32(p3, true) !== 33639248) throw refus2(ABIME);
    const ln = v.getUint16(p3 + 28, true);
    const nom = new TextDecoder().decode(o.subarray(p3 + 46, p3 + 46 + ln)).replace(/\\/g, "/").replace(/^\//, "").toLowerCase();
    entrees.set(nom, { chiffre: v.getUint16(p3 + 8, true) & 1, methode: v.getUint16(p3 + 10, true), crc: v.getUint32(p3 + 16, true), taille: v.getUint32(p3 + 20, true), place: v.getUint32(p3 + 42, true) });
    p3 += 46 + ln + v.getUint16(p3 + 30, true) + v.getUint16(p3 + 32, true);
  }
  let reste = TABLEUR_LIMITES.decompresse;
  return {
    a: (nom) => entrees.has(nom.toLowerCase()),
    noms: () => [...entrees.keys()],
    async texte(nom) {
      const o2 = await this.octets(nom);
      return o2 === null ? null : o2[0] === 255 && o2[1] === 254 ? new TextDecoder("utf-16le").decode(o2) : new TextDecoder().decode(o2);
    },
    async octets(nom) {
      const e = entrees.get(nom.toLowerCase());
      if (!e) return null;
      if (e.chiffre) throw refus2(PROTEGE);
      if (e.place + 30 > o.length || v.getUint32(e.place, true) !== 67324752) throw refus2(ABIME);
      const d = e.place + 30 + v.getUint16(e.place + 26, true) + v.getUint16(e.place + 28, true), brut = o.subarray(d, d + e.taille);
      if (brut.length < e.taille || e.methode !== 0 && e.methode !== 8) throw refus2(ABIME);
      const morceaux2 = [];
      if (e.methode === 0) {
        morceaux2.push(brut);
        reste -= brut.length;
      } else {
        if (typeof DecompressionStream === "undefined") throw refus2(`Votre navigateur est trop ancien pour lire les fichiers Excel. ${CONSEIL}`);
        const lecteur2 = new Blob([brut]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
        try {
          for (; ; ) {
            const { done, value } = await lecteur2.read();
            if (done) break;
            morceaux2.push(value);
            reste -= value.length;
            if (reste < 0) break;
          }
        } catch {
          throw refus2(ABIME);
        }
        if (reste < 0) lecteur2.cancel().catch(() => {
        });
      }
      if (reste < 0) throw refus2("Ce fichier Excel est trop gros une fois ouvert : exportez une seule année.");
      const tout = new Uint8Array(morceaux2.reduce((s3, m) => s3 + m.length, 0));
      let q = 0;
      for (const m of morceaux2) {
        tout.set(m, q);
        q += m.length;
      }
      if (crc32(tout) !== e.crc) throw refus2(ABIME);
      return tout;
    }
  };
}
async function liens(zip, chemin) {
  const i = chemin.lastIndexOf("/") + 1, dossier = chemin.slice(0, i), L = /* @__PURE__ */ new Map();
  const x = await zip.texte(`${dossier}_rels/${chemin.slice(i)}.rels`);
  if (x) parcourir(x, { ferme() {
  }, texte() {
  }, ouvre(nom, a) {
    if (nom !== "relationship") return;
    const cible = attribut(a, "target") || "", morceaux2 = [];
    for (const m of (cible.startsWith("/") ? cible.slice(1) : dossier + cible).split("/")) {
      if (m === "..") morceaux2.pop();
      else if (m && m !== ".") morceaux2.push(m);
    }
    L.set(attribut(a, "id"), { chemin: morceaux2.join("/"), type: (attribut(a, "type") || "").split("/").pop().toLowerCase() });
  } });
  return L;
}
var colonneDe = (ref) => {
  let n = 0;
  for (const ch of ref.toUpperCase()) {
    const k2 = ch.charCodeAt(0) - 64;
    if (k2 < 1 || k2 > 26) break;
    n = n * 26 + k2;
  }
  return n - 1;
};
async function lireArchive(zip, decoder) {
  const noms2 = zip.noms().filter((n) => /\.(csv|txt|tsv|ofx|qif)$/.test(n) && !/(^|\/)[._]/.test(n)), F2 = [];
  if (noms2.length > 24) throw refus2(`Cette archive contient ${noms2.length} fichiers : ouvrez-la, puis choisissez les relevés qu'il vous faut.`);
  for (const n of noms2) F2.push({ nom: propre3(n.split("/").pop()).slice(0, 60), texte: decoder(await zip.octets(n)) });
  return F2;
}
async function lireXlsx(octets2, decoder) {
  const zip = await ouvrirZip(octets2);
  if (!zip.a("[content_types].xml")) {
    if (zip.noms().some((n) => /\.(csv|txt|tsv|ofx|qif)$/.test(n))) return { archive: await lireArchive(zip, decoder) };
    if (!zip.a("mimetype")) throw refus2("Ce fichier .zip ne contient pas de relevé que l'appli sait lire. Ouvrez-le, puis choisissez les fichiers qu'il contient.");
  }
  const racine2 = [...(await liens(zip, "")).values()].find((l) => l.type === "officedocument");
  const classeur = racine2 ? racine2.chemin : "xl/workbook.xml";
  if (/\.bin$/i.test(classeur) || zip.a("xl/workbook.bin")) throw refus2(`Les fichiers Excel « .xlsb » ne sont pas lus. ${CONSEIL}`);
  if (zip.a("content.xml") && zip.a("mimetype")) throw refus2(`Les fichiers LibreOffice « .ods » ne sont pas lus. ${CONSEIL}`);
  const xc = /word|ppt/i.test(classeur) ? null : await zip.texte(classeur);
  if (!xc) throw refus2("Ce fichier n'est pas un tableau Excel. Choisissez le fichier téléchargé sur le site de votre banque.");
  const L = await liens(zip, classeur), feuilles = [];
  let depuis1904 = false;
  parcourir(xc, { ferme() {
  }, texte() {
  }, ouvre(nom, a) {
    if (nom === "workbookpr") depuis1904 = vrai(attribut(a, "date1904"));
    if (nom === "sheet") feuilles.push({ nom: attribut(a, "name"), id: attribut(a, "id"), masquee: /hidden/i.test(attribut(a, "state") || "") });
  } });
  const parType = (t) => [...L.values()].find((l) => l.type === t)?.chemin;
  const partages = [], xs = parType("sharedstrings") && await zip.texte(parType("sharedstrings"));
  if (xs) {
    let s3 = "", t = false, ph = 0;
    parcourir(xs, {
      ouvre(nom) {
        if (nom === "si") s3 = "";
        else if (nom === "t") t = true;
        else if (nom === "rph") ph++;
      },
      ferme(nom) {
        if (nom === "si") partages.push(s3);
        else if (nom === "t") t = false;
        else if (nom === "rph") ph--;
      },
      texte(x) {
        if (t && !ph) s3 += x;
      }
    });
  }
  const genres = [], xt = parType("styles") && await zip.texte(parType("styles"));
  if (xt) {
    const codes = /* @__PURE__ */ new Map();
    let dedans = false;
    parcourir(xt, {
      texte() {
      },
      ouvre(nom, a) {
        if (nom === "numfmt") codes.set(Number(attribut(a, "numfmtid")), attribut(a, "formatcode"));
        else if (nom === "cellxfs") dedans = true;
        else if (nom === "xf" && dedans) {
          const id = Number(attribut(a, "numfmtid")) || 0;
          genres.push(genreFormat(id, codes.get(id)));
        }
      },
      ferme(nom) {
        if (nom === "cellxfs") dedans = false;
      }
    });
  }
  const lues = [];
  for (const f of feuilles) {
    const lien = L.get(f.id);
    if (!lien || lien.type !== "worksheet") continue;
    const x = await zip.texte(lien.chemin);
    if (x === null) throw refus2(ABIME);
    const F2 = new Feuille(f.nom, f.masquee);
    let l = -1, c = -1, cas = null, ou = "", ph = 0;
    parcourir(x, {
      ouvre(nom, a) {
        if (nom === "row") {
          const r = Number(attribut(a, "r"));
          l = r > 0 ? r - 1 : l + 1;
          c = -1;
        } else if (nom === "c") {
          const r = attribut(a, "r");
          c = r ? colonneDe(r) : c + 1;
          cas = { type: attribut(a, "t") || "n", genre: genres[Number(attribut(a, "s")) || 0] || "", v: "", t: "" };
        } else if (cas && nom === "v") ou = "v";
        else if (cas && nom === "t") ou = "t";
        else if (nom === "rph") ph++;
      },
      ferme(nom) {
        if (nom === "v" || nom === "t") ou = "";
        else if (nom === "rph") ph--;
        else if (nom === "c" && cas) {
          const { type, v, t, genre } = cas;
          if (type === "s") F2.poser(l, c, partages[Number(v)] ?? "");
          else if (type === "inlineStr") F2.poser(l, c, t);
          else if (type === "str" || type === "e") F2.poser(l, c, v);
          else if (type === "d") F2.poser(l, c, v.slice(0, 10));
          else if (type === "n" && v.trim() !== "") {
            const n = Number(v);
            F2.poser(l, c, Number.isFinite(n) ? ecrireValeur(n, genre, depuis1904) : v);
          }
          cas = null;
        }
      },
      texte(s3) {
        if (cas && ou && !ph) cas[ou] += s3;
      }
    });
    lues.push(F2);
  }
  return lues;
}
function ouvrirOle(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  if (o.length < 512) throw refus2(ABIME);
  const T = 1 << v.getUint16(30, true), t = 1 << v.getUint16(32, true);
  if (T < 512 || T > 4096 || t !== 64) throw refus2(ABIME);
  const place = (s3) => (s3 + 1) * T, maxi = Math.ceil(o.length / T) + 1;
  const table = [], fat = [];
  for (let i = 0; i < 109; i++) table.push(v.getUint32(76 + i * 4, true));
  for (let s3 = v.getUint32(68, true), k2 = 0; s3 < 4294967290 && k2 < maxi; k2++) {
    if (place(s3) + T > o.length) throw refus2(ABIME);
    for (let i = 0; i < T / 4 - 1; i++) table.push(v.getUint32(place(s3) + i * 4, true));
    s3 = v.getUint32(place(s3) + T - 4, true);
  }
  for (const s3 of table) {
    if (s3 >= 4294967290) continue;
    if (place(s3) + T > o.length) throw refus2(ABIME);
    for (let i = 0; i < T / 4; i++) fat.push(v.getUint32(place(s3) + i * 4, true));
  }
  const suite2 = (s3, T0, chaine, source, debut) => {
    const m = [];
    for (let k2 = 0; s3 < 4294967290; k2++) {
      if (k2 > chaine.length || s3 >= chaine.length) throw refus2(ABIME);
      m.push(source.subarray(debut(s3), debut(s3) + T0));
      s3 = chaine[s3];
    }
    const r = new Uint8Array(m.reduce((n, x) => n + x.length, 0));
    let q = 0;
    for (const x of m) {
      r.set(x, q);
      q += x.length;
    }
    return r;
  };
  const grand = (s3) => suite2(s3, T, fat, o, place);
  const rep = grand(v.getUint32(48, true)), vr = new DataView(rep.buffer), flux = /* @__PURE__ */ new Map();
  let mini = null, miniFat = null;
  for (let p3 = 0; p3 + 128 <= rep.length; p3 += 128) {
    const type = rep[p3 + 66], ln = Math.min(64, vr.getUint16(p3 + 64, true));
    if (type !== 2 && type !== 5) continue;
    const e = { debut: vr.getUint32(p3 + 116, true), taille: vr.getUint32(p3 + 120, true) };
    if (type === 5) {
      if (e.taille) mini = e;
    } else flux.set(new TextDecoder("utf-16le").decode(rep.subarray(p3, p3 + Math.max(0, ln - 2))).toLowerCase(), e);
  }
  const entier2 = (x, n) => {
    if (x.length < n) throw refus2(ABIME);
    return x.subarray(0, n);
  };
  return {
    a: (nom) => flux.has(nom.toLowerCase()),
    lire(nom) {
      const e = flux.get(nom.toLowerCase());
      if (e.taille >= v.getUint32(56, true)) return entier2(grand(e.debut), e.taille);
      if (!mini) throw refus2(ABIME);
      if (!miniFat) {
        const f = grand(v.getUint32(60, true));
        const vf = new DataView(f.buffer);
        miniFat = Array.from({ length: f.length >> 2 }, (_, i) => vf.getUint32(i * 4, true));
        mini.octets = grand(mini.debut);
      }
      return entier2(suite2(e.debut, t, miniFat, mini.octets, (s3) => s3 * t), e.taille);
    }
  };
}
var Suite = class {
  constructor(blocs) {
    this.b = blocs;
    this.i = 0;
    this.p = 0;
  }
  passer() {
    while (this.i < this.b.length && this.p >= this.b[this.i].length) {
      this.p -= this.b[this.i].length;
      this.i++;
    }
  }
  octet() {
    this.passer();
    if (this.i >= this.b.length) throw refus2(ABIME);
    return this.b[this.i][this.p++];
  }
  u16() {
    return this.octet() | this.octet() << 8;
  }
  u32() {
    return (this.u16() | this.u16() << 16) >>> 0;
  }
  texte(n) {
    const f = this.octet(), riche = f & 8 ? this.u16() : 0, asie = f & 4 ? this.u32() : 0;
    let large = f & 1, s3 = "";
    while (n > 0) {
      if (this.i >= this.b.length) throw refus2(ABIME);
      if (this.p >= this.b[this.i].length) {
        this.i++;
        this.p = 0;
        if (this.i >= this.b.length) throw refus2(ABIME);
        large = this.b[this.i][this.p++] & 1;
        continue;
      }
      const bloc = this.b[this.i], k2 = Math.min(n, large ? bloc.length - this.p >> 1 : bloc.length - this.p);
      if (!k2) throw refus2(ABIME);
      const m = bloc.subarray(this.p, this.p + k2 * (large ? 2 : 1));
      for (let q = 0; q < m.length; q += large ? 2 : 1) s3 += String.fromCharCode(large ? m[q] | m[q + 1] << 8 : m[q]);
      this.p += m.length;
      n -= k2;
    }
    this.p += riche * 4 + asie;
    this.passer();
    return s3;
  }
};
function lireXls(octets2) {
  const ole = ouvrirOle(octets2);
  if (ole.a("EncryptedPackage")) throw refus2(PROTEGE);
  if (!ole.a("Workbook")) throw refus2(ole.a("Book") ? `Ce fichier vient d'une version d'Excel trop ancienne (avant 1997). ${CONSEIL}` : "Ce fichier n'est pas un tableau Excel. Choisissez le fichier téléchargé sur le site de votre banque.");
  const o = ole.lire("Workbook"), v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  const suivant2 = (p3) => {
    const n = p3 + 4 > o.length ? -1 : v.getUint16(p3 + 2, true);
    if (n < 0 || p3 + 4 + n > o.length) throw refus2(ABIME);
    return { type: v.getUint16(p3, true), p: p3 + 4, n, fin: p3 + 4 + n };
  };
  const bloc = (r) => o.subarray(r.p, r.fin);
  const avecSuite = (r) => {
    const b = [bloc(r)];
    for (let s3 = suivant2(r.fin); s3 && s3.type === 60; s3 = suivant2(s3.fin)) b.push(bloc(s3));
    return new Suite(b);
  };
  const codes = /* @__PURE__ */ new Map(), xfs = [], feuilles = [], partages = [];
  let depuis1904 = false;
  for (let r = suivant2(0); r && r.type !== 10; r = suivant2(r.fin)) {
    if (r.type === 47) throw refus2(PROTEGE);
    else if (r.type === 34) depuis1904 = v.getUint16(r.p, true) === 1;
    else if (r.type === 1054) codes.set(v.getUint16(r.p, true), new Suite([o.subarray(r.p + 4, r.fin)]).texte(v.getUint16(r.p + 2, true)));
    else if (r.type === 224) xfs.push(v.getUint16(r.p + 2, true));
    else if (r.type === 133 && o[r.p + 5] === 0) feuilles.push({ place: v.getUint32(r.p, true), masquee: (o[r.p + 4] & 3) !== 0, nom: new Suite([o.subarray(r.p + 7, r.fin)]).texte(o[r.p + 6]) });
    else if (r.type === 252) {
      const s3 = avecSuite(r);
      s3.u32();
      const nb2 = s3.u32();
      for (let i = 0; i < nb2; i++) partages.push(s3.texte(s3.u16()));
    }
  }
  const genres = xfs.map((id) => genreFormat(id, codes.get(id)));
  const rk = (n) => {
    let x;
    if (n & 2) x = n >> 2;
    else {
      const d = new DataView(new ArrayBuffer(8));
      d.setUint32(4, (n & 4294967292) >>> 0, true);
      x = d.getFloat64(0, true);
    }
    return n & 1 ? x / 100 : x;
  };
  return feuilles.map((f) => {
    const F2 = new Feuille(f.nom, f.masquee);
    const nombre = (l, c, xf, n) => F2.poser(l, c, ecrireValeur(n, genres[xf] || "", depuis1904));
    let profondeur = 0, attend = null;
    for (let r = suivant2(f.place); r; r = suivant2(r.fin)) {
      if (r.type === 2057) {
        profondeur++;
        continue;
      }
      if (r.type === 10) {
        if (--profondeur <= 0) break;
        continue;
      }
      if (profondeur !== 1) continue;
      const u = (i) => v.getUint16(r.p + i, true);
      if (r.type === 515) nombre(u(0), u(2), u(4), v.getFloat64(r.p + 6, true));
      else if (r.type === 638) nombre(u(0), u(2), u(4), rk(v.getInt32(r.p + 6, true)));
      else if (r.type === 189) for (let i = 0; 4 + i * 6 + 6 <= r.n - 2; i++) nombre(u(0), u(2) + i, u(4 + i * 6), rk(v.getInt32(r.p + 6 + i * 6, true)));
      else if (r.type === 253) F2.poser(u(0), u(2), partages[v.getUint32(r.p + 6, true)] ?? "");
      else if (r.type === 516 || r.type === 214) F2.poser(u(0), u(2), avecSuite({ ...r, p: r.p + 8 }).texte(u(6)));
      else if (r.type === 6) {
        if (u(12) !== 65535) nombre(u(0), u(2), u(4), v.getFloat64(r.p + 6, true));
        else if (o[r.p + 6] === 0) attend = [u(0), u(2)];
      } else if (r.type === 519 && attend) {
        F2.poser(...attend, avecSuite({ ...r, p: r.p + 2 }).texte(u(0)));
        attend = null;
      }
    }
    return F2;
  });
}
function lireHtml(x) {
  const F2 = [];
  const pile = [];
  let muet = 0;
  const fermerCase = (T) => {
    if (T.cas) {
      T.f.poser(T.l, T.c, T.cas.t);
      T.c += T.cas.large;
      T.cas = null;
    }
  };
  parcourir(x, {
    ouvre(nom, a, vide7) {
      const T = pile.at(-1);
      if ((nom === "script" || nom === "style") && !vide7) muet++;
      else if (nom === "table") {
        const f = new Feuille(`Tableau ${F2.length + 1}`);
        F2.push(f);
        pile.push({ f, l: -1, c: 0, cas: null });
      } else if (!T) return;
      else if (nom === "tr") {
        fermerCase(T);
        T.l++;
        T.c = 0;
      } else if (nom === "td" || nom === "th") {
        fermerCase(T);
        if (T.l < 0) T.l = 0;
        T.cas = { t: "", large: Math.min(TABLEUR_LIMITES.colonnes, Math.max(1, Number(attribut(a, "colspan")) || 1)) };
      } else if (T.cas && /^(br|p|div)$/.test(nom)) T.cas.t += " ";
    },
    ferme(nom) {
      const T = pile.at(-1);
      if (nom === "script" || nom === "style") muet = Math.max(0, muet - 1);
      else if (T && (nom === "td" || nom === "th" || nom === "tr")) fermerCase(T);
      else if (T && nom === "table") {
        fermerCase(T);
        pile.pop();
      }
    },
    texte(t) {
      const T = pile.at(-1);
      if (T?.cas && !muet) T.cas.t += t;
    }
  });
  return F2;
}
function lireXml2003(x) {
  const F2 = [], styles = /* @__PURE__ */ new Map();
  let f = null, l = -1, c = -1, style = "", cas = null, id = "";
  parcourir(x, {
    ouvre(nom, a) {
      if (nom === "style") id = attribut(a, "id");
      else if (nom === "numberformat") {
        const k2 = attribut(a, "format") || "";
        styles.set(id, /percent/i.test(k2) ? "pourcent" : /^(fixed|standard|currency|euro currency)$/i.test(k2) ? "decimales" : genreFormat(0, k2));
      } else if (nom === "worksheet") {
        f = new Feuille(attribut(a, "name"));
        F2.push(f);
        l = -1;
      } else if (nom === "row") {
        const i = Number(attribut(a, "index"));
        l = i > 0 ? i - 1 : l + 1;
        c = -1;
      } else if (nom === "cell") {
        const i = Number(attribut(a, "index"));
        c = i > 0 ? i - 1 : c + 1;
        style = attribut(a, "styleid") || "";
      } else if (nom === "data" && f) cas = { type: (attribut(a, "type") || "").toLowerCase(), t: "" };
    },
    ferme(nom) {
      if (nom !== "data" || !cas) return;
      const n = Number(cas.t);
      f.poser(l, c, cas.type === "datetime" ? cas.t.slice(0, 10) : cas.type === "number" && cas.t.trim() && Number.isFinite(n) ? ecrireValeur(n, styles.get(style) || "", false) : cas.t);
      cas = null;
    },
    texte(t) {
      if (cas) cas.t += t;
    }
  });
  return F2;
}
async function lireTableur(octets2, decoder) {
  let F2;
  try {
    if (debute(octets2, 80, 75, 3, 4)) {
      F2 = await lireXlsx(octets2, decoder);
      if (F2.archive) return F2.archive;
    } else if (debute(octets2, 208, 207, 17, 224)) F2 = lireXls(octets2);
    else if (octets2[0] === 9 && [0, 2, 4].includes(octets2[1]) && [4, 6].includes(octets2[2]) && octets2[3] === 0) throw refus2(`Ce fichier vient d'une version d'Excel trop ancienne (avant 1997). ${CONSEIL}`);
    else {
      const tete3 = decoder(octets2.subarray(0, 4096 - 4096 % 2));
      if (!/^\s*</.test(tete3) || /<ofx\b|ofxheader/i.test(tete3)) return null;
      const x = decoder(octets2);
      if (/schemas-microsoft-com:office:spreadsheet/i.test(tete3) && /<(?:\w+:)?worksheet[\s>]/i.test(x)) F2 = lireXml2003(x);
      else if (/<table[\s>]/i.test(x)) F2 = lireHtml(x);
      else return null;
    }
  } catch (e) {
    if (e.tableur) throw e;
    throw Object.assign(refus2(ABIME), { cause: e });
  }
  const pleines = F2.filter((f) => f.lignes.size), visibles = pleines.filter((f) => !f.masquee);
  const gardees = visibles.length ? visibles : pleines;
  if (!gardees.length) throw refus2("Ce fichier Excel est vide.");
  return gardees.map((f) => ({ nom: f.nom, texte: f.texte() }));
}

// site/js/fichier-banque.js
async function ouvrirFichierBanque(f) {
  if (f.size > PDF_MAX_OCTETS) throw new Error("Ce fichier est trop lourd (plus de 15 Mo).");
  const octets2 = new Uint8Array(await f.arrayBuffer());
  if (/^(image|video|audio)\//.test(f.type)) throw new Error("Une photo ne peut pas être lue. Il faut le fichier de la banque.");
  const pdf = String.fromCharCode(...octets2.subarray(0, 1024)).includes("%PDF-");
  return { octets: octets2, pdf, feuilles: pdf ? null : await lireTableur(octets2, decoderFichier) };
}
function demanderFeuille(zone2, feuilles, lire8) {
  zone2.replaceChildren();
  zone2.hidden = !feuilles.length;
  if (!feuilles.length) return;
  const p3 = document.createElement("p");
  p3.textContent = `Ce fichier a ${feuilles.length} feuilles à lire. Laquelle voulez-vous ? Pour en lire une autre ensuite, choisissez de nouveau ce fichier.`;
  const boutons = feuilles.map((f) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bouton petit";
    b.textContent = f.detail ? `${f.nom} (${f.detail})` : f.nom;
    b.addEventListener("click", () => {
      demanderFeuille(zone2, []);
      lire8(f);
    });
    return b;
  });
  const div = document.createElement("div");
  div.className = "emp-feuilles-choix";
  div.append(...boutons);
  zone2.append(p3, div);
  boutons[0].focus();
}

// site/js/emprunt-fenetre.js
var etat4 = { roles: null, debut: null, analyse: null, texteLu: "" };
var dlg3 = () => $("#dlg-emprunt");
var mode = () => (dlg3().querySelector('input[name="emp-mode"]:checked') || {}).value || "remplacer";
var crdAttendu = () => {
  const d = separerCaution(store.dossier).dossier;
  return (Number(d.reprise.emprunt) || 0) + (Number(d.emprunt.nouveau) || 0);
};
function ouvrirCollageEmprunt() {
  if (etat4.generation !== store.generation) {
    etat4.generation = store.generation;
    etat4.roles = etat4.debut = etat4.analyse = null;
    etat4.texteLu = "";
    $("#emp-texte").value = "";
    $("#emp-contenu").replaceChildren();
  }
  const d = store.dossier;
  dlg3().querySelectorAll("[data-emp-annee]").forEach((x) => {
    x.textContent = String(d.annee);
  });
  dlg3().querySelectorAll("[data-emp-annee-suivante]").forEach((x) => {
    x.textContent = String(d.annee + 1);
  });
  $("#emp-mode").hidden = !dejaSaisi(d);
  $("#emp-erreur").textContent = "";
  $("#emp-fichier").value = "";
  demanderFeuille($("#emp-feuilles"), []);
  attente("");
  montrer2("collage");
  dlg3().showModal();
  $("#emp-fichier").focus();
}
function montrer2(vue4) {
  $("#emp-collage").hidden = vue4 !== "collage";
  $("#emp-recap").hidden = vue4 !== "recap";
}
var lectureEnCours = 0;
function attente(texte3) {
  $("#emp-depot").classList.toggle("occupe", !!texte3);
  $("#emp-depot-texte").textContent = texte3 || "PDF, Excel ou CSV. Vous pouvez aussi le glisser ici.";
}
async function lireFichier(f) {
  const moi = ++lectureEnCours, dossier = store.dossier;
  $("#emp-erreur").textContent = "";
  demanderFeuille($("#emp-feuilles"), []);
  attente(`Lecture de ${f.name.slice(0, 80)}…`);
  try {
    const { octets: octets2, pdf, feuilles } = await ouvrirFichierBanque(f);
    const lectures = pdf ? await lirePdf(octets2) : feuilles ? feuilles.map((f3) => f3.texte) : [decoderFichier(octets2)];
    if (moi !== lectureEnCours || !dlg3().open || store.dossier !== dossier) return;
    const prets = (feuilles || []).filter((f3) => {
      const a = analyser(f3.texte, null, null);
      return a.colonnes.length && a.mois;
    });
    if (prets.length > 1) return demanderFeuille($("#emp-feuilles"), prets, (f3) => {
      $("#emp-texte").value = f3.texte;
      lire5();
    });
    const notes = lectures.map((t) => {
      const a = analyser(t, null, null), nb2 = (n) => a.constats.filter((c) => c.niveau === n).length;
      return (a.ok && a.mois ? 0 : 1e3) + (a.colonnes.length ? 0 : 1e3) + nb2("erreur") * 20 + nb2("avertissement");
    });
    const meilleure = lectures[notes.indexOf(Math.min(...notes))];
    if (!analyser(meilleure, null, null).colonnes.length) throw new Error("Aucun tableau de prêt trouvé dans ce fichier. Il doit montrer, mois par mois, le capital et les intérêts. Vous pouvez aussi copier-coller le tableau ci-dessous.");
    $("#emp-texte").value = meilleure;
    lire5();
  } catch (e) {
    if (moi !== lectureEnCours) return;
    $("#emp-erreur").textContent = e instanceof Error && e.message ? e.message : "Ce fichier est illisible.";
  } finally {
    if (moi === lectureEnCours) {
      attente("");
      $("#emp-fichier").value = "";
    }
  }
}
var analyser = (texte3, roles, debut) => analyserCollage(texte3, { annee: store.dossier.annee, crdAttendu: crdAttendu(), crdRepris: Number(separerCaution(store.dossier).dossier.reprise.emprunt) || 0, liasse: store.dossier.reprise.premierReel !== true, roles, debut, mode: mode() });
function lire5() {
  const texte3 = $("#emp-texte").value;
  if (texte3 !== etat4.texteLu) {
    etat4.roles = null;
    etat4.debut = null;
  }
  etat4.texteLu = texte3;
  etat4.analyse = analyser(texte3, etat4.roles, etat4.debut);
  const a = etat4.analyse;
  if (!a.colonnes.length) {
    $("#emp-erreur").textContent = (a.constats.find((c) => c.niveau === "erreur") || {}).texte || "";
    return;
  }
  $("#emp-erreur").textContent = "";
  dessinerRecap();
  montrer2("recap");
}
var NIVEAUX = [
  ["erreur", "alerte", "À corriger"],
  ["avertissement", "verifier", "À vérifier"],
  ["ok", "ok", "Vérifié"],
  ["info", "info", "Info"]
];
var montant3 = (v) => typeof v === "number" ? esc(euros(v, 2)) : v && v.illisible !== void 0 ? `<span class="emp-illisible">${esc(v.illisible)}</span>` : "—";
function nonLu(lu, avant) {
  if (lu !== null) return esc(euros(lu, 2));
  if (avant === null || avant === void 0 || avant === "") return "non rempli (voir les points ci-dessus)";
  if (mode() === "ajouter") return `inchangé (${esc(euros(Number(avant) || 0, 2))}) : à compléter à la main`;
  return `vidé (l'ancienne valeur ${esc(euros(Number(avant) || 0, 2))} sera effacée : à saisir à la main)`;
}
function dessinerRecap() {
  const a = etat4.analyse, d = store.dossier, an2 = d.annee;
  const nb2 = (n) => a.constats.filter((c) => c.niveau === n).length;
  const constats = NIVEAUX.flatMap(([n, cls, lib2]) => a.constats.filter((c) => c.niveau === n).map((c) => `<li class="emp-c"><span class="niveau ${cls}">${lib2}</span><span>${esc(c.texte)}</span></li>`)).join("");
  const options3 = (r) => ["capital", "interets", "assurance", "echeance", "crd", "autre", "mixte", "horsass", "ignorer"].map((x) => `<option value="${x}" ${x === (r || "ignorer") ? "selected" : ""}>${esc(LIBELLE_ROLE[x])}</option>`).join("");
  const exemples = a.lignes.filter((l) => !l.total && l.date && l.date.a === an2).slice(0, 3);
  const apercu = (exemples.length ? exemples : a.lignes.slice(0, 3)).map((l) => `<tr><th scope="row">${l.date ? esc(`${l.date.j ? String(l.date.j).padStart(2, "0") + "/" : ""}${String(l.date.m).padStart(2, "0")}/${l.date.a}`) : `ligne ${l.n}`}</th>${l.decalee !== void 0 ? `<td colspan="${a.colonnes.length}" class="emp-illisible">Ligne ${l.n} : montants impossibles à aligner sur les colonnes</td>` : l.montants.map((v) => `<td class="num">${montant3(v)}</td>`).join("")}</tr>`).join("");
  const titres = a.colonnes.map((c, k2) => {
    const lib2 = titreLisible(c.libelle);
    return `<th scope="col"><label class="sr-only" for="emp-role-${k2}">Colonne ${k2 + 1}${lib2 ? ` (${esc(lib2)})` : ""}</label>${lib2 ? `<span class="emp-titre-col">${esc(lib2)}</span>` : ""}<select id="emp-role-${k2}" data-emp-role="${k2}">${options3(a.roles[k2])}</select></th>`;
  }).join("");
  const debut = a.besoinDebut ? `<div class="emp-debut"><label for="emp-debut-m">Mois de la première ligne collée</label>
    <select id="emp-debut-m"><option value="">—</option>${MOIS_NOMS.map((m, i) => `<option value="${i + 1}" ${etat4.debut && etat4.debut.m === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select>
    <select id="emp-debut-a" aria-label="Année de la première ligne">${Array.from({ length: 41 }, (_, i) => an2 - 30 + i).map((y) => `<option value="${y}" ${(etat4.debut ? etat4.debut.a : an2) === y ? "selected" : ""}>${y}</option>`).join("")}</select></div>` : "";
  let ecrit = "";
  if (a.ok && a.mois) {
    const props = propositions(a, d, mode());
    const tot = (k2) => a.mois.reduce((s3, m) => s3 + m[k2], 0);
    const remplaces = mode() === "remplacer" ? props.filter((p3) => p3.chemin.startsWith("emprunt.mois") && Number(p3.avant)).length : 0;
    ecrit = `<h3>Ce qui sera écrit à l'étape 4${mode() === "ajouter" ? " (ajouté aux montants déjà saisis)" : ""}</h3>
    <div class="defile"><table class="grille emp-mois"><thead><tr><th scope="col">Mois ${an2}</th><th scope="col" class="num">Capital remboursé</th><th scope="col" class="num">Intérêts</th><th scope="col" class="num">Assurance</th></tr></thead>
    <tbody>${a.mois.map((m, i) => `<tr${m.nb ? "" : ' class="emp-vide"'}><th scope="row">${MOIS_NOMS[i]}${m.nb > 1 ? ` <small>(${m.nb} échéances)</small>` : ""}</th><td class="num">${esc(euros(m.capital, 2))}</td><td class="num">${esc(euros(m.interets, 2))}</td><td class="num">${esc(euros(m.assurance, 2))}</td></tr>`).join("")}</tbody>
    <tfoot><tr><td>Total</td><td class="num">${esc(euros(tot("capital"), 2))}</td><td class="num">${esc(euros(tot("interets"), 2))}</td><td class="num">${esc(euros(tot("assurance"), 2))}</td></tr></tfoot></table></div>
    <ul class="emp-autres">
      <li>Capital restant dû au 31/12/${an2} selon la banque : <strong>${nonLu(a.crdFin, d.emprunt.crdBanque)}</strong></li>
      <li>Capital à rembourser en ${an2 + 1} (case 195) : <strong>${nonLu(a.rembN1, d.foyer.rembN1)}</strong></li>
    </ul>
    ${remplaces ? `<p class="encart jaune">${remplaces} montant${remplaces > 1 ? "s" : ""} déjà saisi${remplaces > 1 ? "s" : ""} à l'étape 4 ser${remplaces > 1 ? "ont" : "a"} remplacé${remplaces > 1 ? "s" : ""}. Vous pourrez annuler juste après.</p>` : ""}
    ${props.length ? "" : `<p class="encart">L'étape 4 contient déjà exactement ces montants : rien ne changera.</p>`}`;
  }
  const lu = a.ok && nb2("avertissement") ? `<label class="emp-lu"><input type="checkbox" id="emp-lu"> J'ai lu les points « À vérifier » et contrôlé sur le tableau de la banque.</label>` : "";
  const pourquoi = !a.ok ? `<p class="nl-erreur">Corrigez les points « À corriger » (texte ou colonnes) : rien ne sera écrit tant qu'il en reste.</p>` : "";
  $("#emp-contenu").innerHTML = `
    <p class="emp-resume">${a.ok ? nb2("avertissement") ? `Tableau lu, avec ${nb2("avertissement")} point${nb2("avertissement") > 1 ? "s" : ""} à vérifier.` : "Tableau lu, tous les contrôles sont bons." : `Tableau lu, mais ${nb2("erreur")} point${nb2("erreur") > 1 ? "s" : ""} à corriger avant de pouvoir valider.`}</p>
    <ul class="emp-constats">${constats}</ul>
    <h3>Colonnes reconnues</h3>
    <p class="aide">Vérifiez sur ces lignes que chaque colonne porte le bon nom ; corrigez-le dans la liste si besoin, la lecture se refait aussitôt.</p>
    ${debut}
    <div class="defile"><table class="grille emp-colonnes"><thead><tr><th scope="col">Date</th>${titres}</tr></thead><tbody>${apercu}</tbody></table></div>
    ${ecrit}${lu}${pourquoi}`;
  majValider();
}
function majValider() {
  const a = etat4.analyse;
  const lu = $("#emp-lu");
  $("#emp-valider").disabled = !(a && a.ok && a.mois && (!lu || lu.checked));
}
function valider3() {
  const a = etat4.analyse;
  if (!a || !a.ok) return;
  if ($("#emp-lu") && !$("#emp-lu").checked) return;
  const m = mode();
  const props = propositions(a, store.dossier, m);
  if (!props.length) {
    dlg3().close();
    toast("L'étape 4 contenait déjà ces montants : rien n'a changé.");
    return;
  }
  if (!modifierMontants(props.map((p3) => ({ chemin: p3.chemin, apres: p3.apres })))) {
    const p3 = document.createElement("p");
    p3.className = "nl-erreur";
    p3.setAttribute("role", "alert");
    p3.textContent = "L'écriture a été refusée : rien n'a été changé. Saisissez les montants à la main et signalez-nous le problème.";
    $("#emp-contenu").append(p3);
    return;
  }
  dlg3().close();
  $("#emp-texte").value = "";
  etat4.texteLu = "";
  const dossier = store.dossier;
  const retour2 = props.map((p3) => ({ chemin: p3.chemin, apres: p3.avant }));
  toast(`Étape 4 remplie depuis le tableau de la banque (${a.mois.filter((x) => x.nb).length} mois${m === "ajouter" ? ", ajoutés" : ""}).`, {
    duree: 12e3,
    action: { libelle: "Annuler", fn: () => {
      if (store.dossier !== dossier) return toast("Un autre dossier est ouvert : rien n'a été changé.");
      if (modifierMontants(retour2)) toast("Étape 4 remise comme avant.");
      else toast("Impossible d'annuler : vérifiez l'étape 4.");
    } }
  });
}
dlg3().addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "emp-lire") lire5();
  if (b.id === "emp-retour") {
    montrer2("collage");
    $("#emp-coller").open = true;
    $("#emp-texte").focus();
  }
  if (b.id === "emp-valider") valider3();
});
dlg3().addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "emp-fichier") {
    if (t.files[0]) lireFichier(t.files[0]);
    return;
  }
  if (t.id === "emp-lu") return majValider();
  if (t.name === "emp-mode") {
    if (!$("#emp-recap").hidden) lire5();
    return;
  }
  if (t.dataset.empRole !== void 0) {
    etat4.roles = [...dlg3().querySelectorAll("[data-emp-role]")].map((s3) => s3.value === "ignorer" ? null : s3.value);
    return lire5();
  }
  if (t.id === "emp-debut-m" || t.id === "emp-debut-a") {
    const m = Number($("#emp-debut-m").value), a = Number($("#emp-debut-a").value);
    etat4.debut = m ? { m, a } : null;
    return lire5();
  }
});
$("#emp-texte").addEventListener("paste", () => setTimeout(lire5, 0));
for (const ev of ["dragenter", "dragover", "dragleave", "drop"]) dlg3().addEventListener(ev, (e) => {
  if (![...e.dataTransfer?.types || []].includes("Files")) return;
  e.preventDefault();
  $("#emp-depot").classList.toggle("survol", ev === "dragenter" || ev === "dragover");
  if (ev === "drop" && e.dataTransfer.files[0] && !$("#emp-collage").hidden) lireFichier(e.dataTransfer.files[0]);
});
dlg3().addEventListener("close", () => {
  lectureEnCours++;
  attente("");
});

// site/js/fec.js
var cle2 = (d) => d.a * 1e4 + d.m * 100 + d.j;
var COLONNES = [
  "JournalCode",
  "JournalLib",
  "EcritureNum",
  "EcritureDate",
  "CompteNum",
  "CompteLib",
  "CompAuxNum",
  "CompAuxLib",
  "PieceRef",
  "PieceDate",
  "EcritureLib",
  "Debit",
  "Credit",
  "EcritureLet",
  "DateLet",
  "ValidDate",
  "Montantdevise",
  "Idevise"
];
var JOURNAUX = { AN: "A-nouveaux", BQ: "Banque", OD: "Operations diverses" };
var COMPTES = {
  capital: ["101000", "Capital individuel"],
  exploitant: ["108000", "Compte de l'exploitant"],
  emprunt: ["164000", "Emprunts aupres des etablissements de credit"],
  depot: ["165000", "Depots de garantie recus"],
  terrains: ["211000", "Terrains"],
  constructions: ["213000", "Constructions et agencements"],
  autres: ["218400", "Mobilier et equipements"],
  amo_constructions: ["281300", "Amortissements des constructions"],
  amo_autres: ["281840", "Amortissements du mobilier"],
  fournisseurs: ["401000", "Fournisseurs"],
  clients: ["411000", "Locataires"],
  creances: ["467100", "Autres creances"],
  autresDettes: ["467200", "Autres dettes"],
  cca: ["486000", "Charges constatees d'avance"],
  pca: ["487000", "Produits constates d'avance (loyers percus d'avance)"],
  dispo: ["512000", "Banque (compte de la location)"],
  regulCharges: ["628100", "Regularisation des charges au 31/12"],
  assuranceEmprunt: ["616100", "Assurance emprunteur"],
  interets: ["661100", "Interets des emprunts"],
  dotations: ["681120", "Dotations aux amortissements"]
};
var COMPTE_CATEGORIE = {
  loyers: ["706000", "Loyers"],
  charges_refact: ["708800", "Charges refacturees aux locataires"],
  indemn_impayes: ["706100", "Indemnites d'assurance loyers impayes"],
  autres_produits: ["758000", "Produits divers"],
  energie: ["606100", "Energie et eau"],
  internet: ["626000", "Internet et abonnements"],
  copro: ["614000", "Charges de copropriete"],
  travaux_copro: ["615200", "Travaux votes en copropriete"],
  alur: ["614100", "Fonds travaux ALUR (reintegre)"],
  pno: ["616000", "Assurance proprietaire non occupant"],
  entretien: ["615000", "Entretien et reparations"],
  petit_equipement: ["606300", "Petit equipement"],
  honoraires: ["622600", "Honoraires d'agence et de gestion"],
  compta: ["622610", "Frais de comptabilite"],
  frais_pret: ["627200", "Frais sur emprunts"],
  assurance_pret: ["616100", "Assurance emprunteur"],
  banque: ["627000", "Services bancaires"],
  non_deductible: ["628800", "Penalites et amendes (non deductibles)"],
  autres_charges: ["628000", "Autres charges externes"],
  taxe_fonciere: ["635120", "Taxe fonciere"],
  cfe: ["635110", "Cotisation fonciere des entreprises"],
  autres_impots: ["635800", "Autres impots et taxes"],
  // Sans écriture ici : l'achat d'un bien est passé depuis l'étape 3 (valeur et date de mise en service) ; le dépôt de
  // garantie et le fonds ALUR utilisé sont repris par le bilan et le résultat fiscal, pas par une ligne du journal.
  achat_amortissable: null,
  depot_garantie: null,
  alur_utilise: null
};
var MOIS6 = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
var cts6 = (x) => Math.round((Number(x) || 0) * 100);
var deux2 = (n) => String(n).padStart(2, "0");
var dateFEC = (a, m, j) => `${a}${deux2(m)}${deux2(j)}`;
var finDeMois2 = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
var montantFEC = (c) => c === 0 ? "0,00" : `${Math.floor(c / 100)},${deux2(c % 100)}`;
var propre4 = (s3, max = 200) => String(s3 ?? "").replace(/[\t|\r\n\u0000-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, " ").replace(/\s+/g, " ").replace(/^[\s"'=+\-@\uff1d\uff0b\uff0d\uff20]+/, "").trim().slice(0, max);
var vide6 = (x) => x === null || x === void 0 || x === "";
function genererFEC(original, { dateValidation = null } = {}) {
  const dossier = separerCaution(original).dossier;
  const erreurs = [], avertissements = [];
  const res = { ok: false, erreurs, avertissements, ecritures: [], nomFichier: "", texte: "", soldes: {} };
  const annee = dossier.annee;
  const r = calculer(original);
  const v = r.valeurs;
  const alertes2 = r.controles.filter((c) => c.niveau === "alerte");
  if (alertes2.length) erreurs.push(`${alertes2.length} point${alertes2.length > 1 ? "s" : ""} en alerte à l'étape 6 (${alertes2.slice(0, 3).map((c) => c.titre).join(" ; ")}) : corrigez-les d'abord, le FEC doit correspondre à une liasse juste.`);
  const lignesAnnee = r.lignes.filter((l) => l.dansExercice);
  const sansMontant = lignesAnnee.filter((l) => l.categorie && !l.montantLisible);
  if (sansMontant.length) erreurs.push(`${sansMontant.length} ligne${sansMontant.length > 1 ? "s" : ""} de ${annee} sans montant (étape 5) : complétez-les.`);
  const sansCategorie = lignesAnnee.filter((l) => !CAT[l.categorie] && l.montantLisible && Number(l.montant));
  if (sansCategorie.length) erreurs.push(`${sansCategorie.length} ligne${sansCategorie.length > 1 ? "s" : ""} de ${annee} sans catégorie (étape 5) : choisissez-en une.`);
  if (vide6(dossier.cloture?.dispo) && (v.ouv.dispo !== 0 || v.p232 > 0)) erreurs.push("Solde bancaire au 31 décembre non saisi (étape 2, « Autres postes du bilan ») : le FEC clôture le compte banque sur ce solde. Saisissez 0 si la location n'a pas de compte dédié.");
  const siret = String(dossier.bien?.siret || "").replace(/\s/g, "");
  if (!/^\d{14}$/.test(siret)) erreurs.push("Numéro SIRET manquant ou incomplet (étape 1) : il donne le nom du fichier (SIREN + FEC + date de clôture).");
  if (erreurs.length) return res;
  const aVerifier2 = r.controles.filter((c) => c.niveau === "verifier");
  if (aVerifier2.length) avertissements.push(`${aVerifier2.length} point${aVerifier2.length > 1 ? "s" : ""} encore à vérifier à l'étape 6 (${aVerifier2.slice(0, 3).map((c) => c.titre).join(" ; ")}${aVerifier2.length > 3 ? "…" : ""}) : le FEC reprend le dossier tel qu'il est, relisez-les avant de le transmettre.`);
  const ecritures = [];
  const ecrire = (journal, date2, piece, lib2, lignes4) => {
    const lg = lignes4.filter((x) => x.debit || x.credit);
    if (!lg.length) return;
    const d = lg.reduce((s3, x) => s3 + x.debit, 0), c = lg.reduce((s3, x) => s3 + x.credit, 0);
    if (d !== c) throw new Error(`Écriture déséquilibrée (${lib2}) : ${d} ≠ ${c}`);
    ecritures.push({ journal, date: date2, piece: propre4(piece, 40), lib: propre4(lib2), lignes: lg });
  };
  const D = ([compte, lib2], c) => c >= 0 ? { compte, lib: lib2, debit: c, credit: 0 } : { compte, lib: lib2, debit: 0, credit: -c };
  const C = ([compte, lib2], c) => c >= 0 ? { compte, lib: lib2, debit: 0, credit: c } : { compte, lib: lib2, debit: -c, credit: 0 };
  const ouverture = dateFEC(annee, 1, 1), cloture = dateFEC(annee, 12, 31);
  const debutEx = cle2({ a: annee, m: 1, j: 1 });
  const ancien = (i) => i.statut === "ancien" || i.statut === "sorti" && cle2(lireDate(i.miseEnService)) < debutEx;
  const neuf = (i) => i.statut === "acquis" || i.statut === "sorti" && !ancien(i);
  const parPoste = (k2, pred, f) => r.immos.filter((i) => i.poste === k2 && pred(i)).reduce((t, i) => t + cts6(f(i)), 0);
  const ouvCts = (k2) => cts6((dossier.reprise.bilan || {})[k2]);
  const cloCts = (k2) => vide6(dossier.cloture?.[k2]) ? ouvCts(k2) : cts6(dossier.cloture[k2]);
  const an2 = [
    ...["terrains", "constructions", "autres"].map((k2) => D(COMPTES[k2], parPoste(k2, ancien, (i) => i.valeur))),
    C(COMPTES.amo_constructions, parPoste("constructions", (i) => i.statut !== "futur", (i) => i.cumulDebut)),
    C(COMPTES.amo_autres, parPoste("autres", (i) => i.statut !== "futur", (i) => i.cumulDebut)),
    ...["clients", "creances", "dispo", "cca"].map((k2) => D(COMPTES[k2], ouvCts(k2))),
    ...["depot", "fournisseurs", "autresDettes", "pca"].map((k2) => C(COMPTES[k2], ouvCts(k2))),
    C(COMPTES.emprunt, cts6(dossier.reprise.emprunt))
  ];
  const soldeAN = an2.reduce((s3, x) => s3 + x.debit - x.credit, 0);
  const capitalAttendu = cts6(v.ouvCap + v.arrondi_ouv + v.arrondi_biens);
  if (Math.abs(soldeAN - capitalAttendu) > 100 + 50 * an2.filter((x) => x.debit || x.credit).length) {
    erreurs.push(`Bilan d'ouverture : les biens et postes repris donnent un capital de ${montantFEC(soldeAN)} €, la liasse précédente ${montantFEC(capitalAttendu)} €. Vérifiez l'étape 2 et l'étape 3.`);
    return res;
  }
  an2.push(C(COMPTES.capital, soldeAN));
  ecrire("AN", ouverture, "AN", `A-nouveaux au 1er janvier ${annee}`, an2);
  let n = 0;
  const ignorees = { achat_amortissable: 0, depot_garantie: 0, alur_utilise: 0 };
  for (const l of lignesAnnee.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    n++;
    const cat = CAT[l.categorie];
    const montant5 = cts6(l.montant);
    if (!cat || !montant5) continue;
    const compte = COMPTE_CATEGORIE[l.categorie];
    if (compte === null) {
      ignorees[l.categorie]++;
      continue;
    }
    if (!compte) throw new Error(`Catégorie sans compte : ${l.categorie}`);
    const date2 = dateFEC(l.d.a, l.d.m, l.d.j);
    const lib2 = propre4(l.libelle) || cat.label;
    const autres = l.autresPieces?.length || 0;
    const piece = l.justificatif ? `J${n}${autres ? ` (+${autres})` : ""} ${l.justificatif.split(/[\\/]/).pop()}` : `J${n}`;
    if (cat.type === "produit") ecrire("BQ", date2, piece, lib2, [D(COMPTES.dispo, montant5), C(compte, montant5)]);
    else ecrire("BQ", date2, piece, lib2, [D(compte, montant5), C(COMPTES.dispo, montant5)]);
  }
  const attendu = {}, passe = {};
  for (const [id, compte] of Object.entries(COMPTE_CATEGORIE)) if (compte) attendu[compte[0]] = (attendu[compte[0]] || 0) + cts6(v.totCat[id]) * (CAT[id].type === "produit" ? -1 : 1);
  for (const e of ecritures) if (e.journal === "BQ") {
    for (const x of e.lignes) if (x.compte in attendu) passe[x.compte] = (passe[x.compte] || 0) + x.debit - x.credit;
  }
  const faux = Object.keys(attendu).filter((c) => (passe[c] || 0) !== attendu[c]);
  if (faux.length) {
    erreurs.push(`Le FEC ne reprend pas exactement le journal (compte${faux.length > 1 ? "s" : ""} ${faux.join(", ")}) : signalez-nous ce dossier.`);
    return res;
  }
  const nouveau = cts6(v.nouveauPret);
  if (nouveau) {
    const m1 = dossier.emprunt.mois.findIndex((m) => cts6(m.capital) || cts6(m.interets) || cts6(m.assurance));
    const dates = [
      m1 < 0 ? dateFEC(annee, 1, 1) : dateFEC(annee, m1 + 1, 1),
      ...r.immos.filter((i) => neuf(i) && i.poste !== "autres").map((i) => lireDate(i.miseEnService)).map((d) => dateFEC(d.a, d.m, d.j))
    ];
    const dEmp = dates.sort()[0];
    ecrire("BQ", dEmp, "EMP", `Emprunt debloque en ${annee}`, [D(COMPTES.dispo, nouveau), C(COMPTES.emprunt, nouveau)]);
    avertissements.push(`Emprunt débloqué en ${annee} : l'écriture est datée du ${dEmp.slice(6)}/${dEmp.slice(4, 6)}/${annee} (la date exacte du déblocage n'est pas demandée). Corrigez-la dans votre logiciel si elle compte pour vous.`);
  }
  dossier.emprunt.mois.forEach((m, i) => {
    const cap = cts6(m.capital), int = cts6(m.interets), ass = cts6(m.assurance);
    if (!cap && !int && !ass) return;
    ecrire(
      "BQ",
      dateFEC(annee, i + 1, finDeMois2(annee, i + 1)),
      `EMP${deux2(i + 1)}`,
      `Echeance d'emprunt ${MOIS6[i]} ${annee}`,
      [D(COMPTES.emprunt, cap), D(COMPTES.interets, int), D(COMPTES.assuranceEmprunt, ass), C(COMPTES.dispo, cap + int + ass)]
    );
  });
  const emp164 = ecritures.flatMap((e) => e.lignes).filter((x) => x.compte === COMPTES.emprunt[0]).reduce((t, x) => t + x.credit - x.debit, 0);
  const ajustCRD = emp164 - cts6(v.crd_reprise);
  if (ajustCRD) ecrire("OD", cloture, "EMP", "Ajustement du capital restant du (tableau de la banque)", [D(COMPTES.emprunt, ajustCRD), C(COMPTES.dispo, ajustCRD)]);
  for (const im of r.immos.filter(neuf)) {
    const d = lireDate(im.miseEnService);
    const val2 = cts6(im.valeur);
    ecrire(im.dejaPossede ? "OD" : "BQ", dateFEC(d.a, d.m, d.j), "IMMO", `${im.dejaPossede ? "Apport" : "Acquisition"} : ${im.designation || "bien"}`, [D(COMPTES[im.poste], val2), C(im.dejaPossede ? COMPTES.exploitant : COMPTES.dispo, val2)]);
  }
  const augCts = r.immos.filter(neuf).reduce((s3, i) => s3 + cts6(i.valeur), 0);
  if (Math.abs(augCts - cts6(v.acq)) > 100 * Math.max(1, r.immos.length)) avertissements.push("Écart entre les biens acquis (étape 3) et la liasse : vérifiez l'étape 3.");
  const dotLignes = [["constructions", "amo_constructions"], ["autres", "amo_autres"]].map(([k2, ka]) => [k2, ka, parPoste(k2, (i) => i.statut !== "futur", (i) => i.dotation)]);
  ecrire(
    "OD",
    cloture,
    "DOT",
    `Dotations aux amortissements ${annee}`,
    [D(COMPTES.dotations, dotLignes.reduce((s3, x) => s3 + x[2], 0)), ...dotLignes.map(([, ka, c]) => C(COMPTES[ka], c))]
  );
  for (const [k2, ka] of [["constructions", "amo_constructions"], ["autres", "amo_autres"]]) {
    const dim = parPoste(k2, (i) => i.statut === "sorti", (i) => i.valeur);
    if (dim) ecrire(
      "OD",
      cloture,
      "SORTIE",
      `Sortie d'actif (bien totalement amorti) : ${k2 === "autres" ? "mobilier" : "constructions"}`,
      [D(COMPTES[ka], dim), C(COMPTES[k2], dim)]
    );
  }
  const delta = (k2) => cloCts(k2) - ouvCts(k2);
  ecrire("OD", cloture, "REG", "Loyers a recevoir au 31/12 (variation)", [D(COMPTES.clients, delta("clients")), C(COMPTE_CATEGORIE.loyers, delta("clients"))]);
  ecrire("OD", cloture, "REG", "Loyers percus d'avance au 31/12 (variation)", [D(COMPTE_CATEGORIE.loyers, delta("pca")), C(COMPTES.pca, delta("pca"))]);
  ecrire("OD", cloture, "REG", "Factures non payees au 31/12 (variation)", [D(COMPTES.regulCharges, delta("fournisseurs")), C(COMPTES.fournisseurs, delta("fournisseurs"))]);
  ecrire("OD", cloture, "REG", "Charges payees d'avance au 31/12 (variation)", [D(COMPTES.cca, delta("cca")), C(COMPTES.regulCharges, delta("cca"))]);
  ecrire("OD", cloture, "REG", "Autres creances au 31/12 (variation)", [D(COMPTES.creances, delta("creances")), C(COMPTES.dispo, delta("creances"))]);
  ecrire("OD", cloture, "REG", "Autres dettes au 31/12 (variation)", [D(COMPTES.dispo, delta("autresDettes")), C(COMPTES.autresDettes, delta("autresDettes"))]);
  ecrire("OD", cloture, "DG", "Depot de garantie au 31/12 (variation)", [D(COMPTES.dispo, delta("depot")), C(COMPTES.depot, delta("depot"))]);
  const banque2 = ecritures.flatMap((e) => e.lignes).filter((x) => x.compte === COMPTES.dispo[0]).reduce((s3, x) => s3 + x.debit - x.credit, 0);
  const prelev = banque2 - cloCts("dispo");
  ecrire("OD", cloture, "EXPL", prelev >= 0 ? `Prelevements de l'exploitant ${annee}` : `Apports de l'exploitant ${annee}`, [D(COMPTES.exploitant, prelev), C(COMPTES.dispo, prelev)]);
  ecritures.sort((a, b) => (a.journal === "AN" ? 0 : 1) - (b.journal === "AN" ? 0 : 1) || a.date.localeCompare(b.date));
  const valid = (e) => dateValidation || e.date;
  const lignesTexte = [COLONNES.join("	")];
  ecritures.forEach((e, i) => {
    e.num = String(i + 1);
    for (const x of e.lignes) {
      lignesTexte.push([
        e.journal,
        JOURNAUX[e.journal],
        e.num,
        e.date,
        x.compte,
        propre4(x.lib),
        "",
        "",
        e.piece,
        e.date,
        e.lib,
        montantFEC(x.debit),
        montantFEC(x.credit),
        "",
        "",
        valid(e),
        "",
        ""
      ].join("	"));
    }
  });
  const soldes = {};
  for (const e of ecritures) for (const x of e.lignes) soldes[x.compte] = (soldes[x.compte] || 0) + x.debit - x.credit;
  res.soldes = soldes;
  res.ecritures = ecritures;
  const ecarts = controleFEC(soldes, v, { nImmos: r.immos.length });
  if (ecarts.length) {
    erreurs.push(`Le FEC ne retombe pas sur la liasse : ${ecarts.join(" ; ")}. Rien n'est produit ; signalez-nous ce dossier.`);
    return res;
  }
  for (const [cat, nb2] of Object.entries(ignorees)) if (nb2) avertissements.push({
    achat_amortissable: `${nb2} ligne${nb2 > 1 ? "s" : ""} « achat amortissable » : passée${nb2 > 1 ? "s" : ""} depuis l'étape 3 (valeur et date de mise en service), pas en double.`,
    depot_garantie: `${nb2} ligne${nb2 > 1 ? "s" : ""} « dépôt de garantie » : le FEC reprend la caution détenue au 31 décembre, pas chaque mouvement.`,
    alur_utilise: `${nb2} ligne${nb2 > 1 ? "s" : ""} « fonds ALUR utilisé » : déduction fiscale (case 350), sans écriture comptable.`
  }[cat]);
  res.texte = lignesTexte.join("\r\n") + "\r\n";
  res.nomFichier = `${siret.slice(0, 9)}FEC${cloture}.txt`;
  res.ok = true;
  return res;
}
function controleFEC(soldes, v, { nImmos = 3 } = {}) {
  const s3 = (pred) => Object.entries(soldes).filter(([c]) => pred(c)).reduce((t, [, x]) => t + x, 0) / 100;
  const ecarts = [];
  const tol = (k2) => Math.max(1, 0.5 * k2) + 5e-3;
  const verif = (nom, fec, liasse2, k2 = 1) => {
    if (Math.abs(fec - liasse2) > tol(k2)) ecarts.push(`${nom} : FEC ${fec.toFixed(2)} €, liasse ${liasse2} €`);
  };
  const charges242 = (c) => /^6/.test(c) && !/^635/.test(c) && !/^661/.test(c) && !/^681/.test(c);
  const nz = (...xs) => xs.filter((x) => Number(x)).length;
  const postes = ["clients", "creances", "dispo", "cca", "depot", "fournisseurs", "autresDettes", "pca"];
  verif("Chiffre d'affaires (case 218)", -s3((c) => /^70/.test(c)), v.p218, 5);
  verif("Autres produits (case 230)", -s3((c) => /^75/.test(c)), v.p230);
  verif("Autres charges externes (case 242)", s3(charges242), v.c242, 5);
  verif("Impôts et taxes (case 244)", s3((c) => /^635/.test(c)), v.c244);
  verif("Dotations aux amortissements (case 254)", s3((c) => /^681/.test(c)), v.c254, 8);
  verif("Charges financières (case 294)", s3((c) => /^661/.test(c)), v.c294);
  verif("Résultat comptable (case 310)", -s3((c) => /^[67]/.test(c)), v.r310, 14);
  verif("Immobilisations brutes", s3((c) => /^21/.test(c)), v.brut_fin, Math.min(3, nImmos));
  verif("Amortissements cumulés", -s3((c) => /^28/.test(c)), v.amo_fin, Math.min(6, 2 * nImmos));
  verif("Emprunt (case 156)", -s3((c) => /^164/.test(c)), v.emp_fin);
  verif("Banque (case 084)", s3((c) => /^512/.test(c)), v.clo.dispo);
  verif("Loyers à recevoir (case 068)", s3((c) => /^411/.test(c)), v.clo.clients);
  verif("Autres créances", s3((c) => /^4671/.test(c)), v.clo.creances);
  verif("Charges constatées d'avance", s3((c) => /^486/.test(c)), v.clo.cca);
  verif("Dépôt de garantie", -s3((c) => /^165/.test(c)), v.clo.depot);
  verif("Fournisseurs", -s3((c) => /^401/.test(c)), v.clo.fournisseurs);
  verif("Autres dettes", -s3((c) => /^4672/.test(c)), v.clo.autresDettes);
  verif("Produits constatés d'avance", -s3((c) => /^487/.test(c)), v.clo.pca);
  verif(
    "Prélèvements de l'exploitant",
    s3((c) => /^108/.test(c)),
    v.prelev,
    nz(v.p218, v.p230, v.c242, v.c244, v.c294, v.emp_ouv, v.emp_fin, v.acq) + postes.reduce((t, k2) => t + nz(v.ouv[k2], v.clo[k2]), 0) + 2
  );
  return ecarts;
}

// site/js/depot.js
var montant4 = (x) => typeof x === "number" ? new Intl.NumberFormat("fr-FR").format(x) + " €" : esc(x);
var DATES2 = {
  2026: "au plus tard le <strong>4 mai 2027</strong>. L'administration accorde 15 jours de plus aux dépôts en ligne, soit le 19 mai 2027 d'après notre calcul. Vérifiez la date sur impots.gouv.fr."
};
function valeur(liasse2, form, kase) {
  const l = liasse2.find((x) => x.form === form && x.case === kase);
  return l ? l.valeur : null;
}
function guideDepot(dossier, resultat2, { masque = false } = {}) {
  const fmt2 = masque ? () => "•••" : montant4;
  const an2 = dossier.annee;
  const L = resultat2.liasse;
  const f = dossier.liasseFaites || {};
  const rf = resultat2.valeurs.rf;
  const opt = dossier.optionSuperSimplifiee;
  const C = regles(an2).codes2042;
  const defs = L.filter((l) => l.form === "2042-C-PRO" && C.deficitsAnterieurs.includes(l.case) && Number(l.valeur) > 0);
  const siret = String(dossier.bien?.siret || "").replace(/\s/g, "");
  const etape2 = (cle3, titre, corps2) => `<li class="depot-etape${f["depot:" + cle3] ? " fait" : ""}">
      <label class="depot-tete"><input type="checkbox" data-liasse="depot:${cle3}" ${f["depot:" + cle3] ? "checked" : ""}> <span>${titre}</span></label>
      <div class="depot-corps">${corps2}</div></li>`;
  const avant = [
    etape2("espace", "Créer votre espace professionnel (une seule fois)", `<p>Sur impots.gouv.fr : « Connexion à l'espace professionnel », puis « Créer votre espace professionnel » et « Créez votre espace en mode simplifié ». Il vous faut votre numéro SIREN (les 9 premiers chiffres du SIRET${siret.length === 14 ? ` : <strong>${esc(siret.slice(0, 9))}</strong>` : ""}).</p>
      <p><strong>Commencez tôt :</strong> un lien de confirmation arrive par courriel (valable 72 heures), puis un <strong>code d'activation par courrier</strong>, à utiliser dans les 60 jours. Vous déclarez ensuite un compte bancaire.</p>`)
  ];
  const liasse2 = [
    etape2("acces", "Ouvrir la déclaration de résultat", `<p>Dans votre espace professionnel : « Déclarer et payer », puis la vignette « Résultat ». Sur la liste de vos activités, cliquez sur « Déclarer », puis de nouveau sur « Déclarer » à la ligne de l'année ${an2} (2031 RSI).</p>
      <p>Si la ligne de l'année n'apparaît pas (premier dépôt, passage du micro-BIC au réel) : écrivez à votre service des impôts des entreprises par la messagerie sécurisée de l'espace professionnel.</p>`),
    etape2("annexes", "Remplir les annexes 2033 d'abord", `<p>L'administration conseille de commencer par les annexes. Ouvrez les onglets 2033-A, 2033-B, 2033-C et 2033-D, et recopiez les cases des onglets du même nom ci-dessous. Une case à 0 reste vide ; les zones grisées se calculent seules.</p>`),
    etape2("bic", "Cadre « BIC non professionnels »", `<p>Dans l'onglet 2031-BIS (appelé « 2031 TER » dans certaines versions de la saisie en ligne), cadre I « BIC non professionnels », ligne « Autres locations meublées non professionnelles » : ${rf >= 0 ? `bénéfice <strong>${fmt2(rf)}</strong>` : `déficit <strong>${fmt2(-rf)}</strong>`}.</p>`),
    etape2("2031", "Onglet 2031", `<ul>
        <li>En tête : « Option pour la comptabilité super simplifiée » : <strong>${opt === null || opt === void 0 ? "à indiquer à l'étape 1" : opt ? "cocher" : "ne pas cocher"}</strong>.</li>
        <li>Cadre A : la question « J'accepte de recevoir des informations par messagerie » est obligatoire (oui ou non).</li>
        <li>Ligne 7 « dont BIC non professionnels » : ${rf >= 0 ? `7a, bénéfice <strong>${fmt2(rf)}</strong>` : `7b, déficit <strong>${fmt2(-rf)}</strong>`}. Les lignes 1, 3 et 4 restent à 0.</li>
        <li>Ligne 9 « Comptabilité informatisée » : <strong>Oui</strong>, logiciel : LMNP pas à pas.</li>
      </ul>`),
    etape2("envoi", "Vérifier, signer et envoyer", `<p>Cliquez sur « Continuer » : le récapitulatif s'affiche. Comparez-le avec l'onglet « 2033-B » ci-dessous, puis cliquez sur « Valider » et sur « Signer et envoyer ».</p>
      <p>« Sauvegarder » garde un brouillon deux mois, mais <strong>un brouillon n'est pas une déclaration</strong>.</p>`),
    etape2("certificat", "Garder le certificat de dépôt", `<p>Le certificat de dépôt (accusé de réception) s'affiche aussitôt : c'est la preuve de votre déclaration. Enregistrez-le ou imprimez-le, avec la liasse et le FEC.</p>
      <p>Si vous voyez une erreur après l'envoi, vous avez 24 heures pour cliquer sur « Modifier ma déclaration ». Ensuite, il faut ressaisir toute la liasse.</p>`)
  ];
  const revenus = [
    etape2("ir-case", "Déclaration de revenus : cocher la bonne rubrique", `<p>Déclarez vos revenus sur le site impots.gouv.fr (la 2042-C-PRO n'est pas proposée dans l'application mobile). À l'étape 3 « Revenus et charges », cochez <strong>« Revenus des locations meublées non professionnelles »</strong>, et non « Revenus industriels et commerciaux non professionnels ».</p>
      <p>Déposez la liasse <strong>avant</strong> la déclaration de revenus : ses montants peuvent alors y être reportés. Vérifiez-les dans tous les cas.</p>`),
    etape2("ir-montants", "Reporter le résultat", `<ul>
        <li>Identification de l'exploitant : votre numéro SIRET${siret.length === 14 ? ` (<strong>${esc(siret)}</strong>)` : ""} est obligatoire.</li>
        <li>${rf >= 0 ? `Bénéfice : case <strong>${C.benefice}</strong> (${C.beneficeDeclarant2} pour le déclarant 2) : <strong>${fmt2(valeur(L, "2042-C-PRO", C.benefice) ?? rf)}</strong>.` : `Déficit : case <strong>${C.deficit}</strong> (${C.deficitDeclarant2} pour le déclarant 2) : <strong>${fmt2(valeur(L, "2042-C-PRO", C.deficit) ?? -rf)}</strong>.`}</li>
        <li>${defs.length ? `Déficits des années antérieures encore à déduire : ${defs.map((l) => `case <strong>${esc(l.case)}</strong> : ${fmt2(l.valeur)}`).join(", ")}.` : `Déficits des années antérieures (${C.deficitsAnterieurs[0]} à ${C.deficitsAnterieurs.at(-1)}) : aucun.`}</li>
        <li>Adresse de la location : à indiquer dans la rubrique.</li>
      </ul>
      <p>Ne cochez pas la case 5NK : elle concerne le micro-BIC.</p>`)
  ];
  const groupes = [avant, liasse2, revenus].map((g) => {
    const c = g.filter((x) => x.startsWith('<li class="depot-etape fait"')).length;
    return { fini: c === g.length, entame: c > 0 };
  });
  const premier = groupes.findIndex((g) => !g.fini);
  const ouvert = (i) => i === premier || groupes[i].entame && !groupes[i].fini ? " open" : "";
  const nb2 = [...avant, ...liasse2, ...revenus].length;
  const faites = Object.keys(f).filter((k2) => k2.startsWith("depot:") && f[k2]).length;
  return `<section class="carte depot" aria-labelledby="t-depot">
    <div class="carte-tete"><h2 id="t-depot">Déposer pas à pas</h2><span class="note">${Math.min(faites, nb2)} sur ${nb2}</span></div>
    <div class="carte-corps">
      <p class="encart jaune">Guide établi d'après les fiches officielles d'impots.gouv.fr (octobre 2026). Il n'a pas encore été suivi sur un vrai dépôt : si un écran diffère, suivez l'écran.</p>
      <p><strong>Quand ?</strong> La liasse de ${an2} se dépose en ligne ${DATES2[an2] || `au plus tard le deuxième jour ouvré après le 1er mai ${an2 + 1}, avec 15 jours de plus en ligne : vérifiez la date exacte sur impots.gouv.fr.`} La déclaration de revenus suit, aux dates du printemps ${an2 + 1}.</p>
      <details class="depot-groupe"${ouvert(0)}><summary>Avant mai : votre espace professionnel</summary><ol class="depot-liste">${avant.join("")}</ol></details>
      <details class="depot-groupe"${ouvert(1)}><summary>La liasse 2031 et 2033 (espace professionnel)</summary><ol class="depot-liste" start="2">${liasse2.join("")}</ol></details>
      <details class="depot-groupe"${ouvert(2)}><summary>La déclaration de revenus (2042-C-PRO, espace particulier)</summary><ol class="depot-liste" start="8">${revenus.join("")}</ol></details>
    </div></section>`;
}

// site/js/licence-cles.js
var MEMOIRE = "lmnp-essai:cle";
var k = null;
try {
  k = JSON.parse(localStorage.getItem(MEMOIRE));
} catch {
}
if (!k?.jwk || !k?.pub) {
  const p22 = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const o = new Uint8Array(await crypto.subtle.exportKey("raw", p22.publicKey));
  k = { jwk: await crypto.subtle.exportKey("jwk", p22.privateKey), pub: btoa(String.fromCharCode(...o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
  try {
    localStorage.setItem(MEMOIRE, JSON.stringify(k));
  } catch {
  }
}
var CLE_ESSAI = k.jwk;
var VENTE = Object.freeze({ "ouverte": true, "mode": "e", "produits": { "declaration": { "nom": "Déclaration", "prix": 45, "lancement": { "prix": 39, "jusquau": "2027-03-31" }, "annees": [2026] } }, "adresse": "https://licence-essai.invalid", "cles": [k.pub] });

// site/js/repartir-fenetre.js
function ouvrirRepartition({ nom, date: date2, montant: montant5, parts, choix: choix2, dossier, proposee = "" }) {
  const total3 = Math.abs(montant5);
  let P = parts && parts.length >= 2 ? parts.map((p3) => ({ ...p3 })) : [{ c: proposee, m: total3 }, { c: "", m: 0 }];
  let touches = parts && parts.length >= 2 ? P.map((_, i) => i) : [];
  const el3 = (tag, attrs = {}, ...enfants) => {
    const x = document.createElement(tag);
    for (const [k2, v] of Object.entries(attrs)) if (v !== false && v !== void 0) x.setAttribute(k2, v === true ? "" : v);
    x.append(...enfants.filter((e) => e !== null && e !== void 0));
    return x;
  };
  const dlg5 = el3("dialog", { class: "dlg-enreg dlg-repartir", "aria-labelledby": "rep-titre" });
  const liste4 = el3("ol", { class: "rep-lignes", id: "rep-lignes" }), reste = el3("p", { class: "rep-reste", id: "rep-reste", "aria-live": "polite" }), erreur2 = el3("p", { class: "nl-erreur", id: "rep-erreur", role: "alert" });
  const bAjouter = el3("button", { type: "button", class: "bouton", "data-rep": "ajouter" }, "+ Ajouter un poste");
  dlg5.append(
    el3("div", { class: "dlg-tete" }, el3("h2", { id: "rep-titre", tabindex: "-1" }, "Répartir entre plusieurs postes"), el3("button", { type: "button", class: "dlg-fermer", "data-rep": "fermer", "aria-label": "Fermer sans rien changer" }, "✕")),
    el3("p", { class: "rep-quoi" }, el3("strong", {}, nom), " ", el3("span", { class: "note" }, date2), " ", el3("span", { class: `rel-montant${montant5 > 0 ? " credit" : ""}` }, euros(total3, 2))),
    el3("p", { class: "aide" }, "Une ligne par poste. Quand vous écrivez un montant, l'appli met ce qui reste dans la dernière ligne que vous n'avez pas encore remplie."),
    liste4,
    el3("p", {}, bAjouter),
    reste,
    erreur2,
    el3("p", { class: "note" }, "La prochaine fois, une opération du même nom sera proposée avec les mêmes montants. Si le montant a changé, l'appli vous demandera de répartir de nouveau."),
    el3("div", { class: "dlg-actions" }, el3("button", { type: "button", class: "bouton", "data-rep": "annuler" }, "Annuler"), el3("button", { type: "button", class: "bouton citron", "data-rep": "valider" }, "Valider la répartition"))
  );
  const dessinerLignes = () => {
    liste4.replaceChildren(...P.map((p3, i) => {
      const sel = el3("select", { id: `rep-c-${i}`, "data-rep-c": String(i) }, el3("option", { value: "" }, "Choisir un poste…"), ...choix2.map(([val2, lib2]) => el3("option", { value: val2, selected: val2 === p3.c }, lib2)));
      return el3(
        "li",
        { class: "rep-ligne" },
        el3("div", { class: "champ" }, el3("label", { for: `rep-c-${i}` }, `Poste ${i + 1}`), sel),
        el3("div", { class: "champ rep-m" }, el3("label", { for: `rep-m-${i}` }, "Montant (€)"), el3("input", { id: `rep-m-${i}`, class: "nombre", inputmode: "decimal", autocomplete: "off", maxlength: "14", "data-rep-m": String(i), value: nombrePourSaisie(Number.isFinite(p3.m) ? p3.m : "") })),
        P.length > 2 ? el3("button", { type: "button", class: "bouton petit danger", "data-rep-suppr": String(i), "aria-label": `Retirer le poste ${i + 1}` }, "✕") : el3("span")
      );
    }));
    bAjouter.disabled = P.length >= PARTS_MAX;
    majReste();
  };
  const majReste = () => {
    const r = resteARepartir(P, total3);
    reste.textContent = r === 0 ? "Reste à répartir : 0,00 €. Tout tombe juste." : r > 0 ? `Reste à répartir : ${euros(r, 2)}` : `Trop réparti : ${euros(-r, 2)} de plus que l'opération`;
    reste.classList.toggle("juste", r === 0);
  };
  document.body.append(dlg5);
  dessinerLignes();
  return new Promise((fin) => {
    let reponse = null;
    dlg5.addEventListener("input", (e) => {
      const i = e.target.dataset.repM;
      if (i === void 0) return;
      const k2 = Number(i), v = lireNombre(e.target.value);
      P[k2].m = Number.isFinite(v) ? Math.round(v * 100) / 100 : NaN;
      if (!touches.includes(k2)) touches.push(k2);
      P = deduire(P, total3, k2, touches);
      P.forEach((p3, j) => {
        if (j !== k2) dlg5.querySelector(`#rep-m-${j}`).value = nombrePourSaisie(Number.isFinite(p3.m) ? p3.m : "");
      });
      erreur2.textContent = "";
      majReste();
    });
    dlg5.addEventListener("change", (e) => {
      const i = e.target.dataset.repC;
      if (i !== void 0) {
        P[Number(i)].c = e.target.value;
        erreur2.textContent = "";
      }
    });
    dlg5.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.rep === "fermer" || b.dataset.rep === "annuler") return dlg5.close();
      if (b.dataset.rep === "ajouter" && P.length < PARTS_MAX) {
        P.push({ c: "", m: Math.max(0, resteARepartir(P, total3)) });
        dessinerLignes();
        dlg5.querySelector(`#rep-c-${P.length - 1}`).focus();
        return;
      }
      if (b.dataset.repSuppr !== void 0) {
        const k2 = Number(b.dataset.repSuppr);
        P.splice(k2, 1);
        touches = touches.filter((t) => t !== k2).map((t) => t > k2 ? t - 1 : t);
        dessinerLignes();
        return;
      }
      if (b.dataset.rep === "valider") {
        const v = verifierRepartition(P, montant5, dossier);
        if (!v.ok) {
          erreur2.textContent = v.erreurs.join(" ");
          return;
        }
        reponse = P.map((p3) => ({ c: p3.c, m: Math.round(p3.m * 100) / 100 }));
        dlg5.close();
      }
    });
    dlg5.addEventListener("close", () => {
      dlg5.remove();
      fin(reponse);
    });
    dlg5.showModal();
    dlg5.querySelector("#rep-c-0").focus();
  });
}

// site/js/pdf-releve.js
var RELEVES_MAX = 24;
var CONSEILS2 = {
  pages: "choisissez les relevés mois par mois.",
  scan: "Téléchargez le relevé depuis le site de votre banque, ou exportez les opérations en Excel, CSV ou OFX.",
  autrement: "exportez plutôt les opérations en Excel, CSV ou OFX depuis le site de votre banque"
};
var norm4 = (s3) => String(s3 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
var euros3 = (c) => `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(c / 100)} €`;
var dateFr5 = (d) => d.split("-").reverse().join("/");
var MOIS7 = [/^JAN/, /^FE[VB]/, /^MAR/, /^A[VP]R/, /^MA[IY]/, /^JUI?N/, /^JUI?L/, /^A(OU|UG)/, /^SEP/, /^OCT/, /^NOV/, /^DEC/];
var RE_DATE = /^(\d{1,2})(?:ER)?[ ./-](\d{1,2}|[A-Z]{3,9}\.?)(?:[ ./-](\d{4}|\d{2}))?$/;
var RE_DATE_TEXTE = /\b\d{1,2}(?:([./-])(?:\d{1,2}|[A-Z]{3,9}\.?)\1(?:\d{4}|\d{2})|(?:ER)? (?:\d{1,2}|[A-Z]{3,9}\.?) \d{4})\b/g;
var iso2 = (a, m, j) => {
  const d = new Date(Date.UTC(a, m - 1, j));
  return d.getUTCMonth() === m - 1 && d.getUTCDate() === j ? d.toISOString().slice(0, 10) : null;
};
var decaler = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
function lireDate2(s3) {
  const x = RE_DATE.exec(norm4(s3).trim());
  if (!x) return null;
  const m = /^\d/.test(x[2]) ? Number(x[2]) : MOIS7.findIndex((k2) => k2.test(x[2])) + 1;
  const a = x[3] ? Number(x[3]) + (x[3].length === 2 ? 2e3 : 0) : null, j = Number(x[1]);
  return m >= 1 && m <= 12 && (a === null || a >= 1990 && a <= 2100) && iso2(a ?? 2024, m, j) ? { j, m, a } : null;
}
var datesDu = (texte3) => [...norm4(texte3).matchAll(RE_DATE_TEXTE)].map((x) => lireDate2(x[0])).filter(Boolean).map((d) => iso2(d.a, d.m, d.j)).filter(Boolean);
var RE_MONTANT = /^([+\-–−(]?)\s?(\d{1,3}(?:[ .]\d{3})+|\d+)[,.](\d{2})\s?([-−)]?)\s?(?:€|EUR)?\s?\*?$/i;
var RE_ANGLAIS = /^([+\-–−]?)(?:€|EUR ?)?([+\-–−]?)(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?: ?(?:€|EUR))?$/i;
function lireMontant(s3) {
  const c = String(s3).replace(/[\u00a0\u202f\u2009]/g, " ").replace(/¤/g, "€").trim().replace(/^€ ?(?=[+\-–−]?\d)/, ""), u = /^[\d\s.,+\-–−()€*]*$/.test(c) ? c.replace(/ ?([.,]) ?/g, "$1") : c;
  const a = RE_ANGLAIS.exec(u);
  if (a) {
    const v2 = Number(a[3].replace(/,/g, "")) * 100 + Number(a[4]);
    return /[-–−]/.test(a[1] + a[2]) ? -v2 : v2;
  }
  const x = RE_MONTANT.exec(u);
  if (!x) return null;
  const v = Number(x[2].replace(/[ .]/g, "")) * 100 + Number(x[3]);
  return x[1] && x[1] !== "+" || x[4] ? -v : v;
}
var TITRES = [
  ["debit", /^(DEBITS?|ARGENT SORTANT|SORTIES?|DEPENSES?|(MONEY|PAID) OUT)\b/],
  ["credit", /^(CREDITS?|ARGENT ENTRANT|ENTREES?|RECETTES?|(MONEY|PAID) IN)\b/],
  ["solde", /^(SOLDE|BALANCE)\b/],
  ["montant", /^(MONTANT|AMOUNT)\b/],
  ["valeur", /^((DATE (DE )?)?VALEUR|VALUE DATE)\b/]
];
function colonnesDe(r) {
  if (r.cellules.some((c) => lireMontant(c.s) !== null)) return null;
  const cols = {};
  const poser = (s3, x, f) => {
    const t = norm4(s3).replace(/^[^A-Z]+/, "");
    if (t.length > 30) return;
    const k2 = TITRES.find(([, re]) => re.test(t));
    if (k2 && !cols[k2[0]]) cols[k2[0]] = { x, f };
  };
  for (const c of r.cellules) poser(c.s, c.x, c.f);
  if (!cols.debit !== !cols.credit) for (const m of r.mots) poser(m.s, m.x, m.f);
  const D = r.cellules.filter((c) => /^(DATE|BOOKING DATE)\b/.test(norm4(c.s)) && !/VALEUR|VALUE/.test(norm4(c.s)));
  cols.dates = D.filter((c) => c !== r.cellules[0]).map(({ x, f }) => ({ x, f }));
  cols.gauche = Math.min(...r.cellules.map((c) => c.x));
  cols.apres = cols.dates.length > 0 && !/\bDATE\b/.test(norm4(r.cellules[0].s)) && /^(DESCRIPTION|LIBELLE|OPERATION|DETAIL)/.test(norm4(r.cellules[0].s));
  if (cols.debit && cols.credit) {
    delete cols.montant;
    return cols;
  }
  return cols.montant && !cols.debit && !cols.credit && D.length ? cols : null;
}
var RE_SOLDE = /^(VOTRE |LE )?((ANCIEN|NOUVEAU|PRECEDENT|DERNIER) )?SOLDE\b(?=$| *:| (CREDITEUR|DEBITEUR|PRECEDENT|INITIAL|FINAL|ANTERIEUR|ACTUEL|INTERMEDIAIRE|EN|AU|DU|DE|A|D)\b| ?\d)/;
var RE_OUVRE = /\b(ANCIEN|PRECEDENT|INITIAL|ANTERIEUR|DEBUT|OUVERTURE)\b/;
var RE_TOTAL = /^(SOUS[ -])?(TOTAL|TOTAUX|CUMUL)\b(?! ?ENERGIE)/;
var enFrancais = (x) => x.replace(/^(?:YOUR )?(?:PREVIOUS|OPENING) BALANCE\b/, "SOLDE PRECEDENT").replace(/^(?:YOUR )?(?:NEW|CLOSING) BALANCE\b/, "NOUVEAU SOLDE");
var RE_ANNULEES = /^(TRANSACTIONS |OPERATIONS )?(REVERTED|PENDING|ANNULEE?S?|EN ATTENTE) (FROM|DU) \d/;
var RE_REPRISE = /^(ACCOUNT TRANSACTIONS|TRANSACTIONS DU COMPTE|OPERATIONS DU COMPTE) (FROM|DU) \d/;
var RE_REPORT = /^(A )?REPORT(ER)?\b/;
var nettoyer = (s3) => s3.replace(/\bID EMETTEUR\s?\/\s?\S+/gi, " ").replace(/(^|\s)(MDT|REF)\/\S+(\s\S{1,2}(?=\sLIB\/|$))?/gi, " ").replace(/\/REF(DO|BEN)?\b(\s(NOTPROVIDED|\S*\d\S*))?/gi, " ").replace(/(^|\s)[¨þ*•o](?=\s|$)/g, " ").replace(/^4(?=[A-Z]{3})/, "").replace(/\s+/g, " ").trim().slice(0, 200);
function reparer(pages) {
  const casse = pages.some((p3) => p3.some((i) => /D\u00d8bit|Cr\u00d8dit|Libell\u00d8|Op\u00d8ration/.test(i.s)));
  return pages.map((p3) => p3.map((i) => {
    let s3 = casse ? i.s.replace(/\u00d8/g, "é").replace(/\u0141/g, "è") : i.s;
    if (/[\ue020-\ue101]/.test(s3)) s3 = s3.replace(/[\ue022-\ue101]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 57346));
    return s3 === i.s ? i : { ...i, s: s3 };
  }));
}
function lireRelevePages(pages) {
  const P = reparer(pages).map(rangeesDe), texteDe = (r) => r.cellules.map((c) => c.s).join(" ");
  const comptes = [];
  let cols = null, compte = null, courant = null, annulees = false, carte2 = false, avantTitres = null;
  const entete3 = [];
  const datesSolde = [];
  const ouvrir2 = () => {
    compte = { ouverture: null, fermeture: null, total: null, ops: [], orphelins: [], depuisFermeture: 0 };
    comptes.push(compte);
  };
  for (const R of P) {
    courant = null;
    let marge = null, vuTitres = false;
    for (const r of R) {
      const t = colonnesDe(r);
      if (t) {
        courant = null;
        carte2 = !!t.montant && /\b(COMMERCE|COMMERCANT|VILLE)\b/.test(norm4(texteDe(r)));
        if (!carte2) {
          cols = t;
          vuTitres = true;
        }
        continue;
      }
      if (carte2) continue;
      if (!cols) {
        const v = r.cellules.map((c) => lireMontant(c.s)).filter((x2) => x2 !== null).at(-1), T2 = enFrancais(norm4(texteDe(r)).trim());
        if (v !== void 0 && RE_SOLDE.test(T2)) avantTitres = /DEBITEUR/.test(T2) ? -Math.abs(v) : v;
        entete3.push(texteDe(r));
        continue;
      }
      const ligne2 = norm4(texteDe(r)).trim();
      if (RE_ANNULEES.test(ligne2) && r.mots[0].x < cols.gauche + r.h) {
        annulees = true;
        courant = null;
      }
      if (RE_REPRISE.test(ligne2)) annulees = false;
      if (annulees) continue;
      const h = r.h, C = Object.entries(cols).filter(([k2]) => ["debit", "credit", "montant", "solde"].includes(k2));
      const gauche = Math.min(...C.map(([, c]) => c.x));
      const montants = [];
      r.cellules.forEach((c, i) => {
        let v = lireMontant(c.s);
        if (v === null || c.f < gauche - h * 0.5) return;
        const avant = r.cellules[i - 1];
        if (avant && /^[-–−]$/.test(avant.s) && c.x - avant.f < h * 1.5) v = -Math.abs(v);
        const loin2 = (k2) => Math.min(Math.abs(c.f - k2.f), Math.abs(c.x + c.f - k2.x - k2.f) / 2);
        montants.push({ c, v, col: C.slice().sort((a, b) => loin2(a[1]) - loin2(b[1]))[0][0] });
      });
      const utiles = montants.filter((m) => m.col !== "solde"), solde = montants.find((m) => m.col === "solde")?.v ?? null;
      let date2 = null, nb2 = 0;
      for (const n of [3, 2, 1]) {
        const d = r.mots.length >= n && lireDate2(r.mots.slice(0, n).map((m) => m.s).join(" "));
        if (d) {
          date2 = d;
          nb2 = n;
          break;
        }
      }
      let place = -1;
      if (cols.apres && !date2) {
        place = r.mots.findIndex((m) => cols.dates.some((k2) => m.x > k2.x - h && m.x < k2.f + h));
        for (const n of [3, 2, 1]) {
          const d = place > 0 && r.mots.length >= place + n && lireDate2(r.mots.slice(place, place + n).map((m) => m.s).join(" "));
          if (d && d.a) {
            date2 = d;
            nb2 = n;
            break;
          }
        }
        if (!date2) place = -1;
      }
      if (date2 && place < 0 && marge !== null && Math.abs(r.mots[0].x - marge) > h * 1.5) {
        date2 = null;
        nb2 = 0;
      }
      const dansMontant = (m) => montants.some(({ c }) => m.x >= c.x - 0.5 && m.f <= c.f + 0.5);
      let mots2 = (place < 0 ? r.mots.slice(nb2) : r.mots.filter((_, i) => i < place || i >= place + nb2)).filter((m) => !dansMontant(m) && m.x < gauche + h);
      const V = cols.valeur;
      if (date2) mots2 = mots2.filter((m, i) => !(lireDate2(m.s) && (i === 0 || [V, ...cols.dates].some((k2) => k2 && m.f > k2.x - h && m.x < k2.f + h))));
      const libelle = mots2.map((m, i) => (i && m.x - mots2[i - 1].f > m.h * 0.08 ? " " : "") + m.s).join("").trim();
      const T = enFrancais(norm4(libelle).replace(/^[^A-Z\d]+/, ""));
      if (RE_SOLDE.test(T) && !(date2 && /^SOLDE (DE |DU |DES |D )?(CHARGES?|LOYERS?|TOUT|FACTURE|DEVIS|TRAVAUX|COPRO)/.test(T))) {
        courant = null;
        const m = utiles.at(-1) || montants.at(-1);
        const seul = m || r.cellules.map((c) => ({ v: lireMontant(c.s), col: "" })).filter((x2) => x2.v !== null).at(-1);
        if (!seul) continue;
        const v = /DEBITEUR/.test(T) || seul.col === "debit" ? -Math.abs(seul.v) : seul.v;
        const d = datesDu(texteDe(r)).at(-1) || null;
        if (d) datesSolde.push(d);
        if (!compte) ouvrir2();
        const vide7 = compte.ouverture === null && !compte.ops.length && compte.fermeture === null;
        if (vide7) compte.ouverture = v;
        else if (compte.fermeture !== null && !compte.depuisFermeture) {
          if (v !== compte.fermeture || RE_OUVRE.test(T)) {
            ouvrir2();
            compte.ouverture = v;
          }
        } else if (cols.apres && compte.ouverture === null && RE_OUVRE.test(T)) compte.ouverture = v;
        else if (RE_OUVRE.test(T)) {
          if (v !== compte.ouverture) {
            ouvrir2();
            compte.ouverture = v;
          }
        } else {
          compte.fermeture = v;
          compte.depuisFermeture = 0;
        }
        continue;
      }
      if (!date2 && (RE_TOTAL.test(T) || RE_REPORT.test(T))) {
        courant = null;
        const de = utiles.find((m) => m.col === "debit"), cr = utiles.find((m) => m.col === "credit");
        if (compte && RE_TOTAL.test(T) && de && cr) compte.total = { debit: Math.abs(de.v), credit: Math.abs(cr.v) };
        continue;
      }
      const signe = (m) => m.col === "debit" ? -Math.abs(m.v) : m.v;
      const reels = utiles.filter((m) => m.v !== 0);
      const montant5 = reels.length === 1 ? signe(reels[0]) : null;
      if (date2) {
        if (!compte) ouvrir2();
        courant = { d: date2, libelle, montant: montant5, solde, x: mots2[0]?.x ?? r.mots[0].x, y: r.y, h };
        compte.ops.push(courant);
        compte.depuisFermeture++;
        if (utiles.length && marge === null) marge = r.mots[0].x;
        continue;
      }
      const suite2 = courant && r.y - courant.y < Math.max(h, courant.h) * 1.9;
      if (suite2 && utiles.length && courant.montant === null && reels.length === 1) {
        courant.montant = montant5;
        courant.solde ??= solde;
        courant.libelle = `${courant.libelle} ${libelle}`.trim();
        courant.y = r.y;
        continue;
      }
      if (utiles.length) {
        if (compte && vuTitres) compte.orphelins.push({ d: null, libelle, montant: null });
        courant = null;
        continue;
      }
      if (suite2 && libelle.length === 1) continue;
      if (suite2 && mots2.length && mots2[0].x > courant.x - h) {
        courant.libelle = `${courant.libelle} ${libelle}`.trim().slice(0, 600);
        courant.y = r.y;
      } else {
        courant = null;
        entete3.push(texteDe(r));
      }
    }
  }
  if (!cols) return { erreur: "les colonnes « Débit » et « Crédit » n'ont pas été trouvées" };
  const lues = (c) => c.ops.some((o) => o.montant !== null), avec = comptes.filter((c) => lues(c) || c.ouverture !== null && c.fermeture !== null && c.ouverture !== c.fermeture || c.orphelins.length && c.ouverture !== null && c.fermeture === null);
  if (!avec.some(lues)) return { erreur: "aucune opération datée n'a été trouvée" };
  const texte3 = entete3.join("\n");
  const jour = "(\\d{1,2}(?:ER)?[ ./-](?:\\d{1,2}|[A-Z]{3,9}\\.?)[ ./-](?:\\d{4}|\\d{2}))";
  const x = new RegExp(`\\bDU ${jour} AU ${jour}\\b`).exec(norm4(texte3));
  const loin = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) > 45 * 864e5, dernier = datesSolde.slice().sort().at(-1);
  const entieres = avec.flatMap((c) => c.ops).filter((o) => o.d.a).map((o) => iso2(o.d.a, o.d.m, o.d.j)).sort();
  let bornes = x ? [datesDu(x[1])[0], datesDu(x[2])[0]] : [];
  if (!bornes[0] || !bornes[1] || bornes[0] > bornes[1] || dernier && loin(bornes[1], dernier)) bornes = datesSolde.length ? datesSolde.slice().sort() : entieres;
  if (!bornes.length) bornes = norm4(texte3).split("\n").filter((l) => /\bPERIODE\b/.test(l)).map(datesDu).find((d) => d.length === 2)?.sort() || [];
  if (!bornes.length) bornes = [...norm4(texte3).matchAll(/\b(?:ARRETE|EDITE|DATE|RELEVE)[^\n]{0,30}?\b(?:LE|AU|DU) ([^\n]{6,20})/g)].flatMap((m) => datesDu(m[1])).sort().slice(-1);
  if (!bornes.length) return { erreur: "l'année des opérations n'est pas écrite" };
  const fin = bornes.at(-1), debut = bornes.length > 1 && bornes[0] < fin ? bornes[0] : null;
  const dater = (d) => {
    if (d.a) return iso2(d.a, d.m, d.j);
    for (const a of [Number(fin.slice(0, 4)) + 1, Number(fin.slice(0, 4)), Number(fin.slice(0, 4)) - 1]) {
      const s3 = iso2(a, d.m, d.j);
      if (s3 && s3 <= decaler(fin, 10)) return s3 >= decaler(debut || decaler(fin, -100), -60) ? s3 : null;
    }
    return null;
  };
  for (const c of avec) {
    for (const o of c.ops) {
      o.date = dater(o.d);
      o.libelle = nettoyer(o.libelle);
    }
    const somme = (f) => c.ops.reduce((s3, o) => s3 + f(o.montant || 0), 0);
    const S = c.ops.filter((o) => o.montant !== null);
    if (c.ouverture === null && S.length > 1 && S.length === c.ops.length && S.every((o) => o.solde !== null)) {
      const suivi = (L2) => L2.every((o, i) => !i || L2[i - 1].solde + o.montant === o.solde), L = suivi(S) || !suivi(S.slice().reverse()) ? S : S.slice().reverse();
      if (suivi(L) || c.fermeture === null) {
        c.ouverture = L[0].solde - L[0].montant;
        c.fermeture ??= L.at(-1).solde;
        c.deduit = true;
      }
    }
    if (c === avec[0] && c.ouverture === null && avantTitres !== null && c.fermeture === avantTitres + somme((v) => v)) c.ouverture = avantTitres;
    c.calcule = (c.ouverture ?? 0) + somme((v) => v);
    const totaux = c.total ? c.total.debit === somme((v) => v < 0 ? -v : 0) && c.total.credit === somme((v) => v > 0 ? v : 0) : null;
    const soldes = c.ouverture !== null && c.fermeture !== null ? c.calcule === c.fermeture : null;
    c.preuve = soldes === false || soldes === null && totaux === false ? "faux" : soldes || totaux ? "juste" : "absente";
    c.ops = c.preuve === "juste" ? c.ops.filter((o) => o.montant !== null) : [...c.ops, ...c.orphelins];
  }
  return { comptes: avec, debut, fin };
}
function assemblerReleves(releves, annee) {
  const constats = [], ops = [];
  const dire3 = (niveau, texte3) => constats.push({ niveau, texte: texte3 });
  const vus = /* @__PURE__ */ new Set(), garde = [];
  for (const r of releves) {
    const cle3 = JSON.stringify([r.lecture.debut, r.lecture.fin, r.lecture.comptes.map((c) => [c.ouverture, c.fermeture, c.ops.map((o) => [o.date, o.montant, o.libelle])])]);
    if (vus.has(cle3)) {
      dire3("info", `« ${r.nom} » a été choisi deux fois : il n'est compté qu'une fois.`);
      continue;
    }
    vus.add(cle3);
    garde.push(r);
  }
  garde.sort((a, b) => a.lecture.fin.localeCompare(b.lecture.fin));
  let justes = 0;
  for (const { nom, lecture: L } of garde) for (const c of L.comptes) {
    if (c.preuve === "juste" && c.deduit) dire3("avertissement", `« ${nom} » : les montants suivent bien les soldes écrits après chaque opération, mais le relevé ne donne pas à la fois un solde de départ et un solde de fin. Vérifiez que la première et la dernière opération sont là.`);
    else if (c.preuve === "juste") justes++;
    else if (c.preuve === "faux") dire3("erreur", `« ${nom} » : le compte n'est pas bon. ${c.ouverture !== null && c.fermeture !== null ? `Avec les opérations lues, le solde de fin serait de ${euros3(c.calcule)} ; le relevé dit ${euros3(c.fermeture)}.` : "Les opérations lues ne donnent pas les totaux du relevé."} Une ligne a été mal lue : retirez ce fichier, et exportez ce mois en Excel, CSV ou OFX depuis le site de votre banque.`);
    else dire3("avertissement", `« ${nom} » ne donne pas de solde de départ et de fin : impossible de vérifier qu'aucune opération ne manque. Comparez avec le relevé.`);
    const rangs = /* @__PURE__ */ new Map();
    for (const o of c.ops) {
      const cle3 = `${o.date}|${o.libelle}|${o.montant}`, rang = rangs.get(cle3) || 0;
      rangs.set(cle3, rang + 1);
      ops.push({ n: ops.length + 1, date: o.date ?? null, libelle: o.libelle, montant: o.montant === null ? null : o.montant / 100, brut: o.libelle, ...rang && c.preuve === "juste" ? { rang } : {} });
    }
  }
  if (justes) dire3("ok", garde.length === 1 && garde[0].lecture.comptes.length === 1 && garde[0].lecture.comptes[0].ouverture !== null && garde[0].lecture.comptes[0].fermeture !== null ? `Relevé lu en entier : solde de départ ${euros3(garde[0].lecture.comptes[0].ouverture)}, plus les crédits, moins les débits = ${euros3(garde[0].lecture.comptes[0].fermeture)}, comme sur le relevé.` : `${justes} relevé${justes > 1 ? "s lus" : " lu"} en entier : le solde recalculé est celui de la banque.`);
  const plusieurs = Math.max(0, ...garde.map((r) => r.lecture.comptes.length));
  if (plusieurs < 2) for (let i = 1; i < garde.length; i++) {
    const [a, b] = [garde[i - 1].lecture, garde[i].lecture], f = a.comptes[0].fermeture, o = b.comptes[0].ouverture;
    if (f !== null && o !== null && f !== o) dire3("avertissement", `Entre « ${garde[i - 1].nom} » (fin le ${dateFr5(a.fin)}) et « ${garde[i].nom} », les soldes ne se suivent pas : un relevé manque, ou ce n'est pas le même compte.`);
  }
  const debuts = garde.map((r) => r.lecture.debut).filter(Boolean).sort(), fin = garde.at(-1)?.lecture.fin;
  if (debuts.length && fin && (debuts[0] > `${annee}-01-02` || fin < `${annee}-12-31`)) dire3("info", `Période lue : du ${dateFr5(debuts[0])} au ${dateFr5(fin)}. Pour toute l'année ${annee}, choisissez aussi les autres relevés, jusqu'à celui qui contient le 31 décembre.`);
  return { format: "PDF", ops, colonnes: null, constats, ...plusieurs > 1 ? { plusieursComptes: plusieurs } : {} };
}
async function lireRelevePdf(octets2, nom) {
  const lecture = lireRelevePages(await lirePages(octets2, CONSEILS2));
  if (lecture.erreur) throw new Error(`« ${nom} » n'est pas un relevé que l'appli sait lire : ${lecture.erreur}. Exportez les opérations en Excel, CSV ou OFX depuis le site de votre banque.`);
  return { nom, lecture };
}

// site/js/releve-fenetre.js
var etat5 = { texte: "", source: "", roles: null, lecture: null, analyse: null, choix: {}, repartitions: {}, revoir: {}, onglet: "aclasser", page: 1, lu: false, avant: null, enCours: 0 };
var dlg4 = () => $("#dlg-releve");
function ouvrirReleve() {
  if (etat5.generation !== store.generation) {
    Object.assign(etat5, { generation: store.generation, texte: "", source: "", roles: null, lecture: null, analyse: null, choix: {}, logement: "" });
    $("#rel-texte").value = "";
    $("#rel-contenu").replaceChildren();
  }
  $("#rel-erreur").textContent = "";
  $("#rel-fichier").value = "";
  demanderFeuille($("#rel-feuilles"), []);
  attente2("");
  montrer3("saisie");
  dlg4().showModal();
  $("#rel-fichier").focus();
}
function montrer3(vue4) {
  $("#rel-saisie").hidden = vue4 !== "saisie";
  $("#rel-recap").hidden = vue4 !== "recap";
}
function lire6(texte3, source) {
  if (texte3 !== etat5.texte) {
    etat5.roles = null;
    etat5.choix = {};
    etat5.repartitions = {};
    etat5.revoir = {};
  }
  etat5.texte = texte3;
  etat5.source = source;
  etat5.lecture = lireReleve(texte3, { roles: etat5.roles });
  retenir();
}
function retenir() {
  if (etat5.lecture.erreur && !etat5.lecture.colonnes) {
    $("#rel-erreur").textContent = etat5.lecture.erreur;
    montrer3("saisie");
    return;
  }
  etat5.analyse = analyserReleve(etat5.lecture, store.dossier);
  if (etat5.lecture.erreur) etat5.analyse.constats.unshift({ niveau: "erreur", texte: etat5.lecture.erreur });
  $("#rel-erreur").textContent = "";
  $("#rel-erreur-valider").textContent = "";
  Object.assign(etat5, { onglet: "aclasser", page: 1, lu: false });
  dire2("");
  dessiner3();
  montrer3("recap");
}
var NIVEAUX2 = [["erreur", "alerte", "À corriger"], ["avertissement", "verifier", "À vérifier"], ["ok", "ok", "Vérifié"], ["info", "info", "Info"]];
var dateFr6 = (d) => d ? d.split("-").reverse().join("/") : "—";
var LIBELLE_STATUT = { deja: "Déjà dans le journal", emprunt: "Échéance d'emprunt (étape 4)", illisible: "Illisible", doublon: "Doublon probable", resume: "Solde ou total ?" };
var AU_CHOIX = ["doublon", "resume", "emprunt"];
var auChoix = (o) => AU_CHOIX.includes(o.statut) || !!o.douteux;
var nomCategorie = (c) => nomChoix(store.dossier, c);
var partsDe = (o) => etat5.repartitions[o.n] || (o.categorie === "repartir" && tombeJuste(o.parts, o.montant) ? o.parts : null);
var texteRepartition = (parts) => `Réparti : ${parts.map((p3) => `${euros(p3.m, 2)} ${nomCategorie(p3.c)}`).join(" · ")}`;
var PAR_PAGE = 100;
var ONGLETS = [["aclasser", "À classer"], ["ajouter", "À ajouter"], ["ecartees", "Écartées"], ["apart", "À part"]];
function ouVa(o) {
  if (o.statut === "hors") return "";
  const c = etat5.choix[o.n];
  if (o.statut !== "nouvelle") return auChoix(o) && c && c !== "ignorer" ? "ajouter" : "apart";
  const retenu = c ?? (o.habitude ? o.categorie : "");
  if (retenu === "repartir" && !partsDe(o)) return "aclasser";
  return !retenu ? "aclasser" : retenu === "ignorer" ? "ecartees" : "ajouter";
}
var dans = (onglet2) => etat5.analyse.lignes.filter((o) => ouVa(o) === onglet2).sort((x, y) => String(x.date).localeCompare(String(y.date)) || x.n - y.n);
var parN = (n) => etat5.analyse.lignes.find((o) => o.n === Number(n));
function montantTexte(o) {
  return o.montant === null ? "—" : `${o.montant > 0 ? "+" : ""}${euros(o.montant, 2)}`;
}
function carteOperation(o, onglet2) {
  const nom = nomOperation(o.libelle) || "Sans libellé", motif = motifOperation(o.libelle), c = etat5.choix[o.n] ?? o.categorie;
  const b = (action, texte3, cls = "", dit = texte3) => `<button type="button" class="bouton ${cls}" data-rel="${action}" data-n="${o.n}" aria-label="${esc(`${dit} : ${nom}, ${montantTexte(o)}`)}">${esc(texte3)}</button>`;
  const detail2 = [dateFr6(o.date), motif, onglet2 === "apart" ? LIBELLE_STATUT[o.statut] : ""].filter(Boolean).join(" · ");
  const comme = o.habitude && etat5.choix[o.n] === void 0 ? " <small>comme la dernière fois</small>" : "";
  const rep = b("repartir", c === "repartir" ? "Modifier la répartition" : "Répartir", "rel-court", "Répartir entre plusieurs postes");
  const oui = o.categorie === "repartir" ? tombeJuste(o.parts, o.montant) ? b("oui", "Oui : réparti comme la dernière fois", "plein") : b("repartir", "Répartir de nouveau", "plein", "Répartir de nouveau entre plusieurs postes") : o.categorie ? b("oui", `Oui : ${nomCategorie(o.categorie)}`, "plein") : "";
  const revoir = `<label class="rel-revoir"><input type="checkbox" data-rel-revoir="${o.n}" ${etat5.revoir[o.n] ? "checked" : ""}> À revoir plus tard</label>`;
  const actions = {
    aclasser: () => b("non", "Non", "rel-court", "Non, pas pour le logement") + (oui ? oui + b("choisir", "Autre", "rel-court", "Oui, autre catégorie") : b("choisir", "Oui, choisir la catégorie", "plein")) + (o.categorie === "repartir" && !tombeJuste(o.parts, o.montant) ? "" : rep) + revoir,
    ajouter: () => `<span class="rel-cat">${esc(c === "repartir" && partsDe(o) ? texteRepartition(partsDe(o)) : nomCategorie(c))}${comme}</span>${b("choisir", "Changer")}${rep}${revoir}`,
    ecartees: () => `<span class="rel-cat ecartee">Pas pour le logement${comme}</span>${b("choisir", "Reprendre")}`,
    apart: () => auChoix(o) ? b("choisir", "L'ajouter quand même") : ""
  }[onglet2]();
  return `<li class="rel-op" data-op="${o.n}"><div class="rel-qui"><strong>${esc(nom)}</strong><span class="note">${esc(detail2)}</span>${o.note ? `<span class="rel-note">${esc(o.note)}</span>` : ""}</div>
    <span class="rel-montant${o.montant > 0 ? " credit" : ""}">${esc(montantTexte(o))}</span><div class="rel-actions">${actions}</div></li>`;
}
function colonnesCSV(L) {
  if (!L.colonnes) return "";
  const ROLES2 = [["", "Ne pas utiliser"], ["date", "Date"], ["libelle", "Libellé"], ["montant", "Montant (+ / −)"], ["debit", "Débit"], ["credit", "Crédit"], ["sens", "Sens (D / C)"]];
  return `<details class="rel-colonnes" ${L.erreur || L.devine ? "open" : ""}><summary>Colonnes reconnues dans le fichier</summary><div class="defile"><table class="grille emp-colonnes"><thead><tr>${L.colonnes.map((c, k2) => `<th scope="col"><label class="sr-only" for="rel-role-${k2}">Colonne ${k2 + 1}</label>${c.titre ? `<span class="emp-titre-col">${esc(c.titre)}</span>` : ""}<select id="rel-role-${k2}" data-rel-role="${k2}">${ROLES2.map(([v, l]) => `<option value="${v}" ${v === (c.role || "") ? "selected" : ""}>${l}</option>`).join("")}</select></th>`).join("")}</tr></thead>
    <tbody><tr>${L.colonnes.map((c) => `<td>${esc(c.exemple)}</td>`).join("")}</tr></tbody></table></div></details>`;
}
function dessiner3() {
  const a = etat5.analyse, d = store.dossier, nb2 = (n) => a.constats.filter((c) => c.niveau === n).length;
  const constats = (niveaux) => NIVEAUX2.filter(([n]) => niveaux.includes(n)).flatMap(([n, cls, lib2]) => a.constats.filter((c) => c.niveau === n).map((c) => `<li class="emp-c"><span class="niveau ${cls}">${lib2}</span><span>${esc(c.texte)}</span></li>`)).join("");
  const graves = constats(["erreur", "avertissement"]), calmes = constats(["ok", "info"]);
  const logements = d.logements || [];
  const choixLogement = logements.length > 1 ? `<div class="emp-debut"><label for="rel-logement">Logement concerné</label><select id="rel-logement"><option value="">Choisir…</option>${logements.map((l, i) => `<option value="${esc(l.id)}" ${etat5.logement === l.id ? "selected" : ""}>${esc(l.adresse || `Logement ${i + 1}`)}</option>`).join("")}</select></div>` : "";
  const listes = Object.fromEntries(ONGLETS.map(([k2]) => [k2, dans(k2)]));
  if (!listes[etat5.onglet]?.length) etat5.onglet = ONGLETS.find(([k2]) => listes[k2].length)?.[0] || "aclasser";
  const L = listes[etat5.onglet], proposees = listes.aclasser.filter((o) => o.categorie && (o.categorie !== "repartir" || tombeJuste(o.parts, o.montant)));
  const aide = {
    aclasser: "<strong>Est-ce pour votre logement ?</strong> Une réponse vaut pour toutes les opérations du même nom, et pour vos prochains relevés.",
    ajouter: "Ces opérations iront dans le journal. Vérifiez leur catégorie.",
    ecartees: "Ces opérations ne seront pas ajoutées.",
    apart: "Rien à faire ici en général : déjà notées, échéances du prêt, doublons ou lignes de solde."
  }[etat5.onglet];
  $("#rel-contenu").innerHTML = `
    <details class="rel-controles"><summary>${a.lignes.length} opération${a.lignes.length > 1 ? "s" : ""} lue${a.lignes.length > 1 ? "s" : ""} (${esc(etat5.source)}). ${nb2("erreur") ? "À corriger." : "Voir les contrôles"}</summary><ul class="emp-constats">${calmes}</ul></details>
    ${graves ? `<ul class="emp-constats rel-graves">${graves}</ul>` : ""}
    ${colonnesCSV(etat5.lecture)}
    ${choixLogement}
    <div class="rel-onglets" role="group" aria-label="Opérations de ${a.annee}">${ONGLETS.map(([k2, t]) => `<button type="button" class="rel-onglet" data-rel-onglet="${k2}" aria-pressed="${k2 === etat5.onglet}" ${listes[k2].length ? "" : "disabled"}><strong>${listes[k2].length}</strong> ${t}</button>`).join("")}</div>
    ${L.length ? `<p class="aide">${aide}</p>` : ""}
    ${etat5.onglet === "aclasser" && L.length > 2 ? `<p class="rel-reste">${proposees.length > 1 ? `<button type="button" class="bouton" id="rel-accepter">Accepter les ${proposees.length} proposées</button>` : ""}<button type="button" class="bouton" id="rel-ignorer">${L.length === proposees.length || !proposees.length ? `Non pour les ${L.length}` : L.length - proposees.length === 1 ? "Écarter l'autre" : `Écarter les ${L.length - proposees.length} autres`}</button></p>` : ""}
    <ul class="rel-liste">${L.slice(0, etat5.page * PAR_PAGE).map((o) => carteOperation(o, etat5.onglet)).join("")}</ul>
    ${L.length > etat5.page * PAR_PAGE ? `<p class="rel-reste"><button type="button" class="bouton" id="rel-suite">Afficher la suite (${L.length - etat5.page * PAR_PAGE})</button></p>` : ""}
    ${aRelire() ? `<label class="emp-lu"><input type="checkbox" id="rel-lu" ${etat5.lu ? "checked" : ""}> J'ai vérifié les catégories et les points « À vérifier ».</label>` : ""}`;
  majValider2();
}
var aRelire = () => !dans("aclasser").length && (etat5.analyse.constats.some((c) => c.niveau === "avertissement") || dans("ajouter").some((o) => o.habitude && etat5.choix[o.n] === void 0));
function majValider2() {
  const a = etat5.analyse, reste = dans("aclasser").length, n = dans("ajouter").length, b = $("#rel-valider");
  b.disabled = !a || a.constats.some((c) => c.niveau === "erreur") || reste > 0 || aRelire() && !etat5.lu;
  b.textContent = reste ? `Encore ${reste} à classer` : n ? `Ajouter ${n} opération${n > 1 ? "s" : ""}` : "Terminer sans rien ajouter";
}
function classer(o, categorie) {
  const avant = { ...etat5.choix }, onglet2 = etat5.onglet, rang = dans(onglet2).indexOf(o);
  etat5.choix[o.n] = categorie;
  let autres = 0;
  for (const x of dans("aclasser")) if (x !== o && memeOperation(o, x, categorie, store.dossier)) {
    etat5.choix[x.n] = categorie;
    autres++;
  }
  dessiner3();
  const nom = nomOperation(o.libelle) || "Opération";
  dire2(`${nom} : ${categorie === "ignorer" ? "écartée" : nomCategorie(categorie).toLowerCase()}${autres ? `, et ${autres} autre${autres > 1 ? "s" : ""} du même nom` : ""}.`, avant);
  const suivante = [...$("#rel-contenu").querySelectorAll(".rel-op")][Math.max(0, onglet2 === etat5.onglet ? Math.min(rang, dans(onglet2).length - 1) : 0)];
  suivante?.querySelector("button")?.focus({ preventScroll: true });
}
async function repartir(o) {
  const recette = o.montant > 0, types = recette ? ["produit"] : ["charge", "fiscal", "immobilisation"];
  const officielles = CATEGORIES_RELEVE.filter((x) => types.includes(x.type) && x.id !== "depot_garantie").map((x) => [x.id, x.label]);
  const miennes2 = (store.dossier.categoriesPerso || []).filter((p3) => types.includes(CAT[p3.base]?.type)).map((p3) => [valeurPerso(p3.id), p3.nom]);
  const dejaChoisi = etat5.choix[o.n] ?? o.categorie, proposee = dejaChoisi && !["repartir", "ignorer", "loyers+charges"].includes(dejaChoisi) ? dejaChoisi : "";
  const parts = await ouvrirRepartition({ nom: nomOperation(o.libelle) || "Sans libellé", date: dateFr6(o.date), montant: o.montant, parts: partsDe(o) || (o.categorie === "repartir" ? o.parts : null), choix: [...miennes2, ...officielles], dossier: store.dossier, proposee });
  if (!parts || !etat5.analyse || !etat5.analyse.lignes.includes(o)) return;
  const avant = { ...etat5.choix };
  etat5.repartitions[o.n] = parts;
  etat5.choix[o.n] = "repartir";
  dessiner3();
  dire2(`${nomOperation(o.libelle) || "Opération"} : répartie entre ${parts.length} postes.`, avant);
}
function dire2(texte3, avant = null) {
  etat5.avant = avant;
  $("#rel-message").textContent = texte3;
  $("#rel-defaire").hidden = !avant;
}
var COURANTES = { depense: ["copro", "energie", "internet", "entretien", "petit_equipement", "pno", "taxe_fonciere", "honoraires"], recette: ["loyers", "charges_refact", "indemn_impayes", "autres_produits", "depot_garantie"] };
var dlgCat = () => $("#dlg-rel-cat");
function ouvrirCategories(o) {
  etat5.enCours = o.n;
  const recette = o.montant > 0, G = store.dossier.gestion || {}, choisi = etat5.choix[o.n] ?? o.categorie;
  const tuile = (id, label = nomCategorie(id), aide = "") => `<button type="button" class="nl-tuile" data-rel-cat="${id}" aria-pressed="${id === choisi}"><strong>${esc(label)}</strong>${aide ? `<span>${esc(aide)}</span>` : ""}</button>`;
  const grille = (ids) => `<div class="nl-grille rel-tuiles">${ids.map((id) => tuile(id)).join("")}</div>`;
  const C = COURANTES[recette ? "recette" : "depense"];
  const types = recette ? [["charge", "immobilisation"], "Remboursement d'une dépense"] : [["produit"], "Remboursement d'une recette"];
  const persos = (t) => (store.dossier.categoriesPerso || []).filter((p3) => t.includes(CAT[p3.base].type)).map((p3) => valeurPerso(p3.id)), miennes2 = persos(recette ? ["produit"] : ["charge"]);
  const autres = CATEGORIES_RELEVE.filter((c) => !C.includes(c.id) && !types[0].includes(c.type)).map((c) => c.id), contraire = CATEGORIES_RELEVE.filter((c) => types[0].includes(c.type)).map((c) => c.id).concat(persos(types[0]));
  $("#rel-cat-corps").innerHTML = `<p class="rel-cat-quoi"><strong>${esc(nomOperation(o.libelle) || "Sans libellé")}</strong> <span class="rel-montant${recette ? " credit" : ""}">${esc(montantTexte(o))}</span></p>
    <p class="note rel-cat-banque">${esc(dateFr6(o.date))} · ${esc(o.libelle)}</p>
    <div class="rel-haut"><button type="button" class="bouton" data-rel-cat="ignorer">Pas pour le logement</button><button type="button" class="bouton" id="rel-cat-ajouter">+ Ajouter une catégorie</button></div>
    ${miennes2.length ? `<p class="rel-cat-titre">Vos catégories</p>${grille(miennes2)}<p class="rel-cat-titre">Les plus courantes</p>` : ""}
    ${recette && G.loyerHC && G.charges ? `<div class="rel-tuiles">${tuile("loyers+charges", "Loyer + charges", "Comme dans votre bail : deux lignes")}</div>` : ""}
    ${grille(C)}
    ${autres.length ? `<details ${autres.includes(choisi) ? "open" : ""}><summary>Autres catégories</summary>${grille(autres)}</details>` : ""}
    <details ${contraire.includes(choisi) ? "open" : ""}><summary>${types[1]}</summary><p class="note">L'argent va dans l'autre sens : l'appli l'écrit en montant négatif.</p>${grille(contraire)}</details>`;
  dlgCat().showModal();
  dlgCat().scrollTop = 0;
}
dlgCat().addEventListener("click", (e) => {
  if (e.target.closest("#rel-cat-ajouter")) {
    const x = parN(etat5.enCours);
    return ouvrirAjoutCategorie({ sens: x.montant > 0 ? "recette" : "depense", apres: (id) => {
      changer();
      dlgCat().close();
      classer(x, valeurPerso(id));
    } });
  }
  const b = e.target.closest("[data-rel-cat]"), o = b && parN(etat5.enCours);
  if (!o) return;
  dlgCat().close();
  classer(o, b.dataset.relCat);
});
function valider4() {
  const a = etat5.analyse;
  if (!a || a.constats.some((c) => c.niveau === "erreur") || dans("aclasser").length || aRelire() && !etat5.lu) return;
  const d = store.dossier, logement = (d.logements || []).length > 1 ? etat5.logement || "" : d.logements?.[0]?.id || "";
  const repartitions = Object.fromEntries(a.lignes.filter((o) => (etat5.choix[o.n] ?? o.categorie) === "repartir" && partsDe(o)).map((o) => [o.n, partsDe(o)]));
  const w = lignesAEcrire(a, etat5.choix, d, logement, { repartitions, revoir: etat5.revoir });
  if (!w.ok) {
    $("#rel-erreur-valider").textContent = w.erreurs.slice(0, 3).join(" ") + (w.erreurs.length > 3 ? ` (et ${w.erreurs.length - 3} autres)` : "");
    return;
  }
  const avant = d.habitudes || [];
  for (const o of a.lignes) {
    const ou = ouVa(o), l = o.statut === "deja" && !o.douteux && o.rapprochee?.length === 1 ? d.journal.find((x) => x.id === o.rapprochee[0]) : null;
    if (l) apprendre(d, o.libelle, o.montant, choixLigne(d, l));
    else if (ou === "ajouter" && repartitions[o.n]) apprendreRepartition(d, o.libelle, o.montant, repartitions[o.n]);
    else if (ou === "ajouter" || ou === "ecartees") apprendre(d, o.libelle, o.montant, etat5.choix[o.n] ?? o.categorie);
  }
  if (!w.lignes.length) {
    changer();
    dlg4().close();
    toast("Rien à ajouter : tout est déjà dans le journal ou écarté.");
    return;
  }
  const ids = ajouterLignesJournal(w.lignes);
  if (!ids) {
    d.habitudes = avant;
    $("#rel-erreur-valider").textContent = "L'ajout a été refusé : rien n'a été changé. Ajoutez ces opérations à la main et signalez-nous le problème.";
    return;
  }
  etat5.choix = {};
  etat5.repartitions = {};
  etat5.revoir = {};
  etat5.texte = "";
  $("#rel-texte").value = "";
  dlg4().close();
  const avoirs = w.lignes.filter((x) => x.sensContraire).length;
  toast(`${ids.length} ligne${ids.length > 1 ? "s" : ""} ajoutée${ids.length > 1 ? "s" : ""} au journal${avoirs ? ` (dont ${avoirs} en montant négatif : avoir ou remboursement)` : ""}.`, {
    duree: 12e3,
    action: { libelle: "Annuler", fn: () => {
      if (store.dossier === d) d.habitudes = avant;
      const n = retirerLignesJournal(ids);
      toast(n === ids.length ? "Import annulé : journal remis comme avant." : "Impossible d'annuler entièrement : vérifiez le journal.");
    } }
  });
}
dlg4().addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "rel-lire") lireCollage();
  if (b.id === "rel-retour") montrer3("saisie");
  if (b.id === "rel-valider") valider4();
  if (b.id === "rel-suite") {
    etat5.page++;
    dessiner3();
  }
  if (b.id === "rel-defaire" && etat5.avant) {
    etat5.choix = etat5.avant;
    dire2("Annulé.");
    dessiner3();
  }
  if (b.dataset.relOnglet) {
    etat5.onglet = b.dataset.relOnglet;
    etat5.page = 1;
    dessiner3();
    $("#rel-contenu").querySelector(`[data-rel-onglet="${etat5.onglet}"]`)?.focus({ preventScroll: true });
  }
  if (b.id === "rel-ignorer" || b.id === "rel-accepter") {
    const avant = { ...etat5.choix }, tout = dans("aclasser"), accepte = b.id === "rel-accepter";
    const vises = accepte ? tout.filter((o2) => o2.categorie && (o2.categorie !== "repartir" || tombeJuste(o2.parts, o2.montant))) : tout.some((o2) => !o2.categorie) ? tout.filter((o2) => !o2.categorie) : tout;
    for (const o2 of vises) {
      etat5.choix[o2.n] = accepte ? o2.categorie : "ignorer";
      if (accepte && o2.categorie === "repartir") etat5.repartitions[o2.n] = o2.parts.map((p3) => ({ ...p3 }));
    }
    dessiner3();
    dire2(`${vises.length} opération${vises.length > 1 ? "s" : ""} ${accepte ? "à ajouter" : vises.length > 1 ? "écartées" : "écartée"}.`, avant);
  }
  const o = b.dataset.rel && parN(b.dataset.n);
  if (o && b.dataset.rel === "non") classer(o, "ignorer");
  if (o && b.dataset.rel === "oui") {
    if (o.categorie === "repartir") etat5.repartitions[o.n] = o.parts.map((p3) => ({ ...p3 }));
    classer(o, o.categorie);
  }
  if (o && b.dataset.rel === "repartir") repartir(o);
  if (o && b.dataset.rel === "choisir") ouvrirCategories(o);
});
dlg4().addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "rel-lu") {
    etat5.lu = t.checked;
    return majValider2();
  }
  if (t.dataset.relRevoir !== void 0) {
    if (t.checked) etat5.revoir[t.dataset.relRevoir] = true;
    else delete etat5.revoir[t.dataset.relRevoir];
    return;
  }
  if (t.id === "rel-logement") {
    etat5.logement = t.value;
    return;
  }
  if (t.dataset.relRole !== void 0) {
    etat5.roles = [...dlg4().querySelectorAll("[data-rel-role]")].map((s3) => s3.value || null);
    etat5.choix = {};
    etat5.repartitions = {};
    etat5.lecture = lireReleve(etat5.texte, { roles: etat5.roles });
    etat5.analyse = analyserReleve(etat5.lecture, store.dossier);
    if (etat5.lecture.erreur) etat5.analyse.constats.unshift({ niveau: "erreur", texte: etat5.lecture.erreur });
    return dessiner3();
  }
  if (t.id === "rel-fichier" && t.files && t.files[0]) lireFichiers([...t.files]);
});
var lectureEnCours2 = 0;
function attente2(texte3) {
  $("#rel-depot").classList.toggle("occupe", !!texte3);
  $("#rel-depot-texte").textContent = texte3 || "PDF, Excel, CSV, OFX ou QIF. Vous pouvez choisir plusieurs fichiers à la fois.";
}
async function lireFichiers(fichiers) {
  const moi = ++lectureEnCours2, dossier = store.dossier;
  $("#rel-erreur").textContent = "";
  demanderFeuille($("#rel-feuilles"), []);
  try {
    if (fichiers.length > RELEVES_MAX) throw new Error(`${fichiers.length} fichiers choisis : ${RELEVES_MAX} au plus.`);
    const releves = [], textes = [];
    for (const [i, f] of fichiers.entries()) {
      const nom = f.name.slice(0, 80);
      attente2(`Lecture de ${nom}…${fichiers.length > 1 ? ` (${i + 1} sur ${fichiers.length})` : ""}`);
      const { octets: octets2, pdf, feuilles: F2 } = await ouvrirFichierBanque(f).catch((e) => {
        throw fichiers.length > 1 ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e;
      });
      if (pdf ? textes.length : releves.length) throw new Error("Des PDF et d'autres fichiers ensemble : choisissez d'abord les uns, puis les autres.");
      if (pdf) releves.push(await lireRelevePdf(octets2, nom).catch((e) => {
        throw fichiers.length > 1 && !e.message.includes(nom) ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e;
      }));
      else textes.push({ nom, feuilles: F2 || [{ nom: "", texte: decoderFichier(octets2) }] });
      if (moi !== lectureEnCours2 || !dlg4().open || store.dossier !== dossier) return;
    }
    if (textes.length > 1) {
      const lus = textes.map(({ nom, feuilles }) => {
        const L = feuilles.map((f) => lireReleve(f.texte)), bonnes = L.filter((l) => l.ops.length || l.colonnes);
        if (bonnes.length > 1) throw new Error(`« ${nom} » a plusieurs feuilles d'opérations : choisissez-le seul, pour dire laquelle lire.`);
        return { nom, lecture: bonnes[0] || L[0] };
      });
      Object.assign(etat5, { texte: "", roles: null, choix: {}, lecture: assemblerFichiers(lus), source: `${lus.length} fichiers` });
      return retenir();
    }
    if (textes.length) {
      const { feuilles } = textes[0];
      const source = `fichier ${fichiers[0].name.slice(0, 80)}`;
      const lisibles = feuilles.map((f) => ({ ...f, lecture: lireReleve(f.texte) })).filter((f) => f.lecture.ops.length || f.lecture.colonnes);
      const lireFeuille = (f) => lire6(f.texte, feuilles.length > 1 ? `${source}, feuille « ${f.nom} »` : source);
      if (lisibles.length < 2) return lireFeuille(lisibles[0] || feuilles[0]);
      const nb2 = (n) => `${n} opération${n > 1 ? "s" : ""}`;
      return demanderFeuille($("#rel-feuilles"), lisibles.map((f) => ({ ...f, detail: f.lecture.ops.length ? nb2(f.lecture.ops.length) : "" })), lireFeuille);
    }
    Object.assign(etat5, { texte: "", roles: null, choix: {}, lecture: assemblerReleves(releves, dossier.annee), source: releves.length > 1 ? `${releves.length} relevés PDF` : `fichier ${releves[0].nom}` });
    retenir();
  } catch (e) {
    if (moi !== lectureEnCours2) return;
    $("#rel-erreur").textContent = e instanceof Error && e.message ? e.message : "Ce fichier est illisible.";
  } finally {
    if (moi === lectureEnCours2) {
      attente2("");
      $("#rel-fichier").value = "";
    }
  }
}
for (const ev of ["dragenter", "dragover", "dragleave", "drop"]) dlg4().addEventListener(ev, (e) => {
  if (![...e.dataTransfer?.types || []].includes("Files")) return;
  e.preventDefault();
  $("#rel-depot").classList.toggle("survol", ev === "dragenter" || ev === "dragover");
  if (ev === "drop" && e.dataTransfer.files[0] && !$("#rel-saisie").hidden) lireFichiers([...e.dataTransfer.files]);
});
dlg4().addEventListener("close", () => {
  lectureEnCours2++;
  attente2("");
});
function lireCollage() {
  demanderFeuille($("#rel-feuilles"), []);
  const t = $("#rel-texte");
  if (t.maxLength > 0 && t.value.length >= t.maxLength) {
    $("#rel-erreur").textContent = "Collage trop long, il a été coupé : collez une seule année, ou choisissez le fichier de la banque.";
    montrer3("saisie");
    return;
  }
  lire6(t.value, "tableau collé");
}
$("#rel-texte").addEventListener("paste", () => setTimeout(lireCollage, 0));

// site/js/app.js
var encadree = true;
try {
  encadree = window.self !== window.top;
} catch {
  encadree = true;
}
if (encadree) throw new Error("LMNP pas à pas ne s'affiche pas dans le cadre d'une autre page.");
var ETAPES2 = [
  { n: 1, titre: "Votre bien", sous: "identité, année, foyer" },
  { n: 2, titre: "Reprise de l'an dernier", sous: "soldes de la liasse N−1" },
  { n: 3, titre: "Biens amortis", sous: "logement, meubles, travaux" },
  { n: 4, titre: "L'emprunt", sous: "intérêts et assurance" },
  { n: 5, titre: "Recettes et dépenses", sous: "loyers, charges, taxes" },
  { n: 6, titre: "Vérifications", sous: "ce qui manque ou cloche" },
  { n: 7, titre: "Liasse à recopier", sous: "2031 et 2033, case par case" }
];
var etape = etapeDuHash(location.hash) || 1;
var vue3 = (location.hash.match(/vue-([a-z-]+)/) || [])[1] || (location.hash ? null : "accueil");
var estEcran = (v) => v === "reglages" || MODULES.some((m) => m.id === v && m.rendre);
if (vue3 && !estEcran(vue3)) vue3 = null;
if (vue3 === "reglages") {
  vue3 = "quittances";
  demanderBail();
}
var ongletLiasse = "2033-B";
var resultat = calculer(store.dossier);
var etapesOuvertes = () => {
  const L = [1, 2, 3, 4, 5, 6].filter((n) => !etapeFaite2(n, resultat));
  return `${L.length > 1 ? "étapes" : "étape"} ${L.join(", ")}`;
};
var etapeFaite2 = (n, r) => etapeFaite(n, store.dossier, r);
function rendreEtapes() {
  $("#liste-etapes").innerHTML = ETAPES2.map((e) => {
    const faite = etapeFaite2(e.n, resultat);
    return `<button type="button" class="etape-lien ${faite ? "faite" : ""}" data-etape="${e.n}" ${!vue3 && e.n === etape ? 'aria-current="step"' : ""}>
      <span class="pastille" aria-hidden="true">${faite && (vue3 || e.n !== etape) ? "✓" : e.n}</span>
      <span>${esc(e.titre)}<small>${esc(e.sous)}${faite ? " · fait" : ""}</small></span></button>`;
  }).join("");
  const outils = MODULES.filter((m) => m.menu !== false && m.id !== "accueil");
  const la = $("#lien-accueil");
  if (la) {
    if (vue3 === "accueil") la.setAttribute("aria-current", "page");
    else la.removeAttribute("aria-current");
  }
  $("#liste-outils").innerHTML = outils.map((m) => `<button type="button" class="etape-lien outil" data-vue="${m.id}" ${vue3 === m.id ? 'aria-current="page"' : ""}>
      <span class="pastille" aria-hidden="true">${m.icone || "•"}</span><span>${esc(m.titre)}<small>${esc(m.sous || "")}</small></span></button>`).join("");
}
var entete2 = (titre, chapo, apres = "") => apres ? `<div class="titre-ligne"><div>${titreAvecAide(titre, chapo)}</div>${apres}</div>` : `<div>${titreAvecAide(titre, chapo)}</div>`;
var filtres = { ...FILTRES_VIDES };
function etatValidation() {
  if (etape > 6) return "";
  if (etapeFaite2(etape, resultat)) return `<p class="validation faite"><span>Vous avez confirmé que cette étape est terminée.</span> <button type="button" class="bouton petit" data-rouvrir="${etape}">Ce n'est pas fini</button></p>`;
  return `<p class="validation"><span>${manques(etape, store.dossier, resultat).length ? "Cette étape n'est pas terminée." : "Cette étape attend votre confirmation."}</span> <button type="button" class="bouton petit" data-valider="${etape}" aria-haspopup="dialog">Valider cette étape</button></p>`;
}
var navigation = () => `${etatValidation()}<div class="navigation nav-bas">
  ${etape > 1 ? `<button type="button" class="bouton" data-etape="${etape - 1}">${esc(ETAPES2[etape - 2].titre)}</button>` : "<span></span>"}
  ${etape < 7 ? `<button type="button" class="bouton citron" data-suivante="${etape + 1}">${esc(ETAPES2[etape].titre)}</button>` : ""}</div>`;
function optsLogement(sel) {
  const d = store.dossier;
  return (sel ? "" : '<option value="" selected>— non attribué —</option>') + d.logements.map((x) => `<option value="${esc(x.id)}" ${x.id === sel ? "selected" : ""}>${esc(libelleLogement(d, x.id))}</option>`).join("");
}
var adresseEnCours = /* @__PURE__ */ new Map();
function champAdresse(chemin, titre, valeur2, { ou = "", aide = "", domicile = false } = {}) {
  const tape = adresseEnCours.get(chemin), A = tape && assemblerAdresse(tape) === (valeur2 || "") ? tape : decouperAdresse(valeur2);
  const id = "c-" + chemin.replace(/[^a-z0-9]/gi, "-"), auto = domicile ? ["address-line1", "postal-code", "address-level2"] : ["off", "off", "off"];
  const c = (part, label, i, attrs = "") => `<div class="champ adr-${part}"><label for="${id}-${part}">${label}</label><input id="${id}-${part}" type="text" data-adresse="${esc(chemin)}" data-part="${part}" value="${esc(A[part])}" autocomplete="${auto[i]}" ${attrs}></div>`;
  return `<fieldset class="adresse"><legend>${esc(titre)}</legend>${ou ? `<small class="note case-liasse">${ou}</small>` : ""}${aide ? `<small class="note case-liasse">${aide}</small>` : ""}
    <div class="adresse-cases">${c("rue", "Numéro et rue", 0, 'maxlength="130" placeholder="12 rue des Lilas"')}${c("cp", "Code postal", 1, 'inputmode="numeric" maxlength="10" placeholder="72000"')}${c("ville", "Ville", 2, 'maxlength="55" placeholder="Le Mans"')}</div></fieldset>`;
}
function changerAdresse(el3) {
  const chemin = el3.dataset.adresse, A = {};
  for (const x of el3.closest(".adresse").querySelectorAll("[data-part]")) A[x.dataset.part] = x.value.replace(/\s+/g, " ").trim();
  if (el3.dataset.part === "cp") {
    if (/^\d[\d ]*$/.test(A.cp)) A.cp = A.cp.replace(/ /g, "");
    if (!codePostalValide(A.cp)) toast("Un code postal français a 5 chiffres, par exemple 72000. Adresse à l'étranger ? Vous pouvez continuer.", { duree: 6e3 });
  }
  adresseEnCours.set(chemin, A);
  modifier(chemin, assemblerAdresse(A));
}
var logementActif = "";
function blocLogements() {
  const d = store.dossier, L = d.logements;
  if (!L.some((l2) => l2.id === logementActif)) logementActif = L[0].id;
  const i = L.findIndex((l2) => l2.id === logementActif), l = L[i];
  const nb2 = (id) => d.journal.filter((x) => x.logement === id).length + d.immos.filter((x) => x.logement === id).length;
  return `<section class="carte"><div class="carte-tete"><h2>${L.length > 1 ? `Vos ${L.length} logements` : "Le logement loué"}</h2></div><div class="carte-corps">
    <div class="biens-onglets" role="group" aria-label="Logements">${L.map((x, k2) => `<button type="button" class="bien-onglet" data-logement="${esc(x.id)}" aria-pressed="${x.id === logementActif}">${esc(libelleLogement(d, x.id))}</button>`).join("")}
      ${L.length < MAX_LOGEMENTS ? '<button type="button" class="bien-onglet bien-ajout" id="ajout-logement">+ Ajouter un bien</button>' : ""}</div>
    ${champAdresse(`logements#${l.id}.adresse`, L.length > 1 ? `Adresse du logement ${i + 1}` : "Adresse du logement loué", l.adresse, { ou: "Où : sur le bail.", aide: i === 0 ? "Elle figure en tête de la liasse et sur les quittances." : "" })}
    ${L.length > 1 ? `<p class="aide">Il y a une seule liasse pour tous vos logements meublés. Indiquez le logement sur chaque recette, dépense ou bien amorti : vous verrez le détail de chacun à l'étape 7.</p>
      ${i > 0 ? `<button type="button" class="bouton petit danger" data-suppr-logement="${esc(l.id)}">Retirer ce logement${nb2(l.id) ? ` (${pl(nb2(l.id), "ligne ou bien repasse", "lignes et biens repassent")} au logement 1)` : ""}</button>` : ""}` : ""}
  </div></section>`;
}
function vueBien() {
  const d = store.dossier;
  const opt = d.optionSuperSimplifiee;
  return entete2("Votre bien", "Quelques informations qui figurent en tête de la liasse. Vous ne les saisissez qu'une fois.") + `
  <section class="carte"><div class="carte-tete"><h2>Le loueur</h2></div><div class="carte-corps champs champs-2">
    ${champ("bien.nom", "Nom", d.bien.nom, { aide: "Avec votre prénom, il apparaît en tête de la liasse.", ou: "Où : votre avis de situation Insee, gratuit sur avis-situation-sirene.insee.fr avec votre SIRET. Écrivez-le pareil.", attrs: 'autocomplete="family-name" maxlength="150"' })}
    ${champ("bien.prenom", "Prénom", d.bien.prenom, { ou: "Où : sur le même avis Insee.", attrs: 'autocomplete="given-name" maxlength="40"' })}
    ${champ("gestion.mailGestion", "Votre adresse mail (facultatif)", d.gestion?.mailGestion, { type: "email", aide: "Pour préremplir « Nous écrire ». Elle reste dans votre dossier.", ou: "Pas obligatoire : elle ne figure pas sur la liasse.", attrs: 'autocomplete="email" maxlength="200"' })}
    ${champ("bien.siret", "Numéro SIRET", d.bien.siret, { aide: "Le numéro de votre activité de location, donné par l'Insee à la création.", ou: "Où : 14 chiffres, en haut de la page 2033-A de votre dernière liasse. Pas de liasse ? Cherchez votre nom sur annuaire-entreprises.data.gouv.fr. Location jamais déclarée ? Demandez d'abord un SIRET sur le Guichet unique de l'INPI (gratuit).", attrs: 'inputmode="numeric" maxlength="17"' })}
    ${champAdresse("bien.domicile", "Adresse de votre domicile", d.bien.domicile, { domicile: true, ou: "Où : votre avis d'impôt sur le revenu. C'est chez vous, pas le logement loué." })}
    ${champ("bien.sie", "Service des impôts des entreprises (SIE)", d.bien.sie, { aide: "Le bureau des impôts qui suit votre location. Son nom commence par « SIE ».", ou: "Où : votre avis de CFE, dans votre espace professionnel sur impots.gouv.fr. Pas encore d'avis ? Laissez vide : ce n'est pas bloquant." })}
    ${champ("annee", "Année déclarée", d.annee, { type: "number", ou: `L'année des loyers, pas celle où vous déclarez. Exemple : les loyers de ${d.annee} se déclarent au printemps ${d.annee + 1}, écrivez ${d.annee}.`, attrs: 'min="2020" max="2100"' })}
  </div></section>
  ${blocLogements()}
  <section class="carte"><div class="carte-tete"><h2>Votre situation</h2></div><div class="carte-corps champs champs-2">
    <fieldset class="choix toute-largeur"><legend>Avez-vous choisi la comptabilité super-simplifiée pour ${d.annee} ?</legend>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="true" ${opt === true ? "checked" : ""}> Oui</label>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="false" ${opt === false ? "checked" : ""}> Non</label>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="" ${opt !== true && opt !== false ? "checked" : ""}> Je ne sais pas encore</label>
      ${aideSuperSimplifiee(d.annee)}
    </fieldset>
    <fieldset class="choix"><legend>Louez-vous à la nuitée ou à la semaine (location de courte durée, type plateforme) ?</legend>
      <label><input type="radio" name="cd" data-bind="bien.courteDuree" value="non" ${d.bien.courteDuree === "non" ? "checked" : ""}> Non, bail d'au moins un mois</label>
      <label><input type="radio" name="cd" data-bind="bien.courteDuree" value="oui" ${d.bien.courteDuree === "oui" ? "checked" : ""}> Oui</label>
      <small class="note case-liasse">Où : la durée écrite sur le bail. Bail d'un an, bail étudiant de 9 mois ou bail mobilité : Non. Airbnb ou Booking : Oui.</small>
    </fieldset>
    ${champ("bien.debutActivite", "Date de début de la location meublée", d.bien.debutActivite, { type: "date", aide: "Le premier exercice s'ouvre à cette date.", ou: "Où : la date de début du tout premier bail meublé, même ancienne." })}
    ${champ("foyer.autresRevenus", `Autres revenus du foyer en ${d.annee} : salaires, retraites, bénéfices (€)`, d.foyer.autresRevenus, { nombre: true, aide: "Sert à vérifier que vous restez loueur NON professionnel. La règle compare vos loyers aux autres revenus du foyer, après l'abattement de 10 %.", ou: `Où : la fiche de paie de décembre ${d.annee}, ligne « cumul net imposable », moins 10 %. Plusieurs employeurs : la dernière fiche de chacun. Additionnez toutes les personnes de votre déclaration de revenus, et ajoutez les retraites (moins 10 % aussi) et les autres bénéfices. Ne comptez pas vos loyers. Aucun autre revenu : écrivez 0. Pas encore la fiche de décembre ? Laissez vide et revenez-y.` })}
  </div></section>` + navigation();
}
var champR = (k2, label, aide, ou = "") => champ("reprise." + k2, label, store.dossier.reprise[k2] || null, { nombre: true, aide, ou, attrs: 'placeholder="0"' });
var anneePrec = () => store.dossier.annee - 1;
function blocBilanPrincipal() {
  const n = anneePrec(), v = resultat.valeurs;
  if (store.dossier.reprise.premierReel) {
    return `<p class="aide">Pas de liasse l'an dernier : l'ouverture est calculée depuis vos biens (étape 3) et votre emprunt.
      ${store.dossier.immos.length ? `Biens ${euros(v.brut_deb)}, amortissements de la période au micro-BIC ${euros(v.amo_deb)}, capital d'ouverture ${euros(v.ouvCap)}.` : "Saisissez ici les soldes ci-dessous. Le reste se calculera quand vous aurez ajouté vos biens. Rien à saisir ? Passez à l'étape 3."}</p>
      ${champR("emprunt", "Capital restant dû de l'emprunt au 1er janvier", "Ce qu'il vous restait à rembourser ce jour-là.", `Où : le tableau d'amortissement de votre banque, colonne « Capital restant dû », ligne de décembre ${n}. Pas de prêt : laissez à zéro.`)}`;
  }
  const bilan2 = (k2, label, c, aide) => champR(k2, label, aide, c);
  return `<p class="note toute-largeur">Bilan de votre liasse ${n}, page 2033-A.</p>
    ${bilan2("brut", "Valeur des biens (brut)", "Case 028 (colonne 1)", "Le prix de tous vos biens (terrain, logement, meubles), avant amortissement.")}
    ${bilan2("amort", "Amortissements cumulés", "Case 030 (colonne 2)", "Tout ce qui a déjà été amorti depuis le début.")}
    ${bilan2("capitaux", "Capitaux propres (total I du passif)", "Case 142. Montant négatif (entre parenthèses ou avec un moins) : tapez un moins devant.", "Votre part : ce que valent vos biens, une fois les dettes retirées.")}
    ${cautionVisible() ? bilan2("emprunt", "Emprunts et dettes assimilées", "Case 156, sans la caution notée plus bas", "Ce qu'il restait à rembourser sur votre prêt.") : bilan2("emprunt", "Emprunts et dettes assimilées", "Case 156, telle quelle. Vide : laissez à zéro, c'est normal sans prêt.", "Ce qu'il restait à rembourser sur votre prêt. Recopiez le montant tel quel, même s'il comprend la caution de votre locataire.")}`;
}
function cautionVisible() {
  const { reprise: R, cloture: C } = store.dossier;
  return Number(R.bilan.depot) > 0 || C.depot !== null && C.depot !== void 0 && C.depot !== "";
}
function blocAutresPostes({ cloture = true } = {}) {
  const d = store.dossier, n = anneePrec(), B = d.reprise.bilan, C = d.cloture;
  const passif = POSTES_PASSIF.filter((p3) => p3.cle !== "depot" || d.reprise.premierReel || cautionVisible());
  const ligne2 = (p3) => {
    const v0 = B[p3.cle], v1 = C[p3.cle], aide = bulleAide(p3.label, AIDE_POSTE[p3.cle]);
    return `<tr><th scope="row">${esc(p3.label)}&nbsp;${aide.html}<br><small class="note">2033-A, case ${p3.c}${p3.cle === "depot" ? ", avec le prêt" : ""}</small></th>
      <td class="num"><input class="nombre" inputmode="decimal" data-nombre aria-label="${esc(p3.label)} au 31/12/${n}" aria-describedby="${aide.id}" data-bind="reprise.bilan.${p3.cle}" value="${esc(nombrePourSaisie(v0 || null))}" placeholder="0"></td>
      ${cloture ? `<td class="num"><input class="nombre" inputmode="decimal" data-nombre aria-label="${esc(p3.label)} au 31/12/${d.annee}" data-bind="cloture.${p3.cle}" value="${esc(nombrePourSaisie(v1))}" placeholder="${esc(nombrePourSaisie(v0 || 0))}"></td>` : ""}</tr>`;
  };
  return `<div class="defile"><table class="grille postes-bilan"><thead><tr><th scope="col">Poste</th><th scope="col" class="num">Au 31/12/${n}</th>${cloture ? `<th scope="col" class="num">Au 31/12/${d.annee}</th>` : ""}</tr></thead>
    <tbody><tr class="sous-titre"><th colspan="${cloture ? 3 : 2}">À l'actif</th></tr>${POSTES_ACTIF.map((p3) => ligne2(p3)).join("")}
    <tr class="sous-titre"><th colspan="${cloture ? 3 : 2}">Au passif</th></tr>${passif.map((p3) => ligne2(p3)).join("")}</tbody></table></div>
    ${cloture ? `<p class="note">Dans la colonne ${d.annee}, une case vide veut dire « même montant qu'au 1er janvier ». Un loyer ou une facture réglés depuis ? Écrivez 0. Pour la banque, indiquez toujours le solde au 31/12 : il est en bas du relevé de décembre ${d.annee}. Pas de compte réservé à la location : écrivez 0.</p>
    <p class="note">Un loyer de décembre payé en janvier va en « loyers à recevoir » : il compte dans les recettes de ${d.annee}. De même, une facture de ${d.annee} payée l'an prochain va en « fournisseurs ».</p>` : ""}`;
}
function blocDeficits() {
  const d = store.dossier, N = d.annee;
  const liste4 = d.reprise.deficits || [];
  const montant5 = (a) => liste4.find((l) => l.annee === a)?.montant ?? null;
  const lettres = "ABCDEFGHIJ";
  const caseAvant = (a) => a === N - 1 ? "5NY" : `5G${lettres[a - (N - 11)]}`;
  const lignes4 = Array.from({ length: 10 }, (_, i) => N - 10 + i).map((a, i) => `<tr><th scope="row">Déficit de ${a}<br><small class="note">l'an dernier : case ${caseAvant(a)}, moins ce qui a été déduit</small></th>
    <td class="num"><input class="nombre" inputmode="decimal" data-nombre data-deficit="${a}" aria-label="Déficit de ${a} non encore déduit" value="${esc(nombrePourSaisie(montant5(a)))}" placeholder="0"></td>
    <td><small class="note">case 5G${lettres[i]} cette année</small></td></tr>`).join("");
  const vieux = liste4.filter((l) => l.annee < N - 10);
  return `<p class="encart"><strong>Tout est à zéro ? C'est normal.</strong> Si votre location a fait un bénéfice chaque année, vous n'avez aucun déficit à reporter : laissez tout vide et continuez.</p>
    <p>Un déficit se cherche sur la <strong>2042-C-PRO</strong> (Cerfa n° 11222), l'annexe de votre déclaration de revenus de l'an dernier, cases 5GA à 5GJ et 5NY. Il n'est pas dans le bilan de la liasse.</p>
    <details class="aide-annexe"><summary>Je ne trouve pas cette annexe</summary><p class="note">Sur impots.gouv.fr, espace particulier, ouvrez la déclaration de revenus de l'an dernier : l'annexe est dans le même document, après les premières pages. Elle n'y est pas ? Regardez la ligne 7 du formulaire 2031 de chacune de vos liasses, sur 10 ans. Bénéfice (7a) : rien à noter pour cette année-là. Déficit (7b) : notez-le sur la ligne de son année, moins ce qui a déjà été déduit depuis.</p>
      <p class="note">Attention : le résultat de votre location devait être reporté sur cette annexe. Si elle manque vraiment, demandez aux impôts s'il faut corriger la déclaration de l'an dernier.</p></details>
    <p class="note">Les déficits LMNP servent pendant 10 ans, sur vos seuls revenus de location meublée. Notez, année par année, ce qui n'a pas encore été déduit. Pour le savoir : regardez la case 5NA de la même page (5OA pour le déclarant 2). Vide : recopiez les déficits tels quels. Un bénéfice : retirez-le de vos déficits, en commençant par le plus ancien.</p>
    <div class="defile"><table class="grille deficits"><thead><tr><th scope="col">Année d'origine</th><th scope="col" class="num">Reste à déduire</th><th scope="col">Sur la déclaration ${N + 1}</th></tr></thead><tbody>${lignes4}</tbody></table></div>
    ${vieux.length ? `<p class="etat a_revoir"><span>Déficits de plus de 10 ans ignorés : ${vieux.map((l) => `${l.annee} (${euros(l.montant)})`).join(", ")}.</span></p>` : ""}
    ${!liste4.length && Number(d.reprise.deficit) > 0 ? `<p class="etat bloquant"><span>Ancien total sans année : ${euros(d.reprise.deficit)}. Ventilez-le par année ci-dessus.</span></p>` : ""}`;
}
function blocSuivis() {
  const N = store.dossier.annee, premier = store.dossier.reprise.premierReel;
  const suivi = (k2, label, ou, aide) => champR(k2, label, aide, premier ? "" : ou);
  return `<p class="encart toute-largeur">${premier ? "<strong>Laissez tout à zéro.</strong> C'est votre première année au réel : rien ne se reporte encore." : "<strong>Les deux premières cases sont souvent à zéro, c'est normal.</strong> La troisième se remplit presque toujours, dès que votre logement a été amorti."}</p>
    ${suivi("ard", "Amortissements mis de côté (art. 39 C)", "Où : la page « article 39 C » jointe à la liasse, ligne « amortissements restant à déduire ». Page absente ? Regardez la case 318 de la 2033-B, sur toutes vos liasses. Toujours vide : laissez à zéro. Un montant : additionnez les cases 318, puis retirez les amortissements déjà repris dans le détail de la case 350.", "L'amortissement ne peut pas créer de déficit. Ce qui dépasse est mis de côté et se déduit plus tard, sans limite de durée.")}
    ${suivi("alur", "Fonds travaux ALUR réintégré (cumul)", `Où : 2033-B, détail de la case 330, « fonds travaux ». Additionnez toutes vos années au réel jusqu'à ${N - 1}. Pas de copropriété, ou rien dans ce détail : laissez à zéro.`, "Vos cotisations au fonds de travaux de la copropriété. Elles se déduisent le jour où le syndic les utilise : retirez ce qui a déjà servi.")}
    ${suivi("pv", "Amortissements de l'immeuble déjà déduits (cumul depuis le début)", `Où : 2033-C, case 522 (constructions). Additionnez toutes vos années au réel jusqu'à ${N - 1}, sans la période au micro-BIC. Une année où la case 318 de la 2033-B est remplie : comptez seulement 522 × (254 − 318) ÷ 254.`, "Aucun effet sur l'impôt de cette année. Depuis 2025, ce cumul entre dans le calcul de la plus-value le jour où vous vendez : gardez-le exact.")}`;
}
function etatOuverture() {
  const v = resultat.valeurs, d = store.dossier;
  if (d.reprise.premierReel && !d.immos.length) return "";
  return `<div class="etat ${v.ouv_ok ? "pret" : "bloquant"}" id="etat-ouverture" role="status" tabindex="-1"><span>${v.ecart_ouv === 0 ? "Bilan d’ouverture équilibré." : v.ouv_ok ? `Bilan d’ouverture équilibré, à ${euros(Math.abs(v.ecart_ouv))} près : l’arrondi de la liasse précédente est absorbé dans le capital.` : `Écart de ${euros(v.ecart_ouv)} : l'actif (biens nets + autres postes d'actif) doit égaler le passif (capitaux propres + emprunt + autres dettes).`}</span></div>`;
}
var repriseAChoisir = () => {
  const { source, reprise: R } = store.dossier;
  return !source?.annee && typeof R.premierReel !== "boolean" && !(Number(R.brut) > 0);
};
function proposerReprise() {
  if (!vue3 && etape === 2 && repriseAChoisir() && !document.querySelector("dialog[open]")) $("#dlg-choix-reprise").showModal();
}
function choixReprise() {
  if (store.dossier.source?.annee || repriseAChoisir()) return "";
  return `<span class="note">${store.dossier.reprise.premierReel ? "Première année au réel" : `Vous recopiez votre liasse ${anneePrec()}`} <button type="button" class="lien-bouton" id="changer-reprise" aria-haspopup="dialog">Changer</button></span>`;
}
function vueReprise() {
  return entete2("Reprise de l'an dernier", "Recopiez les chiffres de votre liasse de l'an dernier. Si c'est votre première année au réel, cliquez sur « Commencer pas à pas ».", '<button type="button" class="bouton plein" id="ouvrir-reprise" aria-haspopup="dialog">Commencer pas à pas</button>') + `
  <section class="carte"><div class="carte-tete"><h2>Le bilan au 1er janvier</h2>${choixReprise()}</div><div class="carte-corps champs">${blocBilanPrincipal()}</div></section>
  <section class="carte"><div class="carte-tete"><h2>Autres postes du bilan</h2></div><div class="carte-corps">${blocAutresPostes()}</div></section>
  ${etatOuverture()}
  <section class="carte"><div class="carte-tete"><h2>Déficits non encore déduits, par année</h2></div><div class="carte-corps">${blocDeficits()}</div></section>
  <section class="carte"><div class="carte-tete"><h2>Ce qui se reporte d'une année sur l'autre</h2></div><div class="carte-corps champs">${blocSuivis()}</div></section>` + navigation();
}
var optsMiennes = (sel) => store.dossier.categoriesPerso?.length ? `<optgroup label="Vos catégories">${store.dossier.categoriesPerso.map((p3) => `<option value="${esc(valeurPerso(p3.id))}" ${valeurPerso(p3.id) === sel ? "selected" : ""}>${esc(p3.nom)}</option>`).join("")}</optgroup>` : "";
var optsCategorie = (sel) => `<option value="">Choisir…</option>${optsMiennes(sel)}` + ["produit", "charge", "fiscal", "immobilisation", "hors_resultat"].map((t) => {
  const lab = { produit: "Recettes", charge: "Dépenses", fiscal: "Fonds ALUR", immobilisation: "Achat amortissable", hors_resultat: "Hors résultat" }[t];
  return `<optgroup label="${lab}">` + CATEGORIES.filter((c) => c.type === t).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.label)}</option>`).join("") + "</optgroup>";
}).join("");
var penseBeteOuvert = null;
function rappelPenseBete(d) {
  const L = (d.penseBete || []).filter((x) => x.texte), reste = L.filter((x) => !x.fait).length, faits = L.length - reste;
  if (!L.length) return `<p class="pb-rappel pb-vide"><span class="pb-rappel-titre">Pense-bête</span> Notez ce qu'il ne faut pas oublier pour votre déclaration (taxe foncière, assurance, CFE…). <button type="button" class="lien-bouton" data-vue="pense-bete">Créer mon pense-bête</button></p>`;
  const ouvert = penseBeteOuvert ?? (reste > 0 && !window.matchMedia("(max-width: 760px)").matches);
  const info = (x) => {
    const n = lignesDuPoste(d, x.poste);
    return n ? `<span class="note">${n.n ? `${n.n} ligne${n.n > 1 ? "s" : ""} · ${euros(n.total, 2)}` : "aucune ligne"}</span>` : "";
  };
  return `<details class="pb-etape" id="pb-etape" ${ouvert ? "open" : ""}><summary><span class="pb-rappel-titre">Pense-bête</span> <span class="pb-etape-compte">${faits} sur ${L.length} coché${faits > 1 ? "s" : ""}${reste ? ` · ${reste} à faire` : " · tout est fait"}</span></summary>
    <ul class="pb-mini">${L.map((x) => `<li class="${x.fait ? "fait" : ""}"><label><input type="checkbox" data-pb-fait="${esc(x.id)}" ${x.fait ? "checked" : ""}> <span>${esc(x.texte)}</span></label>${info(x)}</li>`).join("")}</ul>
    <p class="pb-etape-lien"><button type="button" class="lien-bouton" data-vue="pense-bete">Modifier le pense-bête</button></p></details>`;
}
document.addEventListener("toggle", (e) => {
  if (e.target.id === "pb-etape") penseBeteOuvert = e.target.open;
}, true);
var filtresOuverts = false;
var menuColonne = null;
var defilementMenu = { col: null, haut: 0 };
var MOIS_NOMS3 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
var LIB_TRI = { date: ["Du plus ancien au plus récent", "Du plus récent au plus ancien"], libelle: ["De A à Z", "De Z à A"], poste: ["De A à Z", "De Z à A"], montant: ["Du plus petit au plus grand", "Du plus grand au plus petit"] };
var NOM_COL = { date: "Date", libelle: "Libellé", poste: "Catégorie", montant: "Montant", justif: "Justificatif" };
function titreColonne(col, f, postes) {
  const actif2 = { date: f.mois, libelle: f.texte, poste: f.postes.length || f.type, montant: f.min !== "" || f.max !== "", justif: f.justif }[col] || f.tri.replace("-", "") === col;
  const tri = LIB_TRI[col] ? `<p class="th-menu-titre">Trier</p>${LIB_TRI[col].map((t, i) => {
    const v = i ? `-${col}` : col;
    return `<button type="button" class="th-tri" data-tri="${v}" aria-pressed="${(f.tri || "date") === v}">${t}</button>`;
  }).join("")}` : "";
  const corps2 = {
    date: `<label class="th-menu-titre" for="fc-mois">Mois</label><select id="fc-mois"><option value="">Toute l'année</option>${MOIS_NOMS3.map((m, i) => {
      const v = String(i + 1).padStart(2, "0");
      return `<option value="${v}" ${f.mois === v ? "selected" : ""}>${m}</option>`;
    }).join("")}</select>`,
    libelle: `<label class="th-menu-titre" for="fc-texte">Chercher</label><input id="fc-texte" type="search" maxlength="100" value="${esc(f.texte)}" placeholder="Un mot du libellé">`,
    poste: `<p class="th-menu-titre">Type</p>${[["", "Toutes"], ["recettes", "Recettes"], ["depenses", "Dépenses"], ["amortissable", "Achats amortissables"], ["hors", "Hors résultat"]].map(([v, t]) => `<label><input type="radio" name="fc-type" value="${v}" ${f.type === v ? "checked" : ""}> ${t}</label>`).join("")}<p class="th-menu-titre">Catégories</p><p class="th-cases"><button type="button" class="lien-bouton" data-th-cases="tout">Tout sélectionner</button><button type="button" class="lien-bouton" data-th-cases="aucun">Effacer</button></p><div class="th-postes">${postes.map((p3, i) => `<label><input type="checkbox" name="fc-poste" id="fc-poste-${i}" value="${esc(p3)}" ${!f.postes.length || f.postes.includes(p3) ? "checked" : ""}> ${esc(p3)}</label>`).join("")}</div>`,
    montant: `<p class="th-menu-titre">Entre</p><div class="th-deux"><input id="fc-min" class="nombre" inputmode="decimal" aria-label="Montant minimum" placeholder="min." value="${esc(f.min === "" ? "" : nombrePourSaisie(f.min))}"><span>et</span><input id="fc-max" class="nombre" inputmode="decimal" aria-label="Montant maximum" placeholder="max." value="${esc(f.max === "" ? "" : nombrePourSaisie(f.max))}"></div>`,
    justif: `<p class="th-menu-titre">Afficher</p>${[["", "Toutes les lignes"], ["avec", "Avec justificatif"], ["sans", "Sans justificatif"]].map(([v, t]) => `<label><input type="radio" name="fc-justif" value="${v}" ${f.justif === v ? "checked" : ""}> ${t}</label>`).join("")}`
  }[col];
  return `<span class="th-nom">${NOM_COL[col]}</span><details class="th-f" data-col="${col}"${menuColonne === col ? " open" : ""}><summary class="th-f-bouton${actif2 ? " actif" : ""}" aria-label="Trier et filtrer la colonne ${NOM_COL[col]}${actif2 ? " (filtre actif)" : ""}"><span aria-hidden="true"></span></summary><div class="th-menu" popover="manual" role="group" aria-label="${NOM_COL[col]}">${tri}${corps2}<button type="button" class="lien-bouton th-effacer" data-th-effacer="${col}">Retirer ce filtre</button></div></details>`;
}
function vueJournal() {
  const d = store.dossier, v = resultat.valeurs;
  const SEUILS2 = regles(d.annee).seuils;
  const nomL = (l) => nomCategorieLigne(d, l), F2 = nettoyerFiltres(filtres);
  const lignes4 = trierJournal(d.journal, F2.tri, nomL);
  const toutes = lignes4.length;
  const visibles = filtrerJournal(lignes4, F2, nomL), aPlat = !!F2.tri, actifs = filtresActifs(F2);
  const postes = [...new Set(d.journal.map(nomL).filter(Boolean))].sort((x, y) => x.localeCompare(y, "fr"));
  const nbRevoir = d.journal.filter((l) => l.aRevoir === true).length;
  const plusieurs = d.logements.length > 1;
  const ligneTableau = (l) => {
    const p3 = `journal#${esc(l.id)}`;
    const hors = l.date && !l.date.startsWith(String(d.annee));
    return `<tr class="${[hors && "hors", l.aRevoir === true && "a-revoir"].filter(Boolean).join(" ")}">
      <td><input type="date" max="2099-12-31" aria-label="Date" data-bind="${p3}.date" value="${esc(l.date)}"></td>
      <td><input aria-label="Libellé" data-bind="${p3}.libelle" value="${esc(l.libelle)}"></td>
      <td><select aria-label="Catégorie" data-bind="${p3}.categorie">${optsCategorie(choixLigne(d, l))}</select></td>${plusieurs ? `
      <td><select aria-label="Logement" data-bind="${p3}.logement">${optsLogement(l.logement)}</select></td>` : ""}
      <td class="num"><input aria-label="Montant en euros" class="nombre" inputmode="decimal" data-nombre data-bind="${p3}.montant" value="${esc(nombrePourSaisie(l.montant))}"></td>
      <td class="justif"><div>${logoPiece(l)} ${boutonPieces(l)}<button type="button" class="bouton petit" data-action="j-preparer" data-ligne="${esc(l.id)}" aria-label="${etatPiece(l) === "joint" ? "Ajouter un autre justificatif à" : "Joindre un justificatif à"} ${esc(l.libelle)}">${etatPiece(l) === "joint" ? "+ Ajouter" : "Joindre"}</button></div></td>
      <td class="revoir-td"><label class="revoir-case" title="À revoir plus tard"><input type="checkbox" data-bind="${p3}.aRevoir" ${l.aRevoir === true ? "checked" : ""} aria-label="À revoir plus tard : ${esc(l.libelle || "cette ligne")}"><span aria-hidden="true">À revoir</span></label></td>
      <td><button type="button" class="bouton petit danger" data-suppr-journal="${esc(l.id)}" aria-label="Supprimer la ligne ${esc(l.libelle)}">✕</button></td></tr>`;
  };
  const G = regrouperMois(visibles, { tout: actifs }), colonnes3 = plusieurs ? 8 : 7, ferme = G.some((g) => !g.ouvert);
  const rows = aPlat ? `<tbody>${visibles.map(ligneTableau).join("")}</tbody>` : G.map((g) => `<tbody class="jt-mois${g.ouvert ? " ouvert" : ""}" data-mois="${esc(g.cle)}"><tr class="jt-mois-tr"><th colspan="${colonnes3}" scope="rowgroup"><button type="button" class="jt-mois-bouton" data-bascule-mois="${esc(g.cle)}" aria-expanded="${g.ouvert}"><span class="jl-mois-nom"><strong>${esc(g.nom)}</strong><small>${infosMois(g)}</small></span>${totauxMois(g)}</button></th></tr>${g.ouvert ? g.lignes.map(ligneTableau).join("") : ""}</tbody>`).join("");
  const sens = F2.tri.startsWith("-") ? 1 : 0, colTri = F2.tri.replace("-", "");
  const etatFiltre = actifs || aPlat ? `<p class="jl-etat-filtre" role="status">${actifs ? `Filtre actif : ${visibles.length} ligne${visibles.length > 1 ? "s" : ""} sur ${toutes}.` : ""}${aPlat ? ` Trié par ${NOM_COL[colTri].toLowerCase()} : ${LIB_TRI[colTri][sens].toLowerCase()}.` : ""} <button type="button" class="lien-bouton" id="jl-tout-effacer">${aPlat && !actifs ? "Revenir à l'ordre des dates" : "Tout effacer"}</button></p>` : "";
  const infoRevoir = `<label class="jl-revoir-info"><input type="checkbox" id="jl-case-revoir" ${F2.revoir ? "checked" : ""}> <span>Voir seulement les lignes <span class="revoir-marque">À revoir</span> (${nbRevoir})</span></label>`;
  const toutLarge = !aPlat && G.length > 1 && !actifs ? `<p class="jl-tout jt-tout"><button type="button" class="lien-bouton" id="jl-tout-large" data-ouvrir="${ferme}">${ferme ? "Tout déplier" : "Tout replier"}</button></p>` : "";
  return entete2("Recettes et dépenses", "Notez chaque loyer et chaque dépense liée au logement. Le montant est positif : c'est la catégorie qui dit si c'est une recette ou une dépense. Un moins devant : un remboursement, ou une caution rendue.", '<span class="entete-actions"><button type="button" class="bouton" id="import-releve">Importer un relevé bancaire</button><button type="button" class="bouton" id="rec-ajouter" data-action="recAjouter">+ Ajouter une récurrence</button><button type="button" class="bouton plein" id="ajout-journal">+ Nouvelle ligne</button></span>') + `
  ${rappelPenseBete(d)}
  <div class="tuiles">
    <div class="tuile"><p>Recettes</p><strong>${euros(v.p218 + v.p230)}</strong></div>
    <div class="tuile"><p>Charges (hors emprunt)</p><strong>${euros(v.c242 - v.assurance + v.c244)}</strong></div>
    <div class="tuile"><p>Mois de loyer</p><strong>${v.moisLoyer} / 12</strong></div>
    <div class="tuile"><p>Seuil LMP (${euros(SEUILS2.lmp)})</p><strong>${Math.round(v.recettes / SEUILS2.lmp * 100)} %</strong></div>
  </div>
  <section class="carte"><div class="carte-tete"><h2>Journal ${d.annee}</h2>${boutonDossier()}</div>
    ${toutes ? `<div class="carte-corps jl-filtres"><button type="button" class="bouton jl-filtrer" id="jl-filtrer" aria-expanded="${filtresOuverts}" aria-controls="filtres-journal">${filtresOuverts ? "Fermer la recherche" : "Rechercher ou filtrer"}</button><form class="champs filtres-journal${filtresOuverts || filtresActifs({ ...filtres, revoir: "" }) ? " ouverts" : ""}" id="filtres-journal" role="search" aria-label="Filtrer le journal">
      <div class="champ"><label for="f-rech">Rechercher</label><input id="f-rech" type="search" maxlength="100" placeholder="Libellé, fournisseur…" value="${esc(filtres.texte)}"></div>
      <div class="champ"><label for="f-type">Type</label><select id="f-type">${[["", "Tout"], ["recettes", "Recettes"], ["depenses", "Dépenses"], ["amortissable", "Achats amortissables"], ["hors", "Hors résultat"]].map(([v2, t]) => `<option value="${v2}" ${filtres.type === v2 ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="champ"><label for="f-mois">Mois</label><select id="f-mois"><option value="">Toute l'année</option>${["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"].map((m, i) => {
    const v2 = String(i + 1).padStart(2, "0");
    return `<option value="${v2}" ${filtres.mois === v2 ? "selected" : ""}>${m}</option>`;
  }).join("")}</select></div>
      <div class="champ"><label for="f-tri">Trier</label><select id="f-tri">${[["", "Par date, du plus ancien"], ["-date", "Par date, du plus récent"], ["libelle", "Libellé, de A à Z"], ["poste", "Catégorie, de A à Z"], ["montant", "Montant, du plus petit"], ["-montant", "Montant, du plus grand"]].map(([v2, t]) => `<option value="${v2}" ${F2.tri === v2 ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="champ"><label for="f-justif">Justificatif</label><select id="f-justif">${[["", "Tous"], ["avec", "Avec justificatif"], ["sans", "Sans justificatif"]].map(([v2, t]) => `<option value="${v2}" ${filtres.justif === v2 ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    </form></div>` : ""}
    ${toutes ? `<div class="jl-etats">${infoRevoir}${etatFiltre}</div>` : ""}
    ${toutes && !visibles.length ? '<p class="vide">Aucune ligne ne correspond à ces filtres.</p>' : ""}
    ${toutes ? `${visibles.length ? listeJournal(visibles, d, { tout: actifs, aPlat, libelle: (id) => id && libelleLogement(d, id) }) : ""}<div class="journal-large">${toutLarge}<div class="defile"><table class="grille journal${plusieurs ? " avec-logement" : ""}"><colgroup><col class="c-date"><col class="c-lib"><col class="c-cat">${plusieurs ? '<col class="c-log">' : ""}<col class="c-mt"><col><col class="c-rev"><col class="c-sup"></colgroup><thead><tr><th scope="col">${titreColonne("date", F2, postes)}</th><th scope="col">${titreColonne("libelle", F2, postes)}</th><th scope="col">${titreColonne("poste", F2, postes)}</th>${plusieurs ? '<th scope="col">Logement</th>' : ""}<th scope="col" class="num">${titreColonne("montant", F2, postes)}</th><th scope="col">${titreColonne("justif", F2, postes)}</th><th scope="col"><span class="sr-only">À revoir plus tard</span></th><th scope="col"><span class="sr-only">Supprimer</span></th></tr></thead>${rows}</table></div></div>` : toutes ? "" : `<p class="vide">Aucune ligne pour l'instant. Cliquez sur « + Nouvelle ligne » : pour les loyers, choisissez Recette puis Loyer, et créez les 12 mois d'un coup.</p>`}
  </section>` + navigation();
}
function questionPret() {
  const d = store.dossier, c156 = d.reprise.premierReel !== true && Number(d.reprise.emprunt) > 0;
  if (!pretADemander(d)) return "";
  return `<section class="carte"><div class="carte-corps"><fieldset class="choix"><legend>Avez-vous un prêt pour ce logement ?</legend>
      <label><input type="radio" name="pret" data-bind="emprunt.aucun" value="false" ${d.emprunt.aucun === false ? "checked" : ""}> Oui</label>
      <label><input type="radio" name="pret" data-bind="emprunt.aucun" value="true" ${d.emprunt.aucun === true ? "checked" : ""}> Non</label>
    </fieldset>
    ${d.emprunt.aucun === true && c156 ? `<p class="aide">${aUnEmprunt(d) ? `Pourtant, la case 156 de votre liasse indique ${euros(d.reprise.emprunt)} : c'est trop pour une simple caution. Relisez-la à l'étape 2, ou répondez Oui.` : `C'est noté. Les ${euros(d.reprise.emprunt)} de la case 156 sont donc comptés comme la caution de votre locataire. Passez à l'étape 5.`}</p>` : d.emprunt.aucun === true ? `<p class="aide">C'est noté : vous n'avez rien à remplir ici, passez à l'étape 5.</p>` : ""}
    ${d.emprunt.aucun === false && !c156 ? `<p class="aide">Prêt déjà en cours au 1er janvier ${d.annee} : indiquez le capital restant dû à l'étape 2. Prêt obtenu en ${d.annee} : indiquez le montant débloqué ci-dessous.</p>` : ""}
    </div></section>`;
}
function questionAssurance() {
  const d = store.dossier, v = resultat.valeurs, ou = d.emprunt.ouAssurance, part = v.totCat.assurance_pret;
  if (d.emprunt.aucun === true && !v.capRemb && !v.assurance) return "";
  const choix2 = [["banque", "Dans le tableau de ma banque", "Le tableau a une colonne « Assurance »."], ["part", "Payée à part, à un assureur", "Elle n'est pas dans le tableau : elle va dans vos dépenses."], ["deux", "Les deux", "Plusieurs prêts ou plusieurs assureurs."], ["non", "Je n'ai pas d'assurance", "Rien à remplir."]];
  const suite2 = ou === "part" || ou === "deux" ? `<p class="aide">${part ? `<strong>C'est bon : ${euros(part, 2)} dans vos dépenses de ${d.annee}.</strong> Un autre prélèvement ? Ajoutez-le ici.` : "Ajoutez-la maintenant : l'échéancier de l'assureur donne le montant et les dates."}</p>
      <p class="j-boutons"><button type="button" class="bouton${part ? "" : " plein"}" data-action="recAssurancePret">Même montant chaque mois</button> <button type="button" class="bouton" id="ligne-assurance">Un seul paiement</button></p>` : ou === "non" ? `<p class="aide">C'est noté : aucune assurance à déduire.</p>` : "";
  const double = v.assurance && (ou === "part" || ou === "non") ? `<p class="etat a_revoir"><span>Il reste ${euros(v.assurance, 2)} dans la colonne « Assurance » du tableau ci-dessous. ${ou === "part" ? "Pour ne pas la compter deux fois, videz cette colonne." : "Videz-la, ou changez votre réponse."}</span></p>` : "";
  return `<section class="carte"><div class="carte-corps"><fieldset class="choix choix-large"><legend>Où est l'assurance de votre prêt ?</legend>
      ${choix2.map(([x, t, a]) => `<label><input type="radio" name="ou-assurance" data-bind="emprunt.ouAssurance" value="${x}" ${ou === x ? "checked" : ""}> <span>${t}<small>${a}</small></span></label>`).join("")}
    </fieldset>${suite2}${double}</div></section>`;
}
function vueEmprunt() {
  const d = store.dossier, v = resultat.valeurs;
  const MOIS8 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const K = v.caution, repris = v.emprunt_ouv;
  let crd = repris + (Number(d.emprunt.nouveau) || 0);
  const avecAss = !["part", "non"].includes(d.emprunt.ouAssurance) || !!v.assurance;
  const rows = d.emprunt.mois.map((m, i) => {
    crd -= Number(m.capital) || 0;
    const c = (k2, lab) => `<td class="num"><input class="nombre" inputmode="decimal" aria-label="${lab} — ${MOIS8[i]}" data-nombre data-bind="emprunt.mois.${i}.${k2}" value="${esc(nombrePourSaisie(m[k2]))}"></td>`;
    return `<tr><th scope="row">${MOIS8[i]}</th>${c("capital", "Capital remboursé")}${c("interets", "Intérêts")}${avecAss ? c("assurance", "Assurance emprunteur") : ""}<td class="num">${euros(crd, 2)}</td></tr>`;
  }).join("");
  return entete2("L'emprunt", "Le tableau d'amortissement de votre banque suffit : ajoutez le fichier, l'appli le lit. Seuls les intérêts et l'assurance sont des charges : le capital remboursé n'en est pas une.") + `
  ${questionPret()}
  ${questionAssurance()}
  <section class="carte"><div class="carte-tete"><h2>Emprunt au 1er janvier ${d.annee}</h2></div><div class="carte-corps champs">
    <p class="aide">Capital restant dû repris de l'an dernier : <strong>${euros(repris, 2)}</strong> (étape 2${K.etat === "deduite" ? `, case 156 moins ${euros(K.montant, 2)} de caution rendue` : ""}).</p>
    ${champ("emprunt.nouveau", `Emprunt débloqué en ${d.annee} (€)`, d.emprunt.nouveau, { nombre: true, aide: "Le montant versé par la banque pour l'achat du logement ou des travaux.", ou: `Où : votre offre de prêt, ou le relevé de compte du jour du versement. Pas de nouveau prêt en ${d.annee} : laissez vide.` })}
  </div></section>
  <section class="carte"><div class="carte-tete"><h2>Tableau d'amortissement ${d.annee}</h2><button type="button" class="bouton plein" id="coller-emprunt" aria-haspopup="dialog">Ajouter le tableau de la banque</button></div>
  <p class="aide carte-corps emp-astuce"><strong>Où : sur le site ou l'appli de votre banque</strong>, rubrique « Prêts » ou « Crédits », document « Tableau d'amortissement » ou « Échéancier ». Introuvable ? Demandez-le à votre conseiller. Choisissez ensuite le fichier (PDF, Excel ou CSV) : les 12 mois se remplissent, avec le capital restant dû et le capital à rembourser l'an prochain. Vous pouvez aussi tout saisir à la main ; un mois sans capital remboursé ? Écrivez 0. Pas de colonne « Assurance » dans votre tableau ? Répondez à la question au-dessus.</p>
  <div class="defile"><table class="grille prets"><thead><tr><th scope="col">Mois</th><th scope="col" class="num">Capital remboursé</th><th scope="col" class="num">Intérêts</th>${avecAss ? '<th scope="col" class="num">Assurance emprunteur</th>' : ""}<th scope="col" class="num">Capital restant dû</th></tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td>Total</td><td class="num">${euros(v.capRemb, 2)}</td><td class="num">${euros(v.interets, 2)}</td>${avecAss ? `<td class="num">${euros(v.assurance, 2)}</td>` : ""}<td class="num">${euros(v.crdCalcule, 2)}</td></tr></tfoot></table></div></section>
  <section class="carte"><div class="carte-tete"><h2>Contrôle de fin d'année</h2></div><div class="carte-corps champs">
    ${champ("emprunt.crdBanque", "Capital restant dû au 31/12 selon la banque (€)", d.emprunt.crdBanque, { nombre: true, aide: "Pour vérifier que les 12 lignes sont justes.", ou: `Où : tableau de la banque, colonne « Capital restant dû », ligne de décembre ${d.annee}, une fois l'échéance payée. Prêt fini : écrivez 0.` })}
    ${champ("foyer.rembN1", "Capital à rembourser l'an prochain (€)", d.foyer.rembN1, { nombre: true, aide: "Sert à la case 195 du bilan.", ou: `Où : tableau de la banque, colonne « Capital » ou « Capital amorti ». Additionnez les 12 lignes de ${d.annee + 1}. Pas de prêt, ou prêt fini : écrivez 0. Avec le fichier de la banque, c'est rempli tout seul.` })}
  </div></section>` + navigation();
}
function vueImmos() {
  const d = store.dossier;
  const immos = calculerImmos(d);
  const v = resultat.valeurs;
  return entete2("Biens amortis", "Le logement, les gros travaux et les meubles de plus de 500 € ne sont pas des charges : leur prix se déduit par morceaux, chaque année, sur leur durée d'utilisation. C'est l'amortissement.") + `
  <div class="tuiles">
    <div class="tuile"><p>Amortissements de l'année</p><strong>${euros(v.c254)}</strong></div>
    <div class="tuile"><p>Déduits cette année</p><strong>${euros(v.dot_ded)}</strong></div>
    <div class="tuile"><p>Mis de côté (39 C)</p><strong>${euros(v.r318)}</strong></div>
  </div>
  ${encartBudget()}
  <section class="carte"><div class="carte-tete"><h2>Vos biens</h2><button type="button" class="bouton plein" id="ajout-immo">+ Ajouter un bien</button></div>
  <div class="carte-corps">${immos.length ? cartesBiens(immos, d, { libelle: (id) => libelleLogement(d, id) }) + totalBiens([["Valeur totale", v.brut_fin], ["Déjà amorti au 1er janvier", v.amo_deb], [`Amorti en ${d.annee}`, v.c254], ["Reste (valeur nette)", v.imm_net]]) : `<p class="vide">Aucun bien pour l'instant. Ajoutez le terrain, le logement (en une ou plusieurs parties), puis les meubles.</p>`}</div>
  </section>
  ${questionsBiens(d.annee)}` + navigation();
}
function encartBudget() {
  const c = resultat.controles.find((x) => x.titre === "Budget 2027" && x.niveau === "verifier");
  return c ? `<div class="encart jaune"><h3>${esc(c.titre)}</h3><p>${esc(c.detail)}</p></div>` : "";
}
function boutonControle(c) {
  if (c.niveau === "ok") return "<span></span>";
  const t = cibleControle(c, store.dossier, resultat);
  if (t.vue === "reglages") return '<button type="button" class="bouton petit" data-vue="reglages">Ouvrir Locataire et bail</button>';
  const ecran = t.vue && MODULES.find((m) => m.id === t.vue);
  if (ecran) return `<button type="button" class="bouton petit" data-vue="${ecran.id}">Ouvrir ${esc(ecran.titre)}</button>`;
  if (t.sel || t.ouvrir) return `<button type="button" class="bouton petit" data-voir="${resultat.controles.indexOf(c)}" aria-label="${esc(libelleVoir(t))} : ${esc(c.titre)}">${libelleVoir(t)}</button>`;
  return t.etape === 6 ? "<span></span>" : `<button type="button" class="bouton petit" data-etape="${t.etape}">Aller à l'étape ${t.etape}</button>`;
}
var libelleVoir = (t) => t.ouvrir ? "Répondre" : !t.sel ? `Aller à l'étape ${t.etape}` : /^#ajout-/.test(t.sel[0]) ? "Y aller" : t.sel.length > 1 ? "Voir les cases" : "Voir la case";
var surbrillance = [];
function marquerCases() {
  document.querySelectorAll(".a-voir").forEach((x) => x.classList.remove("a-voir"));
  let premiere = null;
  for (const sel of surbrillance) for (const el3 of document.querySelectorAll(sel)) {
    const cadre = el3.type === "radio" ? el3.closest("fieldset") : el3;
    cadre.classList.add("a-voir");
    const j = /^journal#(.+)\.\w+$/.exec(el3.dataset.bind || "");
    if (j) document.querySelector(`[data-jl="${CSS.escape(j[1])}"]`)?.classList.add("a-voir");
    premiere = premiere || { el: el3, cadre };
  }
  return premiere;
}
function montrerCase(t) {
  document.querySelectorAll("dialog[open]").forEach((x) => x.close());
  if (t.vue) return allerA(t.vue);
  if (t.logement) logementActif = t.logement;
  if (t.etape === 5) ouvrirTousLesMois(store.dossier.journal);
  if (t.etape === 5) filtres = { ...FILTRES_VIDES };
  allerA(t.etape);
  if (t.ouvrir === "reprise") {
    if (!$("#dlg-choix-reprise").open) $("#dlg-choix-reprise").showModal();
    return;
  }
  surbrillance = t.sel || [];
  if (t.bien) ouvrirBien(t.bien, { sortie: /\.(sortie|prixSortie)"\]$/.test(t.sel[0]) });
  let p3 = marquerCases();
  if (!p3) return;
  const ligne2 = !p3.el.getClientRects().length && /^journal#(.+)\.\w+$/.exec(p3.el.dataset.bind || "");
  if (ligne2) {
    ouvrirLigne(ligne2[1]);
    const el3 = $("#dlg-jl").querySelector(`[data-bind="${CSS.escape(p3.el.dataset.bind)}"]`);
    if (!el3) return;
    p3 = { el: el3, cadre: el3 };
  }
  p3.cadre.scrollIntoView({ block: "center" });
  p3.el.focus({ preventScroll: true });
}
function vueControles() {
  const etat6 = etatDossier(resultat.controles);
  const libelle = { pret: "Prêt à déclarer", a_revoir: "À revoir", bloquant: "À corriger" }[etat6];
  const ordre = { alerte: 0, verifier: 1, ok: 2 };
  const cs2 = [...resultat.controles].sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);
  const nb2 = (n) => resultat.controles.filter((c) => c.niveau === n).length;
  return entete2("Vérifications", "L'appli relit tout votre dossier. Corrigez les alertes avant de déclarer. Relisez les points « à vérifier » : ils peuvent être normaux.") + `
  <div class="etat ${etat6}"><span class="gros">${libelle}</span><span>${[[nb2("alerte"), "alerte à corriger", "alertes à corriger"], [nb2("verifier"), "point à vérifier", "points à vérifier"], [nb2("ok"), "contrôle bon", "contrôles bons"]].filter(([n]) => n).map(([n, s3, p3]) => `${n} ${n > 1 ? p3 : s3}`).join(", ")}</span></div>
  <section class="carte">${cs2.map((c) => `<div class="controle"><span class="niveau ${c.niveau}">${{ ok: "OK", verifier: "À vérifier", alerte: "Alerte" }[c.niveau]}</span>
    <div><strong>${esc(c.titre)}</strong><p>${esc(c.detail)}</p></div>
    ${boutonControle(c)}</div>`).join("")}</section>` + navigation();
}
function blocDetailLogements() {
  const d = store.dossier;
  if (d.logements.length < 2) return "";
  const det = detailParLogement(d, resultat);
  return `<section class="carte"><div class="carte-tete"><h2>Détail par logement</h2><span class="note">Pour votre suivi : la liasse additionne tout</span></div>
    <div class="defile"><table class="grille par-logement"><thead><tr><th scope="col">Logement</th><th scope="col" class="num">Recettes</th><th scope="col" class="num">Dépenses</th><th scope="col" class="num">Amortissements</th><th scope="col" class="num">Solde</th></tr></thead>
    <tbody>${det.map((x) => `<tr><th scope="row">${esc(x.libelle)}</th><td class="num">${euros(x.recettes)}</td><td class="num">${euros(x.depenses)}</td><td class="num">${euros(x.dotations)}</td><td class="num">${euros(x.solde)}</td></tr>`).join("")}</tbody></table></div>
    <p class="note carte-corps">Les intérêts et l'assurance de l'emprunt (étape 4), les variations du bilan et les reports fiscaux restent communs : le total des soldes n'est donc pas le résultat de la liasse.</p></section>`;
}
var venteOuverte = venteActive(VENTE);
if (venteOuverte) {
  const a = $("#lien-renoncer");
  a.href = adresseRenoncer(VENTE);
  a.parentElement.hidden = false;
}
var construireAcces = (achetes, reste = {}) => ({
  ouvert: !estPayant(VENTE, "declaration") || achetes.includes("declaration"),
  quittances: !estPayant(VENTE, "quittances") || achetes.includes("quittances"),
  reference: "",
  raison: "",
  ...reste
});
var acces2 = construireAcces([]);
var cleAcces = null;
function majAcces() {
  if (!venteOuverte) return;
  const { bien, annee, licences = [] } = store.dossier;
  const cle3 = JSON.stringify([bien.siret, annee, licences]);
  if (cle3 === cleAcces) return;
  cleAcces = cle3;
  acces2 = construireAcces([]);
  Promise.all([reference(bien.siret, annee), ...licences.map((c) => verifierCode(c, { siret: bien.siret, annee, vente: VENTE }))]).then(([ref, ...codes]) => {
    if (cle3 !== cleAcces) return;
    acces2 = construireAcces(codes.flatMap((v) => v.ok ? v.produits : []), { reference: ref, raison: codes.some((v) => v.ok) ? "" : codes.at(-1)?.raison || "" });
    rendre2();
  }, () => {
    if (cle3 !== cleAcces) return;
    acces2 = construireAcces([], { raison: "Ce navigateur ne permet pas de vérifier un code. Ouvrez l'appli dans une version récente de Chrome, Edge, Firefox ou Safari." });
    rendre2();
  });
}
function blocDeblocage(produit = "declaration") {
  const d = store.dossier, P = VENTE.produits, prix = esc(prixDuJour(P[produit])), offre = phraseLancement(P[produit]);
  const declaration = produit === "declaration";
  const pret2 = !declaration || etapeFaite2(6, resultat);
  const titre = declaration ? `Débloquer la déclaration ${esc(d.annee)}` : `Option Quittances ${esc(d.annee)}`;
  const texte3 = declaration ? `Vous voyez un aperçu : le formulaire ${esc(FORMULAIRE_EXEMPLE)} est complet, les montants des autres sont cachés. Pour ${prix} €, vous avez toutes les cases, les PDF et le FEC de cette année. Vous pouvez corriger et réimprimer autant de fois que vous voulez.` : `Pour ${prix} €, l'option ouvre toutes les quittances de l'année ${esc(d.annee)} : les loyers à confirmer, la quittance en PDF, l'envoi au locataire et le suivi des envois.`;
  const suite2 = !acces2.reference ? acces2.raison ? "" : `<p>Le code est lié à votre SIRET : indiquez-le d'abord. <button type="button" class="bouton petit" data-etape="1">Aller à l'étape 1</button></p>` : !enVente(VENTE, produit, d.annee) ? `<p><strong>La déclaration ${esc(d.annee)} n'est pas encore en vente.</strong> Elle le sera quand les formulaires officiels de l'année seront parus et vérifiés dans l'appli. En attendant, vous pouvez tout saisir.</p>` : !pret2 ? `<p>Pas encore terminé : ${esc(etapesOuvertes())}. Finissez avant de payer : vous achetez une déclaration prête à déposer. <button type="button" class="bouton petit" data-etape="6">Voir les vérifications</button></p>` : `<p>Référence de votre dossier : <strong class="ref-licence">${esc(afficherReference(acces2.reference))}</strong></p>
      <p class="boutons"><a class="bouton plein" href="${esc(adressePaiement(VENTE, acces2.reference, d.annee, produit))}" target="_blank" rel="noopener noreferrer">Payer ${prix} €</a></p>
      ${offre ? `<p class="note">${esc(offre)}</p>` : ""}
      <p class="aide">La page de paiement reçoit cette référence, calculée à partir de votre SIRET, et l'année. Jamais vos chiffres.${declaration && estPayant(VENTE, "quittances") && enVente(VENTE, "quittances", d.annee) && !acces2.quittances ? ` Vous pourrez y ajouter l'option Quittances (${esc(prixDuJour(P.quittances))} €).` : ""}</p>`;
  return `<section class="carte deblocage" aria-labelledby="t-deblocage"><div class="carte-tete"><h2 id="t-deblocage">${titre}</h2></div>
    <div class="carte-corps"><p>${texte3}</p>
    ${suite2}
    <form id="form-licence" class="form-licence"><label for="licence-code">Votre code</label>
      <div class="ligne-licence champ"><input type="text" id="licence-code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="LMNP1.…" ${acces2.raison ? 'aria-invalid="true" aria-describedby="licence-message"' : ""}><button type="submit" class="bouton">Débloquer</button></div>
      <p class="licence-message" id="licence-message" role="status">${esc(acces2.raison)}</p></form>
    <p><a href="${esc(adresseCodePerdu(VENTE))}" target="_blank" rel="noopener noreferrer">J'ai perdu mon code</a></p></div></section>`;
}
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "form-licence") return;
  e.preventDefault();
  const colles = lireCodes($("#licence-code").value);
  const { bien, annee } = store.dossier;
  const generation2 = store.generation;
  const verifier2 = (c) => verifierCode(c, { siret: bien.siret, annee, vente: VENTE });
  const [lus, gardes] = await Promise.all([Promise.all(colles.map(verifier2)), Promise.all(store.dossier.licences.map(async (c) => [c, await verifier2(c)]))]);
  if (generation2 !== store.generation || bien.siret !== store.dossier.bien.siret || annee !== store.dossier.annee) return;
  const L = store.dossier.licences;
  const bons = colles.filter((_, i) => lus[i].ok), nouveaux = bons.filter((c) => !L.includes(c));
  if (!nouveaux.length) {
    const m = $("#licence-message");
    if (m) m.textContent = bons.length ? "Ce code est déjà enregistré dans votre dossier." : lus[0].raison;
    $("#licence-code")?.setAttribute("aria-invalid", "true");
    return;
  }
  const etat6 = new Map(gardes);
  const valables = L.filter((c) => {
    const v = etat6.get(c);
    return !v || v.ok || v.authentique;
  });
  const utiles = valables.filter((c) => etat6.get(c)?.ok !== false), autres = valables.filter((c) => !utiles.includes(c));
  const place = Math.max(0, MAX_CODES - utiles.length - nouveaux.length);
  store.dossier.licences = [...place ? autres.slice(-place) : [], ...utiles, ...nouveaux].slice(-MAX_CODES);
  changer();
  const ouverts2 = [...new Set(lus.filter((v, i) => nouveaux.includes(colles[i])).flatMap((v) => v.produits))];
  const reste = colles.length - bons.length;
  toast(`Débloqué pour ${annee} : ${ouverts2.map((p3) => VENTE.produits[p3].nom).join(", ")}. ${nouveaux.length > 1 ? "Les codes sont gardés" : "Le code est gardé"} dans votre dossier : enregistrez-le.${reste ? ` ${reste > 1 ? `${reste} autres codes collés ne sont` : "Un autre code collé n'est"} pas pour ce dossier : à coller dans le dossier de son année et de son SIRET.` : ""}`, { duree: reste ? 1e4 : 6e3 });
});
function vueLiasse() {
  const d = store.dossier;
  const forms = [...new Set(resultat.liasse.map((l) => l.form))];
  if (!forms.includes(ongletLiasse)) ongletLiasse = forms[0];
  const lignes4 = resultat.liasse.filter((l) => l.form === ongletLiasse);
  const faites = resultat.liasse.filter((l) => caseFaite(d, l)).length;
  const changees = resultat.liasse.filter((l) => caseChangee(d, l));
  const etat6 = etatDossier(resultat.controles);
  const v = resultat.valeurs;
  const masque = !acces2.ouvert && ongletLiasse !== FORMULAIRE_EXEMPLE;
  const val2 = (x) => masque ? "•••" : typeof x === "number" ? new Intl.NumberFormat("fr-FR").format(x) : esc(x);
  return entete2("Liasse à recopier", "Suivez le guide ci-dessous et recopiez chaque case sur impots.gouv.fr. Une case à 0 reste vide. Cochez au fur et à mesure.") + `
  ${etat6 === "bloquant" ? `<div class="etat bloquant"><span>Il reste des alertes : corrigez-les à l'étape 6 avant de déclarer.</span></div>` : etapeFaite2(6, resultat) ? "" : `<div class="etat a_revoir"><span>Pas encore terminé : ${esc(etapesOuvertes())}. À finir avant de déclarer.</span></div>`}
  ${encartBudget()}
  ${changees.length ? `<div class="etat a_revoir" role="status"><span>${pl(changees.length, "case a changé", "cases ont changé")} depuis que vous ${changees.length > 1 ? "les avez recopiées" : "l'avez recopiée"} (${[...new Set(changees.map((l) => l.form))].map(esc).join(", ")}) : corrigez sur impots.gouv.fr, puis recochez.</span></div>` : ""}
  <div class="tuiles">
    <div class="tuile"><p>Résultat comptable</p><strong>${euros(v.r310)}</strong></div>
    <div class="tuile"><p>Résultat fiscal</p><strong>${v.rf < 0 ? "Déficit " + euros(-v.rf) : euros(v.rf)}</strong></div>
    <div class="tuile"><p>Cases recopiées</p><strong>${faites} sur ${resultat.liasse.length}</strong></div>
  </div>
  ${acces2.ouvert ? "" : blocDeblocage()}
  ${blocDetailLogements()}
  ${guideDepot(d, resultat, { masque: !acces2.ouvert })}
  <div class="onglets" role="tablist" aria-label="Formulaires">${forms.map((f) => `<button type="button" role="tab" aria-selected="${f === ongletLiasse}" data-onglet="${esc(f)}">${esc(f)}</button>`).join("")}</div>
  <section class="carte" role="tabpanel" aria-label="${esc(ongletLiasse)}"><div class="defile"><table class="grille liasse"><thead><tr><th scope="col">Fait</th><th scope="col">Case</th><th scope="col">Libellé du formulaire</th><th scope="col" class="num">À saisir</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>
  ${lignes4.map((l) => {
    const k2 = cleLiasse(l), ok = caseFaite(d, l), avant = caseChangee(d, l) && !masque ? d.liasseFaites[k2] : "";
    return `<tr class="${ok ? "fait" : ""}"><td><input type="checkbox" data-liasse="${esc(k2)}" ${ok ? "checked" : ""} aria-label="Case ${esc(l.case)} recopiée"></td><td class="case-num">${esc(l.case)}</td><td>${esc(l.label.replace(" — ", " : "))}</td><td class="valeur">${val2(l.valeur)}${Number.isFinite(l.valeur) && !masque ? `<button type="button" class="bouton petit btn-copie" data-copie="${l.valeur}" aria-label="Copier ${esc(l.case)} : ${val2(l.valeur)}">Copier</button>` : ""}</td><td class="note">${esc(masque ? String(l.aide).replace(/[-−]?\d[\d\s]*(,\d+)?\s?€/g, "••• €") : l.aide)}${avant ? `<br><strong>Montant changé : vous aviez recopié ${esc(avant)}.</strong>` : ""}</td></tr>`;
  }).join("")}
  </tbody></table></div></section>
  <section class="carte fec-carte"><div class="carte-tete"><h2>Fichier des écritures comptables (FEC)</h2>${acces2.ouvert ? '<button type="button" class="bouton" id="telecharger-fec">Télécharger le FEC</button>' : '<span class="note">Après le paiement</span>'}</div>
    <p class="aide carte-corps">C'est votre comptabilité au format officiel. Gardez-le avec votre liasse : l'administration peut le demander en cas de contrôle. Il ne s'envoie pas avec la déclaration.</p>
    <div class="carte-corps fec-message" id="fec-message" role="status" hidden></div></section>
  <div class="navigation nav-bas"><button type="button" class="bouton" data-etape="6">Vérifications</button>${acces2.ouvert ? '<button type="button" class="bouton plein" data-vue="formulaires">La liasse en PDF</button>' : ""}</div>`;
}
function telechargerFEC() {
  if (!acces2.ouvert) return;
  const zone2 = $("#fec-message");
  let f;
  const dire3 = (titre, liste4, classe) => {
    zone2.hidden = false;
    zone2.className = `carte-corps fec-message ${classe}`;
    zone2.replaceChildren();
    const p3 = document.createElement("p");
    p3.textContent = titre;
    zone2.append(p3);
    if (liste4.length) {
      const ul = document.createElement("ul");
      for (const x of liste4) {
        const li = document.createElement("li");
        li.textContent = x;
        ul.append(li);
      }
      zone2.append(ul);
    }
  };
  try {
    f = genererFEC(store.dossier);
  } catch (e) {
    console.error(e);
    return dire3("Le FEC n'a pas pu être produit : une incohérence a été détectée dans le dossier. Rien n'a été téléchargé ; signalez-nous ce dossier.", [], "encart jaune");
  }
  if (!f.ok) return dire3("Le FEC n'est pas encore prêt :", f.erreurs, "encart jaune");
  const url = URL.createObjectURL(new Blob([f.texte], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = f.nomFichier;
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4e3);
  dire3(`FEC téléchargé : ${f.nomFichier} (${f.ecritures.length} écritures). Ses totaux correspondent à votre liasse.`, f.avertissements, "encart");
}
var VUES = [null, vueBien, vueReprise, vueImmos, vueEmprunt, vueJournal, vueControles, vueLiasse];
function bordsTableau(z) {
  const reste = z.scrollWidth - z.clientWidth - z.scrollLeft;
  z.classList.toggle("large", z.scrollWidth - z.clientWidth > 2);
  z.classList.toggle("suite", reste > 2);
  z.classList.toggle("glisse", z.scrollLeft > 2);
}
document.addEventListener("scroll", (e) => {
  if (e.target.classList?.contains("defile")) bordsTableau(e.target);
}, { capture: true, passive: true });
var tailles = new ResizeObserver((L) => {
  for (const x of L) bordsTableau(x.target);
});
var nouveauxTableaux = () => document.querySelectorAll(".defile:not([data-suivi])").forEach((z) => {
  z.dataset.suivi = "1";
  tailles.observe(z);
});
new MutationObserver(nouveauxTableaux).observe(document.body, { childList: true, subtree: true });
typographie();
var OUTILS_BOITE = [
  ["quittances", "Quittances", "Locataire, bail, quittances"],
  ["recurrences", "Récurrences", "Ce qui revient chaque mois"],
  ["justificatifs", "Justificatifs", "Factures et quittances"],
  ["annee", "Année suivante", "Reprise des soldes"],
  ["categories", "Catégories", "Aide-mémoire du journal"],
  ["pense-bete", "Pense-bête", "Ce qu'il ne faut pas oublier"]
];
var RETOUR = '<button type="button" class="fil-retour" data-vue="accueil"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg><span>Tableau de bord</span></button>';
function filOutils(mod) {
  const boutons = OUTILS_BOITE.map(([id, t]) => `<button type="button" class="fil-outil${id === mod.id ? " ici" : ""}" data-vue="${id}" ${id === mod.id ? 'aria-current="page"' : ""}>${esc(t)}</button>`).join("");
  return `<div class="m-accueil fil-accueil"><nav class="fil heros fil-des-outils" aria-label="Outils">${RETOUR}
    <div class="fil-outils" role="group" aria-label="Les outils">${boutons}</div>
    <details class="fil-outils-tel"><summary><span class="sr-only">Changer d'outil. Vous êtes dans </span><span class="fil-tel-nom">${esc(mod.titre)}</span></summary><div class="fil-outils-liste">${boutons}</div></details></nav></div>`;
}
function filEtapes(mod) {
  if (mod && OUTILS_BOITE.some(([id]) => id === mod.id)) return filOutils(mod);
  const n = mod ? 7 : etape;
  const lignes4 = ETAPES2.map((e) => {
    const faite = etapeFaite2(e.n, resultat);
    return `<button type="button" class="fil-etape${e.n === n ? " ici" : ""}${faite ? " faite" : ""}" data-etape="${e.n}" ${e.n === n ? 'aria-current="step"' : ""}><span class="fil-etape-n" aria-hidden="true">${e.n}</span><span>${esc(e.titre)}</span>${faite ? '<span class="fil-etape-ok">Fait</span>' : ""}</button>`;
  }).join("");
  const tel = `<details class="fil-outils-tel"><summary><span class="fil-tel-nom">Étape ${n} sur 7<span class="fil-tel-titre"> · ${esc(ETAPES2[n - 1].titre)}</span></span><span class="sr-only">, choisir une autre étape</span></summary><div class="fil-etapes-liste">${lignes4}</div></details>
    <div class="fil-traits" aria-hidden="true">${ETAPES2.map((e) => `<i class="${e.n === n ? "ici" : ""}${etapeFaite2(e.n, resultat) ? " faite" : ""}"></i>`).join("")}</div>`;
  const suite2 = mod ? `<button type="button" class="bouton citron fil-suivant" data-etape="7">Retour à l'étape 7</button>` : etape < 7 ? `<button type="button" class="bouton citron fil-suivant" data-suivante="${etape + 1}" ${etapeFaite2(etape, resultat) ? `aria-label="Étape suivante : ${esc(ETAPES2[etape].titre)}">Étape suivante` : ">Valider cette étape"}</button>` : acces2.ouvert ? '<button type="button" class="bouton citron fil-suivant" data-vue="formulaires">La liasse en PDF</button>' : "";
  return `<div class="m-accueil fil-accueil"><nav class="fil heros fil-des-etapes" aria-label="Étapes">${RETOUR}
    ${tel}${suite2}</nav></div>`;
}
var nBulle = 0;
function garderBulle(racine2) {
  const cle3 = (b2) => b2.getAttribute("aria-label"), toutes = () => [...racine2.querySelectorAll(".bulle-btn, .titre-q")];
  const b = toutes().find((x) => x.getAttribute("aria-expanded") === "true");
  if (!b) return () => {
  };
  const nom = cle3(b), rang = toutes().filter((x) => cle3(x) === nom).indexOf(b);
  return () => {
    const n = toutes().filter((x) => cle3(x) === nom)[rang];
    if (n) {
      n.setAttribute("aria-expanded", "true");
      placerBulle(n);
    }
  };
}
function bullesAide(racine2) {
  racine2.querySelectorAll(".champ > .aide, .champ > fieldset + .aide").forEach((span) => {
    const champEl = span.closest(".champ");
    const label = champEl.querySelector("label, legend");
    if (!label || !span.textContent.trim()) return;
    const id = "bulle-" + ++nBulle;
    const tete3 = document.createElement("div");
    tete3.className = "champ-tete";
    label.replaceWith(tete3);
    tete3.append(label);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bulle-btn";
    btn.textContent = "?";
    btn.setAttribute("aria-label", "Aide : " + label.textContent.trim());
    btn.setAttribute("aria-describedby", id);
    btn.setAttribute("aria-expanded", "false");
    btn.tabIndex = -1;
    const saisie = champEl.querySelector("input, select, textarea");
    if (saisie) saisie.setAttribute("aria-describedby", [saisie.getAttribute("aria-describedby"), id].filter(Boolean).join(" "));
    const bulle = document.createElement("div");
    bulle.className = "bulle";
    bulle.id = id;
    bulle.setAttribute("role", "tooltip");
    bulle.innerHTML = span.innerHTML;
    tete3.append(btn, bulle);
    span.remove();
  });
}
function placerBulle(b) {
  const bulle = b.matches(".titre-q") ? b.querySelector(".titre-bulle") : b.nextElementSibling;
  if (!bulle || !bulle.offsetWidth) return;
  bulle.classList.remove("dessous");
  const cadre = b.closest("dialog")?.getBoundingClientRect() || { left: 0, right: document.documentElement.clientWidth, top: 0 };
  const q = b.getBoundingClientRect(), haut = b.matches(".titre-q") ? q.top : Math.min(q.top, b.parentElement.getBoundingClientRect().top + 3), w = bulle.offsetWidth, h = bulle.offsetHeight, base2 = bulle.offsetParent.getBoundingClientRect();
  const milieu = q.left + q.width / 2;
  const x = Math.max(cadre.left + 10, Math.min(milieu - 28, cadre.right - 10 - w));
  const dessous = b.matches(".titre-q") || haut - h - 10 < cadre.top + 4;
  bulle.classList.toggle("dessous", dessous);
  bulle.style.left = `${x - base2.left}px`;
  bulle.style.top = `${(dessous ? q.bottom + 9 : haut - h - 9) - base2.top}px`;
  bulle.style.visibility = "visible";
  bulle.style.setProperty("--pointe", `${Math.max(8, Math.min(w - 20, milieu - x - 6))}px`);
}
for (const ev of ["pointerover", "focusin"]) document.addEventListener(ev, (e) => {
  const b = e.target.closest?.(".bulle-btn, .titre-q");
  if (b) placerBulle(b);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest(".bulle-btn, .titre-q");
  document.querySelectorAll('.bulle-btn[aria-expanded="true"], .titre-q[aria-expanded="true"]').forEach((x) => {
    if (x !== b) x.setAttribute("aria-expanded", "false");
  });
  if (b) {
    b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") === "true" ? "false" : "true");
    placerBulle(b);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelectorAll('.bulle-btn[aria-expanded="true"], .titre-q[aria-expanded="true"]').forEach((x) => x.setAttribute("aria-expanded", "false"));
});
function bandeauAvis(classe, titre, lignes4, boutons) {
  const boite = document.createElement("div");
  boite.className = "avis " + classe;
  boite.setAttribute("role", classe === "bloquant" ? "alert" : "status");
  const texte3 = document.createElement("div");
  const t = document.createElement("strong");
  t.textContent = titre;
  texte3.append(t);
  if (lignes4.length === 1) {
    const p3 = document.createElement("p");
    p3.textContent = lignes4[0];
    texte3.append(p3);
  } else if (lignes4.length) {
    const ul = document.createElement("ul");
    for (const l of lignes4) {
      const li = document.createElement("li");
      li.textContent = l;
      ul.append(li);
    }
    texte3.append(ul);
  }
  const actions = document.createElement("div");
  actions.className = "avis-actions";
  for (const [libelle, action, id] of boutons) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bouton petit";
    b.textContent = libelle;
    if (id) b.id = id;
    b.addEventListener("click", action);
    actions.append(b);
  }
  boite.append(texte3, actions);
  return boite;
}
function rendreAvis() {
  const zone2 = $("#avis-zone");
  if (!zone2) return;
  const bandeaux = [];
  if (store.avis && store.avis.length) {
    bandeaux.push(bandeauAvis(
      "a_revoir",
      "À lire : ce dossier a été corrigé à l'ouverture",
      store.avis,
      [["J'ai compris", () => {
        store.avis = [];
        rendre2();
      }, "avis-compris"]]
    ));
  }
  if (store.autreOnglet === "modifie") {
    bandeaux.push(bandeauAvis(
      "bloquant",
      "Un autre onglet vient de modifier la copie de travail de ce navigateur",
      ["Les onglets de LMNP pas à pas partagent une seule copie de travail. Si vous rechargez cette page, c'est le dossier de l'autre onglet qui s'affichera. Enregistrez ce dossier dans son fichier pour ne rien perdre, et travaillez dans un seul onglet."],
      [
        ["Garder ce dossier-ci", () => {
          ecrireCopie();
          oublierAutreOnglet();
        }, "onglet-garder"],
        ["Afficher celui de l'autre onglet", () => {
          if (!store.modifie || confirm("Ce dossier a des modifications non enregistrées dans votre fichier : elles seront perdues. Afficher quand même le dossier de l'autre onglet ?")) {
            store.modifie = false;
            location.reload();
          }
        }, "onglet-recharger"]
      ]
    ));
  } else if (store.autreOnglet === "efface") {
    bandeaux.push(bandeauAvis(
      "bloquant",
      "La copie de travail a été effacée depuis un autre onglet",
      ["Cet onglet affiche encore le dossier. Sur un ordinateur partagé, fermez-le, ou choisissez Dossier, « Ordinateur partagé… », puis « Tout effacer maintenant ». Sinon, enregistrez ce dossier dans son fichier."],
      [["J'ai compris", () => oublierAutreOnglet(), "onglet-compris"]]
    ));
  } else if (store.autreOnglet === "ouvert") {
    bandeaux.push(bandeauAvis(
      "a_revoir",
      "LMNP pas à pas est ouvert dans un autre onglet de ce navigateur",
      ["Les deux onglets partagent une seule copie de travail : le dernier qui modifie l'emporte. Travaillez dans un seul onglet, ou enregistrez chaque dossier dans son fichier."],
      [["J'ai compris", () => oublierAutreOnglet(), "onglet-compris"]]
    ));
  }
  zone2.replaceChildren(...bandeaux);
  zone2.hidden = bandeaux.length === 0;
}
function jamaisEnregistreIci() {
  if (store.nomFichier || store.derniereSauvegarde) return false;
  return JSON.stringify(store.dossier) !== JSON.stringify(dossierVide(store.dossier.annee));
}
function majConfidentialite() {
  const garde = copieNavigateur();
  $("#etat-copie").textContent = garde || store.auto ? "" : "Rien n'est gardé dans ce navigateur : enregistrez votre fichier avant de fermer.";
  $("#btn-confid-mode").hidden = estProtege();
  if (estProtege()) {
    $("#confid-etat").textContent = "Votre dossier a un mot de passe : ce navigateur n'en garde aucune copie.";
    return;
  }
  $("#confid-etat").textContent = garde ? "Réglage actuel : ce navigateur garde une copie de travail." : "Réglage actuel : ce navigateur ne garde rien.";
  $("#btn-confid-mode").textContent = garde ? "Ne rien garder dans ce navigateur" : "Garder une copie dans ce navigateur";
}
async function reglerCopie(garder2) {
  choisirCopieNavigateur(garder2);
  if (garder2) ecrireCopie();
  else {
    if (jamaisEnregistreIci()) store.modifie = true;
    await oublierTout();
  }
  rendre2();
}
async function effacerNavigateur() {
  const perdu2 = store.modifie && !store.auto || jamaisEnregistreIci();
  const msg = (perdu2 ? "Ce dossier a des modifications qui ne sont pas enregistrées dans un fichier : elles seront perdues.\n\n" : "") + "Effacer de ce navigateur le dossier affiché, sa copie de travail, vos réglages et l'accès mémorisé au dossier des justificatifs ?\n\nLes fichiers enregistrés sur l'ordinateur (dossier .lmnp, quittances, justificatifs, téléchargements) ne sont pas supprimés. À faire sur un ordinateur partagé, avant de partir.";
  if (!confirm(msg)) return false;
  effacerStockage();
  await oublierTout();
  store.modifie = false;
  noterEffacement();
  history.replaceState(null, "", "#vue-accueil");
  location.reload();
  return true;
}
var generationVue = store.generation;
function rendre2() {
  if (generationVue !== store.generation) {
    generationVue = store.generation;
    adresseEnCours.clear();
    messageAccueil = null;
    filtres = { ...FILTRES_VIDES };
    menuColonne = null;
    ongletLiasse = "2033-B";
    oublierMois();
    for (const m of MODULES) if (typeof m.reinitialiser === "function") m.reinitialiser();
  }
  resultat = calculer(store.dossier);
  majAcces();
  const actif2 = document.activeElement;
  const enFrappe = actif2 && actif2.tagName === "INPUT" && !["checkbox", "radio", "file"].includes(actif2.type);
  const focus = actif2 && (actif2.dataset.bind || actif2.id) ? { bind: actif2.dataset.bind, radio: actif2.type === "radio" ? actif2.value : null, id: actif2.id, debut: actif2.selectionStart, fin: actif2.selectionEnd, valeur: enFrappe ? actif2.value : null, defaut: enFrappe ? actif2.defaultValue : null } : null;
  const mod = vue3 && MODULES.find((m) => m.id === vue3);
  document.body.classList.toggle("vue-accueil", vue3 === "accueil");
  document.body.classList.toggle("vue-etape", !vue3);
  const rouvrirBulle = garderBulle($("#principal"));
  $("#principal").innerHTML = (vue3 === "accueil" ? "" : filEtapes(mod)) + (mod ? mod.rendre(ctx) : VUES[etape]());
  bullesAide($("#principal"));
  rouvrirBulle();
  document.title = `${vue3 === "accueil" ? "Tableau de bord" : mod ? mod.titre : `Étape ${etape} · ${ETAPES2[etape - 1].titre}`} — LMNP pas à pas`;
  rendreEtapes();
  $("#aside").innerHTML = mod?.aside ? mod.aside(ctx) : "";
  $("#dossier-nom").textContent = `Déclaration ${store.dossier.annee} · ${nomLoueur(store.dossier.bien) || "Nouveau dossier"}`;
  $("#btn-enregistrer").classList.toggle("modifie", store.modifie);
  const heure = store.derniereSauvegarde ? store.derniereSauvegarde.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "";
  const etatDisquette = store.modifie ? "modifications non enregistrées" : heure ? `dernier enregistrement à ${heure}` : "rien à enregistrer";
  $("#btn-enregistrer").title = `Enregistrer sur mon ordinateur (${etatDisquette})`;
  $("#btn-enregistrer").setAttribute("aria-label", `Enregistrer sur mon ordinateur, ${etatDisquette}`);
  $("#etat-sauvegarde").textContent = store.erreurAuto || (store.modifie ? store.auto ? "Enregistrement…" : `À enregistrer${store.nomFichier && !store.telecharge ? ` dans ${store.nomFichier}` : ""} : cliquez sur la disquette, en haut à droite.` : heure ? `Enregistré dans ${store.nomFichier} à ${heure}${store.telecharge ? " (dans vos téléchargements)" : ""}.` : store.nomFichier ? `${store.nomFichier} est ouvert.` : "");
  $("#etat-sauvegarde").classList.toggle("alerte-sauvegarde", !!store.erreurAuto);
  rendreAvis();
  majConfidentialite();
  if (focus) {
    const el3 = focus.bind ? document.querySelector(`[data-bind="${CSS.escape(focus.bind)}"]${focus.radio === null ? "" : `[value="${CSS.escape(focus.radio)}"]`}`) : document.getElementById(focus.id);
    if (el3 && el3 !== document.activeElement) {
      if (focus.valeur !== null && focus.valeur !== focus.defaut && el3.tagName === "INPUT") el3.value = focus.valeur;
      el3.focus({ preventScroll: true });
      if (typeof focus.debut === "number" && typeof el3.setSelectionRange === "function") {
        try {
          el3.setSelectionRange(focus.debut, focus.fin);
        } catch {
        }
      }
    }
  }
  if (surbrillance.length) marquerCases();
  placerMenuColonne();
}
var hashEcran = () => vue3 ? "#vue-" + vue3 : "#etape-" + etape;
if (!location.hash) history.replaceState({ ecran: true }, "", hashEcran());
function allerA(n) {
  surbrillance = [];
  if (n !== "accueil") messageAccueil = null;
  const bail = n === "reglages";
  if (bail) {
    demanderBail();
    n = "quittances";
  }
  if (typeof n === "string" && !/^\d$/.test(n)) vue3 = n;
  else {
    vue3 = null;
    etape = borneEtape(n);
  }
  if (location.hash !== hashEcran()) history.pushState({ ecran: true }, "", hashEcran());
  rendre2();
  window.scrollTo({ top: 0 });
  $("#principal").focus({ preventScroll: true });
  if (bail) {
    $("#carte-bail summary").focus({ preventScroll: true });
    $("#carte-bail").scrollIntoView({ block: "start" });
  }
  proposerReprise();
}
var CHAMPS_FILTRE = { "f-rech": "texte", "f-type": "type", "f-mois": "mois", "f-justif": "justif", "f-tri": "tri" };
function majFiltre(e) {
  const cle3 = CHAMPS_FILTRE[e.target.id];
  if (!cle3 || !e.target.closest("#filtres-journal")) return false;
  filtres = nettoyerFiltres({ ...filtres, [cle3]: e.target.value });
  rendre2();
  return true;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "f-rech") majFiltre(e);
  else if (e.target.id === "fc-texte") majColonne(e.target);
});
function placerMenuColonne() {
  const f = menuColonne && document.querySelector(`.th-f[data-col="${menuColonne}"][open]`);
  if (!f) {
    defilementMenu = { col: null, haut: 0 };
    return;
  }
  const m = f.querySelector(".th-menu"), b = f.querySelector("summary").getBoundingClientRect();
  if (!b.width) return;
  if (m.showPopover && !m.matches(":popover-open")) m.showPopover();
  if (defilementMenu.col !== menuColonne) defilementMenu = { col: menuColonne, haut: 0 };
  const garde = defilementMenu.haut;
  m.style.left = `${Math.round(Math.max(8, Math.min(b.left, window.innerWidth - m.offsetWidth - 8)))}px`;
  const H = window.innerHeight, bas = Math.min(Math.max(b.bottom, 4), H - 4), sommet = Math.min(Math.max(b.top, 4), H - 4);
  const dessous = H - bas - 16, dessus = sommet - 16;
  m.style.maxHeight = "";
  const haut = m.scrollHeight + m.offsetHeight - m.clientHeight, versLeBas = dessous >= Math.min(haut, 320) || dessous >= dessus;
  const place = Math.min(haut, Math.max(160, versLeBas ? dessous : dessus));
  m.style.top = `${Math.round(Math.max(8, Math.min(versLeBas ? bas + 4 : sommet - 4 - place, H - place - 8)))}px`;
  m.style.maxHeight = `${Math.round(place)}px`;
  m.scrollTop = garde;
  defilementMenu.haut = garde;
}
function fermerMenus() {
  menuColonne = null;
  defilementMenu = { col: null, haut: 0 };
  for (const f of document.querySelectorAll(".th-f[open]")) {
    const m = f.querySelector(".th-menu");
    if (m.hidePopover && m.matches(":popover-open")) m.hidePopover();
    f.open = false;
  }
}
window.addEventListener("resize", placerMenuColonne);
document.addEventListener("scroll", (e) => {
  if (e.target.classList?.contains("th-menu")) {
    if (e.target.closest(".th-f")?.dataset.col === menuColonne) defilementMenu = { col: menuColonne, haut: e.target.scrollTop };
    return;
  }
  placerMenuColonne();
}, { capture: true, passive: true });
function majColonne(el3) {
  const f = el3.closest(".th-f"), col = f?.dataset.col;
  if (!col) return false;
  const v = {};
  if (el3.id === "fc-mois") v.mois = el3.value;
  else if (el3.id === "fc-texte") v.texte = el3.value;
  else if (el3.name === "fc-poste") {
    const cases3 = [...f.querySelectorAll('[name="fc-poste"]')], cochees = cases3.filter((c) => c.checked).map((c) => c.value);
    v.postes = cochees.length === cases3.length ? [] : cochees.length ? cochees : ["\0"];
  } else if (el3.id === "fc-min" || el3.id === "fc-max") v[el3.id.slice(3)] = lireNombre(el3.value) ?? "";
  else if (el3.name === "fc-justif") v.justif = el3.value;
  else if (el3.name === "fc-type") v.type = el3.value;
  else return false;
  filtres = nettoyerFiltres({ ...filtres, ...v });
  menuColonne = col;
  const id = el3.id, pos = el3.selectionStart;
  rendre2();
  const x = document.getElementById(id);
  if (x) {
    x.focus({ preventScroll: true });
    if (pos !== null && x.setSelectionRange && x.type !== "number") try {
      x.setSelectionRange(pos, pos);
    } catch {
    }
  }
  return true;
}
document.addEventListener("click", (e) => {
  const s3 = e.target.closest(".th-f-bouton");
  if (s3) {
    e.preventDefault();
    const f = s3.parentElement, ouvrir2 = !f.open;
    fermerMenus();
    if (ouvrir2) {
      menuColonne = f.dataset.col;
      f.open = true;
      placerMenuColonne();
    }
    return;
  }
  if (menuColonne && e.target.isConnected && !e.target.closest(".th-f")) fermerMenus();
});
document.addEventListener("focusin", (e) => {
  if (menuColonne && !e.target.closest(".th-f")) fermerMenus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuColonne) {
    e.preventDefault();
    e.stopPropagation();
    const f = document.querySelector(`.th-f[data-col="${menuColonne}"]`);
    fermerMenus();
    f?.querySelector("summary").focus();
  }
}, true);
document.addEventListener("click", (e) => {
  const m = e.target.closest(".jl-mois")?.parentElement;
  if (m && !filtresActifs(filtres)) retenirMois(m.dataset.mois, !m.open);
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "filtres-journal") e.preventDefault();
}, true);
function montantValide(el3) {
  const v = lireNombre(el3.value);
  if (v === null || typeof v === "number") {
    el3.removeAttribute("aria-invalid");
    if (typeof v === "number" && pointDeMilliers(el3.value)) toast(`« ${el3.value.trim()} » lu comme ${euros(v, 2)}.`);
    return true;
  }
  el3.setAttribute("aria-invalid", "true");
  toast(`« ${String(v).slice(0, 30)} » n'est pas un montant : tapez des chiffres, par exemple 1 550,50. Rien n'a été enregistré.`);
  return false;
}
document.addEventListener("change", (e) => {
  saisieEnCours = true;
  try {
    surChangement(e);
  } finally {
    saisieEnCours = false;
  }
});
var dateTapee = null;
var dateGardee = "";
var suivie = (el3) => !!(el3.dataset.bind || el3.dataset.reglage || el3.id === "rec-limite");
var dateIncomplete = (el3) => el3.validity.badInput || el3.value !== "" && !/^(19|20)\d\d-/.test(el3.value);
var enTrainDeDater = () => !!dateTapee && document.activeElement === dateTapee;
document.addEventListener("keydown", (e) => {
  const el3 = e.target;
  if (el3.type !== "date" || !suivie(el3) || el3 === dateTapee || ["Tab", "Escape", "Enter", "Shift"].includes(e.key)) return;
  dateTapee = el3;
  dateGardee = el3.value;
}, true);
document.addEventListener("focusout", (e) => {
  const el3 = e.target;
  if (el3 !== dateTapee) return;
  dateTapee = null;
  if (dateIncomplete(el3)) {
    dessinEnAttente = true;
    toast("Date incomplète : tapez le jour, le mois et les quatre chiffres de l'année, par exemple 15/03/2023.");
  } else if (el3.value !== dateGardee) {
    saisieEnCours = true;
    try {
      surChangement({ target: el3 });
    } finally {
      saisieEnCours = false;
    }
  }
  if (dessinEnAttente) dessinerBientot();
}, true);
function dessinerBientot() {
  dessinEnAttente = true;
  if (!boutonEnfonce) setTimeout(() => {
    if (dessinEnAttente && !boutonEnfonce && !enTrainDeDater()) {
      dessinEnAttente = false;
      rendre2();
      planifierReprise();
    }
  }, 0);
}
function surChangement(e) {
  const el3 = e.target;
  if (el3 === dateTapee) {
    if (dateIncomplete(el3) || el3.id === "rec-limite") return;
    dateGardee = el3.value;
  }
  surbrillance = surbrillance.filter((x) => !el3.matches(x));
  if (el3.id === "jl-case-revoir") {
    filtres = nettoyerFiltres({ ...filtres, revoir: el3.checked ? "oui" : "" });
    rendre2();
    return;
  }
  if (CHAMPS_FILTRE[el3.id] && el3.id !== "f-rech" && majFiltre(e)) return;
  if (el3.closest?.(".th-f") && el3.id !== "fc-texte" && majColonne(el3)) return;
  for (const m of MODULES) if (m.onChange && m.onChange(el3, ctx, e)) return;
  if (el3.dataset.liasse !== void 0) {
    const cle3 = el3.dataset.liasse, F2 = store.dossier.liasseFaites;
    const l2 = resultat.liasse.find((x) => cleLiasse(x) === cle3);
    if (!el3.checked) delete F2[cle3];
    else F2[cle3] = l2 ? String(l2.valeur) : true;
    return changer();
  }
  if (el3.dataset.nombre !== void 0 && !montantValide(el3)) return;
  if (el3.dataset.deficit) {
    const a = Number(el3.dataset.deficit), m = lireNombre(el3.value);
    const autres = (store.dossier.reprise.deficits || []).filter((l2) => l2.annee !== a);
    store.dossier.reprise.deficits = nettoyerDeficits(typeof m === "number" && m > 0 ? [...autres, { annee: a, montant: m }] : autres, store.dossier.annee);
    if (store.dossier.reprise.deficits.length) store.dossier.reprise.deficit = 0;
    return changer();
  }
  if (el3.dataset.adresse) return changerAdresse(el3);
  const chemin = el3.dataset.bind;
  if (!chemin) return;
  let v = el3.value;
  if (el3.dataset.nombre !== void 0) v = lireNombre(v);
  else if (chemin === "annee") {
    v = Number(v);
    if (!(Number.isInteger(v) && v >= 2e3 && v <= 2100)) {
      el3.setAttribute("aria-invalid", "true");
      toast("Année illisible : tapez une année entre 2000 et 2100.");
      return;
    }
    el3.removeAttribute("aria-invalid");
  } else if (chemin === "optionSuperSimplifiee") v = v === "true" ? true : v === "false" ? false : null;
  else if (chemin === "bien.siret") {
    const s3 = String(v).replace(/\s/g, "");
    if (s3 && !/^\d{14}$/.test(s3)) {
      el3.setAttribute("aria-invalid", "true");
      toast("Le SIRET doit avoir 14 chiffres.");
      return;
    }
    el3.removeAttribute("aria-invalid");
    v = s3;
  } else if (chemin.endsWith(".dejaPossede") || chemin.endsWith(".enMain") || chemin.endsWith(".aRevoir")) v = el3.checked;
  else if (chemin === "reprise.premierReel" || chemin === "emprunt.aucun") v = v === "true";
  if (chemin === "reprise.ard") store.dossier.reprise.ardImm = null;
  const ligne2 = /^journal#(.+)\.categorie$/.exec(chemin), l = ligne2 && store.dossier.journal.find((x) => x.id === ligne2[1]);
  if (l) {
    const choix2 = v, { categorie, perso } = lireChoix(store.dossier, v);
    delete l.perso;
    if (perso) l.perso = perso;
    v = categorie;
    if (v && libelleBanque(l)) apprendre(store.dossier, libelleBanque(l), montantBanque({ ...l, categorie: v }), choix2);
  }
  modifier(chemin, v);
}
async function supprimerElement(liste4, id, message2, question) {
  const dossier = store.dossier;
  const trouve = dossier[liste4].find((x) => x.id === id);
  if (!trouve) return;
  const q = question(trouve);
  if (q && !await confirmer({ ...q, oui: "Supprimer", danger: true })) return;
  const rang = dossier[liste4].findIndex((x) => x.id === id);
  if (store.dossier !== dossier || rang < 0) return;
  const element = dossier[liste4][rang];
  dossier[liste4] = dossier[liste4].filter((x) => x.id !== id);
  toast(message2, { action: { libelle: "Annuler", fn: () => {
    if (store.dossier !== dossier || dossier[liste4].some((x) => x.id === id)) return;
    dossier[liste4].splice(Math.min(rang, dossier[liste4].length), 0, element);
    changer();
    toast("Suppression annulée.");
  } } });
  changer();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.etape) return allerA(Number(b.dataset.etape));
  if (b.dataset.suivante) return etapeFaite2(etape, resultat) ? allerA(Number(b.dataset.suivante)) : ouvrirValidation(etape, Number(b.dataset.suivante));
  if (b.dataset.valider) return ouvrirValidation(Number(b.dataset.valider));
  if (b.dataset.rouvrir) {
    valider(Number(b.dataset.rouvrir), store.dossier, resultat, false);
    changer();
    toast("Étape rouverte.");
    $(".validation button")?.focus();
    return;
  }
  if (b.dataset.vue) return allerA(b.dataset.vue);
  if (b.dataset.voir) {
    const c = resultat.controles[Number(b.dataset.voir)];
    if (c) montrerCase(cibleControle(c, store.dossier, resultat));
    return;
  }
  if (b.dataset.bien) return ouvrirBien(b.dataset.bien);
  if (b.dataset.action) {
    for (const m of MODULES) if (m.actions && Object.prototype.hasOwnProperty.call(m.actions, b.dataset.action)) return m.actions[b.dataset.action](b, ctx, e);
  }
  if (b.dataset.onglet) {
    ongletLiasse = b.dataset.onglet;
    return rendre2();
  }
  if (b.dataset.supprJournal) {
    return supprimerElement(
      "journal",
      b.dataset.supprJournal,
      "Ligne supprimée.",
      (l) => l.libelle || l.montant || l.date ? {
        titre: "Supprimer cette ligne ?",
        lignes: [["Date", l.date ? dateFr(l.date) : ""], ["Libellé", l.libelle], ["Poste", nomCategorieLigne(store.dossier, l)], ["Montant", typeof l.montant === "number" ? euros(l.montant, 2) : ""]],
        note: "Elle disparaît de vos recettes et dépenses. Le justificatif joint, s'il y en a un, reste sur votre ordinateur."
      } : null
    );
  }
  if (b.dataset.supprImmo) {
    return supprimerElement(
      "immos",
      b.dataset.supprImmo,
      "Bien supprimé.",
      (i) => i.designation || i.valeur ? { titre: "Supprimer ce bien ?", lignes: [["Bien", i.designation], ["Valeur", typeof i.valeur === "number" ? euros(i.valeur, 2) : ""]], note: "Son amortissement et son cumul disparaissent du dossier." } : null
    );
  }
  if (b.id === "ajout-journal") return ouvrirNouvelleLigne(ctx);
  if (b.id === "ligne-assurance") return ouvrirNouvelleLigne(ctx, { categorie: "assurance_pret" });
  if (b.dataset.tri) {
    filtres = nettoyerFiltres({ ...filtres, tri: b.dataset.tri });
    menuColonne = null;
    rendre2();
    return;
  }
  if (b.dataset.thCases) {
    filtres = nettoyerFiltres({ ...filtres, postes: b.dataset.thCases === "tout" ? [] : ["\0"] });
    menuColonne = "poste";
    rendre2();
    document.querySelector(`[data-th-cases="${b.dataset.thCases}"]`)?.focus();
    return;
  }
  if (b.dataset.thEffacer) {
    const c = b.dataset.thEffacer;
    filtres = nettoyerFiltres({ ...filtres, ...{ date: { mois: "" }, libelle: { texte: "" }, poste: { postes: [], type: "" }, montant: { min: "", max: "" }, justif: { justif: "" } }[c], ...filtres.tri.replace("-", "") === c ? { tri: "" } : {} });
    menuColonne = null;
    rendre2();
    return;
  }
  if (b.id === "jl-tout-effacer") {
    filtres = { ...FILTRES_VIDES };
    menuColonne = null;
    rendre2();
    return;
  }
  if (b.id === "jl-filtrer") {
    filtresOuverts = !filtresOuverts;
    if (!filtresOuverts) filtres = { ...FILTRES_VIDES };
    rendre2();
    return;
  }
  if (b.dataset.jl) return ouvrirLigne(b.dataset.jl);
  if (b.id === "jl-tout" || b.id === "jl-tout-large") {
    ouvrirTousLesMois(store.dossier.journal, b.dataset.ouvrir === "true");
    rendre2();
    $(`#${b.id}`)?.focus();
    return;
  }
  if (b.dataset.basculeMois !== void 0) {
    const k2 = b.dataset.basculeMois;
    retenirMois(k2, b.getAttribute("aria-expanded") !== "true");
    rendre2();
    $(`[data-bascule-mois="${CSS.escape(k2)}"]`)?.focus();
    return;
  }
  if (b.dataset.catPerso !== void 0) {
    const l = store.dossier.journal.find((x) => x.id === b.dataset.catPerso);
    return ouvrirAjoutCategorie({ sens: CAT[l?.categorie]?.type === "produit" ? "recette" : "depense", apres: (id) => {
      const p3 = store.dossier.categoriesPerso.find((x) => x.id === id);
      if (l) {
        l.perso = id;
        l.categorie = p3.base;
        if (libelleBanque(l)) apprendre(store.dossier, libelleBanque(l), montantBanque(l), valeurPerso(id));
      }
      changer();
      toast(`Catégorie « ${p3.nom} » ajoutée.`);
    } });
  }
  if (b.id === "import-releve") return ouvrirReleve();
  if (b.dataset.logement !== void 0 && b.classList.contains("bien-onglet")) {
    logementActif = b.dataset.logement;
    rendre2();
    document.querySelector(`.bien-onglet[data-logement="${CSS.escape(logementActif)}"]`)?.focus();
    return;
  }
  if (b.id === "ajout-logement") {
    const L = store.dossier.logements;
    if (L.length >= MAX_LOGEMENTS) return;
    if (L.length === 1) {
      for (const x of store.dossier.journal) if (!x.logement) x.logement = L[0].id;
      for (const x of store.dossier.immos) if (!x.logement) x.logement = L[0].id;
      for (const x of store.dossier.recurrences || []) if (!x.logement) x.logement = L[0].id;
    }
    const id = uid();
    L.push({ id, adresse: "" });
    logementActif = id;
    changer();
    document.querySelector(`[data-adresse="logements#${CSS.escape(id)}.adresse"]`)?.focus();
    toast("Logement ajouté : indiquez son adresse. Une seule liasse additionnera tous vos logements.");
    return;
  }
  if (b.dataset.supprLogement) {
    const d = store.dossier, id = b.dataset.supprLogement;
    if (d.logements[0].id === id || !d.logements.some((x) => x.id === id)) return;
    const nb2 = d.journal.filter((x) => x.logement === id).length + d.immos.filter((x) => x.logement === id).length;
    if (nb2 && !confirm(`${pl(nb2, "ligne ou bien", "lignes et biens")} de ce logement ${nb2 > 1 ? "seront rattachés" : "sera rattaché"} au logement 1. Continuer ?`)) return;
    for (const x of [...d.journal, ...d.immos, ...d.recurrences || []]) if (x.logement === id) x.logement = d.logements[0].id;
    d.logements = d.logements.filter((x) => x.id !== id);
    logementActif = d.logements[0].id;
    changer();
    return;
  }
  if (b.id === "coller-emprunt") return ouvrirCollageEmprunt();
  if (b.id === "ajout-immo" || b.dataset.ajoutImmo !== void 0) {
    const id = uid();
    const Ls = store.dossier.logements;
    store.dossier.immos.push({
      id,
      designation: "",
      poste: "autres",
      miseEnService: "",
      valeur: null,
      duree: DUREE_MEUBLE,
      cumulDebut: 0,
      sortie: "",
      prixSortie: null,
      logement: Ls.length > 1 ? Ls.some((x) => x.id === logementActif) ? logementActif : "" : Ls[0].id
    });
    changer();
    ouvrirBien(id);
    return;
  }
  if (b.id === "ouvrir-reprise" || b.id === "changer-reprise") return $("#dlg-choix-reprise").showModal();
  if (b.id === "telecharger-fec") return telechargerFEC();
  if (b.dataset.copie !== void 0) {
    const t = String(Number(b.dataset.copie));
    if (!navigator.clipboard) return toast(`Copie impossible dans ce navigateur : recopiez ${t}.`);
    navigator.clipboard.writeText(t).then(() => toast(`${t} copié : collez-le sur impots.gouv.fr.`), () => toast(`Copie refusée par le navigateur : recopiez ${t}.`));
    return;
  }
});
document.addEventListener("submit", (e) => {
  for (const m of MODULES) if (m.onSubmit && m.onSubmit(e.target, ctx, e)) {
    e.preventDefault();
    return;
  }
});
var FIN = {
  1: "Avez-vous tout rempli sur votre bien ?",
  2: "Avez-vous recopié tous les chiffres de l'an dernier ?",
  3: "Avez-vous ajouté tous vos biens ?",
  4: "Avez-vous tout rempli sur l'emprunt ?",
  5: "Avez-vous saisi tous les loyers et toutes les dépenses ?",
  6: "Avez-vous relu tous les points ?"
};
var validation = null;
function ouvrirValidation(n, suite2 = 0) {
  const d = store.dossier, m = pointsManquants(n, d, resultat), rap = rappels(n, d, resultat);
  validation = { n, suite: suite2, cibles: (m.length ? m : rap).map((x) => x.cible) };
  const voir = (t, i) => t && (t.sel || t.ouvrir || t.vue || t.etape !== n) ? `<button type="button" class="bouton petit" data-voir-point="${i}">${t.vue ? "Ouvrir" : libelleVoir(t)}</button>` : "";
  const liste4 = (L) => `<ul class="valider-liste">${L.join("")}</ul>`;
  const corps2 = m.length ? `<p class="dlg-intro">Sans cela, l'étape ${n} n'est pas terminée. Vous pouvez y revenir plus tard.</p>${liste4(m.map((x, i) => `<li><span>${esc(x.texte)}</span>${voir(x.cible, i)}</li>`))}` : `<p class="dlg-intro">${rap.length ? `${rap.length > 1 ? `${rap.length} points à regarder` : "Un point à regarder"} une dernière fois. Cela peut être normal, vous seul le savez.` : "Rien d'indispensable ne manque. Vous seul savez si tout y est."}</p>
      ${rap.length ? liste4(rap.map((x, i) => `<li><span><strong>${esc(x.titre)}</strong> ${esc(x.detail)}</span>${voir(x.cible, i)}</li>`)) : ""}`;
  const boutons = m.length ? `${suite2 ? '<button type="button" class="bouton" data-validation="passer">Passer à la suite</button>' : ""}<button type="button" class="bouton citron" data-validation="non">Je complète</button>` : `${suite2 ? '<button type="button" class="bouton" data-validation="passer">Continuer sans confirmer</button>' : ""}<button type="button" class="bouton" data-validation="non">Non, pas encore</button><button type="button" class="bouton citron" data-validation="oui">Oui, c'est terminé</button>`;
  $("#dlg-valider").innerHTML = `<div class="dlg-tete"><h2 id="t-valider" tabindex="-1">${m.length ? "Il manque encore quelque chose" : esc(FIN[n])}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-valider" aria-label="Fermer">✕</button></div>
    ${corps2}<div class="dlg-actions">${boutons}</div>`;
  $("#dlg-valider").showModal();
  $("#t-valider").focus();
}
$("#dlg-valider").addEventListener("click", (e) => {
  const v = e.target.closest("[data-voir-point]");
  if (v && validation) {
    const t = validation.cibles[Number(v.dataset.voirPoint)];
    validation = null;
    $("#dlg-valider").close();
    return montrerCase(t);
  }
  const b = e.target.closest("[data-validation]");
  if (!b || !validation) return;
  const { n, suite: suite2 } = validation;
  validation = null;
  $("#dlg-valider").close();
  const oui = b.dataset.validation === "oui" && valider(n, store.dossier, resultat);
  if (oui) {
    changer();
    toast(`Étape ${n} terminée.`);
  }
  if (b.dataset.validation !== "non" && suite2) allerA(suite2);
  else if (oui) $(".validation button")?.focus();
});
var suiteEnregistrement = null;
var envoiEnCours = false;
var envoiEnTraitement = false;
function enregistrerDabord(suite2) {
  if (store.fichier || store.nomFichier) return suite2();
  suiteEnregistrement = suite2;
  $("#btn-enregistrer").click();
}
$("#dlg-enreg").addEventListener("close", () => {
  if (envoiEnCours) {
    envoiEnCours = false;
    return;
  }
  if (!suiteEnregistrement) return;
  const suite2 = suiteEnregistrement;
  suiteEnregistrement = null;
  suite2();
  toast("Votre dossier n'est pas encore enregistré : si vous fermez la page, il est perdu. Pour l'enregistrer : la disquette, en haut à droite.", { duree: 8e3 });
});
$("#dlg-enregistre").addEventListener("close", () => {
  const suite2 = suiteEnregistrement;
  suiteEnregistrement = null;
  suite2?.();
});
function confirmerEnregistrement() {
  $("#ok-nom").textContent = store.nomFichier;
  $("#ok-lieu").textContent = store.auto ? "dans le dossier que vous avez choisi, sur votre ordinateur" : "dans les téléchargements de votre appareil";
  $("#ok-lequel").textContent = store.auto ? "ce fichier" : "la copie la plus récente, dans vos téléchargements";
  $("#ok-suite").textContent = store.auto ? "Avant de fermer la page, cliquez sur la disquette, en haut à droite. Entre-temps, ce que vous tapez s'enregistre aussi tout seul dans ce fichier." : `Avant de fermer la page, cliquez sur la disquette, en haut à droite : une nouvelle copie à jour arrive dans vos téléchargements, avec le jour et l'heure dans son nom.${copieNavigateur() ? "" : " Sans cela, ce que vous avez tapé depuis est perdu."}`;
  $("#dlg-enregistre").showModal();
}
function direEnregistre() {
  const h = store.derniereSauvegarde.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const echec = store.nonEcrit ? `Impossible d'écrire dans ${store.nonEcrit} : fichier déplacé, ou autorisation refusée. ` : "";
  if (store.telecharge) toast(`${echec}Nouvelle copie dans vos téléchargements : ${store.nomFichier}. C'est elle qu'il faudra rouvrir ; les anciennes ne changent pas.`, { duree: 9e3 });
  else toast(`Enregistré dans ${store.nomFichier} à ${h}.`);
}
var disquetteEnCours = false;
$("#btn-enregistrer").addEventListener("click", async () => {
  if (suiteEnregistrement || !(store.fichier || store.telecharge && !choixEmplacementPossible())) return ouvrirEnregistrement();
  if (disquetteEnCours) return;
  disquetteEnCours = true;
  try {
    if (await enregistrer({ lieu: store.fichier ? "meme" : "telechargements" })) direEnregistre();
  } finally {
    disquetteEnCours = false;
  }
});
function ouvrirEnregistrement() {
  const f = $("#form-enreg"), premier = !!suiteEnregistrement;
  $("#t-enreg").textContent = premier ? "D'abord, créons votre fichier" : "Enregistrer mon dossier";
  $("#enreg-intro").textContent = premier ? "Tout ce que vous allez remplir ira dans ce fichier. Il reste sur votre ordinateur, rien n'est envoyé sur Internet." : "Le fichier reste sur votre ordinateur. Rien n'est envoyé sur Internet.";
  $("#enreg-annuler").textContent = premier ? "Plus tard" : "Annuler";
  const lie = !!store.fichier;
  $("#enreg-lieux").hidden = !lie;
  $("#enreg-fichier").textContent = store.nomFichier || "";
  f.elements.nom.value = (store.telecharge ? store.nomFichier.replace(/ \d{4}-\d\d-\d\d \d\dh\d\d\.lmnp$/, "") : store.nomFichier || nomParDefaut()).replace(/\.lmnp$/i, "");
  f.elements.lieu.value = lie ? "meme" : "autre";
  f.elements.nom.disabled = lie;
  f.elements.copie.disabled = false;
  f.elements.copie.checked = copieNavigateur();
  $("#enreg-mdp-label").hidden = !chiffrementPossible();
  f.elements.protege.checked = estProtege();
  montrerMotDePasse(false);
  montrerLieu();
  $("#dlg-enreg").showModal();
}
function montrerLieu() {
  const nom = !store.fichier && !store.telecharge && store.nomFichier;
  $("#enreg-lieu-note").textContent = $("#form-enreg").elements.lieu.value === "meme" ? "" : !choixEmplacementPossible() ? "Il arrivera dans vos téléchargements, avec le jour et l'heure à la fin du nom." : nom ? `Pour mettre à jour ${nom} : après « Enregistrer », choisissez ce fichier et acceptez de le remplacer.` : "Après « Enregistrer », choisissez où le ranger : dans Documents, par exemple.";
}
function montrerMotDePasse(changer2) {
  const f = $("#form-enreg"), oui = f.elements.protege.checked, saisir = oui && (changer2 || !estProtege());
  $("#enreg-mdp").hidden = !oui;
  $("#enreg-mdp-etat").hidden = saisir;
  $("#enreg-mdp-champs").hidden = !saisir;
  $("#enreg-mdp-erreur").textContent = "";
  f.elements.mdp.value = "";
  f.elements.mdp2.value = "";
  const copie2 = f.elements.copie;
  if (oui && !copie2.disabled) {
    copie2.dataset.choix = copie2.checked ? "oui" : "";
    copie2.checked = false;
  }
  if (!oui && copie2.disabled) copie2.checked = copie2.dataset.choix === "oui";
  copie2.disabled = oui;
  if (saisir && changer2) f.elements.mdp.focus();
}
$("#enreg-mdp-changer").addEventListener("click", () => montrerMotDePasse(true));
$("#form-enreg").addEventListener("change", (e) => {
  const f = e.currentTarget;
  if (e.target.name === "protege") montrerMotDePasse(e.target.checked && !estProtege());
  if (e.target.name === "lieu") {
    f.elements.nom.disabled = f.elements.lieu.value === "meme";
    montrerLieu();
  }
});
$("#form-enreg").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  if (envoiEnTraitement) return;
  const lieu = f.elements.lieu.value === "meme" ? "meme" : choixEmplacementPossible() ? "choisir" : "telechargements";
  const gardait = copieNavigateur();
  const veut = f.elements.protege.checked, choisit = veut && !$("#enreg-mdp-champs").hidden;
  if (choisit) {
    const defaut = critiquer(f.elements.mdp.value, f.elements.mdp2.value);
    $("#enreg-mdp-erreur").textContent = defaut;
    if (defaut) {
      f.elements.mdp.focus();
      return;
    }
  }
  envoiEnTraitement = true;
  if (choisit) await proteger(f.elements.mdp.value);
  else if (!veut && estProtege()) await proteger(null);
  f.elements.mdp.value = "";
  f.elements.mdp2.value = "";
  if (!estProtege()) choisirCopieNavigateur(f.elements.copie.checked);
  const nom = lieu === "meme" ? null : nomFichierSur(f.elements.nom.value);
  envoiEnCours = true;
  $("#dlg-enreg").close();
  let fait = false;
  try {
    fait = await enregistrer({ lieu, nom });
  } finally {
    envoiEnTraitement = false;
  }
  if (!fait && suiteEnregistrement) {
    if (estProtege()) montrerMotDePasse(false);
    $("#dlg-enreg").showModal();
  }
  if (fait) {
    if (f.elements.copie.checked) ecrireCopie();
    if (suiteEnregistrement) confirmerEnregistrement();
    else direEnregistre();
  }
  if (!f.elements.copie.checked) {
    if (jamaisEnregistreIci()) store.modifie = true;
    if (gardait) await oublierTout();
    rendre2();
  }
});
surMotDePasse((erreur2) => new Promise((repondre) => {
  const dlg5 = $("#dlg-mdp"), champ3 = $("#mdp-ouvrir");
  let reponse = null;
  const envoyer = (e) => {
    e.preventDefault();
    if (!champ3.value) return;
    reponse = champ3.value;
    dlg5.close();
  };
  $("#form-mdp").addEventListener("submit", envoyer);
  dlg5.addEventListener("close", () => {
    $("#form-mdp").removeEventListener("submit", envoyer);
    champ3.value = "";
    repondre(reponse);
  }, { once: true });
  $("#mdp-erreur").textContent = erreur2;
  champ3.value = "";
  dlg5.showModal();
  champ3.focus();
}));
for (const [champ3, erreur2] of [["#mdp-ouvrir", "#mdp-erreur"], ["#enreg-mdp-1", "#enreg-mdp-erreur"], ["#enreg-mdp-2", "#enreg-mdp-erreur"]]) $(champ3).addEventListener("input", () => {
  $(erreur2).textContent = "";
});
$("#grille-boite").innerHTML = OUTILS_BOITE.map(([id, t, s22]) => `<button type="button" class="carte-outil" data-vue="${id}"><strong>${esc(t)}</strong><span>${esc(s22)}</span></button>`).join("");
$("#btn-boite").addEventListener("click", () => $("#dlg-boite").showModal());
$("#dlg-boite").addEventListener("click", (e) => {
  if (e.target.closest("[data-vue]")) $("#dlg-boite").close();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fermer]");
  if (b) document.getElementById(b.dataset.fermer)?.close();
});
$("#btn-enregistrer-sous").addEventListener("click", () => {
  $("#menu-dossier").open = false;
  ouvrirEnregistrement();
});
for (const id of ["btn-confid", "btn-menu-confid"]) $("#" + id).addEventListener("click", () => {
  $("#menu-dossier").open = false;
  majConfidentialite();
  $("#dlg-confid").showModal();
});
$("#btn-confid-mode").addEventListener("click", async () => {
  const garder2 = !copieNavigateur();
  await reglerCopie(garder2);
  $("#dlg-confid").close();
  toast(garder2 ? "Ce navigateur garde maintenant une copie de travail." : "Ce navigateur ne garde plus rien : enregistrez votre fichier avant de fermer.", { duree: 6e3 });
});
$("#btn-confid-effacer").addEventListener("click", async () => {
  $("#dlg-confid").close();
  await effacerNavigateur();
});
$("#btn-ouvrir").addEventListener("click", () => {
  $("#menu-dossier").open = false;
});
document.addEventListener("click", (e) => {
  const m = $("#menu-dossier");
  if (m.open && !m.contains(e.target)) m.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#menu-dossier").open = false;
});
document.addEventListener("click", (e) => {
  const c = $("#contact"), lien = e.target.closest("[data-contact]");
  if (c.open && !c.contains(e.target)) c.open = false;
  if (!lien) return;
  const ou = vue3 ? vue3 === "accueil" ? "" : "outils" : `etape-${etape}`;
  lien.href = `contact.html#${new URLSearchParams({ motif: lien.dataset.contact, ou, v: $(".version-appli").textContent.replace(/^v/, "") })}`;
  confierContact();
  c.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#contact").open) {
    $("#contact").open = false;
    $("#contact summary").focus();
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "s") {
    e.preventDefault();
    $("#btn-enregistrer").click();
  }
});
var pasReprise = 0;
var PAS_REPRISE = [
  { titre: "Pour commencer : vous" },
  { titre: "Ce qu'il vous faut" },
  { titre: "Le bilan de l'an dernier" },
  { titre: "Vos biens et leurs amortissements" },
  { titre: "Les déficits non encore déduits" },
  { titre: "Ce qui se reporte encore" },
  { titre: "Tout est repris ?" }
];
function controleReprise(n) {
  const v = resultat.valeurs, R = store.dossier.reprise;
  if (n === 2) return v.ouv_ok ? "" : `Le bilan ne tombe pas juste : écart de ${euros(v.ecart_ouv)}. Vérifiez chaque montant, ou un poste oublié (banque, dette).`;
  if (n === 3) {
    const pb = calculerImmos(store.dossier).filter((i) => i.problemes.length && i.statut !== "acquis");
    if (pb.length) return `${pl(pb.length, "bien incomplet", "biens incomplets")} : ${pb.map((i) => i.designation || "sans nom").join(", ")}.`;
    if (!v.repBrut.ok) return `Total des valeurs : ${euros(v.brut_deb)}, alors que le bilan indique ${euros(Number(R.brut) || 0)} (case 028).`;
    if (!v.repAmort.ok) return `Total des cumuls : ${euros(v.amo_deb)}, alors que le bilan indique ${euros(Number(R.amort) || 0)} (case 030).`;
  }
  return "";
}
function biensReprise() {
  const d = store.dossier, v = resultat.valeurs, immos = calculerImmos(d);
  return `${immos.length ? cartesBiens(immos, d, { avant: true, libelle: (id) => libelleLogement(d, id) }) : `<p class="vide">Aucun bien pour l'instant.</p>`}
    ${totalBiens([["Valeurs (doit égaler la case 028)", v.brut_deb], ["Cumuls (doit égaler la case 030)", v.amo_deb]])}
    ${[v.repBrut, v.repAmort].some((x) => x.ok && x.ecart) ? `<p class="note" role="status">Écart de ${[v.repBrut, v.repAmort].filter((x) => x.ok && x.ecart).map((x) => euros(Math.abs(x.ecart))).join(" et ")} avec votre liasse : c'est un arrondi, vous n'avez rien à corriger.</p>` : ""}
    <button type="button" class="bouton" data-ajout-immo>+ Ajouter un bien</button>`;
}
var bienOuvert = null;
function ouvrirBien(id, { sortie = false } = {}) {
  bienOuvert = id;
  const dlg5 = $("#dlg-bien");
  rendreBien(sortie);
  if (!dlg5.open && bienOuvert) dlg5.showModal();
  dlg5.scrollTop = 0;
  dlg5.querySelector('[data-bind$=".designation"]')?.focus();
}
function rendreBien(sortie = false) {
  const dlg5 = $("#dlg-bien");
  if (!bienOuvert) return;
  const im = calculerImmos(store.dossier).find((x) => x.id === bienOuvert);
  if (!im) {
    bienOuvert = null;
    if (dlg5.open) dlg5.close();
    return;
  }
  const rouvrirBulle = garderBulle(dlg5);
  redessiner(dlg5, dlg5, () => fenetreBien(im, store.dossier, { options: optsLogement, sortie: sortie || !!dlg5.querySelector(".bien-sortie")?.open && dlg5.open }));
  bullesAide(dlg5);
  rouvrirBulle();
  marquerCases();
}
$("#dlg-bien").addEventListener("close", () => {
  const id = bienOuvert;
  bienOuvert = null;
  surbrillance = [];
  if (!id) return;
  const d = store.dossier, im = d.immos.find((x) => x.id === id);
  if (im && bienVide(im)) {
    d.immos = d.immos.filter((x) => x !== im);
    changer();
    return;
  }
  document.querySelector(`dialog[open] [data-bien="${CSS.escape(id)}"], #principal [data-bien="${CSS.escape(id)}"]`)?.focus();
});
var ligneOuverte = null;
function ouvrirLigne(id) {
  ligneOuverte = id;
  const dlg5 = $("#dlg-jl");
  rendreLigne2();
  if (!dlg5.open && ligneOuverte) dlg5.showModal();
  dlg5.scrollTop = 0;
}
function rendreLigne2() {
  const dlg5 = $("#dlg-jl");
  if (!ligneOuverte) return;
  const d = store.dossier, l = d.journal.find((x) => x.id === ligneOuverte);
  if (!l) {
    ligneOuverte = null;
    if (dlg5.open) dlg5.close();
    return;
  }
  redessiner(dlg5, dlg5, () => fenetreLigne(l, { categories: optsCategorie(choixLigne(d, l)), logements: d.logements.length > 1 ? optsLogement(l.logement) : "" }));
  marquerCases();
}
$("#dlg-jl").addEventListener("close", () => {
  const id = ligneOuverte;
  ligneOuverte = null;
  if (id) document.querySelector(`[data-jl="${CSS.escape(id)}"]`)?.focus();
});
function blocVous() {
  const b = store.dossier.bien;
  return `<p>On commence par le plus facile. Ces informations iront en tête de votre liasse. Elles restent dans votre fichier.</p><div class="champs champs-2">
    ${champ("bien.prenom", "Prénom", b.prenom, { attrs: 'autocomplete="given-name" maxlength="40"' })}
    ${champ("bien.nom", "Nom", b.nom, { ou: "Le nom du propriétaire qui déclare la location, écrit comme sur son avis d'impôt.", attrs: 'autocomplete="family-name" maxlength="150"' })}
    ${champAdresse("bien.domicile", "Adresse de votre domicile", b.domicile, { domicile: true, ou: "Là où vous habitez, pas le logement loué." })}</div>`;
}
var vousRempli = () => {
  const b = store.dossier.bien;
  return !!(b.nom && b.prenom && b.domicile);
};
function corpsReprise() {
  const n = store.dossier.annee - 1, i = pasReprise, total3 = PAS_REPRISE.length;
  const erreur2 = controleReprise(i);
  const contenu = [
    blocVous,
    () => `<p>Vous allez recopier votre liasse ${n} (faite par vous, un comptable ou un autre logiciel). Gardez ces documents sous la main :</p>
      <ul class="liste-docs"><li><strong>La liasse ${n}</strong> : le document qui porte les numéros 2031 et 2033-A à 2033-G. Si vous êtes au réel depuis plus d'un an, gardez aussi les liasses d'avant.</li>
      <li><strong>Le tableau d'amortissement</strong> (ou « état des immobilisations ») : une ligne par bien. Votre comptable le remet avec la liasse.</li>
      <li><strong>La page « article 39 C »</strong>, jointe à la liasse. Elle peut être absente ou vide. L'appli vous dira où regarder à la place.</li>
      <li><strong>La 2042-C-PRO</strong>, annexe de votre déclaration de revenus ${n} : dans votre espace particulier, sur impots.gouv.fr.</li></ul>
      <h3>Où lire ces numéros ?</h3>${figureFormulaires()}
      <p>Comptez 15 minutes. Chaque case vous dit où regarder, et quoi faire si vous ne trouvez rien.</p>`,
    () => `<p>Recopiez les cases indiquées. Un « ? » explique chaque ligne.</p>${exempleBilan()}<div class="champs champs-bilan">${blocBilanPrincipal()}</div><p>Les autres lignes sont souvent vides : ne recopiez que celles qui ont un montant sur votre liasse.</p>${blocAutresPostes({ cloture: false })}${etatOuverture()}`,
    () => `<p class="encart"><strong>Prenez le tableau d'amortissement</strong> (ou « état des immobilisations ») remis par votre comptable avec la liasse. Vous ne l'avez pas ? Demandez-le-lui : la liasse ne donne que les totaux, pas le détail de chaque bien.</p><p>Une carte par ligne de ce tableau : terrain (jamais amorti), chaque partie du logement (gros œuvre, toiture, aménagements intérieurs…), puis les meubles. Le « ? » d'une carte explique ce qu'elle contient. Le cumul est celui au 31/12/${n}.</p>${biensReprise()}`,
    () => `${rappelFormulaires()}${blocDeficits()}`,
    () => `${rappelFormulaires()}<div class="champs champs-bilan">${blocSuivis()}</div>`,
    () => {
      const cs2 = resultat.controles.filter((c) => c.etape === 2 || c.titre.startsWith("Reprise"));
      const ok = [2, 3].every((k2) => !controleReprise(k2));
      return `<div class="etat ${ok ? "pret" : "bloquant"}" role="status"><span>${ok ? `Votre liasse ${n} est reprise. Le bilan d'ouverture et le détail des biens tombent juste.` : "Il reste un écart : revenez à la partie signalée."}</span></div>
        <ul class="liste-docs">${cs2.map((c) => `<li><span class="niveau ${c.niveau}">${{ ok: "OK", verifier: "À vérifier", alerte: "Alerte" }[c.niveau]}</span> ${esc(c.titre)} — ${esc(c.detail)}</li>`).join("")}</ul>`;
    }
  ][i]();
  return `<div class="nl">
    <div class="nl-tete"><div><p class="nl-pas" aria-hidden="true">Partie ${i + 1} sur ${total3}</p><h2 id="t-reprise">${esc(PAS_REPRISE[i].titre)}</h2></div><button type="button" class="nl-fermer" data-fermer="dlg-reprise" aria-label="Fermer (vos saisies sont gardées)">✕</button></div>
    <div class="nl-progres nl-progres-${total3}" aria-hidden="true">${PAS_REPRISE.map((_, k2) => `<i class="${k2 <= i ? "fait" : ""}"></i>`).join("")}</div>
    <p class="sr-only">Partie ${i + 1} sur ${total3}.</p>
    <div class="reprise-contenu">${contenu}</div>
    <div class="reprise-pied">${erreur2 ? `<p class="nl-erreur" role="alert" tabindex="-1">${esc(erreur2)}</p>` : ""}
    <div class="nl-actions">${i > 0 ? '<button type="button" class="bouton" data-reprise="retour">Retour</button>' : "<span></span>"}
      ${i < total3 - 1 ? `<button type="button" class="bouton citron" data-reprise="suivant" ${erreur2 ? 'aria-disabled="true"' : ""}>${i === 1 ? "C'est parti" : "Suivant"}</button>` : '<button type="button" class="bouton citron" data-reprise="fin">Terminer</button>'}</div></div>
  </div>`;
}
function redessiner(dlg5, zone2, html) {
  const a = document.activeElement;
  const garde = a && dlg5.contains(a) ? { bind: a.dataset.bind, radio: a.type === "radio" ? a.value : null, deficit: a.dataset.deficit, adresse: a.dataset.adresse, part: a.dataset.part, rep: a.dataset.reprise, debut: a.selectionStart, fin: a.selectionEnd, valeur: a.tagName === "INPUT" ? a.value : null, defaut: a.tagName === "INPUT" ? a.defaultValue : null } : null;
  zone2.innerHTML = html();
  if (garde) {
    const sel = garde.bind ? `[data-bind="${CSS.escape(garde.bind)}"]${garde.radio === null ? "" : `[value="${CSS.escape(garde.radio)}"]`}` : garde.deficit ? `[data-deficit="${CSS.escape(garde.deficit)}"]` : garde.adresse ? `[data-adresse="${CSS.escape(garde.adresse)}"][data-part="${CSS.escape(garde.part)}"]` : garde.rep ? `[data-reprise="${CSS.escape(garde.rep)}"]` : null;
    const el3 = sel && dlg5.querySelector(sel);
    if (el3) {
      if (garde.valeur !== null && garde.valeur !== garde.defaut && el3.tagName === "INPUT") el3.value = garde.valeur;
      el3.focus({ preventScroll: true });
      if (typeof garde.debut === "number" && el3.setSelectionRange) {
        try {
          el3.setSelectionRange(garde.debut, garde.fin);
        } catch {
        }
      }
    }
  }
}
function rendreReprise() {
  const dlg5 = $("#dlg-reprise");
  if (!dlg5.open) return;
  const rouvrirBulle = garderBulle(dlg5);
  redessiner(dlg5, $("#reprise-corps"), corpsReprise);
  dlg5.querySelectorAll(".champs-bilan").forEach(bullesAide);
  rouvrirBulle();
}
function degagerCase(e) {
  const dlg5 = e.currentTarget, pied = dlg5.querySelector(".reprise-pied, .rel-pied"), el3 = e.target;
  if (!pied?.offsetHeight || pied.contains(el3) || el3 === dlg5 || !el3.matches(":focus-visible")) return;
  const r = el3.getBoundingClientRect(), haut = dlg5.getBoundingClientRect().top + 12, bas = pied.getBoundingClientRect().top - 12;
  if (r.bottom > bas) dlg5.scrollTop += Math.min(r.bottom - bas, r.top - haut);
  else if (r.top < haut) dlg5.scrollTop -= haut - r.top;
}
for (const id of ["#dlg-reprise", "#dlg-zero", "#dlg-releve"]) $(id).addEventListener("focusin", degagerCase);
var messageAccueil = null;
var A_REMPLIR = { 1: "votre nom, votre SIRET et vos adresses", 2: "le bilan au 1er janvier", 3: "vos biens amortis", 4: "votre prêt", 5: "vos loyers et vos dépenses", 6: "les derniers contrôles" };
function retourAccueil(fait) {
  const suite2 = vousRempli();
  const n = [1, 2, 3, 4, 5].find((e) => !etapeFaite2(e, store.dossier, resultat)) || 6;
  messageAccueil = { fait, etape: n, titre: ETAPES2[n - 1].titre, quoi: n === 1 && suite2 ? "votre SIRET, l'adresse du logement et votre situation" : A_REMPLIR[n], commencee: n === 1 && suite2, confirmer: n < 6 && !manques(n, store.dossier, resultat).length };
  allerA("accueil");
}
function ouvrirReprise() {
  pasReprise = vousRempli() ? 1 : 0;
  $("#dlg-reprise").showModal();
  rendreReprise();
  const cases3 = [...$("#reprise-corps").querySelectorAll(".reprise-contenu input")];
  (cases3.find((c) => !c.value) || $("#dlg-reprise").querySelector('[data-reprise="suivant"]'))?.focus();
}
$("#dlg-reprise").addEventListener("close", () => {
  $("#reprise-corps").replaceChildren();
});
$("#dlg-reprise").addEventListener("click", (e) => {
  const b = e.target.closest("[data-reprise]");
  if (!b) return;
  const dlg5 = $("#dlg-reprise");
  if (b.dataset.reprise === "retour") pasReprise = Math.max(0, pasReprise - 1);
  if (b.dataset.reprise === "suivant") {
    if (controleReprise(pasReprise)) {
      dlg5.querySelector(".nl-erreur")?.focus();
      return;
    }
    pasReprise = Math.min(PAS_REPRISE.length - 1, pasReprise + 1);
  }
  if (b.dataset.reprise === "fin") {
    dlg5.close();
    retourAccueil(`Votre liasse ${store.dossier.annee - 1} est recopiée.`);
    return;
  }
  rendreReprise();
  dlg5.scrollTop = 0;
  dlg5.querySelector('.reprise-contenu input, .reprise-contenu select, [data-reprise="suivant"], [data-reprise="fin"]')?.focus();
});
var apresOuverture = null;
function suiteOuverture() {
  const a = apresOuverture;
  apresOuverture = null;
  if (a === "annee") {
    allerA("annee");
    toast("Ancien dossier ouvert. Créez maintenant le dossier de l'année suivante.");
  }
}
var identite = null;
function dossierDepart() {
  const d = dossierVide();
  if (identite) {
    d.bien.prenom = identite.prenom;
    d.bien.nom = identite.nom.toUpperCase();
  }
  return d;
}
function ouvrirDepart() {
  const p3 = identite?.prenom || store.dossier.bien.prenom;
  $("#t-depart").textContent = p3 ? `${salutation()} ${p3}, par quoi commence-t-on ?` : "Par quoi commence-t-on ?";
  $("#dlg-depart").showModal();
}
$("#dlg-depart").addEventListener("click", (e) => {
  const dlg5 = $("#dlg-depart");
  const b = e.target.closest("[data-depart]");
  if (!b) return;
  const choix2 = b.dataset.depart;
  const vierge = !store.depuisBrouillon && !store.fichier && !store.modifie;
  if ((choix2 === "nouveau" || choix2 === "liasse") && store.modifie && !confirm("Votre dossier actuel a des modifications non enregistrées. Commencer un nouveau dossier quand même ?")) return;
  dlg5.close();
  if (choix2 === "nouveau") {
    remplacer(dossierDepart());
    allerA(1);
    enregistrerDabord(() => $("#principal").focus({ preventScroll: true }));
    return;
  }
  if (choix2 === "liasse") {
    const d = dossierDepart();
    d.reprise.premierReel = false;
    remplacer(d);
    allerA(2);
    enregistrerDabord(ouvrirReprise);
    return;
  }
  if (choix2 === "ancien") apresOuverture = "annee";
  if (vierge) store.modifie = false;
  $("#btn-ouvrir").click();
});
$("#btn-depart").addEventListener("click", () => {
  $("#menu-dossier").open = false;
  ouvrirDepart();
});
$("#btn-ouvrir").addEventListener("click", async () => {
  if (store.modifie && !confirm("Votre dossier actuel a des modifications non enregistrées. Ouvrir un autre dossier quand même ?")) return;
  if ("showOpenFilePicker" in window) {
    try {
      const [h] = await window.showOpenFilePicker({ types: [{ description: "Dossier LMNP pas à pas", accept: { "application/json": [".lmnp", ".json"] } }] });
      await ouvrirDepuisFichier(await h.getFile(), h);
      const auto = await activerAuto(h);
      rendre2();
      suiteOuverture();
      return toast(auto ? "Dossier ouvert." : "Dossier ouvert. Avant de fermer, cliquez sur la disquette. Si le navigateur demande l'autorisation de modifier le fichier, acceptez.");
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.message) return toast(e.message);
    }
  }
  $("#fichier").click();
});
$("#fichier").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    await ouvrirDepuisFichier(f);
    toast("Dossier ouvert.");
    suiteOuverture();
  } catch (err) {
    toast(err.message);
  }
  e.target.value = "";
});
window.addEventListener("beforeunload", (e) => {
  if (store.modifie) {
    e.preventDefault();
    e.returnValue = "";
  }
});
window.addEventListener("hashchange", () => {
  const fenetre2 = history.state?.ecran && [...document.querySelectorAll("dialog[open]")].pop();
  if (fenetre2) {
    if (fenetre2.dispatchEvent(new Event("cancel", { cancelable: true }))) fenetre2.close();
    if (location.hash !== hashEcran()) history.pushState({ ecran: true }, "", hashEcran());
    return;
  }
  if (!location.hash) {
    vue3 = "accueil";
    history.replaceState({ ecran: true }, "", hashEcran());
    return rendre2();
  }
  const v = (location.hash.match(/vue-([a-z-]+)/) || [])[1];
  if (v && v !== vue3 && estEcran(v)) return allerA(v);
  const n = etapeDuHash(location.hash);
  if (n && (vue3 || n !== etape)) allerA(n);
});
var ctx = {
  dessinerBientot: () => dessinerBientot(),
  get messageAccueil() {
    return messageAccueil;
  },
  store,
  changer,
  modifier,
  remplacer,
  toast,
  uid,
  calculer,
  get resultat() {
    return resultat;
  },
  get dossier() {
    return store.dossier;
  },
  get acces() {
    return acces2;
  },
  blocDeblocage,
  aller: (cible) => allerA(cible),
  rendre: () => rendre2(),
  ouvrirLigne: (id) => ouvrirLigne(id),
  enregistrer,
  fenetre: (dlg5, html) => {
    redessiner(dlg5, dlg5, () => html);
    bullesAide(dlg5);
  }
};
var boutonEnfonce = false;
var dessinEnAttente = false;
var secours = 0;
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest?.('button, a[href], [role="button"], summary, label:has(input[type="radio"], input[type="checkbox"])')) return;
  boutonEnfonce = true;
  clearTimeout(secours);
  secours = setTimeout(finClic, 600);
}, true);
function finClic() {
  if (!boutonEnfonce) return;
  boutonEnfonce = false;
  clearTimeout(secours);
  if (dessinEnAttente) setTimeout(() => {
    if (dessinEnAttente) {
      dessinEnAttente = false;
      rendre2();
      planifierReprise();
    }
  }, 0);
}
document.addEventListener("keydown", finClic, true);
document.addEventListener("pointerup", finClic, true);
var fermerListes = (sauf) => document.querySelectorAll(".fil-outils-tel[open]").forEach((x) => {
  if (!x.contains(sauf)) x.open = false;
});
document.addEventListener("click", (e) => fermerListes(e.target));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fermerListes(null);
});
document.addEventListener("pointercancel", finClic, true);
var saisieEnCours = false;
var dessinDiffere = 0;
abonner(() => {
  if (boutonEnfonce || enTrainDeDater() && generationVue === store.generation) {
    resultat = calculer(store.dossier);
    dessinEnAttente = true;
    return;
  }
  if (saisieEnCours) {
    resultat = calculer(store.dossier);
    clearTimeout(dessinDiffere);
    dessinDiffere = setTimeout(() => {
      if (!boutonEnfonce && !enTrainDeDater()) {
        rendre2();
        planifierReprise();
      } else dessinEnAttente = true;
    }, 0);
    return;
  }
  dessinEnAttente = false;
  rendre2();
  planifierReprise();
});
var repriseEnAttente = 0;
function planifierReprise() {
  clearTimeout(repriseEnAttente);
  repriseEnAttente = setTimeout(() => {
    rendreReprise();
    rendreBien();
    rendreLigne2();
  }, 0);
}
for (const m of MODULES) if (m.init) m.init(ctx);
identite = lireInscription();
if (identite && !store.depuisBrouillon) remplacer(dossierDepart());
rendre2();
if (identite || !store.depuisBrouillon) ouvrirDepart();
else proposerReprise();
surveillerOnglets();
if (effacementRecent()) toast("Ce navigateur ne garde plus aucune donnée de l'appli. Les fichiers enregistrés sur l'ordinateur ne sont pas touchés.", { duree: 8e3 });
if (false) {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {
  });
}
$("#dlg-choix-reprise").addEventListener("click", (e) => {
  const b = e.target.closest("[data-choix]");
  if (!b) return;
  $("#dlg-choix-reprise").close();
  const zero = b.dataset.choix === "zero";
  if (store.dossier.reprise.premierReel !== zero) {
    modifier("reprise.premierReel", zero);
    changer();
  }
  enregistrerDabord(() => {
    if (!zero) return ouvrirReprise();
    $("#zero-vous").innerHTML = blocVous();
    bullesAide($("#zero-vous"));
    pasZero = vousRempli() ? 1 : 0;
    montrerZero();
    $("#dlg-zero").showModal();
    if (!pasZero) $("#zero-vous").querySelector("input")?.focus();
  });
  $("#dlg-zero").addEventListener("close", () => {
    $("#zero-vous").replaceChildren();
  });
});
var pasZero = 0;
function montrerZero() {
  const pas = [...document.querySelectorAll("#dlg-zero [data-zero-pas]")];
  pas.forEach((p3, i) => {
    p3.hidden = i !== pasZero;
  });
  document.querySelectorAll("#dlg-zero .nl-progres i").forEach((t, i) => t.classList.toggle("fait", i <= pasZero));
  $("#zero-num").textContent = `Partie ${pasZero + 1} sur ${pas.length}`;
  $("#t-zero").textContent = pas[pasZero].dataset.titre;
  $("#zero-retour").hidden = pasZero === 0;
  $("#zero-suivant").hidden = pasZero === pas.length - 1;
  $("#zero-fin").hidden = pasZero !== pas.length - 1;
}
$("#dlg-zero").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "zero-retour") {
    pasZero = Math.max(0, pasZero - 1);
    montrerZero();
  }
  if (b.id === "zero-suivant") {
    pasZero = Math.min(document.querySelectorAll("#dlg-zero [data-zero-pas]").length - 1, pasZero + 1);
    montrerZero();
  }
  if (b.id === "zero-fin") {
    $("#dlg-zero").close();
    retourAccueil("C'est noté.");
  }
});

// src/essai.js
var ACHATS = "lmnp-essai:achats";
var lire7 = () => {
  try {
    return JSON.parse(localStorage.getItem(ACHATS)) || [];
  } catch {
    return [];
  }
};
var garder = (l) => {
  try {
    localStorage.setItem(ACHATS, JSON.stringify(l));
  } catch {
  }
};
var el2 = (t, x = {}, ...e) => {
  const n = document.createElement(t);
  for (const [k2, v] of Object.entries(x)) k2 in n ? n[k2] = v : n.setAttribute(k2, v);
  n.append(...e);
  return n;
};
var b64 = (o) => btoa(String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var zone = el2("div", { id: "ess", hidden: true, role: "dialog", ariaModal: "true", ariaLabel: "Page de paiement (essai)" });
var DETAIL = { declaration: "Toutes les cases, les formulaires PDF et le FEC de l'année. Corrections comprises." };
async function fabriquer(annee, ref, produits) {
  const k2 = await crypto.subtle.importKey("jwk", CLE_ESSAI, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const te = new TextEncoder();
  const m = "LMNP1." + b64(te.encode(JSON.stringify({ v: 1, m: "e", a: annee, e: ref, p: produits, d: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), i: b64(crypto.getRandomValues(new Uint8Array(6))) })));
  return m + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k2, te.encode(m)));
}
function page2(titre, ...e) {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  zone.replaceChildren(
    el2("div", { className: "ess-bandeau", textContent: "Essai : aucun vrai paiement, aucun mail envoyé, aucun vrai code." }),
    el2("main", {}, el2("h1", { textContent: titre, tabIndex: -1 }), ...e, el2("p", {}, el2("button", { textContent: "Revenir à l'appli", onclick: fermer2 })))
  );
  zone.hidden = false;
  zone.scrollTop = 0;
  zone.querySelector("h1").focus();
}
var retour = null;
function fermer2() {
  zone.hidden = true;
  retour?.focus?.();
}
var p = (t, c = "") => el2("p", { className: c, textContent: t });
var total2 = (l) => l.reduce((s3, k2) => s3 + prixDuJour(VENTE.produits[k2]), 0);
var noms = (l) => l.map((k2) => VENTE.produits[k2].nom).join(" + ");
function choix(c, erreur2) {
  const cases22 = Object.entries(VENTE.produits).map(([k2, x]) => el2("label", { className: "choix" }, el2("input", { type: "checkbox", value: k2, checked: c.produits.includes(k2) }), el2("strong", { textContent: `${x.nom} ${c.annee} : ${prixDuJour(x)} €` }), el2("br"), el2("span", { className: "petit", textContent: DETAIL[k2] || "" })));
  page2(
    "Votre choix",
    ...erreur2 ? [p(erreur2, "erreur")] : [],
    ...cases22,
    el2("p", {}, el2("button", { className: "p", textContent: "Voir le total", onclick: () => {
      const l = cases22.map((x) => x.querySelector("input")).filter((i) => i.checked).map((i) => i.value);
      if (l.length) recap({ ...c, produits: l });
      else choix({ ...c, produits: [] }, "Cochez au moins une ligne.");
    } })),
    p(`Référence : ${afficherReference(c.ref)}. Elle doit être identique à celle affichée dans l'appli.`, "petit")
  );
}
function recap(c, erreur2) {
  const mail = el2("input", { type: "email", id: "ess-mail", value: c.mail || "essai@exemple.fr", maxLength: 254 });
  const cgv = el2("input", { type: "checkbox", id: "ess-cgv" }), accord = el2("input", { type: "checkbox", id: "ess-accord" });
  page2(
    `Payer ${total2(c.produits)} €`,
    ...erreur2 ? [p(erreur2, "erreur")] : [],
    el2("ul", {}, ...c.produits.map((k2) => el2("li", {}, `${VENTE.produits[k2].nom} ${c.annee} : `, el2("strong", { textContent: prixDuJour(VENTE.produits[k2]) + " €" })))),
    ...c.produits.map((k2) => phraseLancement(VENTE.produits[k2])).filter(Boolean).map((t) => p(t, "petit")),
    p(`Total : ${total2(c.produits)} €`, "prix"),
    p("Pour un SIRET et une année. Aucun renouvellement automatique."),
    p(`Référence : ${afficherReference(c.ref)}`, "petit"),
    el2("label", {}, "Votre adresse mail, pour recevoir le code", mail),
    el2("label", {}, cgv, "J'ai lu et j'accepte les conditions de vente."),
    el2("label", {}, accord, "Je demande à recevoir mon code tout de suite, avant la fin du délai de rétractation de 14 jours. Je reconnais que je perdrai mon droit de rétractation dès que le code m'aura été fourni."),
    el2("p", {}, el2("button", { className: "p", textContent: `Commander et payer ${total2(c.produits)} €`, onclick: () => {
      const d = { ...c, mail: mail.value.trim() };
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.mail)) return recap(d, "Vérifiez l'adresse mail : c'est là que le code est envoyé.");
      if (!cgv.checked || !accord.checked) return recap(d, "Cochez les deux cases pour continuer.");
      const payes = lire7().filter((a) => a.ref === d.ref && a.annee === d.annee && a.mail.toLowerCase() === d.mail.toLowerCase()).flatMap((a) => a.produits);
      const reste = d.produits.filter((k2) => !payes.includes(k2));
      if (!reste.length) return page2("Déjà payé", p(`Vous avez déjà payé cela avec cette adresse : ${noms(d.produits)}. Rien de plus n'a été débité.`), el2("p", {}, el2("button", { textContent: "J'ai perdu mon code", onclick: perdu })));
      if (reste.length < d.produits.length) return recap({ ...d, produits: reste }, `Déjà payé avec cette adresse, donc retiré : ${noms(d.produits.filter((k2) => payes.includes(k2)))}. Voici le nouveau total.`);
      banque(d);
    } }), ...Object.keys(VENTE.produits).length > 1 ? [el2("button", { textContent: "Changer mon choix", onclick: () => choix(c) })] : [])
  );
}
function banque(c) {
  page2(
    "Paiement simulé",
    p("Ici, le vrai prestataire demandera la carte. Choisissez ce qui se passe."),
    p(`${total2(c.produits)} €`, "prix"),
    el2(
      "p",
      {},
      el2("button", { className: "p", textContent: "Accepter le paiement", onclick: async () => {
        const code = await fabriquer(c.annee, c.ref, c.produits);
        garder([...lire7(), { ...c, code }]);
        merci({ ...c, code });
      } }),
      el2("button", { textContent: "Refuser", onclick: () => page2("Le paiement n'a pas abouti", p("Rien n'a été débité."), el2("p", {}, el2("button", { className: "p", textContent: "Réessayer", onclick: () => recap(c) }))) })
    )
  );
}
function merci(c) {
  const t = el2("textarea", { readOnly: true, value: c.code, ariaLabel: "Votre code" });
  const b = el2("button", { className: "p", textContent: "Copier le code et revenir à l'appli", onclick: async () => {
    try {
      await navigator.clipboard.writeText(c.code);
    } catch {
      t.focus();
      t.select();
      b.textContent = "Copie refusée : copiez le texte sélectionné";
      return;
    }
    fermer2();
    const i = document.getElementById("licence-code");
    if (i) {
      i.scrollIntoView({ block: "center" });
      i.focus();
    }
  } });
  page2("Merci, voici votre code", p("Collez-le dans l'appli : étape 7, « Votre code »."), t, el2("p", {}, b), p(`En vrai, il serait aussi envoyé à ${c.mail}.`), p(`${noms(c.produits)}, année ${c.annee}, référence ${afficherReference(c.ref)}.`, "petit"));
}
function perdu() {
  const l = lire7();
  page2(
    "J'ai perdu mon code",
    p("En vrai, le code repart par mail à l'adresse du paiement. Pour l'essai, voici vos achats simulés :"),
    ...l.length ? l.map((c) => el2("p", {}, el2("button", { textContent: `${noms(c.produits)} ${c.annee}, ${c.mail}`, onclick: () => merci(c) }))) : [p("Aucun achat pour le moment.")]
  );
}
var neutraliser = () => document.querySelectorAll("a[href]:not([data-ess])").forEach((a) => {
  const h = a.getAttribute("href");
  if (!h.startsWith(VENTE.adresse + "/") && true) return;
  if (/^(#|mailto:|blob:|data:)/.test(h) || a.hasAttribute("download") || /^https:/.test(h) && !h.startsWith(VENTE.adresse + "/")) return;
  a.dataset.ess = h;
  a.setAttribute("href", "#");
  a.removeAttribute("target");
});
neutraliser();
new MutationObserver(neutraliser).observe(document.body, { childList: true, subtree: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[data-ess]");
  if (!a) return;
  const h = a.dataset.ess;
  e.preventDefault();
  e.stopPropagation();
  retour = a;
  if (!h.startsWith(VENTE.adresse + "/")) return page2("Cette page n'est pas dans l'essai", p("L'essai ne contient que l'appli et le paiement."));
  if (h.includes("/perdu.php")) return perdu();
  if (h.includes("/renoncer.php")) return page2("Renoncer au contrat", p("En vrai, cette page demande votre nom, votre adresse mail et la référence de l'achat, puis vous envoie un accusé de réception. Elle n'est pas dans l'essai."));
  const q = new URL(h).searchParams;
  (Object.keys(VENTE.produits).length > 1 ? choix : recap)({ ref: lireReference(q.get("r")), annee: Number(q.get("a")), produits: [q.get("p")].filter((k2) => k2 in VENTE.produits) });
}, true);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !zone.hidden) fermer2();
});
document.body.prepend(el2(
  "div",
  { className: "ess-bandeau" },
  "Version d'essai, dossier inventé. ",
  el2("button", { textContent: "Étape 7", onclick: () => {
    location.hash = "#etape-7";
  } }),
  el2("button", { textContent: "Quittances", onclick: () => {
    location.hash = "#vue-quittances";
  } }),
  el2("button", { textContent: "Tout remettre à zéro", onclick: () => {
    try {
      Object.keys(localStorage).filter((k2) => /^lmnp-essai/.test(k2)).forEach((k2) => localStorage.removeItem(k2));
    } catch {
    }
    window.__lmnpFin = true;
    location.reload();
  } })
));
document.body.append(zone);
if (false) {
  const bloque = (quoi) => page2("Pas possible dans l'essai", p(`${quoi} : le cadre de cette page d'essai le bloque. Dans la vraie appli, cela marche.`));
  const clic = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function() {
    if (this.hasAttribute("download")) return bloque("Enregistrer un fichier");
    if (/^mailto:/.test(this.href)) return bloque("Ouvrir votre messagerie");
    return clic.call(this);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[download],a[href^="mailto:"]');
    if (a) {
      e.preventDefault();
      bloque(a.hasAttribute("download") ? "Enregistrer un fichier" : "Ouvrir votre messagerie");
    }
  }, true);
  window.print = () => bloque("Imprimer");
}
