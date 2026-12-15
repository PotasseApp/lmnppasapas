// Passage à l'année suivante : fonctions pures (aucun accès au navigateur), testées dans tests/annee.test.mjs.
// Reprend le classeur de référence : section 8 de l'onglet Calculs (« Soldes à reporter ») et les fonctions
// « Créer le fichier de l'année suivante » et « Mettre à jour les soldes d'ouverture ».

import { calculer, etatDossier, POSTES_BILAN } from './engine.js';

/** Correspondance clôture N → ouverture N+1 (section 8 de Calculs). Clé de reprise ← valeur calculée. */
export const REPRISE = [
  { cle: 'brut', source: 'brut_fin', label: 'Valeur des biens (brut)' },
  { cle: 'amort', source: 'amo_fin', label: 'Amortissements cumulés' },
  { cle: 'capitaux', source: 'cap142', label: 'Capitaux propres' },
  { cle: 'emprunt', source: 'emp_fin', label: "Capital restant dû de l'emprunt" },
  { cle: 'ard', source: 'ard_fin', label: 'Amortissements mis de côté (art. 39 C)' },
  { cle: 'deficit', source: 'def_fin', label: 'Déficits LMNP non encore utilisés' },
  { cle: 'alur', source: 'alur_fin', label: 'Fonds travaux ALUR réintégré (cumul)' },
  { cle: 'pv', source: 'pv_fin', label: "Amortissements de l'immeuble déduits (cumul)" },
];

const copie = (x) => JSON.parse(JSON.stringify(x));
export const aujourdhui = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Soldes de clôture d'un dossier : reprise du suivant + cumul d'amortissement de fin de chaque bien (non arrondi). */
export function soldesCloture(dossier, resultat = calculer(dossier)) {
  const v = resultat.valeurs;
  const reprise = Object.fromEntries(REPRISE.map((r) => [r.cle, v[r.source]]));
  // Déficits restant à reporter, par année d'origine (le déficit de l'année y est ajouté, les périmés retirés)
  reprise.deficits = v.defs.fin.map((l) => ({ ...l }));
  // Autres postes du bilan : la clôture devient l'ouverture
  reprise.bilan = { ...v.clo };
  const immos = resultat.immos.map((i) => ({ id: i.id, designation: i.designation, cumulFin: i.cumulFin }));
  return { annee: dossier.annee, reprise, immos, etat: etatDossier(resultat.controles), ecart: v.ecart };
}

/** Avertissements avant de créer l'année suivante (comme le classeur). */
export function avertissementsCreation(dossier, resultat = calculer(dossier), date = new Date()) {
  const out = [];
  if (etatDossier(resultat.controles) === 'bloquant') out.push("Le dossier est BLOQUANT : il reste des alertes à l'étape 6. Les soldes repris risquent d'être faux. Vous pourrez les mettre à jour plus tard.");
  if (date < new Date(Number(dossier.annee) + 1, 0, 1)) out.push(`L'année ${dossier.annee} n'est pas terminée : les soldes repris sont provisoires. Pensez à les mettre à jour une fois l'année close.`);
  return out;
}

/** Construit le dossier N+1 à partir du dossier N. Le dossier N n'est pas modifié. */
export function construireAnneeSuivante(dossier, { date = aujourdhui(), resultat = calculer(dossier) } = {}) {
  const s = soldesCloture(dossier, resultat);
  const d = copie(dossier);
  d.annee = Number(dossier.annee) + 1;
  d.reprise = { ...s.reprise, deficits: s.reprise.deficits.map((l) => ({ ...l })), bilan: { ...s.reprise.bilan } };
  d.cloture = Object.fromEntries(POSTES_BILAN.map((p) => [p.cle, null]));
  const fins = new Map(s.immos.map((i) => [i.id, i.cumulFin]));
  d.immos = d.immos.map((im) => ({ ...im, cumulDebut: fins.has(im.id) ? fins.get(im.id) : Number(im.cumulDebut) || 0 }));
  d.journal = [];
  d.emprunt = { ...d.emprunt, mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null };
  d.foyer = { ...d.foyer, rembN1: null };
  d.recurrences = (d.recurrences || []).map((r) => ({ ...r, jusqua: '', lien: '' }));
  d.liasseFaites = {};
  d.source = { annee: Number(dossier.annee), date };
  return d;
}

/** Contrôle du nouveau dossier : écart du bilan d'ouverture (doit être nul). */
export function controleOuverture(dossierN1) {
  return calculer(dossierN1).valeurs.ecart_ouv;
}

/** Associe chaque bien du dossier courant à un bien du dossier précédent : par id, sinon par position. */
function associerBiens(immos, sources) {
  const parId = new Map(sources.map((s) => [s.id, s]));
  const parIdOk = immos.some((im) => parId.has(im.id));
  return immos.map((im, i) => (parIdOk ? parId.get(im.id) : sources[i]) || null);
}

/** Liste des changements qu'apporterait la mise à jour des soldes d'ouverture. */
export function changementsOuverture(dossier, soldes) {
  const out = [];
  const cents = (x) => Math.round((Number(x) || 0) * 100);
  for (const r of REPRISE) {
    const avant = Number(dossier.reprise[r.cle]) || 0, apres = Number(soldes.reprise[r.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: r.label, avant, apres });
  }
  for (const p of POSTES_BILAN) {
    const avant = Number(dossier.reprise.bilan?.[p.cle]) || 0, apres = Number(soldes.reprise.bilan?.[p.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: p.label, avant, apres });
  }
  const annees = new Set([...(dossier.reprise.deficits || []), ...(soldes.reprise.deficits || [])].map((l) => l.annee));
  for (const a of [...annees].sort()) {
    const m = (L) => Number((L || []).find((l) => l.annee === a)?.montant) || 0;
    if (cents(m(dossier.reprise.deficits)) !== cents(m(soldes.reprise.deficits))) out.push({ label: `Déficit de ${a} restant`, avant: m(dossier.reprise.deficits), apres: m(soldes.reprise.deficits) });
  }
  const assoc = associerBiens(dossier.immos, soldes.immos);
  dossier.immos.forEach((im, i) => {
    const s = assoc[i];
    if (!s) return;
    const avant = Number(im.cumulDebut) || 0;
    if (cents(avant) !== cents(s.cumulFin)) out.push({ label: `Cumul au 1er janvier : ${im.designation || 'bien sans nom'}`, avant, apres: s.cumulFin });
  });
  return out;
}

/** Remplace les soldes d'ouverture du dossier par les soldes de clôture du dossier précédent. Renvoie un nouveau dossier. */
export function appliquerSoldes(dossier, soldes, date = aujourdhui()) {
  const d = copie(dossier);
  d.reprise = { ...d.reprise, ...soldes.reprise, deficits: (soldes.reprise.deficits || []).map((l) => ({ ...l })), bilan: { ...(soldes.reprise.bilan || d.reprise.bilan) } };
  const assoc = associerBiens(d.immos, soldes.immos);
  d.immos = d.immos.map((im, i) => (assoc[i] ? { ...im, cumulDebut: assoc[i].cumulFin } : im));
  d.source = { annee: soldes.annee, date };
  return d;
}

/** Biens du dossier courant qu'on n'a pas pu rattacher au dossier précédent (hors achats de l'année). */
export function biensNonRattaches(dossier, soldes) {
  const assoc = associerBiens(dossier.immos, soldes.immos);
  return dossier.immos.filter((im, i) => !assoc[i] && !(im.miseEnService || '').startsWith(String(dossier.annee)));
}

/** Nom de fichier proposé pour un dossier : LMNP-<nom>-<année>.lmnp */
export function nomFichier(dossier) {
  const n = (dossier.bien?.nom || 'mon-meuble').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-');
  return `LMNP-${n || 'mon-meuble'}-${dossier.annee}.lmnp`;
}
