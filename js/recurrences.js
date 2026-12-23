// Moteur des récurrences et contrôle des réglages du bail.
// Fonctions pures, sans accès au navigateur : le même fichier tourne dans l'appli et dans les tests (Node).
// Portage ligne à ligne du script du classeur (Etape1.template.gs) : echeances_, libelleEcheance_,
// problemeRecurrence_, numeroterRecurrences_, preparerGeneration_, recurrencesDuBail_, ajouterRecurrence,
// verifierReglage_. Les valeurs du tableur sont remplacées par les identifiants du dossier :
//   fréquence 'Mensuelle'… → 'mensuelle'|'trimestrielle'|'semestrielle'|'annuelle'|'dates'
//   justificatif 'Un par échéance'|'Un pour la période'|'Aucun' → 'echeance'|'periode'|'aucun'
//   type de montant 'Variable'|'Fixe' → variable: true|false ; catégorie : son id (js/categories.js)

import { pl } from './mots.js';
import { lireDate } from './engine.js';
import { lireNombre } from './ui.js';
import { CAT } from './categories.js';

// ---------------------------------------------------------------- vocabulaire

export const FREQUENCES = [
  ['mensuelle', 'Mensuelle'],
  ['trimestrielle', 'Trimestrielle'],
  ['semestrielle', 'Semestrielle'],
  ['annuelle', 'Annuelle'],
  ['dates', 'Dates choisies'],
];
const PAS_MOIS = { mensuelle: 1, trimestrielle: 3, semestrielle: 6, annuelle: 12 };
/**
 * Garde-fou : une récurrence « dates choisies » ne développe jamais plus de dates que de jours dans une année.
 * Un dossier relu en garde 300 caractères au plus (75 dates) ; ce plafond ne gêne donc aucun dossier existant.
 */
export const MAX_DATES_CHOISIES = 366;
// Contrôle de syntaxe des dates choisies : une seule année, bissextile, donne le même verdict que 101 années.
const ESSAI_MIN = '2000-01-01', ESSAI_MAX = '2000-12-31';

export const JUSTIFS = [
  ['echeance', 'Un par échéance'],
  ['periode', 'Un pour la période'],
  ['aucun', 'Aucun'],
];
export const SANS_JUSTIF = 'Sans justificatif (récurrence)';

/** Catégories proposées pour une récurrence : toutes sauf l'achat amortissable et le dépôt de garantie. */
export const CATEGORIES_EXCLUES = ['achat_amortissable', 'depot_garantie'];

const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// ---------------------------------------------------------------- dates (mois de 0 à 11, comme le script)

const joursMois = (a, m) => new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
const cleDe = (a, m, j) => `${a}-${String(m + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
const parties = (cle) => { const p = cle.split('-'); return [Number(p[0]), Number(p[1]) - 1, Number(p[2])]; };
const cleValide = (s) => !!lireDate(s);
const affiche = (cle) => (cleValide(cle) ? cle.split('-').reverse().join('/') : String(cle ?? ''));

function lendemain(cle) {
  const p = parties(cle);
  if (p[2] < joursMois(p[0], p[1])) return cleDe(p[0], p[1], p[2] + 1);
  return p[1] < 11 ? cleDe(p[0], p[1] + 1, 1) : cleDe(p[0] + 1, 0, 1);
}

/** Active = tout sauf « non » (sans tenir compte de la casse ; vide = active). La case à cocher de l'appli donne un booléen. */
export function estActive(rec) {
  if (!rec) return false;
  if (typeof rec.active === 'boolean') return rec.active;
  return String(rec.active || 'Oui').trim().toLowerCase() !== 'non';
}

/** Ligne vide : rien de saisi (ignorée partout, comme une ligne blanche de l'onglet). */
export function estVide(rec) {
  return !rec || ['libelle', 'categorie', 'debut', 'montant', 'dates', 'remarque']
    .every((k) => rec[k] === null || rec[k] === undefined || String(rec[k]).trim() === '');
}

// ---------------------------------------------------------------- échéances

/** Échéances comprises entre mini et maxi inclus, avec les erreurs de lecture : { cles, erreurs }. */
export function echeancesDetail(rec, mini, maxi) {
  const res = [], erreurs = [];
  const debut = rec.debut, fin = rec.fin || '9999-12-31';
  const bas = debut > mini ? debut : mini;
  const haut = fin < maxi ? fin : maxi;
  if (bas > haut) return { cles: res, erreurs };
  if (rec.frequence === 'dates') {
    const aBas = parties(bas)[0], aHaut = parties(haut)[0];
    const vues = new Set();   // dédoublonnage en temps constant : plus de recherche linéaire dans la liste
    const morceaux = String(rec.dates || '').split(/[,;]/);
    if (morceaux.length > MAX_DATES_CHOISIES) erreurs.push(`trop de dates (${MAX_DATES_CHOISIES} au plus)`);
    morceaux.slice(0, MAX_DATES_CHOISIES).forEach((brut) => {
      const t = brut.trim();
      if (!t) return;
      const m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
      if (!m) { erreurs.push(`date illisible « ${t} »`); return; }
      const j = Number(m[1]), mo = Number(m[2]) - 1;
      const annees = [];
      if (m[3]) annees.push(Number(m[3])); else for (let a = aBas; a <= aHaut; a++) annees.push(a);
      annees.forEach((a) => {
        if (!m[3] && mo === 1 && j === 29 && joursMois(a, 1) === 28) return; // 29/02 sans année : seulement les années bissextiles
        if (mo < 0 || mo > 11 || j < 1 || j > joursMois(a, mo)) { erreurs.push(`date impossible « ${t} »`); return; }
        const c = cleDe(a, mo, j);
        if (c >= bas && c <= haut && !vues.has(c)) { vues.add(c); res.push(c); }
      });
    });
    res.sort();
    return { cles: res, erreurs };
  }
  const pas = PAS_MOIS[rec.frequence];
  if (!pas) { erreurs.push(`fréquence inconnue « ${rec.frequence} »`); return { cles: res, erreurs }; }
  const ancre = parties(debut);
  for (let k = 0; k < 1200; k++) {
    const idx = ancre[1] + k * pas;
    const a2 = ancre[0] + Math.floor(idx / 12), m2 = idx % 12;
    const c2 = cleDe(a2, m2, Math.min(ancre[2], joursMois(a2, m2)));
    if (c2 > haut) break;
    if (c2 >= bas) res.push(c2);
  }
  return { cles: res, erreurs };
}

/** Échéances comprises entre mini et maxi inclus (dates AAAA-MM-JJ triées). */
export function echeances(rec, mini, maxi) {
  if (!rec || !cleValide(rec.debut)) return [];
  return echeancesDetail(rec, mini, maxi).cles;
}

/** « Loyer — janvier 2026 » ; pour une récurrence annuelle : « Assurance — 2026 ». */
export function libelleEcheance(rec, cle) {
  const p = parties(cle);
  if (rec.frequence === 'annuelle') return `${rec.libelle} — ${p[0]}`;
  return `${rec.libelle} — ${NOMS_MOIS[p[1]]} ${p[0]}`;
}

// ---------------------------------------------------------------- contrôle d'une récurrence

/** Problème qui empêche de générer la récurrence, ou '' (mêmes règles et messages que la colonne Contrôle). */
export function probleme(rec) {
  if (estVide(rec)) return '';
  if (!rec.libelle || !rec.categorie || !rec.frequence || !cleValide(rec.debut)) return 'ligne incomplète';
  if (!CAT[rec.categorie]) return 'catégorie inconnue';
  if (rec.frequence !== 'dates' && !PAS_MOIS[rec.frequence]) return 'fréquence inconnue';
  if (!rec.variable && !(typeof rec.montant === 'number' && rec.montant > 0)) return 'montant fixe manquant';
  if (rec.frequence === 'dates') {
    if (!String(rec.dates || '').trim()) return 'dates choisies manquantes';
    const essai = echeancesDetail({ frequence: rec.frequence, debut: ESSAI_MIN, dates: rec.dates }, ESSAI_MIN, ESSAI_MAX);
    if (essai.erreurs.length) return 'dates choisies : ' + essai.erreurs[0];
  }
  if (rec.fin && rec.fin < rec.debut) return 'fin avant la première échéance';
  return '';
}

/**
 * Le problème d'une récurrence se calcule à l'affichage (probleme(r)), il n'est plus écrit dans le dossier
 * (il finissait dans le fichier .lmnp). Les anciens champs « probleme » lus d'un fichier sont retirés ici.
 */
export function controler(dossier) {
  for (const r of dossier.recurrences || []) delete r.probleme;
  return dossier;
}

// ---------------------------------------------------------------- numérotation

const numero = (s) => { const m = /^R(\d+)$/.exec(String(s ?? '').trim()); return m ? +m[1] : 0; };

/** Plus grand numéro Rn utilisé dans les récurrences OU dans les références du journal. */
export function dernierNumero(dossier) {
  let n = 0;
  for (const r of dossier.recurrences || []) n = Math.max(n, numero(r.id));
  for (const l of dossier.journal || []) n = Math.max(n, numero(String(l.ref || '').split('|')[0]));
  return n;
}

/**
 * Numérote les récurrences : un numéro supprimé n'est jamais réattribué. Les lignes sans numéro ET les copies
 * (même numéro sur plusieurs lignes) reçoivent un numéro neuf ; parmi des lignes au même numéro, garde ce numéro
 * celle dont le libellé correspond aux écritures déjà générées ; les autres ont un numéro neuf et leur mémoire
 * « générée jusqu'au » est remise à zéro. Retourne les récurrences renumérotées.
 */
export function numeroter(dossier) {
  const recs = dossier.recurrences || [];
  let max = dernierNumero(dossier);
  const libellesParId = {};
  for (const l of dossier.journal || []) {
    if (!l.ref) continue;
    const id = String(l.ref).split('|')[0];
    const base = String(l.libelle || '').split(' — ')[0];
    (libellesParId[id] = libellesParId[id] || {})[base] = true;
  }
  const gardien = {};
  recs.forEach((r, i) => {
    if (estVide(r) || !numero(r.id)) return;
    const g = gardien[r.id];
    const connu = !!(libellesParId[r.id] && libellesParId[r.id][r.libelle]);
    if (g === undefined || (connu && !(libellesParId[r.id] && libellesParId[r.id][recs[g].libelle]))) gardien[r.id] = i;
  });
  const neufs = [];
  recs.forEach((r, i) => {
    if (estVide(r)) return;
    if (!numero(r.id) || gardien[r.id] !== i) {
      const avait = !!numero(r.id);
      r.id = 'R' + (++max);
      if (avait) r.jusqua = '';
      neufs.push(r);
    }
  });
  return neufs;
}

// ---------------------------------------------------------------- génération

let compteur = 0;
const nouvelId = () => 'g' + Date.now().toString(36) + (compteur++).toString(36) + Math.random().toString(36).slice(2, 6);

/** Période couverte par une échéance : le mois, le trimestre, le semestre ou l'année ; la date exacte pour « dates ». */
export function periodeEcheance(r, cle) {
  const a = cle.slice(0, 4), m = Number(cle.slice(5, 7));
  switch (r.frequence) {
    case 'mensuelle': return `${a}-${cle.slice(5, 7)}`;
    case 'trimestrielle': return `${a}-T${Math.ceil(m / 3)}`;
    case 'semestrielle': return `${a}-S${m <= 6 ? 1 : 2}`;
    case 'annuelle': return a;
    default: return cle;
  }
}

/** Même date, même catégorie, même libellé : la même ligne, sauf si elle est au nom d'un autre logement. */
const memeLigne = (logements, l) => !!logements && (!l || logements.has('') || logements.has(l));

/** Date limite ramenée dans l'exercice (pour la case de l'écran). */
export function borner(dossier, jusqua) {
  const deb = `${dossier.annee}-01-01`, fin = `${dossier.annee}-12-31`;
  if (!cleValide(jusqua)) return fin;
  return jusqua < deb ? deb : jusqua > fin ? fin : jusqua;
}

/**
 * Calcule (et, si ecrire, écrit) les lignes à générer jusqu'à la date « jusqua » (preparerGeneration_).
 * seule : numéro de la seule récurrence à traiter. depuisDebut : reprend les échéances manquantes d'avant « jusqua ».
 * Retourne { jusqua, total, resume: [{ id, libelle, nouvelles, deja, dates }], ignorees: ['…'], nouvelles: [lignes] }.
 */
export function generer(dossier, jusqua, { ecrire = false, uid = nouvelId, seule = '', depuisDebut = false } = {}) {
  const annee = dossier.annee;
  const mini = cleDe(annee, 0, 1), maxi = cleDe(annee, 11, 31);
  const borne = cleValide(jusqua) && jusqua < maxi ? jusqua : maxi;
  // Numérotation : faite sur une copie pour l'aperçu, sur le dossier pour l'écriture
  const recsOrig = dossier.recurrences || [];
  const recs = ecrire ? recsOrig : recsOrig.map((r) => ({ ...r }));
  numeroter(ecrire ? dossier : { ...dossier, recurrences: recs });
  const journal = dossier.journal || [];
  const deja = {}, connues = {}, refs = [];
  for (const l of journal) {
    if (l.ref) { deja[l.ref] = true; refs.push(l.ref); }
    if (l.date) (connues[`${l.date}|${l.categorie}|${l.libelle}`] ||= new Set()).add(l.logement || '');
  }
  // Une échéance par période et par récurrence : si le jour a changé (05 → 01) après une première génération, le mois
  // déjà généré n'est pas recréé (sinon 24 loyers au lieu de 12, sans alerte).
  const periodesFaites = (r) => new Set(refs.filter((x) => x.startsWith(`${r.id}|`)).map((x) => periodeEcheance(r, x.slice(r.id.length + 1))));
  const nouvelles = [], resume = [], ignorees = [], avancees = [];
  recs.forEach((r, index) => {
    if (estVide(r) || (seule && r.id !== seule)) return;
    const pb = probleme(r);
    const deja0 = depuisDebut ? '' : r.jusqua || '';
    const avance = !pb && (!deja0 || deja0 < borne) && r.debut <= borne;
    if (!estActive(r)) { if (avance) avancees.push(index); return; } // période désactivée : sautée pour de bon
    if (pb) { ignorees.push(`${r.libelle || 'Ligne ' + (index + 1)} : ${pb}`); return; }
    const debutR = deja0 && deja0 >= mini ? lendemain(deja0) : mini;
    if (avance) avancees.push(index);
    const e = echeancesDetail(r, debutR, borne);
    e.erreurs.forEach((m) => ignorees.push(`${r.libelle} : ${m}`));
    if (r.debut > borne) ignorees.push(`${r.libelle} : première échéance le ${affiche(r.debut)}, après la date choisie`);
    let n = 0, n0 = 0;
    const dates = [];
    const faites = r.id ? periodesFaites(r) : new Set();
    for (const cle of e.cles) {
      const ref = `${r.id || 'R?'}|${cle}`;
      const lib = libelleEcheance(r, cle);
      const k = `${cle}|${r.categorie}|${lib}`;
      if (deja[ref] || memeLigne(connues[k], r.logement) || faites.has(periodeEcheance(r, cle))) { n0++; continue; }
      faites.add(periodeEcheance(r, cle));
      const justificatif = r.justif === 'aucun' ? SANS_JUSTIF : (r.justif === 'periode' ? String(r.lien || '') : '');
      nouvelles.push({ id: uid(), date: cle, libelle: lib, categorie: r.categorie, montant: r.variable ? null : r.montant, justificatif, remarque: '', ...(r.logement ? { logement: r.logement } : {}), ref });
      (connues[k] ||= new Set()).add(r.logement || ''); // pas de doublon entre deux récurrences identiques
      dates.push(cle);
      n++;
    }
    resume.push({ id: r.id, libelle: r.libelle, nouvelles: n, deja: n0, dates });
  });
  if (ecrire) {
    for (const i of avancees) recs[i].jusqua = borne;
    dossier.journal = journal;
    journal.push(...nouvelles);
    controler(dossier);
  }
  return { jusqua: borne, total: nouvelles.length, resume, ignorees, nouvelles };
}

/** Textes de la fenêtre « Générer » du classeur. */
export const textesGeneration = {
  apercu: (g) => `${pl(g.total, 'ligne', 'lignes')} à créer jusqu'au ${affiche(g.jusqua)}.`,
  ligne: (x) => `${x.libelle} : ${x.nouvelles} à créer, ${pl(x.deja, 'déjà présente', 'déjà présentes')}`,
  ignoree: (raison) => `Ignorée — ${raison}`,
  fait: (g) => `${pl(g.total, 'ligne créée', 'lignes créées')} dans le journal. Les montants variables sont à compléter.`,
};

// ---------------------------------------------------------------- réglages

const DEBUT_INTERDIT = /^[=+\-@]/;
export const TYPES_BAIL = ['Meublé 1 an', 'Étudiant 9 mois', 'Bail mobilité'];
export const MODES_CHARGES = ['Forfait', 'Provision'];

/** Type de contrôle de chaque case des réglages (chemin dans le dossier → type de verifierReglage). */
export const TYPES_REGLAGES = {
  'bien.nom': 'texte', 'bien.prenom': 'texte', 'bien.domicile': 'texte', 'gestion.mailGestion': 'mail',
  'bien.adresse': 'texte', 'bien.siret': 'siret', 'bien.sie': 'texte',
  'gestion.locNom': 'texte', 'gestion.locMail': 'mail',
  'gestion.bailDebut': 'date', 'gestion.bailType': 'choix:' + TYPES_BAIL.join('|'),
  'gestion.loyerHC': 'montant', 'gestion.charges': 'montant', 'gestion.chargesMode': 'choix:' + MODES_CHARGES.join('|'),
  'gestion.jourPaiement': 'jour', 'gestion.depot': 'montant', 'gestion.irl': 'texte',
};

/** Contrôle d'une case des réglages (verifierReglage_). Retourne { ok: true, valeur } ou { ok: false, msg }. */
export function verifierReglage(type, v) {
  const s = String(v === null || v === undefined ? '' : v).trim();
  if (s === '') return { ok: true, valeur: '' };
  // Montant : même lecture que toutes les autres cases (« 1.810 » = 1 810) ; un négatif a son propre message.
  if (type === 'montant') {
    const n = lireNombre(s);
    if (typeof n !== 'number') return { ok: false, msg: 'montant illisible (exemple : 650 ou 650,50)' };
    if (n < 0) return { ok: false, msg: 'un montant ne peut pas être négatif ici' };
    return n <= 1e7 ? { ok: true, valeur: Math.round(n * 100) / 100 } : { ok: false, msg: 'montant trop grand' };
  }
  if (DEBUT_INTERDIT.test(s)) return { ok: false, msg: 'ne doit pas commencer par =, +, - ou @' };
  if (type === 'mail') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? { ok: true, valeur: s } : { ok: false, msg: 'adresse mail invalide' };
  if (type === 'siret') return /^\d{14}$/.test(s.replace(/\s/g, '')) ? { ok: true, valeur: s.replace(/\s/g, '') } : { ok: false, msg: 'le SIRET doit avoir 14 chiffres' };
  if (type === 'date') return cleValide(s) ? { ok: true, valeur: s } : { ok: false, msg: 'date invalide' };
  if (type === 'jour') {
    const j = Number(s);
    return j >= 1 && j <= 31 && j === Math.floor(j) ? { ok: true, valeur: j } : { ok: false, msg: 'jour entre 1 et 31' };
  }
  if (type.startsWith('choix:')) {
    return type.slice(6).split('|').includes(s) ? { ok: true, valeur: s } : { ok: false, msg: 'choix invalide' };
  }
  return { ok: true, valeur: s };
}

// ---------------------------------------------------------------- création

export function recurrenceVide() {
  return { id: '', active: true, libelle: '', categorie: '', frequence: 'mensuelle', debut: '', fin: '', variable: false, montant: null, justif: 'echeance', dates: '', lien: '', remarque: '', jusqua: '' };
}

/**
 * Lit une récurrence saisie dans la fenêtre, sans toucher au dossier. Retourne { ok: true, rec } ou { ok: false, erreur }.
 * Contrôles : libellé, remarque et dates ne commencent pas par =, +, - ou @ ; montant contrôlé comme un montant ;
 * date de fin lisible ; dates choisies lisibles ; puis le contrôle de la récurrence.
 */
function lireRecurrence(d) {
  for (const [k, nom] of [['libelle', 'Libellé'], ['remarque', 'Remarque'], ['dates', 'Dates choisies']]) {
    if (DEBUT_INTERDIT.test(String(d[k] ?? '').trim())) return { ok: false, erreur: `${nom} : ne doit pas commencer par =, +, - ou @.` };
  }
  const variable = d.variable === true || d.variable === 'variable' || d.variable === 'Variable';
  let montant = null;
  if (!variable) {
    const m = verifierReglage('montant', d.montant);
    if (!m.ok) return { ok: false, erreur: `Montant : ${m.msg}.` };
    montant = m.valeur === '' ? null : m.valeur;
  }
  const fin = String(d.fin ?? '').trim();
  if (fin && !cleValide(fin)) return { ok: false, erreur: 'Date de fin invalide.' };
  const rec = {
    ...recurrenceVide(),
    libelle: String(d.libelle ?? '').trim(), categorie: d.categorie || '', frequence: d.frequence || '',
    debut: String(d.debut ?? '').trim(), fin, variable, montant,
    justif: JUSTIFS.some(([v]) => v === d.justif) ? d.justif : 'echeance',
    lien: String(d.lien ?? '').trim(), dates: String(d.dates ?? '').trim(), remarque: String(d.remarque ?? '').trim(),
    ...(d.logement ? { logement: String(d.logement) } : {}),
  };
  if (rec.frequence === 'dates' && rec.dates) {
    const essai = echeancesDetail({ frequence: 'dates', debut: ESSAI_MIN, dates: rec.dates }, ESSAI_MIN, ESSAI_MAX);
    if (essai.erreurs.length) return { ok: false, erreur: `Dates choisies : ${[...new Set(essai.erreurs)].join(', ')}.` };
  }
  const pb = probleme(rec) || (estVide(rec) ? 'ligne incomplète' : '');
  return pb ? { ok: false, erreur: `Récurrence non enregistrée : ${pb}.` } : { ok: true, rec };
}

/** Ajoute une récurrence. Retourne { ok: true, rec } ou { ok: false, erreur }. */
export function ajouterRecurrence(dossier, d) {
  const lu = lireRecurrence(d);
  if (!lu.ok) return lu;
  const { rec } = lu;
  dossier.recurrences = dossier.recurrences || [];
  rec.id = 'R' + (dernierNumero(dossier) + 1);
  rec.active = true;
  rec.jusqua = '';
  dossier.recurrences.push(rec);
  return { ok: true, rec };
}

/** Modifie une récurrence : mêmes contrôles qu'à l'ajout ; son numéro et sa mémoire (jusqua) sont gardés, ses lignes ne changent pas. */
export function modifierRecurrence(dossier, id, d) {
  const r = (dossier.recurrences || []).find((x) => x.id === id);
  if (!r) return { ok: false, erreur: 'Récurrence introuvable.' };
  const lu = lireRecurrence(d);
  if (!lu.ok) return lu;
  if (!lu.rec.logement) delete r.logement;
  Object.assign(r, lu.rec, { id: r.id, jusqua: r.jusqua || '', active: d.active !== false });
  return { ok: true, rec: r };
}

/**
 * Crée les récurrences Loyer et Charges depuis les réglages du bail (recurrencesDuBail_).
 * Première échéance : le jour de paiement de janvier de l'exercice, ou, si le bail commence après,
 * le premier jour de paiement à partir du début du bail. Une catégorie qui a déjà une récurrence active n'est pas recréée.
 * Retourne { ok, crees: [rec…], faites: ['Loyer', 'Charges'], raison }.
 */
export function recurrencesDuBail(dossier) {
  const G = dossier.gestion || {};
  const jour = Number(G.jourPaiement) || 1;
  let debut = cleDe(dossier.annee, 0, Math.min(jour, 31));
  if (cleValide(G.bailDebut) && G.bailDebut > debut) {
    const p = parties(G.bailDebut);
    let m = p[2] > jour ? p[1] + 1 : p[1];
    const a = p[0] + Math.floor(m / 12);
    m %= 12;
    debut = cleDe(a, m, Math.min(jour, joursMois(a, m)));
  }
  const existantes = (dossier.recurrences || []).filter((r) => !estVide(r) && estActive(r)).map((r) => r.categorie);
  const crees = [], faites = [], refus = [];
  for (const [libelle, categorie, montant] of [['Loyer', 'loyers', G.loyerHC], ['Charges', 'charges_refact', G.charges]]) {
    if (!(Number(montant) > 0)) continue;
    if (existantes.includes(categorie)) continue;
    const r = ajouterRecurrence(dossier, { libelle, categorie, frequence: 'mensuelle', debut, fin: '', variable: false, montant: Number(montant), justif: 'aucun', dates: '', remarque: 'Créée depuis le bail' });
    if (r.ok) { crees.push(r.rec); faites.push(libelle); } else refus.push(r.erreur);
  }
  let raison = refus.join(' ');
  if (!faites.length && !raison) {
    raison = Number(G.loyerHC) > 0 || Number(G.charges) > 0
      ? 'elles existent déjà (récurrences actives de même catégorie)'
      : 'indiquez le loyer hors charges';
  }
  return { ok: faites.length > 0, crees, faites, raison };
}
