// Dossiers FICTIFS pour le test « golden » du millésime (tests/millesime-golden.test.mjs).
// Ils reprennent les dossiers des autres tests et ajoutent des variantes qui passent par toutes les branches
// de la liasse et des contrôles (déficit, limite 39 C, premier exercice, mise au rebut, seuils, logements…).
// Aucune donnée réelle : noms, adresses et montants sont inventés.
import { dossierVide } from '../../js/engine.js';
import { construireAnneeSuivante } from '../../js/annee.js';

const p2 = (n) => String(n).padStart(2, '0');
const loyers = (d, an, montant, { jour = 5, logement } = {}) => {
  for (let m = 1; m <= 12; m++) d.journal.push({ id: `l${logement || ''}${m}`, date: `${an}-${p2(m)}-${p2(jour)}`, libelle: 'Loyer', categorie: 'loyers', montant, justificatif: 'q', ...(logement ? { logement } : {}) });
};

/** Dossier de tests/engine.test.mjs. */
function moteur(an = 2026) {
  const d = dossierVide(an);
  d.reprise = { brut: 150000, amort: 10000, capitaux: 100000, emprunt: 40000, ard: 0, deficit: 0, alur: 0, pv: 0 };
  d.foyer.autresRevenus = 30000;
  d.foyer.rembN1 = 4000;
  d.optionSuperSimplifiee = true;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 50, cumulDebut: 4000 },
    { id: 'a', designation: 'Aménagements', poste: 'constructions', miseEnService: '2024-01-01', valeur: 15000, duree: 10, cumulDebut: 3000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2024-01-01', valeur: 5000, duree: 5, cumulDebut: 3000 },
  ];
  loyers(d, an, 650);
  d.journal.push({ id: 'c1', date: `${an}-03-01`, libelle: 'Copro', categorie: 'copro', montant: 1200, justificatif: 'x' });
  d.journal.push({ id: 'tf', date: `${an}-10-01`, libelle: 'TF', categorie: 'taxe_fonciere', montant: 800, justificatif: 'x' });
  d.journal.push({ id: 'cfe', date: `${an}-11-15`, libelle: 'CFE', categorie: 'cfe', montant: 200, justificatif: 'x' });
  d.journal.push({ id: 'cp', date: `${an}-02-01`, libelle: 'Logiciel', categorie: 'compta', montant: 39, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 100, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  return d;
}

/** Dossier de tests/reprise.test.mjs : déficits par année (dont un périmé), autres postes du bilan. */
function reprise() {
  const d = dossierVide(2026);
  d.bien.nom = 'EXEMPLE Camille';
  d.reprise = {
    brut: 150000, amort: 10000, capitaux: 99500, emprunt: 40000, ard: 300, deficit: 0, alur: 0, pv: 2000,
    deficits: [{ annee: 2016, montant: 400 }, { annee: 2021, montant: 1500 }, { annee: 2014, montant: 99 }],
    bilan: { clients: 0, creances: 0, dispo: 500, cca: 0, depot: 1000, fournisseurs: 0, autresDettes: 0, pca: 0 },
  };
  d.cloture = { clients: 650, creances: null, dispo: 1200, cca: null, depot: null, fournisseurs: 180, autresDettes: null, pca: null };
  d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 3700; d.optionSuperSimplifiee = true;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2022-03-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2022-03-01', valeur: 110000, duree: 50, cumulDebut: 7000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2022-03-01', valeur: 10000, duree: 10, cumulDebut: 3000 },
  ];
  loyers(d, 2026, 700);
  d.journal.push({ id: 'tf', date: '2026-10-01', libelle: 'TF', categorie: 'taxe_fonciere', montant: 900, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 90, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  return d;
}

/** Dossier de tests/pdf-liasse.test.mjs : mise au rebut (cadre III du 2033-C), tous les postes du bilan. */
function pdf() {
  const d = dossierVide(2026);
  d.bien.courteDuree = 'non';
  d.reprise = { ...d.reprise, brut: 200650, amort: 20650, capitaux: 82000, emprunt: 100000, ard: 300,
    bilan: { ...d.reprise.bilan, dispo: 2000, depot: 1000, clients: 700, fournisseurs: 100, pca: 50, cca: 40, creances: 10, autresDettes: 0 } };
  d.reprise.capitaux = 200650 - 20650 + 2000 + 700 + 40 + 10 - 100000 - 1000 - 100 - 50;
  d.immos = [
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2020-01-01', valeur: 200000, duree: 40, cumulDebut: 20000 },
    { id: 'l', designation: 'Lave-linge', poste: 'autres', miseEnService: '2020-01-01', valeur: 650, duree: 3, cumulDebut: 650, sortie: '2026-03-01' },
    { id: 'm', designation: 'Canapé', poste: 'autres', miseEnService: '2026-06-01', valeur: 1200, duree: 5, cumulDebut: 0 },
  ];
  d.journal = [
    ...Array.from({ length: 12 }, (_, i) => ({ id: 'q' + i, date: `2026-${p2(i + 1)}-05`, categorie: 'loyers', montant: 1000 })),
    { id: 'a', date: '2026-06-01', categorie: 'achat_amortissable', montant: 1200 },
    { id: 'p', date: '2026-03-01', categorie: 'copro', montant: 900 },
  ];
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 400, interets: 150, assurance: 12 };
  d.emprunt.crdBanque = 95200;
  d.foyer.rembN1 = 4900;
  Object.assign(d.cloture, { dispo: 3500, clients: 1000, fournisseurs: 0, pca: 0, cca: 60, creances: 0, depot: 1000 });
  return d;
}

/** Deux logements (tests/logements.test.mjs), achats de l'année, une ligne non rattachée. */
function deuxLogements() {
  const d = dossierVide(2026);
  d.bien.courteDuree = 'non';
  d.logements = [{ id: 'A', adresse: '12 rue des Lilas, Lyon' }, { id: 'B', adresse: '4 place Bellecour, Lyon' }];
  d.bien.adresse = d.logements[0].adresse;
  loyers(d, 2026, 600, { logement: 'A' });
  loyers(d, 2026, 800, { logement: 'B' });
  d.journal.push({ id: 'p', date: '2026-04-02', libelle: 'Plombier', categorie: 'entretien', montant: 300, justificatif: '', remarque: '' });
  d.immos = [
    { id: 'ma', designation: 'Meubles A', poste: 'autres', miseEnService: '2026-01-01', valeur: 3000, duree: 5, cumulDebut: 0, logement: 'A' },
    { id: 'mb', designation: 'Meubles B', poste: 'autres', miseEnService: '2026-01-01', valeur: 5000, duree: 5, cumulDebut: 0, logement: 'B' },
  ];
  d.journal.push({ id: 'aa', date: '2026-01-01', categorie: 'achat_amortissable', montant: 8000, logement: 'A' });
  d.cloture.dispo = 0;
  return d;
}

/** Dossier de tests/annee.test.mjs : fonds ALUR, achat de l'année, récurrence. */
function annee() {
  const d = moteur();
  d.bien.nom = 'Camille Exemple';
  d.journal = d.journal.filter((l) => l.id !== 'cp');
  d.immos.push({ id: 'k', designation: 'Canapé', poste: 'autres', miseEnService: '2026-07-14', valeur: 1234, duree: 7, cumulDebut: 0 });
  d.journal.push({ id: 'al', date: '2026-03-01', libelle: 'ALUR', categorie: 'alur', montant: 90, justificatif: 'x' });
  d.journal.push({ id: 'k', date: '2026-07-14', libelle: 'Canapé', categorie: 'achat_amortissable', montant: 1234, justificatif: 'x' });
  d.liasseFaites = { '2033-B|218|x': true };
  d.recurrences = [{ id: 'R1', active: true, libelle: 'Copro', categorie: 'copro', frequence: 'trimestrielle', debut: '2026-01-01', fin: '', variable: false, montant: 300, justif: 'echeance', dates: '', lien: 'appel.pdf', remarque: '', jusqua: '2026-12-31' }];
  return d;
}

/** Déficit de l'année (charges > loyers), amortissements limités (art. 39 C), ALUR utilisé au-delà du disponible. */
function deficit() {
  const d = moteur();
  d.bien.courteDuree = 'non';
  d.reprise.ard = 1500; d.reprise.alur = 200;
  d.journal.push({ id: 'tr', date: '2026-05-10', libelle: 'Travaux', categorie: 'entretien', montant: 9000, justificatif: 'x' });
  d.journal.push({ id: 'nd', date: '2026-05-11', libelle: 'Amende', categorie: 'non_deductible', montant: 135, justificatif: 'x' });
  d.journal.push({ id: 'au', date: '2026-06-01', libelle: 'Fonds utilisé', categorie: 'alur_utilise', montant: 900, justificatif: 'x' });
  d.journal.push({ id: 'pe', date: '2026-06-02', libelle: 'Lave-vaisselle', categorie: 'petit_equipement', montant: 640, justificatif: '' });
  d.journal.push({ id: 'neg', date: '2026-06-03', libelle: 'Remboursement', categorie: 'autres_charges', montant: -40, justificatif: 'x' });
  d.journal.push({ id: 'hors', date: '2025-12-30', libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'x' });
  d.journal.push({ id: 'sc', date: '2026-07-01', libelle: 'Sans catégorie', categorie: '', montant: 12, justificatif: 'x' });
  d.journal.push({ id: 'ill', date: 'pas une date', libelle: 'Illisible', categorie: 'banque', montant: 'abc', justificatif: 'x' });
  d.journal.push({ id: 'vide', date: '2026-08-01', libelle: 'À compléter', categorie: 'energie', montant: null, justificatif: '' });
  d.journal.push({ id: 'l12b', date: '2026-12-20', libelle: 'Loyer bis', categorie: 'loyers', montant: 650, justificatif: 'q' });
  d.gestion.bailType = 'Bail mobilité'; d.gestion.depot = 650;
  d.source = { annee: 2025, date: '2026-01-03' };
  return d;
}

/** Année bénéficiaire qui impute des déficits antérieurs et des amortissements reportés ; ancien total de déficit. */
function beneficeImpute() {
  const d = moteur();
  d.bien.courteDuree = 'non';
  d.reprise.ard = 2500; d.reprise.pv = 1000;
  d.reprise.deficits = [{ annee: 2016, montant: 300 }, { annee: 2023, montant: 700 }];
  for (const l of d.journal) if (l.categorie === 'loyers') l.montant = 1400;
  d.foyer.rembN1 = null;
  return d;
}

/** Seuils : recettes au-dessus de 23 000 € et des autres revenus (LMP), courte durée. */
function lmp(variante) {
  const d = moteur();
  for (const l of d.journal) if (l.categorie === 'loyers') l.montant = { lmp: 2100, inconnu: 2100, proche: 1800, courte: 2100, courteInconnue: 2100 }[variante];
  if (variante === 'lmp') { d.foyer.autresRevenus = 12000; d.bien.courteDuree = 'non'; }
  if (variante === 'inconnu') { d.foyer.autresRevenus = null; d.bien.courteDuree = 'non'; }
  if (variante === 'proche') d.bien.courteDuree = 'non';
  if (variante === 'courte') d.bien.courteDuree = 'oui';
  return d;
}

/** Premier exercice au réel, activité commencée dans l'année ; logement acheté dans l'année avec emprunt. */
function premierReel() {
  const d = dossierVide(2026);
  d.bien = { ...d.bien, nom: 'Dominique Fictif', siret: '00000000000000', adresse: '1 rue de l\'Exemple, Rennes', debutActivite: '2026-04-15', courteDuree: 'non' };
  d.reprise.premierReel = true;
  d.reprise.emprunt = 0;
  d.emprunt.nouveau = 120000;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2026-04-15', valeur: 20000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2026-04-15', valeur: 90000, duree: 50, cumulDebut: 0 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2026-04-15', valeur: 6000, duree: 7, cumulDebut: 0 },
  ];
  d.journal.push({ id: 'ach', date: '2026-04-15', libelle: 'Achat', categorie: 'achat_amortissable', montant: 116000, justificatif: 'x' });
  for (let m = 5; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${p2(m)}-03`, libelle: 'Loyer', categorie: 'loyers', montant: 720, justificatif: 'q' });
  for (let m = 4; m < 12; m++) d.emprunt.mois[m] = { capital: 350, interets: 280, assurance: 15 };
  d.foyer.autresRevenus = 40000; d.foyer.rembN1 = 4300; d.optionSuperSimplifiee = false;
  d.cloture.dispo = 1800;
  return d;
}

/** Premier exercice au réel pour une activité déjà en place (amortissements de la période micro). */
function premierReelAncien() {
  const d = moteur();
  d.bien.courteDuree = 'non';
  d.bien.debutActivite = '2025-09-10';
  d.reprise = { ...d.reprise, premierReel: true };
  return d;
}

/** Quittance « à recevoir » non reportée à la clôture ; créance d'ouverture ; dépôt de garantie qui bouge. */
function quittances() {
  const d = moteur();
  d.bien.courteDuree = 'non';
  d.journal = d.journal.filter((l) => l.id !== 'l12');
  d.quittances = [{ id: 'q12', mois: '2026-12', loyer: 650, charges: 0, paiement: '2027-01-05', emise: '2027-01-06', lignes: [], aRecevoir: 650 }];
  d.reprise.bilan = { ...d.reprise.bilan, clients: 300 };
  d.reprise.capitaux += 300;
  d.journal.push({ id: 'dg', date: '2026-02-01', libelle: 'Dépôt', categorie: 'depot_garantie', montant: 650, justificatif: 'x' });
  d.reprise.deficit = 800;
  return d;
}

/** Anciens chiffres déséquilibrés d'1 € (arrondis de la liasse précédente) ; banque non saisie ; apport. */
function ecartArrondi() {
  const d = moteur();
  d.bien.courteDuree = 'non';
  d.reprise.capitaux = 99999;
  d.reprise.bilan = { ...d.reprise.bilan, dispo: 0 };
  d.cloture.dispo = 25000;
  return d;
}

/** Dossiers d'années sans table (avant la première) : comportement inchangé. */
function anneeAnterieure(an) {
  const d = moteur(an);
  d.bien.courteDuree = 'non';
  d.immos = d.immos.map((i) => ({ ...i, miseEnService: '2020-01-01' }));
  return d;
}

/** Les dossiers du test golden, dans un ordre stable. */
export function dossiersGolden() {
  return [
    ['vide-2026', dossierVide(2026)],
    ['moteur', moteur()],
    ['reprise', reprise()],
    ['pdf', pdf()],
    ['deux-logements', deuxLogements()],
    ['annee', annee()],
    ['deficit', deficit()],
    ['benefice-impute', beneficeImpute()],
    ['lmp', lmp('lmp')],
    ['lmp-revenus-inconnus', lmp('inconnu')],
    ['proche-du-seuil', lmp('proche')],
    ['courte-duree', lmp('courte')],
    ['courte-duree-inconnue', lmp('courteInconnue')],
    ['premier-reel', premierReel()],
    ['premier-reel-ancien', premierReelAncien()],
    ['quittances', quittances()],
    ['ecart-arrondi', ecartArrondi()],
    ['annee-2025', anneeAnterieure(2025)],
    ['annee-2024', anneeAnterieure(2024)],
  ];
}

/** Dossiers d'une année SANS table (après la dernière) : seul le contrôle « règles à vérifier » peut s'ajouter. */
export function dossiersSansTable() {
  return [
    ['suivante-2027', construireAnneeSuivante(moteur(), { date: '2027-01-15' })],
    ['reprise-2027', construireAnneeSuivante(reprise(), { date: '2027-01-15' })],
  ];
}
