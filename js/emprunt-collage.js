// Étape 4 : lecture d'un tableau d'amortissement collé (tableur, site de la banque, PDF).
//
// Principe : on ne remplit jamais en silence. La lecture produit une liste de constats (vérifié, info, à vérifier,
// à corriger). Un seul « à corriger » (erreur) bloque la validation : rien n'est écrit dans le dossier.
// Un résultat qui pourrait être faux est une erreur ; un doute qui ne change pas les montants est un avertissement.
// Module sans accès à l'écran : il est testé seul (tests/emprunt-collage.test.mjs).

import { lireNombre } from './ui.js';
import { PLAFOND_CAUTION } from './engine.js';

export const ROLES = ['capital', 'interets', 'assurance', 'echeance', 'crd', 'autre', 'mixte', 'horsass'];
export const LIBELLE_ROLE = {
  capital: 'Capital remboursé', interets: 'Intérêts', assurance: 'Assurance', echeance: 'Échéance (total)',
  crd: 'Capital restant dû', autre: 'Frais (compris dans l’échéance)', mixte: 'Intérêts + assurance ensemble',
  horsass: 'Échéance hors assurance', ignorer: 'Ne pas utiliser',
};
export const MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const LIMITE_CARACTERES = 100000;
export const LIMITE_LIGNES = 5000;
export const MAX_COLONNES = 12;
const TOL = 0.025; // écart toléré sur un calcul au centime (arrondis de la banque)

const c2 = (x) => Math.round(x * 100) / 100;
const egal = (a, b, tol = TOL) => Math.abs(a - b) <= tol;
const liste = (ns, max = 6) => ns.slice(0, max).join(', ') + (ns.length > max ? ` et ${ns.length - max} autre${ns.length - max > 1 ? 's' : ''}` : '');
const lignes = (ns) => `ligne${ns.length > 1 ? 's' : ''} ${liste(ns)}`;
const eurosTxt = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €';
const pluriel = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;

// ------------------------------------------------------------------ dates
const MOIS_RE = '(janv(?:ier)?|january|jan|f[ée]vr?(?:ier)?|february|feb|mars|march|mar|avr(?:il)?|april|apr|mai|may|juin|june|jun|juil(?:let)?|july|jul|ao[uû]t|august|aug|sept(?:embre|ember)?|sep|oct(?:obre|ober)?|nov(?:embre|ember)?|d[ée]c(?:embre|ember)?)';
const MOIS_IDX = [[/^jan/, 1], [/^fe[vb]/, 2], [/^mar/, 3], [/^(avr|apr)/, 4], [/^(mai|may)/, 5], [/^jui?n/, 6], [/^jui?l/, 7], [/^(ao|aug)/, 8], [/^sep/, 9], [/^oct/, 10], [/^nov/, 11], [/^dec/, 12]];
const moisDe = (s) => { const t = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return (MOIS_IDX.find(([re]) => re.test(t)) || [0, 0])[1]; };
const an = (s) => (s.length === 2 ? 2000 + Number(s) : Number(s));
const NOM_MOIS = new RegExp(`(?<![\\p{L}\\d])(?:(\\d{1,2})(?:er)?\\s+)?${MOIS_RE}\\.?[\\s/-]*(\\d{4}|\\d{2})(?![\\d.,])`, 'iu');
// Ordre : du plus précis au moins précis. « permutable » : jour et mois peuvent être inversés (format mois/jour).
const DATES = [
  { re: /(?<![\d.,])(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?![\d.,])/, f: (x) => ({ a: +x[1], m: +x[2], j: +x[3] }) },
  { re: /(?<![\d.,])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d.,])/, f: (x) => ({ j: +x[1], m: +x[2], a: an(x[3]), permutable: true }) },
  { re: NOM_MOIS, f: (x) => ({ j: x[1] ? +x[1] : null, m: moisDe(x[2]), a: an(x[3]), nom: true }) },
  { re: /(?<![\d.,/-])(\d{4})[-/](\d{1,2})(?![\d.,/-])/, f: (x) => ({ j: null, m: +x[2], a: +x[1] }) },
  { re: /(?<![\d.,/-])(\d{1,2})[/-](\d{4})(?![\d.,/-])/, f: (x) => ({ j: null, m: +x[1], a: +x[2] }) },
];
/** Cherche une date dans un texte. Renvoie { date: {j,m,a}, reste } ou null. Le mois peut dépasser 12 (format mois/jour, traité plus loin). */
export function trouverDate(texte) {
  for (const { re, f } of DATES) {
    const x = re.exec(texte);
    if (!x) continue;
    const d = f(x);
    let debut = x.index;
    // « 33 sept. 2026 » : 33 est le rang de l'échéance, pas le jour.
    if (d.nom && d.j !== null && !(d.j >= 1 && d.j <= 31)) { d.j = null; debut = x.index + x[0].indexOf(x[1]) + x[1].length; }
    if (!(d.a >= 1990 && d.a <= 2100) || !(d.m >= 1 && d.m <= (d.permutable ? 31 : 12)) || (d.j !== null && !(d.j >= 1 && d.j <= 31))) continue;
    return { date: d, reste: texte.slice(0, debut) + ' ' + texte.slice(x.index + x[0].length) };
  }
  return null;
}

// ------------------------------------------------------------------ en-têtes
// Un libellé de colonne -> rôle. L'ordre compte : « date d'échéance » est une date, « capital restant dû » n'est pas
// le capital remboursé, « intérêts + assurance » est une colonne qui mélange deux cases de la liasse.
const ENTETES = [
  ['ignorer', /^(n°|no\.?|num[ée]ro|rang)(\s|$)/],
  ['mixte', /int[ée]r[êe]t.*(\+|\bet\b|&|\/).*assur|assur.*(\+|\bet\b|&|\/).*int[ée]r[êe]t/],
  ['horsass', /hors\s+assur|sans\s+assur/],
  ['date', /date|p[ée]riode|^mois$|^month$/],
  ['crd', /restant|\bcrd\b|solde|encours|en[- ]cours|reste|capital\s+d[uû]|balance/],
  ['interets', /int[ée]r[êe]t|interest/],
  ['assurance', /assur|\badi\b|insurance/],
  ['autre', /frais|commission|accessoire|cotisation/],
  ['capital', /capital|amorti|amortissement|principal/],
  ['echeance', /[ée]ch[ée]ance|mensualit|montant|total|annuit|versement|pr[ée]l[èe]vement|paiement|payment/],
  ['ignorer', /taux|rate|n°|num[ée]ro|^n$|^no$|rang|dur[ée]e|^#$/],
];
export function roleEntete(libelle) {
  const t = String(libelle || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!t) return null;
  for (const [r, re] of ENTETES) if (re.test(t)) return r;
  return null;
}
// Dans une ligne d'en-têtes séparée par des espaces : les mots-clés, dans l'ordre où ils apparaissent.
const MOTS_ENTETE = new RegExp([
  'int[ée]r[êe]ts?\\s*(?:\\+|et|&|/)\\s*assurances?', 'assurances?\\s*(?:\\+|et|&|/)\\s*int[ée]r[êe]ts?',
  '[ée]ch[ée]ances?\\s+(?:hors|sans)\\s+assurances?', 'mensualit[ée]s?\\s+(?:hors|sans)\\s+assurances?',
  "n°\\s*(?:d['’]\\s*)?[ée]ch[ée]ance", "(?:rang|num[ée]ro)\\s+(?:de\\s+l['’]\\s*|d['’]\\s*)?[ée]ch[ée]ance",
  "date(?:\\s+(?:d['’]\\s*)?[ée]ch[ée]ance)?", 'p[ée]riode',
  "(?:capital\\s+restant(?:\\s+d[uû])?|capital\\s+d[uû]|restant\\s+d[uû])(?:\\s+(?:apr[èe]s|avant)\\s+(?:l['’]\\s*)?[ée]ch[ée]ance)?", '\\bcrd\\b', 'solde', 'encours',
  'int[ée]r[êe]ts?', 'assurances?', '\\badi\\b', 'frais', 'commissions?',
  'capital(?:\\s+(?:amorti|rembours[ée]e?|pay[ée]))?', 'amortissement(?:\\s+du\\s+capital)?', 'principal',
  '[ée]ch[ée]ances?(?:\\s+totale)?', 'mensualit[ée]s?', 'montant', 'total', 'annuit[ée]s?', 'versements?',
  'taux', 'n°', 'num[ée]ro', 'rang', 'dur[ée]e',
].join('|'), 'giu');
/**
 * Titre de colonne à montrer : à partir du premier mot de titre connu (« Capital », « Intérêts »…). Ce qui précède vient souvent
 * d'une autre ligne du document (nom de l'emprunteur, « Madame ») et n'est pas montré. Aucun mot connu : rien.
 */
export function titreLisible(libelle) {
  const t = String(libelle || '').replace(/\s+/g, ' ').trim();
  MOTS_ENTETE.lastIndex = 0;
  const m = MOTS_ENTETE.exec(t.toLowerCase());
  MOTS_ENTETE.lastIndex = 0;
  if (!m) return '';
  const s = t.slice(m.index).trim();
  const court = s.length > 40 ? `${s.slice(0, 39).trimEnd()}…` : s;
  return court.charAt(0).toUpperCase() + court.slice(1);
}
const MOTS_ENTETE_COURTS = new RegExp(MOTS_ENTETE.source.replace("date(?:\\s+(?:d['’]\\s*)?[ée]ch[ée]ance)?", "date(?:\\s+d['’]\\s*[ée]ch[ée]ance)?"), 'giu');
const lire = (re, texte) => [...String(texte).matchAll(re)].map((x) => roleEntete(x[0])).filter(Boolean);
/** Les deux lectures possibles d'une ligne de titres séparée par des espaces (« Date échéance » : une ou deux colonnes). */
const rolesLigneEntete = (texte) => [lire(MOTS_ENTETE, texte), lire(MOTS_ENTETE_COURTS, texte)];
const ROLES_UNIQUES = ['capital', 'interets', 'assurance', 'echeance', 'crd', 'mixte', 'horsass'];
const aDesDoublons = (roles) => ROLES_UNIQUES.some((r) => roles.filter((x) => x === r).length > 1);

// ------------------------------------------------------------------ découpage du texte lu
const ESPACES = /[    ]/g;
const PIED_DE_PAGE = /\bpage\s*\d+\s*(?:\/|sur|of)\s*\d+\b/gi;
// Montant dans du texte séparé par des espaces. Les milliers séparés par une espace ne sont reconnus que suivis des
// centimes (« 1 234,56 ») ; il reste une ambiguïté (« 20 199,52 » : 20 puis 199,52 ?) : ces montants sont marqués
// « ambigus » et contrôlés par les calculs et la vraisemblance.
const MONTANT_ESP = /(?<![\d.,])-?(?:([1-9]\d{0,2})((?: \d{3})+[.,]\d{2})|\d{1,3}(?:\.\d{3})+,\d{2}|\d+(?:[.,]\d+)?)(?![\d])|(?<=^|\s)[-–—](?=\s|$)/g;
const POURCENT = /(?<![\d.,])-?\d+(?:[.,]\d+)?\s*%/g;
const MOTS_TOTAL = /total|cumul|report|sous-tot/i;
// Une ligne commence par « Total », « Cumul au 31/12/2026 », « Report », « À reporter »… : c'est un total, même datée.
const DEBUT_TOTAL = /^[\s\d\t;,"]*?(?:total|cumul|report|sous-tot|[àa] reporter)/i;

function lireCellule(brut) {
  const t = String(brut ?? '').replace(ESPACES, ' ').replace(/€|\beur\b/gi, '').trim();
  if (t === '' || /^[-–—]$/.test(t)) return { vide: true, texte: t };
  if (/%$/.test(t)) return { texte: t, pourcent: true };
  const d = trouverDate(t);
  if (d && !/\d/.test(d.reste)) return { date: d.date, texte: t };
  const n = lireNombre(t.replace(/^\((.*)\)$/, '-$1'));
  if (typeof n === 'number') return { nombre: n, texte: t, entier: !/[.,]\d{1,2}$/.test(t) };
  return { texte: t };
}

/** Une ligne de texte séparée par des espaces -> [date?] + montants dans l'ordre (pourcentages écartés). */
function cellulesEspaces(brut) {
  let t = String(brut).replace(ESPACES, ' ').replace(PIED_DE_PAGE, ' ').replace(/€|\beur\b/gi, ' ');
  t = t.replace(/\((\d[\d .,]*\d)\)/g, '-$1');
  const cellules = [];
  const d = trouverDate(t);
  if (d) {
    cellules.push({ date: d.date, texte: '' }); t = d.reste;
    // Une deuxième date sur la ligne (date de valeur…) n'est pas un montant.
    for (let k = 0, e = trouverDate(t); e && k < 3; k++, e = trouverDate(t)) t = e.reste;
  }
  t = t.replace(POURCENT, ' ');
  for (const x of t.matchAll(MONTANT_ESP)) {
    const s = x[0].replace(/\s/g, '');
    if (/^[-–—]$/.test(s)) { cellules.push({ vide: true, texte: s }); continue; }
    const c = lireCellule(x[0]);
    if (x[1]) c.ambigu = `${x[1]} et ${x[2].trim()}`;
    cellules.push(c);
  }
  return cellules;
}

/** Découpe une ligne CSV (séparateur sep), guillemets respectés. */
function decouperCSV(ligne, sep) {
  const out = [];
  let cour = '', guil = false;
  for (let i = 0; i < ligne.length; i++) {
    const ch = ligne[i];
    if (guil) { if (ch === '"' && ligne[i + 1] === '"') { cour += '"'; i++; } else if (ch === '"') guil = false; else cour += ch; }
    else if (ch === '"') guil = true;
    else if (ch === sep) { out.push(cour); cour = ''; }
    else cour += ch;
  }
  out.push(cour);
  return out;
}

/** Découpe le texte en rangées de cellules. Renvoie { mode, rangees:[{n, brut, cellules}] }. */
function decouper(texte) {
  const brutes = texte.split('\n');
  const non = brutes.map((b, i) => ({ n: i + 1, brut: b })).filter((l) => l.brut.replace(PIED_DE_PAGE, '').trim() !== '');
  const part = (f) => non.filter(f).length >= Math.max(2, non.length * 0.5);
  if (part((l) => l.brut.includes('\t'))) return { mode: 'colonnes', rangees: non.map((l) => ({ ...l, cellules: l.brut.split('\t').map(lireCellule) })) };
  if (part((l) => decouperCSV(l.brut, ';').length >= 3)) return { mode: 'colonnes', rangees: non.map((l) => ({ ...l, cellules: decouperCSV(l.brut, ';').map(lireCellule) })) };
  // CSV à virgules (montants à point décimal) : des virgules hors guillemets et pas d'espaces entre les champs.
  if (part((l) => decouperCSV(l.brut, ',').length >= 3 && !/\s/.test(l.brut.replace(/"[^"]*"/g, '').trim()))) {
    return { mode: 'colonnes', rangees: non.map((l) => ({ ...l, cellules: decouperCSV(l.brut, ',').map(lireCellule) })) };
  }
  // Copie de PDF « une valeur par ligne » : on regroupe à partir de chaque date.
  const parLigne = non.map((l) => ({ ...l, cel: cellulesEspaces(l.brut) }));
  const datees = parLigne.filter((l) => l.cel.some((c) => c.date));
  const nbMontants = (l) => l.cel.filter((c) => !c.date).length;
  if (datees.length >= 2 && datees.filter((l) => nbMontants(l) >= 2).length < datees.length * 0.3) {
    const rangees = [], entete = [];
    let cour = null;
    parLigne.forEach((l, i) => {
      const suivante = parLigne[i + 1];
      // Le rang de l'échéance seul sur sa ligne, juste avant la date : ce n'est pas un montant.
      if (/^\s*\d{1,3}\s*$/.test(l.brut) && suivante && suivante.cel.some((c) => c.date)) return;
      const datee = l.cel.some((c) => c.date);
      const texteSeul = /\p{L}{3,}/u.test(l.brut.replace(/€|\beur\b/gi, '').replace(PIED_DE_PAGE, ''));
      if (datee || (rangees.length && MOTS_TOTAL.test(l.brut))) { cour = { n: l.n, brut: l.brut.trim(), cellules: l.cel.slice() }; rangees.push(cour); }
      else if (!rangees.length) entete.push({ n: l.n, brut: l.brut, cellules: l.cel });
      else if (cour && !texteSeul) { cour.brut += ' | ' + l.brut.trim(); cour.cellules.push(...l.cel); }
      else { cour = null; rangees.push({ n: l.n, brut: l.brut.trim(), cellules: l.cel, texteSeul: true }); } // titre répété, pied de page
    });
    return { mode: 'une-par-ligne', rangees: [...entete, ...rangees], enteteUneParLigne: entete };
  }
  return { mode: 'espaces', rangees: parLigne.map((l) => ({ n: l.n, brut: l.brut, cellules: l.cel })) };
}

// Une ligne qui contient des mots (hors noms de mois) : titre, pied de page « édité le … », pas une échéance.
const texteAutour = (brut) => /\p{L}{4,}/u.test(String(brut).replace(new RegExp(MOIS_RE, 'giu'), ' ').replace(/€|\beur\b/gi, ' '));

// ------------------------------------------------------------------ table : colonnes de montants
const valeurCellule = (c) => {
  if (!c || c.vide) return 0;
  if (typeof c.nombre === 'number') return c2(c.nombre);
  return { illisible: c.texte };
};
const num = (v) => (typeof v === 'number' ? v : null);

function construireTable(texte) {
  const { mode, rangees, enteteUneParLigne } = decouper(texte);
  const nbNombres = (r) => r.cellules.filter((c) => typeof c.nombre === 'number').length;
  const datee = (r) => r.cellules.some((c) => c.date);
  // Une ligne de total ou de report n'a pas de date : un mot dans le commentaire d'une échéance ne compte pas.
  const estTotal = (r) => (!datee(r) && MOTS_TOTAL.test(r.brut)) || DEBUT_TOTAL.test(r.brut.replace(/^\s*\d{1,3}(?=\s)/, ''));
  const estDonnee = (r) => !r.texteSeul && (nbNombres(r) >= 2 || (nbNombres(r) >= 1 && estTotal(r)));
  const donnees = rangees.filter(estDonnee);
  const table = { mode, colonnes: [], lignes: [], ignorees: [], entetes: null, avecDates: false, infos: [] };
  const ignorer = (r, raison) => table.ignorees.push({ n: r.n, texte: r.brut.trim(), raison });
  if (!donnees.length) { rangees.forEach((r) => ignorer(r, 'pas de montants')); return table; }

  if (mode === 'colonnes') {
    const nbCol = Math.max(...rangees.map((r) => r.cellules.length));
    const types = Array.from({ length: nbCol }, (_, k) => {
      const cs = donnees.map((r) => r.cellules[k]).filter((c) => c && !c.vide);
      if (!cs.length) return 'vide';
      if (cs.filter((c) => c.date).length >= cs.length * 0.6) return 'date';
      if (cs.filter((c) => typeof c.nombre === 'number').length >= cs.length * 0.6) return 'nombre';
      return 'texte';
    });
    // Une colonne d'entiers 1, 2, 3… est le rang de l'échéance : on l'écarte.
    types.forEach((t, k) => {
      if (t !== 'nombre') return;
      const vs = donnees.map((r) => r.cellules[k]).filter((c) => c && typeof c.nombre === 'number');
      if (vs.length >= 2 && vs.every((c) => c.entier) && vs.every((c, i) => i === 0 || Math.abs(c.nombre - vs[i - 1].nombre) <= 1) && new Set(vs.map((c) => c.nombre)).size > vs.length / 2) types[k] = 'rang';
    });
    const kDate = types.indexOf('date');
    const kNum = types.map((t, k) => (t === 'nombre' ? k : -1)).filter((k) => k >= 0);
    table.avecDates = kDate >= 0;
    // En-têtes : la dernière ligne avec des mots de titre avant la première donnée, alignée sur la colonne des dates.
    const premiere = rangees.indexOf(donnees[0]);
    const avant = rangees.slice(0, premiere).filter((r) => r.cellules.some((c) => roleEntete(c.texte)));
    if (avant.length) {
      const h = avant.at(-1);
      // Même nombre de cases que les lignes : pas de décalage. Sinon, on aligne la case « date » sur la colonne des dates.
      const hDate = [h.cellules.findIndex((c) => /date/i.test(c.texte || '')), h.cellules.findIndex((c) => roleEntete(c.texte) === 'date')].find((x) => x >= 0) ?? -1;
      let decalage = 0;
      const casesDonnees = Math.max(...donnees.map((r) => r.cellules.length));
      if (h.cellules.length === casesDonnees) decalage = 0;
      else if (hDate >= 0 && kDate >= 0) decalage = hDate - kDate;
      else decalage = null;
      if (decalage === null) table.infos.push('Les titres des colonnes n’ont pas le même nombre de cases que les lignes : ils ne sont pas utilisés.');
      else {
        table.entetes = kNum.map((k) => (h.cellules[k + decalage] ? h.cellules[k + decalage].texte : ''));
        if (decalage) table.infos.push('Les titres des colonnes étaient décalés par rapport aux montants : ils ont été réalignés sur la colonne des dates.');
      }
      table.ligneEntete = h.n;
    }
    table.colonnes = kNum.map((k, i) => ({ k, libelle: table.entetes ? table.entetes[i] : '' }));
    for (const r of rangees) {
      if (table.ligneEntete === r.n) continue;
      if (!estDonnee(r)) { ignorer(r, datee(r) ? 'ligne datée sans montants lisibles' : 'pas de montants'); continue; }
      const c = r.cellules;
      const dateCol = kDate >= 0 && c[kDate] ? c[kDate].date || null : null;
      table.lignes.push({
        n: r.n, brut: r.brut.trim(), date: dateCol,
        total: estTotal(r) || (kDate >= 0 && c[kDate] && MOTS_TOTAL.test(c[kDate].texte)),
        montants: kNum.map((k) => valeurCellule(c[k])),
      });
    }
    return table;
  }

  // Modes « espaces » et « une valeur par ligne » : une rangée = [date?] + montants dans l'ordre.
  const montantsDe = (r) => r.cellules.filter((c) => !c.date);
  const reference = donnees.filter(datee).length >= 2 ? donnees.filter(datee) : donnees;
  // Le rang de l'échéance en tête de ligne (1, 2, 3…) n'est pas un montant.
  const premiersEntiers = reference.map((r) => montantsDe(r)[0]).filter((c) => c && c.entier && typeof c.nombre === 'number');
  const avecRang = premiersEntiers.length >= reference.length * 0.8 && premiersEntiers.every((c, i) => i === 0 || Math.abs(c.nombre - premiersEntiers[i - 1].nombre) <= 1);
  const compte = new Map();
  for (const r of reference) { const n = montantsDe(r).length - (avecRang ? 1 : 0); compte.set(n, (compte.get(n) || 0) + 1); }
  const K = [...compte.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  const tous = reference.flatMap(montantsDe);
  const avecDecimales = tous.filter((c) => typeof c.nombre === 'number' && !c.entier).length >= tous.length * 0.5;
  table.avecDates = donnees.filter(datee).length >= donnees.length * 0.6;
  // En-têtes : ligne sans montants (ou presque) qui contient le plus de mots-clés, avant la première donnée.
  const premiere = rangees.indexOf(donnees[0]);
  if (enteteUneParLigne && enteteUneParLigne.length) {
    const titres = enteteUneParLigne.map((r) => ({ t: r.brut.trim(), r: roleEntete(r.brut) })).filter((x) => x.r && x.r !== 'date' && x.r !== 'ignorer');
    if (titres.length === K) { table.rolesEntetes = titres.map((x) => x.r); table.entetes = titres.map((x) => x.t); }
    else if (titres.length) table.enteteIncompatible = { trouves: titres.length, colonnes: K };
  } else {
    let mieux = null;
    const utiles = (rs) => rs.filter((x) => x !== 'date' && x !== 'ignorer');
    for (const r of rangees.slice(0, premiere)) {
      const lectures = rolesLigneEntete(r.brut);
      // La lecture qui donne autant de titres que de colonnes de montants, sinon la plus longue.
      const roles = lectures.find((rs) => utiles(rs).length === K) || lectures.sort((a, b) => b.length - a.length)[0];
      const bon = utiles(roles).length === K, mieuxBon = mieux && utiles(mieux.roles).length === K;
      if (roles.length >= 2 && (!mieux || (bon && !mieuxBon) || (bon === mieuxBon && roles.length > mieux.roles.length))) mieux = { r, roles };
    }
    if (mieux) {
      const roles = mieux.roles.filter((x) => x !== 'date' && x !== 'ignorer');
      table.ligneEntete = mieux.r.n;
      if (roles.length === K) { table.rolesEntetes = roles; table.entetes = roles.map((x) => LIBELLE_ROLE[x]); }
      else table.enteteIncompatible = { trouves: roles.length, colonnes: K };
    }
  }
  table.colonnes = Array.from({ length: K }, (_, i) => ({ k: i, libelle: table.entetes ? table.entetes[i] : '' }));
  for (const r of rangees) {
    if (table.ligneEntete === r.n) continue;
    if ((enteteUneParLigne || []).includes(r)) { if (!estDonnee(r) && r.brut.trim()) ignorer(r, 'en-tête'); continue; }
    // Un vrai montant : des centimes, ou au moins 100 (une heure, un numéro de page ne le sont pas).
    const vraiMontant = (c) => typeof c.nombre === 'number' && (!c.entier || Math.abs(c.nombre) >= 100);
    if (!estDonnee(r) && !(datee(r) && montantsDe(r).some(vraiMontant))) { ignorer(r, datee(r) && !texteAutour(r.brut) ? 'ligne datée sans montants lisibles' : 'pas de montants'); continue; }
    let ms = montantsDe(r);
    if (avecRang && ms[0] && ms[0].entier) ms = ms.slice(1);
    const date = (r.cellules.find((c) => c.date) || {}).date || null;
    const ligne = { n: r.n, brut: r.brut.trim(), date, total: estTotal(r), montants: ms.map(valeurCellule), ambigus: ms.map((c) => c.ambigu || null) };
    if (ms.length !== K && !ligne.total) {
      // Quelques entiers (« édité le 15/12/2026 », « 180 mois ») dans un tableau à centimes : pas une échéance.
      if (avecDecimales && !ms.some(vraiMontant) && texteAutour(r.brut)) { ignorer(r, 'pas de montants'); continue; }
      ligne.decalee = ms.length; ligne.montants = Array.from({ length: K }, () => null);
    }
    table.lignes.push(ligne);
  }
  return table;
}

// ------------------------------------------------------------------ rôles devinés par le calcul
function* combinaisons(ks, min, max) {
  const n = ks.length;
  function* rec(debut, cour) {
    if (cour.length >= min) yield cour.slice();
    if (cour.length === max) return;
    for (let i = debut; i < n; i++) { cour.push(ks[i]); yield* rec(i + 1, cour); cour.pop(); }
  }
  yield* rec(0, []);
}

/**
 * Devine les rôles par le calcul : capital restant dû qui baisse du capital remboursé (après ou avant l'échéance),
 * échéance = somme d'autres colonnes. Renvoie { roles, crdAvant, faibles } ; faibles = colonnes dont le rôle n'est
 * déduit que de l'évolution des montants (intérêts / assurance, capital sans CRD), à faire vérifier.
 */
export function devinerRoles(table) {
  const K = table.colonnes.length;
  const lisibles = table.lignes.filter((l) => !l.total && l.decalee === undefined && l.montants.every((v) => typeof v === 'number'));
  // Une ligne de titre (« Prêt n° … 3,20 % … 240 mois … 120 000,00 EUR ») peut avoir autant de nombres qu'une échéance, mais
  // pas de date : dès que le tableau est daté, elle ne compte pas (sinon elle fait inverser intérêts et assurance).
  const datees = lisibles.filter((l) => l.date);
  const L = datees.length >= 2 ? datees : lisibles;
  const roles = Array(K).fill(null);
  const res = { roles, crdAvant: false, faibles: [] };
  if (L.length < 2 || K < 2 || K > MAX_COLONNES) return res;
  const col = (k) => L.map((l) => l.montants[k]);
  // 1. Capital restant dû et capital remboursé.
  let best = null;
  for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) {
    if (a === b) continue;
    const A = col(a), B = col(b);
    let ok = 0, okAvant = 0;
    for (let i = 1; i < L.length; i++) {
      if (A[i - 1] > 0 && B[i] > 0 && egal(A[i - 1] - B[i], A[i])) ok++;
      if (A[i - 1] > 0 && B[i - 1] > 0 && egal(A[i - 1] - B[i - 1], A[i])) okAvant++;
    }
    for (const [s, avant] of [[ok / (L.length - 1), false], [okAvant / (L.length - 1), true]]) {
      if (s >= 0.6 && (!best || s > best.s)) best = { a, b, s, avant };
    }
  }
  if (best) { roles[best.a] = 'crd'; roles[best.b] = 'capital'; res.crdAvant = best.avant; }
  // 2. Échéance : une colonne égale à la somme de 2 à 4 autres colonnes (dont le capital s'il est connu).
  const libres = () => roles.map((r, k) => (r ? -1 : k)).filter((k) => k >= 0);
  let ech = null;
  for (const e of libres()) {
    const autres = [...libres().filter((k) => k !== e), ...(best ? [best.b] : [])];
    for (const S of combinaisons(autres, 2, 4)) {
      if (best && !S.includes(best.b)) continue;
      let ok = 0;
      for (const l of L) if (egal(l.montants[e], S.reduce((s, k) => s + l.montants[k], 0))) ok++;
      const s = ok / L.length;
      if (s >= 0.8 && (!ech || s > ech.s || (s === ech.s && S.length > ech.S.length))) ech = { e, S, s };
    }
  }
  const variation = (k) => { const v = col(k); const m = v.reduce((s, x) => s + x, 0) / v.length; return m ? Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length) / m : 0; };
  const tendance = (k) => { const v = col(k); return v.at(-1) - v[0]; };
  const partager = (comp) => {
    if (!comp.length) return;
    const s = comp.slice().sort((a, b) => variation(b) - variation(a));
    roles[s[0]] = 'interets';
    if (s[1] !== undefined) roles[s[1]] = 'assurance';
    if (s[2] !== undefined) roles[s[2]] = 'autre';
    if (s.length > 1) res.faibles.push(...s.slice(0, 3));
  };
  if (ech) {
    roles[ech.e] = 'echeance';
    let comp = ech.S.filter((k) => !roles[k]);
    if (!best) {
      // Sans capital restant dû : le capital monte au fil du prêt, les intérêts baissent.
      const montants = comp.filter((k) => col(k).some((x) => x !== 0));
      if (montants.length >= 2) {
        const parTendance = montants.slice().sort((a, b) => tendance(b) - tendance(a));
        if (tendance(parTendance[0]) > 0) { roles[parTendance[0]] = 'capital'; comp = comp.filter((k) => k !== parTendance[0]); res.faibles.push(parTendance[0]); }
      }
    }
    if (comp.length <= 3) partager(comp);
  } else if (best) {
    const reste = libres();
    if (reste.length <= 2) partager(reste);
  }
  return res;
}

// ------------------------------------------------------------------ dates : jour/mois ou mois/jour
function choisirFormatDates(L, dire) {
  const datees = L.filter((l) => l.date);
  const invalides = datees.filter((l) => l.date.m > 12);
  const peutPermuter = datees.length > 0 && datees.every((l) => l.date.permutable && l.date.j !== null && l.date.j <= 12);
  const distincts = (f) => new Set(datees.map(f)).size;
  const tel = distincts((l) => `${l.date.a}-${l.date.m}`);
  const inv = peutPermuter ? distincts((l) => `${l.date.a}-${l.date.j}`) : 0;
  // Mois/jour si plusieurs dates n'ont de sens qu'ainsi, ou si la lecture jour/mois entasse les échéances dans peu de mois.
  const permuter = peutPermuter && (invalides.length >= 2 || (inv >= 2 * tel && tel <= datees.length / 3));
  if (permuter) {
    datees.forEach((l) => { const { j, m } = l.date; l.date = { ...l.date, j: m, m: j }; });
    dire('avertissement', 'Les dates sont écrites mois/jour (format américain) : elles ont été lues ainsi. Vérifiez les mois ci-dessous.');
    return;
  }
  if (invalides.length) dire('erreur', `Date impossible (mois supérieur à 12) : ${lignes(invalides.map((l) => l.n))}. Corrigez la date dans le texte lu.`);
}

// ------------------------------------------------------------------ analyse complète
/**
 * Lit un tableau collé et prépare ce qui serait écrit à l'étape 4.
 * options : { annee, crdAttendu (reprise + emprunt débloqué), crdRepris (capital restant dû repris de l'an dernier),
 *             roles (choix de l'utilisateur, un rôle par colonne), debut ({ a, m } si le tableau n'a pas de dates),
 *             mode ('remplacer' | 'ajouter') }
 */
export function analyserCollage(texte, { annee, crdAttendu = null, crdRepris = null, liasse = false, roles: rolesChoisis = null, debut = null, mode = 'remplacer' } = {}) {
  if (crdRepris === null || crdRepris === undefined) crdRepris = crdAttendu;
  const constats = [];
  const dire = (niveau, texteC) => constats.push({ niveau, texte: texteC });
  const res = { constats, colonnes: [], roles: [], lignes: [], ignorees: [], mois: null, crdFin: null, rembN1: null, crdDebut: null, ok: false, besoinDebut: false, sourceRoles: null };
  const fin = () => { res.ok = !constats.some((c) => c.niveau === 'erreur') && !!res.mois; return res; };
  const t = String(texte ?? '').replace(/\r\n?/g, '\n');
  if (!t.trim()) { dire('erreur', 'Rien à lire : le texte est vide.'); return fin(); }
  if (t.length > LIMITE_CARACTERES) { dire('erreur', `Le texte lu est trop long (plus de ${LIMITE_CARACTERES.toLocaleString('fr-FR')} caractères). Copiez seulement le tableau d’amortissement.`); return fin(); }
  if (t.split('\n').length > LIMITE_LIGNES) { dire('erreur', `Le texte lu a plus de ${LIMITE_LIGNES} lignes. Copiez seulement le tableau d’amortissement.`); return fin(); }
  if (!Number.isInteger(annee)) { dire('erreur', 'Année du dossier inconnue.'); return fin(); }

  const table = construireTable(t);
  res.colonnes = table.colonnes;
  res.ignorees = table.ignorees;
  res.mode = table.mode;
  res.lignes = table.lignes;
  if (!table.lignes.length) {
    dire('erreur', 'Aucune ligne de montants trouvée. Si votre tableau est une image (photo, scan), il ne peut pas être copié : saisissez les montants dans le tableau de l’étape 4.');
    return fin();
  }
  const K = table.colonnes.length;
  if (K > MAX_COLONNES) { dire('erreur', `Le texte lu a ${K} colonnes de nombres (${MAX_COLONNES} au plus) : copiez seulement le tableau d’amortissement.`); return fin(); }
  if (table.mode === 'espaces' || table.mode === 'une-par-ligne') {
    dire('info', table.mode === 'espaces'
      ? 'Colonnes séparées par des espaces (copie d’un PDF ou d’une page) : la lecture est vérifiée par les calculs ci-dessous.'
      : 'Une valeur par ligne (copie d’un PDF) : les valeurs sont regroupées à partir de chaque date, et vérifiées par les calculs ci-dessous.');
  }
  table.infos.forEach((x) => dire('info', x));

  // ---- Rôles des colonnes : choix de l'utilisateur, sinon en-têtes, sinon calcul.
  const calcul = devinerRoles(table);
  const nomCol = (k) => `colonne ${k + 1}${table.colonnes[k] && table.colonnes[k].libelle ? ` (« ${table.colonnes[k].libelle} »)` : ''}`;
  let roles, faibles = [];
  if (Array.isArray(rolesChoisis) && rolesChoisis.length === K) {
    roles = rolesChoisis.map((r) => (ROLES.includes(r) ? r : null)); res.sourceRoles = 'choix';
  } else {
    let parEntetes = table.rolesEntetes ? table.rolesEntetes.slice() : table.entetes ? table.entetes.map((e) => { const r = roleEntete(e); return r && r !== 'date' && r !== 'ignorer' ? r : null; }) : null;
    if (parEntetes && aDesDoublons(parEntetes)) { dire('info', 'Les titres des colonnes donnent deux fois le même nom : colonnes reconnues par le calcul.'); parEntetes = null; }
    const utilisable = parEntetes && parEntetes.includes('capital') && (parEntetes.includes('interets') || parEntetes.includes('mixte'));
    if (utilisable) {
      roles = parEntetes; res.sourceRoles = 'entetes';
      const conflits = calcul.roles.map((r, k) => (r && r !== roles[k] && !calcul.faibles.includes(k) ? k : -1)).filter((k) => k >= 0);
      if (conflits.length) dire('avertissement', `Les titres et les calculs ne disent pas la même chose : ${conflits.map((k) => `${nomCol(k)} titrée « ${LIBELLE_ROLE[roles[k] || 'ignorer']} », mais les calculs y voient « ${LIBELLE_ROLE[calcul.roles[k]]} »`).join(' ; ')}. Vérifiez les colonnes ci-dessous.`);
    } else {
      roles = calcul.roles; res.sourceRoles = 'calcul'; faibles = calcul.faibles;
      if (table.enteteIncompatible) dire('info', `Titres de colonnes trouvés, mais ils ne correspondent pas aux ${K} colonnes de montants : colonnes reconnues par le calcul.`);
      else if (roles.some(Boolean)) dire('info', 'Pas de titres de colonnes utilisables : colonnes reconnues par le calcul.');
    }
  }
  res.roles = roles;
  const kc = (r) => roles.indexOf(r);
  for (const r of ROLES_UNIQUES) if (roles.filter((x) => x === r).length > 1) dire('erreur', `Deux colonnes sont marquées « ${LIBELLE_ROLE[r]} ». Choisissez-en une seule.`);
  const titreMixte = table.colonnes.findIndex((c, k) => roleEntete(c.libelle) === 'mixte' && ['interets', 'assurance'].includes(roles[k]));
  if (titreMixte >= 0) roles[titreMixte] = 'mixte';
  if (kc('mixte') >= 0 && kc('interets') >= 0 && kc('assurance') >= 0) roles[kc('mixte')] = null;
  if (kc('mixte') >= 0) dire('erreur', 'Une colonne regroupe intérêts et assurance : ils vont dans deux cases différentes de la liasse, l’appli ne peut pas les séparer. Si votre tableau a aussi une colonne d’assurance seule, choisissez les colonnes ci-dessous ; sinon saisissez les montants à la main.');
  if (kc('horsass') >= 0) { roles[kc('horsass')] = null; dire('info', 'Colonne « échéance hors assurance » non utilisée pour les contrôles.'); }
  if (kc('capital') < 0 || kc('interets') < 0) {
    if (kc('mixte') < 0) dire('erreur', 'Les colonnes « Capital remboursé » et « Intérêts » n’ont pas été reconnues. Indiquez-les dans la liste au-dessus de chaque colonne.');
    return fin();
  }
  if (constats.some((c) => c.niveau === 'erreur')) return fin();
  const peutVerifier = kc('echeance') >= 0 || kc('crd') >= 0;
  if (!peutVerifier) dire('avertissement', 'Ni « échéance » ni « capital restant dû » dans ce tableau : les colonnes ne peuvent pas être vérifiées par le calcul. Vérifiez sur les lignes ci-dessous que capital, intérêts et assurance sont dans la bonne colonne.');
  const faiblesUtiles = faibles.filter((k) => ['capital', 'interets', 'assurance', 'autre'].includes(roles[k]));
  if (faiblesUtiles.length) {
    dire('avertissement', `Sans titres de colonnes, ${faiblesUtiles.map((k) => `« ${LIBELLE_ROLE[roles[k]]} » (colonne ${k + 1})`).join(', ')} : déduit de l’évolution des montants, sans calcul qui le prouve. Vérifiez (une colonne de taux, par exemple, ressemble à une assurance).`);
  }

  // ---- Lignes de données (hors total), lignes décalées.
  const decalees = table.lignes.filter((l) => l.decalee !== undefined && !l.total);
  let L = table.lignes.filter((l) => !l.total && l.decalee === undefined);
  const totaux = table.lignes.filter((l) => l.total && l.decalee === undefined && /total/i.test(l.brut) && !/sous|report/i.test(l.brut));
  const reports = table.lignes.filter((l) => l.total && !totaux.includes(l));
  if (reports.length) dire('info', `${pluriel(reports.length, 'ligne')} de report ou de sous-total ignorée${reports.length > 1 ? 's' : ''} (${lignes(reports.map((l) => l.n))}).`);

  // ---- Dates : présentes, ou première échéance choisie par l'utilisateur.
  if (!table.avecDates) {
    res.besoinDebut = true;
    if (!debut || !(debut.a >= 1990 && debut.a <= 2100 && debut.m >= 1 && debut.m <= 12)) {
      dire('erreur', 'Le tableau n’a pas de dates. Indiquez le mois de la première ligne (échéances mensuelles).');
      return fin();
    }
    L.forEach((l, i) => { const m0 = debut.m - 1 + i; l.date = { j: null, m: (m0 % 12) + 1, a: debut.a + Math.floor(m0 / 12) }; });
    dire('avertissement', `Pas de dates dans le tableau : une échéance par mois à partir de ${MOIS_NOMS[debut.m - 1]} ${debut.a}. Vérifiez sur le tableau de la banque que les échéances sont bien mensuelles et sans interruption.`);
  } else {
    // Une ligne de montants sans date au milieu du tableau est un problème ; au-dessus ou en dessous (résumé du prêt,
    // pied de page), elle n'en fait pas partie.
    const datees = L.filter((l) => l.date);
    const nMin = Math.min(...datees.map((l) => l.n)), nMax = Math.max(...datees.map((l) => l.n));
    const sansDate = L.filter((l) => !l.date);
    const dedans = sansDate.filter((l) => l.n > nMin && l.n < nMax);
    const dehors = sansDate.filter((l) => !dedans.includes(l));
    if (dedans.length) dire('erreur', `${pluriel(dedans.length, 'ligne')} de montants sans date lisible au milieu du tableau (${lignes(dedans.map((l) => l.n))}). Corrigez la date ou retirez ces lignes du texte lu.`);
    if (dehors.length) dire('avertissement', `${pluriel(dehors.length, 'ligne')} avec autant de montants qu’une échéance mais sans date lisible, juste avant ou après le tableau, non comptée${dehors.length > 1 ? 's' : ''} (${lignes(dehors.map((l) => l.n))}). Échéance dont la date est mal copiée ? Vérifiez.`);
    L = datees;
    choisirFormatDates(L, dire);
    L = L.filter((l) => l.date.m <= 12);
    const cle = (l) => l.date.a * 10000 + l.date.m * 100 + (l.date.j || 0);
    const croissant = L.every((l, i) => i === 0 || cle(l) >= cle(L[i - 1]));
    const decroissant = L.every((l, i) => i === 0 || cle(l) <= cle(L[i - 1]));
    if (!croissant && decroissant) { L.reverse(); dire('info', 'Tableau dans l’ordre inverse (le plus récent en haut) : remis dans l’ordre des dates.'); }
    else if (!croissant) { L.sort((a, b) => cle(a) - cle(b)); dire('avertissement', 'Les dates ne se suivent pas dans l’ordre : les lignes ont été triées par date. Vérifiez qu’aucune ligne n’a été mal copiée.'); }
  }
  if (!L.length) { dire('erreur', 'Aucune échéance datée lisible.'); return fin(); }

  // ---- Valeurs illisibles, lignes décalées, négatifs, doublons.
  const utiles = roles.map((r, k) => (r ? k : -1)).filter((k) => k >= 0);
  const enjeu = (l) => l.date && (l.date.a === annee || l.date.a === annee + 1);
  const illisibles = L.filter((l) => utiles.some((k) => l.montants[k] !== null && typeof l.montants[k] === 'object'));
  if (illisibles.filter(enjeu).length) dire('erreur', `Montant illisible ${lignes(illisibles.filter(enjeu).map((l) => l.n))} : ${illisibles.filter(enjeu).slice(0, 3).map((l) => `« ${utiles.map((k) => l.montants[k]).find((x) => x && typeof x === 'object').illisible} »`).join(', ')}.`);
  const datees0 = table.lignes.filter((l) => l.date);
  const n0 = datees0.length ? Math.min(...datees0.map((l) => l.n)) : 0, n1 = datees0.length ? Math.max(...datees0.map((l) => l.n)) : Infinity;
  const horsTableau = decalees.filter((l) => !l.date && (l.n < n0 || l.n > n1));
  if (horsTableau.length) dire('info', `${pluriel(horsTableau.length, 'ligne')} avec des nombres hors du tableau (résumé du prêt, pied de page) ignorée${horsTableau.length > 1 ? 's' : ''} : ${lignes(horsTableau.map((l) => l.n))}.`);
  const dec = decalees.filter((l) => !horsTableau.includes(l) && (!l.date || enjeu(l)));
  if (dec.length) dire('erreur', `${lignes(dec.map((l) => l.n))} : nombre de montants différent des autres lignes (${dec[0].decalee} au lieu de ${K}). Une case vide ou deux colonnes collées ? Copiez le tableau depuis un tableur, ou complétez la ligne (0 ou « - » pour une case vide).`);
  else if (decalees.filter((l) => !horsTableau.includes(l)).length) dire('avertissement', `${lignes(decalees.filter((l) => !horsTableau.includes(l)).map((l) => l.n))} (hors ${annee} et ${annee + 1}) : nombre de montants différent, ligne${decalees.length > 1 ? 's' : ''} non lue${decalees.length > 1 ? 's' : ''}.`);
  const v = (l, r) => (kc(r) >= 0 ? num(l.montants[kc(r)]) : 0) ?? 0;
  const autres = (l) => roles.reduce((s, x, k) => s + (x === 'autre' ? num(l.montants[k]) ?? 0 : 0), 0);
  const lisibles = L.filter((l) => !illisibles.includes(l));
  const negatifs = lisibles.filter((l) => ['capital', 'interets', 'assurance'].some((r) => v(l, r) < 0));
  if (negatifs.filter(enjeu).length) {
    const differe = negatifs.filter(enjeu).some((l) => v(l, 'capital') < 0);
    dire('erreur', `Montant négatif dans le capital, les intérêts ou l’assurance : ${lignes(negatifs.filter(enjeu).map((l) => l.n))}.${differe ? ' Capital négatif : différé total (intérêts ajoutés au capital) ? Ce cas n’est pas pris en charge par le collage : saisissez les montants à la main.' : ''}`);
  }
  const vus = new Map(), doublons = [];
  for (const l of lisibles) {
    const k = `${l.date.a}-${l.date.m}-${l.date.j}|${l.montants.join('|')}`;
    if (vus.has(k)) doublons.push(l.n); else vus.set(k, l.n);
  }
  if (doublons.length) dire('erreur', `Ligne en double : ${lignes(doublons)}. Retirez le doublon : il serait compté deux fois.`);
  if (!lisibles.length) return fin();

  // ---- Contrôle 1 : échéance = capital + intérêts + assurance (+ frais).
  let echeanceOk = false, chaineOk = false;
  if (kc('echeance') >= 0) {
    const fausses = lisibles.filter((l) => !egal(v(l, 'echeance'), v(l, 'capital') + v(l, 'interets') + v(l, 'assurance') + autres(l)));
    if (!fausses.length) { echeanceOk = true; dire('ok', `Sur chaque ligne, capital + intérêts${kc('assurance') >= 0 ? ' + assurance' : ''}${kc('autre') >= 0 ? ' + frais' : ''} = échéance.`); }
    else if (fausses.length > lisibles.length / 2) dire('erreur', `Sur la plupart des lignes, capital + intérêts${kc('assurance') >= 0 ? ' + assurance' : ''} ne donne pas l’échéance : les colonnes sont sans doute mal reconnues. Vérifiez-les.`);
    else {
      // Chaque échéance en cause : sa date, les montants, l'écart ; et si elle compte pour l'année du dossier.
      const somme = `capital + intérêts${kc('assurance') >= 0 ? ' + assurance' : ''}${kc('autre') >= 0 ? ' + frais' : ''}`;
      const detail = (l) => { const s = c2(v(l, 'capital') + v(l, 'interets') + v(l, 'assurance') + autres(l)), e = c2(v(l, 'echeance') - s);
        return `échéance du ${String(l.date.j).padStart(2, '0')}/${String(l.date.m).padStart(2, '0')}/${l.date.a} : le total de la banque est ${eurosTxt(v(l, 'echeance'))}, mais ${somme} = ${eurosTxt(s)} (écart de ${eurosTxt(Math.abs(e))})`; };
      const enumerer = (L) => L.slice(0, 3).map(detail).join(' ; ') + (L.length > 3 ? ` ; et ${L.length - 3} autre${L.length > 4 ? 's' : ''}` : '');
      const dansAnnee = fausses.filter((l) => l.date.a === annee), horsAnnee = fausses.filter((l) => l.date.a !== annee);
      if (dansAnnee.length) dire('avertissement', `${enumerer(dansAnnee).replace(/^é/, 'É')}. Sans doute des frais, ou une ligne mal copiée : vérifiez sur le tableau de la banque.`);
      if (horsAnnee.length) dire('info', `${enumerer(horsAnnee).replace(/^é/, 'É')}. Sans doute des frais (souvent sur la première échéance). ${horsAnnee.length > 1 ? 'Ces échéances ne sont' : 'Cette échéance n’est'} pas en ${annee} : aucun effet sur votre déclaration.`);
    }
  }

  // ---- Contrôle 2 : le capital restant dû baisse du capital remboursé (après l'échéance, ou avant selon les banques).
  let crdAvant = false;
  if (kc('crd') >= 0) {
    const rupt = (avantEch) => {
      const out = [];
      for (let i = 1; i < lisibles.length; i++) {
        const prec = lisibles[i - 1], cour = lisibles[i];
        if (!egal(v(prec, 'crd') - v(avantEch ? prec : cour, 'capital'), v(cour, 'crd'))) out.push(cour.n);
      }
      return out;
    };
    let ruptures = rupt(false);
    const ruptAvant = rupt(true);
    if (ruptures.length > (lisibles.length - 1) / 2 && ruptAvant.length < ruptures.length) { crdAvant = true; ruptures = ruptAvant; }
    if (crdAvant) dire('info', 'Le capital restant dû du tableau est celui d’avant chaque échéance : pris en compte pour le 1er janvier et le 31 décembre.');
    if (!ruptures.length) { chaineOk = true; dire('ok', 'Le capital restant dû baisse exactement du capital remboursé, ligne après ligne.'); }
    else if (ruptures.length > (lisibles.length - 1) / 2) dire('erreur', 'Le capital restant dû ne baisse pas du capital remboursé sur la plupart des lignes : colonnes sans doute mal reconnues. Vérifiez-les.');
    else dire('avertissement', `Le capital restant dû ne baisse pas du capital remboursé ${lignes(ruptures)}. Ligne manquante, remboursement anticipé ou différé ? Vérifiez sur le tableau de la banque.`);
  }
  const crdApres = (l) => (crdAvant ? c2(v(l, 'crd') - v(l, 'capital')) : v(l, 'crd'));

  // ---- Total de la banque.
  let depuis = 0;   // un total peut couvrir tout le tableau, ou seulement les lignes depuis le total précédent (total de l'année)
  for (const tl of totaux) {
    const tot = num(tl.montants[kc('capital')]);
    if (tot === null) continue;
    const partiel = c2(lisibles.filter((l) => l.n > depuis && l.n < tl.n).reduce((s, l) => s + v(l, 'capital'), 0));
    depuis = tl.n;
    if (totaux.length > 1 && egal(tot, partiel, 0.05)) { dire('ok', `Ligne ${tl.n} : le total de la banque correspond aux lignes qu’il couvre (capital ${eurosTxt(tot)}).`); continue; }
    const somme = c2(lisibles.reduce((s, l) => s + v(l, 'capital'), 0));
    if (egal(tot, somme, 0.05)) dire('ok', `La ligne de total de la banque correspond à la somme des lignes (capital ${eurosTxt(somme)}).`);
    else dire('avertissement', `Ligne ${tl.n} (total) : capital ${eurosTxt(tot)}, mais la somme des lignes fait ${eurosTxt(somme)}. Une ligne manque peut-être, ou le total couvre d’autres années.`);
  }

  // ---- Échéances de l'année déclarée.
  const N = lisibles.filter((l) => l.date.a === annee);
  const N1 = L.filter((l) => l.date.a === annee + 1);
  const avant = lisibles.filter((l) => l.date.a < annee);
  const apres = L.filter((l) => l.date.a > annee + 1);
  if (!L.some((l) => l.date.a === annee)) {
    const as = [...new Set(L.map((l) => l.date.a))].sort();
    dire('erreur', `Aucune échéance en ${annee} dans ce tableau (années trouvées : ${as.join(', ') || 'aucune'}). Copiez la partie du tableau qui couvre ${annee}.`);
    return fin();
  }
  if (!N.length) return fin();

  // Périodicité : l'écart le plus fréquent entre deux échéances (en mois).
  const idx = (l) => l.date.a * 12 + l.date.m - 1;
  const ecarts = new Map();
  lisibles.forEach((l, i) => { if (i) { const e = idx(l) - idx(lisibles[i - 1]); if (e > 0) ecarts.set(e, (ecarts.get(e) || 0) + 1); } });
  const pas = [...ecarts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 1;
  if (pas !== 1) dire('info', `Échéances ${{ 3: 'trimestrielles', 6: 'semestrielles', 12: 'annuelles' }[pas] ?? `tous les ${pas} mois`} : les mois sans échéance restent à zéro.`);

  // Capital restant dû avant chaque échéance de l'année : sert au 1er janvier et à la vraisemblance.
  const crdAvantLigne = (l, i) => {
    if (kc('crd') >= 0) {
      if (crdAvant) return v(l, 'crd');
      const k = lisibles.indexOf(l);
      return k > 0 ? v(lisibles[k - 1], 'crd') : c2(v(l, 'crd') + v(l, 'capital'));
    }
    if (crdAttendu && mode === 'remplacer') return c2(crdAttendu - N.slice(0, i).reduce((s, x) => s + v(x, 'capital'), 0));
    return null;
  };

  // ---- Vraisemblance : des intérêts, une assurance ou un capital énormes par rapport au capital dû trahissent une
  // mauvaise lecture (colonnes inversées, deux nombres collés en un).
  const invrais = [], assuranceHaute = [];
  const ref0 = kc('crd') >= 0 ? Math.max(...lisibles.map((l) => v(l, 'crd') + (crdAvant ? 0 : v(l, 'capital')))) : crdAvantLigne(N[0], 0);
  N.forEach((l, i) => {
    const ref = crdAvantLigne(l, i);
    if (ref === null || ref <= 0) return;
    if (v(l, 'interets') > ref * 0.01 * pas + 1) invrais.push(`ligne ${l.n} : intérêts ${eurosTxt(v(l, 'interets'))} pour ${eurosTxt(ref)} restant dû`);
    else if (ref0 > 0 && v(l, 'assurance') > ref0 * 0.005 * pas + 1) {
      const msg = `ligne ${l.n} : assurance ${eurosTxt(v(l, 'assurance'))} pour ${eurosTxt(ref0)} ${kc('crd') >= 0 ? 'de capital (le plus haut du tableau)' : 'restant dû en début d’année'}`;
      if (kc('crd') >= 0) invrais.push(msg); else assuranceHaute.push(msg);
    }
    else if (v(l, 'capital') > ref + 1) invrais.push(`ligne ${l.n} : capital remboursé ${eurosTxt(v(l, 'capital'))} pour ${eurosTxt(ref)} restant dû`);
  });
  if (assuranceHaute.length) dire('avertissement', `Assurance élevée (${assuranceHaute[0]}). Possible en fin de prêt si l’assurance est calculée sur le capital emprunté ; sinon colonnes mal reconnues. Vérifiez.`);
  if (invrais.length) dire('erreur', `Montants invraisemblables (${invrais.slice(0, 2).join(' ; ')}${invrais.length > 2 ? ` ; et ${invrais.length - 2} autre${invrais.length > 3 ? 's' : ''}` : ''}). Colonnes mal reconnues, ou deux nombres collés en un ? Vérifiez les colonnes.`);
  // Sans capital restant dû pour prouver le capital : un capital qui baisse pendant que les intérêts montent trahit
  // deux colonnes inversées (dans un prêt, c'est l'inverse).
  const serie = lisibles.length >= 6 ? lisibles : N;
  const baisse = (xs) => xs.every((x, i) => i === 0 || x < xs[i - 1]), monte = (xs) => xs.every((x, i) => i === 0 || x > xs[i - 1]);
  const constante = (xs) => xs.every((x) => egal(x, xs[0], 0.005));
  if (!chaineOk && serie.length >= 6) {
    if (baisse(serie.map((l) => v(l, 'capital'))) && monte(serie.map((l) => v(l, 'interets')))) dire('erreur', 'Le « capital remboursé » baisse et les « intérêts » montent d’une échéance à l’autre : c’est l’inverse dans un prêt. Les deux colonnes semblent inversées : vérifiez-les.');
  }
  // Intérêts fixes et assurance qui baisse : dans un prêt c'est en général l'inverse.
  if (kc('assurance') >= 0 && serie.length >= 6 && constante(serie.map((l) => v(l, 'interets'))) && baisse(serie.map((l) => v(l, 'assurance')))) {
    dire(res.sourceRoles === 'choix' ? 'avertissement' : 'erreur', 'Les « intérêts » sont les mêmes à chaque échéance et l’« assurance » baisse : c’est en général l’inverse. Vérifiez ces deux colonnes, et corrigez leur nom au-dessus du tableau.');
  }
  // Copie de PDF : l'ordre des titres peut différer de celui des colonnes ; les calculs ne distinguent pas intérêts et assurance.
  // Intérêts qui varient et assurance fixe (ou nulle) : l'ordre est confirmé par les montants eux-mêmes.
  const ordreConfirme = serie.length >= 3 && !constante(serie.map((l) => v(l, 'interets'))) && constante(serie.map((l) => v(l, 'assurance')));
  if ((table.mode === 'espaces' || table.mode === 'une-par-ligne') && res.sourceRoles === 'entetes' && kc('assurance') >= 0 && !ordreConfirme) {
    dire('avertissement', 'Copie de PDF : l’ordre des titres peut différer de celui des colonnes, et aucun calcul ne distingue les intérêts de l’assurance. Vérifiez sur les lignes ci-dessous que ces deux colonnes sont dans le bon ordre.');
  }
  const ambigus = N.flatMap((l) => (l.ambigus || []).map((a, k) => (a && utiles.includes(k) ? { l, a } : null)).filter(Boolean));
  if (ambigus.length && !(echeanceOk || chaineOk)) {
    dire('avertissement', `Certains nombres peuvent se lire de deux façons (${ambigus.slice(0, 2).map((x) => `ligne ${x.l.n} : « ${x.a.replace(' et ', ' ')} » ou bien ${x.a}`).join(' ; ')}) et aucun calcul ne permet de trancher. Vérifiez sur le tableau de la banque, ou copiez-le depuis un tableur.`);
  }

  // ---- Répartition par mois.
  const mois = Array.from({ length: 12 }, () => ({ capital: 0, interets: 0, assurance: 0, nb: 0 }));
  for (const l of N) {
    const m = mois[l.date.m - 1];
    m.capital += v(l, 'capital'); m.interets += v(l, 'interets'); m.assurance += v(l, 'assurance'); m.nb++;
  }
  mois.forEach((m) => { m.capital = c2(m.capital); m.interets = c2(m.interets); m.assurance = c2(m.assurance); });
  res.mois = mois;
  dire('ok', `${pluriel(N.length, 'échéance')} en ${annee} : capital ${eurosTxt(c2(mois.reduce((s, m) => s + m.capital, 0)))}, intérêts ${eurosTxt(c2(mois.reduce((s, m) => s + m.interets, 0)))}, assurance ${eurosTxt(c2(mois.reduce((s, m) => s + m.assurance, 0)))}.`);
  const triples = mois.map((m, i) => (m.nb >= 3 ? MOIS_NOMS[i] : null)).filter(Boolean);
  const doubles = mois.map((m, i) => (m.nb === 2 ? MOIS_NOMS[i] : null)).filter(Boolean);
  if (triples.length) dire('erreur', `Trois échéances ou plus le même mois (${triples.join(', ')}) : les dates sont sans doute mal lues. Vérifiez la colonne des dates.`);
  if (doubles.length) dire('avertissement', `Deux échéances le même mois (${doubles.join(', ')}) : elles sont additionnées. Remboursement anticipé ou deuxième prêt ? Vérifiez.`);

  // ---- Couverture : chaque échéance attendue (selon la périodicité) doit être là.
  const premiereIdx = idx(lisibles[0]), derniereIdx = idx(lisibles.at(-1));
  const finDuPret = kc('crd') >= 0 && egal(crdApres(lisibles.at(-1)), 0, 0.5);
  const presentIdx = new Set(L.map(idx));
  const nomIdx = (x) => `${MOIS_NOMS[x % 12]} ${Math.floor(x / 12)}`;
  const couverture = (a) => {
    const att = Array.from({ length: 12 }, (_, m) => a * 12 + m).filter((x) => (((x - premiereIdx) % pas) + pas) % pas === 0);
    return {
      trous: att.filter((x) => x > premiereIdx && x < derniereIdx && !presentIdx.has(x)),
      avantDebut: att.filter((x) => x < premiereIdx),
      apresFin: att.filter((x) => x > derniereIdx),
    };
  };
  const cN = couverture(annee);
  if (cN.trous.length) dire('avertissement', `Pas d’échéance en ${cN.trous.map(nomIdx).join(', ')}, alors qu’il y en a avant et après. Ligne oubliée ?`);
  if (cN.avantDebut.length) {
    if (crdRepris > 0 && mode === 'remplacer') dire('avertissement', `Ce tableau commence en ${nomIdx(premiereIdx)}, mais l’étape 2 indique un emprunt en cours au 1er janvier : les échéances d’avant manquent. Copiez le tableau depuis le début de ${annee}.`);
    else if (kc('crd') < 0 && crdAttendu > 0) dire('avertissement', `Première échéance en ${nomIdx(premiereIdx)}. Sans colonne « capital restant dû », rien ne prouve qu’il n’en manque pas avant : vérifiez que c’est bien la première échéance du prêt.`);
    else dire('info', `Première échéance en ${nomIdx(premiereIdx)} : les mois précédents restent à zéro (prêt débloqué en cours d’année).`);
  }
  if (cN.apresFin.length) {
    if (finDuPret) dire('info', `Dernière échéance en ${nomIdx(derniereIdx)} : le prêt est remboursé.`);
    else dire('avertissement', `Ce tableau s’arrête en ${nomIdx(derniereIdx)}. Copiez aussi la fin de ${annee} et l’année ${annee + 1}.`);
  }

  // ---- Capital restant dû au 1er janvier (contrôle avec l'étape 2) et au 31/12.
  if (kc('crd') >= 0) {
    res.crdDebut = avant.length ? crdApres(avant.at(-1)) : crdAvantLigne(N[0], 0);
    res.crdFin = crdApres(N.at(-1));
    if (mode === 'ajouter') dire('info', `Ce prêt : ${eurosTxt(res.crdDebut)} restant dû au 1er janvier. Le contrôle avec l’étape 2 porte sur l’ensemble de vos prêts : voyez l’étape 6.`);
    else if (crdAttendu !== null && crdAttendu !== undefined) {
      if (egal(res.crdDebut, crdAttendu, 1)) dire('ok', `Capital restant dû au 1er janvier : ${eurosTxt(res.crdDebut)}, comme à l’étape 2.`);
      else if (liasse && egal(crdAttendu, crdRepris, 0.01) && crdAttendu > res.crdDebut && crdAttendu - res.crdDebut <= PLAFOND_CAUTION) dire('avertissement', `Votre liasse de l’an dernier indique ${eurosTxt(c2(crdAttendu - res.crdDebut))} de plus que ce tableau au 1er janvier. C’est souvent la caution de votre locataire, comptée dans la case 156 : dans ce cas, vous n’avez rien à faire. Sinon, relisez la case 156 (étape 2).`);
      else dire('avertissement', `Capital restant dû au 1er janvier selon ce tableau : ${eurosTxt(res.crdDebut)}. L’appli attend ${eurosTxt(crdAttendu)} (étape 2, plus l’emprunt débloqué cette année). Prêt débloqué en ${annee} : indiquez-le dans « Emprunt débloqué » ; sinon vérifiez l’étape 2.`);
    }
    dire('ok', `Capital restant dû au 31/12/${annee} selon la banque : ${eurosTxt(res.crdFin)}.`);
  } else dire('info', 'Pas de colonne « capital restant dû » : le capital au 31/12 ne sera pas rempli.');

  // ---- Capital à rembourser l'an prochain (case 195) : seulement si toutes les échéances attendues de N+1 sont là.
  const c1 = couverture(annee + 1);
  const N1douteuses = N1.filter((l) => illisibles.includes(l)).length + decalees.filter((l) => l.date && l.date.a === annee + 1).length;
  if (N1douteuses) dire('avertissement', `Montant illisible dans les échéances de ${annee + 1} : le capital à rembourser l’an prochain (case 195) n’est pas rempli.`);
  else if (finDuPret && derniereIdx < (annee + 1) * 12) { res.rembN1 = 0; dire('ok', `Rien à rembourser en ${annee + 1} : le prêt se termine en ${annee}.`); }
  else if (c1.trous.length) dire('avertissement', `Échéance${c1.trous.length > 1 ? 's' : ''} manquante${c1.trous.length > 1 ? 's' : ''} en ${c1.trous.map(nomIdx).join(', ')} : le capital à rembourser l’an prochain (case 195) n’est pas rempli. Vérifiez le texte collé.`);
  else if (c1.apresFin.length && !finDuPret) dire('avertissement', `Ce tableau ne couvre pas toute l’année ${annee + 1} : le capital à rembourser l’an prochain (case 195) n’est pas rempli. Copiez aussi les échéances jusqu’en décembre ${annee + 1}, ou saisissez-le à la main.`);
  else {
    res.rembN1 = c2(N1.reduce((s, l) => s + v(l, 'capital'), 0));
    dire('ok', `Capital à rembourser en ${annee + 1} : ${eurosTxt(res.rembN1)} (${pluriel(N1.length, 'échéance')}${finDuPret ? ', fin du prêt' : ''}).`);
  }
  // Le capital remboursé ne peut pas dépasser ce qui restait dû.
  if (crdAttendu > 0 && mode === 'remplacer') {
    const capN = c2(mois.reduce((s2, m) => s2 + m.capital, 0));
    if (capN > crdAttendu + 1) dire('erreur', `Capital remboursé en ${annee} (${eurosTxt(capN)}) supérieur au capital restant dû au 1er janvier (${eurosTxt(crdAttendu)}) : lecture fausse ou étape 2 à vérifier.`);
    else if (res.rembN1 !== null && res.rembN1 > c2(crdAttendu - capN) + 1) dire('erreur', `Capital à rembourser en ${annee + 1} (${eurosTxt(res.rembN1)}) supérieur à ce qui reste dû fin ${annee} (${eurosTxt(c2(crdAttendu - capN))}) : lecture fausse ou étape 2 à vérifier.`);
  }
  if (res.crdFin !== null && res.rembN1 !== null && res.rembN1 > res.crdFin + 1) dire('erreur', `Capital à rembourser en ${annee + 1} (${eurosTxt(res.rembN1)}) supérieur au capital restant dû au 31/12 (${eurosTxt(res.crdFin)}) : lecture fausse.`);
  if (mode === 'ajouter' && res.rembN1 === null) dire('avertissement', `La case 195 (capital à rembourser en ${annee + 1}) gardera seulement le montant déjà saisi : ajoutez-y à la main la part de ce prêt, sinon elle sera trop basse.`);
  if (mode === 'ajouter' && res.crdFin === null) dire('avertissement', 'Le capital restant dû au 31/12 gardera seulement le montant déjà saisi : ajoutez-y à la main celui de ce prêt.');

  // ---- Frais : compris dans l'échéance mais non repris ici.
  if (kc('autre') >= 0) {
    const frais = c2(N.reduce((s, l) => s + autres(l), 0));
    if (frais > 0) dire('avertissement', `Frais compris dans les échéances de ${annee} : ${eurosTxt(frais)}. Ils ne sont pas repris ici : s’ils sont déductibles, saisissez-les à l’étape 5 (catégorie « Frais du prêt »).`);
  }

  // ---- Lignes ignorées : toujours dites.
  const ign = table.ignorees.filter((x) => x.raison !== 'en-tête' && x.texte);
  if (ign.length) dire('info', `${pluriel(ign.length, 'ligne')} sans montants ignorée${ign.length > 1 ? 's' : ''} (titres, textes) : ${lignes(ign.map((x) => x.n))}.`);
  const dateesSans = table.ignorees.filter((x) => x.raison === 'ligne datée sans montants lisibles');
  if (dateesSans.length) {
    const nMin = Math.min(...L.map((l) => l.n)), nMax = Math.max(...L.map((l) => l.n));
    const dansN = dateesSans.filter((x) => { const d = trouverDate(x.texte); return x.n > nMin && x.n < nMax && d && (d.date.a === annee || d.date.a === annee + 1); });
    if (dansN.length) dire('erreur', `${lignes(dansN.map((x) => x.n))} : une date de ${annee} ou ${annee + 1} sans montants lisibles. Ligne coupée ?`);
  }
  if (apres.length) dire('info', `${pluriel(apres.length, 'échéance')} après ${annee + 1} non utilisée${apres.length > 1 ? 's' : ''}.`);
  if (avant.length) dire('info', `${pluriel(avant.length, 'échéance')} avant ${annee} non utilisée${avant.length > 1 ? 's' : ''} (sauf pour le contrôle du 1er janvier).`);
  return fin();
}

/**
 * Ce que la validation écrirait : liste de { chemin, avant, apres } pour store.modifierMontants().
 * mode 'remplacer' : les 12 mois sont remplacés (un mois sans échéance passe à zéro) ; le capital au 31/12 et la
 *   case 195 non lus sont vidés : une ancienne valeur ne reste jamais en place sans qu'on le sache ;
 * mode 'ajouter' : les montants s'ajoutent à ceux déjà saisis (deuxième prêt).
 */
export function propositions(analyse, dossier, mode = 'remplacer') {
  if (!analyse || !analyse.ok || !analyse.mois) return [];
  const out = [];
  const E = dossier.emprunt;
  const plus = (a, b) => c2((Number(a) || 0) + b);
  analyse.mois.forEach((m, i) => {
    for (const k of ['capital', 'interets', 'assurance']) {
      const avant = E.mois[i][k];
      const apres = mode === 'ajouter' ? plus(avant, m[k]) : m[k];
      if (avant !== apres) out.push({ chemin: `emprunt.mois.${i}.${k}`, avant, apres });
    }
  });
  const champ = (chemin, avant, lu) => {
    let apres;
    if (lu === null) apres = mode === 'ajouter' ? avant : null;
    else apres = mode === 'ajouter' ? plus(avant, lu) : lu;
    if (avant !== apres) out.push({ chemin, avant, apres });
  };
  champ('emprunt.crdBanque', E.crdBanque, analyse.crdFin);
  champ('foyer.rembN1', dossier.foyer.rembN1, analyse.rembN1);
  return out;
}

/** Des montants sont-ils déjà saisis à l'étape 4 ? */
export const dejaSaisi = (dossier) => dossier.emprunt.mois.some((m) => ['capital', 'interets', 'assurance'].some((k) => Number(m[k])));
