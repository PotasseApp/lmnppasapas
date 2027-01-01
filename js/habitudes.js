// Libellés de banque : un nom lisible, et la mémoire des catégories déjà choisies.
// « PRLV SEPA FREE MOBILE ECH/211026 » → « FREE MOBILE ». Une fois classé, le même nom est reconnu dans les relevés suivants.
//
// Vie privée : le dossier peut être montré à un comptable, et un relevé personnel parle aussi de santé, de dons ou d'amis.
// On n'y écrit donc pas le nom retenu, seulement une empreinte courte (non lisible, suffisante pour le reconnaître).
// Module sans accès à l'écran : tests/habitudes.test.mjs.
import { CAT } from './categories.js';
import { baseDe } from './categories-perso.js';

export const HABITUDES_MAX = 500;
const PREFIXE = 'Importé du relevé bancaire';
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const mot = (s) => norm(s).replace(/[^A-Z0-9]/g, '');
// Mots de la banque, avant le nom : « VIR SEPA INSTANT RECU », « FACTURE(S) CARTE … DU … ».
const BANQUE = new Set('VIR VIREMENT VIREMENTS VIRT VRT PRLV PRELEVEMENT PRELEVT PREL SEPA INSTANT INST INSTANTANE RECU RECUE EMIS EMISE FAVEUR DE DU DES LE LA VERS POUR PAR CB CARTE PAIEMENT PAIEMT ACHAT ACHATS FACTURE FACTURES CPTE COMPTE A EN WEB'.split(' '));
const MOIS = new Set('JANVIER FEVRIER MARS AVRIL MAI JUIN JUILLET AOUT SEPTEMBRE OCTOBRE NOVEMBRE DECEMBRE JANV FEV FEVR AVR JUIL SEPT OCT NOV DEC'.split(' '));
const CIVILITES = new Set(['M', 'MR', 'MME', 'MLLE', 'MONSIEUR', 'MADAME', 'ET', 'OU']);
// Seuls, ces mots ne disent pas de quoi il s'agit : rien n'est retenu.
const VAGUES = new Set('CHEQUE CHQ REMISE RETRAIT DAB ESPECES PAYPAL PAIEMEN PAIEMENT REVOLUT LYDIA WERO SUMUP AMAZON MARKETPLACE VIREMENT PERMANENT INTERNE DIVERS FRA FR'.split(' '));

const partie = (s, balise) => { const x = new RegExp(`(?:^|\\s)/${balise}\\s+([^/]+)`, 'i').exec(s); return x ? x[1].trim() : ''; }; // balise : 'DE', 'BEN' ou 'MOTIF', écrites ici
/** Nom lisible d'une opération, 60 caractères au plus. Sans nom reconnaissable, le libellé de la banque reste. */
export function nomOperation(libelle) {
  const brut = String(libelle || '').slice(0, 300).replace(/\s+/g, ' ').trim();
  const tiers = partie(brut, /\bEMIS/i.test(brut) ? 'BEN' : 'DE') || partie(brut, 'DE') || partie(brut, 'BEN');
  let mots = (tiers || brut).replace(/\s[A-Z]{3}\s+\d[\d ]{0,12},\d{2}\s?EUR\b.*$/, '').replace(/(^|\s)\d{1,2}\/(\d{2}|\d{4})(?=\s|$)/g, ' ').trim().split(/\s+/);
  const fin = mots.findIndex((m, i) => i > 0 && (/^\//.test(m) || /^(ECH|ID|MDT|REF|LIB|EMETTEUR)\//i.test(m)));
  if (fin > 0) mots = mots.slice(0, fin);
  mots = mots.map((m) => m.replace(/[X*\d]{4,}\*?/g, '')).filter((m) => m && !/^\d{1,2}[/.]\d{1,2}([/.]\d{2,4})?$/.test(m) && mot(m));
  if (!tiers) while (mots.length > 1 && BANQUE.has(mot(mots[0]))) mots.shift();
  const nom = mots.join(' ').trim(), cheque = /^CH(E|È)QUE\D{0,6}(\d{4,9})\b/i.exec(brut);
  if (cheque) return `Chèque ${cheque[2]}`;
  return (/[A-Za-zÀ-ÿ]{2}/.test(nom) && !(mots.length === 1 && BANQUE.has(mot(nom))) ? nom : brut).slice(0, 60).trim();
}
/** Ce que dit le motif d'un virement (« LOYER JANVIER »), ou ''. */
export function motifOperation(libelle) {
  const t = partie(String(libelle || '').slice(0, 300).replace(/\s+/g, ' '), 'MOTIF').split(' ').filter((m) => !/\d.*\d.*\d/.test(m)).join(' ').slice(0, 60);
  return /[A-Za-zÀ-ÿ]{3}/.test(t) ? t : '';
}
/** Libellé écrit au journal : le nom, puis le motif. Le texte de la banque reste dans la remarque. */
export function libelleJournal(libelle) {
  const nom = nomOperation(libelle), motif = motifOperation(libelle);
  return motif && !norm(nom).includes(norm(motif)) ? `${nom} : ${motif}` : nom;
}
export const remarqueImport = (libelle) => `${PREFIXE} : ${String(libelle || '').slice(0, 300)}`;
/** Texte de la banque gardé par une ligne importée, ou '' pour une ligne saisie à la main. */
export const libelleBanque = (ligne) => (typeof ligne?.remarque === 'string' && ligne.remarque.startsWith(`${PREFIXE} : `) ? ligne.remarque.slice(PREFIXE.length + 3) : '');

/** Clé d'un nom : ses premiers mots, sans chiffres, mois ni civilité, avec le sens. '' si le nom est trop vague. */
export function cleOperation(libelle, montant) {
  const mots = norm(nomOperation(libelle)).split(/[^A-Z0-9]+/).filter((m) => m.length > 1 && !/\d/.test(m) && !MOIS.has(m) && !CIVILITES.has(m) && !BANQUE.has(m)).slice(0, 4);
  return !montant || !mots.length || mots.every((m) => VAGUES.has(m)) ? '' : `${montant > 0 ? '+' : '-'}${mots.join(' ')}`;
}
/** Empreinte courte (53 bits, cyrb53) : pour reconnaître, pas pour protéger un secret. */
export function empreinte(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const RE_EMPREINTE = /^[0-9a-z]{1,11}$/;

// Un gros achat ou un dépôt de garantie n'arrive qu'une fois : on ne le propose pas la fois d'après.
const NON_RETENUES = ['achat_amortissable', 'depot_garantie', 'alur_utilise'];
/** c : une catégorie, « ignorer », « loyers+charges », ou une catégorie ajoutée du dossier (« perso:P1 »). */
export const categorieHabitude = (c, dossier) => { const b = baseDe(dossier, c); return b === 'ignorer' || b === 'loyers+charges' || b === 'repartir' || (!!CAT[b] && !NON_RETENUES.includes(b)); };
// Au-delà de 500 €, un « petit équipement » ou une réparation d'hier peut être un bien à amortir aujourd'hui.
const tropGros = (categorie, montant) => ['petit_equipement', 'entretien'].includes(categorie) && Math.abs(montant) > 500;

/** Retient la catégorie choisie pour ce nom ; la dernière réponse remplace la précédente. */
export function apprendre(dossier, libelle, montant, categorie) {
  const cle = cleOperation(libelle, montant);
  if (!cle || !categorieHabitude(categorie, dossier)) return false;
  const h = empreinte(cle);
  dossier.habitudes = [...(dossier.habitudes || []).filter((x) => x.h !== h), { h, c: categorie }].slice(-HABITUDES_MAX);
  return true;
}
/** Retient une répartition entre plusieurs postes, en montants fixes : la fois suivante, l'appli la propose telle quelle. */
export function apprendreRepartition(dossier, libelle, montant, parts) {
  const cle = cleOperation(libelle, montant);
  if (!cle || !Array.isArray(parts) || parts.length < 2) return false;
  const h = empreinte(cle);
  dossier.habitudes = [...(dossier.habitudes || []).filter((x) => x.h !== h), { h, c: 'repartir', r: parts.map((p) => ({ c: p.c, m: p.m })) }].slice(-HABITUDES_MAX);
  return true;
}
/** Répartition retenue pour ce nom (liste { c, m }), ou null. */
export function repartitionRetenue(dossier, libelle, montant) {
  const cle = (dossier.habitudes || []).length ? cleOperation(libelle, montant) : '';
  if (!cle) return null;
  const x = dossier.habitudes.find((y) => y.h === empreinte(cle));
  return x && x.c === 'repartir' && Array.isArray(x.r) ? x.r.map((p) => ({ ...p })) : null;
}
/** Catégorie retenue pour ce nom ('ignorer' : pas pour le logement ; 'repartir' : voir repartitionRetenue), ou ''. */
export function habitude(dossier, libelle, montant) {
  const cle = (dossier.habitudes || []).length ? cleOperation(libelle, montant) : '';
  if (!cle) return '';
  const h = empreinte(cle), c = dossier.habitudes.find((x) => x.h === h)?.c || '';
  return c && categorieHabitude(c, dossier) && !tropGros(baseDe(dossier, c), montant) ? c : '';
}
/** Même nom, même sens : une catégorie choisie pour l'une vaut pour l'autre. */
export const memeOperation = (a, b, categorie, dossier) => { const k = cleOperation(a.libelle, a.montant); return !!k && categorie !== 'repartir' && categorieHabitude(categorie, dossier) && k === cleOperation(b.libelle, b.montant) && !tropGros(baseDe(dossier, categorie), b.montant); };
/** Montant vu de la banque (+ crédit, − débit) d'une ligne du journal. */
export const montantBanque = (l) => (['produit', 'hors_resultat'].includes(CAT[l.categorie]?.type) ? 1 : -1) * (Number(l.montant) || 0);
