// Étape 5 : import d'un relevé de compte bancaire (fichier Excel, CSV ou OFX de la banque, copier-coller de son site, ou PDF
// lu par js/pdf-releve.js).
//
// Principe, comme pour le tableau d'emprunt : rien n'est écrit en silence.
//   1. lireReleve() lit les opérations (date, libellé, montant signé : + crédit, − débit).
//   2. analyserReleve() range chaque opération de l'année : déjà dans le journal (rapprochée d'une ligne),
//      échéance d'emprunt (étape 4), hors de l'année, doublon probable, ou nouvelle (catégorie proposée ou à choisir).
//   3. Le récapitulatif montre tout ; l'utilisateur choisit les catégories ; lignesAEcrire() prépare les lignes.
// Module sans accès à l'écran : il est testé seul (tests/releve.test.mjs).

import { lireNombre } from './ui.js';
import { trouverDate } from './emprunt-collage.js';
import { CAT, CATEGORIES } from './categories.js';
import { baseDe, lireChoix, nomChoix } from './categories-perso.js';
import { habitude, libelleJournal, remarqueImport, libelleBanque } from './habitudes.js';

export const LIMITE_CARACTERES = 2000000;   // un relevé d'un an : quelques dizaines de Ko ; 2 Mo au plus
export const LIMITE_OPERATIONS = 2500;
export const LIMITE_COLONNES = 40;
export const ECART_JOURS = 10;              // rapprochement : une ligne du journal à moins de 10 jours, même montant
const c2 = (x) => Math.round(x * 100) / 100;
const cts = (x) => Math.round(x * 100);
const eurosTxt = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + '\u00a0€';
const ESPACES = /[\u00a0\u202f\u2007\u2009]/g;
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const iso = (d) => `${d.a}-${String(d.m).padStart(2, '0')}-${String(d.j).padStart(2, '0')}`;
// Numéro de jour d'une date AAAA-MM-JJ, gardé en mémoire (au plus quelques centaines de dates différentes).
const NUM_JOUR = new Map();
const numJour = (a) => {
  let n = NUM_JOUR.get(a);
  if (n === undefined) {
    if (NUM_JOUR.size > 5000) NUM_JOUR.clear();
    n = Math.round(Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) / 86400000);
    NUM_JOUR.set(a, n);
  }
  return n;
};
const jours = (a, b) => numJour(a) - numJour(b);

// ------------------------------------------------------------------ lecture
/** Texte d'un fichier : UTF-8, sinon Windows-1252 (les exports CSV des banques françaises le sont souvent). */
export function decoderFichier(octets) {
  if (octets[0] === 0xff && octets[1] === 0xfe) return new TextDecoder('utf-16le').decode(octets.subarray(2));
  if (octets[0] === 0xfe && octets[1] === 0xff) return new TextDecoder('utf-16be').decode(octets.subarray(2));
  const u = new TextDecoder('utf-8', { fatal: false }).decode(octets);
  if (!u.includes('\ufffd')) return u.replace(/^\ufeff/, '');
  return new TextDecoder('windows-1252').decode(octets);
}

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const entites = (s) => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,6});/gi, (t, e) => {
  if (e[0] !== '#') return ENTITES[e.toLowerCase()] ?? t;
  const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return c > 31 && c < 0x110000 && !(c >= 0x7f && c <= 0x9f) ? String.fromCodePoint(c) : ' ';
});
/** Montant OFX : point décimal (norme), signe éventuel, virgules de milliers tolérées. */
function montantOFX(s) {
  let t = String(s || '').replace(/\s/g, '').replace(/^\+/, '');
  if (/\.\d{1,2}$/.test(t)) t = t.replace(/,/g, '').replace('.', ',');
  const n = lireNombre(t);
  return typeof n === 'number' ? n : null;
}

function lireOFX(texte) {
  const ops = [];
  const comptes = new Set([...texte.matchAll(/<ACCTID>\s*([^<\r\n]*)/gi)].map((x) => x[1].trim()));
  const blocs = texte.split(/<STMTTRN>/i).slice(1);
  blocs.forEach((b, i) => {
    const champ = (nom) => { const x = new RegExp(`<${nom}>([^<\\r\\n]*)`, 'i').exec(b); return x ? entites(x[1]).trim() : ''; };
    const dt = champ('DTPOSTED');
    let m = /^(\d{4})(\d{2})(\d{2})/.exec(dt);
    if (m && !(m[2] >= 1 && m[2] <= 12 && m[3] >= 1 && m[3] <= finDeMois(Number(m[1]), Number(m[2])))) m = null; // date impossible : illisible
    const montant = montantOFX(champ('TRNAMT'));
    const libelle = [champ('NAME'), champ('MEMO')].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    ops.push({ n: i + 1, date: m ? `${m[1]}-${m[2]}-${m[3]}` : null, libelle, montant: typeof montant === 'number' ? c2(montant) : null, brut: `${dt} ${champ('TRNAMT')} ${libelle}` });
  });
  return { format: 'OFX', ops, colonnes: null, ...(comptes.size > 1 ? { plusieursComptes: comptes.size } : {}) };
}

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
  return out.map((c) => c.replace(ESPACES, ' ').trim());
}

const ROLES_TITRES = [
  [null, /^(n°|no\b|num[ée]ro|id\b|identifiant)/],
  ['solde', /solde|balance/],
  ['devise', /^devise$|^currency$/],
  ['valeur', /date.*valeur|valeur/],
  ['date', /date|^jour$/],
  ['sens', /^sens$|^type$|^d[ée]bit ?\/ ?cr[ée]dit$|^cr[ée]dit ?\/ ?d[ée]bit$|^d ?\/ ?c$/],
  ['debit', /d[ée]bit|sortie|retrait|d[ée]pense|d[ée]caissement/],
  ['credit', /cr[ée]dit|entr[ée]e|recette|encaissement|versement/],
  ['montant', /montant|amount|somme/],
  ['libelle', /libell|description|op[ée]ration|d[ée]tail|intitul|nature|label|motif|r[ée]f[ée]rence|tiers|b[ée]n[ée]ficiaire/],
];
const roleTitre = (t) => { const x = norm(t).toLowerCase().trim(); for (const [r, re] of ROLES_TITRES) if (re.test(x)) return r; return null; };
const finDeMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
// Une cellule de date, éventuellement suivie de l'heure (« 2026-02-12 10:11:12 », « 12/02/2026 à 10h11 ») ; une date
// impossible (31/02) n'en est pas une.
// eslint-disable-next-line security/detect-unsafe-regex -- groupes optionnels sans ambiguïté, mesuré linéaire (tests)
const HEURE = /(?:T|\s|à) ?\d{1,2}[:h]\d{2}(?::\d{2}(?:[.,]\d{1,6})?)?(?:Z|[+-]\d{2}:?\d{2})?$/i;
const estDate = (s) => {
  const t = String(s || '').replace(ESPACES, ' ').trim().replace(HEURE, '');
  const d = trouverDate(t);
  return d && !/[\p{L}\d]/u.test(d.reste) && d.date.m <= 12 && d.date.j && d.date.j <= finDeMois(d.date.a, d.date.m) ? d.date : null;
};
// Colonne « sens » : D / C, débit / crédit.
const SENS = (s) => { const x = norm(s).trim().replace(/\.$/, ''); return /^(D|DB|DEBIT|-)$/.test(x) ? -1 : /^(C|CR|CREDIT|\+)$/.test(x) ? 1 : 0; };
const SENS_LETTRE = (s) => (/[A-Z]/.test(norm(s)) ? SENS(s) : 0);
// Ligne de solde, de total ou de report : le libellé commence par ces mots.
export const RE_RESUME = /^\s*(ANCIEN |NOUVEAU )?(SOLDE|TOTAL|REPORT|CUMUL|SOUS-TOTAL)\b/;
const estNombre = (s) => { const t = String(s || '').replace(/€|eur\b/gi, '').trim(); if (!t) return null; const n = lireNombre(t.replace(/^\((.*)\)$/, '-$1').replace(/^\+/, '')); return typeof n === 'number' ? n : null; };

/**
 * Lit un relevé collé ou un fichier. Renvoie { format, ops:[{n, date 'AAAA-MM-JJ'|null, libelle, montant|null, brut}],
 * colonnes:[{titre, role}]|null, erreur? }. roles : choix de l'utilisateur (un rôle par colonne) pour un CSV.
 */
export function lireReleve(texte, { roles = null } = {}) {
  const t = String(texte ?? '').replace(/\r\n?/g, '\n');
  if (!t.trim()) return { erreur: 'Rien n’a été collé ni choisi.', ops: [] };
  if (t.length > LIMITE_CARACTERES) return { erreur: 'Le relevé est trop long (plus de 2 Mo) : exportez une seule année.', ops: [] };
  if (/<STMTTRN>/i.test(t)) return lireOFX(t);
  const lignes = t.split('\n').map((b, i) => ({ n: i + 1, brut: b })).filter((l) => l.brut.trim());
  if (lignes.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  // Séparateur : tabulation, point-virgule ou virgule (champs entre guillemets respectés).
  const sep = ['\t', ';', ','].find((s) => lignes.filter((l) => decouperCSV(l.brut, s).length >= 3).length >= lignes.length * 0.6);
  if (!sep) return lireEspaces(lignes);
  const cel = lignes.map((l) => ({ ...l, c: decouperCSV(l.brut, sep) }));
  const nbCol = Math.max(...cel.map((l) => l.c.length));
  if (nbCol > LIMITE_COLONNES) return { erreur: `Plus de ${LIMITE_COLONNES} colonnes : ce fichier n'est pas un relevé de compte.`, ops: [] };
  // Lignes de solde ou de total sans date (en tête ou en pied de relevé) : pas des opérations. Une ligne datée n'est
  // jamais sautée ici : « VIR REPORT LOYER » ou « PRLV TOTAL ENERGIES » sont de vraies opérations ; une ligne datée qui
  // commence par « Solde » est signalée dans le récapitulatif.
  const resume = (l) => !l.c.some(estDate) && /^\s*((votre|vos|le|ancien|nouveau|sous)[ -])*(solde|total|report|cumul)/i.test(l.c.filter((x) => x && estNombre(x) === null).join(' ')) && l.c.filter((x) => x && !estDate(x) && estNombre(x) === null).length <= 1;
  const donnees = cel.filter((l) => !resume(l) && l.c.some(estDate) && l.c.some((x) => estNombre(x) !== null && !estDate(x)));
  if (!donnees.length) return { erreur: 'Aucune opération datée trouvée. Exportez le relevé au format Excel, CSV ou OFX depuis le site de votre banque, ou copiez le tableau des opérations.', ops: [] };
  // Titres : dernière ligne sans date avant la première opération. Les opérations commencent à la première ligne datée
  // qui suit les titres (une opération illisible en tête n'est pas sautée).
  const premiereDonnee = cel.indexOf(donnees[0]);
  // Une ligne de titres nomme au moins deux colonnes (« Solde au 15/12 » seul n'en est pas une).
  const titres = cel.slice(0, premiereDonnee).filter((l) => !l.c.some(estDate) && l.c.filter((x) => roleTitre(x)).length >= 2).at(-1);
  const debut = titres ? cel.indexOf(titres) + 1 : cel.findIndex((l) => !resume(l) && l.c.some(estDate));
  const premiere = debut;
  let r = Array.from({ length: nbCol }, (_, k) => (titres ? roleTitre(titres.c[k]) : null));
  const type = Array.from({ length: nbCol }, (_, k) => {
    const vs = donnees.map((l) => l.c[k]).filter((x) => x);
    if (!vs.length) return 'vide';
    if (vs.filter(estDate).length >= vs.length * 0.6) return 'date';
    if (vs.filter((x) => estNombre(x) !== null).length >= vs.length * 0.6) return 'nombre';
    return 'texte';
  });
  let devine = false;
  if (Array.isArray(roles) && roles.length === nbCol) r = roles.map((x) => (['date', 'libelle', 'montant', 'debit', 'credit', 'sens'].includes(x) ? x : null));
  else {
    const valeurs = (k) => donnees.map((l) => l.c[k]).filter((x) => x);
    // Un titre ne suffit pas : une colonne « Type » (virement, prélèvement…) n'est pas un sens D / C, et une colonne de
    // texte (« Nature de la dépense ») n'est pas un montant.
    r = r.map((x, k) => (x === 'sens' && !(valeurs(k).length && valeurs(k).every((y) => SENS(y))) ? null : x));
    r = r.map((x, k) => (['debit', 'credit', 'montant'].includes(x) && type[k] === 'texte' ? null : x));
    // Deux colonnes de montant : celle en euros, pas celle en devise d'origine.
    const mt = r.map((x, k) => (x === 'montant' ? k : -1)).filter((k) => k >= 0);
    if (mt.length > 1) {
      const t = (k) => norm(titres.c[k] || '');
      const garde = mt.find((k) => /\bEUR|€/.test(t(k))) ?? mt.find((k) => !/DEVISE|ORIGINE/.test(t(k))) ?? mt[0];
      r = r.map((x, k) => (x === 'montant' && k !== garde ? null : x));
    }
    // Des montants déjà signés font foi : la colonne de sens est alors ignorée (« Statut » = C pour comptabilisé…).
    const signes = type.some((x, k) => x === 'nombre' && r[k] !== 'solde' && valeurs(k).some((y) => estNombre(y) < 0));
    if (signes) r = r.map((x) => (x === 'sens' ? null : x));
    // Sans titre, une colonne de sens doit contenir des D et des C.
    else if (!r.includes('sens')) {
      const k = type.findIndex((x, i) => x === 'texte' && !r[i] && valeurs(i).every((y) => SENS_LETTRE(y)) && valeurs(i).some((y) => SENS(y) > 0) && valeurs(i).some((y) => SENS(y) < 0));
      if (k >= 0) r[k] = 'sens';
    }
    // Sans titres (ou titres incomplets) : déduits des contenus.
    if (!r.includes('date')) { const k = type.indexOf('date'); if (k >= 0) r[k] = 'date'; }
    if (!r.includes('libelle')) {
      const textes = type.map((x, k) => (x === 'texte' && !r[k] ? k : -1)).filter((k) => k >= 0);
      const long = (k) => donnees.reduce((s, l) => s + String(l.c[k] || '').length, 0);
      if (textes.length) r[textes.sort((a, b) => long(b) - long(a))[0]] = 'libelle';
    }
    if (!r.includes('montant') && !(r.includes('debit') && r.includes('credit'))) {
      const nombres = type.map((x, k) => (x === 'nombre' && !r[k] ? k : -1)).filter((k) => k >= 0);
      if (nombres.length === 1) r[nombres[0]] = 'montant';
      else if (nombres.length === 2) {
        // Débit et crédit : jamais remplis sur la même ligne.
        const [a, b] = nombres;
        const exclusifs = donnees.every((l) => !(l.c[a] && l.c[b] && estNombre(l.c[a]) && estNombre(l.c[b])));
        if (exclusifs) { r[a] = 'debit'; r[b] = 'credit'; devine = 'montants'; }
      }
    }
  }
  // Sans ligne de titres et sans choix de l'utilisateur, les colonnes sont devinées : c'est dit.
  if (!titres && !(Array.isArray(roles) && roles.length === nbCol)) devine = 'titres';
  // Plusieurs colonnes de dates : la date d'opération (pas la date de valeur ni la date comptable).
  if (r.filter((x) => x === 'date').length > 1) {
    const op = r.findIndex((x, k) => x === 'date' && titres && /op[ée]ration/i.test(titres.c[k] || ''));
    const garde = op >= 0 ? op : r.indexOf('date');
    r = r.map((x, k) => (x === 'date' && k !== garde ? null : x));
  }
  const colonnes = Array.from({ length: nbCol }, (_, k) => ({ titre: titres ? titres.c[k] || '' : '', role: r[k] || null, exemple: donnees[0].c[k] || '' }));
  const k = (role) => r.indexOf(role);
  if (k('date') < 0 || (k('montant') < 0 && (k('debit') < 0 || k('credit') < 0))) {
    return { format: 'CSV', ops: [], colonnes, erreur: 'Colonnes non reconnues : indiquez la date, le libellé et le montant (ou le débit et le crédit) dans les listes au-dessus des colonnes.' };
  }
  const ops = [];
  // Libellé : toutes les colonnes de libellé, à la suite (« Libellé » + « Détail »).
  const kLib = r.map((x, i) => (x === 'libelle' ? i : -1)).filter((i) => i >= 0);
  const kSens = k('sens');
  for (const l of cel.slice(premiere)) {
    if (resume(l)) continue;
    const d = estDate(l.c[k('date')]);
    const lib = kLib.map((i) => l.c[i]).filter(Boolean).join(' ');
    let montant = null;
    if (k('montant') >= 0) {
      montant = estNombre(l.c[k('montant')]);
      // Montant sans signe et colonne « sens » (D / C) : le signe vient du sens.
      if (montant !== null && kSens >= 0) { const sg = SENS(l.c[kSens]); montant = sg ? sg * Math.abs(montant) : null; }
    } else {
      const de = estNombre(l.c[k('debit')]), cr = estNombre(l.c[k('credit')]);
      if (de !== null && cr !== null && de && cr) montant = null; // les deux remplis : illisible
      else if (de) montant = -Math.abs(de);
      else if (cr) montant = Math.abs(cr);
      else if (de === 0 || cr === 0) montant = 0;
    }
    if (!d && montant === null && !l.c.some(estDate)) {
      // Suite du libellé de l'opération précédente (libellé sur plusieurs lignes) : rattachée, pas perdue.
      const pleines = l.c.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
      const prec = ops.at(-1);
      if (prec && pleines.length === 1 && kLib.includes(pleines[0]) && !RE_RESUME.test(norm(l.c[pleines[0]]))) { prec.base ??= prec.libelle; prec.libelle = `${prec.libelle} ${l.c[pleines[0]]}`.slice(0, 200); }
      // Une ligne bien remplie, mais sans date ni montant lisibles (« 05/02 ; EDF ; 12,00- ») : signalée, pas sautée.
      if (pleines.length >= 3) ops.push({ n: l.n, date: null, libelle: String(lib || '').slice(0, 200), montant: null, brut: l.brut.slice(0, 300) });
      continue; // ligne de texte (titre, total) : pas une opération
    }
    const libelle = String(lib || '').slice(0, 200);
    ops.push({ n: l.n, date: d ? iso(d) : null, libelle, montant: montant === null ? null : c2(montant), brut: l.brut.slice(0, 300), ...(RE_RESUME.test(norm(libelle)) ? { resume: true } : {}) });
  }
  // Seule la dernière opération peut être suivie d'un pied de page (« Votre agence vous remercie ») : sa catégorie se
  // propose sur son libellé d'origine.
  ops.slice(0, -1).forEach((o) => { delete o.base; });
  return { format: 'CSV', ops, colonnes, ...(devine ? { devine } : {}) };
}

/** Copie d'une page web sans tabulation : « date libellé montant », montant signé en fin de ligne. */
function lireEspaces(lignes) {
  const ops = [];
  for (const l of lignes) {
    const t = l.brut.replace(ESPACES, ' ');
    const d = trouverDate(t);
    if (!d || !d.date.j || d.date.m > 12 || d.date.j > finDeMois(d.date.a, d.date.m)) continue;
    const reste = d.reste.replace(/€|eur\b/gi, ' ');
    const montants = [...reste.matchAll(/(?<![\d.,])([+\-−]\s?)?\d{1,3}(?:[ .]\d{3}){0,3},\d{2}(?![\d])/g)];
    if (montants.length !== 1) { ops.push({ n: l.n, date: iso(d.date), libelle: reste.trim().slice(0, 200), montant: null, brut: l.brut.slice(0, 300), ambigu: montants.length > 1 }); continue; }
    const m = montants[0];
    const n = lireNombre(m[0].replace('−', '-').replace(/\s/g, '').replace(/^\+/, ''));
    const libelle = (reste.slice(0, m.index) + ' ' + reste.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim().slice(0, 200);
    ops.push({ n: l.n, date: iso(d.date), libelle, montant: typeof n === 'number' ? c2(n) : null, brut: l.brut.slice(0, 300), sansSigne: !m[1], ...(!m[1] && /\d[ ]\d/.test(m[0]) ? { milliers: true } : {}), ...(RE_RESUME.test(norm(libelle)) ? { resume: true } : {}) });
  }
  if (!ops.length) return { erreur: 'Aucune opération datée trouvée. Exportez le relevé au format Excel, CSV ou OFX depuis le site de votre banque.', ops: [] };
  return { format: 'texte', ops, colonnes: null };
}

// ------------------------------------------------------------------ catégories proposées
// Règles sur le libellé de la banque. Une proposition se vérifie toujours dans le récapitulatif.
const REGLES = [
  { sens: -1, re: /\b(EDF|ENGIE|TOTALENERGIES|TOTAL ENERGIES|EKWATEUR|ENI GAS|VEOLIA|SAUR|SUEZ|EAU DE|EAUX DE|ENERCOOP|MINT ENERGIE|OHM ENERGIE)\b/, cat: 'energie' },
  { sens: -1, re: /(?<!\b(?:M|MR|MME|MLLE|MONSIEUR|MADAME) )\b(ORANGE|SFR|FREE|FREE MOBILE|BOUYGUES|SOSH|RED BY SFR|B&YOU|BBOX|LIVEBOX)\b/, cat: 'internet' },
  { sens: -1, re: /\b(SYNDIC|COPRO|COPROPRIETE|FONCIA|NEXITY|CITYA|SERGIC|ORALIA|LAMY|SQUARE HABITAT)\b/, cat: 'copro' },
  { sens: -1, re: /\b(PNO|PROPRIETAIRE NON OCCUPANT)\b/, cat: 'pno' },
  { sens: -1, re: /\bTAXE FONCIERE|\bTAXES FONCIERES|\bIMPOT FONCIER/, cat: 'taxe_fonciere' },
  { sens: -1, re: /\bCFE\b|COTISATION FONCIERE/, cat: 'cfe' },
  { sens: -1, re: /\bNOTAIRE|\bNOTARIAL/, cat: '', note: 'Frais de notaire : liés à l\'achat du bien, ils s\'ajoutent en général à sa valeur (étape 3) ; à classer avec votre comptable si besoin.' },
  { sens: -1, re: /\b(AGENCE|GESTION LOCATIVE|HONORAIRES|ADMINISTRATEUR DE BIENS)\b/, cat: 'honoraires' },
  { sens: -1, re: /\b(FRAIS|COTISATION CARTE|COTISATION COMPTE|COTIS\.? CARTE|COMMISSION|AGIOS|TENUE DE COMPTE|OFFRE GROUPEE|PACKAGE)\b/, cat: 'banque' },
  { sens: 0, re: /\b(DEPOT DE GARANTIE|CAUTION)\b/, cat: 'depot_garantie' },
  { sens: 1, re: /\bLOYER/, cat: 'loyers' },
  { sens: 1, re: /\b(CAF|APL|ALLOCATION LOGEMENT)\b/, cat: 'loyers', note: 'Aide au logement versée au propriétaire (tiers payant) : elle compte comme loyer.' },
];
// Libellés d'échéance de prêt (mots entiers) : « ECHEANCE » seul ne suffit pas (taxe foncière, assurance à échéance).
const RE_EMPRUNT = /\b(PRET|EMPRUNT|ECH\.? PRET|ECHEANCE (DE |DU )?(PRET|EMPRUNT|CREDIT)|REMB(OURSEMENT)? PRET|CREDIT IMMO(BILIER)?)\b/;
const RE_ACHAT = /\b(IKEA|CONFORAMA|BUT|DARTY|BOULANGER|LEROY MERLIN|CASTORAMA|BRICOMAN|BRICORAMA|BRICO DEPOT|MR BRICOLAGE|MAISONS DU MONDE|FNAC|AMAZON|CDISCOUNT)\b/;

// ------------------------------------------------------------------ analyse
/**
 * Range chaque opération. Renvoie { lignes:[…], constats:[{niveau, texte}], resume }.
 * Statuts : 'deja' (rapprochée d'une ligne du journal), 'emprunt' (étape 4), 'hors' (autre année), 'illisible',
 * 'resume' (ligne datée qui commence par Solde / Total / Report : non importée sauf choix contraire),
 * 'doublon' (même date, libellé et montant qu'une autre opération du relevé : non importée sauf choix contraire),
 * 'nouvelle' (à importer, avec une catégorie proposée ou à choisir).
 */
export function analyserReleve(lecture, dossier) {
  const annee = dossier.annee;
  const constats = [...(lecture.constats || [])];
  const dire = (niveau, texte) => constats.push({ niveau, texte });
  const ops = (lecture.ops || []).slice(0, LIMITE_OPERATIONS);
  if ((lecture.ops || []).length > LIMITE_OPERATIONS) dire('erreur', `Plus de ${LIMITE_OPERATIONS} opérations : exportez une seule année.`);
  const lignes = ops.map((o) => ({ ...o, statut: '', categorie: '', propose: false, note: '' }));
  // Journal de l'année : lignes disponibles pour le rapprochement (une ligne ne sert qu'une fois).
  const journal = (dossier.journal || []).filter((l) => typeof l.date === 'string' && l.date.startsWith(String(annee)) && Number.isFinite(Number(l.montant)) && CAT[l.categorie]);
  const signe = (l) => { const t = CAT[l.categorie].type; return t === 'produit' || t === 'hors_resultat' ? 1 : -1; };
  const prises = new Set();
  // Échéances de l'étape 4, par mois.
  const echeances = (dossier.emprunt?.mois || []).map((m, i) => ({ i, total: cts((Number(m.capital) || 0) + (Number(m.interets) || 0) + (Number(m.assurance) || 0)) })).filter((x) => x.total);
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const G = dossier.gestion || {};
  const vus = new Map();
  // Lignes du journal sans montant (récurrences à compléter) : l'import pourrait les doubler.
  const sansMontant = (dossier.journal || []).filter((l) => typeof l.date === 'string' && l.date.startsWith(String(annee)) && CAT[l.categorie] && (l.montant === null || l.montant === '' || l.montant === undefined));
  const proposition = (o) => {
    // Libellé « dépôt de garantie » d'abord : un dépôt égal au loyer n'est pas un loyer.
    const L = norm(o.base ?? o.libelle);
    const dg = REGLES.find((x) => x.cat === 'depot_garantie' && (x.sens === 0 || Math.sign(o.montant) === x.sens) && x.re.test(L));
    if (dg) return { categorie: dg.cat, note: '' };
    const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
    if (o.montant > 0 && hc && chg && cts(o.montant) === cts(hc + chg)) return { categorie: 'loyers+charges', note: `Loyer ${eurosTxt(hc)} + charges ${eurosTxt(chg)} (votre bail) : deux lignes.` };
    if (o.montant > 0 && hc && cts(o.montant) === cts(hc)) return { categorie: 'loyers', note: 'Montant du loyer de votre bail.' };
    // Déjà classé par l'utilisateur dans un relevé précédent : sa réponse passe avant les règles de l'appli.
    const h = habitude(dossier, o.base ?? o.libelle, o.montant);
    if (h && h !== 'loyers+charges') return { categorie: h, note: '', habitude: true };
    const regle = REGLES.find((x) => (x.sens === 0 || Math.sign(o.montant) === x.sens) && x.re.test(L));
    if (regle) return { categorie: regle.cat, note: regle.note || '' };
    return null;
  };

  // 1. Lisibilité, année, doublons, lignes de solde.
  const aRapprocher = [];
  for (const o of lignes) {
    if (!o.date || o.montant === null) { o.statut = 'illisible'; continue; }
    if (!o.date.startsWith(String(annee))) { o.statut = 'hors'; continue; }
    if (o.montant === 0) { o.statut = 'hors'; o.note = 'Montant nul.'; continue; }
    const cle = `${o.date}|${norm(o.libelle)}|${o.montant}|${o.rang || 0}`;   // rang : js/pdf-releve.js
    if (vus.has(cle)) { o.statut = 'doublon'; o.note = `Identique à la ligne ${vus.get(cle)} du relevé.`; continue; }
    vus.set(cle, o.n);
    if (o.resume) { o.statut = 'resume'; o.note = 'Ligne de solde ou de total ? Non importée, sauf si vous lui choisissez une catégorie.'; continue; }
    o.prop = proposition(o);
    aRapprocher.push(o);
  }

  // 2. Rapprochement avec le journal : même montant (même sens), à moins de 10 jours. Les paires les plus proches
  //    d'abord (sur tout le relevé), puis, à écart égal, celle de la catégorie que suggère le libellé. Une ligne du
  //    journal ne sert qu'une fois. Le fonds ALUR utilisé n'est pas un mouvement de banque.
  const journalBanque = journal.filter((l) => l.categorie !== 'alur_utilise');
  const cleM = (l) => cts(l.montant) * signe(l);
  const parMontant = new Map();
  for (const l of journalBanque) { const k = cleM(l); if (!parMontant.has(k)) parMontant.set(k, []); parMontant.get(k).push(l); }
  const paires = [];
  for (const o of aRapprocher) for (const l of parMontant.get(cts(o.montant)) || []) {
    const dj = Math.abs(jours(l.date, o.date));
    if (dj <= ECART_JOURS) paires.push({ o, l, dj, memeCat: baseDe(dossier, o.prop?.categorie) === l.categorie || (o.prop?.categorie === 'loyers+charges' && l.categorie === 'loyers') ? 0 : 1, sensNormal: Number(l.montant) > 0 ? 0 : 1 });
  }
  paires.sort((a, b) => a.dj - b.dj || a.memeCat - b.memeCat || a.sensNormal - b.sensNormal || a.o.n - b.o.n);
  for (const { o, l } of paires) {
    if (o.statut || prises.has(l.id)) continue;
    o.statut = 'deja'; o.rapprochee = [l.id]; prises.add(l.id);
    o.note = `Déjà dans le journal : « ${l.libelle} » du ${l.date.split('-').reverse().join('/')}.`;
    if (o.prop?.categorie && o.prop.categorie !== 'ignorer' && baseDe(dossier, o.prop.categorie) !== l.categorie && !(o.prop.categorie === 'loyers+charges' && l.categorie === 'loyers')) {
      o.note += ` Attention : classée « ${CAT[l.categorie].label} », alors que le libellé de la banque fait penser à « ${nomChoix(dossier, o.prop.categorie) || 'loyer + charges'} ». Vérifiez que c'est la même opération.`;
      o.douteux = true;
    }
  }

  // Doublon ou ligne de solde déjà importés sur choix : reconnus aussi (une seconde lecture ne les ajoute pas deux fois).
  for (const o of lignes) {
    if (o.statut !== 'doublon' && o.statut !== 'resume') continue;
    const l = journalBanque.find((x) => !prises.has(x.id) && x.date === o.date && cts(x.montant) * signe(x) === cts(o.montant) && norm(libelleBanque(x) || x.libelle) === norm(o.libelle));
    if (l) { prises.add(l.id); o.statut = 'deja'; o.rapprochee = [l.id]; o.note = `Déjà dans le journal : « ${l.libelle} » du ${l.date.split('-').reverse().join('/')}.`; }
  }

  // 3. Le reste : loyer + charges déjà saisis, échéance d'emprunt, ou nouvelle opération.
  const echPrises = new Set();
  const loyersJournal = journalBanque.filter((l) => l.categorie === 'loyers'), chargesJournal = journalBanque.filter((l) => l.categorie === 'charges_refact');
  for (const o of aRapprocher) {
    if (o.statut) continue;
    if (o.montant > 0) {
      const proche = (l) => !prises.has(l.id) && Math.abs(jours(l.date, o.date)) <= ECART_JOURS;
      const loy = loyersJournal.filter(proche), ch = loy.length ? chargesJournal.filter(proche) : [];
      const chPar = new Map(ch.slice().reverse().map((b) => [`${b.date}|${cts(b.montant)}`, b]));
      const a = loy.find((x) => chPar.has(`${x.date}|${cts(o.montant) - cts(x.montant)}`));
      const paire = a && [a, chPar.get(`${a.date}|${cts(o.montant) - cts(a.montant)}`)];
      if (paire) { o.statut = 'deja'; o.rapprochee = paire.map((x) => x.id); o.note = `Déjà dans le journal : loyer et charges du ${paire[0].date.split('-').reverse().join('/')}.`; paire.forEach((x) => prises.add(x.id)); continue; }
    }
    // Échéance d'emprunt (étape 4, jamais dans le journal) : même montant qu'une échéance du même mois (± 1 mois),
    // chacune une seule fois ; ou libellé de prêt.
    const mo = Number(o.date.slice(5, 7)) - 1;
    // Un libellé qui désigne autre chose (syndic, EDF…) n'est pas pris pour une échéance sur son seul montant.
    const autreChose = o.prop?.categorie && o.prop.categorie !== 'ignorer' && !RE_EMPRUNT.test(norm(o.libelle));
    const ech = o.montant < 0 && !autreChose && echeances.filter((e) => !echPrises.has(e.i) && e.total === cts(-o.montant) && Math.abs(e.i - mo) <= 1).sort((a, b) => Math.abs(a.i - mo) - Math.abs(b.i - mo))[0];
    const L = norm(o.libelle);
    if (ech || (o.montant < 0 && RE_EMPRUNT.test(L))) {
      if (ech) echPrises.add(ech.i);
      o.statut = 'emprunt';
      o.note = ech ? `Égale à l'échéance de ${MOIS[ech.i]} saisie à l'étape 4. Si ce n'en est pas une, choisissez sa catégorie.` : (echeances.length ? 'Libellé d\'emprunt, mais montant différent des échéances de l\'étape 4 : vérifiez l\'étape 4.' : 'Libellé d\'emprunt, mais aucune échéance n\'est saisie à l\'étape 4 : remplissez-la.') + ' Si ce n\'est pas une échéance, choisissez sa catégorie.';
      if (!ech) o.alerte = true;
      continue;
    }
    o.statut = 'nouvelle';
    const memeMontant = autreChose && o.montant < 0 && echeances.find((e) => e.total === cts(-o.montant) && Math.abs(e.i - mo) <= 1);
    if (memeMontant) o.note = `Même montant que l'échéance de ${MOIS[memeMontant.i]} (étape 4) : si c'est elle, choisissez « Ne pas importer ».`;
    if (o.prop) { o.categorie = o.prop.categorie; o.propose = !!o.prop.categorie; if (o.prop.habitude) o.habitude = true; o.note = [o.note, o.prop.note].filter(Boolean).join(' '); }
    else if (o.montant < 0 && RE_ACHAT.test(L)) o.note = -o.montant > 500 ? 'Achat de plus de 500 € : sans doute un bien amortissable (à ajouter aussi à l\'étape 3).' : 'Achat : petit équipement ou entretien ?';
    const vide = sansMontant.find((l) => Math.abs(jours(l.date, o.date)) <= ECART_JOURS && (!o.categorie || l.categorie === baseDe(dossier, o.categorie) || (o.categorie === 'loyers+charges' && l.categorie === 'loyers')));
    if (vide) { o.note = `${o.note ? o.note + ' ' : ''}Le journal a une ligne sans montant proche (« ${vide.libelle} » du ${vide.date.split('-').reverse().join('/')}) : complétez-la plutôt que d'importer, ou supprimez-la après.`; o.ligneVide = true; }
  }
  for (const o of lignes) delete o.prop;

  // ---- Constats
  const n = (s) => lignes.filter((o) => o.statut === s).length;
  const nAnnee = lignes.filter((o) => o.date && o.date.startsWith(String(annee))).length;
  if (!ops.length) dire('erreur', 'Aucune opération lue.');
  else if (!nAnnee) dire('erreur', `Aucune opération en ${annee} dans ce relevé.`);
  else dire('ok', `${nAnnee} opération${nAnnee > 1 ? 's' : ''} en ${annee}.`);
  if (n('deja')) dire('ok', `${n('deja')} déjà dans le journal (même montant, à moins de ${ECART_JOURS} jours) : non importée${n('deja') > 1 ? 's' : ''}.`);
  if (n('emprunt')) dire(lignes.some((o) => o.alerte) ? 'avertissement' : 'info', `${n('emprunt')} échéance${n('emprunt') > 1 ? 's' : ''} d'emprunt : elles se saisissent à l'étape 4 (capital, intérêts, assurance), pas dans le journal.${lignes.some((o) => o.alerte) ? (echeances.length ? ' Certaines ne correspondent à aucune échéance de l\'étape 4 : vérifiez-la.' : ' Aucune échéance n\'est saisie à l\'étape 4 : remplissez-la.') : ''}`);
  if (n('resume')) dire('avertissement', `${n('resume')} ligne${n('resume') > 1 ? 's' : ''} datée${n('resume') > 1 ? 's' : ''} qui commence${n('resume') > 1 ? 'nt' : ''} par « Solde », « Total » ou « Report » : non importée${n('resume') > 1 ? 's' : ''}, sauf si vous choisissez une catégorie (vérifiez que ce n'est pas une vraie opération).`);
  const douteux = lignes.filter((o) => o.douteux).length;
  if (douteux) dire('avertissement', `${douteux} opération${douteux > 1 ? 's' : ''} rapprochée${douteux > 1 ? 's' : ''} d'une ligne du journal d'une autre catégorie : vérifiez que c'est la même opération.`);
  const vides = lignes.filter((o) => o.ligneVide).length;
  if (vides) dire('avertissement', `${vides} opération${vides > 1 ? 's' : ''} près d'une ligne du journal sans montant : complétez plutôt ces lignes, sinon elles feront double emploi.`);
  if (lecture.devine) dire('avertissement', (lecture.devine === 'montants' ? 'Les titres des deux colonnes de montants n\'ont pas été reconnus' : 'Le relevé n\'a pas de ligne de titres') + ' : les colonnes ont été devinées (avec deux colonnes de montants, la première est prise pour le débit). Vérifiez le sens d\'une opération connue : un loyer doit être un crédit (+).');
  if (lecture.plusieursComptes) dire('avertissement', `Le fichier contient ${lecture.plusieursComptes} comptes bancaires : seules les opérations du compte de la location doivent être importées (« Ne pas importer » pour les autres).`);
  const dansAnnee = lignes.filter((o) => o.date && o.date.startsWith(String(annee)) && o.montant !== null && o.montant !== 0);
  if (lecture.format === 'CSV' && dansAnnee.length >= 3 && dansAnnee.every((o) => o.montant > 0)) dire('avertissement', 'Toutes les opérations sont des crédits : le relevé ne donne sans doute pas le sens des montants. Indiquez la colonne « Sens » (D / C) ou les colonnes débit et crédit au-dessus du tableau.');
  if (n('doublon')) dire('avertissement', `${n('doublon')} opération${n('doublon') > 1 ? 's' : ''} en double dans le relevé (relevés qui se chevauchent ?) : non importée${n('doublon') > 1 ? 's' : ''}, sauf si vous la choisissez.`);
  if (n('hors')) dire('info', `${n('hors')} opération${n('hors') > 1 ? 's' : ''} d'une autre année (ou de montant nul) ignorée${n('hors') > 1 ? 's' : ''}.`);
  if (n('illisible')) {
    const dansAnnee = lignes.filter((o) => o.statut === 'illisible' && (!o.date || o.date.startsWith(String(annee))));
    dire(dansAnnee.length ? 'erreur' : 'info', `${n('illisible')} ligne${n('illisible') > 1 ? 's' : ''} illisible${n('illisible') > 1 ? 's' : ''} (date ou montant) : ${lignes.filter((o) => o.statut === 'illisible').slice(0, 4).map((o) => `ligne ${o.n}`).join(', ')}.${dansAnnee.length ? ' Corrigez le relevé ou ajoutez ces opérations à la main.' : ''}`);
  }
  for (const o of lignes) if (o.milliers && o.statut !== 'hors') o.note = `Montant à vérifier : lu ${eurosTxt(o.montant)}, mais le premier chiffre appartient peut-être au libellé. ${o.note}`.trim();
  const milliers = lignes.filter((o) => o.milliers && o.statut !== 'hors').length;
  if (milliers) dire('avertissement', `${milliers} montant${milliers > 1 ? 's' : ''} à vérifier : un chiffre du libellé a pu être pris pour des milliers (« APPT 3 700,00 »).`);
  if (lecture.format === 'texte' && lignes.some((o) => o.sansSigne)) dire('avertissement', 'Copie de page sans signe + ou − : impossible de savoir si une opération est un débit ou un crédit. Exportez plutôt le relevé en Excel, CSV ou OFX depuis le site de la banque.');
  return { lignes, constats, annee };
}

// ------------------------------------------------------------------ écriture
export const CATEGORIES_RELEVE = CATEGORIES.filter((c) => c.id !== 'alur_utilise');

/**
 * Vérifie les choix et prépare les lignes du journal. choix : { [n]: catégorie | 'ignorer' } (pour les opérations
 * « nouvelle » ; une opération « doublon » n'est importée que si elle a un choix). logement : id du logement.
 * Renvoie { ok, erreurs, lignes:[{date, libelle, categorie, montant, remarque, logement}] }.
 */
export function lignesAEcrire(analyse, choix, dossier, logement) {
  const erreurs = [], out = [];
  const G = dossier.gestion || {};
  const logements = (dossier.logements || []).map((l) => l.id);
  if (logements.length > 1 && !logements.includes(logement)) erreurs.push('Choisissez le logement concerné.');
  const lg = logements.includes(logement) ? logement : (logements[0] || '');
  for (const o of analyse.lignes) {
    // Doublon, ligne de solde ou échéance d'emprunt : importés seulement si l'utilisateur leur choisit une catégorie.
    if (o.statut !== 'nouvelle' && !((o.douteux || ['doublon', 'resume', 'emprunt'].includes(o.statut)) && choix[o.n] && choix[o.n] !== 'ignorer')) continue;
    const brut = choix[o.n] ?? o.categorie, c = baseDe(dossier, brut), { perso } = lireChoix(dossier, brut);
    if (!c) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} (${o.libelle || 'sans libellé'}, ${eurosTxt(o.montant)}) : choisissez une catégorie, ou « Ne pas importer ».`); continue; }
    if (c === 'ignorer') continue;
    const base = { date: o.date, libelle: libelleJournal(o.libelle), remarque: remarqueImport(o.libelle), logement: lg, ...(perso ? { perso } : {}) };
    if (c === 'loyers+charges') {
      const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
      if (cts(hc + chg) !== cts(o.montant)) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : loyer + charges ne font plus ${eurosTxt(o.montant)} (bail modifié ?).`); continue; }
      out.push({ ...base, categorie: 'loyers', montant: c2(hc) }, { ...base, categorie: 'charges_refact', montant: c2(chg) });
      continue;
    }
    const cat = CAT[c];
    if (!cat || c === 'alur_utilise') { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : catégorie inconnue.`); continue; }
    // Recette : un crédit est positif ; dépense : un débit est positif. Le sens contraire est un avoir ou un remboursement.
    const montant = cat.type === 'produit' || cat.type === 'hors_resultat' ? o.montant : -o.montant;
    if (montant < 0 && ['alur', 'non_deductible', 'achat_amortissable'].includes(c)) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : un ${o.montant > 0 ? 'crédit' : 'débit'} ne peut pas être classé « ${cat.label} ».`); continue; }
    out.push({ ...base, categorie: c, montant: c2(montant), ...(montant < 0 && cat.type !== 'hors_resultat' ? { sensContraire: true } : {}) });
  }
  return { ok: !erreurs.length, erreurs, lignes: out };
}
