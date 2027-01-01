// Pense-bête : la liste de la personne, « à ne pas oublier » pour sa déclaration (taxe foncière, assurance, CFE…).
// Chaque point peut être rattaché à une catégorie : l'appli dit alors combien de lignes de l'année la concernent.
// Gardé dans le .lmnp ; les cases « fait » repartent à zéro l'année suivante. Fonctions pures : tests/pense-bete.test.mjs.
import { CAT } from './categories.js';
import { lireChoix } from './categories-perso.js';

export const PENSE_BETE_MAX = 60;
export const TEXTE_MAX = 200;
/** Exemples génériques, à garder, changer ou effacer : rien de propre à une personne. */
export const EXEMPLES = [
  ['Taxe foncière (avis de taxe foncière)', 'taxe_fonciere'],
  ['Assurance du logement : seulement la part du logement loué', 'pno'],
  ['Internet', 'internet'],
  ['Électricité et eau', 'energie'],
  ['Charges de copropriété : sans le fonds de travaux, qui ne se déduit pas', 'copro'],
  ['CFE (cotisation foncière des entreprises)', 'cfe'],
  ['Plateforme de location : la recette avant frais, les frais en dépense', 'honoraires'],
  ['Meubles achetés (surtout la première année) : achat amortissable si plus de 500 €', 'achat_amortissable'],
  ['Travaux et réparations', 'entretien'],
  ['Ménage entre deux locataires', 'entretien'],
  ['Frais de comptabilité', 'compta'],
  ['Assurance de l\'emprunt : elle se note à l\'étape 4, avec le prêt', ''],
  ['Trajets pour le logement (billets de train, par exemple)', 'autres_charges'],
  ['Recettes : pas besoin de justificatif pour les loyers', ''],
  ['Dépôt de garantie : ne pas l\'enregistrer, sauf la partie gardée', ''],
];

const posteValide = (d, p) => typeof p === 'string' && p !== '' && !!lireChoix(d, p).categorie && !!CAT[lireChoix(d, p).categorie];

/** Lit la liste d'un fichier : textes nettoyés, identifiants uniques, poste existant ou vide. */
export function normaliserPenseBete(brut, d) {
  const vus = new Set(), out = [];
  for (const x of Array.isArray(brut) ? brut.slice(0, PENSE_BETE_MAX) : []) {
    if (!x || typeof x !== 'object') continue;
    const texte = String(x.texte ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, TEXTE_MAX);
    let id = typeof x.id === 'string' && /^B\d{1,4}$/.test(x.id) && !vus.has(x.id) ? x.id : '';
    if (!id) { let k = 1; while (vus.has(`B${k}`) || (Array.isArray(brut) && brut.some((y) => y && y.id === `B${k}`))) k++; id = `B${k}`; }
    vus.add(id);
    out.push({ id, texte, poste: posteValide(d, x.poste) ? x.poste : '', fait: x.fait === true });
  }
  return out;
}

/** Nouvel identifiant libre. */
export function nouvelId(liste) {
  let k = 1;
  while (liste.some((x) => x.id === `B${k}`)) k++;
  return `B${k}`;
}

/** Lignes de l'année rattachées au poste du point : nombre et total. */
export function lignesDuPoste(d, poste) {
  if (!poste) return null;
  const { categorie, perso } = lireChoix(d, poste);
  const L = (d.journal || []).filter((l) => String(l.date || '').startsWith(String(d.annee)) && l.categorie === categorie && (!perso || l.perso === perso));
  return { n: L.length, total: Math.round(L.reduce((s, l) => s + (Number(l.montant) || 0), 0) * 100) / 100 };
}

/** Points pas encore cochés (le texte vide ne compte pas). */
export const restants = (d) => (d.penseBete || []).filter((x) => !x.fait && x.texte);

/** Année suivante : la même liste, rien de coché. */
export const penseBeteAnneeSuivante = (liste) => (liste || []).map((x) => ({ ...x, fait: false }));
