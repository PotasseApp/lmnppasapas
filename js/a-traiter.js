// « Justificatifs à traiter » : pour chaque fichier déposé (ou choisi), trouver la ligne du journal qui lui correspond.
// Partie pure, sans aucune API du navigateur : elle se teste sous Node (tests/a-traiter.test.mjs).
// Règle : l'appli PROPOSE, la personne confirme. Même une proposition « sûre » n'est rattachée qu'après son clic ;
// une proposition incertaine n'est jamais cochée d'avance.
//
// Ce qui est lu :
//   - le nom du fichier : montant (« 120,50 », « 120€ »), date (« 2026-03-04 », « 04-03-2026 », « IMG_20260304 »,
//     « mars 2026 »), mots (« plombier », « EDF ») ;
//   - le texte d'un PDF, s'il en a un (lu dans le navigateur par js/a-traiter-fenetre.js) : montants, dates, mots.
// Ce qui est comparé : le montant de la ligne (au centime), sa date, les mots de son libellé et de sa catégorie.

import { verifierFichier, aUnFichier } from './justificatifs.js';
import { CAT } from './categories.js';

export const NOM_TRAVAIL = 'LMNP pas à pas';
export const NOM_A_TRAITER = 'Justificatifs à traiter';
export const NOM_MODE_EMPLOI = 'Mode d’emploi.txt';
export const MAX_FICHIERS = 200;
export const SEUIL_SUR = 60, SEUIL_PROPOSE = 15, ECART_SUR = 20;

const LONGUEUR_NOM = 200, LONGUEUR_TEXTE = 30000, MAX_MOTS_TEXTE = 4000, MAX_DATES = 60, MAX_MONTANTS = 400;

// ---------------------------------------------------------------- mots

/** Minuscules, sans accents ni ligatures : « Électricité » → « electricite ». */
export function sansAccents(s) {
  return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').toLowerCase();
}

// Mots qui ne disent rien de la ligne : « facture », « scan », « img », les petits mots, les mois (lus comme dates).
const VIDES = new Set(('facture factures fact fac fa invoice invoices recu recus reçu scan scans scanne numerisation img image images photo photos pdf jpg jpeg png heic heif webp gif tif tiff '
  + 'doc docs document documents copie copy avis releve de du des la le les et ou pour par sur en au aux un une mon ma mes ton ta tes son sa ses nos vos notre votre '
  + 'no num numero ref reference www com fr net org whatsapp screenshot capture ecran dsc dcim pxl mvimg justificatif justificatifs justif piece pieces cmd commande '
  + 'final version v1 v2 v3 nouveau nouvelle new bis ter the and of client clients date montant total ttc ht tva eur euro euros page pages '
  + 'janvier fevrier fev mars avril avr mai juin juillet juil aout septembre sept octobre oct novembre nov decembre dec').split(' '));

/** « taxes » → « taxe » : un pluriel ne doit pas empêcher la comparaison. */
const singulier = (m) => (m.length > 3 && /[sx]$/.test(m) ? m.slice(0, -1) : m);

/** Mots utiles d'un texte (3 lettres au moins, pas un nombre, pas un mot vide), sans doublon, dans l'ordre. */
export function mots(texte, max = 50) {
  const out = [];
  const vus = new Set();
  for (const brut of sansAccents(texte).split(/[^a-z0-9]+/)) {
    if (brut.length < 3 || /^\d+$/.test(brut) || VIDES.has(brut)) continue;
    if (/\d/.test(brut) && /[a-z]/.test(brut) && brut.length > 12) continue;   // référence du genre « f2026a0012345 »
    const m = singulier(brut);
    if (vus.has(m)) continue;
    vus.add(m); out.push(m);
    if (out.length >= max) break;
  }
  return out;
}

/** Clé de comparaison d'un mot : le mot entier s'il est court, ses 5 premières lettres sinon (« plombier » ≈ « plomberie »). */
const cle = (m) => (m.length >= 5 ? m.slice(0, 5) : m);

// ---------------------------------------------------------------- dates

const MOIS = [['janvier', 'janv', 'jan'], ['fevrier', 'fevr', 'fev'], ['mars', 'mar'], ['avril', 'avr'], ['mai'], ['juin'], ['juillet', 'juil'], ['aout'], ['septembre', 'sept', 'sep'], ['octobre', 'oct'], ['novembre', 'nov'], ['decembre', 'dec']];
const MOIS_DE = new Map(MOIS.flatMap((noms, i) => noms.map((n) => [n, i + 1])));
const NOMS_MOIS = MOIS.flat().sort((a, b) => b.length - a.length).join('|');
const p2 = (n) => String(n).padStart(2, '0');

/** Date ISO si le jour existe vraiment, sinon null. Années 2000 à 2100 seulement. */
export function isoValide(a, m, j) {
  if (!(a >= 2000 && a <= 2100 && m >= 1 && m <= 12 && j >= 1 && j <= 31)) return null;
  const d = new Date(Date.UTC(a, m - 1, j));
  return d.getUTCMonth() === m - 1 && d.getUTCDate() === j ? `${a}-${p2(m)}-${p2(j)}` : null;
}
const an2 = (s) => (s.length === 2 ? 2000 + Number(s) : Number(s));

// Expressions sans répétition imbriquée : temps de lecture linéaire, même sur un nom ou un texte piégé.
const RE_AMJ = /(?<!\d)(20\d{2})[-_. ]?(0[1-9]|1[0-2])[-_. ]?(0[1-9]|[12]\d|3[01])(?!\d)/g;          // 2026-03-04, 20260304
const RE_JMA = /(?<!\d)(0?[1-9]|[12]\d|3[01])[-_. /](0?[1-9]|1[0-2])[-_. /](20\d{2}|\d{2})(?!\d)/g;   // 04-03-2026, 4.3.26
const RE_J_MOIS_A = new RegExp(`(?<![a-z0-9])(0?[1-9]|[12]\\d|3[01])(?:er)?[ _.-]?(${NOMS_MOIS})\\.?[ _.-]?(20\\d{2})?(?![a-z0-9])`, 'g');   // 4 mars 2026
const RE_MOIS_A = new RegExp(`(?<![a-z0-9])(${NOMS_MOIS})\\.?[ _.-]?(20\\d{2})?(?![a-z0-9])`, 'g');         // mars 2026, mars
const RE_AM = /(?<!\d)(20\d{2})[-_. ](0[1-9]|1[0-2])(?![\d])/g;                                          // 2026-03
const RE_MA = /(?<![\d])(0[1-9]|1[0-2])[-_. ](20\d{2})(?!\d)/g;                                          // 03-2026

/**
 * Dates lues dans un texte déjà sans accents. Renvoie { jours: [iso], mois: ['2026-03'], reste } :
 * reste = le texte sans les dates (pour ne pas lire « 04.03 » comme un montant).
 * annee : année de l'exercice, pour un mois écrit sans année (« facture mars »).
 */
export function lireDates(t, annee = null) {
  const jours = [], mois = [];
  const ajouterJour = (d) => { if (d && !jours.includes(d) && jours.length < MAX_DATES) jours.push(d); };
  const ajouterMois = (m) => { if (m && !mois.includes(m) && mois.length < MAX_DATES) mois.push(m); };
  let reste = String(t);
  reste = reste.replace(RE_AMJ, (x, a, m, j) => { const d = isoValide(Number(a), Number(m), Number(j)); if (d) { ajouterJour(d); return ' '; } return x; });
  reste = reste.replace(RE_JMA, (x, j, m, a) => { const d = isoValide(an2(a), Number(m), Number(j)); if (d) { ajouterJour(d); return ' '; } return x; });
  reste = reste.replace(RE_J_MOIS_A, (x, j, nom, a) => {
    const m = MOIS_DE.get(nom), an = a ? Number(a) : annee;
    const d = an ? isoValide(an, m, Number(j)) : null;
    if (d) { ajouterJour(d); return ' '; }
    return x;
  });
  reste = reste.replace(RE_MOIS_A, (x, nom, a) => {
    // « mar » et « dec » seuls sont trop courts pour être sûrs (« mardi », « décor ») : il leur faut une année.
    if (!a && nom.length < 4 && nom !== 'mai') return x;
    const an = a ? Number(a) : annee;
    if (!an) return x;
    ajouterMois(`${an}-${p2(MOIS_DE.get(nom))}`);
    return ' ';
  });
  reste = reste.replace(RE_AM, (x, a, m) => { ajouterMois(`${a}-${m}`); return ' '; });
  reste = reste.replace(RE_MA, (x, m, a) => { ajouterMois(`${a}-${m}`); return ' '; });
  return { jours, mois, reste };
}

// ---------------------------------------------------------------- montants

const RE_DECIMAL = /(?<![\d.,])(\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d{1,7})[,.](\d{2})(?![\d])/g;      // 1 234,56 - 120.50
const RE_EUROS = /(?<![\d.,])(\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d{1,7})[ \u00a0\u202f]?(?:€|eur(?:os?)?\b|e(?![a-z]))/g;   // 120€, 120 eur, 120e
const RE_ENTIER = /(?<![\d.,])(\d{1,6})(?![\d])/g;

const centimes = (ent, dec = '00') => Number(String(ent).replace(/[ .\u00a0\u202f]/g, '')) * 100 + Number(dec);

/**
 * Montants d'un texte sans dates (voir lireDates). Renvoie { surs: [centimes], faibles: [centimes] } :
 * sûrs = écrits avec des centimes ou suivis de « € » ; faibles = nombres entiers seuls (« facture 120 »).
 * Une année (2000-2100) seule n'est jamais un montant.
 */
export function lireMontants(t) {
  const surs = [], faibles = [];
  let reste = String(t);
  const garder = (liste, c) => { if (c > 0 && Number.isFinite(c) && !liste.includes(c) && liste.length < MAX_MONTANTS) liste.push(c); };
  reste = reste.replace(RE_DECIMAL, (x, ent, dec) => {
    garder(surs, centimes(ent, dec));
    // « facture 12 345,00 » : 12 345 € ou « n° 12 » puis 345 € ? Les deux lectures sont gardées.
    const groupes = ent.split(/[ \u00a0\u202f]/);
    if (groupes.length > 1) garder(surs, centimes(groupes.at(-1), dec));
    return ' ';
  });
  reste = reste.replace(RE_EUROS, (x, ent) => { garder(surs, centimes(ent)); return ' '; });
  for (const m of reste.matchAll(RE_ENTIER)) {
    const n = Number(m[1]);
    if (n >= 2000 && n <= 2100) continue;
    garder(faibles, n * 100);
  }
  return { surs, faibles: faibles.filter((c) => !surs.includes(c)) };
}

// ---------------------------------------------------------------- lecture d'un fichier

/**
 * Ce que dit le nom d'un fichier : { montants, dates, mots }. N'utilise que le nom, sans son extension.
 * « 2026-03-04 Plombier 120,50€.pdf » → montant 12050 (sûr), jour 2026-03-04, mot « plombier ».
 */
export function lireNom(nom, annee = null) {
  let t = sansAccents(String(nom ?? '').slice(0, LONGUEUR_NOM)).replace(/\.[a-z0-9]{1,5}$/, '').replace(/[\u0000-\u001f]/g, ' ');
  t = t.replace(/\((\d{1,3})\)\s*$/, ' ').replace(/\s-\scopie(\s\(\d+\))?$/, ' ');   // « facture (2) », « facture - Copie »
  const dates = lireDates(t, annee);
  const montants = lireMontants(dates.reste);
  return { montants, dates: { jours: dates.jours, mois: dates.mois }, mots: mots(dates.reste.replace(/\d+/g, ' ')) };
}

/** Ce que dit le texte d'un PDF (ses premières pages) : mêmes rubriques que lireNom, montants sûrs seulement. */
export function lireTexte(texte, annee = null) {
  const t = sansAccents(String(texte ?? '').slice(0, LONGUEUR_TEXTE)).replace(/[\u0000-\u001f]/g, ' ');
  const dates = lireDates(t, annee);
  const montants = lireMontants(dates.reste);
  return { montants: { surs: montants.surs, faibles: [] }, dates: { jours: dates.jours, mois: dates.mois }, mots: mots(dates.reste.replace(/\d+/g, ' '), MAX_MOTS_TEXTE) };
}

// ---------------------------------------------------------------- comparaison à une ligne

const JOUR = 86400000;
const ecartJours = (a, b) => Math.round(Math.abs(Date.parse(a) - Date.parse(b)) / JOUR);
const euros = (c) => `${new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(c / 100)}\u00a0€`;
const dateFr = (d) => d.split('-').reverse().join('/');
const NOMS_MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const moisFr = (am) => `${NOMS_MOIS_FR[Number(am.slice(5, 7)) - 1]} ${am.slice(0, 4)}`;

/** Points donnés par une date lue, selon l'écart avec la date de la ligne. */
function pointsDate(jours, mois, dateLigne, poids) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateLigne || '')) return null;
  let mieux = null;
  for (const j of jours) {
    const e = ecartJours(j, dateLigne);
    const p = e === 0 ? 30 : e <= 3 ? 22 : e <= 10 ? 15 : e <= 31 ? 6 : 0;
    if (p && (!mieux || p > mieux.points)) mieux = { points: p, texte: e === 0 ? `même date (${dateFr(j)})` : `date proche (${dateFr(j)}, ${e} jour${e > 1 ? 's' : ''} d’écart)` };
  }
  for (const m of mois) {
    if (m === dateLigne.slice(0, 7) && (!mieux || 15 > mieux.points)) mieux = { points: 15, texte: `même mois (${moisFr(m)})` };
  }
  if (!mieux) return null;
  return { points: Math.round(mieux.points * poids), texte: mieux.texte };
}

/** Mots de la ligne (libellé, remarque) et de sa catégorie, préparés une fois. */
function motsLigne(l) {
  const lib = mots(`${l.libelle || ''} ${l.remarque || ''}`, 30);
  const cat = mots(CAT[l.categorie]?.label || '', 10).filter((m) => !lib.includes(m));
  return { lib, cat };
}

/**
 * Note une ligne pour un fichier. lu = { nom: lireNom(...), texte: lireTexte(...) | null }.
 * Renvoie { points, raisons: [texte], montant: bool, date: bool, mot: bool }.
 */
export function noter(lu, l, prep = motsLigne(l)) {
  const raisons = [];
  let points = 0, montant = false, date = false, mot = false;
  const c = typeof l.montant === 'number' && Number.isFinite(l.montant) ? Math.round(Math.abs(l.montant) * 100) : 0;
  if (c > 0) {
    if (lu.nom.montants.surs.includes(c)) { points += 45; montant = true; raisons.push(`même montant (${euros(c)}) dans le nom`); }
    else if (lu.texte && lu.texte.montants.surs.includes(c)) { points += 40; montant = true; raisons.push(`montant ${euros(c)} trouvé dans le PDF`); }
    else if (lu.nom.montants.faibles.includes(c)) { points += 25; montant = true; raisons.push(`le nombre ${c / 100} du nom est le montant de la ligne`); }
  }
  const dn = pointsDate(lu.nom.dates.jours, lu.nom.dates.mois, l.date, 1);
  const dt = lu.texte ? pointsDate(lu.texte.dates.jours, lu.texte.dates.mois, l.date, 0.6) : null;
  const d = dn && (!dt || dn.points >= dt.points) ? dn : dt;
  if (d) { points += d.points; date = d.points >= 9; raisons.push(d === dt ? `${d.texte} dans le PDF` : d.texte); }
  else if (/^\d{4}-\d{2}-\d{2}$/.test(l.date || '') && (lu.nom.dates.jours.length || lu.nom.dates.mois.length)) points -= 15;   // le nom donne une autre date : ce n'est sans doute pas cette ligne
  // Mots : ceux du nom comptent plus que ceux du texte (un PDF contient beaucoup de mots).
  const cleNom = new Set(lu.nom.mots.map(cle));
  const vusNom = prep.lib.filter((m) => cleNom.has(cle(m)));
  if (vusNom.length) { points += Math.min(30, 15 * vusNom.length); mot = true; raisons.push(`${vusNom.length > 1 ? 'mots' : 'mot'} du libellé : ${vusNom.map((m) => `« ${m} »`).join(', ')}`); }
  if (lu.texte) {
    const cleTexte = new Set(lu.texte.mots.map(cle));
    const vusTexte = prep.lib.filter((m) => !vusNom.includes(m) && cleTexte.has(cle(m)));
    if (vusTexte.length) { points += Math.min(16, 8 * vusTexte.length); mot = true; raisons.push(`${vusTexte.length > 1 ? 'mots' : 'mot'} du libellé dans le PDF : ${vusTexte.map((m) => `« ${m} »`).join(', ')}`); }
  }
  const vusCat = prep.cat.filter((m) => cleNom.has(cle(m)));
  if (vusCat.length) { points += 8; raisons.push(`catégorie : « ${vusCat[0]} »`); }
  return { points, raisons, montant, date, mot };
}

// ---------------------------------------------------------------- doublons

/** Nom comparable : sans accents, sans « (2) », « - Copie », « copie de », sans extension ni espaces en trop. */
export function nomComparable(nom) {
  return sansAccents(nom).replace(/\.[a-z0-9]{1,5}$/, '').replace(/^copie de /, '').replace(/( ?\(\d{1,3}\)| - copie( \(\d{1,3}\))?)+$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Pour chaque fichier, l'indice du premier fichier identique (même nom comparable et même taille), ou -1. */
export function doublons(fichiers) {
  const vus = new Map();
  return fichiers.map((f, i) => {
    const k = `${nomComparable(f.name)}|${f.size}`;
    if (vus.has(k)) return vus.get(k);
    vus.set(k, i);
    return -1;
  });
}

// ---------------------------------------------------------------- propositions

/** Lignes que l'on peut rattacher : celles de l'exercice (ou sans date). */
export function lignesExercice(dossier) {
  const an = String(dossier.annee);
  return (dossier.journal || []).filter((l) => !l.date || String(l.date).startsWith(an));
}

/**
 * Propose une ligne pour chaque fichier.
 * fichiers : [{ name, size, type }] ; textes : tableau parallèle (texte du PDF, ou null).
 * Renvoie une liste, dans l'ordre des fichiers, de
 *   { i, nom, erreur, doublonDe, statut, candidats: [{ id, points, raisons, deja }], choix, coche, note }
 * statut : 'sur' (montant + date ou mot, nettement devant : proposé et coché), 'verifier' (proposé, PAS coché),
 * 'aucun' (aucune ligne ne ressemble : à choisir à la main), 'ignore' (ni PDF ni image, vide, trop gros), 'doublon'.
 * Une ligne qui a déjà un justificatif n'est jamais proposée d'office ; deux fichiers ne reçoivent jamais la même ligne.
 */
export function proposer(fichiers, dossier, textes = []) {
  const annee = Number(dossier.annee) || null;
  const lignes = lignesExercice(dossier);
  const preps = new Map(lignes.map((l) => [l.id, motsLigne(l)]));
  const dates = new Map(lignes.map((l) => [l.id, String(l.date || '9999')]));
  const dbl = doublons(fichiers);
  const res = fichiers.map((f, i) => {
    const base = { i, nom: String(f.name || ''), erreur: null, doublonDe: -1, statut: 'aucun', candidats: [], choix: null, coche: false, note: '' };
    const err = verifierFichier(f);
    if (err) return { ...base, statut: 'ignore', erreur: err, note: err };
    if (dbl[i] >= 0) return { ...base, statut: 'doublon', doublonDe: dbl[i], note: `Même nom et même taille que « ${fichiers[dbl[i]].name} » : c’est sans doute le même document. Il n’est pas rattaché.` };
    const lu = { nom: lireNom(f.name, annee), texte: textes[i] ? lireTexte(textes[i], annee) : null };
    const candidats = lignes.map((l) => ({ id: l.id, deja: aUnFichier(l), ...noter(lu, l, preps.get(l.id)) }))
      .filter((c) => c.points >= SEUIL_PROPOSE)
      .sort((a, b) => b.points - a.points || dates.get(a.id).localeCompare(dates.get(b.id)));
    return { ...base, candidats: candidats.slice(0, 5), tous: candidats };
  });

  // Attribution : les meilleures paires d'abord ; une ligne ne va qu'à un fichier ; jamais une ligne déjà justifiée.
  const paires = [];
  for (const r of res) for (const c of r.tous || []) if (!c.deja) paires.push([r, c]);
  paires.sort((a, b) => b[1].points - a[1].points || a[0].i - b[0].i);
  const prises = new Map();
  for (const [r, c] of paires) {
    if (r.choix || prises.has(c.id)) continue;
    r.choix = c.id; prises.set(c.id, r);
  }
  for (const r of res) {
    if (r.statut === 'ignore' || r.statut === 'doublon') continue;
    const libres = (r.tous || []).filter((c) => !c.deja);
    const meilleur = libres[0], second = libres[1];
    const choisi = libres.find((c) => c.id === r.choix);
    const egales = choisi ? libres.filter((c) => c.points === choisi.points).length : 0;
    if (choisi && egales > 1) {
      // Plusieurs lignes ressemblent autant (12 loyers du même montant) : l'appli ne choisit pas au hasard.
      prises.delete(choisi.id);
      r.choix = null;
      r.statut = 'aucun';
      r.note = `${egales} lignes ressemblent autant à ce fichier (${choisi.raisons.join(', ')}) : choisissez la bonne dans la liste.`;
    } else if (!choisi) {
      r.choix = null;
      const prise = meilleur && prises.get(meilleur.id);
      r.note = !r.candidats.length ? 'Aucune ligne ne ressemble à ce fichier (montant, date, mots du libellé) : choisissez la ligne vous-même, ou laissez-le pour plus tard.'
        : !meilleur ? 'Les lignes qui ressemblent à ce fichier ont déjà un justificatif. Choisissez une ligne vous-même : l’ancien justificatif serait remplacé.'
        : prise ? `La ligne qui lui correspond le mieux est déjà proposée pour « ${prise.nom} ». Choisissez la ligne vous-même.` : 'Choisissez la ligne vous-même.';
      r.statut = 'aucun';
    } else {
      const net = choisi === meilleur && (!second || second.points <= choisi.points - ECART_SUR);
      const sur = net && choisi.points >= SEUIL_SUR && choisi.montant && (choisi.date || choisi.mot);
      r.statut = sur ? 'sur' : 'verifier';
      r.coche = sur;
      r.note = sur ? `Correspond : ${choisi.raisons.join(', ')}.`
        : `À vérifier : ${choisi.raisons.join(', ')}.${second && second.points > choisi.points - ECART_SUR ? ' Une autre ligne lui ressemble presque autant.' : !choisi.montant ? ' Le montant n’a pas été trouvé.' : ''} Cochez « Rattacher » si c’est la bonne ligne.`;
    }
    // La ligne choisie reste dans la liste montrée, même si elle n'était pas dans les 5 premières.
    if (r.choix && !r.candidats.some((c) => c.id === r.choix)) r.candidats = [...r.candidats.slice(0, 4), libres.find((c) => c.id === r.choix)];
  }
  for (const r of res) delete r.tous;
  return res;
}

/**
 * Vérifie les choix avant de rattacher. choix : [{ i, id, coche }].
 * Renvoie { aFaire: [{ i, id }], conflits: [[i, j, id]] } : deux fichiers cochés sur la même ligne bloquent tout.
 */
export function verifierChoix(choix) {
  const aFaire = choix.filter((c) => c.coche && c.id);
  const par = new Map(), conflits = [];
  for (const c of aFaire) {
    if (par.has(c.id)) conflits.push([par.get(c.id), c.i, c.id]);
    else par.set(c.id, c.i);
  }
  return { aFaire: aFaire.map(({ i, id }) => ({ i, id })), conflits };
}

// ---------------------------------------------------------------- dossier de travail

/**
 * Le dossier choisi sert-il tel quel de dossier de travail, ou faut-il y créer « LMNP pas à pas » ?
 * Tel quel : s'il est vide, s'il est déjà à l'appli (« Justificatifs à traiter », ou des dossiers d'année 2020…),
 * ou si son nom parle de LMNP ou de justificatifs. Sinon (« Papiers », plein de fichiers) : un sous-dossier, pour ne rien mélanger.
 * entrees : [{ nom, dossier: bool }] (le début du contenu suffit).
 */
export function sousDossierNecessaire(nomChoisi, entrees) {
  const n = sansAccents(nomChoisi);
  if (/lmnp|justificatif|pas a pas/.test(n)) return false;
  const utiles = entrees.filter((e) => !/^(\.|desktop\.ini$|thumbs\.db$)/i.test(e.nom));
  if (!utiles.length) return false;
  if (utiles.some((e) => e.dossier && (e.nom === NOM_A_TRAITER || /^20\d{2}$/.test(e.nom)))) return false;
  return true;
}

/** Fichier à laisser de côté dans « Justificatifs à traiter » sans rien dire : mode d'emploi, fichiers cachés ou du système. */
export const fichierSysteme = (nom) => nom === NOM_MODE_EMPLOI || /^(\.|~\$)|^(desktop\.ini|thumbs\.db|icon\r?)$/i.test(String(nom)) || /\.(crdownload|part|tmp)$/i.test(String(nom));

export const TEXTE_MODE_EMPLOI = [
  'LMNP pas à pas : justificatifs à traiter',
  '',
  'Mettez dans ce dossier vos factures, avis et quittances (PDF ou photos, 10 Mo au plus chacun).',
  'Ensuite, dans l’appli : étape 5 « Recettes et dépenses », bouton « Rattacher des justificatifs »,',
  'puis « Lire le dossier ». L’appli propose pour chaque fichier la ligne qui lui correspond ;',
  'rien n’est rattaché sans votre accord.',
  '',
  'Une fois rattaché, le fichier est rangé dans ce dossier de travail (année, puis catégorie)',
  'et retiré d’ici. Ce qui reste ici n’a pas encore été rattaché.',
  '',
  'Astuce : un nom comme « 2026-03-04 Plombier 120,50.pdf » est reconnu à coup sûr.',
  '',
].join('\r\n');

// ---------------------------------------------------------------- messages du navigateur

/** Ce que Chrome, Edge et Opera refusent de donner à un site, et ce qu'il faut faire à la place. */
export const DOSSIERS_REFUSES = 'Chrome, Edge et Opera refusent de donner à un site le dossier Documents lui-même, le Bureau, les Téléchargements, votre dossier personnel, la racine d’un disque (C:) et les dossiers du système (Windows, Program Files, AppData). Un dossier placé DANS Documents, lui, est accepté.';
export const CONSIGNE_CHOIX = 'Dans la fenêtre qui s’ouvre : allez où vous voulez (par exemple dans Documents), cliquez sur « Nouveau dossier », donnez-lui le nom que vous voulez (par exemple « Justificatifs LMNP »), ouvrez-le, puis cliquez sur « Sélectionner un dossier » (sur Mac : « Sélectionner »). Acceptez ensuite « Modifier les fichiers ».';

/**
 * Message à montrer quand le choix du dossier n'a pas abouti. e : l'erreur levée par showDirectoryPicker.
 * Le navigateur ne dit pas au site s'il a refusé un dossier « système » : il répond comme si l'on avait fermé la fenêtre
 * (AbortError). Le message couvre donc les deux cas, et dit quoi faire.
 */
export function messageChoixDossier(e) {
  const nom = e && e.name;
  if (nom === 'AbortError') {
    return 'Pas de dossier choisi. Le navigateur refuse Documents, le Bureau et les Téléchargements eux-mêmes : créez un dossier dedans (« Nouveau dossier ») et sélectionnez-le. Si ce message revient, utilisez « Choisir des fichiers à la place ».';
  }
  if (nom === 'SecurityError' || nom === 'NotAllowedError') {
    return 'Le navigateur n’a pas ouvert la fenêtre de choix : elle ne s’ouvre que juste après un clic. Cliquez de nouveau sur le bouton.';
  }
  return `Le navigateur n’a pas pu utiliser ce dossier (${String((e && (e.message || e.name)) || 'erreur inconnue').slice(0, 120)}). Choisissez un dossier dans Documents, ou choisissez les fichiers à la place.`;
}

/** Accès refusé à un dossier déjà choisi : quoi faire pour le rendre. */
export function messageAccesRefuse(nom, autre = 'choisir les fichiers à la place') {
  return `Le navigateur refuse l’accès à « ${nom} » : sa question a été refusée ou fermée. Cliquez de nouveau et acceptez (« Modifier les fichiers »). Si aucune question ne s’affiche, l’accès est bloqué pour ce site : cliquez sur le cadenas à gauche de l’adresse, puis « Paramètres du site », et remettez « Modification des fichiers » sur « Demander ». Vous pouvez aussi ${autre}.`;
}
export function indices(nom) { return { montants: [{valeur:120.5,quoi:'total TTC',sur:true},{valeur:100.42,quoi:'',sur:false}], dates: [{iso:'2025-03-04',quoi:'facture',sur:true}], libelle: 'Plombier' }; }
