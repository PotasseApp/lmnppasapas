// État du dossier, brouillon local et enregistrement dans un fichier sur l'ordinateur.
// Rien n'est envoyé sur Internet : le fichier .lmnp est un simple JSON que l'utilisateur garde où il veut.

import { dossierVide, POSTES_BILAN } from './engine.js';
import { nettoyerDeficits } from './deficits.js';
import { CATEGORIES } from './categories.js';
import { lireNombre } from './ui.js';
import { MAX_LOGEMENTS } from './logements.js';

const CLE_BROUILLON = 'lmnp-pas-a-pas:brouillon';
const CLE_COPIE = 'lmnp-pas-a-pas:copie-navigateur'; // « non » si le bailleur ne veut pas de copie dans le navigateur

/** Le bailleur garde-t-il une copie de travail dans ce navigateur ? (oui par défaut) */
export function copieNavigateur() {
  try { return localStorage.getItem(CLE_COPIE) !== 'non'; } catch { return true; }
}
export function choisirCopieNavigateur(oui) {
  try { if (oui) localStorage.removeItem(CLE_COPIE); else { localStorage.setItem(CLE_COPIE, 'non'); localStorage.removeItem(CLE_BROUILLON); } } catch { /* stockage indisponible */ }
}
const ecouteurs = new Set();

export const store = {
  dossier: null,          // chargé en fin de module, une fois toutes les règles de lecture définies
  fichier: null,          // FileSystemFileHandle quand le navigateur le permet
  nomFichier: null,
  modifie: false,
  derniereSauvegarde: null,
  // Enregistrement automatique : actif quand le navigateur a une poignée d'écriture sur le fichier (Chrome, Edge)
  auto: false,
  erreurAuto: '',
};

export function abonner(fn) { ecouteurs.add(fn); }
function notifier() { ecouteurs.forEach((fn) => fn(store)); }

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

// ------------------------------------------------------------ lecture stricte d'un dossier
// Un fichier .lmnp vient de l'extérieur : il peut être abîmé ou piégé. Chaque champ est donc
// reconstruit selon le schéma attendu (type, longueur, format) ; tout le reste est ignoré.
export const TAILLE_MAX_DOSSIER = 5 * 1024 * 1024;   // 5 Mo : un vrai dossier pèse quelques dizaines de Ko
const MAX = { journal: 5000, immos: 500, recurrences: 200, liasse: 2000, quittances: 600 };
const CLES_INTERDITES = new Set(['__proto__', 'constructor', 'prototype']);
// Caractères de contrôle et marques de direction (qui peuvent maquiller un texte) retirés.
const INVISIBLES = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁦-⁩]/g;

const txt = (x, max = 300) => (typeof x === 'string' || typeof x === 'number' ? String(x).replace(INVISIBLES, '').slice(0, max) : '');
// Montant lu dans un fichier : même lecture que la saisie (« 1.550 » = 1 550, « 4.298,10 » = 4 298,10) ; illisible = null.
const nb = (x) => {
  if (x === null || x === undefined || x === '') return null;
  const n = typeof x === 'number' ? x : lireNombre(x);
  return typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1e12 ? n : null;
};
const date = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');
const choixDe = (x, liste, defaut = '') => (liste.includes(x) ? x : defaut);
const bool = (x) => x === true || x === 'true';
function idSur(x, vus) {
  let id = typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x) && !CLES_INTERDITES.has(x) ? x : uid();
  while (vus.has(id)) id = uid();
  vus.add(id);
  return id;
}
const liste = (x, max) => (Array.isArray(x) ? x.slice(0, max).filter((e) => e && typeof e === 'object' && !Array.isArray(e)) : []);

/** Reconstruit un dossier sûr à partir d'un objet lu (fichier, brouillon). Lève une erreur si ce n'est pas un dossier. */
export function normaliser(brut) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut) || brut.format !== 'lmnp-pas-a-pas') throw new Error("Ce fichier n'est pas un dossier LMNP pas à pas.");
  if (brut.annee !== undefined && !(Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2000 && Number(brut.annee) <= 2100)) throw new Error("L'année de ce dossier est illisible : le fichier n'a pas été ouvert.");
  const annee = Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2000 && Number(brut.annee) <= 2100 ? Number(brut.annee) : undefined;
  const d = dossierVide(annee);
  const o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const B = o(brut.bien), R = o(brut.reprise), F = o(brut.foyer), E = o(brut.emprunt), G = o(brut.gestion), S = o(brut.source);

  for (const k of Object.keys(d.bien)) d.bien[k] = txt(B[k], 200) || d.bien[k];
  d.bien.debutActivite = date(B.debutActivite) || '';
  d.bien.courteDuree = choixDe(B.courteDuree, ['oui', 'non'], '');
  for (const k of ['brut', 'amort', 'capitaux', 'emprunt', 'ard', 'deficit', 'alur', 'pv']) d.reprise[k] = nb(R[k]) ?? 0;
  d.reprise.premierReel = R.premierReel === true;
  // Stocks qui ne peuvent pas être négatifs
  for (const k of ['ard', 'alur', 'pv', 'deficit']) d.reprise[k] = Math.max(0, d.reprise[k]);
  // Déficits par année d'origine : années entières, montants positifs, une ligne par année (au plus 30)
  d.reprise.deficits = nettoyerDeficits(Array.isArray(R.deficits) ? R.deficits.slice(0, 30) : [], d.annee);
  const RB = o(R.bilan), C = o(brut.cloture);
  for (const p of POSTES_BILAN) {
    d.reprise.bilan[p.cle] = nb(RB[p.cle]) ?? 0;
    d.cloture[p.cle] = nb(C[p.cle]);
  }
  for (const k of ['autresRevenus', 'rembN1']) d.foyer[k] = nb(F[k]);
  // Les seuils réglementaires ne se lisent jamais dans le fichier (constantes SEUILS du moteur).
  d.optionSuperSimplifiee = brut.optionSuperSimplifiee === true ? true : (brut.optionSuperSimplifiee === false ? false : null);

  const mois = Array.isArray(E.mois) ? E.mois : [];
  d.emprunt.mois = Array.from({ length: 12 }, (_, i) => { const m = o(mois[i]); return { capital: nb(m.capital), interets: nb(m.interets), assurance: nb(m.assurance) }; });
  d.emprunt.crdBanque = nb(E.crdBanque);
  d.emprunt.nouveau = nb(E.nouveau);

  for (const k of Object.keys(d.gestion)) {
    d.gestion[k] = ['loyerHC', 'charges', 'depot', 'jourPaiement'].includes(k) ? nb(G[k]) : (k === 'bailDebut' ? date(G[k]) : txt(G[k], 200));
  }
  d.source = { annee: Number.isInteger(S.annee) ? S.annee : null, date: date(S.date) || null };

  // Logements (une seule activité, une seule liasse). Ancien dossier : un logement, à l'adresse du bien.
  const vusL = new Set();
  d.logements = liste(brut.logements, MAX_LOGEMENTS).map((l) => ({ id: idSur(l.id, vusL), adresse: txt(l.adresse, 200) }));
  if (!d.logements.length) d.logements = [{ id: idSur('L1', vusL), adresse: d.bien.adresse }];
  d.bien.adresse = d.logements[0].adresse;
  const idsL = new Set(d.logements.map((l) => l.id));
  const logement = (x) => (typeof x === 'string' && idsL.has(x) ? x : '');
  const vusJ = new Set();
  d.journal = liste(brut.journal, MAX.journal).map((l) => ({
    id: idSur(l.id, vusJ), date: date(l.date), libelle: txt(l.libelle, 200), categorie: choixDe(l.categorie, CATEGORIES.map((c) => c.id)),
    montant: nb(l.montant), justificatif: txt(l.justificatif, 500), remarque: txt(l.remarque, 500), logement: logement(l.logement),
    ...(typeof l.ref === 'string' && /^R\d{1,5}\|\d{4}-\d{2}-\d{2}$/.test(l.ref) ? { ref: l.ref } : {}),
  }));
  const vusI = new Set();
  d.immos = liste(brut.immos, MAX.immos).map((i) => ({
    id: idSur(i.id, vusI), designation: txt(i.designation, 200), poste: choixDe(i.poste, ['terrains', 'constructions', 'autres'], 'autres'),
    miseEnService: date(i.miseEnService), valeur: nb(i.valeur), duree: nb(i.duree), cumulDebut: nb(i.cumulDebut) ?? 0, sortie: date(i.sortie), prixSortie: nb(i.prixSortie), logement: logement(i.logement),
  }));
  const vusR = new Set();
  d.recurrences = liste(brut.recurrences, MAX.recurrences).map((r) => ({
    id: typeof r.id === 'string' && /^R\d{1,5}$/.test(r.id) && !vusR.has(r.id) ? (vusR.add(r.id), r.id) : '',
    active: r.active === undefined ? true : (typeof r.active === 'string' ? r.active.trim().toLowerCase() !== 'non' : r.active !== false),
    libelle: txt(r.libelle, 200), categorie: choixDe(r.categorie, CATEGORIES.map((c) => c.id)),
    frequence: choixDe(r.frequence, ['mensuelle', 'trimestrielle', 'semestrielle', 'annuelle', 'dates']),
    debut: date(r.debut), fin: date(r.fin), variable: bool(r.variable), montant: nb(r.montant),
    justif: choixDe(r.justif, ['echeance', 'periode', 'aucun'], 'echeance'), dates: txt(r.dates, 300),
    lien: txt(r.lien, 500), remarque: txt(r.remarque, 500), jusqua: date(r.jusqua),
  }));
  const vusQ = new Set(), moisVus = new Set(), idsJournal = new Set(d.journal.map((l) => l.id));
  d.quittances = liste(brut.quittances, MAX.quittances).map((q) => ({
    id: idSur(q.id, vusQ), mois: typeof q.mois === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(q.mois) ? q.mois : '',
    loyer: nb(q.loyer) ?? 0, charges: nb(q.charges) ?? 0, paiement: date(q.paiement), emise: date(q.emise),
    lignes: Array.isArray(q.lignes) ? q.lignes.filter((x) => typeof x === 'string' && idsJournal.has(x)).slice(0, 4) : [],
    fichier: txt(q.fichier, 500),
  })).filter((q) => q.mois && !moisVus.has(q.mois) && moisVus.add(q.mois));
  d.liasseFaites = {};
  const LF = o(brut.liasseFaites);
  for (const k of Object.keys(LF).slice(0, MAX.liasse)) if (!CLES_INTERDITES.has(k) && k.length <= 300 && LF[k] === true) d.liasseFaites[k] = true;
  return d;
}

function chargerBrouillon() {
  let s = null;
  try { s = localStorage.getItem(CLE_BROUILLON); } catch { return null; } // stockage indisponible
  if (!s) return null;
  try { return normaliser(JSON.parse(s)); } catch (e) {
    console.warn('Copie de travail illisible, ignorée :', e && e.message);
    return null;
  }
}

/** Efface la copie de travail gardée par le navigateur (ordinateur partagé). Le fichier .lmnp n'est pas touché. */
export function effacerBrouillon() {
  try { localStorage.removeItem(CLE_BROUILLON); } catch { /* rien à effacer */ }
}

/** Écrit la copie de travail dans ce navigateur (si le bailleur la garde). */
export function ecrireCopie() { enregistrerBrouillon(); }

function enregistrerBrouillon() {
  if (!copieNavigateur()) return;
  try { localStorage.setItem(CLE_BROUILLON, JSON.stringify(store.dossier)); } catch { /* stockage indisponible : le fichier reste la référence */ }
}

/** Modifie une valeur du dossier. Chemin : "bien.nom", "emprunt.mois.3.capital", "journal#<id>.montant". */
export function modifier(chemin, valeur) {
  const morceaux = String(chemin).split('.');
  // Un chemin ne peut viser que les données du dossier, jamais les objets internes du navigateur.
  if (morceaux.some((m) => m.split('#').some((x) => CLES_INTERDITES.has(x)))) return;
  let cible = store.dossier;
  for (let i = 0; i < morceaux.length - 1; i++) {
    const m = morceaux[i];
    if (m.includes('#')) {
      const [liste, id] = m.split('#');
      cible = Array.isArray(cible[liste]) ? cible[liste].find((x) => x.id === id) : null;
    } else cible = Object.prototype.hasOwnProperty.call(cible, m) ? cible[m] : null;
    if (!cible) return;
  }
  const cle = morceaux.at(-1);
  // Seuls les champs qui existent déjà dans le dossier peuvent être modifiés. Exception : le logement d'une ligne ou
  // d'un bien (créés par d'autres modules sans ce champ), limité aux identifiants de logements existants.
  const rattachement = cle === 'logement' && /^(journal|immos)#/.test(morceaux[0]) && morceaux.length === 2;
  if (rattachement) {
    if (valeur !== '' && !(store.dossier.logements || []).some((l) => l.id === valeur)) return;
  } else if (!Object.prototype.hasOwnProperty.call(cible, cle) || typeof cible[cle] === 'function') return;
  cible[cle] = valeur;
  // L'adresse du premier logement reste aussi celle du bien (en-tête de liasse, quittances).
  if (/^logements#/.test(morceaux[0]) && cle === 'adresse' && store.dossier.logements[0] === cible) store.dossier.bien.adresse = valeur;
  changer();
}

export function changer() {
  store.modifie = true;
  enregistrerBrouillon();
  notifier();
  programmerAuto();
}

// ------------------------------------------------------------ enregistrement automatique
let minuterie = null;
let enCours = false;

function programmerAuto() {
  if (!store.auto || !store.fichier) return;
  clearTimeout(minuterie);
  minuterie = setTimeout(ecrireAuto, 1200);
}

async function ecrireAuto() {
  if (!store.auto || !store.fichier || !store.modifie) return;
  if (enCours) { programmerAuto(); return; }
  enCours = true;
  try {
    const perm = store.fichier.queryPermission ? await store.fichier.queryPermission({ mode: 'readwrite' }) : 'granted';
    if (perm !== 'granted') throw new Error('permission');
    await ecrireFichier(store.fichier, JSON.stringify(store.dossier, null, 2));
    store.erreurAuto = '';
    terminer();
  } catch {
    store.auto = false;
    store.erreurAuto = 'L\'enregistrement automatique s\'est arrêté : cliquez sur Enregistrer pour le relancer.';
    notifier();
  } finally {
    enCours = false;
  }
}

async function ecrireFichier(handle, texte) {
  const w = await handle.createWritable();
  await w.write(texte);
  await w.close();
}

/** Active l'enregistrement automatique sur une poignée de fichier (à appeler pendant un geste de l'utilisateur). */
export async function activerAuto(handle) {
  if (!handle || !handle.createWritable) return false;
  try {
    let perm = handle.queryPermission ? await handle.queryPermission({ mode: 'readwrite' }) : 'granted';
    if (perm !== 'granted' && handle.requestPermission) perm = await handle.requestPermission({ mode: 'readwrite' });
    store.auto = perm === 'granted';
  } catch { store.auto = false; }
  store.erreurAuto = '';
  return store.auto;
}

export function remplacer(dossier, { fichier = null, nomFichier = null } = {}) {
  store.dossier = dossier;
  store.fichier = fichier;
  if (!fichier) store.auto = false;
  store.nomFichier = nomFichier;
  store.modifie = false;
  enregistrerBrouillon();
  notifier();
}

/** Nom de fichier sûr : lettres, chiffres, espaces, « - » et « _ » ; extension .lmnp ajoutée. */
export function nomFichierSur(nom, { date = false } = {}) {
  let n = String(nom || '').replace(/\.lmnp$/i, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!n) n = nomParDefaut().replace(/\.lmnp$/, '');
  if (date) n += ' ' + new Date().toISOString().slice(0, 10);
  return n + '.lmnp';
}

export function nomParDefaut() {
  const n = (store.dossier.bien.nom || 'mon-meuble').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-');
  return `LMNP-${n || 'mon-meuble'}-${store.dossier.annee}.lmnp`;
}

/** Enregistre dans un fichier. Chrome et Edge écrivent directement dans le fichier choisi ; les autres téléchargent une copie. */
export async function enregistrer({ sous = false, nom = null, lieu = null } = {}) {
  const texte = JSON.stringify(store.dossier, null, 2);
  // lieu : 'meme' (le fichier déjà choisi), 'choisir' (l'utilisateur choisit l'emplacement), 'telechargements'
  if (lieu === 'telechargements') { store.fichier = null; store.auto = false; return telecharger(texte, nom || store.nomFichier || nomParDefaut()); }
  if (lieu === 'choisir') sous = true;
  if ('showSaveFilePicker' in window) {
    try {
      if (!store.fichier || sous) {
        store.fichier = await window.showSaveFilePicker({
          suggestedName: nom || store.nomFichier || nomParDefaut(),
          types: [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp'] } }],
        });
        store.nomFichier = store.fichier.name;
      }
      await ecrireFichier(store.fichier, texte);
      store.auto = true;            // les prochaines modifications s'enregistrent toutes seules
      store.erreurAuto = '';
      return terminer();
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
      store.fichier = null; // repli sur le téléchargement
    }
  }
  return telecharger(texte, nom || store.nomFichier || nomParDefaut());
}

export const choixEmplacementPossible = () => typeof window !== 'undefined' && 'showSaveFilePicker' in window;

function telecharger(texte, nom) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  store.nomFichier = a.download;
  return terminer();
}

function terminer() {
  store.modifie = false;
  store.derniereSauvegarde = new Date();
  notifier();
  return true;
}

export async function ouvrirDepuisFichier(file, handle = null) {
  if (file.size > TAILLE_MAX_DOSSIER) throw new Error('Ce fichier est trop gros pour être un dossier LMNP pas à pas (5 Mo au plus).');
  const texte = await file.text();
  let brut;
  try { brut = JSON.parse(texte); } catch { throw new Error("Ce fichier est illisible : ce n'est pas un dossier LMNP pas à pas."); }
  remplacer(normaliser(brut), { fichier: handle, nomFichier: file.name });
}

// Chargement de la copie de travail du navigateur, après la définition de toutes les règles de lecture.
{
  const b = chargerBrouillon();
  store.dossier = b || dossierVide();
  store.depuisBrouillon = !!b;   // une copie de travail existait : on reprend là où on en était
}
