// Moteur de calcul LMNP au régime réel simplifié.
// Fonctions pures, sans accès au navigateur : le même fichier tourne dans l'appli et dans les tests (Node).
// Traduction des formules du classeur (onglets Immobilisations, Calculs, Contrôles, Liasse).

import { pl } from './mots.js';
import { CATEGORIES, CAT } from './categories.js';
import { probleme as problemeRecurrence } from './recurrences.js';
import { imputerDeficits, nettoyerDeficits, utilisable, DUREE_REPORT } from './deficits.js';
import { nonAttribues } from './logements.js';
import { regles } from './millesimes/index.js';

// Règles du millésime 2026 : gardées sous les anciens noms (SEUILS, POSTES_*.c) pour le code qui ne dépend pas d'un
// dossier. Le calcul, lui, lit les règles de l'année du dossier : regles(dossier.annee).
const R2026 = regles(2026);
const A2026 = R2026.cases['2033-A'];

// Autres postes du bilan (2033-A), au 1er janvier (reprise.bilan) et au 31 décembre (cloture).
export const POSTES_ACTIF = [
  { cle: 'clients', label: 'Loyers à recevoir (clients)', c: A2026.actif.clients[0] },
  { cle: 'creances', label: 'Autres créances', c: A2026.actif.creances[0] },
  { cle: 'dispo', label: 'Disponibilités (compte bancaire de la location)', c: A2026.actif.dispo[0] },
  { cle: 'cca', label: 'Charges constatées d\'avance', c: A2026.actif.cca[0] },
];
export const POSTES_PASSIF = [
  { cle: 'depot', label: 'Dépôt de garantie reçu', c: A2026.passif.emprunts },
  { cle: 'fournisseurs', label: 'Fournisseurs (factures non payées)', c: A2026.passif.fournisseurs },
  { cle: 'autresDettes', label: 'Autres dettes', c: A2026.passif.autresDettes },
  { cle: 'pca', label: 'Loyers perçus d\'avance (produits constatés d\'avance)', c: A2026.passif.pca },
];
export const POSTES_BILAN = [...POSTES_ACTIF, ...POSTES_PASSIF];

/**
 * Seuils réglementaires du millésime 2026 (js/millesimes/2026.js), gelés : constantes du code, jamais lues d'un fichier
 * .lmnp (un fichier piégé pourrait couper une alerte). Le calcul d'un dossier utilise regles(dossier.annee).seuils.
 */
export const SEUILS = R2026.seuils;
const bilanVide = () => Object.fromEntries(POSTES_BILAN.map((p) => [p.cle, 0]));
const clotureVide = () => Object.fromEntries(POSTES_BILAN.map((p) => [p.cle, null]));

// ---------------------------------------------------------------- outils

/** Arrondi à l'euro comme Excel : la moitié s'arrondit en s'éloignant de zéro. */
export function arrondi(x) {
  const n = Number(x) || 0;
  const r = Math.sign(n) * Math.round(Math.abs(n) + 1e-9);
  return r === 0 ? 0 : r;   // jamais « -0 » : il s'afficherait « -0 » dans une case
}

/** Montant en centimes entiers, pour additionner sans erreur de virgule flottante. */
const cts = (x) => Math.round((Number(x) || 0) * 100);
const eur = (c) => c / 100;

/** "2026-03-15" -> {a, m, j} ; null si la date est illisible. */
export function lireDate(s) {
  if (typeof s !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const a = +m[1], mo = +m[2], j = +m[3];
  const d = new Date(Date.UTC(a, mo - 1, j));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== j) return null;
  return { a, m: mo, j };
}

const cle = (d) => d.a * 10000 + d.m * 100 + d.j;

/** JOURS360 méthode européenne (DAYS360(...;VRAI) du tableur) : le 31 compte comme le 30. */
export function jours360(d1, d2) {
  const j1 = Math.min(d1.j, 30), j2 = Math.min(d2.j, 30);
  return (d2.a - d1.a) * 360 + (d2.m - d1.m) * 30 + (j2 - j1);
}

// ---------------------------------------------------------------- dossier vide

// Année proposée par défaut : l'année en cours à partir de septembre, sinon l'année précédente (celle qu'on déclare au printemps).
const anneeParDefaut = () => { const n = new Date(); return n.getMonth() >= 8 ? n.getFullYear() : n.getFullYear() - 1; };

export function dossierVide(annee = anneeParDefaut()) {
  return {
    format: 'lmnp-pas-a-pas',
    version: 1,
    annee,
    bien: { nom: '', prenom: '', siret: '', adresse: '', domicile: '', sie: '', activite: 'Location meublée non professionnelle', debutActivite: '', courteDuree: '' },
    optionSuperSimplifiee: null,
    // deficit : total (ancien format, gardé pour les fichiers existants) ; deficits : PAR ANNÉE D'ORIGINE (10 ans)
    reprise: { brut: 0, amort: 0, capitaux: 0, emprunt: 0, ard: 0, deficit: 0, alur: 0, pv: 0, deficits: [], bilan: bilanVide(), premierReel: null },   // premierReel : null tant que la question de l'étape 2 est sans réponse
    // Autres postes du bilan au 31 décembre (null = identique au 1er janvier)
    cloture: clotureVide(),
    logements: [{ id: 'L1', adresse: '' }],
    foyer: { autresRevenus: null, rembN1: null },
    journal: [],
    saisieFinie: false,   // case de l'étape 5 : « J'ai saisi tous les loyers et toutes les dépenses »
    emprunt: { mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null, nouveau: null, aucun: null },   // aucun : réponse à « Avez-vous un prêt ? » (true = pas de prêt)
    immos: [],
    liasseFaites: {},
    // Codes achetés pour CETTE année (js/licence.js), gardés avec le dossier
    licences: [],
    // Gestion locative (réglages du bail) — onglet Paramètres du classeur
    gestion: { mailGestion: '', locNom: '', locMail: '', bailDebut: '', bailType: '', loyerHC: null, charges: null, chargesMode: '', jourPaiement: null, depot: null, irl: '' },
    // Récurrences : { id:'R1', active:true, libelle, categorie, frequence:'mensuelle'|'trimestrielle'|'semestrielle'|'annuelle'|'dates', debut:'AAAA-MM-JJ', fin:'', variable:false, montant, justif:'echeance'|'periode'|'aucun', dates:'15/01, 15/04', lien:'', remarque:'', jusqua:'' }
    recurrences: [],
    // Quittances validées par le bailleur : { id, mois:'AAAA-MM', loyer, charges, paiement, emise, lignes:[ids du journal], fichier }
    quittances: [],
    // Lien avec le dossier de l'année précédente (rempli par « Créer l'année suivante »)
    source: { annee: null, date: null },
  };
}

// ---------------------------------------------------------------- immobilisations

/** Calcule, pour chaque bien, la dotation de l'exercice (linéaire, prorata en jours sur 360). */
export function calculerImmos(dossier) {
  const deb = { a: dossier.annee, m: 1, j: 1 };
  const fin = { a: dossier.annee, m: 12, j: 31 };
  return (dossier.immos || []).map((im) => {
    const d = lireDate(im.miseEnService);
    const v = Number(im.valeur) || 0;
    const du = Number(im.duree) || 0;
    const f = Number(im.cumulDebut) || 0;
    let statut = '';
    if (d) statut = cle(d) > cle(fin) ? 'futur' : (cle(d) >= cle(deb) ? 'acquis' : 'ancien');
    // Sortie de l'actif (mise au rebut) dans l'exercice : amortissement jusqu'à la date de sortie.
    const so = lireDate(im.sortie);
    const sortDansEx = !!so && cle(so) >= cle(deb) && cle(so) <= cle(fin);
    const finDot = sortDansEx ? so : fin;
    let dotation = 0;
    if (v && d && im.poste !== 'terrains' && du > 0 && statut !== 'futur' && cle(d) <= cle(finDot)) {
      const depart = cle(d) > cle(deb) ? d : deb;
      dotation = Math.max(0, Math.min(v - f, (v / du) * (jours360(depart, finDot) + 1) / 360));
    }
    const cumulFin = f + dotation;
    const prix = Number(im.prixSortie) || 0;
    // Seul cas traité : un bien totalement amorti, jeté ou donné sans prix (valeur nette nulle : aucun effet sur le résultat).
    const rebutOk = sortDansEx && im.poste !== 'terrains' && prix === 0 && v - cumulFin < 0.005;
    if (rebutOk) statut = 'sorti';
    const problemes = [];
    if (!v || !im.poste || !d) problemes.push('Ligne incomplète');
    else {
      if (statut === 'futur') problemes.push("Mise en service après la fin de l'exercice");
      if (im.poste === 'terrains' && du > 0) problemes.push("Un terrain ne s'amortit pas : videz sa durée");
      if (im.poste !== 'terrains' && du <= 0) problemes.push('Durée manquante');
      if (statut === 'acquis' && f !== 0) problemes.push("Achat de l'année : le cumul au 1er janvier doit être vide");
      if (f > v) problemes.push('Cumul supérieur à la valeur');
      if (statut === 'ancien' && im.poste !== 'terrains' && f === 0) {
        // Première année au réel : l'abattement du micro-BIC est réputé tenir compte de l'amortissement linéaire (CGI art. 50-0 ;
        // BOI-BIC-CHAMP-40-20 § 435) : il a donc déjà couru. On donne le montant à recopier, au prorata comme la dotation.
        const passe = du > 0 ? Math.min(v, Math.round((v / du) * (jours360(d, { a: dossier.annee - 1, m: 12, j: 31 }) + 1) / 360 * 100) / 100) : 0;
        problemes.push(dossier.reprise?.premierReel === true && passe > 0
          ? `Cumul au 1er janvier à indiquer : ${passe.toFixed(2).replace('.', ',')} € (amortissement déjà couru avant le réel)`
          : "Bien ancien sans cumul d'amortissement");
      }
      if (v < 0 || f < 0) problemes.push('Valeur ou cumul négatif');
    }
    const s = lireDate(im.sortie);
    if (im.sortie && !s) problemes.push('Date de sortie illisible');
    else if (s && cle(s) < cle(deb)) problemes.push("Sorti avant l'exercice : supprimez-le de ce dossier");
    else if (s && cle(s) <= cle(fin) && !rebutOk) problemes.push(prix > 0 ? "Vendu cette année : l'appli ne gère pas encore ce cas, faites-vous accompagner pour cette déclaration" : "Sorti cette année avant d'être totalement amorti : l'appli ne gère pas encore ce cas, faites-vous accompagner");
    return { ...im, statut, dotation, cumulFin, valeurNette: v - cumulFin, problemes };
  });
}

// ---------------------------------------------------------------- budget 2027 : prévenir, sans rien calculer

/**
 * Plafond voté le 18/12/2026 (loi de finances pour 2027, art. 17, CGI art. 39 C), ni validé par le Conseil constitutionnel
 * ni publié au 23/12/2026. Il n'entre PAS dans le calcul : l'appli prévient seulement si le dossier peut être concerné.
 * À remplacer par une règle de millésime quand la loi est publiée.
 */
export const PLAFOND_2027 = Object.freeze({ etatAu: '23 décembre 2026', annee: Object.freeze({ taux: 0.025, plafond: 10000 }), tourisme: Object.freeze({ taux: 0.015, plafond: 5000 }) });

function controlerPlafond2027(dossier, immos, add) {
  if (!(dossier.annee >= 2026)) return;
  const locaux = immos.filter((i) => i.poste === 'constructions' && i.statut !== 'futur');
  const dotation = locaux.reduce((t, i) => t + i.dotation, 0);
  if (!(dotation > 0)) return;
  const base = locaux.reduce((t, i) => t + (Number(i.valeur) || 0), 0);
  const L = dossier.bien?.courteDuree === 'oui' ? PLAFOND_2027.tourisme : PLAFOND_2027.annee;
  const limite = Math.min(L.plafond, base * L.taux);
  const regle = `amortissement du logement limité à ${String(L.taux * 100).replace('.', ',')} % de sa valeur et à ${fmt(L.plafond)} par an et par foyer`;
  if (arrondi(dotation) <= arrondi(limite)) return add('ok', 3, 'Budget 2027', `Règle votée, pas encore en vigueur : ${regle}. Votre amortissement du logement (${fmt(dotation)}) est en dessous.`);
  add('verifier', 3, 'Budget 2027', `Règle votée, pas encore en vigueur au ${PLAFOND_2027.etatAu} : ${regle}. Le vôtre est de ${fmt(dotation)} ; la limite serait d'environ ${fmt(limite)}. ${dossier.annee === 2026 ? "On ne sait pas encore si 2026 est concernée." : 'Elle est prévue pour 2027.'} L'appli ne l'applique pas : attendez sa mise à jour avant de déposer.`);
}

// ---------------------------------------------------------------- calcul principal

export function calculer(dossier) {
  const annee = dossier.annee;
  const R = dossier.reprise;
  const foyer = dossier.foyer;

  // --- journal : totaux par catégorie, lignes de l'exercice seulement
  const parCat = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  const lignes = (dossier.journal || []).map((l) => {
    const d = lireDate(l.date);
    const dansExercice = !!d && d.a === annee;
    const montantLisible = l.montant !== '' && l.montant !== null && l.montant !== undefined && Number.isFinite(Number(l.montant));
    if (dansExercice && montantLisible && CAT[l.categorie]) parCat[l.categorie] += cts(l.montant);
    return { ...l, d, dansExercice, montantLisible };
  });
  const totCat = (id) => eur(parCat[id] || 0);
  const somme = (filtre) => eur(CATEGORIES.filter(filtre).reduce((s, c) => s + parCat[c.id], 0));

  // --- emprunt
  const mois = dossier.emprunt.mois;
  const sEmp = (k) => eur(mois.reduce((s, m) => s + cts(m[k]), 0));
  const capRemb = sEmp('capital'), interets = sEmp('interets'), assurance = sEmp('assurance');
  const nouveauPret = Math.max(0, Number(dossier.emprunt.nouveau) || 0);
  // Non arrondi : c'est lui qui passe à l'année suivante (sinon l'arrondi s'accumule d'année en année).
  const crdCalcule = eur(cts(R.emprunt) + cts(nouveauPret) - cts(capRemb));

  // --- immobilisations par poste (2033-C)
  const immos = calculerImmos(dossier);
  const poste = {};
  for (const p of ['terrains', 'constructions', 'autres']) {
    const de = immos.filter((i) => i.poste === p);
    // Totaux par poste arrondis à l'euro (somme au centime, puis arrondi), comme les liasses des prestataires
    // (ex. constructions 1 248,75 € → 1 249). Début + augmentations − diminutions = fin, à l'euro, sans ±1 €
    // fantôme : la ligne qui n'a pas de mouvement propre reste à 0, l'écart d'arrondi va dans celle qui en a un.
    const sorti = (i) => i.statut === 'sorti';
    const sum = (f) => de.reduce((t, i) => t + (Number(f(i)) || 0), 0);
    const ancien = (i) => i.statut === 'ancien' || (sorti(i) && lireDate(i.miseEnService) && cle(lireDate(i.miseEnService)) < cle({ a: dossier.annee, m: 1, j: 1 }));
    // Entré dans l'exercice : acheté cette année, y compris un bien acheté puis sorti la même année.
    const neuf = (i) => i.statut === 'acquis' || (sorti(i) && !ancien(i));
    const aSorti = de.some(sorti), aAcquis = de.some(neuf);
    const brutDeb = arrondi(sum((i) => (ancien(i) ? i.valeur : 0)));
    const brutFin = arrondi(sum((i) => (i.statut === 'ancien' || i.statut === 'acquis' ? i.valeur : 0)));
    let aug, dim;
    if (!aSorti) { dim = 0; aug = brutFin - brutDeb; }
    else if (!aAcquis) { aug = 0; dim = brutDeb - brutFin; }
    else { aug = arrondi(sum((i) => (neuf(i) ? i.valeur : 0))); dim = brutDeb + aug - brutFin; }
    const amoDeb = arrondi(sum((i) => (i.statut !== 'futur' ? i.cumulDebut : 0)));
    const amoFin = arrondi(sum((i) => (sorti(i) || i.statut === 'futur' ? 0 : i.cumulFin)));
    let dot, dimAmo;
    if (!aSorti) { dimAmo = 0; dot = amoFin - amoDeb; }
    else {
      // Seuls les biens totalement amortis sortent (valeur nette nulle) : les amortissements qui sortent égalent la
      // valeur brute qui sort, à l'euro. Le cumul de fin reste celui des biens restants : c'est lui que l'année suivante
      // recalcule. L'écart d'arrondi (1 ou 2 €) va dans la dotation, comme dans la branche sans sortie.
      dimAmo = dim;
      dot = amoFin - amoDeb + dimAmo;
    }
    poste[p] = { brutDeb, brutFin, dim, aug, amoDeb, amoFin, dimAmo, dot };
    // Premier exercice au régime réel (après le micro-BIC) : pas de bilan précédent. Le 2033-C part de 0 ; les biens
    // déjà en location entrent en « augmentations », avec les amortissements de la période micro (présentation des
    // liasses déposées par les prestataires). La dotation de l'exercice (case 254) ne change pas.
    if (R.premierReel) Object.assign(poste[p], { tab: { brutDeb: 0, aug: aug + brutDeb, amoDeb: 0, dot: dot + amoDeb } });
  }
  const tot = (k) => poste.terrains[k] + poste.constructions[k] + poste.autres[k];
  const brut_deb = tot('brutDeb'), acq = tot('aug'), brut_fin = tot('brutFin'), dim = tot('dim');
  const amo_deb = tot('amoDeb'), c254 = tot('dot'), amo_fin = tot('amoFin'), dimAmo = tot('dimAmo');
  // Colonnes du 2033-C telles qu'à déclarer (premier exercice au réel : tableau parti de 0)
  const vue2033C = (pk) => (pk.tab ? { ...pk, ...pk.tab } : pk);
  const c2033 = R.premierReel
    ? { brut_deb: 0, acq: acq + brut_deb, amo_deb: 0, dot: c254 + amo_deb }
    : { brut_deb, acq, amo_deb, dot: c254 };

  // --- autres postes du bilan : ouverture (reprise.bilan) et clôture (cloture, ou ouverture si non renseigné)
  const B0 = R.bilan || {}, B1 = dossier.cloture || {};
  const ouv = Object.fromEntries(POSTES_BILAN.map((p) => [p.cle, arrondi(Number(B0[p.cle]) || 0)]));
  const clo = Object.fromEntries(POSTES_BILAN.map((p) => [p.cle, B1[p.cle] === null || B1[p.cle] === undefined || B1[p.cle] === '' ? ouv[p.cle] : arrondi(Number(B1[p.cle]) || 0)]));
  const delta = (k) => clo[k] - ouv[k];
  // Le journal est tenu à l'encaissement (date de paiement). Le résultat retient les produits ACQUIS et les charges
  // ENGAGÉES de l'année (art. 38-2 bis du CGI ; BOI-BIC-AMT-20-40-10-20 § 50 : loyers courus, quelle que soit la date
  // de perception) : on ajoute donc la variation des loyers à recevoir et des loyers perçus d'avance, des factures
  // non payées et des charges payées d'avance.
  const varProduits = delta('clients') - delta('pca');
  const varCharges = delta('fournisseurs') - delta('cca');

  // --- compte de résultat (2033-B)
  const recettesExactes = somme((c) => c.ligne === 218) + varProduits; // au centime, pour comparer aux seuils
  const p218 = arrondi(somme((c) => c.ligne === 218)) + varProduits;
  const p230 = arrondi(somme((c) => c.ligne === 230));
  const p232 = p218 + p230;
  const c242 = arrondi(somme((c) => c.ligne === 242) + assurance) + varCharges;
  const c243 = arrondi(totCat('cfe'));
  const c244 = arrondi(somme((c) => c.ligne === 244));
  const c264 = c242 + c244 + c254;
  const r270 = p232 - c264;
  const c294 = arrondi(interets);
  const r310 = r270 - c294;

  // --- limitation des amortissements (art. 39 C II du CGI)
  // Le fonds ALUR utilisé (déduit en 350) finance des travaux sur le logement : charge afférente au bien
  // (BOI-BIC-AMT-20-40-10-20 § 60), il réduit donc la limite. Calculé ici, avant la limite.
  const alurUseLim = Math.max(0, Math.min(arrondi(totCat('alur_utilise')), Math.max(0, arrondi(R.alur)) + arrondi(totCat('alur'))));
  const plaf_ch = arrondi(somme((c) => c.plafond39C) + assurance) + varCharges + c294 + alurUseLim;
  const plaf = p218 - plaf_ch;
  const dot_ded = Math.min(c254, Math.max(0, plaf));
  const r318 = c254 - dot_ded;

  // --- résultat fiscal
  const r330 = arrondi(somme((c) => c.reintegree));
  const alurCotis = arrondi(totCat('alur'));
  const alurRepris = Math.max(0, arrondi(R.alur));
  // Fonds ALUR utilisé : jamais négatif, et jamais plus que le fonds disponible.
  const alur_use = Math.max(0, Math.min(arrondi(totCat('alur_utilise')), alurRepris + alurCotis));
  const avant_imp = r310 + r318 + r330 - alur_use;
  const ard = Math.max(0, arrondi(R.ard));
  // Déficits antérieurs : liste par année d'origine ; seuls ceux de moins de 10 ans comptent.
  const listeDef = nettoyerDeficits(R.deficits, annee);
  const deficit = listeDef.filter((l) => utilisable(l.annee, annee)).reduce((s, l) => s + l.montant, 0);
  // Choix favorable assumé : les amortissements mis de côté (sans limite de durée, art. 39 C) ne sont utilisés que sur le
  // bénéfice qui reste après les déficits antérieurs (qui, eux, se perdent au bout de 10 ans). L'impôt de l'année est le
  // même ; on préserve ce qui ne périme pas. (Budget 2027 : ce stock finirait au 31/12/2036 ; ordre à revoir une fois la loi publiée.) Ils ne créent jamais de déficit et restent dans la limite de l'art. 39 C.
  const ard_use = Math.min(ard, Math.max(0, plaf - c254), Math.max(0, avant_imp - deficit));
  const ard_fin = ard + r318 - ard_use;
  const d350 = ard_use + alur_use;
  const rf = r310 + r318 + r330 - d350;
  // Présentation de la notice 2033-NOT-SD (et des liasses déposées par les prestataires) pour une activité BIC non
  // professionnelle d'un contribuable à l'IR : le bénéfice de la location meublée est porté en « divers à déduire »
  // (case 350), le déficit en « divers à réintégrer » (case 330) ; les cases 352 à 372 et les lignes 1, 3 et 4 du 2031
  // restent à 0 ; le résultat passe par le cadre I du 2031 bis, la ligne 7a/7b du 2031 et la 2042-C-PRO.
  const c330 = r330 + (rf < 0 ? -rf : 0);
  const c350 = d350 + (rf > 0 ? rf : 0);
  const defs = imputerDeficits(listeDef, annee, rf);
  const def_imp = defs.impute;
  const def_fin = defs.totalFin;

  // --- bilan (2033-A)
  const imm_net = brut_fin - amo_fin;
  // Capital dû au 31/12 : le chiffre de la banque s'il est saisi et cohérent (à moins d'1 € du calcul), sinon le calcul.
  // Il sert au bilan (case 156) ET à l'ouverture de l'an prochain : un capital recopié à l'euro de la liasse
  // ne laisse ainsi pas de centimes fantômes, et clôture N = ouverture N+1 à l'euro près.
  const bq = dossier.emprunt.crdBanque;
  const avecPret = (Number(R.emprunt) || 0) > 0 || nouveauPret > 0 || capRemb !== 0; // sans emprunt, un solde saisi seul ne crée pas de dette
  const crdReprise = avecPret && Number(bq) >= 0 && bq !== null && bq !== '' && bq !== undefined && Math.abs(Number(bq) - crdCalcule) <= 1 ? Number(bq) : crdCalcule;
  const emp_fin = arrondi(crdReprise);
  const emp_ouv = arrondi(R.emprunt);
  // Remboursé net des déblocages de l'année (négatif si l'emprunt a été souscrit dans l'année)
  const remb = emp_ouv - emp_fin;
  const sommeP = (o, L) => L.reduce((s, p) => s + o[p.cle], 0);
  const circ_ouv = sommeP(ouv, POSTES_ACTIF), circ_fin = sommeP(clo, POSTES_ACTIF);
  const dettes_ouv = sommeP(ouv, POSTES_PASSIF), dettes_fin = sommeP(clo, POSTES_PASSIF);
  // Prélèvements de l'exploitant : l'argent dégagé qui n'est resté ni en banque, ni en créances, ni en remboursement de dettes.
  const prelev = p232 - c242 - c244 - c294 - remb - acq - (circ_fin - circ_ouv) + (dettes_fin - dettes_ouv);
  // En euros entiers, comme la liasse : un capital restant dû recopié au centime ne bloque pas pour « 0 € ».
  // Premier exercice au réel : pas de liasse précédente. Les biens (valeur, amortissements de la période micro) et
  // l'emprunt donnent l'ouverture ; le capital d'ouverture en découle (apport des biens par l'exploitant).
  const pr = R.premierReel === true;
  const ouvBrut = pr ? brut_deb : arrondi(R.brut), ouvAmort = pr ? amo_deb : arrondi(R.amort);
  const ouvCap = pr ? ouvBrut - ouvAmort + circ_ouv - emp_ouv - dettes_ouv : arrondi(R.capitaux);
  const ecart_ouv = ouvBrut - ouvAmort + circ_ouv - ouvCap - emp_ouv - dettes_ouv;
  // Une liasse déposée peut être déséquilibrée d'1 € par ses propres arrondis (ex. actif 100 000, passif
  // 100 001). Cet euro est absorbé dans le capital, comme le font les prestataires ; au-delà, c'est une erreur de saisie.
  const ouv_ok = Math.abs(ecart_ouv) <= 1;
  const arrondi_ouv = ouv_ok ? ecart_ouv : 0;
  const cap120 = ouvCap + arrondi_ouv - prelev;
  const cap142 = cap120 + r310;
  const passif = cap142 + emp_fin + dettes_fin;
  const actif = imm_net + circ_fin;
  const ecart = actif - passif;
  // Case 195 : seulement si le capital à rembourser l'an prochain est connu (sinon on ne devine pas : case laissée vide).
  const rembConnu = foyer.rembN1 !== null && foyer.rembN1 !== undefined && foyer.rembN1 !== '';
  const dette_lt = emp_fin > 0 && rembConnu ? Math.max(0, emp_fin - arrondi(foyer.rembN1)) : (emp_fin > 0 ? null : 0);

  // --- suivis
  const alur_fin = alurRepris + alurCotis - alur_use;
  const pv_ex = arrondi((dot_ded + ard_use) * (c254 === 0 ? 1 : poste.constructions.dot / c254));
  const pv_fin = Math.max(0, arrondi(R.pv)) + pv_ex;
  // Un loyer de l'année encaissé l'année suivante (quittance « à recevoir ») compte aussi pour son mois.
  const moisQuitt = (dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === 'string' && q.mois.slice(0, 4) === String(dossier.annee)).map((q) => Number(q.mois.slice(5, 7)));
  // Mois concerné : le champ « mois » d'une ligne prime sur sa date ; un loyer de l'an dernier payé cette année
  // (décembre payé en janvier) ne couvre aucun mois de l'exercice.
  const moisConcerne = (l) => (typeof l.mois === 'string' ? (l.mois.slice(0, 4) === String(annee) ? Number(l.mois.slice(5, 7)) : null) : l.d.m);
  const moisLoyer = new Set([...lignes.filter((l) => l.dansExercice && l.categorie === 'loyers' && Number(l.montant) > 0).map(moisConcerne).filter((m) => m !== null), ...moisQuitt]).size;

  const v = {
    annee, poste, poste2033C: Object.fromEntries(Object.entries(poste).map(([k, x]) => [k, vue2033C(x)])), c2033, brut_deb, acq, brut_fin, dim, amo_deb, c254, amo_fin, dimAmo,
    p218, p230, p232, c242, c243, c244, c264, r270, c294, r310,
    plaf_ch, plaf, dot_ded, r318, r330, alur_use, avant_imp, ard_use, ard_fin, d350, rf, def_imp, def_fin, c330, c350,
    imm_net, emp_fin, remb, prelev, cap120, cap142, passif, actif, ecart, ecart_ouv, ouv_ok, arrondi_ouv, ouvCap, dette_lt,
    ouv, clo, circ_ouv, circ_fin, dettes_ouv, dettes_fin, defs, deficit_dispo: deficit,
    alur_fin, pv_ex, pv_fin, recettes: p218, recettesExactes, moisLoyer,
    crd_reprise: crdReprise, capRemb, interets, assurance, crdCalcule, nouveauPret, emp_ouv, varProduits, varCharges, totCat: Object.fromEntries(CATEGORIES.map((c) => [c.id, totCat(c.id)])),
  };
  const RG = regles(annee);
  return { valeurs: v, immos, lignes, controles: controler(dossier, v, lignes, immos, RG), liasse: liasse(dossier, v, RG) };
}

// ---------------------------------------------------------------- contrôles

const fmt = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' €';

/** Le dossier a-t-il un emprunt : en cours au 1er janvier, débloqué dans l'année, ou des échéances saisies ? */
export function aUnEmprunt(d) {
  return Number(d.reprise.emprunt) > 0 || Number(d.emprunt.nouveau) > 0 || d.emprunt.mois.some((m) => ['capital', 'interets', 'assurance'].some((k) => Number(m[k]) !== 0));
}

/**
 * Étape « Reprise » remplie ? Première année au réel : dès que la question a sa réponse (il peut n'y avoir aucun solde à
 * saisir ; l'ouverture se calcule à partir des biens). Sinon : la valeur des biens de la liasse précédente, ou un dossier
 * créé à partir de celui de l'an dernier.
 */
export function repriseSaisie(d) {
  const R = d.reprise;
  return R.premierReel === true || Number(R.brut) > 0 || !!d.source?.annee;
}

/**
 * Étape « L'emprunt » remplie ?
 *  - emprunt en cours au 1er janvier : les 12 mois, ou jusqu'à ce qu'il soit soldé ;
 *  - emprunt débloqué dans l'année : chaque mois à partir de la première échéance (intérêts seuls admis : différé), ou,
 *    s'il n'y a pas encore d'échéance, le capital restant dû au 31 décembre ;
 *  - aucun emprunt : quand l'utilisateur a répondu « Non » à « Avez-vous un prêt ? », ou si le dossier vient de l'année
 *    précédente, où l'appli sait qu'il n'y en avait plus.
 */
export function empruntFait(d) {
  if (!aUnEmprunt(d)) return d.emprunt.aucun === true || !!d.source?.annee;
  const plein = (x) => x !== null && x !== undefined && x !== '';
  const M = d.emprunt.mois, enCours = Number(d.reprise.emprunt) > 0;
  if (!enCours && !(Number(d.emprunt.nouveau) > 0)) return false;   // des échéances, mais aucun prêt déclaré
  const saisi = (m) => plein(m.capital) || (!enCours && (plein(m.interets) || plein(m.assurance)));
  const premier = M.findIndex(saisi);
  if (premier < 0) return !enCours && plein(d.emprunt.crdBanque);
  let dernier = 11;
  while (!saisi(M[dernier])) dernier--;
  const reste = (Number(d.reprise.emprunt) || 0) + (Number(d.emprunt.nouveau) || 0) - M.reduce((t, m) => t + (Number(m.capital) || 0), 0);
  const solde = Math.abs(reste) < 1;
  return M.slice(enCours ? 0 : premier, solde ? dernier + 1 : 12).every(saisi);
}

function controler(dossier, v, lignes, immos, RG) {
  const out = [];
  // aller (facultatif) : l'étape (ou l'écran : 'reglages', 'recurrences') où se corrige le point, si ce n'est pas celle où il est classé.
  const add = (niveau, etape, titre, detail, aller) => out.push({ niveau, etape, titre, detail, ...(aller ? { aller } : {}) });
  const S = RG.seuils, ST = RG.seuilsTexte, A = RG.cases['2033-A'];
  const vide = (x) => x === null || x === undefined || x === '';
  // Année sans table de règles (js/millesimes) : les règles de la dernière année connue sont appliquées, à vérifier.
  if (RG.approximatif) add('verifier', 6, "Règles fiscales de l'année", `Règles de ${RG.millesime} utilisées pour ${Number.isInteger(RG.anneeDemandee) ? RG.anneeDemandee : 'cette année'} : à vérifier. Les formulaires et les seuils de cette année ne sont pas encore intégrés à l'appli : contrôlez chaque case avec les formulaires officiels de l'année (ou mettez l'appli à jour) avant de déclarer.`);
  const F = dossier.foyer;
  const avecMontant = lignes.filter((l) => l.montant !== '' && l.montant !== null && l.montant !== undefined);

  // Statut LMNP / LMP (art. 155 IV du CGI)
  const autres = F.autresRevenus;
  // Comparé au centime : 23 000,49 € dépasse le seuil, même si la liasse écrit 23 000.
  const rec = v.recettesExactes;
  const recTxt = rec > S.lmp && v.recettes <= S.lmp ? `${rec.toFixed(2).replace('.', ',')} €` : fmt(v.recettes);
  if (rec > S.lmp && autres !== null && rec > autres) {
    add('alerte', 6, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp} et des autres revenus d'activité du foyer. Le statut LMP change les cotisations sociales et le régime des plus-values : faites-vous accompagner avant de déclarer.`);
  } else if (rec > S.lmp && autres === null) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp}. Indiquez les autres revenus d'activité du foyer pour savoir si vous restez LMNP.`);
  } else if (rec > S.lmp) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp}, mais pas des autres revenus d'activité du foyer (${fmt(Number(autres))}). Vous restez LMNP. Vérifiez ce montant : s'il baisse, vous pouvez passer loueur professionnel.`);
  } else if (rec > S.alerte) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : proches du seuil de ${ST.lmp}.`);
  } else add('ok', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : LMNP.`);
  // Location de courte durée (moins de 30 jours) au-delà de 23 000 € : affiliation à la sécurité sociale des
  // indépendants (CSS art. L.611-1 6°) ; lignes dédiées du 2031 bis et de la 2042-C-PRO, non gérées par l'appli.
  const cd = dossier.bien?.courteDuree;
  if (cd === 'oui' && rec > S.cotisations) add('alerte', 1, 'Location de courte durée', `Recettes de ${fmt(v.recettes)} en courte durée : au-delà de ${ST.cotisations}, vous relevez des cotisations sociales des indépendants et de lignes spéciales de la déclaration. L'appli ne gère pas encore ce cas : faites-vous accompagner.`);
  else if (cd !== 'oui' && cd !== 'non' && rec > S.cotisations) add('alerte', 1, 'Type de location', `Recettes de ${fmt(v.recettes)} : indiquez à l'étape 1 si vous louez à la nuitée ou à la semaine. Au-delà de ${ST.cotisations} en courte durée, la déclaration change.`);
  else if (cd !== 'oui' && cd !== 'non') add('verifier', 1, 'Type de location', `Indiquez à l'étape 1 si vous louez à la nuitée ou à la semaine (courte durée) : cela change la déclaration au-delà de ${ST.cotisations}.`);

  const n = (f) => avecMontant.filter(f).length;
  const sansCat = n((l) => !l.categorie || !CAT[l.categorie]);
  add(sansCat ? 'alerte' : 'ok', 5, 'Lignes sans catégorie', sansCat ? `${sansCat} ligne${sansCat > 1 ? 's ont' : ' a'} un montant mais pas de catégorie.` : 'Aucune.');
  const sansDate = n((l) => !l.d);
  add(sansDate ? 'alerte' : 'ok', 5, 'Lignes sans date valable', sansDate ? `${sansDate} ligne${sansDate > 1 ? 's' : ''} sans date lisible, non comptée${sansDate > 1 ? 's' : ''}.` : 'Aucune.');
  const hors = lignes.filter((l) => l.d && !l.dansExercice);
  add(hors.length ? 'alerte' : 'ok', 5, "Dates hors de l'année", hors.length ? `${hors.length} ligne${hors.length > 1 ? 's' : ''} d'une autre année que ${v.annee}, non comptée${hors.length > 1 ? 's' : ''}.` : 'Aucune.');
  const illisibles = n((l) => !l.montantLisible);
  add(illisibles ? 'alerte' : 'ok', 5, 'Montants illisibles', illisibles ? `${illisibles} montant${illisibles > 1 ? 's' : ''} à ressaisir en chiffres.` : 'Aucun.');
  const negatifs = lignes.filter((l) => Number(l.montant) < 0).length;
  add(negatifs ? 'verifier' : 'ok', 5, 'Montants négatifs', negatifs ? `${negatifs} montant${negatifs > 1 ? 's' : ''} en négatif. C'est normal seulement pour un remboursement reçu ou un trop-perçu de charges rendu au locataire.` : 'Aucun.');
  const sansJustif = n((l) => !l.justificatif);
  add(sansJustif ? 'verifier' : 'ok', 5, 'Justificatifs', sansJustif ? `${sansJustif} ligne${sansJustif > 1 ? 's' : ''} sans justificatif. Les pièces se gardent 6 ans.` : 'Aucune ligne sans justificatif.');
  const na = nonAttribues(dossier);
  if (na.lignes || na.biens) add('verifier', na.lignes ? 5 : 3, 'Logement de chaque ligne', `Sans logement : ${[na.lignes ? pl(na.lignes, 'ligne du journal', 'lignes du journal') : '', na.biens ? pl(na.biens, 'bien', 'biens') : ''].filter(Boolean).join(' et ')}. La liasse reste juste, mais le détail par logement est incomplet.`);
  // Deux loyers le même mois pour le même logement : doublon probable (récurrence regénérée, saisie en double).
  const parMois = {};
  for (const l of lignes) if (l.dansExercice && l.categorie === 'loyers' && Number(l.montant) > 0) {
    const m = typeof l.mois === 'string' ? (l.mois.slice(0, 4) === String(dossier.annee) ? Number(l.mois.slice(5, 7)) : null) : l.d.m;
    if (m === null) continue;   // loyer de l'an dernier encaissé cette année : pas un doublon
    const k = `${(dossier.logements || []).length > 1 ? (l.logement || '') : ''}|${m}`;
    parMois[k] = (parMois[k] || 0) + 1;
  }
  const doublons = Object.entries(parMois).filter(([, n]) => n > 1).map(([k]) => Number(k.split('|')[1]));
  if (doublons.length) add('verifier', 5, 'Deux loyers le même mois', `Mois concernés : ${[...new Set(doublons)].sort((a, b) => a - b).map((m) => ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][m - 1]).join(', ')}. Normal pour une régularisation ou un rattrapage ; sinon, supprimez le doublon.`);
  // Ces catégories ne peuvent pas avoir un total négatif (réintégration ou fonds ALUR négatifs fausseraient la liasse).
  for (const id of ['alur', 'alur_utilise', 'non_deductible', 'achat_amortissable']) {
    const t = Number(v.totCat?.[id]) || 0;
    if (t < 0) add('alerte', 5, 'Total négatif', `« ${CATEGORIES.find((c) => c.id === id)?.label || id} » : total de ${fmt(t)} sur l'année. Un total négatif fausserait la liasse : corrigez les lignes de cette catégorie (un avoir se saisit dans la catégorie de la dépense qu'il rembourse).`);
  }
  // Loyers à recevoir : quittances de l'année payées l'année suivante, et créance d'ouverture.
  const aRecevoir = arrondi((dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === 'string' && q.mois.slice(0, 4) === String(dossier.annee)).reduce((t, q) => t + Number(q.aRecevoir), 0));
  const cloClientsSaisi = !(dossier.cloture?.clients === null || dossier.cloture?.clients === undefined || dossier.cloture?.clients === '');
  if (aRecevoir > 0 && v.clo.clients < aRecevoir) add('verifier', 2, 'Loyers à recevoir', `Des loyers de ${dossier.annee} ont été payés l'année suivante (${fmt(aRecevoir)}). Ils comptent pour ${dossier.annee} : ajoutez-les à l'étape 2, dans « Loyers à recevoir » au 31 décembre (case ${A.actif.clients[0]}), où il y a ${fmt(v.clo.clients)} pour l'instant.`);
  if (v.ouv.clients > 0 && !cloClientsSaisi) add('verifier', 2, 'Loyers à recevoir du 1er janvier', `Au 1er janvier, ${fmt(v.ouv.clients)} de loyers restaient à recevoir. S'ils ont été encaissés pendant l'année, indiquez à l'étape 2 le montant à recevoir au 31 décembre (0 s'il ne reste rien) : sinon ils seraient comptés deux fois.`);
  add(v.moisLoyer < 12 ? 'verifier' : 'ok', 5, 'Loyers des 12 mois', v.moisLoyer < 12 ? `${v.moisLoyer} mois sur 12 ont un loyer. C'est normal si le logement était vide les autres mois.` : 'Les 12 mois ont un loyer.');
  add(dossier.saisieFinie === true ? 'ok' : 'verifier', 5, 'Saisie de l\'année', dossier.saisieFinie === true ? 'Vous avez indiqué avoir tout saisi.' : "Quand tous les loyers et toutes les dépenses de l'année sont notés, cochez la case en bas de l'étape 5.");
  add(v.totCat.taxe_fonciere ? 'ok' : 'verifier', 5, 'Taxe foncière', v.totCat.taxe_fonciere ? `Saisie : ${fmt(v.totCat.taxe_fonciere)}.` : "Pas encore saisie. L'avis arrive en septembre dans l'espace particulier.");
  add(v.c243 ? 'ok' : 'verifier', 5, 'CFE', v.c243 ? `Saisie : ${fmt(v.c243)}.` : "Pas encore saisie. L'avis est dans l'espace professionnel en novembre (exonération possible la première année).");
  const seuil = S.immo;
  const gros = lignes.filter((l) => l.dansExercice && l.categorie === 'petit_equipement' && Number(l.montant) > seuil).length;
  add(gros ? 'verifier' : 'ok', 5, `Petit équipement de plus de ${ST.immo}`, gros ? `${pl(gros, 'ligne', 'lignes')} : un objet de plus de ${ST.immo} s'amortit. Normal si la ligne regroupe plusieurs petits achats.` : 'Rien à signaler.');

  const jImmo = arrondi(v.totCat.achat_amortissable);
  // Chaque bien est porté à l'euro sur la liasse : jusqu'à 0,50 € d'écart par bien acheté dans l'année.
  const nAcquis = immos.filter((i) => i.statut === 'acquis').length;
  const tolerance = Math.max(1, Math.ceil(nAcquis / 2));
  // Classé là où il manque quelque chose : bien ajouté mais achat pas encore noté (étape 5), ou achat noté sans son bien (étape 3).
  const ecartImmo = Math.abs(jImmo - v.acq) > tolerance, manqueAuJournal = ecartImmo && v.acq > jImmo;
  add(ecartImmo ? 'alerte' : 'ok', manqueAuJournal ? 5 : 3, 'Achats amortissables reportés', `Journal : ${fmt(jImmo)} · biens acquis dans l'année : ${fmt(v.acq)}. Les deux doivent être égaux.${!ecartImmo ? '' : manqueAuJournal ? (jImmo > 0 ? " Complétez les achats notés à l'étape 5 (« Gros achat »), ou" : " Notez l'achat à l'étape 5 (« Gros achat »), ou") + " corrigez la valeur ou la date du bien à l'étape 3." : " Ajoutez le bien s'il manque à l'étape 3, ou corrigez le montant qui est faux."}`);
  const immoKO = immos.filter((i) => i.problemes.length);
  const commence = lignes.length > 0;   // la suite est commencée : ce qui manque avant devient une alerte
  if (!immos.length) add(commence ? 'alerte' : 'verifier', 3, 'Biens amortis', "Aucun bien n'est saisi : le logement et les meubles ne sont pas amortis, et vous paieriez trop d'impôt. Ajoutez-les à l'étape 3.");
  else add(immoKO.length ? 'alerte' : 'ok', 3, 'Biens amortis', immoKO.length ? `${pl(immoKO.length, 'bien', 'biens')} à corriger : ${immoKO.slice(0, 5).map((i) => `${i.designation || 'sans nom'} (${i.problemes[0]})`).join(' ; ')}.` : 'Tous les biens sont complets.');
  // Oublis fréquents : seulement des meubles, ou un logement saisi au prix total, terrain compris.
  if (immos.length && !immos.some((i) => i.poste === 'constructions')) add('verifier', 3, 'Logement absent des biens', "Vos biens ne comptent aucune construction : le logement n'est pas amorti. Normal seulement si vous n'en êtes pas propriétaire (sous-location).");
  else if (immos.length && !immos.some((i) => i.poste === 'terrains')) add('verifier', 3, 'Part du terrain', "Aucun terrain parmi vos biens. Le terrain ne s'amortit pas, même pour un appartement : retirez sa part du prix du logement et saisissez-la sur une ligne « Terrain ».");
  const courtes = immos.filter((i) => i.poste === 'constructions' && i.duree > 0 && i.duree < 10);
  if (courtes.length) add('verifier', 3, "Durée d'un logement", `${courtes.slice(0, 3).map((i) => `« ${i.designation || 'sans nom'} » : ${i.duree} ans`).join(' ; ')}. C'est très court pour un logement (souvent 20 à 50 ans selon la partie) : l'amortissement serait trop élevé.`);
  controlerPlafond2027(dossier, immos, add);
  const B = dossier.bien || {};
  const da = lireDate(B.debutActivite);
  if (B.debutActivite && (!da || da.a > v.annee)) add('alerte', 1, "Début d'activité", "Date de début d'activité illisible ou postérieure à l'année du dossier.");

  const nEch = dossier.emprunt.mois.filter((m) => m.capital !== null && m.capital !== '').length;
  const aEmprunt = (Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0 || v.capRemb !== 0;
  const sansDepart = aEmprunt && !((Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0);
  if (sansDepart) add('alerte', 4, 'Emprunt sans capital de départ', `Des remboursements de capital (${fmt(v.capRemb)}) sont saisis, mais ni capital restant dû au 1er janvier (étape 2) ni emprunt débloqué cette année : indiquez-les, sinon l'emprunt devient négatif au bilan.`,
    vide(dossier.emprunt.mois[0].capital) ? 4 : 2);   // rien en janvier : prêt sans doute obtenu dans l'année (étape 4)
  else if (!aEmprunt && (v.interets || v.assurance)) add('verifier', 4, 'Intérêts sans emprunt déclaré', `Des intérêts ou une assurance (${fmt(v.interets + v.assurance)}) sont déduits, mais aucun prêt n'est déclaré : indiquez le capital restant dû au 1er janvier (étape 2) ou l'emprunt débloqué cette année (étape 4), sinon la dette manque au bilan.`);
  else if (!aEmprunt && !dossier.source?.annee) add(dossier.emprunt.aucun === true ? 'ok' : 'verifier', 4, 'Prêt', dossier.emprunt.aucun === true ? 'Vous avez répondu : pas de prêt.' : "Avez-vous un prêt pour ce logement ? Répondez à l'étape 4 : les intérêts et l'assurance se déduisent, et la dette doit figurer au bilan.");
  else if (aEmprunt) {
    add(nEch < 12 ? 'verifier' : 'ok', 4, 'Échéances de l\'emprunt', `${nEch} mois sur 12 renseignés.`);
    const b = dossier.emprunt.crdBanque;
    if (v.crdCalcule < 0) add('alerte', 4, 'Capital restant dû', 'Le capital remboursé dépasse le capital dû au 1er janvier.');
    else if (b === null || b === '') add('verifier', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)}. Saisissez le montant de la banque au 31/12 pour le contrôler.`);
    else add(Math.abs(v.crdCalcule - Number(b)) > 1 ? 'alerte' : 'ok', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)} · banque : ${fmt(Number(b))}.`);
  }

  const R = dossier.reprise;
  if (R.premierReel) add('ok', 2, 'Premier exercice au réel', `Ouverture calculée depuis vos biens et votre emprunt : capital d'ouverture ${fmt(v.ouvCap)}.`);
  else {
    // Liasse recopiée mais total différent : c'est le plus souvent un bien (ou son cumul) qui manque à l'étape 3.
    const ou = Number(R.brut) > 0 ? 3 : 2;
    const conseil = (egal) => (egal ? '' : " Vérifiez vos biens à l'étape 3, puis le chiffre recopié à l'étape 2.");
    const brutOk = v.brut_deb === arrondi(R.brut), amoOk = v.amo_deb === arrondi(R.amort);
    add(brutOk ? 'ok' : 'alerte', ou, 'Reprise : valeur des biens', `Biens anciens : ${fmt(v.brut_deb)} · liasse précédente : ${fmt(Number(R.brut) || 0)}.${conseil(brutOk)}`);
    add(amoOk ? 'ok' : 'alerte', ou, 'Reprise : amortissements cumulés', `Biens : ${fmt(v.amo_deb)} · liasse précédente : ${fmt(Number(R.amort) || 0)}.${conseil(amoOk)}`);
    if (!(Number(R.brut) > 0) && !dossier.source?.annee) add(commence ? 'alerte' : 'verifier', 2, "Liasse de l'an dernier", R.premierReel === false
      ? "Vous avez répondu que vous aviez une liasse au réel l'an dernier, mais la valeur des biens (case 028) n'est pas recopiée."
      : "Aviez-vous une liasse au régime réel l'an dernier ? Répondez en haut de l'étape 2 : le bilan de départ en dépend.");
  }
  if (v.ecart_ouv !== 0 && v.ouv_ok) add('verifier', 2, "Reprise : écart d'arrondi de la liasse précédente", `Écart de ${fmt(v.ecart_ouv)} entre l'actif et le passif de la liasse précédente, dû à ses arrondis à l'euro : il est absorbé dans le capital (case ${A.passif.capital}). Vérifiez seulement que vous avez bien recopié chaque case.`);
  else add(v.ouv_ok ? 'ok' : 'alerte', 2, "Reprise : bilan d'ouverture équilibré", `Écart : ${fmt(v.ecart_ouv)} (actif de la liasse précédente − passif). Un dépôt de garantie, un compte bancaire ou une dette de la liasse précédente se saisit à l'étape 2, « Autres postes du bilan ».`);
  if (v.dette_lt === null) add('verifier', 4, "Capital à rembourser l'an prochain", `Non renseigné : la case ${A.passif.dettesPlusUnAn} du bilan (dettes à plus d'un an) reste à compléter. Le chiffre est dans le tableau d'amortissement de la banque.`);
  add(v.ecart === 0 ? 'ok' : 'alerte', 6, 'Bilan de clôture équilibré', `Actif ${fmt(v.actif)} · passif ${fmt(v.passif)}.`);
  // Le bilan tombe juste par construction (les prélèvements sont le solde) : ce qui se contrôle, ce sont les soldes saisis.
  if (vide(dossier.cloture?.dispo) && (v.ouv.dispo !== 0 || v.p232 > 0)) add(v.ouv.dispo !== 0 ? 'alerte' : 'verifier', 6, 'Banque au 31 décembre', 'Indiquez le solde du compte bancaire de la location au 31 décembre (étape 2, « Autres postes du bilan »). Sans ce solde, le bilan reprend celui du 1er janvier et les prélèvements sont faux. Si vous n\'avez pas de compte dédié, saisissez 0.', 2);
  const neg = POSTES_BILAN.filter((p) => v.clo[p.cle] < 0 || v.ouv[p.cle] < 0);
  if (neg.length) add('alerte', 6, 'Montant négatif au bilan', `${neg.map((p) => p.label).join(', ')} : un montant du bilan ne peut pas être négatif. Un compte bancaire à découvert est une dette envers la banque : l'appli ne gère pas encore ce cas, faites-vous accompagner (ou indiquez 0 si le découvert était passager).`);
  if (v.prelev < 0) add('verifier', 6, 'Apport de l\'exploitant', `Le bilan fait apparaître un apport de ${fmt(-v.prelev)} : normal seulement si vous avez versé de l'argent personnel sur le compte de la location. Sinon, vérifiez le solde bancaire et les autres postes au 31 décembre.`);
  else if (v.prelev > v.p232 + Math.max(0, -v.remb)) add('verifier', 6, 'Prélèvements de l\'exploitant', `Prélèvements de ${fmt(v.prelev)}, plus que les loyers de l'année : vérifiez le solde bancaire et les autres postes au 31 décembre.`);
  const mvtDepot = lignes.filter((l) => l.dansExercice && l.categorie === 'depot_garantie' && Number(l.montant)).length;
  const depotInchange = (dossier.cloture?.depot === null || dossier.cloture?.depot === undefined || dossier.cloture?.depot === '');
  if (mvtDepot && depotInchange) add('alerte', 6, 'Dépôt de garantie au 31 décembre', `${pl(mvtDepot, 'mouvement', 'mouvements')} de dépôt de garantie dans le journal : indiquez le dépôt détenu au 31 décembre (étape 2, « Autres postes du bilan »).`, 2);
  if (v.r318 + v.ard_use > 0) add('verifier', 6, 'Amortissements limités (art. 39 C)', `Plafond ${fmt(v.plaf)} · non déduits cette année ${fmt(v.r318)} · amortissements reportés utilisés ${fmt(v.ard_use)}${v.alur_use ? ` · fonds ALUR utilisé ${fmt(v.alur_use)}` : ''}. Gardez l'état de suivi.`);
  add(v.rf < 0 ? 'verifier' : 'ok', 6, 'Résultat fiscal', v.rf < 0 ? `Déficit de ${fmt(-v.rf)} : reportable 10 ans sur les seuls bénéfices de location meublée non professionnelle.` : `Bénéfice de ${fmt(v.rf)}.`);
  add(dossier.optionSuperSimplifiee === null ? 'verifier' : 'ok', 1, 'Comptabilité super-simplifiée', dossier.optionSuperSimplifiee === null ? 'À indiquer une fois (voir la case en tête de votre dernière 2031).' : `Option : ${dossier.optionSuperSimplifiee ? 'oui' : 'non'}.`);
  add(F.rembN1 === null && aEmprunt ? 'verifier' : 'ok', 4, 'Capital à rembourser l\'an prochain', F.rembN1 === null && aEmprunt ? `À indiquer avant de déclarer (case ${A.passif.dettesPlusUnAn} du bilan).` : 'Renseigné.');
  // Contrôles repris du classeur (onglet Contrôles) qui manquaient
  const aCompleter = lignes.filter((l) => l.categorie && (l.montant === null || l.montant === '' || l.montant === undefined) && (!l.d || l.dansExercice)).length;
  add(aCompleter ? 'verifier' : 'ok', 5, 'Montants à compléter', aCompleter ? `${aCompleter} ligne${aCompleter > 1 ? 's' : ''} sans montant, à compléter quand la facture arrive.` : 'Aucun.');
  add(v.totCat.pno ? 'ok' : 'verifier', 5, 'Assurance propriétaire non occupant', v.totCat.pno ? `Saisie : ${fmt(v.totCat.pno)}.` : 'Pas encore saisie. Une échéance par an en général.');
  const recsKO = (dossier.recurrences || []).filter((r) => r && problemeRecurrence(r)).length;
  if ((dossier.recurrences || []).length) add(recsKO ? 'verifier' : 'ok', 5, 'Récurrences à corriger', recsKO ? `${recsKO} récurrence${recsKO > 1 ? 's' : ''} à corriger dans l'écran Récurrences. Sinon, les lignes risquent de ne pas être créées.` : 'Toutes les récurrences sont complètes.', 'recurrences');
  const alurUtilise = arrondi(v.totCat.alur_utilise), alurDispo = (Number(R.alur) || 0) + arrondi(v.totCat.alur);
  add(alurUtilise > alurDispo ? 'alerte' : (v.alur_use > 0 ? 'verifier' : 'ok'), 5, 'Fonds travaux ALUR',
    alurUtilise > alurDispo ? `Utilisation déclarée (${fmt(alurUtilise)}) supérieure aux cotisations réintégrées (${fmt(alurDispo)}).`
      : (v.alur_use > 0 ? `Déduction de ${fmt(v.alur_use)} (décompte du syndic à conserver). Cumul restant : ${fmt(v.alur_fin)}.` : `Cumul réintégré non utilisé : ${fmt(v.alur_fin)}.`));
  const listeDef = nettoyerDeficits(R.deficits, v.annee);
  const ancienTotal = Number(R.deficit) || 0;
  if (!listeDef.length && ancienTotal > 0) add('alerte', 2, 'Déficits antérieurs à ventiler', `Ce dossier indique ${fmt(ancienTotal)} de déficits sans leur année d'origine. Saisissez-les année par année (étape 2) : un déficit de plus de 10 ans est perdu.`);
  else if (!listeDef.length) add('ok', 2, 'Déficits antérieurs', 'Aucun déficit antérieur.');
  else {
    const D = v.defs;
    add('ok', 2, 'Déficits antérieurs', `${fmt(D.totalUtilisable)} utilisables cette année, par année d'origine. Imputés cette année : ${fmt(D.impute)}.`);
    if (D.perimes.length) add('verifier', 2, 'Déficits périmés', `${D.perimes.map((l) => `${l.annee} (${fmt(l.montant)})`).join(', ')} : plus de 10 ans, ils ne sont plus déductibles. Ne les reportez plus sur la déclaration de revenus.`);
    if (D.perdusFinAnnee > 0) add('verifier', 6, 'Déficits perdus à la fin de l\'année', `${fmt(D.perdusFinAnnee)} de déficits arrivent à leurs 10 ans et ne pourront plus servir l'an prochain.`);
  }
  const G = dossier.gestion || {};
  if (G.bailType === 'Bail mobilité') add(G.chargesMode === 'Provision' || Number(G.depot) > 0 ? 'verifier' : 'ok', 1, 'Bail mobilité', 'Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit. Vérifiez les réglages.', 'reglages');
  if (dossier.source && dossier.source.annee) add('ok', 2, 'Reprise à jour', `Soldes repris du dossier ${dossier.source.annee}${dossier.source.date ? ' le ' + String(dossier.source.date).split('-').reverse().join('/') : ''}. Si ce dossier a été corrigé depuis : écran Année suivante, « Mettre à jour les soldes d'ouverture ».`);
  add(autres === null ? 'verifier' : 'ok', 1, "Revenus d'activité du foyer", autres === null ? "À mettre à jour avant de déclarer (test du loueur professionnel)." : 'Renseignés.');
  return out;
}

export function etatDossier(controles) {
  if (controles.some((c) => c.niveau === 'alerte')) return 'bloquant';
  if (controles.some((c) => c.niveau === 'verifier')) return 'a_revoir';
  return 'pret';
}

// ---------------------------------------------------------------- exercice

/**
 * Dates et durée de l'exercice. Le premier s'ouvre au début de l'activité ; durées en mois entiers, arrondies à l'unité
 * la plus proche (notice 2033-NOT-SD). moisPrec : durée de l'exercice précédent, null s'il n'y en a pas.
 */
export function exercice(dossier) {
  const an = dossier.annee;
  const da = lireDate(dossier.bien?.debutActivite);
  const dd = (x) => `${String(x.j).padStart(2, '0')}/${String(x.m).padStart(2, '0')}/${x.a}`;
  const mois = (x) => { const nj = new Date(Date.UTC(x.a, x.m, 0)).getUTCDate(); return Math.max(1, Math.round(12 - x.m + (nj - x.j + 1) / nj)); };
  if (da && da.a === an) return { ouvert: dd(da), clos: `31/12/${an}`, mois: mois(da), moisPrec: null };
  return { ouvert: `01/01/${an}`, clos: `31/12/${an}`, mois: 12, moisPrec: da && da.a === an - 1 ? mois(da) : 12 };
}

// ---------------------------------------------------------------- liasse à recopier

function liasse(dossier, v, RG) {
  const L = [];
  const A = RG.cases['2033-A'], Ba = A.actif, Bp = A.passif, CR = RG.cases['2033-B'], IM = RG.cases['2033-C'];
  const L31 = RG.cases['2031'], K2042 = RG.codes2042, ST = RG.seuilsTexte;
  const add = (form, c, label, valeur, aide = '') => L.push({ form, case: c, label, valeur, aide });
  const pos = (x) => Math.max(0, x), neg = (x) => Math.max(0, -x);
  const p = v.poste, pc = v.poste2033C;
  const R0 = dossier.reprise || {};

  const B = dossier.bien || {};
  add('En-tête', '', 'SIRET', B.siret || '—');
  // Premier exercice : il s'ouvre au début de l'activité, dure moins de 12 mois et n'a pas d'exercice précédent.
  const ex = exercice(dossier);
  add('En-tête', '', "Exercice ouvert le", ex.ouvert);
  add('En-tête', '', "Exercice clos le", ex.clos);
  add('En-tête', '', "Durée de l'exercice / de l'exercice précédent (en mois)", `${ex.mois} / ${ex.moisPrec ?? '—'}`,
    ex.moisPrec === null ? "Premier exercice : pas d'exercice précédent." : (ex.moisPrec < 12 ? "L'exercice précédent était le premier : il a duré moins de 12 mois." : ''));
  add('2033-B', CR.impotRevenu, "Formulaire déposé au titre de l'impôt sur le revenu", 'Cocher', RG.notes.impotRevenu);
  add('2033-B', CR.productionServices, 'Production vendue — services', v.p218, (v.varProduits ? `Loyers encaissés, corrigés des loyers à recevoir et perçus d'avance au 31/12 (${v.varProduits > 0 ? '+' : ''}${fmt(v.varProduits)}). ` : '') + 'Vos loyers et les charges refacturées.');
  add('2033-B', CR.autresProduits, 'Autres produits', v.p230);
  add('2033-B', CR.totalProduits, "Total des produits d'exploitation", v.p232);
  add('2033-B', CR.chargesExternes, 'Autres charges externes', v.c242, 'Copropriété, assurances, entretien, petit équipement, frais…');
  add('2033-B', CR.impots, 'Impôts, taxes et versements assimilés', v.c244, 'Taxe foncière et CFE.');
  add('2033-B', CR.dontCfe, 'dont CFE', v.c243, `Le détail de la CFE, déjà comptée en ${CR.impots}.`);
  add('2033-B', CR.dotations, 'Dotations aux amortissements', v.c254, "La part de l'année du prix du logement et des meubles.");
  add('2033-B', CR.totalCharges, "Total des charges d'exploitation", v.c264);
  add('2033-B', CR.resultatExploitation, "Résultat d'exploitation", v.r270, 'Avec le signe moins si négatif.');
  add('2033-B', CR.chargesFinancieres, 'Charges financières', v.c294, "Les intérêts de l'emprunt.");
  add('2033-B', CR.resultat, 'Bénéfice ou perte', v.r310, "Avec le signe moins si c'est une perte.");
  add('2033-B', CR.beneficeComptable, 'Report du bénéfice comptable', pos(v.r310));
  add('2033-B', CR.deficitComptable, 'Report du déficit comptable', neg(v.r310));
  add('2033-B', CR.amortissementsNonDeductibles, 'Amortissements non déductibles', v.r318, 'Les amortissements ne peuvent pas créer de déficit : la part en trop est mise de côté pour les années suivantes.');
  const det330 = [v.r330 ? `fonds travaux ALUR et charges non déductibles ${fmt(v.r330)}` : '', v.rf < 0 ? `« Déficit LMNP non soumis aux CS » ${fmt(-v.rf)}` : ''].filter(Boolean).join(' ; ');
  const det350 = [v.ard_use ? `amortissements mis de côté les années précédentes ${fmt(v.ard_use)}` : '', v.alur_use ? `fonds ALUR utilisé ${fmt(v.alur_use)}` : '', v.rf > 0 ? `« Résultat LMNP non soumis aux CS » ${fmt(v.rf)}` : ''].filter(Boolean).join(' ; ');
  add('2033-B', CR.diversAReintegrer, 'Divers à réintégrer', v.c330, det330 ? `Détail à saisir ligne par ligne : ${det330}.` : '');
  add('2033-B', CR.diversADeduire, 'Divers à déduire', v.c350, det350 ? `Détail à saisir ligne par ligne : ${det350}. Le résultat de la location passe ensuite par le 2031 bis (cadre I) et votre déclaration de revenus.` : '');
  add('2033-B', CR.rfAvantBenefice, 'Résultat fiscal avant imputation des déficits — bénéfice', 0, `Reste à 0 : le résultat de la location meublée non professionnelle est sorti en case ${CR.diversADeduire} ou ${CR.diversAReintegrer} (notice 2033-NOT-SD).`);
  add('2033-B', CR.rfAvantDeficit, 'Résultat fiscal avant imputation des déficits — déficit', 0);
  add('2033-B', CR.rfApresBenefice, 'Résultat fiscal après imputation des déficits — bénéfice', 0, 'Reste à 0 : les déficits LMNP antérieurs se déduisent sur la déclaration de revenus.');
  add('2033-B', CR.rfApresDeficit, 'Résultat fiscal après imputation des déficits — déficit', 0);

  add('2033-A', '', 'Bilan simplifié', 'À remplir', `Facultatif si vos recettes de l'année précédente ne dépassent pas ${dossier.annee < 2026 ? '61 000 €' : ST.bilanFacultatif} HT (notice 2033-NOT-SD) : les 2033-B à E restent obligatoires. Si vous ne le remplissez pas, reportez vos prélèvements et apports au cadre H du 2031 bis. Le remplir ne coûte rien et garde le suivi propre.`);
  add('2033-A', Ba.corporelles[0], 'Immobilisations corporelles — brut (colonne 1)', v.brut_fin);
  add('2033-A', Ba.corporelles[1], 'Immobilisations corporelles — amortissements (colonne 2)', v.amo_fin);
  add('2033-A', '', 'Immobilisations corporelles — net (colonne 3)', v.imm_net, 'Colonne 1 moins colonne 2.');
  add('2033-A', Ba.totalI[0], 'Total I — brut', v.brut_fin);
  add('2033-A', Ba.totalI[1], 'Total I — amortissements', v.amo_fin);
  add('2033-A', '', 'Total I — net', v.imm_net);
  for (const pa of POSTES_ACTIF) if (v.clo[pa.cle]) add('2033-A', Ba[pa.cle][0], `${pa.label} — brut et net (colonnes 1 et 3)`, v.clo[pa.cle], 'Même montant en colonne 1 et en colonne 3.');
  if (v.circ_fin) add('2033-A', Ba.totalII[0], 'Total II (actif circulant) — brut et net', v.circ_fin);
  add('2033-A', Ba.totalGeneral[0], "Total général de l'actif — brut", v.brut_fin + v.circ_fin);
  add('2033-A', Ba.totalGeneral[1], "Total général de l'actif — amortissements", v.amo_fin);
  add('2033-A', '', "Total général de l'actif — net", v.actif, `Doit être égal au total général du passif (case ${Bp.totalGeneral}).`);
  add('2033-A', Bp.capital, 'Capital individuel (compte de l\'exploitant)', v.cap120);
  add('2033-A', Bp.resultat, "Résultat de l'exercice", v.r310, "Avec le signe moins si c'est une perte.");
  add('2033-A', Bp.totalI, 'Total I du passif (capitaux propres)', v.cap142);
  add('2033-A', Bp.emprunts, 'Emprunts et dettes assimilées', v.emp_fin + v.clo.depot, v.clo.depot ? `Dont dépôt de garantie reçu : ${fmt(v.clo.depot)} (compte 165 « Dépôts et cautionnements reçus »).` : '');
  if (v.clo.fournisseurs) add('2033-A', Bp.fournisseurs, 'Fournisseurs et comptes rattachés', v.clo.fournisseurs);
  if (v.clo.pca) add('2033-A', Bp.pca, 'Produits constatés d\'avance', v.clo.pca);
  if (v.clo.autresDettes) add('2033-A', Bp.autresDettes, 'Autres dettes', v.clo.autresDettes);
  add('2033-A', Bp.totalIII, 'Total III (dettes)', v.emp_fin + v.dettes_fin);
  add('2033-A', Bp.totalGeneral, 'Total général du passif', v.passif, "Doit être égal au total net de l'actif.");
  add('2033-A', Bp.acquisitions, "Coût des immobilisations acquises dans l'exercice", v.acq);
  add('2033-A', Bp.dettesPlusUnAn, "Dont dettes à plus d'un an", v.dette_lt === null ? 'À compléter' : v.dette_lt, v.dette_lt === null ? "Indiquez à l'étape 4 le capital à rembourser l'an prochain (tableau de la banque) : la case vaut le capital restant dû moins ce montant." : '');

  for (const [lab, k] of [['Terrains', 'terrains'], ['Constructions', 'constructions'], ['Autres immobilisations corporelles', 'autres']]) {
    const c = IM.immobilisations[k];
    add('2033-C', c[0], `${lab} — valeur brute au début`, pc[k].brutDeb);
    add('2033-C', c[1], `${lab} — augmentations`, pc[k].aug);
    if (p[k].dim) add('2033-C', c[2], `${lab} — diminutions`, p[k].dim, 'Biens sortis de l\'actif (mis au rebut).');
    add('2033-C', c[3], `${lab} — valeur brute à la fin`, p[k].brutFin);
  }
  const Ti = IM.immobilisations.total, Ta = IM.amortissements.total, HS = IM.horsService;
  add('2033-C', Ti[0], 'Total — valeur brute au début', v.c2033.brut_deb);
  add('2033-C', Ti[1], 'Total — augmentations', v.c2033.acq, R0.premierReel ? 'Premier exercice au réel : les biens déjà loués entrent en augmentations.' : '');
  if (v.dim) add('2033-C', Ti[2], 'Total — diminutions', v.dim);
  add('2033-C', Ti[3], 'Total — valeur brute à la fin', v.brut_fin);
  for (const [lab, k] of [['Constructions', 'constructions'], ['Autres immobilisations corporelles', 'autres']]) {
    const c = IM.amortissements[k];
    add('2033-C', c[0], `${lab} — amortissements au début`, pc[k].amoDeb);
    add('2033-C', c[1], `${lab} — dotations`, pc[k].dot);
    if (p[k].dimAmo) add('2033-C', c[2], `${lab} — diminutions (biens sortis)`, p[k].dimAmo);
    add('2033-C', c[3], `${lab} — amortissements à la fin`, p[k].amoFin);
  }
  add('2033-C', Ta[0], 'Total — amortissements au début', v.c2033.amo_deb);
  add('2033-C', Ta[1], 'Total — dotations', v.c2033.dot, R0.premierReel && v.c2033.dot !== v.c254 ? `Dont ${fmt(v.c2033.dot - v.c254)} d'amortissements de la période au micro-BIC : ils ne sont pas déduits (case ${CR.dotations} = ${fmt(v.c254)}).` : '');
  if (v.dimAmo) add('2033-C', Ta[2], 'Total — diminutions (biens sortis)', v.dimAmo);
  if (v.dim) {
    // Cadre III : immobilisations mises hors service. Biens totalement amortis, sans prix : ni plus ni moins-value.
    add('2033-C', HS.valeurActif, 'Cadre III (mise hors service) — valeur d\'actif', v.dim, 'Biens mis au rebut, totalement amortis : détaillez-les sur les lignes du cadre III.');
    add('2033-C', HS.amortissements, 'Cadre III — amortissements', v.dimAmo);
    add('2033-C', HS.valeurResiduelle, 'Cadre III — valeur résiduelle', v.dim - v.dimAmo);
    add('2033-C', HS.prixCession, 'Cadre III — prix de cession', 0, 'Aucun prix : bien jeté ou donné. Plus ou moins-value nulle.');
  }
  add('2033-C', Ta[3], 'Total — amortissements à la fin', v.amo_fin);

  add('2033-D', '', 'Provisions, amortissements dérogatoires, déficits', 'Néant', 'Aucune provision. Le cadre « déficits reportables » est réservé aux sociétés à l\'IS : ne rien y saisir.');
  add('2033-D', RG.cases['2033-D'].prelevements, "Montant des prélèvements personnels de l'exploitant", pos(v.prelev), v.prelev < 0 ? `Pas de prélèvement : apport de ${fmt(-v.prelev)} (le capital, case ${Bp.capital}, en tient compte).` : "Cadre III « Divers ». L'argent de la location passé sur vos comptes personnels.");
  add('2033-E', '', 'Effectifs et valeur ajoutée', 'Néant', `Tableau dû seulement au-delà de ${ST.tableau2033E} de chiffre d'affaires.`);
  add('2033-F', '', 'Composition du capital social', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');
  add('2033-G', '', 'Filiales et participations', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');

  const opt = dossier.optionSuperSimplifiee;
  add('2031', '', 'Régime', "Simplifié d'imposition", 'Case à cocher en tête du formulaire.');
  add('2031', '', 'Option pour la comptabilité super-simplifiée', opt === null || opt === undefined ? 'À renseigner' : (opt ? 'Cocher' : 'Ne pas cocher'), 'Selon l\'étape 1 (choix à garder d\'une année sur l\'autre).');
  add('2031', '', 'Activité exercée', B.activite || 'Location meublée non professionnelle');
    // Cadre C du 2031 : la liasse écrit « C » suivi du numéro de ligne.
  const ligne7 = L31.bicNonProBenefice.replace(/[a-z]$/, '');
  add('2031', `C${L31.resultatFiscal}`, `Résultat fiscal (cases ${CR.rfApresBenefice} / ${CR.rfApresDeficit})`, 0, `Reste à 0 : le résultat de la location meublée non professionnelle figure en ligne ${ligne7}.`);
  add('2031', `C${L31.total}`, 'Total', 0);
  add('2031', `C${L31.beneficeImposable}`, 'Bénéfice imposable ou déficit déductible', 0);
  add('2031', `C${L31.bicNonProBenefice}`, 'dont BIC non professionnels — bénéfice', pos(v.rf));
  add('2031', `C${L31.bicNonProDeficit}`, 'dont BIC non professionnels — déficit', neg(v.rf));
  add('2031', `C${L31.comptaInformatisee}`, 'Comptabilité informatisée', 'Oui', 'Logiciel : LMNP pas à pas.');
  const bis = RG.cases['2031 bis'].bicNonPro;
  add('2031 bis', bis, 'Autres locations meublées non professionnelles — bénéfice', pos(v.rf), RG.notes.annexe2031bis);
  add('2031 bis', bis, 'Autres locations meublées non professionnelles — déficit', neg(v.rf));

  add('Suivi 39 C', '', 'Amortissements non déduits au titre des exercices antérieurs', Math.max(0, arrondi(R0.ard)), 'Annexe de texte libre, à joindre seulement si un montant est non nul.');
  add('Suivi 39 C', '', "Amortissements non déduits au titre de l'exercice", v.r318);
  add('Suivi 39 C', '', 'Limite : loyers acquis diminués des autres charges', v.plaf);
  add('Suivi 39 C', '', 'Imputation des amortissements non déduits antérieurement', v.ard_use, `Hors fonds ALUR (qui figure en case ${CR.diversADeduire} avec ces amortissements).`);
  add('Suivi 39 C', '', 'Amortissements restant à déduire sur les exercices ultérieurs', v.ard_fin);
  const adresses = (dossier.logements || []).map((l) => l.adresse).filter(Boolean);
  if (!adresses.length && B.adresse) adresses.push(B.adresse);
  if (adresses.length) add('2042-C-PRO', '', adresses.length > 1 ? 'Adresses des locations' : 'Adresse de la location', adresses.join(' ; '), adresses.length > 1 ? `Une seule activité : la liasse additionne tous les logements. ${RG.notes.adresse2042}` : RG.notes.adresse2042);
  add('2042-C-PRO', K2042.benefice, 'Locations meublées non professionnelles au réel — bénéfice', pos(v.rf), `${K2042.benefice} pour le déclarant 1, ${K2042.beneficeDeclarant2} pour le déclarant 2.`);
  add('2042-C-PRO', K2042.deficit, 'Locations meublées non professionnelles au réel — déficit', neg(v.rf), `${K2042.deficit} pour le déclarant 1, ${K2042.deficitDeclarant2} pour le déclarant 2. Imputable sur les seuls revenus LMNP des ${DUREE_REPORT} années suivantes.`);
  // Déficits antérieurs : une case par année d'origine, de l'année N−10 (premier code) à N−1 (dernier code).
  const G = K2042.deficitsAnterieurs;
  const defsAnt = v.defs.utilisables;
  if (!defsAnt.length) add('2042-C-PRO', `${G[0]} à ${G[G.length - 1]}`, 'Déficits LMNP des années antérieures non encore déduits', 0, 'Aucun.');
  for (const l of defsAnt) {
    const k = l.annee - (v.annee - DUREE_REPORT);
    add('2042-C-PRO', G[k], `Déficit LMNP de ${l.annee} non encore déduit`, l.montant, k === 0 ? `Dernière année où ce déficit peut servir.` : '');
  }
  return L;
}
