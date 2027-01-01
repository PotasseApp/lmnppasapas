// Justificatif d'une ligne du journal : joint dans l'appli, gardé par le bailleur (case « Je l'ai »), ou manquant.
// Une seule règle pour le journal, les vérifications, le tableau de bord et l'écran des justificatifs.
export const SANS_JUSTIF = 'Sans justificatif (récurrence)';   // même mention que js/recurrences.js : la pièce existe ailleurs (bail, quittances)
/** 'joint' : un fichier ou un lien ; 'garde' : pas de fichier, mais la personne a la pièce ; 'manque' : rien. */
export const etatPiece = (l) => (l?.justificatif && l.justificatif !== SANS_JUSTIF ? 'joint' : l?.enMain === true || l?.justificatif ? 'garde' : 'manque');
/** Une ligne peut porter plusieurs fichiers : le premier dans « justificatif » (lu aussi par les anciennes versions), les suivants dans « autresPieces ». */
export const MAX_PIECES = 20;
export const fichiersDe = (l) => (l?.justificatif && l.justificatif !== SANS_JUSTIF ? [l.justificatif, ...(Array.isArray(l.autresPieces) ? l.autresPieces : [])] : []);
function poserFichiers(l, L) {
  l.justificatif = L[0] || '';
  if (L.length > 1) l.autresPieces = L.slice(1); else delete l.autresPieces;
}
/** Ajoute un fichier à la ligne, à la suite des autres. Renvoie false s'il y est déjà, ou si la ligne est pleine. */
export function ajouterPiece(l, chemin) {
  const L = fichiersDe(l);
  if (!chemin || L.includes(chemin) || L.length >= MAX_PIECES) return false;
  poserFichiers(l, [...L, chemin]);
  return true;
}
/** Retire un fichier de la ligne (le fichier lui-même reste sur l'ordinateur). */
export function retirerPiece(l, chemin) {
  const L = fichiersDe(l);
  if (!L.includes(chemin)) return false;
  poserFichiers(l, L.filter((x) => x !== chemin));
  return true;
}
export const pieceManquante = (l) => etatPiece(l) === 'manque';
export const LIBELLE_PIECE = { joint: 'justificatif joint', garde: 'justificatif gardé chez vous', manque: 'justificatif manquant' };
const DESSIN = {
  joint: '<path d="M20 11.5 12.3 19a5 5 0 0 1-7-7L13 4.3a3.3 3.3 0 0 1 4.7 4.7l-7.6 7.5a1.6 1.6 0 0 1-2.3-2.3l7-6.9"/>',
  garde: '<path d="M5 12.5 10 17.5 19 7"/>',
  manque: '<path d="M12 5v9M12 18.5v.1"/>',
};
/** Petit logo : la forme change avec l'état, pas seulement la couleur. */
export const logoPiece = (l) => { const e = etatPiece(l); return `<span class="piece piece-${e}" title="${LIBELLE_PIECE[e]}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${e === 'manque' ? 3 : 2.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DESSIN[e]}</svg><span class="sr-only">${LIBELLE_PIECE[e]}</span></span>`; };
/** Légende des trois logos, sous le journal du téléphone. */
export const legendePieces = () => `<p class="jl-legende">${[[{}, 'manquant'], [{ enMain: true }, 'gardé chez vous'], [{ justificatif: 'x' }, 'joint']].map(([l, t]) => `<span>${logoPiece(l).replace(/<span class="sr-only">[^<]*<\/span>/, '')} ${t}</span>`).join('')}</p>`;
