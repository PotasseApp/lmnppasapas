// Justificatifs : construction du nom de fichier, propagation « pour la période »,
// mémorisation du dossier choisi sur l'ordinateur (API File System Access, Chrome et Edge).
// La partie « pure » (en haut) n'utilise aucune API du navigateur : elle se teste sous Node.
// Rien n'est envoyé sur Internet : le fichier est copié d'un dossier de l'ordinateur à un autre.

import { pieceManquante, ajouterPiece, fichiersDe } from './pieces.js';
import { CAT } from './categories.js';

/** Mention écrite par une récurrence de type « aucun justificatif ». */
export const SANS_JUSTIF = 'Sans justificatif (récurrence)';
/** Taille maximale d'un justificatif (10 Mo), comme dans le classeur. */
export const TAILLE_MAX = 10 * 1024 * 1024;
const LONGUEUR_MAX_NOM = 100;

// ---------------------------------------------------------------- partie pure

/** Retire d'un texte ce qu'un nom de fichier ne peut pas contenir (Windows, macOS, Linux). */
export function nettoyerNom(texte, longueurMax = LONGUEUR_MAX_NOM) {
  let s = String(texte ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > longueurMax) s = s.slice(0, longueurMax).trim();
  s = s.replace(/^[.\s]+|[.\s]+$/g, '');
  return s;
}

/** Extension du fichier d'origine, en minuscules, avec le point (« .pdf »). Vide si aucune. */
export function extension(nomOrigine, type = '') {
  const m = String(nomOrigine || '').match(/\.([A-Za-z0-9]{1,5})$/);
  if (m) return '.' + m[1].toLowerCase();
  const parType = { 'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png', 'image/heic': '.heic', 'image/webp': '.webp', 'image/gif': '.gif' }[type];
  return parType || '';
}

/** Vérifie le fichier choisi. Renvoie un message d'erreur, ou null si tout va bien. */
export function verifierFichier(f) {
  if (!f) return 'Choisissez d’abord un fichier.';
  const type = String(f.type || '');
  const ext = extension(f.name, type);
  // Images matricielles seulement : un SVG peut contenir du script, il est refusé.
  if (type === 'image/svg+xml' || ext === '.svg' || ext === '.svgz') return 'Les images SVG ne sont pas acceptées : utilisez un PDF ou une photo (JPEG, PNG).';
  const accepte = type === 'application/pdf' || /^image\/(jpeg|png|gif|webp|heic|heif|tiff)$/.test(type) || /^\.(pdf|jpe?g|png|heic|heif|webp|gif|tiff?)$/.test(ext);
  if (!accepte) return 'Ce fichier n’est ni un PDF ni une image (photo).';
  if (!(f.size > 0)) return 'Ce fichier est vide.';
  if (f.size > TAILLE_MAX) return `Ce fichier dépasse 10 Mo (${(f.size / 1048576).toFixed(1).replace('.', ',')} Mo). Réduisez-le ou scannez-le en qualité plus faible.`;
  return null;
}

/**
 * Nom du fichier rangé, comme le classeur (nomFichier_) : « date catégorie - libellé (+n).ext »,
 * à partir de la première ligne cochée ; « (+n) » quand le document couvre n autres lignes.
 * Exemple : « 2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026.pdf ».
 */
export function nomFichier(ligne, nomOrigine, type = '', autres = 0, annee = null) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(ligne?.date || '') ? ligne.date : (annee ? `${annee}-01-01` : '');
  const cat = CAT[ligne?.categorie]?.label || 'Divers';
  const libelle = String(ligne?.libelle || '').trim() || String(nomOrigine || '').replace(/\.[^.]+$/, '') || 'Justificatif';
  let base = `${date} ${cat} - ${libelle}`.replace(/[\\/:*?"<>|#%\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (base.length > 110) base = base.slice(0, 110).trim();
  return base + (autres > 0 ? ` (+${autres})` : '') + (extension(nomOrigine, type) || '.pdf');
}

/** Nom du sous-dossier de catégorie (libellé de la catégorie, nettoyé). */
export function dossierCategorie(idCategorie) {
  const c = CAT[idCategorie];
  return nettoyerNom(c ? c.label : '') || 'Sans catégorie';
}

/**
 * Où ranger le justificatif : <année>/<catégorie de la 1re ligne>/<date libellé.ext>.
 * Renvoie { dossiers: [année, catégorie], nom, chemin } (chemin relatif au dossier « Justificatifs »).
 */
export function cheminJustificatif(annee, premiereLigne, nomOrigine, type = '', autres = 0) {
  const dossiers = [String(annee), dossierCategorie(premiereLigne?.categorie)];
  const nom = nomFichier(premiereLigne, nomOrigine, type, autres, annee);
  return { dossiers, nom, chemin: [...dossiers, nom].join('/') };
}

/** « nom.pdf » → « nom (2).pdf ». */
export function avecNumero(nom, i) {
  const m = String(nom).match(/^(.*?)(\.[^.]+)?$/);
  return `${m[1]} (${i})${m[2] || ''}`;
}

/** Si le nom est déjà pris, ajoute « (2) », « (3) »… avant l'extension. */
export function nomLibre(nom, estPris) {
  let n = nom;
  for (let i = 2; estPris(n) && i < 1000; i++) n = avecNumero(nom, i);
  return n;
}

/** Noms de copies téléchargées déjà inscrits dans une ligne : la copie suivante prend « (2) », « (3) »… */
export const nomsPris = (d) => { const pris = new Set(d.journal.flatMap(fichiersDe)); return (n) => pris.has(n); };

/** Une ligne qui porte un vrai justificatif (pas vide, pas la mention « Sans justificatif (récurrence) »). */
export const aUnFichier = (l) => !!(l && l.justificatif && l.justificatif !== SANS_JUSTIF);

/** Identifiant de la récurrence et date d'échéance d'une ligne générée (ref = « R1|2026-03-15 »). */
export function lireRef(ligne) {
  const m = String(ligne?.ref || '').match(/^([^|]+)\|(\d{4}-\d{2}-\d{2})$/);
  return m ? { rec: m[1], echeance: m[2] } : null;
}

/**
 * La ligne correspond-elle encore à l'échéance de sa récurrence ?
 * Même catégorie, et date dans le même mois que l'échéance (une ligne déplacée ou recatégorisée
 * à la main ne doit pas rattacher le justificatif à toute la récurrence).
 */
export function refCoherente(ligne, rec) {
  const r = lireRef(ligne);
  if (!r || !rec || r.rec !== rec.id) return false;
  if ((ligne.categorie || '') !== (rec.categorie || '')) return false;
  return String(ligne.date || '').slice(0, 7) === r.echeance.slice(0, 7);
}

/** Récurrences « justificatif pour la période » concernées par les lignes cochées. */
export function recurrencesPeriode(dossier, ids) {
  const out = [];
  for (const id of ids) {
    const l = dossier.journal.find((x) => x.id === id);
    const r = lireRef(l);
    if (!r) continue;
    const rec = (dossier.recurrences || []).find((x) => x.id === r.rec);
    if (rec && rec.justif === 'periode' && refCoherente(l, rec) && !out.includes(rec)) out.push(rec);
  }
  return out;
}

/**
 * Inscrit le justificatif dans les lignes cochées, à la suite de ceux qu'elles ont déjà.
 * periode = true : pour chaque récurrence « pour la période » concernée, mémorise le lien (rec.lien)
 * et l'écrit dans toutes ses lignes sans justificatif (vides ou « Sans justificatif (récurrence) »).
 * Les échéances générées plus tard reprendront rec.lien.
 * Renvoie { lignes, faites, pleines, propagees, recurrences } (nombres de lignes, leurs identifiants, libellés des récurrences).
 */
export function appliquerJustificatif(dossier, ids, chemin, { periode = true } = {}) {
  let propagees = 0;
  const faites = [], pleines = [];   // pleine : déjà le maximum de fichiers, rien n'y a été ajouté
  const vus = new Set(ids);
  for (const id of ids) {
    const l = dossier.journal.find((x) => x.id === id);
    if (!l) continue;
    if (ajouterPiece(l, chemin) || fichiersDe(l).includes(chemin)) faites.push(id); else pleines.push(id);
  }
  const recs = periode ? recurrencesPeriode(dossier, faites) : [];
  for (const rec of recs) {
    // Une deuxième pièce ne remplace pas celle de la période, sauf si celle-ci n'est plus sur aucune ligne.
    if (!rec.lien || !dossier.journal.some((l) => fichiersDe(l).includes(rec.lien))) rec.lien = chemin;
    for (const l of dossier.journal) {
      if (vus.has(l.id)) continue;
      const r = lireRef(l);
      if (!r || r.rec !== rec.id) continue;
      if (!l.justificatif || l.justificatif === SANS_JUSTIF) { l.justificatif = chemin; propagees++; vus.add(l.id); }
    }
  }
  return { lignes: faites.length, faites, pleines, propagees, recurrences: recs.map((r) => r.libelle || r.id) };
}

/** Lignes de l'exercice sans justificatif (même règle que le contrôle de l'étape 6 : js/pieces.js). */
export function lignesSansJustificatif(dossier) {
  const an = String(dossier.annee);
  return dossier.journal
    .filter((l) => pieceManquante(l) && (!l.date || l.date.startsWith(an)))
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
}

/** Nom comparable : accents composés (un Mac les écrit en deux morceaux), sans les caractères que le fichier .lmnp ne garde pas, espaces simples. */
export const nomSimple = (s) => String(s ?? '').normalize('NFC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff\ufff9-\ufffb]/g, '').replace(/\s+/g, ' ').trim();

/** Découpe un chemin relatif enregistré dans une ligne (« 2026/Catégorie/nom.pdf »). */
export function decouperChemin(chemin) {
  return String(chemin || '').split('/').map((s) => s.trim()).filter((s) => s && s !== '.' && s !== '..');
}

// ---------------------------------------------------------------- navigateur

/** Téléphone ou tablette : certains navigateurs y laissent choisir un dossier, puis refusent d'y écrire. L'appli ne le propose donc pas. */
export const surTelephone = () => typeof navigator !== 'undefined' && (navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''));
/** L'appli peut-elle ranger elle-même les fichiers ? (Chrome et Edge sur ordinateur) */
export const apiDossierDisponible = () => typeof window !== 'undefined' && !surTelephone() && 'showDirectoryPicker' in window && typeof indexedDB !== 'undefined';

const BASE = 'lmnp-pas-a-pas', MAGASIN = 'poignees', CLE = 'justificatifs';

function base() {
  return new Promise((ok, ko) => {
    const req = indexedDB.open(BASE, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(MAGASIN);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => ko(req.error);
  });
}

async function transaction(mode, fn) {
  const db = await base();
  return new Promise((ok, ko) => {
    const tx = db.transaction(MAGASIN, mode);
    const req = fn(tx.objectStore(MAGASIN));
    tx.oncomplete = () => { db.close(); ok(req && req.result); };
    tx.onerror = () => { db.close(); ko(tx.error); };
  });
}

/** Mémorise la poignée du dossier « Justificatifs » (elle reste sur cet ordinateur, dans ce navigateur). */
export const memoriserDossier = (h) => transaction('readwrite', (s) => s.put(h, CLE));
export async function lireDossierMemorise() {
  try {
    // Ne pas créer la base pour une simple lecture : après « Effacer de ce navigateur », il ne doit rien rester.
    if (typeof indexedDB.databases === 'function' && !(await indexedDB.databases()).some((b) => b.name === BASE)) return null;
    return await transaction('readonly', (s) => s.get(CLE));
  } catch { return null; }
}
export const oublierDossier = () => transaction('readwrite', (s) => s.delete(CLE));

/**
 * Efface tout ce que l'appli garde dans IndexedDB : la poignée du dossier « Justificatifs », puis la base elle-même.
 * Après cela, la personne suivante ne voit plus le nom du dossier et ne peut plus en redemander l'accès d'un clic.
 * Ne lève jamais d'erreur. Renvoie true si la base a bien été supprimée.
 */
export async function oublierTout() {
  if (typeof indexedDB === 'undefined') return false;
  try { await oublierDossier(); } catch { /* base absente ou inaccessible : on tente quand même de la supprimer */ }
  return new Promise((ok) => {
    try {
      const req = indexedDB.deleteDatabase(BASE);
      req.onsuccess = () => ok(true);
      req.onerror = () => ok(false);
      req.onblocked = () => ok(false);   // un autre onglet la tient ouverte : la poignée, elle, est déjà effacée
    } catch { ok(false); }
  });
}

/** État de la permission : 'granted', 'prompt' ou 'denied'. demander = true affiche la question du navigateur. */
export async function permission(h, demander = false) {
  if (!h) return 'denied';
  const opts = { mode: 'readwrite' };
  let p;
  try { p = await h.queryPermission(opts); } catch { return 'denied'; }
  if (p === 'granted' || !demander) return p;
  // Sans clic récent, le navigateur refuse de poser la question (SecurityError) : ce n'est pas un refus, on redemandera au prochain clic.
  try { return await h.requestPermission(opts); } catch (e) { return e?.name === 'SecurityError' || e?.name === 'NotAllowedError' ? 'prompt' : 'denied'; }
}

async function existe(dir, nom) {
  try { await dir.getFileHandle(nom); return true; } catch { return false; }
}

/** Copie le fichier dans racine/dossiers…/nom (nom rendu unique). Renvoie le chemin relatif écrit. */
export async function copierDansDossier(racine, dossiers, nom, fichier) {
  let dir = racine;
  for (const d of dossiers) dir = await dir.getDirectoryHandle(d, { create: true });
  let final = nom;
  for (let i = 2; (await existe(dir, final)) && i < 1000; i++) final = avecNumero(nom, i);
  nom = final;
  const h = await dir.getFileHandle(nom, { create: true });
  // Disque plein, ou original devenu illisible : pas de fichier vide laissé derrière.
  let w = null;
  try {
    w = await h.createWritable();
    await w.write(fichier);
    await w.close();
    if ((await h.getFile()).size !== fichier.size) throw new Error('copie incomplète');
  } catch (e) {
    try { await w?.abort(); } catch { /* déjà fermé */ }
    try { await dir.removeEntry(nom); } catch { /* rien à retirer */ }
    throw e;
  }
  return [...dossiers, nom].join('/');
}

/** Sans dossier : copie bien nommée dans les téléchargements de l'appareil. Le navigateur ne dit pas à l'appli où elle arrive. */
export function telechargerCopie(fichier, nom) {
  const url = URL.createObjectURL(new Blob([fichier], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  a.href = url; a.download = nom; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Relit un justificatif rangé dans le dossier. Renvoie un File, ou lève une erreur lisible. */
export async function lireDansDossier(racine, chemin) {
  const morceaux = decouperChemin(chemin);
  if (!morceaux.length) throw new Error('Chemin de justificatif vide.');
  let dir = racine;
  // Le nom exact d'abord ; sinon le même nom écrit autrement (accents d'un Mac, espace invisible), perdu dans le fichier .lmnp.
  const trouver = async (d, nom, dossier) => {
    try { return await (dossier ? d.getDirectoryHandle(nom) : d.getFileHandle(nom)); } catch (e) {
      const voulu = nomSimple(nom);
      for await (const [n, x] of d.entries()) if ((x.kind === 'directory') === dossier && nomSimple(n) === voulu) return x;
      throw e;
    }
  };
  try {
    for (const d of morceaux.slice(0, -1)) dir = await trouver(dir, d, true);
    return await (await trouver(dir, morceaux.at(-1), false)).getFile();
  } catch {
    throw new Error(`Fichier introuvable dans le dossier « ${racine.name} » : ${chemin}.${morceaux.length === 1 ? ' Il est peut-être dans vos téléchargements.' : ''}`);
  }
}

/**
 * Type sous lequel un justificatif peut s'ouvrir sans risque dans un onglet de l'appli.
 * PDF et images matricielles seulement, d'après le CONTENU du fichier (signature), pas d'après son nom :
 * un fichier HTML ou SVG renommé en .pdf ne s'exécutera jamais dans l'origine de l'appli.
 * Renvoie null pour tout le reste (le fichier est alors téléchargé, pas affiché).
 */
export async function typeOuvrableSur(fichier) {
  const t = new Uint8Array(await fichier.slice(0, 16).arrayBuffer());
  const debut = (...octets) => octets.every((o, i) => t[i] === o);
  if (debut(0x25, 0x50, 0x44, 0x46, 0x2d)) return 'application/pdf';                  // %PDF-
  if (debut(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (debut(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (debut(0x47, 0x49, 0x46, 0x38)) return 'image/gif';                                // GIF8
  if (debut(0x52, 0x49, 0x46, 0x46) && t[8] === 0x57 && t[9] === 0x45 && t[10] === 0x42 && t[11] === 0x50) return 'image/webp';
  return null;
}
