// Création des loyers de l'année en une fois (option de « Nouvelle ligne » : Recette › Loyer › Tous les mois).
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/**
 * Ajoute au journal un loyer (et ses charges, s'il y en a) pour chaque mois, de `debut` à décembre.
 * Les mois qui ont déjà un loyer ne sont pas recréés. Renvoie le nombre de mois ajoutés.
 * @param {object} d dossier
 * @param {{hc:number, ch?:number, jour?:number, debut?:number, uid:()=>string}} o
 */
export function creerLoyersAnnee(d, { hc, ch = 0, jour = 5, debut = 1, uid, logement = '' }) {
  if (typeof hc !== 'number' || !Number.isFinite(hc) || hc <= 0) throw new Error('loyer');
  const j = Math.min(28, Math.max(1, Math.trunc(Number(jour)) || 1));
  const m0 = Math.min(12, Math.max(1, Math.trunc(Number(debut)) || 1));
  const charges = typeof ch === 'number' && Number.isFinite(ch) && ch > 0 ? ch : 0;
  const an = String(d.annee);
  const dejaFaits = new Set(d.journal
    // Un mois déjà saisi POUR CE LOGEMENT n'est pas recréé (plusieurs logements : un loyer chacun).
    .filter((l) => l.categorie === 'loyers' && typeof l.date === 'string' && l.date.startsWith(an) && (!logement || (l.logement || '') === logement))
    .map((l) => Number(l.date.slice(5, 7))));
  let n = 0;
  for (let m = m0; m <= 12; m++) {
    if (dejaFaits.has(m)) continue;
    const date = `${an}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
    d.journal.push({ id: uid(), date, libelle: `Loyer — ${MOIS[m - 1]} ${an}`, categorie: 'loyers', montant: hc, justificatif: '', remarque: '', logement });
    if (charges) d.journal.push({ id: uid(), date, libelle: `Charges — ${MOIS[m - 1]} ${an}`, categorie: 'charges_refact', montant: charges, justificatif: '', remarque: '', logement });
    n++;
  }
  return n;
}

/** Nombre de mois que créerait `creerLoyersAnnee` (pour le libellé du bouton). */
export function moisACreer(d, debut = 1) {
  const an = String(d.annee);
  const deja = new Set(d.journal.filter((l) => l.categorie === 'loyers' && typeof l.date === 'string' && l.date.startsWith(an)).map((l) => Number(l.date.slice(5, 7))));
  let n = 0;
  for (let m = Math.min(12, Math.max(1, debut)); m <= 12; m++) if (!deja.has(m)) n++;
  return n;
}
