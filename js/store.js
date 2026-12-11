// État du dossier, brouillon local et enregistrement dans un fichier sur l'ordinateur.
// Rien n'est envoyé sur Internet : le fichier .lmnp est un simple JSON que l'utilisateur garde où il veut.

import { dossierVide } from './engine.js';

const CLE_BROUILLON = 'lmnp-pas-a-pas:brouillon';
const ecouteurs = new Set();

export const store = {
  dossier: chargerBrouillon() || dossierVide(),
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

/** Complète un dossier lu (fichier ancien ou incomplet) avec les valeurs par défaut. */
export function normaliser(brut) {
  if (!brut || brut.format !== 'lmnp-pas-a-pas') throw new Error("Ce fichier n'est pas un dossier LMNP pas à pas.");
  const base = dossierVide(Number(brut.annee) || undefined);
  const d = { ...base, ...brut };
  for (const k of ['bien', 'reprise', 'foyer', 'emprunt', 'gestion', 'source']) d[k] = { ...base[k], ...(brut[k] || {}) };
  const mois = Array.isArray(d.emprunt.mois) ? d.emprunt.mois : [];
  d.emprunt.mois = Array.from({ length: 12 }, (_, i) => ({ capital: null, interets: null, assurance: null, ...(mois[i] || {}) }));
  d.journal = (Array.isArray(brut.journal) ? brut.journal : []).map((l) => ({ id: l.id || uid(), date: '', libelle: '', categorie: '', montant: null, justificatif: '', remarque: '', ...l }));
  d.immos = (Array.isArray(brut.immos) ? brut.immos : []).map((i) => ({ id: i.id || uid(), designation: '', poste: 'autres', miseEnService: '', valeur: null, duree: null, cumulDebut: 0, ...i }));
  d.recurrences = Array.isArray(brut.recurrences) ? brut.recurrences : [];
  d.liasseFaites = brut.liasseFaites && typeof brut.liasseFaites === 'object' ? brut.liasseFaites : {};
  return d;
}

function chargerBrouillon() {
  try {
    const s = localStorage.getItem(CLE_BROUILLON);
    return s ? normaliser(JSON.parse(s)) : null;
  } catch { return null; }
}

function enregistrerBrouillon() {
  try { localStorage.setItem(CLE_BROUILLON, JSON.stringify(store.dossier)); } catch { /* stockage indisponible : le fichier reste la référence */ }
}

/** Modifie une valeur du dossier. Chemin : "bien.nom", "emprunt.mois.3.capital", "journal#<id>.montant". */
export function modifier(chemin, valeur) {
  const morceaux = chemin.split('.');
  let cible = store.dossier;
  for (let i = 0; i < morceaux.length - 1; i++) {
    const m = morceaux[i];
    if (m.includes('#')) {
      const [liste, id] = m.split('#');
      cible = cible[liste].find((x) => x.id === id);
    } else cible = cible[m];
    if (!cible) return;
  }
  cible[morceaux.at(-1)] = valeur;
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

function nomParDefaut() {
  const n = (store.dossier.bien.nom || 'mon-meuble').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-');
  return `LMNP-${n || 'mon-meuble'}-${store.dossier.annee}.lmnp`;
}

/** Enregistre dans un fichier. Chrome et Edge écrivent directement dans le fichier choisi ; les autres téléchargent une copie. */
export async function enregistrer({ sous = false } = {}) {
  const texte = JSON.stringify(store.dossier, null, 2);
  if ('showSaveFilePicker' in window) {
    try {
      if (!store.fichier || sous) {
        store.fichier = await window.showSaveFilePicker({
          suggestedName: store.nomFichier || nomParDefaut(),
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
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = store.nomFichier || nomParDefaut();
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
  const texte = await file.text();
  let brut;
  try { brut = JSON.parse(texte); } catch { throw new Error("Ce fichier est illisible : ce n'est pas un dossier LMNP pas à pas."); }
  remplacer(normaliser(brut), { fichier: handle, nomFichier: file.name });
}
