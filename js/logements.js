// Plusieurs logements meublés = une seule activité LMNP, donc un seul dossier et une seule liasse qui additionne tout
// (un « établissement » par logement). Chaque ligne du journal et chaque bien amorti est rattaché à un logement,
// pour pouvoir suivre chacun ; la liasse, elle, ne change pas.
import { CAT } from './categories.js';

export const MAX_LOGEMENTS = 20;

/** Libellé court d'un logement : son adresse, sinon « Logement n ». */
export function libelleLogement(d, id) {
  const i = (d.logements || []).findIndex((l) => l.id === id);
  if (i < 0) return 'Non attribué';
  const a = String(d.logements[i].adresse || '').trim();
  return a || `Logement ${i + 1}`;
}

/** Identifiant du logement d'une ligne ou d'un bien : s'il n'y a qu'un logement, tout lui revient. */
export function logementDe(d, x) {
  const L = d.logements || [];
  if (L.length <= 1) return L[0]?.id || '';
  return L.some((l) => l.id === x.logement) ? x.logement : '';
}

/**
 * Détail indicatif par logement (la liasse reste unique). Recettes et dépenses du journal de l'année, dotations aux
 * amortissements des biens. Les intérêts et l'assurance de l'emprunt, saisis à part, restent communs.
 */
export function detailParLogement(d, resultat) {
  const L = d.logements || [];
  const cles = [...L.map((l) => l.id), ''];
  const det = Object.fromEntries(cles.map((k) => [k, { id: k, libelle: k ? libelleLogement(d, k) : 'Non attribué', recettes: 0, depenses: 0, dotations: 0 }]));
  const an = String(d.annee);
  for (const l of d.journal) {
    if (typeof l.date !== 'string' || !l.date.startsWith(an)) continue;
    const c = CAT[l.categorie]; const m = Number(l.montant) || 0;
    if (!c || !m) continue;
    const k = logementDe(d, l);
    if (c.type === 'produit') det[k].recettes += m;
    else if (c.type === 'charge') det[k].depenses += m;
  }
  for (const im of resultat.immos || []) det[logementDe(d, im)].dotations += Number(im.dotation) || 0;
  const r = (x) => Math.round(x);
  return cles.map((k) => det[k]).filter((x) => x.id || x.recettes || x.depenses || x.dotations)
    .map((x) => ({ ...x, recettes: r(x.recettes), depenses: r(x.depenses), dotations: r(x.dotations), solde: r(x.recettes - x.depenses - x.dotations) }));
}

/** Nombre de lignes et de biens sans logement valable (seulement quand il y a plusieurs logements). */
export function nonAttribues(d) {
  const L = d.logements || [];
  if (L.length <= 1) return { lignes: 0, biens: 0 };
  const ok = new Set(L.map((l) => l.id));
  const an = String(d.annee);
  return {
    lignes: d.journal.filter((l) => typeof l.date === 'string' && l.date.startsWith(an) && !ok.has(l.logement)).length,
    biens: d.immos.filter((i) => !ok.has(i.logement)).length,
  };
}
