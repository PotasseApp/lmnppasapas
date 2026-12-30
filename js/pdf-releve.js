// Étape 5 : lit un relevé de compte en PDF. Chaque banque a sa mise en page ; toutes ont une date, un libellé et des
// colonnes débit et crédit (ou un montant signé), avec un solde au début et à la fin.
//   1. Les titres « Débit » et « Crédit » donnent la place des colonnes. 2. Une opération commence par une date ; les lignes
//   qui suivent complètent son libellé. 3. Preuve : solde de départ + crédits − débits = solde de fin, au centime.
// Si le compte n'est pas bon, c'est une erreur affichée, et rien ne peut être ajouté : jamais de lecture fausse en silence.
// Tout se passe dans ce navigateur. Les calculs (lireRelevePages, assemblerReleves) sont testés seuls : tests/pdf-releve.test.mjs.
import { lirePages, rangeesDe } from './pdf-tableau.js';

export const RELEVES_MAX = 24;
const CONSEILS = {
  pages: 'choisissez les relevés mois par mois.',
  scan: 'Téléchargez le relevé depuis le site de votre banque, ou exportez les opérations en Excel, CSV ou OFX.',
  autrement: 'exportez plutôt les opérations en Excel, CSV ou OFX depuis le site de votre banque',
};
const cts = (x) => Math.round(x * 100);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const euros = (c) => `${new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(c / 100)}\u00a0€`;
const dateFr = (d) => d.split('-').reverse().join('/');

// ---- dates
const MOIS = ['JAN', 'FEV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOU', 'SEP', 'OCT', 'NOV', 'DEC'];
const RE_DATE = /^(\d{1,2})(?:ER)?[ ./-](\d{1,2}|[A-Z]{3,9}\.?)(?:[ ./-](\d{4}|\d{2}))?$/;
const RE_DATE_TEXTE = /\b(\d{1,2})(?:ER)?[ ./-](\d{1,2}|[A-Z]{3,9}\.?)[ ./-](\d{4}|\d{2})\b/g;
const iso = (a, m, j) => { const d = new Date(Date.UTC(a, m - 1, j)); return d.getUTCMonth() === m - 1 && d.getUTCDate() === j ? d.toISOString().slice(0, 10) : null; };
const decaler = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
/** « 19.10 », « 19/10/26 », « 19 oct. 2026 » → { j, m, a|null } ; null si ce n'est pas une date. */
function lireDate(s) {
  const x = RE_DATE.exec(norm(s).trim());
  if (!x) return null;
  const m = /^\d/.test(x[2]) ? Number(x[2]) : MOIS.findIndex((k) => x[2].startsWith(k)) + 1;
  const a = x[3] ? Number(x[3]) + (x[3].length === 2 ? 2000 : 0) : null, j = Number(x[1]);
  return m >= 1 && m <= 12 && (a === null || (a >= 1990 && a <= 2100)) && iso(a ?? 2024, m, j) ? { j, m, a } : null;
}
const datesDu = (texte) => [...norm(texte).matchAll(RE_DATE_TEXTE)].map((x) => lireDate(x[0])).filter(Boolean).map((d) => iso(d.a, d.m, d.j)).filter(Boolean);

// Expressions relues : pas de répétition imbriquée ambiguë, temps mesuré sur des lignes énormes (tests/pdf-releve.test.mjs).
// ---- montants
const RE_MONTANT = /^([+\-–−(]?)\s?(\d{1,3}(?:[ .]\d{3})+|\d+)[,.](\d{2})\s?([-−)]?)\s?(?:€|EUR)?\s?\*?$/i;
function lireMontant(s) {
  const x = RE_MONTANT.exec(String(s).replace(/[\u00a0\u202f]/g, ' ').trim());
  if (!x) return null;
  const v = Number(x[2].replace(/[ .]/g, '')) * 100 + Number(x[3]);
  return (x[1] && x[1] !== '+') || x[4] ? -v : v;   // en centimes
}

// ---- titres des colonnes
const TITRES = [
  ['debit', /^(DEBITS?|ARGENT SORTANT|SORTIES?|DEPENSES?)\b/],
  ['credit', /^(CREDITS?|ARGENT ENTRANT|ENTREES?|RECETTES?)\b/],
  ['solde', /^SOLDE\b/],
  ['montant', /^MONTANT\b/],
  ['valeur', /^(DATE (DE )?)?VALEUR\b/],
];
/** Rangée de titres → { debit, credit, montant, solde, valeur } (position de chaque colonne), ou null. */
function colonnesDe(r) {
  if (r.cellules.some((c) => lireMontant(c.s) !== null)) return null;
  const cols = {};
  const poser = (s, x, f) => { const t = norm(s).replace(/^[^A-Z]+/, ''); if (t.length > 30) return; const k = TITRES.find(([, re]) => re.test(t)); if (k && !cols[k[0]]) cols[k[0]] = { x, f }; };
  for (const c of r.cellules) poser(c.s, c.x, c.f);
  // Titres trop serrés pour être séparés (« Débit Crédit ») : mot par mot.
  if (!cols.debit !== !cols.credit) for (const m of r.mots) poser(m.s, m.x, m.f);
  if (cols.debit && cols.credit) { delete cols.montant; return cols; }
  return cols.montant && !cols.debit && !cols.credit && r.cellules.some((c) => /^DATE\b/.test(norm(c.s))) ? cols : null;
}

// ---- lignes de solde et de total
const RE_SOLDE = /^(VOTRE |LE )?((ANCIEN|NOUVEAU|PRECEDENT|DERNIER) )?SOLDE\b(?=$| *:| (CREDITEUR|DEBITEUR|PRECEDENT|INITIAL|FINAL|ANTERIEUR|ACTUEL|INTERMEDIAIRE|EN|AU|DU|DE|A|D)\b| ?\d)/;
const RE_OUVRE = /\b(ANCIEN|PRECEDENT|INITIAL|ANTERIEUR|DEBUT|OUVERTURE)\b/;
const RE_TOTAL = /^(SOUS[ -])?(TOTAL|TOTAUX|CUMUL)\b/;
const RE_REPORT = /^(A )?REPORT(ER)?\b/;
// Références techniques des virements et prélèvements : sans intérêt dans un journal, et trop personnelles.
const nettoyer = (s) => s.replace(/\bID EMETTEUR\s?\/\s?\S+/gi, ' ').replace(/(^|\s)(MDT|REF)\/\S+(\s\S{1,2}(?=\sLIB\/|$))?/gi, ' ').replace(/\/REF(DO|BEN)?\b(\s(NOTPROVIDED|\S*\d\S*))?/gi, ' ')
  .replace(/(^|\s)[¨þ*•o](?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);

/** Pages d'un relevé (morceaux de texte) → { comptes:[{ ouverture, fermeture, total, ops }], debut, fin } ou { erreur }. */
export function lireRelevePages(pages) {
  const P = pages.map(rangeesDe), texteDe = (r) => r.cellules.map((c) => c.s).join(' ');
  const comptes = [];
  let cols = null, compte = null, courant = null;
  const datesSolde = [];
  const ouvrir = () => { compte = { ouverture: null, fermeture: null, total: null, ops: [], orphelins: [], depuisFermeture: 0 }; comptes.push(compte); };
  for (const R of P) {
    courant = null;   // le libellé d'une opération ne passe pas d'une page à l'autre : l'en-tête s'y mêlerait
    let marge = null, vuTitres = false;
    for (const r of R) {
      const t = colonnesDe(r);
      if (t) { cols = t; vuTitres = true; courant = null; continue; }
      if (!cols) continue;
      const h = r.h, C = Object.entries(cols).filter(([k]) => k !== 'valeur');
      const gauche = Math.min(...C.map(([, c]) => c.x));
      // Montants placés sous une colonne ; un montant écrit dans le libellé (« FRA 740,00EUR ») n'en est pas un.
      const montants = [];
      r.cellules.forEach((c, i) => {
        let v = lireMontant(c.s);
        if (v === null || c.f < gauche - h * 0.5) return;
        const avant = r.cellules[i - 1];
        if (avant && /^[-–−]$/.test(avant.s) && c.x - avant.f < h * 1.5) v = -Math.abs(v);
        const loin = (k) => Math.min(Math.abs(c.f - k.f), Math.abs(c.x + c.f - k.x - k.f) / 2);
        montants.push({ c, v, col: C.slice().sort((a, b) => loin(a[1]) - loin(b[1]))[0][0] });
      });
      const utiles = montants.filter((m) => m.col !== 'solde');
      // Date en tête de ligne : « 19.10 », ou « 19 oct. 2026 » en plusieurs mots.
      let date = null, nb = 0;
      for (const n of [3, 2, 1]) { const d = r.mots.length >= n && lireDate(r.mots.slice(0, n).map((m) => m.s).join(' ')); if (d) { date = d; nb = n; break; } }
      if (date && marge !== null && Math.abs(r.mots[0].x - marge) > h * 1.5) { date = null; nb = 0; }
      const dansMontant = (m) => montants.some(({ c }) => m.x >= c.x - 0.5 && m.f <= c.f + 0.5);
      let mots = r.mots.slice(nb).filter((m) => !dansMontant(m) && m.x < gauche + h);
      const V = cols.valeur;
      if (date) mots = mots.filter((m, i) => !(lireDate(m.s) && (i === 0 || (V && m.f > V.x - h && m.x < V.f + h))));
      const libelle = mots.map((m, i) => (i && m.x - mots[i - 1].f > m.h * 0.08 ? ' ' : '') + m.s).join('').trim();
      const T = norm(libelle).replace(/^[^A-Z\d]+/, '');

      if (RE_SOLDE.test(T)) {
        courant = null;
        const m = utiles.at(-1) || montants.at(-1);
        const seul = m || r.cellules.map((c) => ({ v: lireMontant(c.s), col: '' })).filter((x) => x.v !== null).at(-1);
        if (!seul) continue;
        const v = /DEBITEUR/.test(T) || seul.col === 'debit' ? -Math.abs(seul.v) : seul.v;
        const d = datesDu(texteDe(r)).at(-1) || null;
        if (d) datesSolde.push(d);
        if (!compte) ouvrir();
        const vide = compte.ouverture === null && !compte.ops.length && compte.fermeture === null;
        if (vide) compte.ouverture = v;
        else if (compte.fermeture !== null && !compte.depuisFermeture) { if (v !== compte.fermeture || RE_OUVRE.test(T)) { ouvrir(); compte.ouverture = v; } } // compte suivant, dans le même PDF
        else if (RE_OUVRE.test(T)) { if (v !== compte.ouverture) { ouvrir(); compte.ouverture = v; } } // le même solde rappelé en haut de page ne compte pas
        else { compte.fermeture = v; compte.depuisFermeture = 0; }
        continue;
      }
      if (!date && (RE_TOTAL.test(T) || RE_REPORT.test(T))) {
        courant = null;
        const de = utiles.find((m) => m.col === 'debit'), cr = utiles.find((m) => m.col === 'credit');
        if (compte && RE_TOTAL.test(T) && de && cr) compte.total = { debit: Math.abs(de.v), credit: Math.abs(cr.v) };
        continue;
      }
      const signe = (m) => (m.col === 'debit' ? -Math.abs(m.v) : m.v);
      const reels = utiles.filter((m) => m.v !== 0);
      const montant = reels.length === 1 ? signe(reels[0]) : null;   // deux montants sur la ligne : on ne choisit pas
      if (date) {
        if (!compte) ouvrir();
        courant = { d: date, libelle, montant, x: mots[0]?.x ?? r.mots[0].x, y: r.y, h };
        compte.ops.push(courant); compte.depuisFermeture++;
        if (utiles.length && marge === null) marge = r.mots[0].x;
        continue;
      }
      const suite = courant && r.y - courant.y < Math.max(h, courant.h) * 1.9;
      if (suite && utiles.length && courant.montant === null && reels.length === 1) { courant.montant = montant; courant.libelle = `${courant.libelle} ${libelle}`.trim(); courant.y = r.y; continue; }
      if (utiles.length) { if (compte && vuTitres) compte.orphelins.push({ d: null, libelle, montant: null }); courant = null; continue; }
      if (suite && mots.length && mots[0].x > courant.x - h) { courant.libelle = `${courant.libelle} ${libelle}`.trim().slice(0, 600); courant.y = r.y; } else courant = null;
    }
  }
  if (!cols) return { erreur: 'les colonnes « Débit » et « Crédit » n\'ont pas été trouvées' };
  const avec = comptes.filter((c) => c.ops.some((o) => o.montant !== null));
  if (!avec.length) return { erreur: 'aucune opération datée n\'a été trouvée' };

  // Période : « du 15 octobre 2026 au 15 novembre 2026 », sinon les dates des soldes, sinon les dates écrites en entier.
  const texte = P.map((R) => R.map(texteDe).join('\n')).join('\n');
  const jour = '(\\d{1,2}(?:ER)?[ ./-](?:\\d{1,2}|[A-Z]{3,9}\\.?)[ ./-](?:\\d{4}|\\d{2}))';
  const x = new RegExp(`\\bDU ${jour} AU ${jour}\\b`).exec(norm(texte));
  const entieres = avec.flatMap((c) => c.ops).filter((o) => o.d.a).map((o) => iso(o.d.a, o.d.m, o.d.j)).sort();
  let bornes = x ? [datesDu(x[1])[0], datesDu(x[2])[0]] : [];
  if (!bornes[0] || !bornes[1] || bornes[0] > bornes[1]) bornes = datesSolde.length ? datesSolde.slice().sort() : entieres;
  if (!bornes.length) bornes = [...norm(texte).matchAll(/\b(?:ARRETE|EDITE|DATE|RELEVE)[^\n]{0,30}?\b(?:LE|AU|DU) ([^\n]{6,20})/g)].flatMap((m) => datesDu(m[1])).sort().slice(-1);
  if (!bornes.length) return { erreur: 'l\'année des opérations n\'est pas écrite' };
  const fin = bornes.at(-1), debut = bornes.length > 1 && bornes[0] < fin ? bornes[0] : null;
  // Année d'une date courte (« 28.12 ») : la dernière possible avant la fin du relevé.
  const dater = (d) => {
    if (d.a) return iso(d.a, d.m, d.j);
    for (const a of [Number(fin.slice(0, 4)) + 1, Number(fin.slice(0, 4)), Number(fin.slice(0, 4)) - 1]) {
      const s = iso(a, d.m, d.j);
      if (s && s <= decaler(fin, 10)) return s >= decaler(debut || decaler(fin, -100), -60) ? s : null;
    }
    return null;
  };
  for (const c of avec) {
    for (const o of c.ops) { o.date = dater(o.d); o.libelle = nettoyer(o.libelle); }
    const somme = (f) => c.ops.reduce((s, o) => s + f(o.montant || 0), 0);
    c.calcule = (c.ouverture ?? 0) + somme((v) => v);
    const totaux = c.total ? c.total.debit === somme((v) => (v < 0 ? -v : 0)) && c.total.credit === somme((v) => (v > 0 ? v : 0)) : null;
    const soldes = c.ouverture !== null && c.fermeture !== null ? c.calcule === c.fermeture : null;
    c.preuve = soldes === false || (soldes === null && totaux === false) ? 'faux' : soldes || totaux ? 'juste' : 'absente';
    // Compte juste : une ligne datée sans montant n'était pas une opération. Sinon, elle reste, marquée illisible.
    c.ops = c.preuve === 'juste' ? c.ops.filter((o) => o.montant !== null) : [...c.ops, ...c.orphelins];
  }
  return { comptes: avec, debut, fin };
}

/** Relevés lus [{ nom, lecture }] → lecture pour analyserReleve : opérations à la suite, et ce qui a été vérifié. */
export function assemblerReleves(releves, annee) {
  const constats = [], ops = [];
  const dire = (niveau, texte) => constats.push({ niveau, texte });
  const vus = new Set(), garde = [];
  for (const r of releves) {
    const cle = JSON.stringify([r.lecture.debut, r.lecture.fin, r.lecture.comptes.map((c) => [c.ouverture, c.fermeture, c.ops.map((o) => [o.date, o.montant, o.libelle])])]);
    if (vus.has(cle)) { dire('info', `« ${r.nom} » a été choisi deux fois : il n'est compté qu'une fois.`); continue; }
    vus.add(cle); garde.push(r);
  }
  garde.sort((a, b) => a.lecture.fin.localeCompare(b.lecture.fin));
  let justes = 0;
  for (const { nom, lecture: L } of garde) for (const c of L.comptes) {
    if (c.preuve === 'juste') justes++;
    else if (c.preuve === 'faux') dire('erreur', `« ${nom} » : le compte n'est pas bon. ${c.ouverture !== null && c.fermeture !== null ? `Avec les opérations lues, le solde de fin serait de ${euros(c.calcule)} ; le relevé dit ${euros(c.fermeture)}.` : 'Les opérations lues ne donnent pas les totaux du relevé.'} Une ligne a été mal lue : retirez ce fichier, et exportez ce mois en Excel, CSV ou OFX depuis le site de votre banque.`);
    else dire('avertissement', `« ${nom} » ne donne pas de solde de départ et de fin : impossible de vérifier qu'aucune opération ne manque. Comparez avec le relevé.`);
    const rangs = new Map();
    for (const o of c.ops) {
      const cle = `${o.date}|${o.libelle}|${o.montant}`, rang = rangs.get(cle) || 0;
      rangs.set(cle, rang + 1);
      // Deux opérations identiques sur un même relevé juste sont deux vraies opérations ; sur deux relevés, un doublon.
      ops.push({ n: ops.length + 1, date: o.date ?? null, libelle: o.libelle, montant: o.montant === null ? null : o.montant / 100, brut: o.libelle, ...(rang && c.preuve === 'juste' ? { rang } : {}) });
    }
  }
  if (justes) dire('ok', garde.length === 1 && garde[0].lecture.comptes.length === 1 && garde[0].lecture.comptes[0].ouverture !== null && garde[0].lecture.comptes[0].fermeture !== null
    ? `Relevé lu en entier : solde de départ ${euros(garde[0].lecture.comptes[0].ouverture)}, plus les crédits, moins les débits = ${euros(garde[0].lecture.comptes[0].fermeture)}, comme sur le relevé.`
    : `${justes} relevé${justes > 1 ? 's lus' : ' lu'} en entier : le solde recalculé est celui de la banque.`);
  const plusieurs = Math.max(0, ...garde.map((r) => r.lecture.comptes.length));
  // D'un mois à l'autre, le solde de fin est le solde de départ du suivant : sinon, un relevé manque.
  if (plusieurs < 2) for (let i = 1; i < garde.length; i++) {
    const [a, b] = [garde[i - 1].lecture, garde[i].lecture], f = a.comptes[0].fermeture, o = b.comptes[0].ouverture;
    if (f !== null && o !== null && f !== o) dire('avertissement', `Entre « ${garde[i - 1].nom} » (fin le ${dateFr(a.fin)}) et « ${garde[i].nom} », les soldes ne se suivent pas : un relevé manque, ou ce n'est pas le même compte.`);
  }
  const debuts = garde.map((r) => r.lecture.debut).filter(Boolean).sort(), fin = garde.at(-1)?.lecture.fin;
  if (debuts.length && fin && (debuts[0] > `${annee}-01-02` || fin < `${annee}-12-31`)) dire('info', `Période lue : du ${dateFr(debuts[0])} au ${dateFr(fin)}. Pour toute l'année ${annee}, choisissez aussi les autres relevés, jusqu'à celui qui contient le 31 décembre.`);
  return { format: 'PDF', ops, colonnes: null, constats, ...(plusieurs > 1 ? { plusieursComptes: plusieurs } : {}) };
}

/** Un PDF (octets) → relevé lu. Lève une erreur dont le message est à montrer tel quel. */
export async function lireRelevePdf(octets, nom) {
  const lecture = lireRelevePages(await lirePages(octets, CONSEILS));
  if (lecture.erreur) throw new Error(`« ${nom} » n'est pas un relevé que l'appli sait lire : ${lecture.erreur}. Exportez les opérations en Excel, CSV ou OFX depuis le site de votre banque.`);
  return { nom, lecture };
}
