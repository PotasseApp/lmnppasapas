// Étape 3 : import d'un relevé de compte bancaire (fichier CSV ou OFX de la banque, ou copier-coller de son site).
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

export const LIMITE_CARACTERES = 2000000;   // un relevé d'un an : quelques dizaines de Ko ; 2 Mo au plus
export const LIMITE_OPERATIONS = 5000;
export const ECART_JOURS = 10;              // rapprochement : une ligne du journal à moins de 10 jours, même montant
const c2 = (x) => Math.round(x * 100) / 100;
const cts = (x) => Math.round(x * 100);
const eurosTxt = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + '\u00a0€';
const ESPACES = /[\u00a0\u202f\u2007\u2009]/g;
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const iso = (d) => `${d.a}-${String(d.m).padStart(2, '0')}-${String(d.j).padStart(2, '0')}`;
const jours = (a, b) => Math.round((Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) - Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10))) / 86400000);

// ------------------------------------------------------------------ lecture
/** Texte d'un fichier : UTF-8, sinon Windows-1252 (les exports CSV des banques françaises le sont souvent). */
export function decoderFichier(octets) {
  const u = new TextDecoder('utf-8', { fatal: false }).decode(octets);
  if (!u.includes('\ufffd')) return u.replace(/^\ufeff/, '');
  return new TextDecoder('windows-1252').decode(octets);
}

function lireOFX(texte) {
  const ops = [];
  const blocs = texte.split(/<STMTTRN>/i).slice(1);
  blocs.forEach((b, i) => {
    const champ = (nom) => { const x = new RegExp(`<${nom}>([^<\\r\\n]*)`, 'i').exec(b); return x ? x[1].trim() : ''; };
    const dt = champ('DTPOSTED');
    const m = /^(\d{4})(\d{2})(\d{2})/.exec(dt);
    const montant = lireNombre(champ('TRNAMT').replace('.', ','));
    const libelle = [champ('NAME'), champ('MEMO')].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    ops.push({ n: i + 1, date: m ? `${m[1]}-${m[2]}-${m[3]}` : null, libelle, montant: typeof montant === 'number' ? c2(montant) : null, brut: `${dt} ${champ('TRNAMT')} ${libelle}` });
  });
  return { format: 'OFX', ops, colonnes: null };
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
  ['solde', /solde|balance/],
  ['devise', /^devise$|^currency$/],
  ['valeur', /date.*valeur|valeur/],
  ['date', /date|^jour$/],
  ['debit', /d[ée]bit|sortie|retrait|debit/],
  ['credit', /cr[ée]dit|entr[ée]e|credit/],
  ['montant', /montant|amount|somme/],
  ['libelle', /libell|description|op[ée]ration|d[ée]tail|intitul|nature|label|motif|r[ée]f[ée]rence|tiers|b[ée]n[ée]ficiaire/],
];
const roleTitre = (t) => { const x = norm(t).toLowerCase(); for (const [r, re] of ROLES_TITRES) if (re.test(x)) return r; return null; };
const estDate = (s) => { const d = trouverDate(String(s || '').replace(ESPACES, ' ')); return d && !/[\p{L}\d]/u.test(d.reste) && d.date.m <= 12 && d.date.j ? d.date : null; };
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
  // Lignes de solde, de total ou de report (en tête ou en pied de relevé) : pas des opérations.
  const resume = (l) => /\b(solde|total|report|cumul)\b/i.test(l.c.filter((x) => !estDate(x) && estNombre(x) === null).join(' ')) && l.c.filter((x) => x && !estDate(x) && estNombre(x) === null).length <= 1;
  const donnees = cel.filter((l) => !resume(l) && l.c.some(estDate) && l.c.some((x) => estNombre(x) !== null && !estDate(x)));
  if (!donnees.length) return { erreur: 'Aucune opération datée trouvée. Exportez le relevé au format CSV ou OFX depuis le site de votre banque, ou copiez le tableau des opérations.', ops: [] };
  // Titres : dernière ligne sans date avant la première opération. Les opérations commencent à la première ligne datée
  // qui suit les titres (une opération illisible en tête n'est pas sautée).
  const premiereDonnee = cel.indexOf(donnees[0]);
  const titres = cel.slice(0, premiereDonnee).filter((l) => !l.c.some(estDate) && l.c.some((x) => roleTitre(x))).at(-1);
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
  if (Array.isArray(roles) && roles.length === nbCol) r = roles.map((x) => (['date', 'libelle', 'montant', 'debit', 'credit'].includes(x) ? x : null));
  else {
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
        if (exclusifs) { r[a] = 'debit'; r[b] = 'credit'; }
      }
    }
  }
  // Plusieurs colonnes de dates : la date d'opération, pas la date de valeur.
  if (r.filter((x) => x === 'date').length > 1) r = r.map((x, k) => (x === 'date' && r.indexOf('date') !== k ? null : x));
  const colonnes = Array.from({ length: nbCol }, (_, k) => ({ titre: titres ? titres.c[k] || '' : '', role: r[k] || null, exemple: donnees[0].c[k] || '' }));
  const k = (role) => r.indexOf(role);
  if (k('date') < 0 || (k('montant') < 0 && (k('debit') < 0 || k('credit') < 0))) {
    return { format: 'CSV', ops: [], colonnes, erreur: 'Colonnes non reconnues : indiquez la date, le libellé et le montant (ou le débit et le crédit) dans les listes au-dessus des colonnes.' };
  }
  const ops = [];
  for (const l of cel.slice(premiere)) {
    if (resume(l)) continue;
    const d = estDate(l.c[k('date')]);
    const lib = k('libelle') >= 0 ? l.c[k('libelle')] : '';
    let montant = null;
    if (k('montant') >= 0) montant = estNombre(l.c[k('montant')]);
    else {
      const de = estNombre(l.c[k('debit')]), cr = estNombre(l.c[k('credit')]);
      if (de !== null && cr !== null && de && cr) montant = null; // les deux remplis : illisible
      else if (de) montant = -Math.abs(de);
      else if (cr) montant = Math.abs(cr);
      else if (de === 0 || cr === 0) montant = 0;
    }
    if (!d && montant === null && !l.c.some(estDate)) continue; // ligne de texte (titre, total) : pas une opération
    ops.push({ n: l.n, date: d ? iso(d) : null, libelle: String(lib || '').slice(0, 200), montant: montant === null ? null : c2(montant), brut: l.brut.slice(0, 300) });
  }
  return { format: 'CSV', ops, colonnes };
}

/** Copie d'une page web sans tabulation : « date libellé montant », montant signé en fin de ligne. */
function lireEspaces(lignes) {
  const ops = [];
  for (const l of lignes) {
    const t = l.brut.replace(ESPACES, ' ');
    const d = trouverDate(t);
    if (!d || !d.date.j || d.date.m > 12) continue;
    const reste = d.reste.replace(/€|eur\b/gi, ' ');
    const montants = [...reste.matchAll(/(?<![\d.,])([+-−]\s?)?\d{1,3}(?:[ .]\d{3})*,\d{2}(?![\d])/g)];
    if (montants.length !== 1) { ops.push({ n: l.n, date: iso(d.date), libelle: reste.trim().slice(0, 200), montant: null, brut: l.brut.slice(0, 300), ambigu: montants.length > 1 }); continue; }
    const m = montants[0];
    const n = lireNombre(m[0].replace('−', '-').replace(/\s/g, ''));
    ops.push({ n: l.n, date: iso(d.date), libelle: (reste.slice(0, m.index) + ' ' + reste.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim().slice(0, 200), montant: typeof n === 'number' ? c2(n) : null, brut: l.brut.slice(0, 300), sansSigne: !m[1] });
  }
  if (!ops.length) return { erreur: 'Aucune opération datée trouvée. Exportez le relevé au format CSV ou OFX depuis le site de votre banque.', ops: [] };
  return { format: 'texte', ops, colonnes: null };
}

// ------------------------------------------------------------------ catégories proposées
// Règles sur le libellé de la banque. Une proposition se vérifie toujours dans le récapitulatif.
const REGLES = [
  { sens: -1, re: /\b(EDF|ENGIE|TOTALENERGIES|TOTAL ENERGIES|EKWATEUR|ENI GAS|VEOLIA|SAUR|SUEZ|EAU DE|EAUX DE|ENERCOOP|MINT ENERGIE|OHM ENERGIE)\b/, cat: 'energie' },
  { sens: -1, re: /\b(ORANGE|SFR|FREE|FREE MOBILE|BOUYGUES|SOSH|RED BY SFR|B&YOU|BBOX|LIVEBOX)\b/, cat: 'internet' },
  { sens: -1, re: /\b(SYNDIC|COPRO|COPROPRIETE|FONCIA|NEXITY|CITYA|SERGIC|ORALIA|LAMY|SQUARE HABITAT)\b/, cat: 'copro' },
  { sens: -1, re: /\b(PNO|PROPRIETAIRE NON OCCUPANT)\b/, cat: 'pno' },
  { sens: -1, re: /\bTAXE FONCIERE|\bTAXES FONCIERES|\bIMPOT FONCIER/, cat: 'taxe_fonciere' },
  { sens: -1, re: /\bCFE\b|COTISATION FONCIERE/, cat: 'cfe' },
  { sens: -1, re: /\b(FRAIS|COTISATION CARTE|COTISATION COMPTE|COTIS\.? CARTE|COMMISSION|AGIOS|TENUE DE COMPTE|OFFRE GROUPEE|PACKAGE)\b/, cat: 'banque' },
  { sens: 1, re: /\b(DEPOT DE GARANTIE|CAUTION)\b/, cat: 'depot_garantie' },
  { sens: 1, re: /\bLOYER/, cat: 'loyers' },
  { sens: 1, re: /\b(CAF|APL|ALLOCATION LOGEMENT)\b/, cat: 'loyers', note: 'Aide au logement versée au propriétaire (tiers payant) : elle compte comme loyer.' },
];
const RE_EMPRUNT = /\b(PRET|EMPRUNT|ECHEANCE|ECH\.? PRET|ECHEANCE PRET|REMB(OURSEMENT)? PRET|CREDIT IMMO)/;
const RE_ACHAT = /\b(IKEA|CONFORAMA|BUT|DARTY|BOULANGER|LEROY MERLIN|CASTORAMA|BRICOMAN|BRICORAMA|BRICO DEPOT|MR BRICOLAGE|MAISONS DU MONDE|FNAC|AMAZON|CDISCOUNT)\b/;

// ------------------------------------------------------------------ analyse
/**
 * Range chaque opération. Renvoie { lignes:[…], constats:[{niveau, texte}], resume }.
 * Statuts : 'deja' (rapprochée d'une ligne du journal), 'emprunt' (étape 4), 'hors' (autre année), 'illisible',
 * 'doublon' (même date, libellé et montant qu'une autre opération du relevé : non importée sauf choix contraire),
 * 'nouvelle' (à importer, avec une catégorie proposée ou à choisir).
 */
export function analyserReleve(lecture, dossier) {
  const annee = dossier.annee;
  const constats = [];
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

  for (const o of lignes) {
    if (!o.date || o.montant === null) { o.statut = 'illisible'; continue; }
    if (!o.date.startsWith(String(annee))) { o.statut = 'hors'; continue; }
    if (o.montant === 0) { o.statut = 'hors'; o.note = 'Montant nul.'; continue; }
    const cle = `${o.date}|${norm(o.libelle)}|${o.montant}`;
    if (vus.has(cle)) { o.statut = 'doublon'; o.note = `Identique à la ligne ${vus.get(cle)} du relevé.`; continue; }
    vus.set(cle, o.n);
    const L = norm(o.libelle);
    // Rapprochement : une ligne du journal (ou loyer + charges du même jour) de même montant, à moins de 10 jours.
    const candidats = journal.filter((l) => !prises.has(l.id) && Math.abs(jours(l.date, o.date)) <= ECART_JOURS);
    const simple = candidats.filter((l) => cts(l.montant) * signe(l) === cts(o.montant)).sort((a, b) => Math.abs(jours(a.date, o.date)) - Math.abs(jours(b.date, o.date)))[0];
    if (simple) { o.statut = 'deja'; o.rapprochee = [simple.id]; o.note = `Déjà dans le journal : « ${simple.libelle} » du ${simple.date.split('-').reverse().join('/')}.`; prises.add(simple.id); continue; }
    if (o.montant > 0) {
      const loy = candidats.filter((l) => l.categorie === 'loyers'), ch = candidats.filter((l) => l.categorie === 'charges_refact');
      const paire = loy.flatMap((a) => ch.filter((b) => b.date === a.date && cts(a.montant) + cts(b.montant) === cts(o.montant)).map((b) => [a, b]))[0];
      if (paire) { o.statut = 'deja'; o.rapprochee = paire.map((x) => x.id); o.note = `Déjà dans le journal : loyer et charges du ${paire[0].date.split('-').reverse().join('/')}.`; paire.forEach((x) => prises.add(x.id)); continue; }
    }
    // Échéance d'emprunt : à l'étape 4, jamais dans le journal.
    const ech = o.montant < 0 && echeances.find((e) => e.total === cts(-o.montant));
    if (ech || (o.montant < 0 && RE_EMPRUNT.test(L))) {
      o.statut = 'emprunt';
      o.note = ech ? `Égale à l'échéance de ${MOIS[ech.i]} saisie à l'étape 4.` : 'Libellé d\'emprunt, mais montant différent des échéances de l\'étape 4 : vérifiez l\'étape 4.';
      if (!ech) o.alerte = true;
      continue;
    }
    o.statut = 'nouvelle';
    // Loyer et charges du bail (réglages) : proposés en deux lignes.
    const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
    if (o.montant > 0 && hc && cts(o.montant) === cts(hc + chg) && chg) { o.categorie = 'loyers+charges'; o.propose = true; o.note = `Loyer ${eurosTxt(hc)} + charges ${eurosTxt(chg)} (réglages du bail) : deux lignes.`; continue; }
    if (o.montant > 0 && hc && cts(o.montant) === cts(hc)) { o.categorie = 'loyers'; o.propose = true; o.note = 'Montant du loyer des réglages du bail.'; continue; }
    const regle = REGLES.find((x) => Math.sign(o.montant) === x.sens && x.re.test(L));
    if (regle) { o.categorie = regle.cat; o.propose = true; o.note = regle.note || ''; continue; }
    if (o.montant < 0 && RE_ACHAT.test(L)) o.note = -o.montant > 500 ? 'Achat de plus de 500 € : sans doute un bien amortissable (à ajouter aussi à l\'étape 5).' : 'Achat : petit équipement ou entretien ?';
  }

  // ---- Constats
  const n = (s) => lignes.filter((o) => o.statut === s).length;
  const nAnnee = lignes.filter((o) => o.date && o.date.startsWith(String(annee))).length;
  if (!ops.length) dire('erreur', 'Aucune opération lue.');
  else if (!nAnnee) dire('erreur', `Aucune opération en ${annee} dans ce relevé.`);
  else dire('ok', `${nAnnee} opération${nAnnee > 1 ? 's' : ''} en ${annee}.`);
  if (n('deja')) dire('ok', `${n('deja')} déjà dans le journal (même montant, à moins de ${ECART_JOURS} jours) : non importée${n('deja') > 1 ? 's' : ''}.`);
  if (n('emprunt')) dire(lignes.some((o) => o.alerte) ? 'avertissement' : 'info', `${n('emprunt')} échéance${n('emprunt') > 1 ? 's' : ''} d'emprunt : elles se saisissent à l'étape 4 (capital, intérêts, assurance), pas dans le journal.${lignes.some((o) => o.alerte) ? ' Certaines ne correspondent à aucune échéance de l\'étape 4 : vérifiez-la.' : ''}`);
  if (n('doublon')) dire('avertissement', `${n('doublon')} opération${n('doublon') > 1 ? 's' : ''} en double dans le relevé (relevés qui se chevauchent ?) : non importée${n('doublon') > 1 ? 's' : ''}, sauf si vous la choisissez.`);
  if (n('hors')) dire('info', `${n('hors')} opération${n('hors') > 1 ? 's' : ''} d'une autre année (ou de montant nul) ignorée${n('hors') > 1 ? 's' : ''}.`);
  if (n('illisible')) {
    const dansAnnee = lignes.filter((o) => o.statut === 'illisible' && (!o.date || o.date.startsWith(String(annee))));
    dire(dansAnnee.length ? 'erreur' : 'info', `${n('illisible')} ligne${n('illisible') > 1 ? 's' : ''} illisible${n('illisible') > 1 ? 's' : ''} (date ou montant) : ${lignes.filter((o) => o.statut === 'illisible').slice(0, 4).map((o) => `ligne ${o.n}`).join(', ')}.${dansAnnee.length ? ' Corrigez le relevé ou ajoutez ces opérations à la main.' : ''}`);
  }
  if (lecture.format === 'texte' && lignes.some((o) => o.sansSigne)) dire('avertissement', 'Copie de page sans signe + ou − : impossible de savoir si une opération est un débit ou un crédit. Exportez plutôt le relevé en CSV ou OFX depuis le site de la banque.');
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
    if (o.statut !== 'nouvelle' && !(o.statut === 'doublon' && choix[o.n] && choix[o.n] !== 'ignorer')) continue;
    const c = choix[o.n] ?? o.categorie;
    if (!c) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} (${o.libelle || 'sans libellé'}, ${eurosTxt(o.montant)}) : choisissez une catégorie, ou « Ne pas importer ».`); continue; }
    if (c === 'ignorer') continue;
    const base = { date: o.date, libelle: (o.libelle || '').slice(0, 200), remarque: 'Importé du relevé bancaire', logement: lg };
    if (c === 'loyers+charges') {
      const hc = Number(G.loyerHC) || 0, chg = Number(G.charges) || 0;
      if (cts(hc + chg) !== cts(o.montant)) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : loyer + charges ne font plus ${eurosTxt(o.montant)} (réglages du bail modifiés ?).`); continue; }
      out.push({ ...base, categorie: 'loyers', montant: c2(hc) }, { ...base, categorie: 'charges_refact', montant: c2(chg) });
      continue;
    }
    const cat = CAT[c];
    if (!cat || c === 'alur_utilise') { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : catégorie inconnue.`); continue; }
    // Recette : un crédit est positif ; dépense : un débit est positif. Le sens contraire est un avoir ou un remboursement.
    const montant = cat.type === 'produit' || cat.type === 'hors_resultat' ? o.montant : -o.montant;
    if (montant < 0 && ['alur', 'non_deductible', 'achat_amortissable'].includes(c)) { erreurs.push(`Opération du ${o.date.split('-').reverse().join('/')} : un ${o.montant > 0 ? 'crédit' : 'débit'} ne peut pas être classé « ${cat.label} ».`); continue; }
    out.push({ ...base, categorie: c, montant: c2(montant), ...(montant < 0 ? { sensContraire: true } : {}) });
  }
  return { ok: !erreurs.length, erreurs, lignes: out };
}
