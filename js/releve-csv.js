// Étape 5 : tableau d'opérations d'une banque (CSV, feuille Excel rendue en texte, collage). Chaque banque a ses titres, son
// ordre de colonnes, et parfois un en-tête avec une date et un solde : rien n'est reconnu au nom de la banque, tout l'est au contenu.
//   1. decouper() : les cases, même quand un libellé entre guillemets tient sur plusieurs lignes.
//   2. Les titres : la ligne qui nomme une date et un montant, où qu'elle soit. Ce qui la précède est l'en-tête de la banque.
//   3. Un rôle par colonne, d'après le titre ET le contenu. 4. Les opérations. 5. La colonne de solde, s'il y en a une, sert de preuve.
// Une case qu'on ne sait pas lire est signalée, jamais sautée ni devinée. Formats connus : tests/releves-banques.test.mjs.
import { trouverDate } from './emprunt-collage.js';

export const LIMITE_OPERATIONS = 2500;
export const LIMITE_COLONNES = 40;
const ESPACES = /[\u00a0\u202f\u2007\u2009]/g;
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
export const finDeMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
export const iso = (d) => `${d.a}-${String(d.m).padStart(2, '0')}-${String(d.j).padStart(2, '0')}`;
const cts = (x) => Math.round(x * 100);
const s = (n) => (n > 1 ? 's' : '');
// Ligne de solde, de total ou de report : le libellé commence par ces mots.
export const RE_RESUME = /^\s*(ANCIEN |NOUVEAU )?(SOLDE|TOTAL|REPORT|CUMUL|SOUS-TOTAL)\b/;
export const AUCUNE = 'Aucune opération datée trouvée. Exportez le relevé au format Excel, CSV ou OFX depuis le site de votre banque, ou copiez le tableau des opérations.';

// ------------------------------------------------------------------ cases
const propre = (x) => x.replace(ESPACES, ' ').replace(/\s+/g, ' ').trim();
const DEBUT_LIGNE = /^\s*"?\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}"?\s*[\t;,|]/;
/** Fin d'une case entre guillemets ouverte juste avant i : { fin, valeur }, ou null si ce guillemet n'en ouvrait pas une. */
function guillemets(t, i, sep) {
  let v = '', lignes = 0;
  for (let k = i; k < t.length && k < i + 3000; k++) {
    if (t[k] === '\n') {
      // Un guillemet oublié avalerait les opérations suivantes : une ligne qui a sa date et son montant est une opération.
      const f = t.indexOf('\n', k + 1), suite = t.slice(k + 1, f < 0 ? k + 1500 : Math.min(f, k + 1500));
      if (++lignes > 12 || DEBUT_LIGNE.test(suite) || estOperation({ c: suite.split(sep) })) return null;
      v += ' ';
    } else if (t[k] !== '"') v += t[k];
    else if (t[k + 1] === '"') { v += '"'; k++; }
    else {
      let f = k + 1;
      while (t[f] === ' ' && f < k + 20) f++;
      if (f >= t.length || t[f] === sep || t[f] === '\n') return { fin: f, valeur: v };
      v += '"';
    }
  }
  return null;
}
/** Texte → { lignes:[{ n (ligne du fichier), brut, c:[cases] }], large (nombre de colonnes) }. Les lignes vides sont retirées. */
export function decouper(t, sep) {
  const out = [];
  let i = 0, n = 1, large = 0, faux = 0;
  // Des centaines de guillemets jamais refermés : fichier piégé, ils ne sont plus cherchés (le temps de lecture reste borné).
  const ouvrir = (k) => { const g = faux < 200 ? guillemets(t, k, sep) : null; if (!g) faux++; return g; };
  while (i < t.length) {
    const debut = i, ligne = n, c = [];
    for (;;) {
      let j = i;
      while (t[j] === ' ' || t[j] === '\u00a0') j++;
      const g = t[j] === '"' ? ouvrir(j + 1) : t[j] === '=' && t[j + 1] === '"' ? ouvrir(j + 2) : null;   // ="0123" : astuce pour Excel
      if (g) { c.push(propre(g.valeur)); i = g.fin; }
      else { while (i < t.length && t[i] !== sep && t[i] !== '\n') i++; c.push(propre(t.slice(j, Math.max(j, i))).replace(/^"(?=[^"]*$)/, '')); }
      if (t[i] !== sep) break;
      i++;
    }
    const brut = t.slice(debut, i);
    n += brut.split('\n').length;
    i++;
    large = Math.max(large, c.length);
    if (c.some(Boolean)) out.push({ n: ligne, brut: propre(brut).slice(0, 300), c });
  }
  return { lignes: out, large };
}

// ------------------------------------------------------------------ dates et montants
// eslint-disable-next-line security/detect-unsafe-regex -- groupes optionnels sans ambiguïté, mesuré linéaire (tests)
const HEURE = /(?:T|\s|à|,) ?\d{1,2}[:h]\d{2}(?::\d{2}(?:[.,]\d{1,6})?)?(?: ?(?:Z|UTC|[+-]\d{2}:?\d{2}))?$/i;
const JOUR = /^(lun|mar|mer|jeu|ven|sam|dim)[a-z]*\.?,? /i;
const possible = (a, m, j) => m >= 1 && m <= 12 && j >= 1 && j <= finDeMois(a, m);
/** Une case qui ne contient qu'une date (et peut-être l'heure) → { a, m, j, permutable }, sinon null. permutable : jour et mois à départager. */
export function dateCase(x) {
  const t = String(x || '').replace(ESPACES, ' ').trim();
  if (t.length < 6 || t.length > 45 || !/\d/.test(t)) return null;
  const c = /^(20\d{2})(\d{2})(\d{2})$/.exec(t);
  if (c) return possible(+c[1], +c[2], +c[3]) ? { a: +c[1], m: +c[2], j: +c[3] } : null;
  const d = trouverDate(t.replace(HEURE, '').replace(JOUR, ''));
  if (!d || /[\p{L}\d]/u.test(d.reste) || !d.date.j) return null;
  const { a, m, j, permutable } = d.date;
  return possible(a, m, j) || (permutable && possible(a, j, m)) ? { a, m, j, ...(permutable ? { permutable } : {}) } : null;
}
const TIRET = /^[-–—]+$/;
const dansLOrdre = (d, moisDabord) => { const [m, j] = moisDabord && d.permutable ? [d.j, d.m] : [d.m, d.j]; return possible(d.a, m, j) ? iso({ a: d.a, m, j }) : null; };

/** Signe et chiffres d'une case de montant : { signe, t }, ou null. « 45,20- », « (45,20) », « 45,20 D » sont des débits. */
function chiffres(x) {
  let t = String(x || '').replace(ESPACES, ' ').replace(/€|¤|\b(?:EUR|EUROS?)\b/gi, '').replace(/[\s'’]/g, ''), signe = 1;
  const p = /^\((.+)\)$/.exec(t);
  if (p) { t = p[1]; signe = -1; }
  const lettre = /^([^A-Z]*\d)(D|DB|DR|C|CR)$/i.exec(t);
  if (lettre) { t = lettre[1]; if (/^D/i.test(lettre[2])) signe = -1; }
  if (/^[-−–]/.test(t)) { t = t.slice(1); signe = -signe; } else if (t[0] === '+') t = t.slice(1);
  else if (/[-−–]$/.test(t)) { t = t.slice(0, -1); signe = -signe; }
  return /^[\d.,]{1,20}$/.test(t) && /\d/.test(t) ? { signe, t } : null;
}
export const estNombre = (x) => chiffres(x) !== null;
/**
 * Écriture des montants d'une colonne : « 1.234,56 » (fr) ou « 1,234.56 » (en). C'est la colonne qui le dit, pas une case seule.
 * Rien ne tranche et des montants s'écrivent « 650.000 » : 650 € à trois décimales, ou 650 000 € ? 'doute' : ils sont refusés.
 */
export function ecriture(valeurs, sinon = null) {
  let point = false, virgule = false, trois = false;
  for (const x of valeurs) { const c = chiffres(x); if (!c) continue; if (/\.\d{1,2}$/.test(c.t)) point = true; if (/,\d{1,2}$/.test(c.t)) virgule = true; if (/^\d{1,3}(\.\d{3})+$/.test(c.t)) trois = true; }
  return point && !virgule ? 'en' : virgule ? 'fr' : sinon ?? (trois ? 'doute' : 'fr');
}
/** Montant en euros, ou null. « 1,234 » dans une colonne à virgule, « 1.234 » ailleurs qu'en colonne à virgule : deux lectures possibles, refusé. */
export function montantCase(x, langue = 'fr') {
  const c = chiffres(x);
  if (!c) return null;
  const { t } = c;
  if (langue !== 'en' && /^\d{1,3}(,\d{3})+$/.test(t)) return null;
  if (langue !== 'fr' && /^\d{1,3}(\.\d{3})+$/.test(t)) return null;
  let u = null;
  const fr = () => (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(t) || /^\d*(,\d*)?$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : null);
  const en = () => (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(t) || /^\d*(\.\d*)?$/.test(t) ? t.replace(/,/g, '') : null);
  u = langue === 'en' ? en() ?? fr() : fr() ?? en();
  const n = u === null || u === '.' ? NaN : Number(u);
  return Number.isFinite(n) && n < 1e10 && Math.abs(cts(n) - n * 100) < 1e-4 ? (c.signe * cts(n)) / 100 || 0 : null;
}

// ------------------------------------------------------------------ titres
const titreNet = (t) => norm(String(t || '').slice(0, 80).replace(/([a-z])([A-Z])/g, '$1 $2')).toLowerCase().replace(/[_\s]+/g, ' ').trim();
const ROLES_TITRES = [
  ['libelle', /^references? (de |du )?(paiement|virement)|^payment reference/],
  [null, /^(n°|nº|no\b|numero|num\b|id\b|identifiant|ref\b|references?\b|codes?\b|rib|iban|bic|pointage|solde pointe|exchange|taux)|categor|\biban\b|\b(numero|nom|libelle|intitule|label|name|type|number|num) (de |du )?(compte|account)|^(compte|account|carte|card)\b(?!.*(debit|credit|balance|solde))|transaction id/],
  ['solde', /solde|balance/],
  ['etat', /^(etat|state|statut|status)( (de )?(l')?(operation|transaction|paiement|virement))?$/],
  ['frais', /^(fees?|frais|tax)( \(?eur\)?)?$/],
  ['devise', /^(devise|currency|monnaie)$/],
  ['valeur', /valeur|value date|date val\b/],
  ['date', /\bdate|date\b|^jour$|^le$|^datum$|\bdate ?time\b/],
  ['sens', /^sens\b|^types?\b|^direction$|^debit ?\/ ?credit|^credit ?\/ ?debit|^d ?\/ ?c$/],
  ['debit', /debit|sortie|sortant|retrait|depense|decaissement|(paid|money) out|withdraw/],
  ['credit', /credit|entree|entrant|recette|encaissement|versement|(paid|money) in|deposit/],
  ['montant', /montant|amount|somme|^net$|^brut$|^gross$|betrag|bedrag/],
  ['libelle', /libell|descri|operation|detail|intitul|nature|label|motif|tiers|beneficiaire|payee|partner name|counterpart|merchant|marchand|recipient|communication|\bmemo\b|payment reference|informations? compl|^transaction$|^nom$|^name$|empfanger|verwendungszweck|omschrijving/],
];
export const roleTitre = (t) => { const x = titreNet(t); if (!x) return null; for (const [r, re] of ROLES_TITRES) if (re.test(x)) return r; return null; };
/** Rôles d'une ligne de titres. Export BoursoBank de 2026 : deux colonnes « Solde », la première est en fait le montant. */
function rolesTitres(l) {
  const r = l.c.map(roleTitre), S = r.map((x, k) => (x === 'solde' ? k : -1)).filter((k) => k >= 0);
  if (S.length === 2 && titreNet(l.c[S[0]]) === titreNet(l.c[S[1]]) && !['montant', 'debit', 'credit'].some((x) => r.includes(x))) r[S[0]] = 'montant';
  return r;
}
const estTitre = (l) => { // une ligne de titres nomme une date et un montant, et ne contient ni l'une ni l'autre
  if (l.c.some((x) => dateCase(x) || estNombre(x))) return 0;
  const r = rolesTitres(l);
  if (r.filter(Boolean).length < 2) return 0;
  return (r.includes('date') || r.includes('valeur')) && ['montant', 'debit', 'credit'].some((x) => r.includes(x)) && l.c.filter(Boolean).length >= 3 ? 2 : 1;
};
// Colonne « sens » : D / C, débit / crédit.
const SENS = (x) => { const t = norm(x).trim().replace(/\.$/, ''); return /^(D|DB|DR|DEBIT|DEBITEUR|SORTIE|OUT|-)$/.test(t) ? -1 : /^(C|CR|CREDIT|CREDITEUR|ENTREE|IN|\+)$/.test(t) ? 1 : 0; };
const SENS_LETTRE = (x) => (/[A-Z]/.test(norm(x)) ? SENS(x) : 0);
// Opération qui n'a pas eu lieu, ou pas encore.
const PAS_FAITE = /\b(REVERT|DECLIN|FAIL|CANCEL|PENDING|PROCESSING|REFUS|ANNUL|REJET|REVISE|ECHOU|EXPIR|VOID|IMPAYE|UNPAID|INCOMPLET|INVALID)|\bEN (ATTENTE|COURS)\b|\bA VENIR\b|\bNON (EXECUT|COMPTABIL|ABOUTI|REGLE|PAYE|TERMIN|EFFECTU)/;
const FAITE = /^(C|OK)$|\b(COMPLET|TERMIN|EXECUT|SETTLED|VALID|COMPTABIL|REGLE|EFFECTU|TRAITE|DONE|PAID|PAYE|BOOKED|POSTED)/;
const ROLES_CHOISIS = ['date', 'libelle', 'montant', 'debit', 'credit', 'sens'];

/** De plusieurs colonnes de montant, la bonne : en euros, toutes taxes comprises, nette ; pas les francs ni la devise d'origine. */
function noteMontant(titre) {
  const t = titreNet(titre).replace(/\(?(incl\.?|including) vat\)?|\(?ttc\)?/, ' ttc');
  return (/\beur|€/.test(t) ? 3 : 0) + (/ ttc/.test(t) ? 1 : 0) + (/^net$/.test(t) ? 2 : /^gross$|^brut$|\bbrut\b/.test(t) ? -1 : 0) - (/franc|\bfrf\b/.test(t) ? 9 : 0) - (/devise|origin|local|foreign|etrang/.test(t) ? 5 : 0) - (/\bht\b|hors|excl|\btva\b|\bvat\b|\btax|frais|\bfees?\b|initial/.test(t) ? 6 : 0);
}
const noteDate = (titre) => { const t = titreNet(titre); return t === 'date' ? 2.5 : /operation|\bop\b|transaction/.test(t) ? 3 : /complet|\bfin\b|comptab|booking|settle|reglement|execut/.test(t) ? 2 : /debut|start|creat|valeur|value|\bval\b/.test(t) ? 0 : 1; };
const noteLocale = (titre) => (/local/.test(titreNet(titre)) ? 0.5 : 0);   // Qonto donne l'heure de Paris et l'heure UTC : au 31 décembre, l'année en dépend

// ------------------------------------------------------------------ un tableau
const resume = (l) => !l.c.some(dateCase) && !l.c.some((x) => /\btotal ?[ée]nergies?\b/i.test(x)) && /^\s*((votre|vos|le|ancien|nouveau|sous)[ -])*(solde|total|report|cumul)/i.test(l.c.filter((x) => x && !estNombre(x)).join(' ')) && l.c.filter((x) => x && !dateCase(x) && !estNombre(x)).length <= 1;
const estOperation = (l) => { if (l.c.length < 3) return false; const d = l.c.map(dateCase); return d.some(Boolean) && l.c.some((x, k) => !d[k] && estNombre(x)); };

/** Rôle de chaque colonne. choisis : rôles donnés par la personne. → { r, titres, type, devine, frais, etat, dates, langue } */
function colonnes(titres, donnees, nbCol, choisis) {
  const tous = Array.from({ length: nbCol }, (_, k) => k), titre = (k) => (titres ? titres.c[k] || '' : '');
  const valeurs = tous.map((k) => donnees.map((l) => l.c[k]).filter(Boolean));
  const type = valeurs.map((vs) => { const v = vs.filter((x) => !TIRET.test(x)); return !vs.length ? 'vide' : !v.length ? 'texte' : v.filter(dateCase).length >= v.length * 0.6 ? 'date' : v.filter(estNombre).length >= v.length * 0.6 ? 'nombre' : 'texte'; });
  const roles = titres ? rolesTitres(titres) : [], brut = tous.map((k) => roles[k] ?? null);
  const est = (role) => tous.filter((k) => r[k] === role);
  let r = brut.slice(), devine = false, hesite = null, sensMis = -1;
  if (choisis) r = choisis.map((x) => (ROLES_CHOISIS.includes(x) ? x : null));
  else {
    // Un titre ne suffit pas : une colonne « Type » (virement, prélèvement…) n'est pas un sens D / C, une colonne de texte
    // (« Nature de la dépense ») n'est pas un montant, une colonne de chiffres (« Pointage opération ») n'est pas un libellé.
    r = r.map((x, k) => {
      if (x === 'sens') return type[k] === 'nombre' ? (/debit.*credit|credit.*debit/.test(titreNet(titre(k))) && !brut.includes('montant') ? 'montant' : null) : valeurs[k].length && valeurs[k].every(SENS) ? x : null;
      if (['debit', 'credit', 'montant'].includes(x) && (type[k] === 'texte' || type[k] === 'date')) return /nature|libell|motif|detail/.test(titreNet(titre(k))) ? 'libelle' : null;
      if (x === 'date' && (type[k] === 'nombre' || type[k] === 'texte')) return null;
      if (x === 'libelle' && (type[k] === 'nombre' || type[k] === 'date' || type[k] === 'vide')) return null;
      return x;
    });
    const M = est('montant');
    if (M.length > 1) { const [garde, autre] = M.slice().sort((a, b) => noteMontant(titre(b)) - noteMontant(titre(a)) || a - b); if (noteMontant(titre(garde)) === noteMontant(titre(autre)) && valeurs[garde].join() !== valeurs[autre].join()) hesite = [titre(garde), titre(autre)]; M.forEach((k) => { if (k !== garde) r[k] = null; }); }
    // Montant sans aucun signe à côté de débit et crédit : ce sont eux qui donnent le sens.
    if (est('montant').length && est('debit').length && est('credit').length) { const k = est('montant')[0]; if (valeurs[k].some((x) => chiffres(x)?.signe < 0)) { r = r.map((x) => (x === 'debit' || x === 'credit' ? null : x)); } else r[k] = null; }
    for (const role of ['debit', 'credit']) est(role).slice(1).forEach((k) => { r[k] = null; });
    // Libellés : tous à la suite ; le libellé « simplifié » de la banque seulement s'il est seul.
    if (est('libelle').length > 1) est('libelle').filter((k) => /simplif/.test(titreNet(titre(k)))).forEach((k) => { r[k] = null; });
    // Sans titres (ou titres incomplets) : déduits des contenus.
    if (!est('date').length) { const k = est('valeur')[0] ?? tous.find((i) => type[i] === 'date'); if (k !== undefined) r[k] = 'date'; }
    if (!est('libelle').length) {
      const long = (k) => valeurs[k].reduce((n, x) => n + x.length, 0);
      const k = tous.filter((i) => type[i] === 'texte' && !r[i] && !valeurs[i].every(SENS)).sort((a, b) => (brut[a] === null && titre(a) ? 1 : 0) - (brut[b] === null && titre(b) ? 1 : 0) || long(b) - long(a))[0];
      if (k !== undefined) r[k] = 'libelle';
      // Sans titres, le libellé peut changer de colonne selon l'opération (LCL) : toutes les colonnes de texte comptent.
      if (!titres) tous.forEach((i) => { if (type[i] === 'texte' && !r[i] && !valeurs[i].every(SENS)) r[i] = 'libelle'; });
    }
    if (!est('montant').length && !(est('debit').length && est('credit').length)) {
      const N = tous.filter((k) => type[k] === 'nombre' && !r[k] && !(titres && titre(k) && /^(n°|numero|num\b|id\b|identifiant|code|compte|account)/.test(titreNet(titre(k)))) && noteMontant(titre(k)) > -9);
      // Un numéro de chèque à côté du montant : des entiers, sur des lignes qui ont déjà un montant avec des centimes.
      const centimes = N.filter((k) => valeurs[k].some((x) => /[.,]\d{1,2}\D*$/.test(x)));
      if (centimes.length === 1) for (const k of N.slice()) if (k !== centimes[0] && donnees.every((l) => !l.c[k] || l.c[centimes[0]])) N.splice(N.indexOf(k), 1);
      if (N.length === 1 && !est('debit').length && !est('credit').length) r[N[0]] = 'montant';
      else if (N.length === 2 && donnees.every((l) => !N.every((k) => cts(montantCase(l.c[k]) || 0)))) { r[N[0]] = 'debit'; r[N[1]] = 'credit'; devine = 'montants'; } // jamais remplis sur la même ligne
    }
    // Des montants déjà signés font foi : la colonne de sens est alors ignorée (« Statut » = C pour comptabilisé…).
    const m = est('montant')[0];
    const kS = est('sens')[0], negatif = (l) => chiffres(l.c[m])?.signe < 0;
    // … sauf si la colonne dit bien D et C et que la plupart des D sont écrits sans signe : elle seule donne alors le sens.
    const D = kS === undefined ? [] : donnees.filter((l) => SENS(l.c[kS]) < 0), utile = D.length && D.length < donnees.length && D.filter(negatif).length < D.length / 2;
    if (m === undefined || (donnees.some(negatif) && !utile)) { if (m !== undefined && kS !== undefined) sensMis = kS; r = r.map((x) => (x === 'sens' ? null : x)); }
    else if (!est('sens').length) {   // sans titre, une colonne de sens doit contenir des D et des C
      const k = tous.find((i) => type[i] === 'texte' && !r[i] && valeurs[i].every(SENS_LETTRE) && valeurs[i].some((y) => SENS(y) > 0) && valeurs[i].some((y) => SENS(y) < 0));
      if (k !== undefined) r[k] = 'sens';
    }
  }
  // Plusieurs dates : celle de l'opération ; les autres dépannent quand sa case est vide.
  const D = est('date');
  if (D.length > 1) { const garde = D.slice().sort((a, b) => noteDate(titre(b)) + noteLocale(titre(b)) - noteDate(titre(a)) - noteLocale(titre(a)) || a - b)[0]; D.forEach((k) => { if (k !== garde) r[k] = null; }); }
  const date = est('date')[0];
  const dates = tous.filter((k) => k !== date && type[k] === 'date').sort((a, b) => noteDate(titre(b)) - noteDate(titre(a)));
  // « 02/13/2026 » : mois d'abord, si la colonne ne laisse pas d'autre lecture. Tout ambigu : jour d'abord, comme en France.
  const { moisDabord, doute } = date === undefined ? {} : ordreDates(valeurs[date], titres ? titres.c.some((t) => /\b(amount|balance|currency|booking|withdraw|deposit|paid)\b/.test(titreNet(t))) : false);
  return { r, type, titre, doute, hesite, sensMis, devine: !titres && !choisis ? 'titres' : devine, dates, moisDabord, langue: tous.map((k) => ecriture(valeurs[k], ecriture(tous.filter((i) => ['montant', 'debit', 'credit'].includes(r[i]) || brut[i] === 'solde').flatMap((i) => valeurs[i])))),
    frais: est('montant').some((k) => /^net$/.test(titreNet(titre(k)))) ? [] : tous.filter((k) => brut[k] === 'frais' && type[k] === 'nombre'),
    devise: est('montant').some((k) => /\beur|€/.test(titreNet(titre(k)))) ? -1 : tous.find((k) => brut[k] === 'devise' && type[k] === 'texte') ?? -1, etat: tous.find((k) => brut[k] === 'etat' && type[k] === 'texte') ?? -1, solde: tous.find((k) => brut[k] === 'solde' && type[k] === 'nombre') ?? -1 };
}

/**
 * Mois ou jour en premier ? → { moisDabord, doute }. Une date après le 12 tranche. Sinon, jour d'abord comme en France ; mais des
 * titres anglais ou des dates sans zéro (« 3/5/2026 ») laissent un doute : l'ordre du relevé peut le lever, et c'est toujours dit.
 */
function ordreDates(textes, anglais) {
  const vues = textes.map((x) => ({ x, d: dateCase(x) })).filter((v) => v.d?.permutable);
  if (!vues.length || vues.some((v) => v.d.j > 12)) return { moisDabord: false, doute: false };
  if (vues.some((v) => v.d.m > 12)) return { moisDabord: true, doute: true };
  if (!anglais && !vues.some((v) => /^\d[/.-]|[/.-]\d[/.-]/.test(v.x))) return { moisDabord: false, doute: false };
  const rangees = (f) => { const v = vues.map((y) => f(y.d)); return v.every((x, i) => !i || x >= v[i - 1]) || v.every((x, i) => !i || x <= v[i - 1]); };
  return { moisDabord: vues.length >= 4 && !rangees((d) => d.a * 1e4 + d.m * 100 + d.j) && rangees((d) => d.a * 1e4 + d.j * 100 + d.m), doute: true };
}

const serre = (x) => norm(x).replace(/[^A-Z0-9]/g, '');
/** Libellés de plusieurs colonnes à la suite, sans répéter ce qu'une autre dit déjà (« CFE » + « PRLV DGFIP CFE 2026 »). */
export function reunir(parties) {
  const P = parties.filter((x) => x && /[\p{L}\d]/u.test(x));
  return P.filter((x, i) => { const a = serre(x); return !P.some((y, j) => j !== i && serre(y).includes(a) && (serre(y) !== a || j < i)); }).join(' ').slice(0, 200);
}

/** La colonne de solde confirme-t-elle les montants ? Relevé du plus ancien au plus récent, ou l'inverse. → { justes, total } */
function preuve(ops, montant) {
  const P = ops.filter((o) => o.solde !== null && montant(o) !== null);
  if (P.length < 3 || P.length < ops.length * 0.9 || new Set(P.map((o) => cts(o.solde))).size < 3) return null;
  const ecarts = (L) => L.slice(1).map((o, i) => ({ o, d: cts(o.solde) - cts(L[i].solde) })).filter((x) => x.d !== cts(montant(x.o)));
  const [a, b] = [ecarts(P), ecarts(P.slice().reverse())], E = a.length <= b.length ? a : b;
  const total = P.length - 1, justes = total - E.length;
  // Les lignes où le solde ne suit pas, et celles où il dit le sens contraire (un débit lu comme un crédit, ou l'inverse).
  const lignes = E.map((x) => x.o.n), inverses = E.filter((x) => x.d && x.d === -cts(montant(x.o))).map((x) => x.o.n);
  // Les soldes disent le contraire des montants : le sens a été mal compris.
  const suit = (f) => [P, P.slice().reverse()].some((L) => L.slice(1).every((o, i) => f(cts(o.solde) - cts(L[i].solde), cts(montant(o)))));
  return { justes, total, lignes, inverses, contraire: justes < total && suit((d, m) => Math.abs(d) === Math.abs(m)), progressif: new Set(P.map((o) => cts(o.solde))).size >= P.length * 0.9 };
}

function lireTableau({ titres, lignes, avant, dernier, coupe }, choisis) {
  const donnees = lignes.filter((l) => !resume(l) && estOperation(l));
  const nbCol = Math.max(...[titres, ...lignes].filter(Boolean).map((l) => l.c.length));
  const X = colonnes(titres, donnees, nbCol, choisis?.length === nbCol ? choisis : null);
  const { r, titre, moisDabord, langue } = X, k = (role) => r.indexOf(role);
  const cols = r.map((x, i) => ({ titre: titre(i), role: ROLES_CHOISIS.includes(x) ? x : null, exemple: donnees[0]?.c[i] || '' }));
  const kD = k('date'), kM = k('montant'), kDe = k('debit'), kCr = k('credit'), kS = k('sens'), kL = r.map((x, i) => (x === 'libelle' ? i : -1)).filter((i) => i >= 0);
  if (kD < 0 || (kM < 0 && (kDe < 0 || kCr < 0))) return { colonnes: cols, ops: [], constats: [], erreur: 'Colonnes non reconnues : indiquez la date, le libellé et le montant (ou le débit et le crédit) dans les listes au-dessus des colonnes.' };
  const lire = (l, i) => (i < 0 ? null : montantCase(l.c[i], langue[i]));
  // Dans une colonne « Débit », les montants sont tous positifs ou tous négatifs selon la banque ; celui qui diffère est une annulation.
  const negatifs = (i) => { const v = donnees.map((l) => lire(l, i)).filter(Boolean); return v.filter((x) => x < 0).length > v.length / 2; };
  const deNeg = kM < 0 && negatifs(kDe), crNeg = kM < 0 && negatifs(kCr);
  const montantDe = (l) => {
    if (titres && l.c.slice(titres.c.length).some(Boolean)) return null;   // plus de cases que de titres : tout a pu se décaler
    if (kM >= 0) { const m = lire(l, kM); if (m === null || kS < 0) return m; const sg = SENS(l.c[kS]); return sg ? sg * m || 0 : null; } // montant sans signe : il vient du sens
    const de = lire(l, kDe), cr = lire(l, kCr);
    const illisible = (x, n) => x && n === null && !TIRET.test(x);
    if (illisible(l.c[kDe], de) || illisible(l.c[kCr], cr) || (de && cr)) return null;   // case illisible, ou les deux remplies
    return de ? (deNeg ? de : -de) : cr ? (crNeg ? -cr : cr) : de === 0 || cr === 0 ? 0 : null;
  };
  const dateDe = (l) => { for (const i of [kD, ...(l.c[kD] ? [] : X.dates)]) { const d = dateCase(l.c[i]); if (d) return dansLOrdre(d, moisDabord); } return null; };
  // Des frais : positifs, ils s'ajoutent à la dépense (Revolut) ; écrits avec leur signe, ils s'additionnent (Trade Republic).
  const signes = X.frais.some((i) => donnees.some((l) => lire(l, i) < 0));
  const fraisDe = (l) => X.frais.reduce((n, i) => n + (signes ? -1 : 1) * cts(lire(l, i) || 0), 0) / 100;
  let autreDate = 0;
  const constats = [], ops = [], pasFaites = [], sansDate = [], etranges = new Set(), enDevise = new Map();
  // Au-dessus des titres : l'en-tête de la banque. Une ligne rangée comme le tableau y est pourtant une opération.
  const egarees = avant.filter((l) => l.c.length >= 3 && dateCase(l.c[kD]) && montantDe(l) !== null && kL.some((i) => l.c[i]));
  if (egarees.length) constats.push({ niveau: 'avertissement', texte: `${egarees.length} opération${s(egarees.length)} au-dessus des titres du tableau : vérifiez qu'elle${s(egarees.length)} ${egarees.length > 1 ? 'sont' : 'est'} bien à vous.` });
  const premiere = lignes.indexOf(donnees[0]), derniere = lignes.indexOf(donnees.at(-1));
  for (const [i, l] of [...egarees.map((x) => [premiere, x]), ...lignes.entries()]) {
    if (resume(l)) { if (i > premiere && i < derniere && kL.some((x) => l.c[x]) && montantDe(l)) sansDate.push(l.n); continue; }
    const date = dateDe(l), montant = montantDe(l), lib = reunir(kL.map((x) => l.c[x]));
    if (!date && montant === null && !l.c.some(dateCase)) {
      if (i < premiere) continue;   // seconde ligne de titres
      const pleines = l.c.map((x, q) => (x ? q : -1)).filter((q) => q >= 0), prec = ops.at(-1);
      // Suite du libellé de l'opération précédente (libellé sur plusieurs lignes) : rattachée, pas perdue.
      if (prec && pleines.length === 1 && kL.includes(pleines[0]) && !RE_RESUME.test(norm(l.c[pleines[0]]))) { prec.base ??= prec.libelle; prec.libelle = `${prec.libelle} ${l.c[pleines[0]]}`.slice(0, 200); }
      // Une ligne bien remplie, mais sans date ni montant lisibles : signalée, pas sautée (sauf l'en-tête du tableau suivant).
      if (pleines.length >= 3 && (dernier || i < derniere || l.c.some(estNombre)) && !(l.tampon && !l.c.some(estNombre))) ops.push({ n: l.n, date: null, libelle: lib, montant: null, brut: l.brut });
      continue;
    }
    if (X.etat >= 0 && PAS_FAITE.test(norm(l.c[X.etat]))) { pasFaites.push(l.n); continue; }
    if (X.etat >= 0 && l.c[X.etat] && !FAITE.test(norm(l.c[X.etat]))) etranges.add(l.c[X.etat].slice(0, 30));
    const devise = X.devise >= 0 ? norm(l.c[X.devise]).trim() : '';
    if (devise && !/^(EUR|EUROS?|E|€|¤|\u0080)$/.test(devise)) { enDevise.set(devise, (enDevise.get(devise) || 0) + 1); continue; }   // 100 dollars ne sont pas 100 euros
    if (!l.c[kD] && date) autreDate++;
    ops.push({ n: l.n, date, libelle: lib, montant, brut: l.brut, solde: lire(l, X.solde), frais: fraisDe(l), ...(RE_RESUME.test(norm(lib)) ? { resume: true } : {}) });
  }
  // Fichier qui s'arrête au milieu de sa dernière ligne (téléchargement interrompu ; coupe : numéro de cette ligne) : son
  // montant est peut-être tronqué (« 500,00 » devenu « 50 »). Signe : la ligne a moins de cases que les titres (les autres en ont
  // assez), ou ses centimes manquent alors que tous les autres montants en ont deux.
  const l0 = lignes.at(-1), o0 = ops.at(-1);
  if (coupe && o0 && l0 && o0.n === coupe && l0.n === coupe && o0.montant !== null) {
    const autres = donnees.filter((x) => x !== l0), large = titres ? titres.c.filter(Boolean).length : 0;
    const court = large > 0 && l0.c.length < large && autres.filter((x) => x.c.length >= large).length >= autres.length * 0.9;
    const cases = [kM, kDe, kCr].filter((i) => i >= 0), dec = (x) => /[.,](\d*)\D*$/.exec(x)?.[1].length ?? 0;
    const vus = autres.flatMap((x) => cases.map((i) => x.c[i]).filter((y) => y && estNombre(y)));
    const centimes = vus.length >= 3 && vus.every((y) => dec(y) === 2);
    if (court || (centimes && cases.some((i) => l0.c[i] && estNombre(l0.c[i]) && dec(l0.c[i]) !== 2))) {
      o0.montant = null;
      constats.push({ niveau: 'avertissement', texte: `Le fichier s'arrête au milieu de sa dernière ligne (ligne ${l0.n}) : téléchargement interrompu ? Son montant n'est pas lu. Téléchargez le relevé de nouveau.` });
    }
  }
  // Frais à part (Revolut) : le compte a bougé du montant ET des frais, sauf si les soldes disent le contraire.
  const net = (o) => (o.montant === null ? null : (cts(o.montant) - cts(o.frais || 0)) / 100), sansFrais = preuve(ops, (o) => o.montant);
  let P = sansFrais;
  if (ops.some((o) => o.frais)) {
    const avec = preuve(ops, net);
    if (!avec || avec.justes >= (sansFrais?.justes || 0)) { P = avec; const n = ops.filter((o) => o.frais).length; ops.forEach((o) => { o.montant = net(o); }); constats.push({ niveau: 'info', texte: `Frais de la banque compris dans le montant de ${n} opération${s(n)} (colonne « ${titre(X.frais[0])} »).` }); }
  }
  if (P && P.justes === P.total) {
    constats.push({ niveau: 'ok', texte: 'Montants vérifiés : ligne après ligne, ils donnent bien les soldes écrits par la banque.' });
    // Deux opérations identiques que les soldes confirment sont deux vraies opérations, pas un doublon.
    const rangs = new Map();
    for (const o of ops) { const c = `${o.date}|${o.libelle}|${o.montant}`, n = rangs.get(c) || 0; rangs.set(c, n + 1); if (n) o.rang = n; }
  } else if (P && P.justes >= P.total * 0.7) constats.push({ niveau: 'avertissement', texte: `Les soldes écrits par la banque ne suivent pas les montants à ${P.total - P.justes} endroit${s(P.total - P.justes)} (ligne${s(P.lignes.length)} ${P.lignes.slice(0, 4).join(', ')} du fichier) : ${P.inverses.length === P.lignes.length ? `le solde y montre le sens contraire (un débit lu comme un crédit, ou l'inverse). Vérifiez ${P.lignes.length > 1 ? 'ces opérations' : 'cette opération'} sur votre relevé.` : 'il manque peut-être une opération dans ce fichier. Comparez avec votre relevé.'}` });
  else if (P?.contraire) constats.push({ niveau: 'erreur', texte: 'Les soldes écrits par la banque montrent que des dépenses et des recettes ont été inversées. Indiquez les colonnes au-dessus du tableau, ou choisissez le relevé en PDF ou en OFX.' });
  else if (P?.progressif) constats.push({ niveau: 'avertissement', texte: 'Les montants lus ne donnent pas les soldes écrits par la banque. Comparez quelques opérations avec votre relevé.' });
  if (pasFaites.length) constats.push({ niveau: 'avertissement', texte: `${pasFaites.length} opération${s(pasFaites.length)} annulée${s(pasFaites.length)}, refusée${s(pasFaites.length)} ou en attente (colonne « ${titre(X.etat)} ») : non lue${s(pasFaites.length)}.` });
  if (sansDate.length) constats.push({ niveau: 'avertissement', texte: `Ligne${s(sansDate.length)} ${sansDate.slice(0, 4).join(', ')} : sans date, et commence par « Solde », « Total » ou « Report ». Non lue${s(sansDate.length)}. Vérifiez que ce n'est pas une opération.` });
  if (autreDate) constats.push({ niveau: 'avertissement', texte: `${autreDate} opération${s(autreDate)} sans date dans la colonne « ${titre(kD)} » : l'autre date de la ligne a été prise (« ${titre(X.dates[0])} »).` });
  // Montants signés ET colonne de sens D / C (ignorée) : une ligne où les deux se contredisent est montrée, pas tranchée en silence.
  if (X.sensMis >= 0) {
    const parN = new Map(lignes.map((l) => [l.n, l])), sg = (o) => SENS(parN.get(o.n)?.c[X.sensMis]);
    const avis = ops.filter((o) => o.montant && sg(o)), contre = avis.filter((o) => Math.sign(o.montant) !== sg(o));
    if (contre.length && avis.some((o) => sg(o) > 0) && avis.some((o) => sg(o) < 0) && contre.length * 2 < avis.length) constats.push({ niveau: 'avertissement', texte: `Ligne${s(contre.length)} ${contre.slice(0, 4).map((o) => o.n).join(', ')} : le signe du montant contredit la colonne « ${titre(X.sensMis)} » (D / C). Le signe a été gardé : vérifiez ${contre.length > 1 ? 'ces opérations' : 'cette opération'}.` });
  }
  if (X.hesite) constats.push({ niveau: 'avertissement', texte: `Deux colonnes de montant : « ${X.hesite[0]} » a été lue, pas « ${X.hesite[1]} ». Vérifiez une opération que vous connaissez.` });
  if (etranges.size) constats.push({ niveau: 'avertissement', texte: `Colonne « ${titre(X.etat)} » : l'appli ne connaît pas « ${[...etranges].slice(0, 3).join(' », « ')} ». Vérifiez que ces opérations ont bien eu lieu.` });
  if (enDevise.size) constats.push({ niveau: 'avertissement', texte: `Opérations qui ne sont pas en euros, non lues : ${[...enDevise].map(([d, n]) => `${n} en ${d}`).join(', ')}. Si l'une d'elles concerne le logement, ajoutez-la à la main, en euros.` });
  if (X.doute && !moisDabord) constats.push({ niveau: 'avertissement', texte: `Dates lues jour/mois/année, mais ce fichier peut les écrire mois/jour/année : « ${donnees[0].c[kD]} » par exemple. Vérifiez une date que vous connaissez.` });
  if (moisDabord) constats.push({ niveau: 'avertissement', texte: `Les dates de ce fichier semblent écrites mois/jour/année : « ${donnees.map((l) => l.c[kD]).find((x) => dateCase(x)?.m > 12) || donnees[0].c[kD]} » par exemple. Vérifiez une date que vous connaissez.` });
  for (const o of ops) { delete o.solde; delete o.frais; }
  // Colonnes qui nomment le compte (BoursoBank, N26 et ses Espaces) : plusieurs valeurs, plusieurs comptes.
  const tiers = r.some((_, i) => /beneficiaire|payee/.test(titreNet(titre(i))));
  const kC = r.findIndex((_, i) => /^(account (num|name|label)|compte|account|(nom|libelle) (du )?compte)$/.test(titreNet(titre(i))) || (!tiers && /^numero (de |du )?compte$/.test(titreNet(titre(i)))));
  return { colonnes: cols, ops, constats, devine: X.devine, comptes: kC < 0 ? [] : [...new Set(donnees.map((l) => l.c[kC]).filter(Boolean))] };
}

// ------------------------------------------------------------------ le fichier
/** Lit un tableau séparé par tabulations, points-virgules, virgules ou barres. null : ce texte n'est pas un tableau. */
export function lireTableauBanque(t, choisis = null) {
  let mieux = null;
  for (const sep of ['\t', ';', ',', '|']) {
    if (!t.includes(sep)) continue;
    const { lignes, large } = decouper(t, sep), nb = lignes.filter(estOperation).length;
    if (nb > (mieux?.nb || 0)) mieux = { lignes, large, nb };
  }
  if (!mieux) return null;
  const L = mieux.lignes;
  if (L.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  if (mieux.large > LIMITE_COLONNES) return { erreur: `Plus de ${LIMITE_COLONNES} colonnes : ce fichier n'est pas un relevé de compte.`, ops: [] };
  const operation = (l) => !resume(l) && estOperation(l);
  if (!L.some(operation)) return { erreur: AUCUNE, ops: [] };
  // Un tableau par ligne de titres : certaines banques mettent plusieurs comptes à la suite dans un même fichier.
  const enTete = (l) => l.c.some((x) => /^[*X]{3,} ?\d{3,4}$/i.test(x));   // « ****1234 » : l'en-tête d'un compte BNP
  const pareil = (a, b) => a.c.join('|') === b.c.join('|');
  let tableaux = [], repetes = 0;
  const places = L.map((l, i) => (estTitre(l) === 2 ? i : -1)).filter((i) => i >= 0);
  places.forEach((p, q) => {
    const lignes = L.slice(p + 1, places[q + 1] ?? L.length), prec = tableaux.at(-1);
    // Un tableau sans aucune opération lisible est gardé s'il a des lignes remplies : elles seront signalées.
    if (!lignes.some((l) => operation(l) || (!resume(l) && l.c.filter(Boolean).length >= 3 && l.c.some((x) => dateCase(x) || estNombre(x))))) return;
    if (prec && pareil(prec.titres, L[p])) {
      repetes++;
      const fin = prec.lignes.findLastIndex(operation);
      prec.lignes = [...prec.lignes.filter((l, i) => i <= fin || !enTete(l)).map((l, i) => (i > fin ? { ...l, tampon: true } : l)), ...lignes];
    } else tableaux.push({ titres: L[p], lignes, avant: tableaux.length ? [] : L.slice(0, p) });
  });
  if (!tableaux.length) {
    // Titres incomplets : la dernière ligne qui nomme deux colonnes avant la première opération. Sinon, pas de titres.
    const premiere = L.findIndex(operation), p = L.slice(0, premiere).findLastIndex((l) => estTitre(l));
    let lignes = p >= 0 ? L.slice(p + 1) : L.filter((l) => !enTete(l));
    if (p < 0) lignes = lignes.slice(Math.max(0, lignes.findIndex((l) => !resume(l) && l.c.some(dateCase))));
    if (p < 0) {
      // Sans titres : la colonne des dates est celle qui en a le plus. Au-dessus, une ligne datée ailleurs est l'en-tête (BNP) ;
      // en haut ou en bas, une date, un montant et un numéro de compte, sans aucun mot : le solde (LCL).
      const nbDates = [], solde = (l) => l && estOperation(l) && l.c.filter((x) => x && !dateCase(x) && !estNombre(x)).every((x) => /^[\dX*\s]*[A-Z]?$/i.test(x)) && l.c.some((x) => /^\d{4,6} ?\d{5,}/.test(x));
      for (const l of lignes) l.c.forEach((x, k) => { if (dateCase(x)) nbDates[k] = (nbDates[k] || 0) + 1; });
      const kD = nbDates.reduce((m, n, k) => (n > (nbDates[m] || 0) ? k : m), 0), a = lignes.findIndex((l) => dateCase(l.c[kD]));
      if (nbDates[kD] > 1) lignes = lignes.slice(a);
      if (lignes.length > 1 && solde(lignes[0])) lignes = lignes.slice(1);
      if (lignes.length > 1 && solde(lignes.at(-1))) lignes = lignes.slice(0, -1);
    }
    tableaux = [{ titres: p >= 0 ? L[p] : null, lignes, avant: [] }];
  }
  const nb = (x) => x.lignes.filter(operation).length;
  if (tableaux.some((x) => x.titres?.c.some((t) => /^(qte|quantite|quantity|ticker)\b/.test(titreNet(t))))) return { erreur: 'Ce fichier est l\'historique d\'un compte de bourse. Il faut celui du compte où arrive le loyer.', ops: [] };
  const principal = tableaux.reduce((a, b) => (nb(b) > nb(a) ? b : a));
  const lus = tableaux.map((x, i) => lireTableau({ ...x, dernier: i === tableaux.length - 1, coupe: t.slice(t.trimEnd().length).includes('\n') ? 0 : L.at(-1).n }, x === principal ? choisis : null)), P = lus[tableaux.indexOf(principal)];
  if (P.erreur) return { format: 'CSV', ops: [], colonnes: P.colonnes, erreur: P.erreur };
  const constats = lus.flatMap((x) => x.constats);
  lus.forEach((x, i) => { if (x.erreur) constats.push({ niveau: 'erreur', texte: `Un second tableau (ligne ${tableaux[i].titres.n} du fichier) n'a pas pu être lu. Exportez chaque compte séparément.` }); });
  const noms = [...new Set(lus.flatMap((x) => x.comptes || []))];
  const ops = lus.flatMap((x) => x.ops), comptes = Math.max(lus.length, repetes + 1, noms.length);
  // Seule la dernière opération peut être suivie d'un pied de page (« Votre agence vous remercie ») : sa catégorie se propose sur
  // son libellé d'origine.
  ops.slice(0, -1).forEach((o) => { delete o.base; });
  return { format: 'CSV', ops, colonnes: P.colonnes, ...(constats.length ? { constats } : {}), ...(P.devine ? { devine: P.devine } : {}), ...(comptes > 1 ? { plusieursComptes: comptes } : {}), ...(noms.length ? { comptes: noms } : {}) };
}

// ------------------------------------------------------------------ QIF (Quicken, Money)
/** QIF : une ligne par champ (D date, T montant, P tiers, M mémo), « ^ » à la fin de chaque opération. */
export function lireQIF(t) {
  const fiches = [];
  let f = {}, n = 0, debut = 1, lit = false, fiche = false, compte = '';
  for (const l of t.split('\n')) {
    n++;
    if (/^\s*!/.test(l)) { fiche = /^\s*!Account/i.test(l); if (!/^\s*!Option/i.test(l)) lit = /^\s*!Type:\s*(Bank|CCard|Cash|Oth)/i.test(l); f = {}; debut = n + 1; continue; }
    // Fiche « !Account » : le nom du compte dont les opérations suivent (Money, Quicken : plusieurs comptes dans un fichier).
    if (fiche) { if (l[0] === 'N') compte = propre(l.slice(1)).slice(0, 60); continue; }
    if (!lit) continue;   // catégories, titres : pas des opérations
    if (l[0] === '^') { if (f.D || f.T) fiches.push({ ...f, n: debut, compte }); f = {}; debut = n + 1; continue; }
    if (/^[DTUPM]/.test(l)) f[l[0]] = propre(l.slice(1));
  }
  // Dernière fiche sans « ^ » alors que les autres en ont un : fichier coupé, son montant est peut-être tronqué.
  const coupee = (f.D || f.T) && fiches.length > 0;
  if (f.D || f.T) fiches.push({ ...f, n: debut, compte, ...(coupee ? { coupee } : {}) });
  if (fiches.length > LIMITE_OPERATIONS + 50) return { erreur: `Plus de ${LIMITE_OPERATIONS} lignes : exportez une seule année.`, ops: [] };
  if (!fiches.length) return { erreur: AUCUNE, ops: [] };
  const brutes = fiches.map((x) => (x.D || '').replace(/'\s?/, '/').replace(/\s/g, '')), D = brutes.map(dateCase), langue = ecriture(fiches.map((x) => x.T ?? x.U));
  const { moisDabord, doute } = /^\s*!Option:\s*MDY/im.test(t) ? { moisDabord: true, doute: true } : ordreDates(brutes, true);
  const ops = fiches.map((x, i) => ({ n: x.n, date: D[i] ? dansLOrdre(D[i], moisDabord) : null, libelle: reunir([x.P, x.M]), montant: montantCase(x.T ?? x.U, langue), brut: propre(`${x.D || ''} ${x.T || ''} ${x.P || ''}`).slice(0, 300) }));
  const comptes = [...new Set(fiches.map((x) => x.compte).filter(Boolean))];
  const constats = doute ? [{ niveau: 'avertissement', texte: `Dates lues ${moisDabord ? 'mois/jour/année' : 'jour/mois/année'} : « ${brutes[0]} » par exemple. Vérifiez une date que vous connaissez.` }] : [];
  if (fiches.at(-1).coupee) {
    ops.at(-1).montant = null;
    constats.push({ niveau: 'avertissement', texte: 'La dernière opération du fichier n\'est pas terminée (pas de « ^ ») : téléchargement interrompu ? Elle n\'est pas lue. Téléchargez le relevé de nouveau.' });
  }
  return { format: 'QIF', ops, colonnes: null, ...(comptes.length ? { comptes } : {}), ...(comptes.length > 1 ? { plusieursComptes: comptes.length } : {}), ...(constats.length ? { constats } : {}) };
}

// ------------------------------------------------------------------ plusieurs fichiers
/** Plusieurs exports du même compte [{ nom, lecture }] (la banque limite souvent la période) → une seule lecture. */
export function assemblerFichiers(fichiers) {
  const ops = [], constats = [];
  for (const { nom, lecture: L } of fichiers) {
    if (L.erreur) throw new Error(`« ${nom} » : ${L.erreur}${L.colonnes ? ' Choisissez ce fichier seul pour cela.' : ''}`);
    if (L.devine) throw new Error(`« ${nom} » n'a pas de titres de colonnes reconnus : choisissez-le seul, pour vérifier ses colonnes.`);
    for (const o of L.ops) ops.push({ ...o, n: ops.length + 1 });
    for (const c of L.constats || []) constats.push({ ...c, texte: `« ${nom} » : ${c.texte}` });
  }
  // Le même mois en CSV et en OFX : même date, même montant, mais un libellé écrit autrement.
  const vus = new Map(), cle = (o) => `${o.date}|${o.montant}`;
  let rang = 0, proches = 0;
  for (const { lecture: L } of fichiers) {
    rang++;
    for (const o of L.ops) { const v = o.date && o.montant && vus.get(cle(o)); if (v && v.rang !== rang && v.lib !== serre(o.libelle)) proches++; }
    for (const o of L.ops) if (!vus.has(cle(o))) vus.set(cle(o), { rang, lib: serre(o.libelle) });
  }
  if (proches) constats.push({ niveau: 'avertissement', texte: `${proches} opération${s(proches)} avec la même date et le même montant dans deux fichiers, mais un autre libellé : le même mois a peut-être été choisi deux fois. Ne les gardez qu'une fois.` });
  const comptes = Math.max(new Set(fichiers.flatMap((f) => f.lecture.comptes || [])).size, ...fichiers.map((f) => f.lecture.plusieursComptes || 1));
  return { format: fichiers.every((f) => f.lecture.format === 'CSV') ? 'CSV' : 'fichiers', ops, colonnes: null, constats, ...(comptes > 1 ? { plusieursComptes: comptes } : {}) };
}
