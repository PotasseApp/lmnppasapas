// Catégories ajoutées par l'utilisateur : un nom à lui, rattaché à une catégorie de l'appli.
// Le nom sert à s'y retrouver ; la liasse, elle, ne voit que la catégorie de rattachement (« compte comme »). Une ligne du
// journal garde donc toujours une catégorie officielle (l.categorie), et en plus l'identifiant du nom choisi (l.perso).
// Dans une liste ou un bouton, une telle catégorie s'écrit « perso:P3 ». Module sans accès à l'écran.
import { CATEGORIES, CAT } from './categories.js';

export const PERSO_MAX = 40;
export const RE_PERSO = /^P\d{1,3}$/;
/** Catégories de rattachement possibles : recettes et dépenses courantes. Le fonds ALUR et les achats à amortir ont leurs propres règles. */
export const BASES = CATEGORIES.filter((c) => (c.type === 'produit' || c.type === 'charge') && c.id !== 'alur');
export const basePermise = (id) => BASES.some((c) => c.id === id);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

const trouver = (d, id) => (d?.categoriesPerso || []).find((p) => p.id === id) || null;
export const valeurPerso = (id) => `perso:${id}`;
/** Valeur d'une liste (« energie » ou « perso:P3 ») → { categorie, perso } ; categorie vide si elle n'existe pas. */
export function lireChoix(d, valeur) {
  const v = String(valeur ?? '');
  if (!v.startsWith('perso:')) return { categorie: CAT[v] ? v : '', perso: '' };
  const p = trouver(d, v.slice(6));
  return p ? { categorie: p.base, perso: p.id } : { categorie: '', perso: '' };
}
/** Catégorie officielle d'un choix, y compris « ignorer » et « loyers+charges », laissés tels quels. */
export const baseDe = (d, choix) => (String(choix ?? '').startsWith('perso:') ? lireChoix(d, choix).categorie : choix);
/** Nom à afficher pour une ligne du journal : celui de l'utilisateur, sinon celui de l'appli. */
export const nomCategorieLigne = (d, l) => (l.perso && trouver(d, l.perso)?.nom) || CAT[l.categorie]?.label || '';
export const nomChoix = (d, choix) => (choix === 'loyers+charges' ? 'Loyer + charges' : String(choix ?? '').startsWith('perso:') ? trouver(d, choix.slice(6))?.nom || '' : CAT[choix]?.label || '');
export const choixLigne = (d, l) => (l.perso && trouver(d, l.perso) ? valeurPerso(l.perso) : l.categorie || '');

/** Ajoute une catégorie. Renvoie { id } ou { erreur }. */
export function ajouterPerso(d, { nom, base }) {
  const n = String(nom || '').replace(/\s+/g, ' ').trim().slice(0, 60), L = d.categoriesPerso || [];
  if (n.length < 2) return { erreur: 'Donnez-lui un nom.' };
  if (!basePermise(base)) return { erreur: 'Choisissez à quoi elle correspond : la liasse en a besoin.' };
  if (L.some((p) => norm(p.nom) === norm(n)) || CATEGORIES.some((c) => norm(c.label) === norm(n))) return { erreur: `« ${n} » existe déjà.` };
  if (L.length >= PERSO_MAX) return { erreur: `${PERSO_MAX} catégories au plus.` };
  let k = 1;
  while (L.some((p) => p.id === `P${k}`)) k++;
  d.categoriesPerso = [...L, { id: `P${k}`, nom: n, base }];
  return { id: `P${k}` };
}
/** Retire une catégorie. Ses lignes restent, dans la catégorie de rattachement : la liasse ne change pas. */
export function supprimerPerso(d, id) {
  if (!trouver(d, id)) return 0;
  d.categoriesPerso = d.categoriesPerso.filter((p) => p.id !== id);
  d.habitudes = (d.habitudes || []).filter((h) => h.c !== valeurPerso(id));
  let n = 0;
  for (const l of d.journal) if (l.perso === id) { delete l.perso; n++; }
  return n;
}
/** Lecture d'un fichier : seules les catégories complètes et bien formées passent. */
export function normaliserPerso(liste, texte) {
  const vus = new Set(), noms = new Set();
  return liste.map((p) => ({ id: typeof p.id === 'string' && RE_PERSO.test(p.id) ? p.id : '', nom: texte(p.nom, 60).trim(), base: p.base }))
    .filter((p) => p.id && p.nom && basePermise(p.base) && !vus.has(p.id) && !noms.has(norm(p.nom)) && vus.add(p.id) && noms.add(norm(p.nom)));
}
