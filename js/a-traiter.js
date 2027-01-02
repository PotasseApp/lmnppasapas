// « Justificatifs à traiter » : pour chaque fichier déposé (ou choisi), trouver la ligne du journal qui lui correspond.
// Partie pure, sans aucune API du navigateur : elle se teste sous Node (tests/a-traiter.test.mjs, tests/lecture-justificatifs.test.mjs).
// Règle : l'appli PROPOSE, la personne confirme. On ne devine jamais : « sûr » demande trois preuves qui disent la même chose,
//   1. le montant À PAYER (« total TTC », « net à payer », « montant prélevé »… ou écrit dans le nom), au centime ;
//   2. une date du document (émission, prélèvement, ou écrite dans le nom) proche de celle de la ligne ;
//   3. un mot du libellé ou de la catégorie ;
// et rien qui les contredise (autre année, devis, avoir, échéancier, autre ligne presque aussi ressemblante). Sinon : « à vérifier ».
//
// Ce qui est lu :
//   - le nom du fichier : montant (« 120,50 », « 120€ »), date (« 2026-03-04 », « 04-03-2026 », « mars 2026 »), mots (« plombier », « EDF ») ;
//   - le texte d'un PDF, s'il en a un (js/lecture-pdf.js) : montants, dates et mots, avec les mots voisins qui disent ce que c'est.

import { verifierFichier } from './justificatifs.js';
import { fichiersDe } from './pieces.js';
import { CAT } from './categories.js';

export const NOM_MODE_EMPLOI = 'Mode d’emploi.txt';
export const MAX_FICHIERS = 200, MAX_CANDIDATS = 8;
export const SEUIL_SUR = 60, SEUIL_PROPOSE = 15, ECART_SUR = 20;

const LONGUEUR_NOM = 200, LONGUEUR_TEXTE = 30000, FIN_TEXTE = 10000, MAX_MOTS_TEXTE = 4000, MAX_DATES = 60, MAX_MONTANTS = 400, MAX_CENTIMES = 1e9;

// ---------------------------------------------------------------- mots

// Deux ou trois lettres dessinées en un seul signe. « Ɵ », « Ʃ », « ƫ » : ce que les PDF de Word (Calibri) donnent pour « ti », « tt », « tti » (« FacturaƟon »).
const LIGATURES = { ﬁ: 'fi', ﬂ: 'fl', ﬀ: 'ff', ﬃ: 'ffi', ﬄ: 'ffl', ﬅ: 'st', ﬆ: 'st', Ɵ: 'ti', Ʃ: 'tt', ƫ: 'tti' }, LIGATURE = /[ﬁﬂﬀﬃﬄﬅﬆƟƩƫ]/g;
/** Minuscules, sans accents ni ligatures : « Électricité » → « electricite ». Les noms de Mac (accents décomposés) donnent le même résultat. */
export function sansAccents(s) {
  return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').replace(/æ/gi, 'ae').replace(LIGATURE, (x) => LIGATURES[x]).toLowerCase();
}
/** Premier signe d'un texte qui vient d'une image (scan passé à la reconnaissance de caractères) : un chiffre peut y être mal lu, rien n'y est sûr sans une seconde preuve. */
export const MARQUE_IMAGE = '\u2063';
/** Texte prêt à lire : sans accents, espaces insécables et tirets longs ramenés aux signes ordinaires, signes invisibles retirés. */
const normaliser = (s) => sansAccents(String(s ?? '').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')).replace(/\r\n?/g, '\n').replace(/[\u0080\u00a4]/g, '€')
  .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u2018\u2019\u02bc\u00b4`]/g, '\'');

// Mots qui ne disent rien de la ligne : « facture », « scan », « img », les petits mots, les mois (lus comme dates).
const VIDES = new Set(('facture factures fact fac fa invoice invoices recu recus scan scans scanne numerisation img image images photo photos pdf jpg jpeg png heic heif webp gif tif tiff '
  + 'doc docs document documents copie copy avis releve de du des la le les et ou pour par sur en au aux un une mon ma mes ton ta tes son sa ses nos vos notre votre '
  + 'non no num numero ref reference www com fr net org whatsapp screenshot capture ecran dsc dcim pxl mvimg justificatif justificatifs justif piece pieces cmd commande devis avoir '
  + 'final version v1 v2 v3 nouveau nouvelle new bis ter the and of client clients date montant total ttc ht tva eur euro euros page pages camscanner scanned signal adobe '
  + 'janvier fevrier fev mars avril avr mai juin juillet juil aout septembre sept octobre oct novembre nov decembre dec').split(' '));
// Mots présents dans presque tous les documents : trouvés dans un PDF, ils ne prouvent rien (« assurance décennale » d'un plombier).
const BANALS = new Set(('achat achats divers paiement prelevement virement reglement sepa prlv vir carte cheque service services appartement studio logement location meuble mois annuel annuelle '
  + 'trimestre mensuel mensuelle annee societe entreprise sarl sas sasu ville madame monsieur mme mlle bien maison immeuble adresse rue avenue paris france compte banque prix frai charge assurance garantie '
  + 'contrat numero telephone internet site mail email produit travail travaux entretien titre conseil tarif duree periode solde compris comprise hors autre proprietaire locataire professionnel '
  + 'taxe impot petit petite equipement plus moin unite dossier remboursement courante courant').split(' '));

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

// Famille d'un mot : « plombier » et « plomberie », « électricien » et « électricité ». Les 5 premières lettres ne suffisent pas :
// « entretien » et « entreprise », « internet » et « intervention », « compteur » et « comptable » n'ont rien à voir.
const SUFFIXE = /(?:iers?|ieres?|eries?|iens?|iennes?|ites?|agistes?|ages?|ances?|eurs?|euses?|ements?|ations?|ures?|res?|ables?|abilites?)$/;
const SANS_FAMILLE = new Set(['compteur', 'interieur', 'exterieur', 'facture', 'nature']);
function racine(m) {
  if (m.length < 6 || SANS_FAMILLE.has(m)) return m;
  const r = m.replace(SUFFIXE, '');
  return r.length >= 4 ? r : m;
}

// Fournisseurs connus → catégories du journal où on les range : le nom du fournisseur vaut alors un mot de la catégorie.
const FOURNISSEURS = [
  ['energie', 'edf engie totalenergies ekwateur eni vattenfall ilek octopus mint veolia suez saur lyonnaise grdf enedis'],
  ['internet', 'orange sosh free freebox sfr red bouygues bbox numericable'],
  ['copro', 'foncia nexity citya syndic sergic'], ['honoraires', 'foncia nexity citya orpi century laforet'],
  ['pno', 'maif macif matmut maaf axa allianz groupama generali gmf pacifica luko'],
  ['petit_equipement', 'ikea amazon darty boulanger leroy merlin castorama bricorama conforama fnac cdiscount gifi action'],
  ['entretien', 'leroy merlin castorama bricorama brico bricomarche weldom mr bricolage'],
  ['taxe_fonciere', 'dgfip impots'], ['cfe', 'dgfip impots'],
];
const CATEGORIES_DE = new Map();
for (const [cat, noms] of FOURNISSEURS) for (const n of noms.split(' ').map(singulier)) CATEGORIES_DE.set(n, [...(CATEGORIES_DE.get(n) || []), cat]);
// Dans un texte, seulement les noms qui ne sont pas aussi des mots courants (« orange », « red », « action », « free »).
const ENERGIE = new Set(['edf', 'engie', 'totalenergie', 'ekwateur', 'vattenfall', 'veolia', 'suez', 'saur']);
const NOMS_COURANTS = new Set(['orange', 'red', 'free', 'action', 'mint', 'eni', 'century', 'impot', 'merlin', 'leroy', 'mr', 'syndic', 'boulanger']);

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

// Ce qui est déjà lu est caché par autant de « \u0001 » : les positions ne bougent pas, et un chiffre n'est jamais lu deux fois.
const CACHE = '\u0001';
const cacher = (x) => CACHE.repeat(x.length);

// Expressions sans répétition imbriquée : temps de lecture linéaire, même sur un nom ou un texte piégé (mesuré dans les tests).
const RE_HORODATE = /(?<!\d)(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[-_ t]?(?:[01]\d|2[0-3])[0-5]\d[0-5]\d(?:\d{3})?(?!\d)/g;      // 20260304_101112
const RE_AMJ = /(?<!\d|\d[.,])(20\d{2})([-_./ ])(0?[1-9]|1[0-2])\2(0[1-9]|[12]\d|3[01]|[1-9])(?!\d|[.,]\d)/g;                            // 2026-03-04, 2026_3_4
const RE_AMJ_COLLE = /(?<!\d|\d[.,])(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/g;                                                // 20260304
const RE_JMA = /(?<!\d|\d[.,])(0?[1-9]|[12]\d|3[01])([-_./ ])(0?[1-9]|1[0-2])\2(20\d{2}(?!\d)|\d{2}(?!\d|[.,]\d|\2\d))/g;              // 04-03-2026, 4.3.26
const MOIS_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const RE_MOIS_J_A = new RegExp(`(?<![a-z])(${MOIS_EN.join('|')}) (0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)? ?,? ?(20\\d{2})(?!\\d)`, 'g'), RE_J_MOIS_A_EN = new RegExp(`(?<!\\d|\\d[.,])(0?[1-9]|[12]\\d|3[01]) (${MOIS_EN.join('|')}) (20\\d{2})(?!\\d)`, 'g');   // August 3, 2026 - 3 August 2026
const RE_MJA = /(?<!\d|\d[.,])(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/(20\d{2})(?!\d)/g;                                                       // 07/18/2015
const RE_JMA_COLLE = /(?<![a-z\d]|\d[.,])(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])(20\d{2})(?![a-z\d])/g;                                      // 04032026
const RE_J_MOIS_A = new RegExp(`(?<![a-z0-9]|\\d[.,])(0?[1-9]|[12]\\d|3[01])(?:er)?[ _.-]{0,2}(${NOMS_MOIS})\\.?(?:[ _.-]{0,2}(20\\d{2}|\\d{2}(?!\\d|[.,]\\d| ?(?:€|e|eur|euros?)(?![a-z]))))?(?![a-z0-9])`, 'g');   // 4 mars 2026
const RE_MOIS_A = new RegExp(`(?<![a-z0-9])(${NOMS_MOIS})\\.?(?:[ _.-]{0,2}(20\\d{2}|\\d{2}(?!\\d|[.,]\\d| ?(?:€|e|eur|euros?)(?![a-z]))))?(?![a-z0-9])`, 'g');                        // mars 2026, mars
const RE_AM = /(?<!\d|\d[.,/-])(20\d{2})([-_./ ])(0[1-9]|1[0-2])(?!\d|[.,]\d|\2\d{1,2}(?!\d))/g;                                                 // 2026-03
const RE_MA = /(?<!\d|\d[.,/-])(0[1-9]|1[0-2])([-_./ ])(20\d{2})(?!\d|[.,]\d)/g;                                                          // 03-2026
const RE_AN = /(?<![a-z0-9]|\d[.,])(20\d{2})(?![a-z0-9]|[.,]\d)/g;
// Juste avant un nombre : ce nombre est une référence, pas une date ni un montant.
const NUMERO = /(?:^|[^a-z])(?:factures?|facts?|fac|fa|f|inv|invoice|n°|no|num|numero|ref|reference|commande|cmd|client|contrat|dossier|devis|bc|bl)[ _.:°#-]{0,3}$/;
const NUMERO_STRICT = /(?:^|[^a-z])(?:n°|no|num|numero|ref|reference|client|contrat|dossier|bc|bl|compteur|pdl|lot|appt?|apt|porte|etage)[ _.:°#-]{0,3}$/;
// Noms donnés par un appareil : la date est celle de la photo, de la capture ou du scan, pas celle du document.
const APPAREIL = /^(?:(?:img|dsc|dscn|dscf|pxl|mvimg|vid|p\d{4}|whatsapp|signal|screen ?shot|capture|camscanner|adobe ?scan|numerisation|scanned|scanne|document ?scan(?:ne)?)(?![a-z])|(?:scan|photo|image|doc|document)[-_ ]?\d)/;

/**
 * Dates d'un texte déjà normalisé. Renvoie { trouvees: [{ iso | mois | an, debut, fin, douteux }], masque } ;
 * masque = même texte, dates cachées, positions inchangées. douteux : date de la photo, numéro qui ressemble à une date, année supposée.
 * nomDeFichier : lit aussi les écritures qu'on ne trouve que dans un nom (20260304, 2026-03, mois sans année, année seule).
 */
function trouverDates(t, annee, nomDeFichier) {
  const trouvees = [], appareil = nomDeFichier && APPAREIL.test(t);
  const loin = (a) => annee && Math.abs(a - annee) > 1;
  const noter1 = (o, pos, long, douteux) => { if (trouvees.length < MAX_MONTANTS) trouvees.push({ ...o, debut: pos, fin: pos + long, douteux: !!(douteux || appareil) }); };
  const avant = (s, pos, re) => re.test(s.slice(Math.max(0, pos - 14), pos));
  let s = t;
  const passe = (re, fn) => { s = s.replace(re, (...a) => { const x = a[0], pos = a.find((v, k) => k > 0 && typeof v === 'number'); return fn(x, a.slice(1), pos, a.at(-1)) ?? x; }); };
  // « 07/18/2015 » : dans ce texte, le mois vient en premier. Un texte en anglais sans cette preuve : on ne sait pas.
  const moisDabord = !nomDeFichier && /(?<!\d)(?:0?[1-9]|1[0-2])\/(?:1[3-9]|2\d|3[01])\/20\d{2}(?!\d)/.test(t) && !/(?<!\d)(?:1[3-9]|2\d|3[01])\/(?:0?[1-9]|1[0-2])\/20\d{2}(?!\d)/.test(t);
  const anglais = !nomDeFichier && !moisDabord && /(?<![a-z])(?:invoice|receipt)(?![a-z])/.test(t) && !/(?<![a-z])(?:facture|montant|paye[er]?|echeance)(?![a-z])/.test(t);
  const jour = (x, pos, a, m, j, douteux) => { const d = isoValide(a, m, j); if (!d) return null; noter1({ iso: d }, pos, x.length, douteux); return cacher(x); };
  // Année à deux chiffres après un mois : gardée si elle est proche de l'exercice ; sinon ces deux chiffres sont autre chose (« mars 45 »).
  const annee2 = (a) => (!a ? null : a.length === 4 ? Number(a) : !annee || Math.abs(2000 + Number(a) - annee) <= 2 ? 2000 + Number(a) : null);
  const moisAnnee = (x, pos, a, creer) => {
    const an = annee2(a);
    if (!an && !(nomDeFichier && annee)) return null;
    const garde = an || !a ? x.length : x.length - a.length;
    const o = creer(an || annee);
    if (!o) return null;
    noter1(o, pos, garde, !an);
    return cacher(x.slice(0, garde)) + x.slice(garde);
  };
  if (nomDeFichier) passe(RE_HORODATE, (x, [a, m, j], pos) => jour(x, pos, Number(a), Number(m), Number(j), true));
  passe(RE_AMJ, (x, [a, sep, m, j], pos) => (sep === ' ' && !nomDeFichier ? null : jour(x, pos, Number(a), Number(m), Number(j))));
  if (nomDeFichier) {
    passe(RE_AMJ_COLLE, (x, [a, m, j], pos, tout) => jour(x, pos, Number(a), Number(m), Number(j), avant(tout, pos, NUMERO) || /[a-z]$/.test(tout.slice(0, pos))));
    passe(RE_JMA_COLLE, (x, [j, m, a], pos, tout) => jour(x, pos, Number(a), Number(m), Number(j), avant(tout, pos, NUMERO)));
  }
  if (moisDabord) passe(RE_MJA, (x, [m, j, a], pos) => jour(x, pos, Number(a), Number(m), Number(j)));
  passe(RE_JMA, (x, [j, sep, m, a], pos) => {
    if (anglais && sep === '/' && Number(j) <= 12 && Number(j) !== Number(m)) return jour(x, pos, a.length === 4 ? Number(a) : 2000 + Number(a), Number(m), Number(j), true);
    if (a.length === 4) return sep === ' ' && !nomDeFichier ? null : jour(x, pos, Number(a), Number(m), Number(j));
    if (!nomDeFichier) return sep === ' ' ? null : jour(x, pos, 2000 + Number(a), Number(m), Number(j));
    // « 26-03-04 » dans un nom : 26 mars 2004, ou 4 mars 2026 ? Celle qui est proche de l'exercice ; si les deux le sont, aucune n'est sûre.
    const jma = 2000 + Number(a), amj = 2000 + Number(j), inverse = j.length === 2 && isoValide(amj, Number(m), Number(a));
    if (inverse && annee && !loin(amj)) {
      if (loin(jma)) return jour(x, pos, amj, Number(m), Number(a), sep === ' ');
      if (amj !== jma || j !== a) { noter1({ iso: inverse }, pos, x.length, true); return jour(x, pos, jma, Number(m), Number(j), true) ?? cacher(x); }
    }
    return jour(x, pos, jma, Number(m), Number(j), sep === ' ' || loin(jma));
  });
  if (!nomDeFichier) {
    passe(RE_MOIS_J_A, (x, [nom, j, a], pos) => jour(x, pos, Number(a), MOIS_EN.indexOf(nom) + 1, Number(j)));
    passe(RE_J_MOIS_A_EN, (x, [j, nom, a], pos) => jour(x, pos, Number(a), MOIS_EN.indexOf(nom) + 1, Number(j)));
  }
  passe(RE_J_MOIS_A, (x, [j, nom, a], pos) => moisAnnee(x, pos, a, (an) => { const d = isoValide(an, MOIS_DE.get(nom), Number(j)); return d && { iso: d }; }));
  passe(RE_MOIS_A, (x, [nom, a], pos) => {
    // « mar » et « dec » seuls sont trop courts pour être sûrs (« mardi », « décor ») : il leur faut une année.
    if (!annee2(a) && nom.length < 4 && nom !== 'mai') return null;
    return moisAnnee(x, pos, a, (an) => ({ mois: `${an}-${p2(MOIS_DE.get(nom))}` }));
  });
  if (nomDeFichier) {
    passe(RE_AM, (x, [a, , m], pos, tout) => { noter1({ mois: `${a}-${m}` }, pos, x.length, avant(tout, pos, NUMERO)); return cacher(x); });
    passe(RE_MA, (x, [m, , a], pos, tout) => { noter1({ mois: `${a}-${m}` }, pos, x.length, avant(tout, pos, NUMERO)); return cacher(x); });
    passe(RE_AN, (x, [a], pos, tout) => { if (annee && Math.abs(Number(a) - annee) > 10) return null; noter1({ an: Number(a) }, pos, x.length, avant(tout, pos, NUMERO_STRICT)); return cacher(x); });
  } else passe(RE_MA, (x, [m, sep, a], pos) => { if (sep !== '/') return null; noter1({ mois: `${a}-${m}` }, pos, x.length); return cacher(x); });
  return { trouvees: trouvees.sort((a, b) => a.debut - b.debut), masque: s };
}

const uniques = (L, max = MAX_DATES) => [...new Set(L)].slice(0, max);

/**
 * Dates lues dans un nom, déjà sans accents. Renvoie { jours: [iso], mois: ['2026-03'], annees: [2026], douteux: [iso | mois], reste } :
 * reste = le texte sans les dates (pour ne pas lire « 04.03 » comme un montant) ; douteux = celles qui ne prouvent rien.
 * annee : année de l'exercice, pour un mois écrit sans année (« facture mars »).
 */
export function lireDates(t, annee = null, nomDeFichier = true) {
  const { trouvees, masque } = trouverDates(String(t), annee, nomDeFichier);
  const de = (k) => uniques(trouvees.filter((x) => x[k]).map((x) => x[k]));
  const fermes = new Set(trouvees.filter((x) => !x.douteux).map((x) => x.iso || x.mois));
  return { jours: de('iso'), mois: de('mois'), annees: uniques(trouvees.filter((x) => x.an && !x.douteux).map((x) => x.an)), douteux: [...de('iso'), ...de('mois')].filter((x) => !fermes.has(x)), reste: masque.replace(/\u0001+/g, ' ') };
}

// ---------------------------------------------------------------- montants

const ENT = '(\\d{1,3}(?:([ .,\'])\\d{3})(?:\\2\\d{3}){0,2}|\\d{1,9})';                              // 120 - 1 234 - 1.234.567 - 1,234
const RE_CENT_COLLE = new RegExp(`(?<![a-z\\d]|\\d[.,])${ENT}(?:€|eur|e)(\\d{2})(?![\\da-z%€]|[.,]\\d| ?[%€])`, 'g');   // 120€50
const RE_DECIMAL = new RegExp(`(?<!\\d|\\d[.,])${ENT}([.,])(\\d{2})(?!\\d|[.,]\\d)`, 'g');               // 1 234,56 - 1.234,56 - 1,234.56 - 120.50
const RE_EUROS = new RegExp(`(?<!\\d|\\d[.,])${ENT}(?:[.,](\\d))? ?(?:€|euros?|eur)(?![a-z])`, 'g');      // 120€, 120 eur, 120,5 €
const RE_EUROS_AVANT = new RegExp(`(?<=€ ?|(?<![a-z])eur ?)${ENT}(?:[.,](\\d))?(?!\\d|[.,]\\d)`, 'g');     // EUR 120, € 120
const RE_APRES_LIBELLE = new RegExp(`(?<=(?:ttc|a payer|a regler|ht|hors taxes?|tva) ?: {1,3})${ENT}(?:[.,](\\d))?(?= {0,3}(?:\\n|$))`, 'g');   // « Montant TTC : 1487.5 », « Total TTC : 120 »
const RE_E = /(?<![a-z\d]|\d[.,])(\d{1,6})e(?![a-z\d]| ?(?:etage|arr|trim|sem|appel|ech|rappel))/g;      // 120e (nom de fichier)
const RE_UN_CHIFFRE = /(?<![a-z\d]|\d[.,])(\d{2,6})[.,](\d)(?!\d|[.,]\d)/g;                              // 120,5 (nom de fichier)
const RE_ENTIER = /(?<![a-z\d]|\d[.,])([1-9]\d{0,3})(?![a-z\d]|[.,]\d)/g;
const DEVISE = /^ ?(?:€|euros?(?![a-z])|eur(?![a-z]))/, AUTRES = 'chf|usd|gbp|cad|mad|dhs?|dirhams?|tnd|xof|xaf|f ?cfa|\\$|£|francs?|frf';
const DEVISE_ANNONCEE = new RegExp(`(?:devise|monnaie|currency) ?: ?(?:${AUTRES})(?![a-z])|\\((?:${AUTRES})(?: ttc)?\\)|(?<![a-z])(?:en|in) (?:${AUTRES}|us dollars?|dollars?|livres sterling)(?![a-z])`);
const AUTRE_DEVISE = new RegExp(`^ ?(?:${AUTRES}|f)(?![a-z])`), AUTRE_DEVISE_AVANT = new RegExp(`(?:^|[^a-z])(?:${AUTRES})[a-z]{0,2} ?$`);
const UNITE = /^ ?(?:%|(?:kwh|mwh|wh|kw|kva|va|m3|m³|m2|m²|km|cm|mm|kg|gr?|cl|ml|l|litres?|go|mo|mbps|gb|mb|h|hrs?|heures?|min|jours?|ans?|pts?|points?|degres?|x)(?![a-z'])|°)/;
const PAR_UNITE = /^ ?(?:ht |ttc )?(?:\/|par (?:mois|an|jour|kwh|m3|m2|trimestre|unite|piece|heure|personne|nuit))/;
const PAR_MESURE = /^ ?(?:ht |ttc )?(?:\/|par) ?(?:kwh|m3|m³|m2|m²|litres?|l|unite|piece|heure|h|personne)(?![a-z])/;
const RE_TELEPHONE = /(?<![\d+])(?:(?:\+|00)33 ?(?:\(0\) ?)?|0)[1-9](?:[ .-]?\d{2}){4}(?!\d)/g;
const RE_IBAN = /(?<![a-z\d])fr ?\d{2}(?: ?[a-z\d]{4}){5} ?[a-z\d]{3}(?![a-z\d])/g;
const RE_SIRET = /(?<!\d)\d{3} ?\d{3} ?\d{3} ?\d{5}(?![\d,.]\d|\d)/g;

const centimes = (ent, dec = '00') => Number(String(ent).replace(/[ .,']/g, '')) * 100 + Number(dec.length === 1 ? `${dec}0` : dec);

/**
 * Montants d'un texte normalisé dont les dates sont cachées. Renvoie [{ c (centimes), debut, fin, fort, neg, devise, parUnite, quoi? }], dans l'ordre.
 * fort : écrit avec des centimes ou suivi de « € ». Pas fort : nombre entier seul, seconde lecture possible (« 12 345,00 » → 345,00), numéro.
 * Les pourcentages sont rendus avec { taux: true } : ils comptent comme une colonne du tableau, jamais comme un montant. Les sommes dans une
 * autre monnaie aussi, avec { etranger: true } en plus.
 */
function trouverMontants(t, nomDeFichier) {
  const L = [];
  const garder = (o) => { if (L.length < MAX_MONTANTS * 2 && (o.taux || (o.c > 0 && o.c <= MAX_CENTIMES))) L.push({ fort: true, ...o }); };
  let s = t;
  const passe = (re, fn) => { s = s.replace(re, (...a) => { const pos = a.find((v, k) => k > 0 && typeof v === 'number'); return fn(a[0], a.slice(1), pos, a.at(-1)) ? cacher(a[0]) : a[0]; }); };
  for (const re of [RE_IBAN, RE_TELEPHONE, RE_SIRET]) passe(re, () => true);
  // Un nombre en groupes de trois chiffres peut en cacher deux : « facture 12 345,00 », « 03 120,50 », « 2   450,00 ».
  const ecrire = (ent, sep, dec, pos, long, tout, devise) => {
    const avant = tout.slice(Math.max(0, pos - 14), pos), fin = pos + long;
    const neg = /(?:^|[\s(:])-$/.test(avant) || /^(?: ?€)?-(?=\s|$)/.test(tout.slice(fin, fin + 4)) || (!nomDeFichier && /(?:^|[\s:])- $/.test(avant));
    const o = { debut: pos, fin, neg, devise, parUnite: PAR_UNITE.test(tout.slice(fin, fin + 20)) };
    const numero = (/[a-z]$/.test(avant) && !(nomDeFichier ? /(?:eur|euros?)$/ : /(?:eur|euros?|ttc|ht|tva|total|payer|regler|du|net|montant)$/).test(avant)) || NUMERO_STRICT.test(avant);
    const c = centimes(ent, dec);
    if (sep === ' ') {
      const i = ent.lastIndexOf(' '), seul = centimes(ent.slice(i + 1), dec), debutSeul = pos + i + 1;
      if (ent[0] === '0' || /\/$/.test(avant)) { garder({ ...o, c: seul, debut: debutSeul }); return; }   // « 04/03 120,50 » : la fin d'une date, puis le montant
      const doute = numero || (nomDeFichier && NUMERO.test(avant));
      garder({ ...o, c, fort: !doute });
      garder({ ...o, c: seul, debut: debutSeul, fort: false, alt: true });
      return;
    }
    if (/^0\d/.test(ent)) return;   // « 04.03 » : une date ou un numéro
    garder({ ...o, c, fort: !numero });
  };
  passe(RE_CENT_COLLE, (x, [ent, sep, dec], pos, tout) => { ecrire(ent, sep, dec, pos, x.length, tout, true); return true; });
  passe(RE_DECIMAL, (x, [ent, sep, point, dec], pos, tout) => {
    if (sep && sep === point) return false;   // « 1.234.56 » : ni un montant français, ni un montant anglais
    const suite = tout.slice(pos + x.length, pos + x.length + 16), long = x.length + (DEVISE.exec(suite)?.[0].length || 0), devise = long > x.length || /(?:€|eur) ?$/.test(tout.slice(Math.max(0, pos - 4), pos));
    if (!devise && /^ ?%/.test(suite)) { garder({ taux: true, debut: pos, fin: pos + x.length + 1 }); return true; }
    if (!devise && !nomDeFichier && (AUTRE_DEVISE.test(suite) || AUTRE_DEVISE_AVANT.test(tout.slice(Math.max(0, pos - 9), pos)))) { garder({ taux: true, etranger: true, debut: pos, fin: pos + x.length }); return true; }
    if (!devise && UNITE.test(suite)) return true;
    // « EDF 12.10.pdf » : 12,10 €, ou le 12 octobre ? Lecture faible.
    if (nomDeFichier && !devise && point === '.' && !sep && Number(ent) >= 1 && Number(ent) <= 31 && Number(dec) >= 1 && Number(dec) <= 12) { garder({ c: centimes(ent, dec), debut: pos, fin: pos + x.length, fort: false }); return true; }
    ecrire(ent, sep, dec, pos, long, tout, devise);
    return true;
  });
  const entiers = (x, [ent, sep, dixieme], pos, tout) => {
    if (sep === ',' || /^0/.test(ent)) return false;   // « 1,789 € » : un prix au litre
    ecrire(ent, sep, dixieme || '00', pos, x.length, tout, true);
    return true;
  };
  if (!nomDeFichier) passe(RE_APRES_LIBELLE, (x, [ent, sep, d], pos, tout) => { if (/^0/.test(ent)) return false; ecrire(ent, sep, d || '00', pos, x.length, tout, false); return true; });
  passe(RE_EUROS, entiers);
  passe(RE_EUROS_AVANT, (x, a, pos, tout) => (/\d ?(?:€|eur) ?$/.test(tout.slice(Math.max(0, pos - 6), pos)) || UNITE.test(tout.slice(pos + x.length, pos + x.length + 8)) ? false : entiers(x, a, pos, tout)));   // « 15,99 € 150 Go » : le signe va avec le nombre d'avant
  passe(/(?<!\d|\d[.,])\d{1,3}(?:[.,]\d{1,3})? ?%/g, (x, a, pos) => { garder({ taux: true, debut: pos, fin: pos + x.length }); return true; });
  if (nomDeFichier) {
    passe(RE_E, (x, [ent], pos) => { if (Number(ent) < 21) return false; garder({ c: centimes(ent), debut: pos, fin: pos + x.length }); return true; });   // « 3e étage », « 15e »
    passe(RE_UN_CHIFFRE, (x, [ent, d], pos) => { garder({ c: centimes(ent, d), debut: pos, fin: pos + x.length, fort: false }); return true; });
    passe(RE_ENTIER, (x, [ent], pos, tout) => {
      const n = Number(ent);
      if ((n >= 2000 && n <= 2100) || NUMERO_STRICT.test(tout.slice(Math.max(0, pos - 14), pos)) || UNITE.test(tout.slice(pos + x.length, pos + x.length + 8))) return false;
      garder({ c: n * 100, debut: pos, fin: pos + x.length, fort: false });
      return true;
    });
  }
  return L.sort((a, b) => a.debut - b.debut || b.fort - a.fort);
}

/**
 * Montants d'un nom sans ses dates (voir lireDates). Renvoie { surs: [centimes], faibles: [centimes] } :
 * sûrs = écrits avec des centimes ou suivis de « € » ; faibles = nombres entiers seuls (« facture 120 »), lectures douteuses.
 * Une année (2000-2100) seule n'est jamais un montant.
 */
export function lireMontants(t, nomDeFichier = true) {
  const L = trouverMontants(String(t), nomDeFichier).filter((m, i, T) => !m.taux && !(nomDeFichier && m.alt && T[i - 1]?.fort)), surs = uniques(L.filter((m) => m.fort).map((m) => m.c), MAX_MONTANTS);
  return { surs, faibles: uniques(L.filter((m) => !m.fort && !surs.includes(m.c)).map((m) => m.c), MAX_MONTANTS) };
}

// ---------------------------------------------------------------- les mots autour d'un montant ou d'une date

// Rang d'un montant d'après les mots qui le touchent : 1 = ce qu'il faut payer ou ce qui a été prélevé ; 2 = total TTC ; 3 = « total » tout court ;
// 0 = autre chose (hors taxes, TVA, sous-total, acompte, ligne de détail, capital social, indemnité de recouvrement…).
// L'ordre compte : à la même position, la première écriture qui convient est gardée (« total ht » avant « total »).
const M1 = "(?: (?!ht|tva|hors)[a-z']{1,12}){0,2}";
const ETIQUETTES = [
  [0, 'détail', "sous[- ]totaux?|(?:sous|s) ?[-/. ] ?total(?: (?:ht|ttc))?|subtotal|(?:prix|montant|tarif)s? unitaires?(?: (?:ht|ttc))?|p\\.?u\\.?(?: (?:ht|ttc))?(?![a-z])|quantites?|qte|designation|description|taux|base(?: (?:ht|hors taxes?|taxable|imposable))?(?![a-z])"],
  [0, 'acompte', "(?:total (?:des )?)?(?:acomptes?|arrhes|avances?)(?: [a-z']{1,12}){0,2}|(?:total (?:des |de vos )?)?(?:mensualites?|(?:echeances?|prelevements?|reglements?|paiements?|versements?|montants?|sommes?)(?= deja ))(?: [a-z']{1,12}){0,3}|deja (?:regle|paye|verse|percu|facture|preleve|debite|encaisse|appele)e?s?"],
  [0, 'remise', "(?:total (?:des )?)?(?:remises?|reductions?|rabais|avoirs?|escomptes?)(?: [a-z']{1,12}){0,2}|trop[- ]percu"],
  [0, 'ancien solde', "(?:solde|montant|total|reste|rappel|report|facture)(?: [a-z']{1,12}){0,4} (?:precedent|anterieur)e?s?|(?:ancien|precedent) solde|solde (?:precedent|anterieur|initial|crediteur|debiteur|reporte|au)|report(?: [a-z]{1,12})?(?![a-z])|impayes?"],
  [0, 'frais ou indemnité', "frais(?: [a-z']{1,12}){0,3}|indemnites?(?: [a-z']{1,12}){0,4}|penalites?(?: [a-z']{1,12}){0,2}|capital(?: [a-z]{1,12}){0,2}|franchise|plafond|depot de garantie|garanties?|eco[- ]?(?:participation|part|contribution)|d3e|livraison|port|rendu|especes"],
  [1, 'montant en votre faveur', "(?:montant |solde |total )?(?:en votre faveur|a vous rembourser|rembourse(?:e?s?|r)?(?![a-z])|remboursement(?= ?(?:de|:)? ?$)|a votre credit)", true],
  [2, 'total du loyer et des charges', "(?:total (?:du )?)?loyer (?:et|\\+|avec) (?:les )?(?:provisions? (?:pour |sur )?)?charges|(?:total (?:du )?)?loyer (?:charges comprises|cc|ttc)|total quittance"],
  [0, 'loyer, charges ou abonnement', "(?:total |montant )?(?:du |des |de la )?(?:loyers?(?: (?:principal|nu|hors charges|hc|de base))?|provisions?(?: (?:pour |sur )?charges)?|charges?(?: [a-z]{1,12})?|consommations?|abonnements?|fonds (?:de )?travaux|fonds alur|cotisation alur)(?![a-z])"],
  [0, 'montant hors taxes', "(?:total|montant|net|prix|somme)?(?: [a-z']{1,12}){0,2} ?(?:(?<![a-z])h\\.?t\\.?(?![a-z])|hors[- ](?:tax(?:es?)?|tva)(?![a-z]))"],
  [2, 'total TTC', "(?:tva|taxes) (?:incluses?|comprises?)"],
  [0, 'TVA', "(?:total |montant |dont )?(?:de la |de )?(?:tva|t\\.v\\.a\\.?|vat|(?:sales )?tax)(?![a-z])|(?:paye|acquitte)e?s? (?:sur|d'apres) les (?:encaissements|debits)|dont"],
  [1, 'net à payer', `(?:net|montant|somme|total|solde|reste|restant)${M1} a (?:payer|regler|verser|debourser)|a payer|a regler|(?:net|reste|restant) (?:du|due)(?![a-z])`],
  [1, 'montant dû', "(?:montant|somme|total|solde)(?: total| ttc| restant)? due?(?= ?(?:$|[:.=(#]|au #|le #|a ce jour))"],
  [1, 'montant prélevé', "(?:montant|somme|total)(?: [a-z']{1,12}){0,2} (?:preleve|debite)e?s?|(?:sera|seront|est|sont|ete|serez|avons|etes) (?:automatiquement )?(?:preleve|debite)e?s?|prelevements?(?: automatique)?(?: sepa)?|preleve(?: automatiquement)?"],
  [1, 'montant réglé', "(?:montant|somme|total) (?:regle|paye|acquitte|encaisse|recu|verse)e?s?|(?:paye|regle|reglement|paiement|acquitte)e?(?: recu)?(?: par)?(?: (?:cb|carte(?: bancaire)?|virement|cheque))?(?![a-z])|carte bancaire|cb(?![a-z])"],
  [1, 'somme indiquée', "la somme (?:totale )?de|(?:un|d'un|du) montant(?: total)?(?: ttc)? de|s'eleve(?:nt)? a"],
  [1, 'net à payer', "(?:amount|total|balance) (?:due|paid|payable|to pay)(?![a-z])|residual(?![a-z])"],
  [1, 'solde', "solde"],
  [2, 'total TTC', "(?:total|montant|net|somme|cout|prime|cotisation)(?: (?!ht|hors|tva)[a-z']{1,12}){0,2} (?:ttc|t\\.t\\.c\\.?|toutes taxes comprises)|ttc(?![a-z])|t\\.t\\.c\\.?|total general|grand total|invoice total|montant total|prix total|total (?:de )?(?:la |l'|votre )?(?:facture|commande|quittance|cotisation|prime|avis|appel)|montant (?:de )?(?:la |l'|votre |cet )?(?:facture|prime|cotisation|impot|avis|taxe|appel|echeance|commande|quittance)|(?:prime|cotisation) (?:annuelle|totale)"],
  [3, 'total', 'total|montant'],
];
const RE_ETIQUETTE = new RegExp(`(?<![a-z])(?:${ETIQUETTES.map(([, , e]) => `(${e})`).join('|')})`, 'g');
/** Étiquettes d'un bout de texte, dans l'ordre : { rang, quoi, credit, debut, fin }. */
function etiquettes(t) {
  const L = [];
  for (const m of t.matchAll(RE_ETIQUETTE)) {
    if (!m[0].trim()) continue;
    const k = m.findIndex((x, i) => i > 0 && x !== undefined) - 1, [rang, quoi, , credit] = ETIQUETTES[k];
    L.push({ rang, quoi, credit: !!credit, debut: m.index, fin: m.index + m[0].length });
  }
  return L;
}

// Ce qu'est une date d'après les mots qui la précèdent. « autre » : période, validité, prochaine échéance, contrat, naissance, loi…
const ETIQUETTES_DATE = [
  ['autre', '', "(?:prochaine?|derniere?|precedente?)s?(?: [a-z']{1,15}){0,4}|imprime[a-z]* le|(?:valable|valide|validite)(?: [a-z']{1,12}){0,3}|expir[a-z]*|nee? le|(?:loi|decret|arrete|article|ordonnance|reglement)(?: [^ ]{1,15}){0,3} du|(?:contrat|bail|devis|commande|livraison|mise en service|releve|index|signe|adhesion|souscription|resiliation|mandat|sejour|assemblee(?: generale)?)(?: (?!emis|etabli|edite|facture|echeance)[^ ]{1,15}){0,4}(?: du| le| au)?|(?:realise|effectue|execute|intervention)e?s? (?:le|du)|depuis(?: le)?|a (?:compter|partir) du|periode(?: [a-z]{1,12}){0,3}|jusqu'au|edition (?:de|du)|construction|acquisition|(?:facture|avoir)s? (?:associe|lie|rectifie|corrige|cite|initial|precedent)e?s?|facture d'origine|date de (?:la )?facture (?:associe|lie|rectifie|corrige|cite|initial|precedent|d'origine)e?|order date|avoir sur(?: [^ ]{1,20}){1,6} du|(?:annule|remplace)[a-z]*(?: [^ ]{1,20}){1,6} du|livre[er]? le|mise en circulation|premiere circulation"],
  ['emission', 'date d’émission', "date de (?:la )?facture ?/ ?date de (?:la )?livraison"],
  ['limite', 'date limite de paiement', "due date(?: limit)?|date due|(?:paiement|reglement|cotisation) (?:fixee?|exigible|attendue?|due?) (?:au|le)|date limite(?: [a-z']{1,12}){0,3}|(?:a |au )(?:payer|regler|plus tard)(?: [a-z']{1,12}){0,3}(?: le)?|avant(?: le| ?:)|date d'(?:echeance|exigibilite)|echeance(?: [a-z]{1,12})?|exigible(?: le)?|payable(?: [a-z]{1,12}){0,2}"],
  ['prelevement', 'date de prélèvement', "(?:preleve|debite)(?:e?s?|r|ments?)(?![a-z])(?: [a-z']{1,12}){0,4}|(?:date (?:de |du |d'))(?:prelevement|debit)"],
  ['paiement', 'date de paiement', "(?:date (?:de |du ))(?:paiement|reglement)|(?:paye|regle|acquitte|encaisse)e?s?(?: [a-z]{1,12}){0,4} le|(?:paiement|reglement)(?: (?!avant)[a-z]{1,12}){0,3} (?:le|du)|recu le"],
  ['emission', 'date d’émission', "date (?:de |d'|du )?(?:la |l'|votre )?(?:facture|facturation|emission|edition|etablissement|document|creation|quittance|avis|achat|vente|operation|ticket|piece|note|memoire)|(?:facture|quittance|avis|ticket|note|recu|avoir)(?: [^ ]{1,20}){0,5} (?:du|le|en date du)|(?:emis|etabli|edite|facture)e?s? le|fait (?:a [a-z' -]{1,24},? )?le|(?:invoice|issue|billing) date|date (?:of issue|issued)|date(?= ?:? ?$)|[a-z'-]{2,30}(?: cedex)?, ?le(?= ?$)"],
];
const RE_ETIQUETTE_DATE = new RegExp(`(?<![a-z])(?:${ETIQUETTES_DATE.map(([, , e]) => `(${e})`).join('|')})`, 'g');
function etiquettesDate(t) {
  const L = [];
  for (const m of t.matchAll(RE_ETIQUETTE_DATE)) {
    const [role, quoi] = ETIQUETTES_DATE[m.findIndex((x, i) => i > 0 && x !== undefined) - 1];
    L.push({ role, quoi, debut: m.index, fin: m.index + m[0].length });
  }
  return L;
}

/** Texte d'un morceau entre deux positions, prêt à être comparé : dates → « # », espaces réduits. */
const extrait = (s, a, b) => s.slice(Math.max(0, a), b).replace(/\u0001+/g, '#').replace(/\s+/g, ' ');
const LETTRES = /[a-z]{2}/;
/** Colonnes d'une ligne (séparées par trois espaces) : [{ debut, fin }]. */
function colonnes(t, a, b) {
  const L = [];
  for (const m of t.slice(a, Math.min(b, a + 400)).matchAll(/\S+(?: {1,2}\S+)*/g)) L.push({ debut: a + m.index, fin: a + m.index + m[0].length });
  return L;
}
/** Titre écrit au-dessus d'une valeur : même nombre de colonnes sur les deux lignes, « MONTANT À RÉGLER   DATE LIMITE » puis « 186,42 €   15/07/2026 ». */
function titreDeColonne(t, dessus, ligne, pos) {
  const T = colonnes(t, ...dessus), V = colonnes(t, ...ligne), k = V.findIndex((c) => c.debut <= pos && pos < c.fin);
  return T.length > 1 && T.length === V.length && k >= 0 ? extrait(t, T[k].debut, T[k].fin) : '';
}
/** « au 24/08/2025   15,99 € » : sans autre mot, la ligne finit la phrase de la ligne du dessus (« total du montant prélevé »). */
const sansLien = (x) => x.replace(/(?<![a-z])(?:au|le|du|a partir du|a compter du|euros?|eur)(?![a-z])/g, '');

const PARENTHESE_HT = /\((?:net of tax|net|excl[^()]{0,14}|h\.?t\.?|hors taxes?|hors tva)\)/g, PARENTHESE_TTC = /\((?:inc[^()]{0,14}|(?:eur(?:os?)? )?t\.?t\.?c\.?(?: eur(?:os?)?)?)\)/g;
/** Rang et nature de chaque montant du texte (voir ETIQUETTES). t : texte dont les dates et les références sont cachées ; L : trouverMontants(t). */
function nommerMontants(t, L) {
  const parLigne = new Map();
  let n = 0, debutLigne = 0;
  const debuts = [0];
  for (let i = t.indexOf('\n'); i >= 0; i = t.indexOf('\n', i + 1)) debuts.push(i + 1);
  const finDe = (k) => (k + 1 < debuts.length ? debuts[k + 1] - 1 : t.length);
  for (const m of L) {
    if (m.alt) continue;
    while (n + 1 < debuts.length && debuts[n + 1] <= m.debut) { n++; debutLigne = debuts[n]; }
    m.ligne = n; m.debutLigne = debutLigne;
    (parLigne.get(n) || parLigne.set(n, []).get(n)).push(m);
  }
  const ligneTexte = (k) => (k < 0 || k >= debuts.length ? '' : extrait(t, debuts[k], Math.min(finDe(k), debuts[k] + 300)));
  const precedente = (k) => { for (let j = k - 1; j >= 0 && j >= k - 3; j--) if (/\S/.test(t.slice(debuts[j], finDe(j)))) return j; return -1; };
  for (const [k, M] of parLigne) {
    const fin = finDe(k);
    const nue = !LETTRES.test(sansLien([extrait(t, debuts[k], M[0].debut), ...M.map((m, i) => extrait(t, m.fin, i + 1 < M.length ? M[i + 1].debut : Math.min(fin, m.fin + 60)).replace(/^ ?ttc(?![a-z])/, ''))].join(' ')));
    // Ligne faite seulement de montants : la ligne du dessus donne les titres des colonnes, s'il y en a exactement autant.
    if (nue) {
      let j = precedente(k), titres = j >= 0 && !parLigne.has(j) ? etiquettes(ligneTexte(j)) : [];
      // Une ligne d'un autre bloc s'est glissée entre les titres et les montants : plusieurs titres, et rien d'autre, un peu plus haut.
      for (let h = j - 1; M.length > 2 && titres.length !== M.length && h >= 0 && h >= k - 4 && !parLigne.has(h); h--) { const E = etiquettes(ligneTexte(h)); if (E.length === M.length && colonnes(t, debuts[h], finDe(h)).length === M.length) { titres = E; j = h; } }
      // « Montant de votre facture TTC » puis « 96,40 € » : deux étiquettes, mais une seule colonne.
      if (M.length === 1 && titres.length > 1 && colonnes(t, debuts[j], finDe(j)).length === 1) titres = [titres.find((e) => e.rang === 1 && titres.at(-1).rang !== 0) || titres.at(-1)];
      const suivanteNue = parLigne.has(k + 1) && !LETTRES.test(ligneTexte(k + 1));
      const nommer = (m, e) => { m.rang = e.rang; m.quoi = e.quoi; m.credit = e.credit; };
      if (titres.length === M.length && !(M.length === 1 && suivanteNue)) M.forEach((m, i) => nommer(m, titres[i]));
      else if (j >= 0 && !parLigne.has(j) && !suivanteNue) for (const m of M) { const e = etiquettes(titreDeColonne(t, [debuts[j], finDe(j)], [debuts[k], fin], m.debut)).at(-1); if (e) nommer(m, e); }
      continue;
    }
    M.forEach((m, i) => {
      if (m.taux && !m.etranger) return;
      let p = i - 1;
      while (p >= 0 && M[p].taux && !LETTRES.test(extrait(t, M[p].fin, M[p + 1].debut))) p--;   // « TVA 20 % 24,00 » : le taux n'arrête pas la lecture
      const avant = extrait(t, Math.max(p >= 0 ? M[p].fin : debuts[k], m.debut - 140), m.debut).replace(PARENTHESE_HT, ' ht ').replace(PARENTHESE_TTC, ' ttc ').replace(/\([^()]{0,40}\)/g, ' ').replace(/ +/g, ' '), E = etiquettes(avant);
      let e = E.at(-1);
      if (e?.rang === 2 && E.at(-2)?.rang === 1 && !LETTRES.test(avant.slice(E.at(-2).fin, e.debut))) e = E.at(-2);   // « Montant total à payer (TTC) »
      const apres = extrait(t, m.fin, Math.min(fin, m.fin + 40)).trim();
      // « Total » tout court doit toucher son montant : « le montant du marché 1 600,00 € » n'est pas ce qu'il faut payer.
      const colle = e && (e.rang !== 3 || !LETTRES.test(avant.slice(e.fin).replace(/(?<![a-z])(?:euros?|eur|en|net|general)(?![a-z])/g, '')));
      if (colle && avant.length - e.fin <= 45) { m.rang = e.rang; m.quoi = e.quoi; m.credit = e.credit; }
      if (/^\(?(?:h\.?t\.?(?![a-z])|hors[- ]tax)/.test(apres)) { m.rang = 0; m.quoi = 'montant hors taxes'; }
      else if (/^\(?(?:ttc|t\.t\.c)/.test(apres) && m.rang === 3) { m.rang = 2; m.quoi = 'total TTC'; }
      else if (/^(?:ttc )?(?:a payer|a regler|(?:vous )?(?:sera|seront|est|a ete|ont ete) (?:preleve|debite))/.test(apres)) { m.rang = 1; m.quoi = /pre|deb/.test(apres) ? 'montant prélevé' : 'net à payer'; }
      // L'indemnité légale de 40 €, dont la phrase est coupée par une autre colonne (« … frais de recouvrement en cas de retard de » / « paiement : 40 € »).
      if (m.c === 4000 && (m.rang === undefined || /réglé|prélevé/.test(m.quoi)) && /indemnite|recouvrement/.test(t.slice(Math.max(0, m.debut - 250), m.debut))) { m.rang = 0; m.quoi = 'frais ou indemnité'; }
      if (m.parUnite && (m.rang !== 1 || PAR_MESURE.test(t.slice(m.fin, m.fin + 20)))) { m.rang = 0; m.quoi = 'prix à l’unité'; }
      // « Total TTC 100,00 20,00 120,00 » : le mot ne dit pas lequel des montants il désigne.
      const suivant = M[i + 1];
      if (m.rang && suivant && !LETTRES.test(extrait(t, m.fin, suivant.debut))) { m.rang = undefined; m.quoi = undefined; }
    });
  }
}

/**
 * Le montant que le document demande de payer, ou null s'il n'est pas dit clairement. Renvoie { c, quoi, net, credit } ;
 * net : sûr aussi comme montant de la dépense (aucun total plus grand : ni acompte déjà versé, ni ancien solde).
 */
function montantAPayer(L, t) {
  const de = (r) => L.filter((m) => m.rang === r && m.fort);
  const valeurs = (M) => new Set(M.map((m) => m.c));
  const choix = (M, net = true) => ({ c: M[0].c, quoi: M[0].quoi, net, credit: M.some((m) => m.credit || m.neg) });
  const r1 = de(1), r2 = de(2), r3 = de(3);
  if (valeurs(r1).size > 1) return null;
  // Un ancien solde compris dans la somme à payer : elle dépasse la dépense de ce document.
  const reporte = L.some((m) => m.quoi === 'ancien solde' && m.fort) && valeurs(r2).size > 0 && !valeurs(r2).has(r1[0]?.c);
  if (r1.length) return choix(r1, !reporte && ![...r2, ...r3].some((m) => m.c > r1[0].c));
  if (valeurs(r2).size > 1) return null;
  // Un montant plus grand sans explication, ou un acompte déjà versé : ce total n'est pas forcément ce qu'il faut payer.
  if (r2.length) return L.some((m) => m.fort && m.rang !== 0 && m.c > r2[0].c) || L.some((m) => m.quoi === 'acompte' && m.c < r2[0].c) ? null : choix(r2);
  const max = (M) => L.every((m) => m.taux || m.alt || m.rang === 0 || m.c <= M[0].c);
  if (r3.length) return valeurs(r3).size === 1 && max(r3) ? choix(r3) : null;
  // Micro-entreprise, TVA non applicable : le total hors taxes est ce qu'il faut payer.
  const ht = L.filter((m) => m.fort && m.quoi === 'montant hors taxes');
  if (ht.length && valeurs(ht).size === 1 && /tva non applicable|293 ?b|franchise (?:en base )?de (?:la )?tva|exonere[a-z]* de (?:la )?tva/.test(t) && L.every((m) => m.taux || m.c <= ht[0].c)) return { ...choix(ht), quoi: 'total (TVA non applicable)' };
  return null;
}

/** Nature de chaque date du texte : { iso, role, quoi }. role : 'emission', 'prelevement', 'paiement', 'limite', 'seule' (unique date du document), 'autre' ou ''. */
function nommerDates(t, trouvees, premierMontant = Infinity) {
  const J = trouvees.filter((x) => x.iso), out = [];
  J.forEach((d, i) => {
    const ligne = t.lastIndexOf('\n', d.debut - 1) + 1, finLigne = (t.indexOf('\n', d.fin) + 1 || t.length + 1) - 1;
    const avantBrut = t.slice(Math.max(ligne, J[i - 1]?.fin || 0, d.debut - 110), d.debut), avant = avantBrut.replace(/\s+/g, ' ').replace(/(?<![a-z])(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) $/, '');
    let role = '', quoi = '';
    const dire = (r, q) => { role = r; quoi = q; };
    // « du 01/03/2026 au 31/03/2026 » : une période.
    const entre = i > 0 && d.debut - J[i - 1].fin < 14 ? t.slice(J[i - 1].fin, d.debut) : '';   // ou coupée : « du 01/03/2026 au » / « 31/03/2026 »
    if (/^\s*(?:au|a|-)\s*$/.test(entre)) { role = 'autre'; const p = out[i - 1]; p.role = 'autre'; p.quoi = ''; }
    else {
      const e = etiquettesDate(avant).at(-1), p = out[i - 1];
      if (e && avant.length - e.fin <= 30) ({ role, quoi } = e);
      else if (i > 0 && J[i - 1].fin >= ligne && /^ ?(?:[,;/]|et) ?$/.test(avant)) ({ role, quoi } = p);   // « prélèvements : 08/01/2026, 08/02/2026, … »
      else if (!LETTRES.test(sansLien(extrait(t, ligne, d.debut))) && ligne > 0) {
        // Titres sur la ligne du dessus : « Date de facture   Date d'échéance », puis les deux dates.
        const haut = t.lastIndexOf('\n', ligne - 2) + 1, dessus = extrait(t, haut, ligne - 1).slice(0, 300), E = etiquettesDate(`${dessus} `.replace(/date (?=[a-z]+ n|n°|facture n)/, 'date : ')), ici = J.filter((x) => x.debut >= ligne && x.fin <= finLigne);
        const colonne = E.length ? etiquettesDate(titreDeColonne(t, [haut, ligne - 1], [ligne, finLigne], d.debut)).at(-1) : null;
        if (colonne) ({ role, quoi } = colonne);
        else if (E.length === ici.length) ({ role, quoi } = E[ici.indexOf(d)]);
        else if (!E.length && ici.length === 1 && /^ ?date(?![a-z])/.test(dessus) && (dessus.match(/(?<![a-z])date/g) || []).length === 1) { role = 'emission'; quoi = 'date d’émission'; }
      }
    }
    // « Pour payer par internet, vous avez jusqu'au 20/10/2026 : prélèvement le 26/10/2026 » : une possibilité, pas le paiement.
    if (/^(?:prelevement|paiement)$/.test(role) && /si vous|pour payer|vous (?:pouvez|avez jusqu)|en cas d/.test(extrait(t, ligne, d.debut))) dire('', '');
    if (d.douteux && role !== 'autre') dire('', '');
    else if (!role) {
      const bord = /(?:^|\n| {3})[ \u0001]{0,2}(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche),? )?(le )?$/.exec(t.slice(Math.max(0, d.debut - 30), d.debut)), suite = t.slice(d.fin, d.fin + 14);
      const nLigne = ligne > 0 ? extrait(t, t.lastIndexOf('\n', ligne - 2) + 1, ligne - 1) : '';
      if (/^(?: ?[-,a] ?| )\d{1,2} ?[h:]\d{2}(?!\d)/.test(suite)) dire('seule', 'date du ticket');   // « 18/08/2025 14:23 » : à confirmer ci-dessous
      else if (bord?.[1] && /^ *(?:\n|$| {3})/.test(suite)) dire('emission', 'date d’émission');                                        // « Le 12/12/2025 », seul
      else if (/^ ?n° ?[a-z\d][a-z\d /-]{2,25} du $/.test(avant) && /facture|avis/.test(nLigne) && !/contrat|devis|commande/.test(nLigne)) dire('emission', 'date d’émission');   // « Votre facture » / « n° 10 234 567 du 11/05/2026 »
      else if (bord && /^ *(?:\n|$| {3})/.test(suite) && /(?<![a-z])facture(?![a-z])/.test(nLigne) && nLigne.length < 60 && !/#|facture (?:precedente|associee|d'origine)/.test(nLigne) && !LETTRES.test(avant)) dire('emission', 'date d’émission');   // « Votre facture d'électricité » / « 4 juin 2026 »
      else if (bord && /^ *(?:\n|$| {3})/.test(suite) && !/(?:^|[^a-z])(?:le|du|au|au:|:) *$/.test(avant) && !etiquettesDate(`${nLigne} `).length) dire('seule', 'date en tête');               // à confirmer ci-dessous
    }
    out.push({ iso: d.iso, role, quoi, debut: d.debut, operation: role === 'emission' && /date d'operation ?:? ?$/.test(avant) });
  });
  // « Date d'émission : 14/11/2026 », « Date d'opération : 12/11/2026 » : la première est celle du document.
  if (out.some((x) => x.role === 'emission' && !x.operation)) for (const x of out) if (x.operation && !out.some((y) => y.iso === x.iso && y.role === 'emission' && !y.operation)) { x.role = 'autre'; x.quoi = ''; }
  // Une date écrite seule, sans un mot, n'est celle du document que si aucune autre ne l'est, et si elle est au-dessus des montants.
  // Avec l'heure : celle d'un ticket, ou celle de l'impression d'une page web (tout en haut ou tout en bas de la page), qui ne dit rien du document.
  const bordPage = ({ debut }) => {
    const page = t.lastIndexOf('\n\n', debut), fin = t.indexOf('\n\n', debut), ligne = t.indexOf('\n', debut);
    return t.lastIndexOf('\n', debut) <= (page < 0 ? -1 : page + 1) || ligne < 0 || ligne === fin;
  };
  for (const x of out) if (x.quoi === 'date du ticket' && ((x.impression = bordPage(x)) || out.some((y) => y.iso !== x.iso && y.role !== 'autre'))) { x.role = ''; x.quoi = ''; }
  const tetes = new Set(out.filter((x) => x.quoi === 'date en tête').map((x) => x.iso)), dite = out.some((x) => ['emission', 'prelevement', 'paiement'].includes(x.role) || !x.role);
  for (const x of out) if (x.quoi === 'date en tête' && (tetes.size > 1 || dite || x.debut > premierMontant)) { x.role = ''; x.quoi = ''; }
  const distinctes = new Set(out.map((x) => x.iso));
  if (distinctes.size === 1) for (const [i, x] of out.entries()) if (!x.role && !J[i].douteux && !x.impression) { x.role = 'seule'; x.quoi = 'seule date du document'; }
  return out.map(({ iso, role, quoi }) => ({ iso, role, quoi }));
}

// ---------------------------------------------------------------- lecture d'un fichier

const EXTENSION = /(?:\.(?:pdf|jpe?g|png|heic|heif|webp|gif|tiff?|svgz?|docx?|xlsx?|txt|csv|zip))+$/;
const COPIE = /(?: ?\(\d{1,3}\)| ?-? copie(?: ?\(?\d{1,3}\)?)?| - copy)+ *$/;
/** Nom normalisé, sans extension, sans « (2) » ni « - Copie », sans l'heure d'une capture d'écran. */
function nomNormal(nom) {
  const t = normaliser(String(nom ?? '').slice(0, LONGUEUR_NOM)).replace(/\n/g, ' ').trim().replace(EXTENSION, '').replace(COPIE, '').replace(/^copie de /, '');
  const s = t.replace(/((?<!\d)20\d{2}[-_.]\d{2}[-_.]\d{2}[ _-])\d{2}([.:h_-])\d{2}\2\d{2}(?!\d)/, '$1 ');
  return APPAREIL.test(s) ? s.replace(/((?:^|[ _-])(?:a|at)) ?\d{1,2}[.:h]\d{2}(?:[.:m]\d{2}s?)?(?!\d|,\d)/, '$1 ') : s;
}

/** Nature du document d'après ses mots : 'devis', 'avoir', 'relance', 'echeancier', 'quittance' (de loyer) ou ''. */
function genreDocument(t, nom = false) {
  const p = (re) => t.search(re);
  const facture = p(/(?<![a-z])(?:facture|quittance|recu|ticket)(?![a-z])/), devis = p(/(?<![a-z])(?:devis(?! gratuit| offert|@)|pro ?forma|bon de commande|estimatif)(?![a-z])/);
  if (devis >= 0 && (facture < 0 || devis < facture) && !(nom && facture >= 0)) return 'devis';
  if (/^ *(?:relance|rappel|(?:lettre|avis) de rappel|mise en demeure)(?![a-z])/m.test(t)) return 'relance';
  if (nom ? /(?<![a-z])(?:avoir|remboursement|credit note)(?![a-z])/.test(t) : /(?<![a-z])(?:facture d'avoir|note de credit|avoir (?:n°|no|numero|client|du|sur|commercial)|montant de l'avoir)|(?<=^ {0,3}| {3})(?:facture (?:d')?)?avoir(?= *:| *$|   | [a-z]{1,4}[-_/ ]?\d| \d{3})/m.test(t)) return 'avoir';
  if (/(?<![a-z])(?:echeancier|mensualisation|calendrier des (?:prelevements|paiements))(?![a-z])/.test(t) && nom) return 'echeancier';
  if (/(?<![a-z])(?:quittance|recu|avis d'echeance)(?: de)?(?: [a-z]{1,8})? loyer(?![a-z])/.test(t)) return 'quittance';
  return '';
}

/**
 * Ce que dit le nom d'un fichier : { montants, dates, mots, genre, appareil }. N'utilise que le nom, sans son extension.
 * « 2026-03-04 Plombier 120,50€.pdf » → montant 12050 (sûr), jour 2026-03-04, mot « plombier ».
 */
export function lireNom(nom, annee = null) {
  const t = nomNormal(nom), { reste, ...dates } = lireDates(t, annee), appareil = APPAREIL.test(t);
  const montants = lireMontants(reste);
  if (appareil) montants.faibles = [];   // « IMG_1234 », « scan 12 » : un compteur
  return { montants, dates, mots: mots(reste.replace(/\d+/g, ' ')), genre: genreDocument(t.replace(/_/g, ' '), true), rembourse: /rembours/.test(t), appareil };
}

/** Le signe € de certaines polices (LaTeX) est lu « e » : « 7 600,00 e ». Rétabli si le texte n'a aucun €, et que plusieurs montants en sont suivis. */
function euroPerdu(t) {
  if (/€|(?<![a-z])eur(?:os?)?(?![a-z])/.test(t) || (t.match(/\d[.,]\d{2} ?e(?![a-z\d])/g) || []).length < 2) return t;
  return t.replace(/(\d ?)e(?![a-z\d'])/g, '$1€');
}

/** Le début et la fin d'un texte trop long (le total est souvent à la fin), coupés entre deux mots. */
function borner(texte) {
  const t = String(texte ?? '');
  if (t.length <= LONGUEUR_TEXTE) return t;
  return `${t.slice(0, LONGUEUR_TEXTE - FIN_TEXTE).replace(/\S{0,60}$/, '')}\n${t.slice(-FIN_TEXTE).replace(/^\S{0,60}/, '')}`;
}

/**
 * Nouveau calendrier de prélèvements imprimé sur une facture : « 10/06/2026   52,00 € », une ligne par mois. Ce n'est ni ce qu'il faut payer ni une
 * date du document, si la facture dit par ailleurs son montant et sa date, et si toutes ces échéances viennent après. Change L et datees ; renvoie vrai si trouvé.
 */
function ecarterCalendrier(t, L, datees, J) {
  const E = [];
  let k = 0;
  for (const m of L) {
    if (m.taux || m.alt) continue;
    while (k + 1 < J.length && J[k + 1].fin <= m.debut) k++;
    if (J[k]?.fin <= m.debut && /^[ \u0001]{0,20}$/.test(t.slice(J[k].fin, m.debut).slice(0, 21))) E.push({ m, j: k });
  }
  if (E.length < 3 || !/(?<![a-z])facture/.test(t.slice(0, 2000))) return false;
  const montants = new Set(E.map((e) => e.m)), rangs = new Set(E.map((e) => e.j)), autres = L.filter((m) => !m.taux && !m.alt && !montants.has(m) && m.rang === 1).map((m) => m.c);
  const somme = E.reduce((x, e) => x + e.m.c, 0), payer = new Set(autres.filter((c) => c !== somme));
  const avant = datees.filter((d, i) => !rangs.has(i) && ['emission', 'prelevement', 'paiement'].includes(d.role)).map((d) => d.iso).sort(), premiere = E.map((e) => J[e.j].iso).sort()[0];
  // Ces échéances ne font pas plus que la somme à payer : c'est elle que l'on paie en plusieurs fois.
  if (payer.size !== 1 || somme <= [...payer][0] || E.some((e) => payer.has(e.m.c)) || !avant.length || avant.at(-1) >= premiere) return false;
  for (const m of L) if (montants.has(m) || (m.c === somme && m.rang >= 1)) { m.rang = 0; m.quoi = 'échéance à venir'; }
  for (const i of rangs) { datees[i].role = 'autre'; datees[i].quoi = ''; }
  return true;
}

/** Un montant lu sur une image est confirmé s'il est écrit deux fois, ou s'il est la somme du hors taxes et de la TVA. */
function confirme(L, c) {
  const M = L.filter((m) => !m.taux && !m.alt), ht = M.filter((m) => m.quoi === 'montant hors taxes'), tva = M.filter((m) => m.quoi === 'TVA');
  return M.filter((m) => m.c === c).length > 1 || ht.some((a) => tva.some((b) => a.c + b.c === c));
}

/**
 * Ce que dit le texte d'un PDF : { montants: { surs, faibles: [] }, dates: { jours, mois }, mots } comme lireNom, et en plus
 *   aPayer : { c, quoi, net, credit } ou null (voir montantAPayer) ; detail : tous les montants, avec leur rang et leur nature ;
 *   datees : les dates avec leur rôle ; liste : le document énumère des échéances ou des opérations ; genre ;
 *   etrangere : le total est dans une autre monnaie ; image : le texte vient d'un scan (MARQUE_IMAGE) ;
 *   douteux : et son montant à payer n'y est confirmé ni par une seconde mention, ni par hors taxes + TVA.
 */
export function lireTexte(texte, annee = null) {
  const image = String(texte ?? '').startsWith(MARQUE_IMAGE), t = euroPerdu(normaliser(borner(texte))), { trouvees, masque } = trouverDates(t, annee, false);
  const L = trouverMontants(masque, false);
  nommerMontants(masque, L);
  const J = trouvees.filter((x) => x.iso), datees = nommerDates(masque, trouvees, (L.find((m) => !m.taux && m.fort && m.rang !== undefined && m.quoi !== 'frais ou indemnité') || {}).debut), calendrier = ecarterCalendrier(masque, L, datees, J);
  const detail = L.filter((m) => !m.taux).map(({ c, rang, quoi, fort, alt, neg, credit }) => ({ c, rang, quoi, fort, alt: !!alt, neg: !!neg, credit: !!credit }));
  // Échéancier, relevé : des dates suivies chacune d'un montant. Une date parmi douze ne prouve rien.
  const couples = new Set();
  let k = 0;
  for (const m of L) {
    if (m.taux || m.alt || (calendrier && m.quoi === 'échéance à venir')) continue;
    while (k + 1 < J.length && J[k + 1].debut < m.debut) k++;
    if (k > 0 && /^ +$/.test(masque.slice(J[k - 1].fin, J[k].debut).slice(0, 60))) continue;   // « 01/06/2026   03/07/2026   15,16 € » : une période facturée
    if (J[k] && J[k].debut < m.debut && m.debut - J[k].fin <= 60 && !(J[k + 1] && J[k + 1].debut < m.debut)) couples.add(J[k].iso);
  }
  const echeancier = !calendrier && /(?<![a-z])(?:echeancier|mensualisation|calendrier d)/.test(t);
  const reglees = new Set(datees.filter((d) => ['prelevement', 'limite', 'paiement'].includes(d.role)).map((d) => d.iso));
  const aPayer = montantAPayer(L.filter((m) => !m.taux), t);
  const douteux = image && !(aPayer && confirme(L, aPayer.c));   // un chiffre mal lu par le scanner ne se voit pas
  if (image) { if (douteux && aPayer) aPayer.net = false; for (const d of datees) d.seule = d.quoi === 'date en tête' || datees.filter((x) => x.iso === d.iso).length < 2; }
  return {
    montants: { surs: uniques(detail.filter((m) => m.fort).map((m) => m.c), MAX_MONTANTS), faibles: [] },
    dates: { jours: uniques(J.map((x) => x.iso)), mois: uniques(trouvees.filter((x) => x.mois).map((x) => x.mois)) },
    mots: mots(masque.replace(/[\d\u0001]+/g, ' '), MAX_MOTS_TEXTE),
    debut: new Set(mots(masque.slice(0, 1500).replace(/[\d\u0001]+/g, ' '), 300)),
    image, douteux, etrangere: DEVISE_ANNONCEE.test(t) || L.some((m) => m.etranger && (m.rang >= 1 || !/€|(?<![a-z])eur(?:os?)?(?![a-z])/.test(t))),
    aPayer, detail, datees, genre: genreDocument(t), rembourse: /nous vous (?:versons|remboursons)|vous (?:sera|est|a ete) (?:verse|rembourse)|indemnisation|remboursement (?:de |du )?\d/.test(t), liste: couples.size >= 4 || reglees.size >= 4 || (echeancier && Math.max(couples.size, reglees.size) >= 2),
  };
}

// ---------------------------------------------------------------- comparaison à une ligne

const JOUR = 86400000;
const NOMBRE = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });   // un seul pour toutes les lignes : en créer un est lent
const euros = (c) => `${NOMBRE.format(c / 100)}\u00a0€`;
const dateFr = (d) => d.split('-').reverse().join('/');
const NOMS_MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const moisFr = (am) => `${NOMS_MOIS_FR[Number(am.slice(5, 7)) - 1]} ${am.slice(0, 4)}`;
const ecartTexte = (e) => `${Math.abs(e)} jour${Math.abs(e) > 1 ? 's' : ''} d’écart`;

/**
 * Points d'une date du document, selon l'écart e = date de la ligne - date du document (en jours). Une facture est payée le jour même ou
 * dans les semaines qui suivent, rarement avant (une ligne d'avant la facture paie souvent celle du mois d'avant). preuve : assez proche pour ne pas confondre avec le mois d'avant ou d'après (abonnements).
 */
function pointsEcart(e, role) {
  const a = Math.abs(e);
  if (role === 'prelevement' || role === 'paiement') return { points: e === 0 ? 30 : a <= 3 ? 26 : a <= 7 ? 18 : 0, preuve: a <= 7 };
  if (role === 'limite') return { points: e === 0 ? 30 : e >= -4 && e <= 11 ? 22 : e >= -35 && e < -4 ? 10 : 0, preuve: e >= -4 && e <= 11 };
  return { points: e === 0 ? 30 : a <= 3 ? 26 : e > 0 && e <= 10 ? 22 : e > 0 && e <= 25 ? 15 : e < 0 && e >= -10 ? 10 : e > 0 && e <= 45 ? 5 : 0, preuve: e >= (role ? 0 : -2) && e <= 25 };
}

/**
 * Compare les dates d'une source à celle de la ligne. Renvoie { points, texte, preuve, contre } ; contre : la source donne une date nettement autre ;
 * jours : nombre de dates au jour près qui ne sont pas douteuses.
 * D = [{ iso, role, douteux }], M = mois sûrs ou douteux [{ mois, douteux }], annees = [2026].
 */
function comparerDates(D, M, annees, ligne) {
  let mieux = { points: 0, texte: '', preuve: false }, proche = false, fermes = 0;
  let preuve = false;   // une seule date probante suffit, même si une autre date douteuse est plus proche
  const essayer = (o) => { preuve ||= o.preuve; if (o.points > mieux.points || (o.points === mieux.points && o.preuve && !mieux.preuve)) mieux = o; };
  for (const d of D) {
    const e = Math.round((Date.parse(ligne) - Date.parse(d.iso)) / JOUR), r = pointsEcart(e, d.role);
    if (!d.douteux) { fermes++; if (e >= -35 && e <= 75) proche = true; }
    if (r.points) essayer({ points: !d.douteux ? r.points : e === 0 ? 21 : Math.round(r.points * 0.5), preuve: r.preuve && !d.douteux, texte: e === 0 ? `même date (${dateFr(d.iso)})` : `date proche (${dateFr(d.iso)}, ${ecartTexte(e)})` });
  }
  for (const { mois, douteux } of M) {
    const e = (Number(ligne.slice(0, 4)) - Number(mois.slice(0, 4))) * 12 + Number(ligne.slice(5, 7)) - Number(mois.slice(5, 7));
    if (!douteux) { fermes++; if (e === 0 || e === 1) proche = true; }
    if (e === 0) essayer({ points: douteux ? 11 : 20, preuve: !douteux, texte: `même mois (${moisFr(mois)})` });
  }
  const jours = D.filter((d) => !d.douteux).length;
  if (!fermes && annees.length) return { ...mieux, preuve, contre: !annees.includes(Number(ligne.slice(0, 4))), annee: annees.includes(Number(ligne.slice(0, 4))), jours };
  return { ...mieux, preuve, contre: fermes > 0 && !proche, jours };
}

/** Tout ce qui est lu d'un fichier : { nom, texte, annees } ; annees : celles des dates fermes du document (ni photo, ni période, ni numéro). */
function lire(nomFichier, contenu, annee) {
  const nom = lireNom(nomFichier, annee), texte = contenu ? lireTexte(contenu, annee) : null, douteux = new Set(nom.dates.douteux);
  const fermes = [...nom.dates.jours, ...nom.dates.mois].filter((d) => !douteux.has(d)).concat((texte?.datees || []).filter((d) => ROLES_SURS.has(d.role)).map((d) => d.iso));
  return { nom, texte, annees: uniques([...nom.dates.annees, ...fermes.map((d) => Number(d.slice(0, 4)))]) };
}

// Dépenses qui reviennent, souvent du même montant : un mois écrit sans jour ne dit pas laquelle.
const ABONNEMENTS = new Set(['internet', 'pno', 'assurance_pret', 'copro', 'banque', 'honoraires']);
// Montants cités en passant : si le document en demande un autre, ils ne valent rien (« indemnité de recouvrement : 40 € »).
// Métiers (racines) : une facture de serrurier n'est pas celle du plombier, même du même montant le même jour.
const METIERS = new Set(['plombier', 'serrurier', 'electricien', 'peintre', 'vitrier', 'menuisier', 'chauffagiste', 'ramoneur', 'carreleur', 'jardinier', 'macon', 'couvreur', 'notaire', 'comptable'].map(racine));
const metiersDe = (R) => [...R].filter((m) => METIERS.has(m));
const ACCESSOIRES = new Set(['frais ou indemnité', 'ancien solde']);
const ROLES_SURS = new Set(['emission', 'prelevement', 'paiement', 'limite', 'seule']);

/** Mots de la ligne (libellé, remarque) et de sa catégorie, préparés une fois. */
function motsLigne(l) {
  const lib = mots(`${l.libelle || ''} ${l.remarque || ''}`, 30);
  const cat = mots(CAT[l.categorie]?.label || '', 10).filter((m) => !lib.includes(m));
  return { lib, cat, racines: new Map([...lib, ...cat].map((m) => [m, racine(m)])) };
}

const racinesDe = new WeakMap();
const racines = (L) => { let r = racinesDe.get(L); if (!r) { r = new Set(L.map(racine)); racinesDe.set(L, r); } return r; };
const guillemets = (L) => L.map((m) => `« ${m} »`).join(', ');

/**
 * Note une ligne pour un fichier. lu = { nom: lireNom(...), texte: lireTexte(...) | null }.
 * Renvoie { points, raisons: [texte], montant, date, mot, cite, ecarte, manque: [texte] } : montant, date et mot sont des PREUVES (vrai = vérifié, sans
 * contradiction) ; manque dit, en clair, ce qui empêche d'être sûr. ecarte : '' ou la raison de ne pas proposer la ligne d'office ('montant' : le
 * document demande un montant que la ligne n'a pas ; 'annee' : il est daté d'une autre année ; 'avoir' : un avoir n'est pas une dépense).
 */
export function noter(lu, l, prep = motsLigne(l)) {
  const raisons = [], manque = [], { nom, texte } = lu;
  let points = 0, montant = false, date = false, mot = false, autreMontant = false, autreAnnee = false;

  // 1. Le montant, au centime.
  const c = typeof l.montant === 'number' && Number.isFinite(l.montant) ? Math.round(Math.abs(l.montant) * 100) : 0;
  const noms = nom.montants.surs, aPayer = texte?.aPayer || null, vus = texte ? texte.detail.filter((m) => m.c === c) : [];
  const ecrit = noms.length > 0, autres = texte ? uniques(texte.detail.filter((m) => m.fort && (m.rang === 1 || m.rang === 2)).map((m) => m.c)) : [];
  if (!c) manque.push('La ligne n’a pas de montant.');
  else if (noms.includes(c)) {
    points += 45; raisons.push(`même montant (${euros(c)}) dans le nom`);
    if (noms.length > 1) manque.push('Le nom du fichier contient plusieurs montants.');
    else if (texte && texte.montants.surs.length && !vus.length) manque.push(`Ce montant est dans le nom du fichier, mais pas dans le fichier${aPayer ? ` (${aPayer.quoi} : ${euros(aPayer.c)})` : ''}.`);
    else if (aPayer && aPayer.c !== c && !vus.some((m) => m.rang === 2)) manque.push(`Dans le fichier, le montant à payer est ${euros(aPayer.c)} (${aPayer.quoi}).`);
    else montant = true;
  } else if (aPayer && aPayer.c === c) {
    points += 45; raisons.push(`montant ${euros(c)} trouvé dans le document (${aPayer.quoi})`);
    if (ecrit) manque.push(`Le nom du fichier donne un autre montant (${euros(noms[0])}).`);
    else if (texte.douteux) manque.push('Ce document est un scan : vérifiez le montant, un chiffre peut être mal lu.');
    else montant = true;
  } else if (vus.length && !(aPayer && vus.every((m) => !m.fort || ACCESSOIRES.has(m.quoi)))) {
    const m = vus.slice().sort((a, b) => (b.fort - a.fort) || ((a.rang || 9) - (b.rang || 9)))[0], detaille = vus.every((x) => x.rang === 0);
    points += !m.fort ? 8 : detaille ? 12 : m.rang ? 35 : 25;
    raisons.push(`montant ${euros(c)} trouvé dans le document`);
    manque.push(!m.fort ? 'Ce montant peut se lire autrement dans le fichier.' : aPayer ? `Ce montant est dans le fichier${detaille ? ` comme « ${m.quoi} »` : ''}, mais le montant à payer est ${euros(aPayer.c)} (${aPayer.quoi}).`
      : detaille ? `Ce montant est dans le fichier comme « ${m.quoi} », pas comme montant à payer.` : autres.length > 1 ? `Le fichier donne plusieurs montants à payer (${autres.slice(0, 3).map(euros).join(', ')}).` : 'Rien dans le fichier ne dit que c’est le montant à payer.');
  } else if (nom.montants.faibles.includes(c)) {
    points += 20; raisons.push(`le nombre ${String(c / 100).replace('.', ',')} du nom est le montant de la ligne`);
    manque.push('Dans le nom, ce nombre n’est pas écrit comme un montant.');
  } else {
    autreMontant = ecrit || !!aPayer;
    if (autreMontant) points -= 20;
    manque.push(autreMontant ? `Le montant du fichier est ${euros(ecrit ? noms[0] : aPayer.c)}, pas ${euros(c)}.` : 'Le montant n’a pas été trouvé dans le fichier.');
  }

  // 2. La date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date || '')) manque.push('La ligne n’a pas de date.');
  else {
    const douteux = new Set(nom.dates.douteux), D = (L) => L.map((iso) => ({ iso, role: '', douteux: douteux.has(iso) }));
    const dn = comparerDates(D(nom.dates.jours), nom.dates.mois.map((m) => ({ mois: m, douteux: douteux.has(m) })), nom.dates.annees, l.date);
    let dt = { points: 0, texte: '', preuve: false, contre: false }, prelevee = false;
    const impot = ['taxe_fonciere', 'cfe'].includes(l.categorie);
    if (texte) {
      // Une quittance de loyer dit son mois ; sa date d'émission vient souvent après le paiement.
      const quittance = texte.genre === 'quittance', M = texte.dates.mois.map((m) => ({ mois: m, douteux: !quittance || texte.dates.mois.length > 1 }));
      const de = (...roles) => texte.datees.filter((x) => roles.includes(x.role)).map((x) => ({ ...x, douteux: texte.liste }));
      // La date de prélèvement dit tout. Sinon la date d'émission ; la date limite, un mois plus tard, tomberait sur la facture suivante.
      // Deux dates d'émission éloignées (un duplicata, une facture citée) : aucune n'est la bonne à coup sûr. Un paiement d'avant la facture est celui d'avant.
      const emise = de('emission', 'seule'), tot = emise.map((x) => x.iso).sort(), eloignees = tot.length > 1 && (Date.parse(tot.at(-1)) - Date.parse(tot[0])) / JOUR > 7;
      if (eloignees) for (const x of emise) x.douteux = true;
      const payee = de('prelevement', 'paiement').filter((x) => !tot.length || Date.parse(x.iso) >= Date.parse(tot[0]) - 3 * JOUR), autres = de('').map((x) => ({ ...x, douteux: true }));
      const limite = de('limite').map((x) => ({ ...x, douteux: x.douteux || (emise.length + autres.length > 0 && !impot) }));
      prelevee = payee.length > 0;
      dt = comparerDates(quittance && M.length ? [] : prelevee ? payee : [...emise, ...limite, ...autres], M, [], l.date);
    }
    // « facture 2026-09.pdf », et dans le fichier « le 26 septembre 2026 » : c'est cette date qui compte, pas le mois du nom.
    if (dt.jours && !dn.jours && texte.datees.some((x) => x.role === 'emission' || x.role === 'prelevement')) dn.points = Math.min(dn.points, 8);
    const d = dn.points >= dt.points ? dn : dt;
    points += d.points;
    if (d.points) raisons.push(d === dt ? `${d.texte} dans le document` : d.texte);
    if (dn.contre || dt.contre) points -= 15;
    autreAnnee = (dn.contre || dt.contre) && !lu.annees.includes(Number(l.date.slice(0, 4)));
    // « Taxe foncière 2026 » : pour un impôt annuel, l'année suffit.
    const annuel = dn.annee && impot && nom.dates.annees.length === 1;
    if (annuel) { points += 10; raisons.push(`même année (${l.date.slice(0, 4)})`); }
    // Un mois seul (« Box internet mars 2026 ») : la facture de mars peut être payée en avril, et la ligne de mars payer celle de février.
    const loyer = ['loyers', 'charges_refact'].includes(l.categorie), jourEcrit = dn.jours > 0 || dt.jours > 0;
    const moisSuffit = loyer || (!jourEcrit && !ABONNEMENTS.has(l.categorie) && (prep.pareils || 1) === 1);
    date = (dt.preuve || annuel || (dn.preuve && !prelevee && (dn.jours > 0 || moisSuffit))) && !dn.contre && !dt.contre;
    if (!date) {
      const ferme = texte && texte.datees.find((x) => ROLES_SURS.has(x.role));
      manque.push(dn.contre ? 'La date du nom du fichier n’est pas celle de la ligne.'
        : dt.contre ? `La date du fichier${ferme ? ` (${dateFr(ferme.iso)})` : ''} est loin de celle de la ligne (${dateFr(l.date)}).`
          : texte?.liste ? 'Ce document énumère plusieurs dates : la date ne prouve rien.'
            : nom.appareil && nom.dates.jours.length && d.points ? 'La date est celle de la photo ou de la capture, pas celle du document.'
              : d.points ? 'La date ne suffit pas à être sûr.' : 'Aucune date proche de celle de la ligne n’a été trouvée.');
    }
  }

  // 3. Les mots : ceux du nom comptent plus que ceux du texte (un PDF en contient beaucoup, dont certains sont partout).
  const rNom = racines(nom.mots), dansNom = (m) => rNom.has(prep.racines.get(m)) || nom.mots.some((w) => w.length >= 4 && m.startsWith(w));
  const vusNom = prep.lib.filter(dansNom);
  if (vusNom.length) { points += Math.min(30, 15 * vusNom.length); mot = vusNom.some((m) => !BANALS.has(m)) || vusNom.length > 1; raisons.push(`${vusNom.length > 1 ? 'mots' : 'mot'} du libellé : ${guillemets(vusNom)}`); }
  if (texte) {
    const rTexte = racines(texte.mots), vusTexte = prep.lib.filter((m) => !vusNom.includes(m) && rTexte.has(prep.racines.get(m))), parlants = vusTexte.filter((m) => !BANALS.has(m));
    const catTexte = prep.cat.filter((m) => rTexte.has(prep.racines.get(m)));
    if (parlants.length) { points += Math.min(16, 8 * parlants.length); mot = true; raisons.push(`${parlants.length > 1 ? 'mots' : 'mot'} du libellé dans le document : ${guillemets(parlants)}`); }
    else if (vusTexte.length) points += 4;
    if (catTexte.length > 1 || (catTexte.length && !BANALS.has(catTexte[0]))) { points += 6; mot = true; if (!parlants.length) raisons.push(`catégorie dans le document : ${guillemets(catTexte)}`); }
  }
  const vusCat = prep.cat.filter(dansNom);
  if (vusCat.length) { points += 8; if (vusCat.some((m) => !BANALS.has(m))) mot = true; raisons.push(`catégorie : « ${vusCat[0]} »`); }
  const marque = [...nom.mots, ...(texte ? [...texte.debut].filter((m) => !NOMS_COURANTS.has(m)) : [])].find((m) => CATEGORIES_DE.get(m)?.includes(l.categorie));
  if (marque && !vusNom.includes(marque)) { points += 8; mot = true; raisons.push(`fournisseur : « ${marque} »`); }
  // « EDF, votre facture d'électricité » n'est pas la facture de l'électricien.
  const energie = [...nom.mots, ...(texte?.debut || [])].find((m) => ENERGIE.has(m));
  if (energie && CAT[l.categorie] && l.categorie !== 'energie' && !prep.lib.includes(energie)) mot = false;
  const metiers = metiersDe(new Set(prep.lib.map(racine))), ceux = metiers.length ? metiersDe(new Set([...rNom, ...(texte ? racines(texte.mots) : [])])) : [];
  if (ceux.length && !metiers.some((m) => ceux.includes(m))) mot = false;
  if (!mot) manque.push('Rien dans le fichier ne rappelle le libellé de la ligne.');

  // 4. La nature du document.
  const negative = c > 0 && l.montant < 0, avoir = nom.genre === 'avoir' || texte?.genre === 'avoir' || !!aPayer?.credit;
  const loyer = texte?.genre === 'quittance' || nom.genre === 'quittance', produit = CAT[l.categorie]?.type === 'produit';
  const nature = texte?.etrangere ? 'Les montants de ce document ne sont pas en euros.'
    : nom.genre === 'devis' || texte?.genre === 'devis' ? 'Ce document est un devis, pas une facture.'
    : nom.genre === 'relance' || texte?.genre === 'relance' ? 'Ce document est une relance, pas la facture.'
    : avoir && !negative && !produit ? 'Ce document est un avoir ou un remboursement, pas une dépense.'
    : nom.rembourse || texte?.rembourse ? (negative || produit ? '' : 'Ce document parle d’une somme remboursée ou versée, pas d’une dépense.')
      : !avoir && negative ? 'La ligne est négative (un remboursement), pas le document.'
        : nom.genre === 'echeancier' || texte?.liste ? 'Ce document énumère plusieurs échéances ou opérations : il peut aller avec plusieurs lignes.'
          : loyer && !produit && CAT[l.categorie] ? 'Ce document est une quittance de loyer, la ligne n’est pas une recette.' : '';
  if (nature) { manque.unshift(nature); montant = false; }
  const ecarte = autreMontant ? 'montant' : autreAnnee ? 'annee' : avoir && !negative && !produit ? 'avoir' : '';
  return { points, raisons, montant, date, mot, cite: vus.length > 0, ecarte, manque };
}

// ---------------------------------------------------------------- doublons

/** Nom comparable : sans accents, sans « (2) », « - Copie », « copie de », sans extension ni espaces en trop. */
export function nomComparable(nom) {
  return normaliser(nom).replace(EXTENSION, '').replace(/^copie de /, '').replace(COPIE, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Pour chaque fichier, l'indice du premier fichier identique, ou -1. Identique = même taille, et même texte si les deux en ont un
 * (quel que soit le nom), sinon même nom comparable. Deux « facture.pdf » de sous-dossiers différents, au texte différent, ne sont pas des doublons.
 */
export function doublons(fichiers, textes = []) {
  const parTaille = new Map();
  return fichiers.map((f, i) => {
    const L = parTaille.get(f.size) || parTaille.set(f.size, []).get(f.size);
    const k = L.find((j) => (textes[i] && textes[j] ? textes[i] === textes[j] : nomComparable(fichiers[j].name) === nomComparable(f.name)));
    if (k !== undefined) return k;
    L.push(i);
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
 * Propose une ligne pour chaque fichier. Une ligne peut recevoir plusieurs fichiers et un fichier plusieurs lignes : chaque fichier est
 * jugé pour lui-même, rien n'est jamais remplacé.
 * fichiers : [{ name, size, type }] ; textes : tableau parallèle (texte du PDF, ou null).
 * Renvoie une liste, dans l'ordre des fichiers, de
 *   { i, nom, erreur, doublonDe, statut, candidats: [{ id, points, raisons, deja, pieces, … }] (8 au plus), choix, coche, note }
 * statut : 'sur' (montant à payer + date + mot, sans contradiction et nettement devant : proposé et coché), 'verifier' (proposé, PAS coché),
 * 'aucun' (à choisir à la main), 'ignore' (ni PDF ni image, vide, trop gros), 'doublon' (sans doute la copie d'un autre fichier lu).
 */
export function proposer(fichiers, dossier, textes = []) {
  const annee = Number(dossier.annee) || null;
  const lignes = lignesExercice(dossier);
  const parMontant = new Map();
  for (const l of lignes) parMontant.set(Math.abs(l.montant), (parMontant.get(Math.abs(l.montant)) || 0) + 1);
  const preps = new Map(lignes.map((l) => [l.id, { ...motsLigne(l), pareils: parMontant.get(Math.abs(l.montant)) }])), dates = new Map(lignes.map((l) => [l.id, String(l.date || '9999')])), pieces = new Map(lignes.map((l) => [l.id, fichiersDe(l).length]));
  const erreurs = fichiers.map(verifierFichier);
  const lisibles = fichiers.map((f, i) => i).filter((i) => !erreurs[i]), copies = doublons(lisibles.map((i) => fichiers[i]), lisibles.map((i) => textes[i]));
  const copieDe = new Map(lisibles.map((i, k) => [i, copies[k] < 0 ? -1 : lisibles[copies[k]]]));
  const res = fichiers.map((f, i) => {
    const r = { i, nom: String(f.name || ''), erreur: erreurs[i], doublonDe: copieDe.get(i) ?? -1, statut: 'aucun', candidats: [], choix: null, coche: false, note: '' };
    if (r.erreur) return { ...r, statut: 'ignore', note: r.erreur };
    const lu = lire(f.name, textes[i], annee);
    const tous = lignes.map((l) => ({ id: l.id, deja: pieces.get(l.id) > 0, pieces: pieces.get(l.id), ...noter(lu, l, preps.get(l.id)) }))
      .filter((c) => c.points >= SEUIL_PROPOSE)
      .sort((a, b) => b.points - a.points || a.deja - b.deja || dates.get(a.id).localeCompare(dates.get(b.id)));
    r.candidats = tous.slice(0, MAX_CANDIDATS);
    if (r.doublonDe >= 0) return { ...r, statut: 'doublon', note: `C’est sans doute une copie de « ${fichiers[r.doublonDe].name} » (${textes[i] && textes[r.doublonDe] ? 'même contenu' : 'même nom et même taille'}).` };
    return { ...r, ...choisir(tous, lu) };
  });
  // Deux fichiers sûrs pour la même ligne : une facture et sa preuve de paiement, ou deux factures du même montant ? À la personne de le dire.
  const surs = new Map();
  for (const r of res) if (r.statut === 'sur') (surs.get(r.choix) || surs.set(r.choix, []).get(r.choix)).push(r);
  for (const L of surs.values()) if (L.length > 1) for (const r of L) Object.assign(r, { statut: 'verifier', coche: false, note: `${r.note.replace(/^Correspond/, 'À vérifier')} « ${L.find((x) => x !== r).nom} » correspond à la même ligne.` });
  return res;
}

/** La ligne à proposer parmi les candidates (déjà triées), et pourquoi. */
function choisir(tous, lu) {
  const demande = lu.nom.montants.surs[0] || lu.texte?.aPayer?.c || 0;
  // Une ligne d'un autre montant ou d'une autre année que le document reste dans la liste, mais n'est jamais proposée d'office.
  const utiles = tous.filter((c) => !c.ecarte), libres = utiles.filter((c) => !c.deja), meilleur = utiles[0];
  const aucun = (note) => ({ statut: 'aucun', choix: null, coche: false, note });
  if (!meilleur) {
    const proche = tous.find((c) => c.ecarte !== 'montant');
    if (proche?.ecarte === 'annee') return aucun(`Ce fichier est daté de ${lu.annees.slice().sort().join(' et ')} : il ne concerne sans doute pas cette année.`);
    if (proche) return aucun('Ce document est un avoir ou un remboursement : aucune ligne négative de ce montant dans le journal.');
    if (!demande) return aucun('Aucune ligne ne ressemble à ce fichier (montant, date, mots du libellé).');
    return aucun(`Aucune ligne de ${euros(demande)} ne ressemble à ce fichier : elle n’est peut-être pas encore dans le journal.`);
  }
  // Une ligne sans justificatif d'abord, si elle convient presque aussi bien que la meilleure.
  const choisi = libres[0] && libres[0].points >= meilleur.points - 10 ? libres[0] : meilleur;
  const egales = (choisi.deja ? utiles : libres).filter((c) => c.points === choisi.points), pareilles = egales.length;
  // Plusieurs lignes ressemblent autant (12 loyers du même montant) : l'appli ne choisit pas au hasard.
  if (pareilles > 1 && egales.every((c) => c.cite) && new Set(egales.map((c) => c.raisons[0])).size > 1) return aucun(`${pareilles} lignes du journal figurent dans ce document, avec des montants différents : choisissez la bonne, ou les bonnes.`);
  if (pareilles > 1) return aucun(`${pareilles} lignes ressemblent autant à ce fichier (${choisi.raisons.join(', ')}) : choisissez la bonne.`);
  // Un relevé ou un échéancier peut aller avec plusieurs lignes : on ne choisit pas l'une d'elles.
  const citees = lu.texte?.liste ? utiles.filter((c) => c.cite).length : 0;
  if (citees > 1) return aucun(`Ce document énumère plusieurs échéances ou opérations : ${citees} lignes y figurent. Choisissez la bonne, ou les bonnes.`);
  const second = tous.find((c) => c !== choisi);
  const net = !second || second.points <= choisi.points - ECART_SUR;
  const sur = net && !choisi.deja && choisi.points >= SEUIL_SUR && choisi.montant && choisi.date && choisi.mot;
  const pourquoi = choisi.raisons.join(', ');
  if (sur) return { statut: 'sur', choix: choisi.id, coche: true, note: `Correspond : ${pourquoi}.` };
  const reserves = [choisi.deja ? `Cette ligne a déjà ${choisi.pieces} justificatif${choisi.pieces > 1 ? 's' : ''} : celui-ci s’ajouterait.` : '', ...choisi.manque.slice(0, 2), !net ? 'Une autre ligne lui ressemble presque autant.' : ''].filter(Boolean);
  return { statut: 'verifier', choix: choisi.id, coche: false, note: `À vérifier : ${pourquoi}. ${reserves.join(' ')}`.trim() };
}

// ---------------------------------------------------------------- indices pour une nouvelle ligne

/** Libellé lisible tiré du nom du fichier : sans date, montant, numéro ni extension ; '' si le nom ne dit rien. 60 caractères au plus. */
function libelleDuNom(nom, annee) {
  const brut = String(nom ?? '').normalize('NFC').slice(0, LONGUEUR_NOM).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\ufeff]/g, '');
  // Chaque caractère du nom ↔ sa place dans le nom normalisé : on lit dans l'un, on coupe dans l'autre.
  let t = '';
  const place = [];
  for (const x of brut) { const n = normaliser(x); for (let k = 0; k < n.length; k++) place.push(t.length + k); t += n; }
  const garde = new Array(t.length).fill(true);
  const oter = (a, b) => { for (let k = a; k < b; k++) garde[k] = false; };
  const fin = nomNormal(brut).length, appareil = APPAREIL.test(t);
  const ext = EXTENSION.exec(t); if (ext) oter(ext.index, t.length);
  const cop = COPIE.exec(t.slice(0, ext ? ext.index : undefined)); if (cop) oter(cop.index, t.length);
  const { trouvees, masque } = trouverDates(t, annee, true), montants = trouverMontants(masque, true);
  for (const x of [...trouvees, ...montants]) oter(x.debut, x.fin);
  const reste = [...t].map((x, k) => (garde[k] ? x : CACHE)).join('');
  // Téléphone, « n° 118 », « F-2026-118 », « F2026A0004587 », « € » resté seul.
  for (const re of [RE_TELEPHONE, /(?<![a-z\d])(?:n°|no|num|numero|ref|reference)[ _.:°-]{0,3}[a-z]{0,4}[-_]?\d[a-z\d/-]{0,30}/g, /(?<![a-z\d])[a-z]{0,4}[-_]?\d[a-z\d]{0,12}(?:[-_/][a-z]{0,4}\d{1,12}){1,4}(?![a-z\d])/g, /(?<![a-z\d])(?=[a-z]{0,20}\d{3})[a-z\d]{3,40}(?![a-z\d])/g, /(?<![a-z\d])(?:€|eur|euros?)(?![a-z\d])/g]) for (const m of reste.matchAll(re)) oter(m.index, m.index + m[0].length);
  if (appareil) for (const m of t.matchAll(/^[a-z]+(?: ?(?:image|d'ecran|d ecran|scan))?|(?<![a-z])(?:at|a)(?= ?\d)|\d{1,2}[.:h]\d{2}(?:[.:]\d{2})?|\d+/g)) oter(m.index, m.index + m[0].length);
  let out = '', k = 0;
  for (const x of brut) { const n = normaliser(x).length, oui = n === 0 || garde[k]; out += oui ? x : ' '; k += n; }
  out = out.replace(/_+/g, ' ').replace(/(?:^|\s)[-–—+.,;:°()[\]#&/]+(?=\s|$)/g, ' ').replace(/\(\s*\)|\[\s*\]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-–—.,;:+()]+|[\s\-–—.,;:+(]+$/g, '').replace(/(?: (?:du|le|de|des|d['’]|a|à|au|en|pour|n°|tel|tél))+$/i, '');
  if (!fin || !mots(out).length) return '';
  if (out.length > 60) out = out.slice(0, 61).replace(/\s+\S*$/, '').slice(0, 60).trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/**
 * De quoi préremplir une nouvelle ligne à partir d'un fichier :
 *   { montants: [{ valeur (euros), quoi, sur }], dates: [{ iso, quoi, sur }], libelle }.
 * Le plus probable d'abord, 6 au plus. sur = true pour un seul montant (ou une seule date) : celui que le document désigne sans ambiguïté.
 */
export function indices(nom, texte, annee = null) {
  const an = Number(annee) || null, n = lireNom(nom, an), t = texte ? lireTexte(texte, an) : null, aPayer = t?.aPayer || null;
  const nature = ['devis', 'avoir', 'relance', 'echeancier'].some((g) => n.genre === g || t?.genre === g) || !!t?.liste || !!t?.etrangere || !!aPayer?.credit;
  const M = new Map();
  const ajouter = (c, quoi, sur = false) => { if (!M.has(c)) M.set(c, { valeur: c / 100, quoi, sur }); };
  const nomSeul = n.montants.surs.length === 1 ? n.montants.surs[0] : 0;
  if (aPayer) ajouter(aPayer.c, aPayer.quoi, aPayer.net && !nature && n.montants.surs.every((c) => c === aPayer.c));
  for (const c of n.montants.surs) ajouter(c, 'dans le nom', c === nomSeul && !aPayer && !nature && (!t || !t.montants.surs.length || t.detail.some((m) => m.c === c && m.fort && m.rang !== 0)));
  const detail = (t?.detail || []).filter((m) => m.fort);
  for (const r of [1, 2, 3]) for (const m of detail.filter((x) => x.rang === r).sort((a, b) => b.c - a.c)) ajouter(m.c, m.quoi);
  for (const m of detail.filter((x) => x.rang === undefined).sort((a, b) => b.c - a.c).slice(0, 3)) ajouter(m.c, 'dans le fichier');
  for (const c of n.montants.faibles) ajouter(c, 'nombre dans le nom');
  for (const m of detail.filter((x) => x.rang === 0).sort((a, b) => b.c - a.c)) ajouter(m.c, m.quoi);

  const plausible = (iso) => { const a = Number(iso.slice(0, 4)); return an ? Math.abs(a - an) <= 1 : a >= 2010 && a <= 2100; };
  const D = new Map(), douteux = new Set(n.dates.douteux);
  const dater = (iso, quoi, ferme, payee = false) => { if (plausible(iso) && !D.has(iso)) D.set(iso, { iso, quoi, ferme, payee }); };
  const ferme = !t?.liste;
  for (const role of ['prelevement', 'paiement']) for (const d of t?.datees || []) if (d.role === role) dater(d.iso, d.quoi, ferme && !d.seule, true);
  for (const iso of n.dates.jours) if (!douteux.has(iso)) dater(iso, 'dans le nom', true);
  for (const role of ['emission', 'seule', 'limite']) for (const d of t?.datees || []) if (d.role === role) dater(d.iso, d.quoi, ferme && !d.seule && role !== 'limite');
  for (const iso of n.dates.jours) dater(iso, n.appareil ? 'date de la photo ou du scan' : 'dans le nom, à vérifier', false);
  for (const d of t?.datees || []) if (!d.role) dater(d.iso, 'dans le fichier', false);
  const dates = [...D.values()].slice(0, 6), fermes = [...D.values()].filter((d) => d.ferme);
  // Une seule date ferme ; ou une seule date de paiement, que le nom ne contredit pas : c'est elle que porte la ligne.
  const payees = fermes.filter((d) => d.payee), une = fermes.length === 1 ? fermes[0] : payees.length === 1 && !fermes.some((d) => d !== payees[0] && d.quoi === 'dans le nom') ? payees[0] : null;
  const seule = une && (!an || Number(une.iso.slice(0, 4)) === an) ? une.iso : null;
  return { montants: [...M.values()].slice(0, 6), dates: dates.map(({ iso, quoi }) => ({ iso, quoi, sur: iso === seule })), libelle: libelleDuNom(nom, an) };
}

// ---------------------------------------------------------------- dossier de travail

/** Fichier à laisser de côté dans le dossier des justificatifs sans rien dire : mode d'emploi, fichiers cachés ou du système. */
export const fichierSysteme = (nom) => nom === NOM_MODE_EMPLOI || /^(\.|~\$)|^(desktop\.ini|thumbs\.db|icon\r?)$/i.test(String(nom)) || /\.(crdownload|part|tmp)$/i.test(String(nom));

// ---------------------------------------------------------------- messages du navigateur

export const CONSIGNE_CHOIX = 'Dans la fenêtre qui s’ouvre : allez où vous voulez (par exemple dans Documents), cliquez sur « Nouveau dossier », donnez-lui le nom que vous voulez (par exemple « Justificatifs LMNP »), ouvrez-le, puis cliquez sur « Sélectionner un dossier » (sur Mac : « Sélectionner »). Vous avez déjà un dossier de factures ? Ouvrez-le et sélectionnez-le. Acceptez ensuite « Modifier les fichiers ».';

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
