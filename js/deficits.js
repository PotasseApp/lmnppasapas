// Déficits LMNP (BIC non professionnels, art. 156 I-1° ter du CGI) suivis PAR ANNÉE D'ORIGINE.
// Règles : un déficit de l'année Y ne s'impute que sur les bénéfices de location meublée non professionnelle
// des 10 années suivantes (Y+1 à Y+10), les plus anciens d'abord ; au-delà, il est perdu.
// Fonctions pures, sans accès au navigateur : testées dans tests/deficits.test.mjs.

export const DUREE_REPORT = 10;
const cts = (x) => Math.round((Number(x) || 0) * 100);
const eur = (c) => c / 100;

/** Liste propre : années entières, montants positifs, une ligne par année, triée de la plus ancienne à la plus récente. */
export function nettoyerDeficits(liste, annee) {
  const parAnnee = new Map();
  for (const l of Array.isArray(liste) ? liste : []) {
    if (!l || typeof l !== 'object') continue;
    // Déficits déclarés en euros entiers sur la 2042-C-PRO : arrondi à l'euro (0,50 compte pour 1 €).
    const a = Number(l.annee), m = Math.round((Number(l.montant) || 0) + 1e-9) * 100;
    if (!Number.isInteger(a) || a < 1990 || a > 2100 || (annee && a >= annee) || !Number.isFinite(m) || !(m > 0) || m > 1e11) continue;
    parAnnee.set(a, (parAnnee.get(a) || 0) + m);
  }
  return [...parAnnee.entries()].sort((x, y) => x[0] - y[0]).map(([a, c]) => ({ annee: a, montant: eur(c) }));
}

/** Un déficit de l'année `origine` est-il encore utilisable sur l'exercice `annee` ? */
export const utilisable = (origine, annee) => origine >= annee - DUREE_REPORT && origine < annee;

/**
 * Imputation des déficits antérieurs sur le résultat de l'exercice.
 * @param {{annee:number, montant:number}[]} liste déficits restant au 1er janvier, par année d'origine
 * @param {number} annee exercice déclaré
 * @param {number} rf résultat fiscal de l'exercice (avant imputation des déficits antérieurs)
 * @returns {{ perimes, utilisables, totalUtilisable, impute, lignes, fin, totalFin }}
 *   lignes : par année d'origine encore utilisable { annee, avant, impute, reste }
 *   fin    : liste à reporter au 1er janvier suivant (restes encore utilisables l'an prochain + déficit de l'année)
 */
export function imputerDeficits(liste, annee, rf) {
  const propres = nettoyerDeficits(liste, annee);
  const perimes = propres.filter((l) => !utilisable(l.annee, annee));
  const utilisables = propres.filter((l) => utilisable(l.annee, annee));
  let dispo = Math.max(0, cts(rf));
  const lignes = utilisables.map((l) => {
    const avant = cts(l.montant);
    const impute = Math.min(avant, dispo);
    dispo -= impute;
    return { annee: l.annee, avant: eur(avant), impute: eur(impute), reste: eur(avant - impute) };
  });
  const impute = eur(lignes.reduce((s, l) => s + cts(l.impute), 0));
  const fin = lignes
    .filter((l) => cts(l.reste) > 0 && utilisable(l.annee, annee + 1))
    .map((l) => ({ annee: l.annee, montant: l.reste }));
  if (cts(rf) < 0) fin.push({ annee, montant: eur(-cts(rf)) });
  return {
    perimes, utilisables, lignes, fin, impute,
    totalUtilisable: eur(utilisables.reduce((s, l) => s + cts(l.montant), 0)),
    totalFin: eur(fin.reduce((s, l) => s + cts(l.montant), 0)),
    perdusFinAnnee: eur(lignes.filter((l) => cts(l.reste) > 0 && !utilisable(l.annee, annee + 1)).reduce((s, l) => s + cts(l.reste), 0)),
  };
}
