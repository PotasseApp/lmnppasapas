// Moteur de calcul LMNP au régime réel simplifié.
// Fonctions pures, sans accès au navigateur : le même fichier tourne dans l'appli et dans les tests (Node).
// Traduction des formules du classeur (onglets Immobilisations, Calculs, Contrôles, Liasse).

import { pl } from './mots.js';
import { CATEGORIES, CAT } from './categories.js';
import { probleme as problemeRecurrence } from './recurrences.js';
import { pieceManquante } from './pieces.js';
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
  { cle: 'depot', label: 'Caution de votre locataire (dépôt de garantie)', c: A2026.passif.emprunts },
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
    // ardImm : part de l'immeuble dans « ard » (calculée d'une année à l'autre ; null = inconnue)
    // deficit : total (ancien format, gardé pour les fichiers existants) ; deficits : PAR ANNÉE D'ORIGINE (10 ans)
    reprise: { brut: 0, amort: 0, capitaux: 0, emprunt: 0, ard: 0, deficit: 0, alur: 0, pv: 0, ardImm: null, deficits: [], bilan: bilanVide(), premierReel: null },   // premierReel : null tant que la question de l'étape 2 est sans réponse
    // Autres postes du bilan au 31 décembre (null = identique au 1er janvier)
    cloture: clotureVide(),
    logements: [{ id: 'L1', adresse: '' }],
    foyer: { autresRevenus: null, rembN1: null },
    journal: [],
    saisieFinie: false,   // étape 5 validée par la personne (elle a dit avoir tout saisi)
    validees: [],         // autres étapes validées par la personne : 1, 2, 3, 4, 6 (js/etapes.js)
    relus: [],            // étape 6 : titres des points « à vérifier » qu'elle a relus
    emprunt: { mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null, nouveau: null, aucun: null, ouAssurance: '' },   // aucun : réponse à « Avez-vous un prêt ? » (true = pas de prêt)
    immos: [],
    liasseFaites: {},
    // Codes achetés pour CETTE année (js/licence.js), gardés avec le dossier
    licences: [],
    // Gestion locative (réglages du bail) — onglet Paramètres du classeur
    gestion: { mailGestion: '', locNom: '', locMail: '', bailDebut: '', bailType: '', loyerHC: null, charges: null, chargesMode: '', jourPaiement: null, depot: null, irl: '' },
    // Récurrences : { id:'R1', active:true, libelle, categorie, frequence:'mensuelle'|'trimestrielle'|'semestrielle'|'annuelle'|'dates', debut:'AAAA-MM-JJ', fin:'', variable:false, montant, justif:'echeance'|'periode'|'aucun', dates:'15/01, 15/04', lien:'', remarque:'', jusqua:'' }
    recurrences: [],
    // Catégories déjà choisies pour les opérations de la banque : { h: empreinte du nom, c: catégorie ou 'ignorer' } (js/habitudes.js)
    habitudes: [],
    // Catégories ajoutées par l'utilisateur : { id: 'P1', nom, base: catégorie de rattachement } (js/categories-perso.js)
    categoriesPerso: [],
    // Quittances validées par le bailleur : { id, mois:'AAAA-MM', loyer, charges, paiement, emise, lignes:[ids du journal], fichier }
    quittances: [],
    // Lien avec le dossier de l'année précédente (rempli par « Créer l'année suivante »)
    source: { annee: null, date: null },
  };
}

// ---------------------------------------------------------------- immobilisations

/** Amortissement linéaire couru depuis la mise en location jusqu'au 31 décembre précédent, au centime (0 pour un terrain). */
function cumulTheorique(im, annee, debutActivite) {
  const mes = lireDate(im.miseEnService), da = lireDate(debutActivite), d = mes && da && cle(da) > cle(mes) ? da : mes, v = Number(im.valeur) || 0, du = Number(im.duree) || 0;
  if (!d || !(du > 0) || im.poste === 'terrains' || d.a >= annee) return 0;
  return Math.min(v, Math.round((v / du) * (jours360(d, { a: annee - 1, m: 12, j: 31 }) + 1) / 360 * 100) / 100);
}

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
    if (!v || !im.poste || !d) problemes.push('Fiche incomplète');
    else {
      if (statut === 'futur') problemes.push("Mise en service après la fin de l'exercice");
      if (im.poste === 'terrains' && f > 0) problemes.push("Un terrain ne s'amortit pas : mettez son cumul à 0");
      if (im.poste === 'terrains' && du > 0) problemes.push("Un terrain ne s'amortit pas : videz sa durée");
      if (im.poste !== 'terrains' && du <= 0) problemes.push('Durée manquante');
      if (statut === 'acquis' && f !== 0) problemes.push("Achat de l'année : le cumul au 1er janvier doit être vide");
      if (f > v) problemes.push('Cumul supérieur à la valeur');
      const theorique = cumulTheorique(im, dossier.annee, dossier.bien?.debutActivite);
      const debutLoc = lireDate(dossier.bien?.debutActivite), pasEncoreLoue = !!debutLoc && debutLoc.a === dossier.annee;   // rien n'a couru avant la location : voir « Amortissement avant la location »
      if (statut === 'ancien' && im.poste !== 'terrains' && dossier.reprise?.premierReel === true && f > 0 && theorique > 0 && Math.abs(f - theorique) > Math.max(10, theorique * 0.1)) {
        problemes.push(`Cumul au 1er janvier de ${f.toFixed(2).replace('.', ',')} €, alors que l'amortissement déjà couru avant le réel est de ${theorique.toFixed(2).replace('.', ',')} €`);
      }
      if (statut === 'ancien' && im.poste !== 'terrains' && f === 0 && !pasEncoreLoue) {
        // Première année au réel : l'abattement du micro-BIC est réputé tenir compte de l'amortissement linéaire (CGI art. 50-0 ;
        // BOI-BIC-CHAMP-40-20 § 435) : il a donc déjà couru. On donne le montant à recopier, au prorata comme la dotation.
        const passe = theorique;
        problemes.push(dossier.reprise?.premierReel === true && passe > 0
          ? `Cumul au 1er janvier à indiquer : ${passe.toFixed(2).replace('.', ',')} € (amortissement déjà couru avant le réel)`
          : "Bien ancien sans cumul d'amortissement");
      }
      if (v < 0 || f < 0) problemes.push('Valeur ou cumul négatif');
    }
    const s = lireDate(im.sortie);
    if (im.sortie && !s) problemes.push('Date de sortie illisible');
    else if (s && d && cle(s) < cle(d)) problemes.push('Date de sortie antérieure à la mise en service : corrigez une des deux dates');
    else if (s && cle(s) < cle(deb)) problemes.push(v - f < 0.005 ? "Sorti avant l'exercice : supprimez-le, et retirez sa valeur des soldes repris à l'étape 2" : "Sorti avant l'exercice sans être totalement amorti : cette sortie devait figurer sur la liasse de l'an dernier, faites-vous accompagner");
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
  add('verifier', 3, 'Budget 2027', `Règle votée, pas encore en vigueur au ${PLAFOND_2027.etatAu} : ${regle}. Le vôtre est de ${fmt(dotation)} ; la limite serait d'environ ${fmt(limite)}. ${dossier.annee === 2026 ? "On ne sait pas encore si 2026 est concernée." : 'Elle est prévue pour 2027.'} Rien à faire pour l'instant : continuez votre saisie. L'appli sera mise à jour une fois la loi publiée, avant la période de déclaration : attendez cette mise à jour pour déposer.`);
}

// ---------------------------------------------------------------- caution du locataire (dépôt de garantie)

/** Au-delà, par logement, un écart ou une case 156 sans prêt n'est plus vraisemblablement une caution (deux mois de loyer au plus). */
export const PLAFOND_CAUTION = 5000;
const plafondCaution = (d) => PLAFOND_CAUTION * Math.max(1, (d.logements || []).length);
const rempli = (x) => x !== null && x !== undefined && x !== '';
const sansEcheance = (d) => !(Number(d.emprunt.nouveau) > 0) && d.emprunt.mois.every((m) => ['capital', 'interets', 'assurance'].every((k) => !(Number(m[k]) !== 0)));

/** « Pas de prêt » alors que la case 156 est remplie : ce montant est la caution du locataire (s'il en a la taille). */
export const cautionSansPret = (d) => d.reprise.premierReel !== true && d.emprunt.aucun === true && sansEcheance(d)
  && Number(d.reprise.emprunt) > 0 && Number(d.reprise.emprunt) <= plafondCaution(d);
/** Case 156 remplie, mais trop petite pour être sûr qu'il y a un prêt : on demande « Avez-vous un prêt ? ». */
export const pretADemander = (d) => !aUnEmprunt(d) || (d.reprise.premierReel !== true && sansEcheance(d) && !rempli(d.emprunt.crdBanque)
  && (d.emprunt.aucun === true || Number(d.reprise.emprunt) <= plafondCaution(d)));

/**
 * La case 156 de la liasse additionne le prêt et la caution du locataire. On la recopie telle quelle : personne ne sait dire si
 * son comptable y a compté la caution. Tant que la caution ne bouge pas, le total de la case 156 reste juste sans la distinguer.
 * Quand elle est rendue (ligne « Caution » négative au journal), on la retire de la case 156, mais seulement si la banque montre
 * qu'elle y était : case 156 − capital remboursé − capital dû selon la banque ≥ montant rendu.
 *
 * Renvoie { dossier, etat, montant, exces } : dossier = copie où prêt et caution sont séparés (l'original n'est pas modifié).
 *   etat : ''            rien à faire ;  'recue'       caution reçue dans l'année, ajoutée au bilan ;
 *          'rendue'      caution rendue, déjà comptée à part au 1er janvier (ou reçue dans l'année) ;
 *          'deduite'     caution rendue, retirée de la case 156 ;  'sans_pret' : la case 156 entière est la caution ;
 *          'absente'     caution rendue, qui n'était pas dans la case 156 ;  'a_confirmer' : il manque le montant de la banque ;
 *          'trop_rendue' caution rendue plus grande que celle qui était au bilan ;
 *          'manuelle'    caution au 31 décembre saisie à la main : on la garde.
 *   ambigu : une caution rendue suit une caution reçue la même année, et rien ne dit si c'est la même.
 */
export function separerCaution(dossier) {
  const R = dossier.reprise, E = dossier.emprunt;
  const total = eur(cts(R.emprunt)), ouv = eur(cts(R.bilan?.depot));
  const capital = E.mois.reduce((s, m) => s + cts(m.capital), 0);
  // Ce que la liasse compte en plus de la banque ; null tant que la banque ou des échéances manquent.
  const exces = R.premierReel !== true && total > 0 && rempli(E.crdBanque) && Number.isFinite(Number(E.crdBanque)) && empruntFait(dossier)
    ? eur(cts(total) + cts(Math.max(0, Number(E.nouveau) || 0)) - capital - cts(E.crdBanque)) : null;
  const rien = { dossier, etat: '', montant: 0, exces };
  if (rempli(dossier.cloture?.depot)) return { ...rien, etat: 'manuelle' };
  const mvts = (dossier.journal || []).filter((l) => l.categorie === 'depot_garantie' && lireDate(l.date)?.a === dossier.annee && cts(l.montant) !== 0)
    .map((l) => ({ t: cle(lireDate(l.date)), c: cts(l.montant) })).sort((a, b) => a.t - b.t || a.c - b.c);   // le même jour : le départ de l'ancien locataire, puis l'arrivée du nouveau
  const sansPret = cautionSansPret(dossier);
  if (!mvts.length && !sansPret) return rien;

  const depart = cts(ouv) + (sansPret ? cts(total) : 0);
  let solde = depart, bas = depart;
  let recu = false, croise = false;   // une caution rendue après une reçue de l'année : la même, ou celle du locataire d'avant ?
  for (const m of mvts) { solde += m.c; bas = Math.min(bas, solde); if (m.c > 0) recu = true; else if (recu) croise = true; }
  const manque = eur(Math.max(0, -bas));   // rendu de plus que ce qui était compté à part
  const rendu = eur(-mvts.filter((m) => m.c < 0).reduce((s, m) => s + m.c, 0));
  // Si la banque montre que la case 156 comptait tout ce qui a été rendu, les deux lectures donnent le même total.
  const ambigu = croise && !(eur(depart) + Math.max(0, exces ?? 0) >= rendu - 1);
  const avec = (emprunt, depot, clo) => ({ ...dossier, reprise: { ...R, emprunt, bilan: { ...R.bilan, depot } }, cloture: { ...dossier.cloture, depot: clo } });
  const emprunt = sansPret ? 0 : R.emprunt, depot = sansPret ? eur(depart) : (R.bilan?.depot ?? 0);
  if (!manque) return { dossier: avec(emprunt, depot, eur(solde)), etat: sansPret ? 'sans_pret' : rendu ? 'rendue' : 'recue', montant: sansPret ? total : rendu || eur(solde - depart), exces: sansPret ? null : exces, ambigu };

  const fin = eur(solde + cts(manque));
  // Première année au réel : pas de liasse à relire, la caution rendue était bien due au 1er janvier.
  if (R.premierReel === true) return { dossier: avec(emprunt, eur(cts(depot) + cts(manque)), fin), etat: 'rendue', montant: rendu, exces: null, ambigu };
  const horsBilan = (etat) => ({ dossier: avec(emprunt, depot, fin), etat, montant: manque, exces, ambigu });
  const trop = () => ({ ...horsBilan('trop_rendue'), montant: rendu, compte: eur(cts(rendu) - cts(manque)) });   // compte : la part qui était au bilan
  if (sansPret) return trop();
  if (!(total > 0)) return depart > 0 ? trop() : horsBilan('absente');
  if (exces === null) return horsBilan('a_confirmer');
  if (exces < manque - 1) return depart > 0 ? trop() : horsBilan('absente');
  // Retirée à l'euro : la somme prêt + caution au 1er janvier reste exactement la case 156 recopiée.
  return { dossier: avec(eur(cts(total) - cts(arrondi(manque))), eur(cts(depot) + cts(manque)), fin), etat: 'deduite', montant: manque, exces: eur(cts(exces) - cts(manque)), ambigu };
}

// ---------------------------------------------------------------- calcul principal

export function calculer(original) {
  const caution = separerCaution(original);
  const dossier = caution.dossier;   // prêt et caution séparés ; tout le reste est identique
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
    else { dim = arrondi(sum((i) => (sorti(i) ? i.valeur : 0))); aug = brutFin - brutDeb + dim; }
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
      if (dot < 0) { dot = 0; dimAmo = amoDeb - amoFin; }   // rien à amortir cette année : l'euro d'arrondi reste dans la sortie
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
  // Au centime : la case fait la somme exacte du journal et des variations, puis arrondit une seule fois (comme le FEC).
  const saisi = (x) => x !== null && x !== undefined && x !== '';
  const delta = (k) => eur((saisi(B1[k]) ? cts(B1[k]) : cts(B0[k])) - cts(B0[k]));
  // Le journal est tenu à l'encaissement (date de paiement). Le résultat retient les produits ACQUIS et les charges
  // ENGAGÉES de l'année (art. 38-2 bis du CGI ; BOI-BIC-AMT-20-40-10-20 § 50 : loyers courus, quelle que soit la date
  // de perception) : on ajoute donc la variation des loyers à recevoir et des loyers perçus d'avance, des factures
  // non payées et des charges payées d'avance.
  const varProduits = eur(cts(delta('clients')) - cts(delta('pca')));
  const varCharges = eur(cts(delta('fournisseurs')) - cts(delta('cca')));

  // --- compte de résultat (2033-B)
  const recettesExactes = eur(cts(somme((c) => c.ligne === 218)) + cts(varProduits)); // au centime, pour comparer aux seuils
  const p218 = arrondi(recettesExactes);
  const p230 = arrondi(somme((c) => c.ligne === 230));
  const p232 = p218 + p230;
  const c242 = arrondi(somme((c) => c.ligne === 242) + assurance + varCharges);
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
  const plaf_ch = arrondi(somme((c) => c.plafond39C) + assurance + varCharges) + c294 + alurUseLim;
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
  const crdReprise = avecPret && Number(bq) >= 0 && bq !== null && bq !== '' && bq !== undefined && Math.abs(Number(bq) - crdCalcule) <= 1 ? Number(bq) : crdCalcule < 0 && crdCalcule >= -1 ? 0 : crdCalcule;   // centimes d'un prêt soldé : jamais −1 €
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
  // Le tableau d'amortissement du comptable est arrondi bien par bien, la liasse au total : ils peuvent différer d'un euro ou
  // deux (au plus un demi-euro par bien, 3 € en tout). Cet écart d'arrondi est absorbé dans le capital ; au-delà, c'est une erreur.
  const nAnciens = immos.filter((i) => Number(i.cumulDebut) || i.statut === 'ancien').length;
  const tolBiens = Math.max(1, Math.min(3, Math.ceil(nAnciens / 2)));
  const ecartBiens = (a, b) => ({ ecart: a - b, ok: Math.abs(a - b) <= (nAnciens ? tolBiens : 0) });
  const repBrut = ecartBiens(brut_deb, ouvBrut), repAmort = ecartBiens(amo_deb, ouvAmort);
  const arrondi_biens = (repBrut.ok ? repBrut.ecart : 0) - (repAmort.ok ? repAmort.ecart : 0);
  const cap120 = ouvCap + arrondi_ouv + arrondi_biens - prelev;
  const cap142 = cap120 + r310;
  const passif = cap142 + emp_fin + dettes_fin;
  const actif = imm_net + circ_fin;
  const ecart = actif - passif;
  // Case 195 : seulement si le capital à rembourser l'an prochain est connu (sinon on ne devine pas : case laissée vide).
  const rembConnu = foyer.rembN1 !== null && foyer.rembN1 !== undefined && foyer.rembN1 !== '';
  const dette_lt = emp_fin > 0 && rembConnu ? Math.max(0, arrondi(crdReprise - Number(foyer.rembN1))) : (emp_fin > 0 ? null : 0);

  // --- suivis
  const alur_fin = alurRepris + alurCotis - alur_use;
  // Part de l'immeuble : la dotation de l'année à sa proportion de l'année ; les amortissements mis de côté à LEUR
  // proportion, suivie depuis l'origine (reprise.ardImm). Sinon, une fois les meubles amortis, tout irait à l'immeuble.
  const partImm = c254 === 0 ? 1 : poste.constructions.dot / c254;
  const origineConnue = saisi(R.ardImm) && Number(R.ardImm) >= 0 && Number(R.ardImm) <= ard + 1;
  const ardImm0 = origineConnue ? Math.min(ard, Number(R.ardImm)) : ard * partImm;
  const immUtilise = ard > 0 ? ard_use * ardImm0 / ard : 0;
  const ardImm_fin = Math.round((ardImm0 - immUtilise + r318 * partImm) * 100) / 100;
  const pv0 = Math.max(0, arrondi(R.pv));
  // Origine inconnue (liasse d'un autre logiciel) : jamais plus que ce qui a été amorti sur l'immeuble.
  const pv_fin = origineConnue || ard === 0 ? pv0 + arrondi(dot_ded * partImm + immUtilise)
    : Math.max(pv0, Math.min(pv0 + arrondi(dot_ded * partImm + immUtilise), poste.constructions.amoFin + poste.constructions.dimAmo));
  const pv_ex = pv_fin - pv0;
  // Un loyer de l'année encaissé l'année suivante (quittance « à recevoir ») compte aussi pour son mois.
  const moisQuitt = (dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === 'string' && q.mois.slice(0, 4) === String(dossier.annee)).map((q) => Number(q.mois.slice(5, 7)));
  // Mois concerné : le champ « mois » d'une ligne prime sur sa date ; un loyer de l'an dernier payé cette année
  // (décembre payé en janvier) ne couvre aucun mois de l'exercice.
  const moisConcerne = (l) => (typeof l.mois === 'string' ? (l.mois.slice(0, 4) === String(annee) ? Number(l.mois.slice(5, 7)) : null) : l.d.m);
  const moisLoyer = new Set([...lignes.filter((l) => l.dansExercice && l.categorie === 'loyers' && Number(l.montant) > 0).map(moisConcerne).filter((m) => m !== null), ...moisQuitt]).size;

  // Statut professionnel : BOI-BIC-CHAMP-40-10 § 170. Logement par logement, les recettes de l'année d'ACHAT sont ramenées à
  // 12 mois (× 365 / jours depuis l'achat). Un logement déjà possédé avant, même s'il n'était pas loué, n'est pas corrigé.
  const debut = lireDate(dossier.bien?.debutActivite);
  const moisActivite = debut && debut.a === annee ? exercice(dossier).mois : 12;
  const recettes12 = eur(cts(recettesExactes) + correctionsAchat(dossier, lignes, immos, varProduits).reduce((t, x) => t + cts(x), 0));
  const lmp = recettes12 > regles(annee).seuils.lmp && foyer.autresRevenus !== null && foyer.autresRevenus !== undefined && foyer.autresRevenus !== '' && recettes12 > Number(foyer.autresRevenus);

  const v = {
    recettes12, moisActivite, lmp, ardImm_fin,
    annee, poste, poste2033C: Object.fromEntries(Object.entries(poste).map(([k, x]) => [k, vue2033C(x)])), c2033, brut_deb, acq, brut_fin, dim, amo_deb, c254, amo_fin, dimAmo,
    p218, p230, p232, c242, c243, c244, c264, r270, c294, r310,
    plaf_ch, plaf, dot_ded, r318, r330, alur_use, avant_imp, ard_use, ard_fin, d350, rf, def_imp, def_fin, c330, c350,
    imm_net, emp_fin, remb, prelev, cap120, cap142, passif, actif, ecart, ecart_ouv, ouv_ok, arrondi_ouv, arrondi_biens, repBrut, repAmort, ouvCap, dette_lt,
    ouv, clo, circ_ouv, circ_fin, dettes_ouv, dettes_fin, defs, deficit_dispo: deficit,
    alur_fin, pv_ex, pv_fin, recettes: p218, recettesExactes, moisLoyer,
    caution: { etat: caution.etat, montant: caution.montant, exces: caution.exces, ambigu: !!caution.ambigu, compte: caution.compte ?? 0 }, emprunt_ouv: Number(R.emprunt) || 0,
    crd_reprise: crdReprise, capRemb, interets, assurance, crdCalcule, nouveauPret, emp_ouv, varProduits, varCharges, totCat: Object.fromEntries(CATEGORIES.map((c) => [c.id, totCat(c.id)])),
  };
  const RG = regles(annee);
  return { valeurs: v, immos, lignes, controles: controler(dossier, v, lignes, immos, RG), liasse: liasse(dossier, v, RG) };
}

// ---------------------------------------------------------------- contrôles

const fmt = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' €';

/** Le dossier a-t-il un emprunt : en cours au 1er janvier, débloqué dans l'année, ou des échéances saisies ? */
export function aUnEmprunt(d) {
  if (cautionSansPret(d)) return false;   // la case 156 ne contient que la caution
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
export function empruntFait(d, { strict = false } = {}) {
  if (!aUnEmprunt(d)) return d.emprunt.aucun === true || !!d.source?.annee;
  const plein = (x) => x !== null && x !== undefined && x !== '';
  const M = d.emprunt.mois, nouveau = Number(d.emprunt.nouveau) > 0;
  // Petite case 156 à côté d'un prêt obtenu cette année : la caution du locataire, pas un prêt qui aurait des échéances dès janvier.
  // strict : sans ces deux tolérances ; sert à dire « des mois sont vides » au lieu de l'ignorer.
  const enCours = Number(d.reprise.emprunt) > (nouveau && !strict ? plafondCaution(d) : 0);
  if (!enCours && !nouveau) return false;   // des échéances, mais aucun prêt déclaré
  const saisi = (m) => plein(m.capital) || (!enCours && (plein(m.interets) || plein(m.assurance)));
  const premier = M.findIndex(saisi);
  if (premier < 0) return !enCours && plein(d.emprunt.crdBanque);
  let dernier = 11;
  while (!saisi(M[dernier])) dernier--;
  const reste = (Number(d.reprise.emprunt) || 0) + (Number(d.emprunt.nouveau) || 0) - M.reduce((t, m) => t + (Number(m.capital) || 0), 0);
  const solde = Math.abs(reste) < 1 || (!strict && plein(d.emprunt.crdBanque) && Number(d.emprunt.crdBanque) === 0);   // la banque dit qu'il ne reste rien
  return M.slice(enCours ? 0 : premier, solde ? dernier + 1 : 12).every(saisi);
}

/** Pour chaque logement acheté dans l'année : ce qu'il faut ajouter à ses recettes pour les ramener à 12 mois. */
function correctionsAchat(dossier, lignes, immos, varProduits) {
  const an = dossier.annee, L = dossier.logements || [], seul = L.length < 2;
  return (seul ? [null] : L).map((l) => {
    const sien = (x) => seul || x.logement === l.id;
    const murs = immos.filter((x) => x.poste === 'constructions' && sien(x)), prix = murs.reduce((t, x) => t + (Number(x.valeur) || 0), 0);
    if (!murs.length || murs.some((x) => x.statut !== 'acquis' || x.dejaPossede)) return 0;   // travaux d'un logement ancien : pas un achat
    // Date d'achat : la première grosse ligne « achat amortissable » du journal, sinon la mise en service.
    const dates = [...murs.map((x) => lireDate(x.miseEnService)), ...lignes.filter((x) => x.dansExercice && x.categorie === 'achat_amortissable' && sien(x) && Number(x.montant) >= prix / 2).map((x) => x.d)];
    const d = dates.sort((a, b) => cle(a) - cle(b))[0];
    const jours = Math.min(365, Math.round((Date.UTC(an, 11, 31) - Date.UTC(d.a, d.m - 1, d.j)) / 86400000) + 1);
    const recettes = lignes.filter((x) => x.dansExercice && x.montantLisible && CAT[x.categorie]?.ligne === 218 && sien(x)).reduce((t, x) => t + cts(x.montant), 0) + (seul ? cts(varProduits) : 0);
    return eur(Math.round(recettes * 365 / jours) - recettes);
  });
}

/** Logements (ou l'ensemble) dont un mois n'a pas de loyer, depuis le début de la location ou l'achat de l'année. */
function moisSansLoyer(dossier, v, lignes, immos) {
  const an = v.annee, da = lireDate(dossier.bien?.debutActivite), depart = da && da.a === an ? da.m : 1, L = dossier.logements || [];
  if (L.length < 2) { const total = 13 - depart; return v.moisLoyer < total ? [`${v.moisLoyer} mois sur ${total} ont un loyer${depart > 1 ? ' depuis le début de la location' : ''}`] : []; }
  const out = [];
  for (const [i, l] of L.entries()) {
    const dates = immos.filter((x) => x.logement === l.id && x.poste === 'constructions').map((x) => lireDate(x.miseEnService)).filter(Boolean);
    const achat = dates.length && dates.every((x) => x.a === an) ? Math.min(...dates.map((x) => x.m)) : 1;
    const total = 13 - Math.max(depart, achat);
    const n = new Set(lignes.filter((x) => x.dansExercice && x.categorie === 'loyers' && x.logement === l.id && Number(x.montant) > 0)
      .map((x) => (typeof x.mois === 'string' ? (x.mois.slice(0, 4) === String(an) ? Number(x.mois.slice(5, 7)) : null) : x.d.m)).filter((m) => m !== null)).size;
    if (n < total) out.push(`« ${l.adresse || `logement ${i + 1}`} » : ${n} mois sur ${total} ont un loyer`);
  }
  return out;
}

function controler(dossier, v, lignes, immos, RG) {
  const out = [];
  // aller (facultatif) : l'étape (ou l'écran : 'reglages', 'recurrences') où se corrige le point, si ce n'est pas celle où il est classé.
  const add = (niveau, etape, titre, detail, aller) => out.push({ niveau, etape, titre, detail, ...(aller ? { aller } : {}) });
  const S = RG.seuils, ST = RG.seuilsTexte, A = RG.cases['2033-A'];
  const vide = (x) => x === null || x === undefined || x === '';
  // Année sans table de règles (js/millesimes) : les règles de la dernière année connue sont appliquées, à vérifier.
  if (RG.approximatif) add('verifier', 6, "Règles fiscales de l'année", `Règles de ${RG.millesime} utilisées pour ${Number.isInteger(RG.anneeDemandee) ? RG.anneeDemandee : 'cette année'} : à vérifier. Les formulaires et les seuils de cette année ne sont pas encore intégrés à l'appli : contrôlez chaque case avec les formulaires officiels de l'année (ou mettez l'appli à jour) avant de déclarer.`);
  // Lignes marquées « À revoir plus tard » (étape 5 ou relevé) : un rappel, pas un blocage.
  const aRevoir = (dossier.journal || []).filter((l) => l.aRevoir === true).length;
  if (aRevoir) add('verifier', 5, 'Lignes à revoir', `${aRevoir} ligne${aRevoir > 1 ? 's sont marquées' : ' est marquée'} « À revoir plus tard » dans vos recettes et dépenses. Revenez-y, puis décochez la case.`);
  // Pense-bête : un rappel des points pas encore cochés, pas un blocage.
  const pb = (dossier.penseBete || []).filter((x) => !x.fait && x.texte);
  if (pb.length) add('verifier', 6, 'Pense-bête', `${pb.length} point${pb.length > 1 ? 's' : ''} de votre pense-bête ${pb.length > 1 ? 'ne sont pas cochés' : 'n\'est pas coché'} : ${pb.slice(0, 3).map((x) => `« ${x.texte} »`).join(', ')}${pb.length > 3 ? '…' : ''}. Vérifiez-les dans Ma boîte à outils, Pense-bête.`, 'pense-bete');
  const F = dossier.foyer;
  const avecMontant = lignes.filter((l) => l.montant !== '' && l.montant !== null && l.montant !== undefined);

  // Statut LMNP / LMP (art. 155 IV du CGI)
  const autres = F.autresRevenus;
  // Comparé au centime : 23 000,49 € dépasse le seuil, même si la liasse écrit 23 000.
  const rec = v.recettes12, partiel = rec > v.recettesExactes;
  const recTxt = partiel ? `${fmt(v.recettes)}, soit ${fmt(rec)} une fois ramenées à 12 mois (la règle pour un logement acheté dans l'année)`
    : rec > S.lmp && v.recettes <= S.lmp ? `${rec.toFixed(2).replace('.', ',')} €` : fmt(v.recettes);
  if (rec > S.lmp && autres !== null && rec > autres) {
    add('alerte', 6, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp} et des autres revenus d'activité du foyer. Le statut LMP change les cotisations sociales et le régime des plus-values : faites-vous accompagner avant de déclarer.`);
  } else if (rec > S.lmp && autres === null) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp}. Indiquez les autres revenus d'activité du foyer pour savoir si vous restez LMNP.`);
  } else if (rec > S.lmp) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${recTxt} : au-dessus de ${ST.lmp}, mais pas des autres revenus d'activité du foyer (${fmt(Number(autres))}). Vous restez LMNP. Vérifiez ce montant : s'il baisse, vous pouvez passer loueur professionnel.`);
  } else if (rec > S.alerte) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${recTxt} : proches du seuil de ${ST.lmp}.`);
  } else add('ok', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : LMNP.`);
  // Location de courte durée (moins de 30 jours) au-delà de 23 000 € : affiliation à la sécurité sociale des
  // indépendants (CSS art. L.611-1 6°) ; lignes dédiées du 2031 bis et de la 2042-C-PRO, non gérées par l'appli.
  if (v.recettesExactes > S.reelNormal) add('alerte', 6, 'Régime réel normal', `Recettes de ${fmt(v.recettes)} : au-delà de ${ST.reelNormal}, vous pouvez relever du régime réel normal, avec d'autres formulaires (2050 et suivants). L'appli ne gère pas ce cas : faites-vous accompagner.`);
  else if (v.p232 > S.tableau2033E) add('alerte', 6, 'Tableau 2033-E', `Chiffre d'affaires de ${fmt(v.p232)} : au-delà de ${ST.tableau2033E}, le tableau 2033-E (valeur ajoutée) est à remplir. L'appli ne le calcule pas encore : faites-vous accompagner.`);
  const cd = dossier.bien?.courteDuree;
  const recCD = v.recettesExactes;   // seuil social : sans correction sur 12 mois
  if (cd === 'oui' && recCD > S.cotisations) add('alerte', 1, 'Location de courte durée', `Recettes de ${fmt(v.recettes)} en courte durée : au-delà de ${ST.cotisations}, vous relevez des cotisations sociales des indépendants et de lignes spéciales de la déclaration. L'appli ne gère pas encore ce cas : faites-vous accompagner.`);
  else if (cd !== 'oui' && cd !== 'non' && recCD > S.cotisations) add('alerte', 1, 'Type de location', `Recettes de ${fmt(v.recettes)} : indiquez à l'étape 1 si vous louez à la nuitée ou à la semaine. Au-delà de ${ST.cotisations} en courte durée, la déclaration change.`);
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
  const negatifs = lignes.filter((l) => Number(l.montant) < 0 && l.categorie !== 'depot_garantie').length;   // un dépôt rendu est normalement négatif
  add(negatifs ? 'verifier' : 'ok', 5, 'Montants négatifs', negatifs ? `${negatifs} montant${negatifs > 1 ? 's' : ''} en négatif. C'est normal seulement pour un remboursement reçu ou un trop-perçu de charges rendu au locataire.` : 'Aucun.');
  const sansJustif = n(pieceManquante);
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
  if (doublons.length) add('verifier', 5, 'Deux loyers le même mois', `Mois concernés : ${[...new Set(doublons)].sort((a, b) => a - b).map((m) => ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][m - 1]).join(', ')}. Normal pour une colocation, un loyer payé d'avance (à noter à l'étape 2, « Loyers perçus d'avance » au 31 décembre), une régularisation ou un rattrapage ; sinon, supprimez le doublon.`);
  // Ces catégories ne peuvent pas avoir un total négatif (réintégration ou fonds ALUR négatifs fausseraient la liasse).
  for (const id of ['loyers', 'alur', 'alur_utilise', 'non_deductible', 'achat_amortissable']) {
    const t = Number(v.totCat?.[id]) || 0;
    if (t < 0) add('alerte', 5, 'Total négatif', `« ${CATEGORIES.find((c) => c.id === id)?.label || id} » : total de ${fmt(t)} sur l'année. Un total négatif fausserait la liasse : corrigez les lignes de cette catégorie (un avoir se saisit dans la catégorie de la dépense qu'il rembourse).`);
  }
  // Loyers à recevoir : quittances de l'année payées l'année suivante, et créance d'ouverture.
  const aRecevoir = arrondi((dossier.quittances || []).filter((q) => q.aRecevoir > 0 && typeof q.mois === 'string' && q.mois.slice(0, 4) === String(dossier.annee)).reduce((t, q) => t + Number(q.aRecevoir), 0));
  const cloClientsSaisi = !(dossier.cloture?.clients === null || dossier.cloture?.clients === undefined || dossier.cloture?.clients === '');
  if (aRecevoir > 0 && v.clo.clients < aRecevoir) add('verifier', 2, 'Loyers à recevoir', `Des loyers de ${dossier.annee} ont été payés l'année suivante (${fmt(aRecevoir)}). Ils comptent pour ${dossier.annee} : ajoutez-les à l'étape 2, dans « Loyers à recevoir » au 31 décembre (case ${A.actif.clients[0]}), où il y a ${fmt(v.clo.clients)} pour l'instant.`);
  if (v.ouv.clients > 0 && !cloClientsSaisi) add('verifier', 2, 'Loyers à recevoir du 1er janvier', `Au 1er janvier, ${fmt(v.ouv.clients)} de loyers restaient à recevoir. S'ils ont été encaissés pendant l'année, indiquez à l'étape 2 le montant à recevoir au 31 décembre (0 s'il ne reste rien) : sinon ils seraient comptés deux fois.`);
  // Dépense saisie deux fois : même date, même catégorie, même montant, même libellé.
  const vues = new Map();
  for (const l of lignes) if (l.dansExercice && CAT[l.categorie]?.type === 'charge' && Number(l.montant) > 0) { const k = [l.date, l.categorie, Number(l.montant), String(l.libelle || '').trim().toLowerCase(), l.logement || ''].join('|'); vues.set(k, (vues.get(k) || 0) + 1); }
  const doubles = [...vues.entries()].filter(([, n]) => n > 1).map(([k]) => k.split('|'));
  if (doubles.length) add('verifier', 5, 'Dépense en double ?', `${doubles.slice(0, 3).map(([date, , m, lib]) => `« ${lib || 'sans libellé'} » du ${date.split('-').reverse().join('/')} (${fmt(Number(m))})`).join(' ; ')} : saisie deux fois à l'identique. Supprimez la ligne en trop, sauf si vous avez bien payé deux fois.`);
  const loyers = moisSansLoyer(dossier, v, lignes, immos);
  add(loyers.length ? 'verifier' : 'ok', 5, 'Loyers des 12 mois', loyers.length ? `${loyers.join(' ; ')}. C'est normal si le logement était vide les autres mois.` : v.moisActivite < 12 ? 'Chaque mois depuis le début de la location a un loyer.' : 'Les 12 mois ont un loyer.');
  add(dossier.saisieFinie === true ? 'ok' : 'verifier', 5, 'Saisie de l\'année', dossier.saisieFinie === true ? 'Vous avez indiqué avoir tout saisi.' : "Quand tous les loyers et toutes les dépenses de l'année sont notés, confirmez-le en bas de l'étape 5.");
  add(v.totCat.taxe_fonciere ? 'ok' : 'verifier', 5, 'Taxe foncière', v.totCat.taxe_fonciere ? `Saisie : ${fmt(v.totCat.taxe_fonciere)}.` : "Pas encore saisie. L'avis arrive en septembre dans l'espace particulier.");
  add(v.c243 ? 'ok' : 'verifier', 5, 'CFE', v.c243 ? `Saisie : ${fmt(v.c243)}.` : "Pas encore saisie. L'avis est dans l'espace professionnel en novembre (exonération possible la première année).");
  const seuil = S.immo;
  const gros = lignes.filter((l) => l.dansExercice && l.categorie === 'petit_equipement' && Number(l.montant) > seuil).length;
  add(gros ? 'verifier' : 'ok', 5, `Petit équipement de plus de ${ST.immo}`, gros ? `${pl(gros, 'ligne', 'lignes')} : un objet de plus de ${ST.immo} s'amortit. Normal si la ligne regroupe plusieurs petits achats.` : 'Rien à signaler.');

  // Biens déjà possédés et mis en location cette année : ils entrent au bilan, sans achat au journal.
  const apports = arrondi(immos.filter((i) => i.statut === 'acquis' && i.dejaPossede).reduce((t, i) => t + (Number(i.valeur) || 0), 0));
  const jImmo = arrondi(v.totCat.achat_amortissable), achats = v.acq - apports;
  // Chaque bien est porté à l'euro sur la liasse : jusqu'à 0,50 € d'écart par bien acheté dans l'année.
  const nAcquis = immos.filter((i) => i.statut === 'acquis').length;
  const tolerance = Math.max(1, Math.ceil(nAcquis / 2));
  // Classé là où il manque quelque chose : bien ajouté mais achat pas encore noté (étape 5), ou achat noté sans son bien (étape 3).
  const ecartImmo = Math.abs(jImmo - achats) > tolerance, manqueAuJournal = ecartImmo && achats > jImmo;
  add(ecartImmo ? 'alerte' : 'ok', manqueAuJournal ? 5 : 3, 'Achats amortissables reportés', `Journal : ${fmt(jImmo)} · biens acquis dans l'année : ${fmt(achats)}${apports ? ` (plus ${fmt(apports)} déjà à vous avant)` : ''}. ${ecartImmo || jImmo === achats ? 'Les deux doivent être égaux.' : "Égaux, à l'arrondi près."}${!ecartImmo ? '' : manqueAuJournal ? (jImmo > 0 ? " Complétez les achats notés à l'étape 5 (« Gros achat »), ou" : " Notez l'achat à l'étape 5 (« Gros achat »), ou") + " corrigez la valeur ou la date du bien à l'étape 3. Si le bien était déjà à vous, cochez « Déjà à vous avant » à l'étape 3." : " Ajoutez le bien s'il manque à l'étape 3, ou corrigez le montant qui est faux."}`);
  const immoKO = immos.filter((i) => i.problemes.length);
  const commence = lignes.length > 0;   // la suite est commencée : ce qui manque avant devient une alerte
  if (!immos.length) add(commence ? 'alerte' : 'verifier', 3, 'Biens amortis', "Aucun bien n'est saisi : le logement et les meubles ne sont pas amortis, et vous paieriez trop d'impôt. Ajoutez-les à l'étape 3.");
  else add(immoKO.length ? 'alerte' : 'ok', 3, 'Biens amortis', immoKO.length ? `${pl(immoKO.length, 'bien', 'biens')} à corriger : ${immoKO.slice(0, 5).map((i) => `${i.designation || 'sans nom'} (${i.problemes[0]})`).join(' ; ')}.` : 'Tous les biens sont complets.');
  // Oublis fréquents : seulement des meubles, ou un logement saisi au prix total, terrain compris.
  if (immos.length && !immos.some((i) => i.poste === 'constructions')) add('verifier', 3, 'Logement absent des biens', "Vos biens ne comptent aucune construction : le logement n'est pas amorti. Normal seulement si vous n'en êtes pas propriétaire (sous-location).");
  else if (immos.length && !immos.some((i) => i.poste === 'terrains')) add('verifier', 3, 'Part du terrain', "Aucun terrain parmi vos biens. Le terrain ne s'amortit pas, même pour un appartement : retirez sa part du prix du logement et ajoutez-la comme bien « Terrain ».");
  else {
    // Plusieurs logements : le terrain du premier ne doit pas cacher l'oubli du deuxième.
    const L = dossier.logements || [];
    if (L.length > 1) for (const [i, l] of L.entries()) {
      const nom = l.adresse || `logement ${i + 1}`, siens = immos.filter((x) => x.logement === l.id);
      const loue = lignes.some((x) => x.dansExercice && x.categorie === 'loyers' && x.logement === l.id);
      if (loue && !siens.some((x) => x.poste === 'constructions')) add('verifier', 3, 'Logement absent des biens', `« ${nom} » a des loyers, mais aucune construction : il n'est pas amorti. Normal seulement si vous n'en êtes pas propriétaire (sous-location).`);
      else if (siens.some((x) => x.poste === 'constructions') && !siens.some((x) => x.poste === 'terrains')) add('verifier', 3, 'Part du terrain', `« ${nom} » n'a pas de bien « Terrain ». Le terrain ne s'amortit pas : retirez sa part du prix du logement.`);
    }
    const T = immos.filter((x) => x.poste === 'terrains').reduce((t, x) => t + (Number(x.valeur) || 0), 0), K = immos.filter((x) => x.poste === 'constructions').reduce((t, x) => t + (Number(x.valeur) || 0), 0);
    if (immos.length && T > 0 && K > 0 && T < 0.05 * (T + K)) add('verifier', 3, 'Part du terrain', `Le terrain représente ${(100 * T / (T + K)).toFixed(1).replace('.', ',')} % du prix : c'est très peu (souvent 10 à 20 %). L'amortissement du logement serait trop élevé.`);
  }
  const longues = immos.filter((i) => (i.poste === 'constructions' && i.duree > 100) || (i.poste === 'autres' && i.duree > 20));
  if (longues.length) add('verifier', 3, 'Durée très longue', `${longues.slice(0, 3).map((i) => `« ${i.designation || 'sans nom'} » : ${i.duree} ans`).join(' ; ')}. Vérifiez la durée : souvent 5 à 10 ans pour un meuble, 20 à 80 ans pour un logement.`);
  const cumuls = dossier.reprise.premierReel === true ? [] : immos.filter((i) => { const t = i.statut === 'ancien' ? cumulTheorique(i, v.annee, dossier.bien?.debutActivite) : 0, f = Number(i.cumulDebut) || 0; return t > 0 && f > 0 && Math.abs(f - t) > Math.max(50, t * 0.1); });
  if (cumuls.length) add('verifier', 3, "Cumul d'amortissement inhabituel", `${cumuls.slice(0, 3).map((i) => `« ${i.designation || 'sans nom'} » : ${fmt(Number(i.cumulDebut))} au lieu d'environ ${fmt(cumulTheorique(i, v.annee, dossier.bien?.debutActivite))}`).join(' ; ')}, d'après sa date et sa durée. Vérifiez la date, la durée et le cumul dans la liasse de l'an dernier.`);
  const courtes = immos.filter((i) => i.poste === 'constructions' && i.duree > 0 && i.duree < 10);
  if (courtes.length) add('verifier', 3, "Durée d'un logement", `${courtes.slice(0, 3).map((i) => `« ${i.designation || 'sans nom'} » : ${i.duree} ans`).join(' ; ')}. C'est très court pour un logement (souvent 20 à 50 ans selon la partie) : l'amortissement serait trop élevé.`);
  controlerPlafond2027(dossier, immos, add);
  const B = dossier.bien || {};
  const da = lireDate(B.debutActivite);
  if (B.debutActivite && (!da || da.a > v.annee)) add('alerte', 1, "Début d'activité", "Date de début d'activité illisible ou postérieure à l'année du dossier.");
  // On n'amortit qu'à partir de la mise en location.
  const avant = da ? immos.filter((i) => { const x = lireDate(i.miseEnService); return x && i.poste !== 'terrains' && cle(x) < cle(da); }) : [];
  if (avant.length) add(da.a === v.annee ? 'alerte' : 'verifier', 3, 'Amortissement avant la location', `La location commence le ${B.debutActivite.split('-').reverse().join('/')} (étape 1), mais ${avant.slice(0, 3).map((i) => `« ${i.designation || 'sans nom'} »`).join(', ')} ${avant.length > 1 ? 'sont amortis' : 'est amorti'} depuis une date antérieure. Un bien s'amortit à partir de sa mise en location.${da.a === v.annee ? ` Mettez cette date comme date de mise en service, et cochez « Déjà à vous avant » si vous l'avez acheté avant ${v.annee}.` : ' Vérifiez les deux dates.'}`);

  const nEch = dossier.emprunt.mois.filter((m) => m.capital !== null && m.capital !== '').length;
  const aEmprunt = (Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0 || v.capRemb !== 0;
  // Assurance du prêt : dans le tableau de la banque (étape 4), ou payée à part (étape 5), jamais aux deux endroits.
  const assPart = v.totCat.assurance_pret, ou = dossier.emprunt.ouAssurance;
  if (assPart && v.assurance) { if (ou !== 'deux') add(ou === 'part' || ou === 'non' ? 'alerte' : 'verifier', 4, 'Assurance du prêt comptée deux fois ?', `${fmt(v.assurance)} dans le tableau de l'étape 4 et ${fmt(assPart)} dans les dépenses de l'étape 5. C'est la même assurance ? Videz l'une des deux. Ce sont deux assurances ? Répondez « Les deux » à l'étape 4.`); }
  else if (ou === 'part' && v.assurance) add('verifier', 4, 'Assurance du prêt', `Vous avez répondu qu'elle est payée à part, mais le tableau de l'étape 4 contient ${fmt(v.assurance)}, déjà comptés. Videz cette colonne et ajoutez l'assurance à l'étape 5, ou répondez « Dans le tableau de ma banque ».`);
  else if (aEmprunt && (ou === 'part' || ou === 'deux')) add(assPart ? 'ok' : 'verifier', 5, 'Assurance du prêt', assPart ? `Payée à part : ${fmt(assPart)}.` : "Vous avez répondu qu'elle est payée à part (étape 4), mais elle n'est pas encore dans vos dépenses : ajoutez-la à l'étape 5, catégorie « Assurance du prêt, payée à part ».");
  else if (aEmprunt && ou !== 'non' && !v.assurance && !assPart) add('verifier', 4, 'Assurance du prêt', "Aucune assurance n'est notée. Presque tous les prêts en ont une, et elle se déduit. Répondez à l'étape 4 : « Où est l'assurance de votre prêt ? ».");
  const sansDepart = aEmprunt && !((Number(dossier.reprise.emprunt) || 0) > 0 || v.nouveauPret > 0);
  if (sansDepart) add('alerte', 4, 'Emprunt sans capital de départ', `Des remboursements de capital (${fmt(v.capRemb)}) sont saisis, mais ni capital restant dû au 1er janvier (étape 2) ni emprunt débloqué cette année : indiquez-les, sinon l'emprunt devient négatif au bilan.`,
    vide(dossier.emprunt.mois[0].capital) ? 4 : 2);   // rien en janvier : prêt sans doute obtenu dans l'année (étape 4)
  else if (!aEmprunt && (v.interets || v.assurance)) add('verifier', 4, 'Intérêts sans emprunt déclaré', `Des intérêts ou une assurance (${fmt(v.interets + v.assurance)}) sont déduits, mais aucun prêt n'est déclaré : indiquez le capital restant dû au 1er janvier (étape 2) ou l'emprunt débloqué cette année (étape 4), sinon la dette manque au bilan.`);
  else if (v.caution.etat === 'sans_pret') add('verifier', 4, 'Prêt', `Vous avez répondu : pas de prêt. Les ${fmt(v.caution.montant)} de la case ${A.passif.emprunts} de l'an dernier sont donc comptés comme la caution de votre locataire. Si c'est autre chose, relisez votre liasse.`);
  else if (!aEmprunt && !dossier.source?.annee) add(dossier.emprunt.aucun === true ? 'ok' : 'verifier', 4, 'Prêt', dossier.emprunt.aucun === true ? 'Vous avez répondu : pas de prêt.' : "Avez-vous un prêt pour ce logement ? Répondez à l'étape 4 : les intérêts et l'assurance se déduisent, et la dette doit figurer au bilan.");
  else if (aEmprunt) {
    const complet = empruntFait(dossier);   // un prêt soldé en août ou débloqué en mars n'a pas 12 échéances
    if (complet && !empruntFait(dossier, { strict: true })) add('verifier', 4, 'Échéances de l\'emprunt', `${nEch} mois sur 12 renseignés. Votre prêt s'est terminé, ou a commencé, en cours d'année ? C'est bon. Sinon, des échéances manquent : ajoutez-les.`);
    else add(complet ? 'ok' : 'verifier', 4, 'Échéances de l\'emprunt', complet ? 'Toutes les échéances sont renseignées.' : `${nEch} mois sur 12 renseignés.`);
    if (Number(F.rembN1) > v.crd_reprise + 1) add('alerte', 4, "Capital à rembourser l'an prochain", `${fmt(Number(F.rembN1))} à rembourser l'an prochain, plus que le capital restant dû au 31 décembre (${fmt(v.crd_reprise)}). Corrigez l'un des deux.`);
    const b = dossier.emprunt.crdBanque;
    if (v.crdCalcule < -1) add('alerte', 4, 'Capital restant dû', 'Le capital remboursé dépasse le capital dû au 1er janvier.');
    else if (b === null || b === '') add('verifier', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)}. Saisissez le montant de la banque au 31/12 pour le contrôler.`);
    else if (v.caution.exces > 1 && v.caution.exces <= plafondCaution(dossier) && v.caution.etat !== 'manuelle') add('verifier', 4, 'Capital restant dû', v.caution.etat === 'deduite'
      ? `La caution rendue (${fmt(v.caution.montant)}) est retirée de la case ${A.passif.emprunts}, mais il reste ${fmt(v.caution.exces)} de plus que chez votre banque. Une autre caution encore chez vous ? Rien à faire. Une partie gardée pour des réparations ? Notez à l'étape 5 la caution entière comme rendue, puis le montant gardé en « Autre recette ».`
      : `Votre liasse de l'an dernier indique ${fmt(v.caution.exces)} de plus que votre banque. C'est souvent la caution de votre locataire, comptée dans la case ${A.passif.emprunts} : dans ce cas, vous n'avez rien à faire. Sinon, relisez la case ${A.passif.emprunts} (étape 2) et vérifiez qu'il ne manque aucune échéance.`);
    else add(Math.abs(v.crdCalcule - Number(b)) > 1 ? 'alerte' : 'ok', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)} · banque : ${fmt(Number(b))}.`);
  }

  const R = dossier.reprise;
  if (R.premierReel) add('ok', 2, 'Premier exercice au réel', `Ouverture calculée depuis vos biens et votre emprunt : capital d'ouverture ${fmt(v.ouvCap)}.`);
  else {
    // Liasse recopiée mais total différent : c'est le plus souvent un bien (ou son cumul) qui manque à l'étape 3.
    const ou = Number(R.brut) > 0 ? 3 : 2;
    const conseil = (egal) => (egal ? '' : " Vérifiez vos biens à l'étape 3, puis le chiffre recopié à l'étape 2.");
    const arr = (x) => (x.ok && x.ecart ? ` Écart de ${fmt(Math.abs(x.ecart))}, dû aux arrondis : l'appli l'absorbe, vous n'avez rien à corriger.` : '');
    add(v.repBrut.ok ? 'ok' : 'alerte', ou, 'Reprise : valeur des biens', `Biens anciens : ${fmt(v.brut_deb)} · liasse précédente : ${fmt(Number(R.brut) || 0)}.${arr(v.repBrut)}${conseil(v.repBrut.ok)}`);
    add(v.repAmort.ok ? 'ok' : 'alerte', ou, 'Reprise : amortissements cumulés', `Biens : ${fmt(v.amo_deb)} · liasse précédente : ${fmt(Number(R.amort) || 0)}.${arr(v.repAmort)}${conseil(v.repAmort.ok)}`);
    if (!(Number(R.brut) > 0) && !dossier.source?.annee) add(commence ? 'alerte' : 'verifier', 2, "Liasse de l'an dernier", R.premierReel === false
      ? "Vous avez répondu que vous aviez une liasse au réel l'an dernier, mais la valeur des biens (case 028) n'est pas recopiée."
      : "Aviez-vous une liasse au régime réel l'an dernier ? Répondez en haut de l'étape 2 : le bilan de départ en dépend.");
  }
  if (v.ecart_ouv !== 0 && v.ouv_ok) add('verifier', 2, "Reprise : écart d'arrondi de la liasse précédente", `Écart de ${fmt(v.ecart_ouv)} entre l'actif et le passif de la liasse précédente, dû à ses arrondis à l'euro : il est absorbé dans le capital (case ${A.passif.capital}). Vérifiez seulement que vous avez bien recopié chaque case.`);
  else add(v.ouv_ok ? 'ok' : 'alerte', 2, "Reprise : bilan d'ouverture équilibré", `Écart : ${fmt(v.ecart_ouv)} (actif ${R.premierReel ? 'au 1er janvier' : 'de la liasse précédente'} − passif). Un compte bancaire ou une dette de la liasse précédente se saisit à l'étape 2, « Autres postes du bilan ».`);
  for (const [k, quoi, effet] of [
    ['fournisseurs', 'de factures restaient à payer', 'la dépense serait comptée deux fois'],
    ['pca', "de loyers étaient perçus d'avance", 'ces loyers ne seraient jamais comptés'],
    ['cca', "de charges étaient payées d'avance", 'cette dépense ne serait jamais comptée'],
  ]) {
    const x = dossier.cloture?.[k];
    if (v.ouv[k] > 0 && vide(x)) add('verifier', 2, `${POSTES_BILAN.find((p) => p.cle === k).label} au 1er janvier`, `Au 1er janvier, ${fmt(v.ouv[k])} ${quoi}. Indiquez à l'étape 2 ce qu'il en reste au 31 décembre (0 s'il ne reste rien) : sinon ${effet}.`);
  }
  if (R.premierReel && (Number(R.ard) > 0 || nettoyerDeficits(R.deficits, v.annee).length)) add('verifier', 2, 'Reports de la période avant le réel', "C'est votre première année au réel : le micro-BIC ne laisse ni déficit ni amortissement à reporter. Videz ces cases, sauf si vous étiez déjà passé au réel auparavant.");
  if (v.dette_lt === null) add('verifier', 4, "Capital à rembourser l'an prochain", `Non renseigné : la case ${A.passif.dettesPlusUnAn} du bilan (dettes à plus d'un an) reste à compléter. Le chiffre est dans le tableau d'amortissement de la banque.`);
  add(v.ecart === 0 ? 'ok' : 'alerte', 6, 'Bilan de clôture équilibré', `Actif ${fmt(v.actif)} · passif ${fmt(v.passif)}.`);
  // Le bilan tombe juste par construction (les prélèvements sont le solde) : ce qui se contrôle, ce sont les soldes saisis.
  if (vide(dossier.cloture?.dispo) && (v.ouv.dispo !== 0 || v.p232 > 0)) add(v.ouv.dispo !== 0 ? 'alerte' : 'verifier', 6, 'Banque au 31 décembre', 'Indiquez le solde du compte bancaire de la location au 31 décembre (étape 2, « Autres postes du bilan »). Sans ce solde, le bilan reprend celui du 1er janvier et les prélèvements sont faux. Si vous n\'avez pas de compte dédié, saisissez 0.', 2);
  const neg = POSTES_BILAN.filter((p) => v.clo[p.cle] < 0 || v.ouv[p.cle] < 0);
  if (neg.length) add('alerte', 6, 'Montant négatif au bilan', `${neg.map((p) => p.label).join(', ')} : un montant du bilan ne peut pas être négatif. Un compte bancaire à découvert est une dette envers la banque : l'appli ne gère pas encore ce cas, faites-vous accompagner (ou indiquez 0 si le découvert était passager).`);
  // Sans compte dédié, compléter le prêt ou l'achat de sa poche est la règle : rien à vérifier.
  const poche = -v.prelev - apports;   // hors biens déjà possédés, apportés sans argent
  if (v.prelev < 0) add(poche > 0 && (v.clo.dispo > 0 || v.ouv.dispo > 0) ? 'verifier' : 'ok', 6, 'Apport de l\'exploitant', poche > 0
    ? `Les loyers n'ont pas couvert toutes les dépenses${achats > 0 ? ', les achats' : ''} et le prêt : vous avez complété de votre poche, pour ${fmt(poche)}. Si ce n'est pas le cas, vérifiez le solde bancaire et les autres postes au 31 décembre.`
    : `Des biens qui étaient à vous entrent dans la location, pour ${fmt(apports)} : c'est un apport.`);
  else if (v.prelev > v.p232 + Math.max(0, -v.remb)) add('verifier', 6, 'Prélèvements de l\'exploitant', `Prélèvements de ${fmt(v.prelev)}, plus que les loyers de l'année : vérifiez le solde bancaire et les autres postes au 31 décembre.`);
  // Caution du locataire : la case 156 suit le journal toute seule ; on dit toujours ce qui a été fait.
  const K = v.caution, c156 = `case ${A.passif.emprunts}`;
  if (K.ambigu) add('verifier', 5, 'Caution reçue puis rendue', `Vous avez noté une caution reçue, puis une caution rendue la même année. L'appli suppose que c'est la même. Celle qui a été rendue était au locataire d'avant ? Donnez à son départ une date plus ancienne que l'arrivée du nouveau : la ${c156} se corrigera.`);
  if (K.etat === 'recue') add('ok', 5, 'Caution du locataire', `Caution reçue : ${fmt(K.montant)}, ajoutés à la ${c156} du bilan.`);
  else if (K.etat === 'trop_rendue') add('verifier', 5, 'Caution du locataire', `Caution rendue : ${fmt(K.montant)}, mais le bilan n'en comptait que ${fmt(K.compte)} : seuls ces ${fmt(K.compte)} sont retirés. Vérifiez le montant rendu.`);
  else if (K.etat === 'rendue') add((dossier.logements || []).length > 1 ? 'verifier' : 'ok', 5, 'Caution du locataire', `Caution rendue : ${fmt(K.montant)}, retirés du bilan.${(dossier.logements || []).length > 1 ? ' Vous avez plusieurs logements : vérifiez que c\'est bien la caution de ce locataire qui y était comptée.' : ''}`);
  else if (K.etat === 'deduite') add((dossier.logements || []).length > 1 ? 'verifier' : 'ok', 5, 'Caution du locataire', `Caution rendue : ${fmt(K.montant)}, retirés de la ${c156}, où votre liasse de l'an dernier les comptait.${(dossier.logements || []).length > 1 ? ' Vous avez plusieurs logements : vérifiez que c\'est bien la caution de ce locataire qui y était comptée.' : ''}`);
  else if (K.etat === 'absente') add(K.exces > 1 ? 'verifier' : 'ok', 5, 'Caution du locataire', K.exces > 1
    ? `Caution rendue : ${fmt(K.montant)}, mais votre liasse de l'an dernier ne compte que ${fmt(K.exces)} de plus que votre banque. Rien n'est retiré de la ${c156} : vérifiez le montant rendu et le tableau de la banque.`
    : `Caution rendue : ${fmt(K.montant)}. Votre liasse de l'an dernier ne la comptait pas dans la ${c156} : rien à retirer.`);
  else if (K.etat === 'a_confirmer' && pretADemander(dossier)) add('alerte', 4, 'Caution ou prêt', `Caution rendue : ${fmt(K.montant)}. La ${c156} de l'an dernier est-elle un prêt, ou la caution de votre locataire ? Répondez à « Avez-vous un prêt pour ce logement ? » (étape 4).`);
  else if (K.etat === 'a_confirmer') add('alerte', 4, 'Caution rendue', `Caution rendue : ${fmt(K.montant)}. Pour savoir si votre liasse de l'an dernier la comptait dans la ${c156}, il faut les 12 mois du prêt et le capital restant dû au 31 décembre selon la banque (étape 4).`);
  else if (K.etat === 'manuelle' && (K.exces > 1 || cautionSansPret(dossier))) add('alerte', 2, 'Caution au 31 décembre', `La caution au 31 décembre (${fmt(v.clo.depot)}) a été tapée à la main à l'étape 2, alors que la ${c156} de l'an dernier la contient déjà${K.exces > 1 ? ` (${fmt(K.exces)} de plus que votre banque)` : ''} : elle serait comptée deux fois, ou pas retirée. Videz cette case : l'appli la calcule toute seule.`);
  else if (K.etat === 'manuelle' && K.exces === null && !R.premierReel && Number(R.emprunt) > 0 && !(v.ouv.depot > 0)) add('verifier', 2, 'Caution au 31 décembre', `La caution au 31 décembre (${fmt(v.clo.depot)}) a été tapée à la main à l'étape 2. La ${c156} de l'an dernier la comptait peut-être déjà : videz cette case, l'appli la calcule toute seule.`);
  else if (K.etat === 'manuelle') {
    const mv = lignes.filter((l) => l.dansExercice && l.categorie === 'depot_garantie' && Number(l.montant));
    const mouvements = eur(mv.reduce((t, l) => t + cts(l.montant), 0)), attendu = v.ouv.depot + mouvements;
    if (mv.length && Math.abs(attendu - v.clo.depot) > 1) add('verifier', 6, 'Caution au 31 décembre', `${fmt(v.ouv.depot)} au 1er janvier et ${fmt(mouvements)} de mouvements donnent ${fmt(attendu)}, mais ${fmt(v.clo.depot)} est indiqué au 31 décembre. Une caution rendue se note en négatif au journal.`, 2);
  }
  if (v.ard_fin > 0 && v.rf > 0 && !v.r318) add('ok', 6, 'Amortissements encore de côté', `${fmt(v.ard_fin)} restent de côté alors que l'année est bénéficiaire : ils ne se déduisent que dans la limite des loyers moins les charges du logement. Ils serviront les années suivantes.`);
  if (v.r318 + v.ard_use > 0) add('verifier', 6, 'Amortissements limités (art. 39 C)', `${v.plaf <= 0 ? 'Vos charges dépassent déjà vos loyers : aucun amortissement ne se déduit cette année, il est gardé pour plus tard.' : `Limite de l'année ${fmt(v.plaf)}`} · non déduits cette année ${fmt(v.r318)} · amortissements reportés utilisés ${fmt(v.ard_use)}${v.alur_use ? ` · fonds ALUR utilisé ${fmt(v.alur_use)}` : ''}. Gardez l'état de suivi.`);
  add(v.rf < 0 ? 'verifier' : 'ok', 6, 'Résultat fiscal', v.rf < 0 ? `Déficit de ${fmt(-v.rf)} : reportable 10 ans sur les seuls bénéfices de location meublée non professionnelle.` : `Bénéfice de ${fmt(v.rf)}.`);
  add(dossier.optionSuperSimplifiee === null ? 'verifier' : 'ok', 1, 'Comptabilité super-simplifiée', dossier.optionSuperSimplifiee === null ? "Répondez à l'étape 1. La réponse est en haut à droite de votre 2031 de l'an dernier, case « Option pour la comptabilité super-simplifiée »." : `Option : ${dossier.optionSuperSimplifiee ? 'oui' : 'non'}.`);
  if (v.dette_lt !== null) add('ok', 4, 'Capital à rembourser l\'an prochain', aEmprunt ? 'Renseigné.' : 'Sans objet.');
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
  if (G.bailType === 'Bail mobilité') add(G.chargesMode === 'Provision' || Number(G.depot) > 0 ? 'verifier' : 'ok', 1, 'Bail mobilité', 'Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit. Vérifiez dans Locataire et bail.', 'reglages');
  if (dossier.source && dossier.source.annee) add('ok', 2, 'Reprise à jour', `Soldes repris du dossier ${dossier.source.annee}${dossier.source.date ? ' le ' + String(dossier.source.date).split('-').reverse().join('/') : ''}. Si ce dossier a été corrigé depuis : écran Année suivante, « Mettre à jour les soldes d'ouverture ».`);
  add(autres === null ? 'verifier' : 'ok', 1, "Revenus d'activité du foyer", autres === null ? "À indiquer avant de déclarer : l'appli vérifie ainsi que vous restez loueur non professionnel." : 'Renseignés.');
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
  add('2033-B', CR.amortissementsNonDeductibles, 'Amortissements non déductibles', v.r318, 'Les amortissements se déduisent dans la limite des loyers moins les charges du logement : la part en trop est mise de côté pour les années suivantes.');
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
  add('2033-E', '', 'Effectifs et valeur ajoutée', v.p232 > RG.seuils.tableau2033E ? 'À remplir' : 'Néant', `Tableau dû seulement au-delà de ${ST.tableau2033E} de chiffre d'affaires.`);
  add('2033-F', '', 'Composition du capital social', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');
  add('2033-G', '', 'Filiales et participations', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');

  const opt = dossier.optionSuperSimplifiee;
  add('2031', '', 'Régime', "Simplifié d'imposition", 'Case à cocher en tête du formulaire.');
  add('2031', '', 'Option pour la comptabilité super-simplifiée', opt === null || opt === undefined ? 'À renseigner' : (opt ? 'Cocher' : 'Ne pas cocher'), 'Selon votre réponse à l\'étape 1. Case en haut à droite de la page 1, sous « Régime simplifié d\'imposition ».');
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
  add('Suivi 39 C', '', 'Limite : loyers acquis diminués des autres charges', Math.max(0, v.plaf));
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
