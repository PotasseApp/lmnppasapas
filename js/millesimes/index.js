// Règles fiscales par année (« millésimes ») : un fichier par année, gelé, choisi selon l'année du dossier.
// Le moteur (js/engine.js) et les vues lisent les seuils, les numéros de cases et les codes de la déclaration de
// revenus par regles(dossier.annee), jamais en dur.
//
// Choix de la table pour l'année A :
//   - une table A existe : elle est appliquée (approximatif: false) ;
//   - A est postérieure à la dernière table : la dernière est appliquée, marquée approximatif: true ; le moteur
//     ajoute alors à l'étape 6 un contrôle « à vérifier » (règles de l'année précédente utilisées) ;
//   - A est antérieure à la première table : la première est appliquée, sans marque (c'est ce que faisait l'appli
//     avant les millésimes ; le rejeu des liasses 2024 et 2025 déposées le confirme) ;
//   - année illisible : la dernière table, marquée approximatif: true.
//
// Sécurité : les tables sont gelées en profondeur au chargement ; aucune règle n'est lue d'un fichier .lmnp.
//
// Nouveau millésime : copier la dernière table (ex. 2026.js → 2027.js), la relire ligne à ligne contre les formulaires
// et la notice de l'année, l'ajouter à TABLES ci-dessous et à FICHIERS dans sw.js. À relire aussi à cette occasion
// (textes d'aide qui citent une case ou un seuil sans passer par la table) : js/app.js (étape 2 : cases de la liasse
// N−1 et codes 5G… de la déclaration N−1 ; étape 4 : case 195 ; étape 3 : « 500 € »), js/emprunt-collage.js et
// js/emprunt-fenetre.js (case 195), js/fec.js (cases citées dans les contrôles du FEC), js/categories.js et
// js/nouvelle-ligne.js (« 500 € », « 23 000 € »), et le gabarit des formulaires PDF (js/vues/formulaires.js : lignes
// et libellés des formulaires ; les numéros viennent d'ici).
import T2026 from './2026.js';

function gelerProfond(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) gelerProfond(v);
  }
  return o;
}

/** Tables disponibles, de la plus ancienne à la plus récente. */
export const TABLES = gelerProfond([T2026]);

const ANNEES = TABLES.map((t) => t.millesime);
const cache = new Map();

/**
 * Règles applicables à un dossier de l'année `annee`.
 * @returns {object} table gelée + { anneeDemandee, approximatif }
 */
export function regles(annee) {
  const a = Number.isInteger(annee) ? annee : null;
  if (a !== null && cache.has(a)) return cache.get(a);
  let table, approximatif;
  if (a === null) { table = TABLES[TABLES.length - 1]; approximatif = true; }
  else if (ANNEES.includes(a)) { table = TABLES[ANNEES.indexOf(a)]; approximatif = false; }
  else if (a > ANNEES[ANNEES.length - 1]) { table = TABLES[TABLES.length - 1]; approximatif = true; }
  else if (a < ANNEES[0]) { table = TABLES[0]; approximatif = false; }
  else { table = TABLES.filter((t) => t.millesime < a).pop(); approximatif = true; }   // trou entre deux tables
  const r = Object.freeze({ ...table, anneeDemandee: a, approximatif });
  if (a !== null) cache.set(a, r);
  return r;
}
