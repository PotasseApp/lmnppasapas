// Passage à l'année suivante : fonctions pures (aucun accès au navigateur), testées dans tests/annee.test.mjs.
// Reprend le classeur de référence : section 8 de l'onglet Calculs (« Soldes à reporter ») et les fonctions
// « Créer le fichier de l'année suivante » et « Mettre à jour les soldes d'ouverture ».

import { penseBeteAnneeSuivante } from './pense-bete.js';
import { nomLoueur } from './mots.js';
import { calculer, etatDossier, separerCaution, POSTES_BILAN } from './engine.js';

/** Correspondance clôture N → ouverture N+1 (section 8 de Calculs). Clé de reprise ← valeur calculée. */
export const REPRISE = [
  { cle: 'brut', source: 'brut_fin', label: 'Valeur des biens (brut)' },
  { cle: 'amort', source: 'amo_fin', label: 'Amortissements cumulés' },
  { cle: 'capitaux', source: 'cap142', label: 'Capitaux propres' },
  // Non arrondi : l'arrondi à l'euro ne se fait que sur la liasse, sinon il s'accumule d'année en année.
  { cle: 'emprunt', source: 'crd_reprise', label: "Capital restant dû de l'emprunt" },
  { cle: 'ard', source: 'ard_fin', label: 'Amortissements mis de côté (art. 39 C)' },
  { cle: 'deficit', source: 'def_fin', label: 'Déficits LMNP non encore utilisés' },
  { cle: 'alur', source: 'alur_fin', label: 'Fonds travaux ALUR réintégré (cumul)' },
  { cle: 'pv', source: 'pv_fin', label: "Amortissements de l'immeuble déduits (cumul)" },
];

const copie = (x) => JSON.parse(JSON.stringify(x));
export const aujourdhui = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Soldes de clôture d'un dossier : reprise du suivant + cumul d'amortissement de fin de chaque bien (non arrondi). */
export function soldesCloture(original, resultat = calculer(original)) {
  const dossier = separerCaution(original).dossier;   // caution rendue ou reçue : le prêt et la caution passent séparés
  const v = resultat.valeurs;
  const reprise = Object.fromEntries(REPRISE.map((r) => [r.cle, v[r.source]]));
  reprise.ardImm = v.ardImm_fin;   // part de l'immeuble dans les amortissements mis de côté
  // Déficits restant à reporter, par année d'origine (le déficit de l'année y est ajouté, les périmés retirés)
  reprise.deficits = v.defs.fin.map((l) => ({ ...l }));
  // Autres postes du bilan : la clôture devient l'ouverture
  // Au centime, comme saisis (la liasse arrondit elle-même) : les à-nouveaux du FEC de N+1 reprennent ainsi exactement
  // les soldes de clôture du FEC de N. Poste non saisi au 31 décembre : inchangé depuis l'ouverture.
  const saisi = (x) => x !== null && x !== undefined && x !== '';
  reprise.bilan = Object.fromEntries(Object.keys(v.clo).map((k) => {
    const x = saisi(dossier.cloture?.[k]) ? dossier.cloture[k] : dossier.reprise.bilan?.[k];
    return [k, Number.isFinite(Number(x)) ? Math.round(Number(x) * 100) / 100 : v.clo[k]];
  }));
  const immos = resultat.immos.map((i) => ({ id: i.id, designation: i.designation, cumulFin: i.cumulFin,
    bien: { id: i.id, designation: i.designation, poste: i.poste, miseEnService: i.miseEnService, valeur: i.valeur, duree: i.duree, ...(i.dejaPossede ? { dejaPossede: true } : {}), sortie: i.statut === 'sorti' ? i.sortie : '', logement: i.logement || '' } }));
  return { annee: dossier.annee, reprise, immos, etat: etatDossier(resultat.controles), ecart: v.ecart };
}

/** Avertissements avant de créer l'année suivante (comme le classeur). */
export function avertissementsCreation(dossier, resultat = calculer(dossier), date = new Date()) {
  const out = [];
  if (etatDossier(resultat.controles) === 'bloquant') out.push("Il reste des alertes à l'étape 6 : les soldes repris risquent d'être faux. Vous pourrez les mettre à jour plus tard.");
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
  // Les biens sortis de l'actif (mis au rebut) ne passent pas à l'année suivante.
  const sortis = new Set(resultat.immos.filter((i) => i.statut === 'sorti').map((i) => i.id));
  d.immos = d.immos.filter((im) => !sortis.has(im.id)).map((im) => ({ ...im, cumulDebut: fins.has(im.id) ? fins.get(im.id) : Number(im.cumulDebut) || 0 }));
  d.journal = [];
  d.saisieFinie = false; d.validees = []; d.relus = [];   // chaque année se confirme de nouveau
  // Les quittances de N restent dans le dossier de N, qui garde aussi leur rapprochement.
  d.quittances = [];
  d.emprunt = { ...d.emprunt, mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null, nouveau: null, aucun: null };
  // Revenus d'activité du foyer : propres à chaque année (test du loueur professionnel)
  d.foyer = { ...d.foyer, rembN1: null, autresRevenus: null };
  d.recurrences = (d.recurrences || []).map((r) => ({ ...r, jusqua: '', lien: '' }));
  d.liasseFaites = {};
  d.penseBete = penseBeteAnneeSuivante(d.penseBete);   // la même liste, à cocher de nouveau
  d.licences = [];   // un code vaut pour une année
  d.source = { annee: Number(dossier.annee), date };
  return d;
}

/** Contrôle du nouveau dossier : écart du bilan d'ouverture (doit être nul). */
export function controleOuverture(dossierN1) {
  return calculer(dossierN1).valeurs.ecart_ouv;
}

/** Associe chaque bien du dossier courant à un bien du dossier précédent : par identifiant, sinon par désignation
 *  identique et unique des deux côtés. Jamais par position : un ordre différent mettrait un cumul sur le mauvais bien.
 *  Un bien non associé est signalé (biensNonRattaches). */
function associerBiens(immos, sources, anneeSource) {
  const parId = new Map(sources.map((s) => [s.id, s]));
  const nom = (x) => String(x.designation || '').trim().toLowerCase();
  const compte = (L) => L.reduce((m, x) => m.set(nom(x), (m.get(nom(x)) || 0) + 1), new Map());
  const nI = compte(immos), nS = compte(sources);
  // Par désignation : seulement les sources pas déjà prises par identifiant, et jamais un achat de l'année.
  const prisesParId = new Set(immos.map((im) => parId.get(im.id)?.id).filter(Boolean));
  const parNom = new Map(sources.filter((s) => nom(s) && nS.get(nom(s)) === 1 && !prisesParId.has(s.id)).map((s) => [nom(s), s]));
  const achatAnnee = (im) => anneeSource && typeof im.miseEnService === 'string' && im.miseEnService > `${anneeSource}-12-31`;
  return immos.map((im) => parId.get(im.id) || (nom(im) && nI.get(nom(im)) === 1 && !achatAnnee(im) ? parNom.get(nom(im)) : null) || null);
}

/** Liste des changements qu'apporterait la mise à jour des soldes d'ouverture. */
export function changementsOuverture(dossier, soldes) {
  const out = [];
  const cents = (x) => Math.round((Number(x) || 0) * 100);
  for (const r of REPRISE) {
    const avant = Number(dossier.reprise[r.cle]) || 0, apres = Number(soldes.reprise[r.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: r.label, avant, apres });
  }
  if (Number(soldes.reprise.ard) > 0 && cents(dossier.reprise.ardImm ?? -1) !== cents(soldes.reprise.ardImm ?? -1)) out.push({ label: "Part de l'immeuble dans les amortissements mis de côté", avant: Number(dossier.reprise.ardImm) || 0, apres: Number(soldes.reprise.ardImm) || 0 });
  for (const p of POSTES_BILAN) {
    const avant = Number(dossier.reprise.bilan?.[p.cle]) || 0, apres = Number(soldes.reprise.bilan?.[p.cle]) || 0;
    if (cents(avant) !== cents(apres)) out.push({ label: p.label, avant, apres });
  }
  const annees = new Set([...(dossier.reprise.deficits || []), ...(soldes.reprise.deficits || [])].map((l) => l.annee));
  for (const a of [...annees].sort()) {
    const m = (L) => Number((L || []).find((l) => l.annee === a)?.montant) || 0;
    if (cents(m(dossier.reprise.deficits)) !== cents(m(soldes.reprise.deficits))) out.push({ label: `Déficit de ${a} restant`, avant: m(dossier.reprise.deficits), apres: m(soldes.reprise.deficits) });
  }
  for (const b of biensManquants(dossier, soldes)) out.push({ label: `Bien ajouté : ${b.designation || 'bien sans nom'}`, avant: 0, apres: Number(b.valeur) || 0 });
  const assoc = associerBiens(dossier.immos, soldes.immos, soldes.annee);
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
  const assoc = associerBiens(d.immos, soldes.immos, soldes.annee);
  // Bien sorti de l'actif en N (mis au rebut) : il ne doit plus figurer en N+1.
  d.immos = d.immos.map((im, i) => (assoc[i] ? { ...im, cumulDebut: assoc[i].cumulFin } : im)).filter((im, i) => !(assoc[i] && assoc[i].bien && assoc[i].bien.sortie));
  // Biens ajoutés au dossier précédent après la création de celui-ci : on les crée, avec leur cumul de fin.
  for (const s of biensManquants(dossier, soldes)) d.immos.push({ ...s.bien, cumulDebut: s.cumulFin });
  d.source = { annee: soldes.annee, date };
  return d;
}

/** Biens du dossier précédent absents du dossier courant (ni par identifiant, ni par désignation), hors biens sortis. */
export function biensManquants(dossier, soldes) {
  const pris = new Set(associerBiens(dossier.immos, soldes.immos, soldes.annee).filter(Boolean).map((s) => s.id));
  return soldes.immos.filter((s) => s.bien && !pris.has(s.id) && !s.bien.sortie);
}

/** Biens du dossier courant qu'on n'a pas pu rattacher au dossier précédent (hors achats de l'année). */
export function biensNonRattaches(dossier, soldes) {
  const assoc = associerBiens(dossier.immos, soldes.immos, soldes.annee);
  return dossier.immos.filter((im, i) => !assoc[i] && !(im.miseEnService || '').startsWith(String(dossier.annee)));
}

/** Nom de fichier proposé pour un dossier : LMNP-<nom>-<année>.lmnp */
export function nomFichier(dossier) {
  const n = (nomLoueur(dossier.bien) || 'mon-meuble').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-');
  return `LMNP-${n || 'mon-meuble'}-${dossier.annee}.lmnp`;
}
