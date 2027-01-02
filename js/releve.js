// Étape 5 : import d'un relevé de compte bancaire (fichier Excel, CSV, OFX ou QIF de la banque, copier-coller de son site, ou PDF).
// Les tableaux sont lus par js/releve-csv.js, les PDF par js/pdf-releve.js.
//
// Principe, comme pour le tableau d'emprunt : rien n'est écrit en silence.
//   1. lireReleve() lit les opérations (date, libellé, montant signé : + crédit, − débit).
//   2. analyserReleve() range chaque opération de l'année : déjà dans le journal (rapprochée d'une ligne),
//      échéance d'emprunt (étape 4), hors de l'année, doublon probable, ou nouvelle (catégorie proposée ou à choisir).
//   3. Le récapitulatif montre tout ; l'utilisateur choisit les catégories ; lignesAEcrire() prépare les lignes.
// Module sans accès à l'écran : il est testé seul (tests/releve.test.mjs).

import { lireNombre } from './ui.js';
import { trouverDate } from './emprunt-collage.js';
import { AUCUNE, LIMITE_OPERATIONS, RE_RESUME, finDeMois, iso, lireQIF, lireTableauBanque, norm, reunir } from './releve-csv.js';
import { CAT, CATEGORIES } from './categories.js';
import { baseDe, lireChoix, nomChoix } from './categories-perso.js';
import { habitude, repartitionRetenue, libelleJournal, remarqueImport, libelleBanque } from './habitudes.js';
import { verifierRepartition, tombeJuste } from './repartition.js';

export { LIMITE_OPERATIONS };
export const LIMITE_CARACTERES = 2000000;   // un relevé d'un an : quelques dizaines de Ko ; 2 Mo au plus
export const ECART_JOURS = 10;              // rapprochement : une ligne du journal à moins de 10 jours, même montant
const c2 = (x) => Math.round(x * 100) / 100;
const cts = (x) => Math.round(x * 100);
const eurosTxt = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + '\u00a0€';
const ESPACES = /[\u00a0\u202f\u2007\u2009]/g;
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
/**
 * Montant OFX : point décimal (norme), virgule tolérée, signe éventuel, séparateurs de milliers tolérés. Au centime près, sinon
 * illisible. « 1,250 » et « 1.250 » ont deux lectures (mille deux cent cinquante, ou un et quart) : illisibles.
 */
function montantOFX(s) {
  const t = String(s || '').replace(/\s/g, '').replace(/^\+/, '').replace(/^[−–]/, '-');
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return null;
  const en = /^-?(\d{1,3}(,\d{3})+|\d+)\.\d+$/.test(t), fr = /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t);
  const n = en ? Number(t.replace(/,/g, '')) : fr ? Number(t.replace(/\./g, '').replace(',', '.')) : NaN;
  return Number.isFinite(n) && n < 1e10 && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? n : null;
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
    const libelle = reunir([champ('NAME'), champ('MEMO')].map((x) => x.replace(/\s+/g, ' ').trim()));
    ops.push({ n: i + 1, date: m ? `${m[1]}-${m[2]}-${m[3]}` : null, libelle, montant: typeof montant === 'number' ? c2(montant) : null, brut: `${dt} ${champ('TRNAMT')} ${libelle}` });
  });
  // Chaque compte du fichier a sa devise : un seul qui n'est pas en euros suffit à refuser.
  const devise = [...texte.matchAll(/<CURDEF>\s*([A-Z]{3})/gi)].map((x) => x[1].toUpperCase()).find((d) => d !== 'EUR');
  const constats = devise ? [{ niveau: 'erreur', texte: `Ce compte est en ${devise}, pas en euros : ses montants ne peuvent pas aller tels quels dans le journal.` }] : [];
  // Fichier coupé (téléchargement interrompu) : ni fin de liste ni fin de fichier, et la dernière opération n'est pas refermée.
  // Son montant est peut-être tronqué (« -500.00 » devenu « -5 ») : il n'est pas lu.
  if (ops.length && !/<\/(BANKTRANLIST|CCSTMTRS|STMTRS|OFX)>/i.test(texte) && !/<\/STMTTRN>/i.test(blocs.at(-1))) {
    ops.at(-1).montant = null;
    constats.push({ niveau: 'avertissement', texte: 'Le fichier s\'arrête au milieu d\'une opération : téléchargement interrompu ? La dernière n\'est pas lue. Téléchargez le relevé de nouveau.' });
  }
  return { format: 'OFX', ops, colonnes: null, comptes: [...comptes].filter(Boolean), ...(constats.length ? { constats } : {}), ...(comptes.size > 1 ? { plusieursComptes: comptes.size } : {}) };
}

/**
 * Lit un relevé collé ou un fichier. Renvoie { format, ops:[{n, date 'AAAA-MM-JJ'|null, libelle, montant|null, brut}],
 * colonnes:[{titre, role}]|null, constats?, erreur? }. roles : choix de l'utilisateur (un rôle par colonne) pour un tableau.
 */
export function lireReleve(texte, { roles = null } = {}) {
  const t = String(texte ?? '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  if (!t.trim()) return { erreur: 'Rien n’a été collé ni choisi.', ops: [] };
  if (t.length > LIMITE_CARACTERES) return { erreur: 'Le relevé est trop long (plus de 2 Mo) : exportez une seule année.', ops: [] };
  if (/<STMTTRN>/i.test(t)) return lireOFX(t);
  if (/^\s*!(Type|Account|Option)\b/i.test(t)) return lireQIF(t);
  const tableau = lireTableauBanque(t, Array.isArray(roles) ? roles : null);
  if (tableau) return tableau;
  const lignes = t.split('\n').map((b, i) => ({ n: i + 1, brut: b })).filter((l) => l.brut.trim());
  if (lignes.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  return lireEspaces(lignes);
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
  if (!ops.length) return { erreur: AUCUNE, ops: [] };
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
const RE_ASSURANCE_PRET = /\bASS(UR(ANCES?)?)?\.? (DE |DU )?(PRETS?|EMPRUNTS?|EMPRUNTEURS?|CREDITS?)\b/;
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
  const assurancePart = ['part', 'deux'].includes(dossier.emprunt?.ouAssurance);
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
    if (h === 'repartir') {
      const parts = repartitionRetenue(dossier, o.base ?? o.libelle, o.montant);
      if (parts) return { categorie: 'repartir', note: tombeJuste(parts, o.montant) ? 'Réparti comme la dernière fois.' : 'Réparti la dernière fois, mais le montant a changé : à répartir de nouveau.', habitude: true, parts };
    } else if (h && h !== 'loyers+charges') return { categorie: h, note: '', habitude: true };
    if (assurancePart && o.montant < 0 && RE_ASSURANCE_PRET.test(L)) return { categorie: 'assurance_pret', note: 'Assurance du prêt, payée à part (votre réponse à l\'étape 4).' };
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
    const autreChose = o.prop?.categorie && o.prop.categorie !== 'ignorer' && (o.prop.categorie === 'assurance_pret' || !RE_EMPRUNT.test(norm(o.libelle)));
    const ech = o.montant < 0 && !autreChose && echeances.filter((e) => !echPrises.has(e.i) && e.total === cts(-o.montant) && Math.abs(e.i - mo) <= 1).sort((a, b) => Math.abs(a.i - mo) - Math.abs(b.i - mo))[0];
    const L = norm(o.libelle);
    if (ech || (o.montant < 0 && o.prop?.categorie !== 'assurance_pret' && RE_EMPRUNT.test(L))) {
      if (ech) echPrises.add(ech.i);
      o.statut = 'emprunt';
      o.note = ech ? `Égale à l'échéance de ${MOIS[ech.i]} saisie à l'étape 4. Si ce n'en est pas une, choisissez sa catégorie.` : (echeances.length ? 'Libellé d\'emprunt, mais montant différent des échéances de l\'étape 4 : vérifiez l\'étape 4.' : 'Libellé d\'emprunt, mais aucune échéance n\'est saisie à l\'étape 4 : remplissez-la.') + ' Si ce n\'est pas une échéance, choisissez sa catégorie.';
      if (!ech) o.alerte = true;
      continue;
    }
    o.statut = 'nouvelle';
    const memeMontant = autreChose && o.montant < 0 && echeances.find((e) => e.total === cts(-o.montant) && Math.abs(e.i - mo) <= 1);
    if (memeMontant) o.note = `Même montant que l'échéance de ${MOIS[memeMontant.i]} (étape 4) : si c'est elle, choisissez « Ne pas importer ».`;
    if (o.prop) { o.categorie = o.prop.categorie; o.propose = !!o.prop.categorie; if (o.prop.habitude) o.habitude = true; if (o.prop.parts) o.parts = o.prop.parts; o.note = [o.note, o.prop.note].filter(Boolean).join(' '); }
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
  const debit = (o) => /^(PRLV|PRELEVEMENT|CB|CARTE|RETRAIT|ACHAT|FACTURE CARTE|PAIEMENT)\b/.test(norm(o.libelle));
  if (['CSV', 'QIF', 'fichiers'].includes(lecture.format) && dansAnnee.every((o) => o.montant > 0) && (dansAnnee.length >= 3 || dansAnnee.some(debit))) dire('avertissement', 'Toutes les opérations sont des crédits : le relevé ne donne sans doute pas le sens des montants. Indiquez la colonne « Sens » (D / C) ou les colonnes débit et crédit au-dessus du tableau.');
  if (n('doublon')) dire('avertissement', `${n('doublon')} opération${n('doublon') > 1 ? 's' : ''} en double dans le relevé (relevés qui se chevauchent ?) : non importée${n('doublon') > 1 ? 's' : ''}, sauf si vous la choisissez.`);
  if (n('hors')) dire('info', `${n('hors')} opération${n('hors') > 1 ? 's' : ''} d'une autre année (ou de montant nul) ignorée${n('hors') > 1 ? 's' : ''}.`);
  if (n('illisible')) {
    const dansAnnee = lignes.filter((o) => o.statut === 'illisible' && (!o.date || o.date.startsWith(String(annee))));
    dire(dansAnnee.length ? 'erreur' : 'info', `${n('illisible')} ligne${n('illisible') > 1 ? 's' : ''} illisible${n('illisible') > 1 ? 's' : ''} (date ou montant) : ${lignes.filter((o) => o.statut === 'illisible').slice(0, 4).map((o) => `ligne ${o.n}`).join(', ')}.${dansAnnee.length ? ' Corrigez le relevé ou ajoutez ces opérations à la main.' : ''}`);
  }
  for (const o of lignes) if (o.milliers && o.statut !== 'hors') o.note = `Montant à vérifier : lu ${eurosTxt(o.montant)}, mais le premier chiffre appartient peut-être au libellé. ${o.note}`.trim();
  const milliers = lignes.filter((o) => o.milliers && o.statut !== 'hors').length;
  if (milliers) dire('avertissement', `${milliers} montant${milliers > 1 ? 's' : ''} à vérifier : un chiffre du libellé a pu être pris pour des milliers (« APPT 3 700,00 »).`);
  if (lignes.some((o) => o.sansSigne)) dire('avertissement', 'Copie de page sans signe + ou − : impossible de savoir si une opération est un débit ou un crédit. Exportez plutôt le relevé en Excel, CSV ou OFX depuis le site de la banque.');
  return { lignes, constats, annee };
}

// ------------------------------------------------------------------ écriture
export const CATEGORIES_RELEVE = CATEGORIES.filter((c) => c.id !== 'alur_utilise');

/**
 * Vérifie les choix et prépare les lignes du journal. choix : { [n]: catégorie | 'ignorer' } (pour les opérations
 * « nouvelle » ; une opération « doublon » n'est importée que si elle a un choix). logement : id du logement.
 * Renvoie { ok, erreurs, lignes:[{date, libelle, categorie, montant, remarque, logement}] }.
 */
/** repartitions : { n: [{ c, m }] } pour les opérations réparties ; revoir : { n: true } pour les lignes « À revoir plus tard ». */
export function lignesAEcrire(analyse, choix, dossier, logement, { repartitions = {}, revoir = {} } = {}) {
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
    const base = { date: o.date, libelle: libelleJournal(o.libelle), remarque: remarqueImport(o.libelle), logement: lg, ...(perso ? { perso } : {}), ...(revoir[o.n] ? { aRevoir: true } : {}) };
    if (c === 'repartir') {
      const parts = repartitions[o.n], v = verifierRepartition(parts, o.montant, dossier), quand = o.date.split('-').reverse().join('/');
      if (!v.ok) { erreurs.push(`Opération du ${quand} (${o.libelle || 'sans libellé'}) : ${v.erreurs[0]}`); continue; }
      for (const p of parts) {
        const { categorie: pc, perso: pp } = lireChoix(dossier, p.c), cat = CAT[pc], signe = Math.sign(o.montant);
        const m = (cat.type === 'produit' || cat.type === 'hors_resultat' ? signe : -signe) * p.m;
        if (m < 0 && ['alur', 'non_deductible', 'achat_amortissable'].includes(pc)) { erreurs.push(`Opération du ${quand} : « ${cat.label} » ne peut pas recevoir une part de ce ${o.montant > 0 ? 'crédit' : 'débit'}.`); continue; }
        const { perso: _p, ...sans } = base;
        out.push({ ...sans, ...(pp ? { perso: pp } : {}), categorie: pc, montant: c2(m), ...(m < 0 && cat.type !== 'hors_resultat' ? { sensContraire: true } : {}) });
      }
      continue;
    }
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
