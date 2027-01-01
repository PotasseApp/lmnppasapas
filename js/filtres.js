// Filtres et tri du journal (étape 5) : recherche, type, mois, postes, montant, justificatif, lignes à revoir. Fonctions pures, testables.
import { etatPiece } from './pieces.js';
import { CAT } from './categories.js';

export const FILTRES_VIDES = Object.freeze({ texte: '', type: '', mois: '', justif: '', postes: Object.freeze([]), min: '', max: '', revoir: '', tri: '' });

/** Tris proposés : colonne, puis sens. « date » (du plus ancien au plus récent) est l'ordre normal, rangé par mois. */
export const TRIS = ['date', '-date', 'libelle', '-libelle', 'poste', '-poste', 'montant', '-montant'];

const TYPES = {
  recettes: ['produit'],
  depenses: ['charge', 'fiscal'],
  amortissable: ['immobilisation'],
  hors: ['hors_resultat'],
};

const sansAccents = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Filtre « avec / sans justificatif » : joint, ou gardé par le bailleur (js/pieces.js). */
export const aJustificatif = (l) => etatPiece(l) === 'joint' || l.enMain === true;

/** Valeurs de filtre nettoyées : tout ce qui n'est pas prévu est ignoré. */
const borne = (x) => { const n = typeof x === 'number' ? x : Number(String(x ?? '').replace(/\s/g, '').replace(',', '.')); return String(x ?? '').trim() !== '' && Number.isFinite(n) && Math.abs(n) < 1e9 ? n : ''; };

export function nettoyerFiltres(f = {}) {
  return {
    texte: String(f.texte || '').slice(0, 100),
    type: Object.hasOwn(TYPES, f.type) ? f.type : '',
    mois: /^(0[1-9]|1[0-2])$/.test(f.mois || '') ? f.mois : '',
    justif: f.justif === 'avec' || f.justif === 'sans' ? f.justif : '',
    postes: Array.isArray(f.postes) ? [...new Set(f.postes.filter((x) => typeof x === 'string' && x.length <= 80))].slice(0, 80) : [],
    min: borne(f.min), max: borne(f.max),
    revoir: f.revoir === 'oui' ? 'oui' : '',
    tri: TRIS.includes(f.tri) && f.tri !== 'date' ? f.tri : '',
  };
}

export function filtrerJournal(lignes, filtres, nomCategorie = (l) => CAT[l.categorie]?.label || '') {
  const f = nettoyerFiltres(filtres);
  const q = sansAccents(f.texte.trim());
  return lignes.filter((l) => {
    if (f.type) {
      const t = CAT[l.categorie]?.type;
      if (!TYPES[f.type].includes(t)) return false;
    }
    if (f.mois && (typeof l.date !== 'string' || l.date.slice(5, 7) !== f.mois)) return false;
    if (f.justif === 'avec' && !aJustificatif(l)) return false;
    if (f.justif === 'sans' && aJustificatif(l)) return false;
    if (f.postes.length && !f.postes.includes(nomCategorie(l))) return false;
    if (f.min !== '' && !(typeof l.montant === 'number' && l.montant >= f.min)) return false;
    if (f.max !== '' && !(typeof l.montant === 'number' && l.montant <= f.max)) return false;
    if (f.revoir === 'oui' && l.aRevoir !== true) return false;
    if (q) {
      const champ = sansAccents(`${l.libelle} ${nomCategorie(l)} ${CAT[l.categorie]?.label || ''} ${l.remarque || ''}`);
      if (!champ.includes(q)) return false;
    }
    return true;
  });
}

/** Un filtre au moins (le tri n'est pas un filtre : il ne cache aucune ligne). */
export const filtresActifs = (f) => Object.entries(nettoyerFiltres(f)).some(([k, v]) => k !== 'tri' && (Array.isArray(v) ? v.length : v !== ''));

/** Lignes triées ; à valeur égale, l'ordre des dates. Les cases vides vont toujours à la fin. */
export function trierJournal(lignes, tri, nomCategorie = (l) => CAT[l.categorie]?.label || '') {
  const t = TRIS.includes(tri) ? tri : 'date', sens = t.startsWith('-') ? -1 : 1, col = t.replace('-', '');
  const cle = (l) => (col === 'date' ? l.date || '' : col === 'libelle' ? sansAccents(l.libelle) : col === 'poste' ? sansAccents(nomCategorie(l)) : typeof l.montant === 'number' ? l.montant : '');
  const date = (a, b) => (a.date || '9999').localeCompare(b.date || '9999');
  return [...lignes].sort((a, b) => {
    const x = cle(a), y = cle(b);
    if (x === '' || y === '') return (x === '') - (y === '') || date(a, b);
    const c = typeof x === 'number' ? x - y : x.localeCompare(y, 'fr');
    return c * sens || date(a, b);
  });
}
