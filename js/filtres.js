// Filtres du journal (étape 5) : recherche, type, mois, justificatif. Fonction pure, testable.
import { etatPiece } from './pieces.js';
import { CAT } from './categories.js';

export const FILTRES_VIDES = Object.freeze({ texte: '', type: '', mois: '', justif: '' });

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
export function nettoyerFiltres(f = {}) {
  return {
    texte: String(f.texte || '').slice(0, 100),
    type: Object.hasOwn(TYPES, f.type) ? f.type : '',
    mois: /^(0[1-9]|1[0-2])$/.test(f.mois || '') ? f.mois : '',
    justif: f.justif === 'avec' || f.justif === 'sans' ? f.justif : '',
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
    if (q) {
      const champ = sansAccents(`${l.libelle} ${nomCategorie(l)} ${CAT[l.categorie]?.label || ''} ${l.remarque || ''}`);
      if (!champ.includes(q)) return false;
    }
    return true;
  });
}

export const filtresActifs = (f) => Object.values(nettoyerFiltres(f)).some((v) => v !== '');
