// Accord en nombre : pl(1, 'ligne', 'lignes') → « 1 ligne » ; pl(3, …) → « 3 lignes ».
export const pl = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;

/** Le prénom est-il déjà écrit dans le nom ? (« DURAND Camille » dans une seule case, comme avant la v0.32). Un nom d'un seul mot est un nom. */
const plat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const motsDe = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);

/** Nom sans le prénom : pour ranger un ancien dossier dans les deux cases. Le prénom n'est retiré qu'au début ou à la fin. */
export function nomSeul(nom, prenom) {
  const n = motsDe(nom), p = motsDe(prenom), pareil = (l) => plat(l.join(' ')) === plat(p.join(' '));
  if (!p.length || n.length <= p.length) return String(nom || '').trim();
  if (pareil(n.slice(-p.length))) return n.slice(0, -p.length).join(' ');
  if (pareil(n.slice(0, p.length))) return n.slice(p.length).join(' ');
  return n.join(' ');
}

/** « NOM Prénom » du loueur, pour la liasse et les quittances. */
export const nomLoueur = (bien) => [nomSeul(bien?.nom, bien?.prenom), String(bien?.prenom || '').trim()].filter(Boolean).join(' ');
