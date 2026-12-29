// « Voir la case » : pour un point à corriger, où l'appli emmène la personne et quelles cases elle met en évidence.
// Une cible : { etape, sel?: [sélecteurs], bien?: identifiant, logement?: identifiant, ouvrir?: 'reprise', vue?: écran }.
// Point sans case précise : seulement l'étape. Aucune donnée du dossier n'entre dans un sélecteur sans être protégée.
import { pieceManquante } from './pieces.js';
import { POSTES_BILAN } from './engine.js';
import { CAT } from './categories.js';
import { regles } from './millesimes/index.js';

const texte = (x) => String(x).replace(/["\\]/g, '\\$&').replace(/[\n\r\f]/g, ' ');
// Une adresse est en trois cases : on mène à la rue.
export const caseDe = (chemin) => (/(^bien\.domicile|\.adresse)$/.test(chemin) ? `[data-adresse="${texte(chemin)}"][data-part="rue"]` : `[data-bind="${texte(chemin)}"]`);
const cases = (etape, ...chemins) => ({ etape, sel: chemins.map(caseDe) });
const AJOUT_BIEN = { etape: 3, sel: ['#ajout-immo'] }, AJOUT_LIGNE = { etape: 5, sel: ['#ajout-journal'] };
const vide = (x) => x === null || x === undefined || x === '';

/** Case d'un bien en cause, d'après le problème signalé par le moteur. */
export function champDuBien(im) {
  const p = im.problemes?.[0] || '';
  if (/incomplète/.test(p)) return Number(im.valeur) ? 'miseEnService' : 'valeur';
  if (/durée/i.test(p) && !/cumul/i.test(p)) return 'duree';
  if (/sortie|Sorti|Vendu/.test(p)) return 'sortie';
  if (/Mise en service/.test(p)) return 'miseEnService';
  return /cumul/i.test(p) ? 'cumulDebut' : 'valeur';
}
const cibleBien = (im, champ) => (im ? { etape: 3, bien: im.id, sel: [caseDe(`immos#${im.id}.${champ}`)] } : AJOUT_BIEN);
const lignes = (L, champ) => (L.length ? cases(5, ...L.map((l) => `journal#${l.id}.${champ}`)) : AJOUT_LIGNE);

const FIXES = {
  'Statut de loueur professionnel': cases(1, 'foyer.autresRevenus'),
  'Location de courte durée': cases(1, 'bien.courteDuree'),
  'Type de location': cases(1, 'bien.courteDuree'),
  "Début d'activité": cases(1, 'bien.debutActivite'),
  'Comptabilité super-simplifiée': cases(1, 'optionSuperSimplifiee'),
  'Adresse de votre domicile': cases(1, 'bien.domicile'),
  'Service des impôts des entreprises': cases(1, 'bien.sie'),
  'Banque au 31 décembre': cases(2, 'cloture.dispo'),
  'Loyers à recevoir': cases(2, 'cloture.clients'),
  'Loyers à recevoir du 1er janvier': cases(2, 'cloture.clients'),
  'Caution au 31 décembre': cases(2, 'cloture.depot'),
  'Caution rendue': cases(4, 'emprunt.crdBanque'),
  'Caution ou prêt': cases(4, 'emprunt.aucun'),
  "Reprise : bilan d'ouverture équilibré": { etape: 2, sel: ['#etat-ouverture'] },
  'Déficits antérieurs à ventiler': { etape: 2, sel: ['[data-deficit]'] },
  'Reports de la période avant le réel': cases(2, 'reprise.ard'),
  'Logement absent des biens': AJOUT_BIEN,
  "Emprunt sans capital de départ": cases(4, 'emprunt.nouveau'),
  'Intérêts sans emprunt déclaré': cases(4, 'emprunt.nouveau'),
  'Prêt': cases(4, 'emprunt.aucun'),
  "Capital à rembourser l'an prochain": cases(4, 'foyer.rembN1'),
  'Capital restant dû': cases(4, 'emprunt.crdBanque'),
  'Loyers des 12 mois': AJOUT_LIGNE, 'Taxe foncière': AJOUT_LIGNE, CFE: AJOUT_LIGNE, 'Assurance propriétaire non occupant': AJOUT_LIGNE,
  "Saisie de l'année": { etape: 5, sel: ['.validation button'] },
};

/** Lignes en plusieurs exemplaires selon une clé (loyer du même mois, dépense identique). */
function doublons(L, cle) {
  const n = new Map();
  for (const l of L) n.set(cle(l), (n.get(cle(l)) || 0) + 1);
  return L.filter((l) => n.get(cle(l)) > 1);
}

/** Où corriger un point relevé par le moteur. r : résultat de calculer(d). */
export function cibleControle(c, d, r) {
  const t = c.titre, I = r.immos, J = r.lignes, avec = J.filter((l) => !vide(l.montant));
  if (typeof c.aller === 'string') return { vue: c.aller };
  if (t === "Liasse de l'an dernier") return d.reprise.premierReel === false ? cases(2, 'reprise.brut') : { etape: 2, ouvrir: 'reprise' };
  if (t === 'Emprunt sans capital de départ' && c.aller === 2) return cases(2, 'reprise.emprunt');
  if (FIXES[t]) return FIXES[t];
  const poste = POSTES_BILAN.find((p) => t === `${p.label} au 1er janvier`);
  if (poste) return cases(2, `cloture.${poste.cle}`);
  if (t === 'Montant négatif au bilan') { const P = POSTES_BILAN.filter((p) => c.detail.includes(p.label)); return P.length ? cases(2, ...P.map((p) => `cloture.${p.cle}`)) : { etape: 2 }; }
  // Étape 3 : le bien nommé dans le message, ouvert sur la bonne case.
  const cite = I.find((i) => c.detail.includes(`« ${i.designation || 'sans nom'} »`));
  if (t === 'Biens amortis') { const im = I.find((i) => i.problemes.length); return im ? cibleBien(im, champDuBien(im)) : AJOUT_BIEN; }
  if (t === 'Durée très longue' || t === "Durée d'un logement") return cibleBien(cite, 'duree');
  if (t === "Cumul d'amortissement inhabituel") return cibleBien(cite, 'cumulDebut');
  if (t === 'Amortissement avant la location') return cibleBien(cite, 'miseEnService');
  if (t === 'Part du terrain') { const T = I.filter((i) => i.poste === 'terrains'); return T.length && c.detail.startsWith('Le terrain représente') ? cibleBien(T[0], 'valeur') : AJOUT_BIEN; }
  if (t === 'Reprise : valeur des biens' || t === 'Reprise : amortissements cumulés') return Number(d.reprise.brut) > 0 ? { etape: 3, sel: ['#total-biens'] } : cases(2, t.endsWith('biens') ? 'reprise.brut' : 'reprise.amort');
  if (t === 'Achats amortissables reportés') return c.etape === 5 ? AJOUT_LIGNE : AJOUT_BIEN;
  if (t === "Échéances de l'emprunt") return cases(4, ...d.emprunt.mois.map((m, i) => (vide(m.capital) ? `emprunt.mois.${i}.capital` : '')).filter(Boolean));
  // Étape 5 : les lignes en cause.
  const ok = new Set(d.logements.map((l) => l.id));
  if (t === 'Logement de chaque ligne') return c.etape === 3 ? cibleBien(I.find((i) => !ok.has(i.logement)), 'logement') : lignes(J.filter((l) => !ok.has(l.logement)), 'logement');
  if (t === 'Lignes sans catégorie') return lignes(avec.filter((l) => !CAT[l.categorie]), 'categorie');
  if (t === 'Lignes sans date valable') return lignes(avec.filter((l) => !l.d), 'date');
  if (t === "Dates hors de l'année") return lignes(J.filter((l) => l.d && !l.dansExercice), 'date');
  if (t === 'Montants illisibles') return lignes(avec.filter((l) => !l.montantLisible), 'montant');
  if (t === 'Montants à compléter') return lignes(J.filter((l) => l.categorie && vide(l.montant) && (!l.d || l.dansExercice)), 'montant');
  if (t === 'Montants négatifs') return lignes(J.filter((l) => Number(l.montant) < 0 && l.categorie !== 'depot_garantie'), 'montant');
  if (t === 'Total négatif') return lignes(J.filter((l) => l.dansExercice && Number(l.montant) < 0 && c.detail.includes(`« ${CAT[l.categorie]?.label} »`)), 'montant');
  if (t.startsWith('Petit équipement de plus de')) return lignes(J.filter((l) => l.dansExercice && l.categorie === 'petit_equipement' && Number(l.montant) > regles(d.annee).seuils.immo), 'categorie');
  if (t === 'Dépense en double ?') return lignes(doublons(J.filter((l) => l.dansExercice && CAT[l.categorie]?.type === 'charge' && Number(l.montant) > 0), (l) => [l.date, l.categorie, Number(l.montant), String(l.libelle || '').trim().toLowerCase(), l.logement || ''].join('|')), 'libelle');
  if (t === 'Deux loyers le même mois') return lignes(doublons(J.filter((l) => l.dansExercice && l.categorie === 'loyers' && Number(l.montant) > 0), (l) => `${d.logements.length > 1 ? l.logement || '' : ''}|${typeof l.mois === 'string' ? l.mois : String(l.date).slice(0, 7)}`), 'date');
  if (t === 'Justificatifs') { const L = avec.filter(pieceManquante); return L.length ? { etape: 5, sel: L.map((l) => `[data-action="j-preparer"][data-ligne="${texte(l.id)}"]`) } : AJOUT_LIGNE; }
  return { etape: typeof c.aller === 'number' ? c.aller : c.etape };
}
export { cases };
