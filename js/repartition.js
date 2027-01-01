// Relevé importé : une opération répartie entre plusieurs postes (ex. une facture d'énergie et d'internet, un virement loyer + autre).
// Fonctions pures, testées dans tests/repartition.test.mjs. Les montants sont « vus de la banque » en valeur absolue : leur
// somme doit faire, au centime, le montant de l'opération.
import { CAT } from './categories.js';
import { baseDe } from './categories-perso.js';

export const PARTS_MAX = 8;
const cts = (x) => Math.round(Number(x) * 100);
const permise = (d, c) => { const b = baseDe(d, c); return !!CAT[b] && !['alur_utilise', 'depot_garantie'].includes(b); };

/** Ce qui reste à répartir, en euros (0 quand tout tombe juste ; négatif si on a dépassé). */
export function resteARepartir(parts, total) {
  const somme = parts.reduce((s, p) => s + (Number.isFinite(p.m) ? cts(p.m) : 0), 0);
  return (cts(Math.abs(total)) - somme) / 100;
}

/** Contrôle complet avant d'accepter une répartition. */
export function verifierRepartition(parts, total, dossier) {
  const erreurs = [];
  if (!Array.isArray(parts) || parts.length < 2) erreurs.push('Il faut au moins deux postes pour répartir.');
  else if (parts.length > PARTS_MAX) erreurs.push(`${PARTS_MAX} postes au plus.`);
  (parts || []).forEach((p, i) => {
    if (!p.c || !permise(dossier, p.c)) erreurs.push(`Ligne ${i + 1} : choisissez un poste.`);
    if (!(Number.isFinite(p.m) && cts(p.m) > 0)) erreurs.push(`Ligne ${i + 1} : écrivez un montant plus grand que zéro.`);
  });
  const reste = resteARepartir(parts || [], total);
  if (cts(reste) > 0) erreurs.push(`Il reste ${reste.toFixed(2).replace('.', ',')} € à répartir.`);
  if (cts(reste) < 0) erreurs.push(`Les montants dépassent l'opération de ${(-reste).toFixed(2).replace('.', ',')} €.`);
  return { ok: !erreurs.length, erreurs, reste };
}

/**
 * Après une saisie à la main dans la ligne i : une autre ligne prend ce qui reste (voir plus bas laquelle).
 * touches : indices des lignes dont le montant a été écrit à la main. Renvoie une nouvelle liste.
 */
export function deduire(parts, total, i, touches = []) {
  const out = parts.map((p) => ({ ...p }));
  // La case qui prend le reste : la dernière pas encore remplie à la main ; si toutes l'ont été, la dernière autre que i
  // (avec deux postes : toujours l'autre). Corriger un montant change donc toujours un autre montant.
  const autres = out.map((_, k) => k).filter((k) => k !== i), libres = autres.filter((k) => !touches.includes(k));
  const j = libres.length ? libres[libres.length - 1] : autres.length ? autres[autres.length - 1] : -1;
  if (j < 0) return out;
  const somme = out.reduce((s, p, k) => s + (k === j || !Number.isFinite(p.m) ? 0 : cts(p.m)), 0);
  out[j].m = Math.max(0, cts(Math.abs(total)) - somme) / 100;
  return out;
}

/** Répartition retenue (montants fixes) qui tombe juste pour ce montant : utilisable telle quelle. */
export const tombeJuste = (parts, total) => Array.isArray(parts) && parts.length >= 2 && cts(resteARepartir(parts, total)) === 0;

/** Nettoie une répartition lue dans un fichier (.lmnp) : null si elle n'est pas utilisable. */
export function repartitionPropre(r, dossier) {
  if (!Array.isArray(r) || r.length < 2 || r.length > PARTS_MAX) return null;
  const out = r.map((p) => ({ c: typeof p?.c === 'string' ? p.c : '', m: Number(p?.m) }));
  return out.every((p) => permise(dossier, p.c) && Number.isFinite(p.m) && cts(p.m) > 0 && Math.abs(p.m) < 1e9) ? out.map((p) => ({ c: p.c, m: cts(p.m) / 100 })) : null;
}
