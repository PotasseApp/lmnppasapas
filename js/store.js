// État du dossier, brouillon local et enregistrement dans un fichier sur l'ordinateur.
// Rien n'est envoyé sur Internet : le fichier .lmnp est un simple JSON que l'utilisateur garde où il veut,
// chiffré s'il a choisi un mot de passe (js/chiffre.js).

import { PERSO_MAX, normaliserPerso } from './categories-perso.js';
import { HABITUDES_MAX, RE_EMPREINTE, categorieHabitude } from './habitudes.js';
import { repartitionPropre } from './repartition.js';
import { normaliserPenseBete } from './pense-bete.js';
import { pl, nomLoueur, nomSeul } from './mots.js';
import { LONGUEUR_MAX_CODE, MAX_CODES } from './licence.js';
import { chiffrer, creerCoffre, dechiffrer, estProtegeFichier, MotDePasseRefuse } from './chiffre.js';
import { dossierVide, POSTES_BILAN, lireDate } from './engine.js';
import { regles } from './millesimes/index.js';
import { MAX_PIECES, SANS_JUSTIF } from './pieces.js';
import { nettoyerDeficits } from './deficits.js';
import { CATEGORIES } from './categories.js';
import { lireNombre } from './ui.js';
import { MAX_LOGEMENTS } from './logements.js';

// Tout ce que l'appli écrit dans le stockage du navigateur porte ce préfixe : l'effacement retire toutes ces clés,
// et elles seules (une autre page servie à la même adresse garde les siennes).
export const PREFIXE_STOCKAGE = 'lmnp-pas-a-pas:';
const CLE_BROUILLON = PREFIXE_STOCKAGE + 'brouillon';
const CLE_ETAT = PREFIXE_STOCKAGE + 'etat'; // « modifié ? » et nom du fichier, pour les retrouver au rechargement
const CLE_COPIE = PREFIXE_STOCKAGE + 'copie-navigateur'; // « oui » si la personne a choisi de garder une copie dans le navigateur ; sinon, rien n'y est gardé
const CLE_ONGLET = PREFIXE_STOCKAGE + 'onglet';          // signal de présence entre onglets : valeur éphémère, sans donnée du dossier
const CLE_EFFACE = PREFIXE_STOCKAGE + 'efface';          // sessionStorage : « l'effacement vient d'avoir lieu » (message après rechargement)

// Clé du dossier ouvert quand son fichier a un mot de passe ; jamais le mot de passe, et rien dans le stockage.
let coffre = null;
export const estProtege = () => coffre !== null;
export const coffreActuel = () => coffre;
/** Met un mot de passe sur le dossier ouvert, ou le retire (null). Vaut à partir du prochain enregistrement. */
export async function proteger(motDePasse) {
  coffre = motDePasse === null ? null : await creerCoffre(motDePasse);
  if (coffre) effacerBrouillon();
  store.modifie = true;
}
class DossierTropGros extends Error {}
/** Le contenu du fichier .lmnp : lisible, ou chiffré si le dossier a un mot de passe. */
export async function texteFichier(dossier = store.dossier) {
  const texte = JSON.stringify(dossier, null, 2);
  if (!coffre) return texte;
  const protege = await chiffrer(texte, coffre);
  // Un fichier chiffré pèse un tiers de plus : ne jamais écrire un fichier que l'appli refuserait de rouvrir.
  if (protege.length > TAILLE_MAX_DOSSIER) throw new DossierTropGros();
  return protege;
}

/**
 * Le bailleur garde-t-il une copie de travail dans ce navigateur ? Non, sauf s'il l'a choisi ; jamais pour un dossier protégé.
 * Avant la v0.40.1, la copie était gardée d'office : si elle existe déjà et que rien n'a été choisi, on la garde (sinon, travail perdu).
 */
export function copieNavigateur() {
  if (coffre) return false;   // une copie en clair à côté d'un fichier protégé ruinerait le mot de passe
  try { const c = localStorage.getItem(CLE_COPIE); return c === 'oui' || (c !== 'non' && localStorage.getItem(CLE_BROUILLON) !== null); } catch { return false; }
}
export function choisirCopieNavigateur(oui) {
  try { if (oui) localStorage.setItem(CLE_COPIE, 'oui'); else { localStorage.setItem(CLE_COPIE, 'non'); localStorage.removeItem(CLE_BROUILLON); localStorage.removeItem(CLE_ETAT); } } catch { /* stockage indisponible */ }
}
const ecouteurs = new Set();

export const store = {
  dossier: null,          // chargé en fin de module, une fois toutes les règles de lecture définies
  fichier: null,          // FileSystemFileHandle quand le navigateur le permet
  nomFichier: null,
  modifie: false,
  derniereSauvegarde: null,
  // Le dernier enregistrement a téléchargé une copie : le fichier d'avant n'a pas bougé (à dire, sinon on rouvre le mauvais).
  telecharge: false,
  // Nom du fichier où l'écriture vient d'échouer (déplacé, autorisation refusée), ou null.
  nonEcrit: null,
  // Compte les modifications : une écriture qui finit ne marque « enregistré » que ce qu'elle a vraiment écrit.
  revision: 0,
  // Enregistrement automatique : actif quand le navigateur a une poignée d'écriture sur le fichier (Chrome, Edge)
  auto: false,
  erreurAuto: '',
  // Ce que la dernière lecture (fichier ou copie de travail) a écarté ou corrigé : affiché en bandeau jusqu'à lecture.
  avis: [],
  // Augmente à chaque changement de dossier (remplacer) : les écrans remettent alors leur état à zéro.
  generation: 0,
  // Autre onglet de l'appli dans ce navigateur : null, 'ouvert', 'modifie' (il a écrit la copie de travail)
  // ou 'efface' (il a effacé ce que le navigateur gardait).
  autreOnglet: null,
  // Adresse du locataire : saisi = tapée dans les Réglages pendant cette visite ; confirme = déjà validée
  // par le bailleur au moment d'un envoi. Toute autre adresse vient d'un fichier ou de la copie de travail.
  destinataire: { saisi: null, confirme: null },
};

export function abonner(fn) { ecouteurs.add(fn); }
function notifier() { ecouteurs.forEach((fn) => fn(store)); }

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

// ------------------------------------------------------------ lecture stricte d'un dossier
// Un fichier .lmnp vient de l'extérieur : il peut être abîmé ou piégé. Chaque champ est donc
// reconstruit selon le schéma attendu (type, longueur, format) ; tout le reste est ignoré.
export const TAILLE_MAX_DOSSIER = 5 * 1024 * 1024;   // 5 Mo : un vrai dossier pèse quelques dizaines de Ko
const MAX = { journal: 5000, immos: 500, recurrences: 200, liasse: 2000, quittances: 600 };
const CLES_INTERDITES = new Set(['__proto__', 'constructor', 'prototype']);
/** Version du format de fichier que cette appli sait lire et écrit : celle de dossierVide() (js/engine.js). */
export const VERSION_FORMAT = dossierVide().version;
// Caractères retirés de tout texte lu : contrôles C0 et C1, césure invisible, marques de direction
// (qui peuvent maquiller un texte), séparateurs de ligne Unicode, caractères de largeur nulle, marque d'ordre des
// octets, ancres d'annotation, et caractères « étiquette » (U+E0000 à U+E007F, écrits ici en paires de substitution).
// Tous sont écrits en échappements \uXXXX : aucun caractère invisible brut dans ce fichier (un éditeur pourrait le retirer).
const INVISIBLES = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff\ufff9-\ufffb]|\udb40[\udc00-\udc7f]/g;
// Tabulations et retours à la ligne : remplacés par une espace. Tous les champs du dossier tiennent sur une ligne ;
// un retour à la ligne venu d'un fichier servait à ajouter un paragraphe au courriel ou à la quittance.
const BLANCS_DE_LIGNE = /[\t\n\r]+/g;

const txt = (x, max = 300) => (typeof x === 'string' || typeof x === 'number' ? String(x).replace(INVISIBLES, '').replace(BLANCS_DE_LIGNE, ' ').slice(0, max) : '');
/** Fichiers suivants d'une ligne (js/pieces.js) : du texte, sans doublon, seulement si la ligne a déjà un premier fichier. */
function autresPieces(l) {
  const premier = txt(l.justificatif, 500);
  if (!premier || premier === SANS_JUSTIF || !Array.isArray(l.autresPieces)) return {};
  const L = [...new Set(l.autresPieces.slice(0, 200).map((x) => (typeof x === 'string' ? txt(x, 500) : '')).filter((x) => x && x !== premier && x !== SANS_JUSTIF))].slice(0, MAX_PIECES - 1);
  return L.length ? { autresPieces: L } : {};
}
// Montant lu dans un fichier : même lecture que la saisie (« 1.550 » = 1 550, « 4.298,10 » = 4 298,10) ; illisible = null.
const nb = (x) => {
  if (x === null || x === undefined || x === '') return null;
  const n = typeof x === 'number' ? x : lireNombre(x);
  return typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1e12 ? n : null;
};
// Date réelle seulement : « 2026-02-30 » ou « 2026-13-45 » sont écartées.
const date = (x) => (typeof x === 'string' && lireDate(x) ? x : '');
const choixDe = (x, liste, defaut = '') => (liste.includes(x) ? x : defaut);
const bool = (x) => x === true || x === 'true';
function idSur(x, vus) {
  let id = typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x) && !CLES_INTERDITES.has(x) ? x : uid();
  while (vus.has(id)) id = uid();
  vus.add(id);
  return id;
}
const liste = (x, max) => (Array.isArray(x) ? x.slice(0, max).filter((e) => e && typeof e === 'object' && !Array.isArray(e)) : []);
const nombreFr = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n);
/**
 * Seuils que d'anciens fichiers portaient (foyer) mais que l'appli fixe : la valeur légale vient du millésime de l'année
 * du dossier (js/millesimes, constantes gelées du code), jamais du fichier.
 */
const SEUILS_LEGAUX = [
  ['seuilLMP', 'un seuil de recettes de loueur professionnel', 'lmp'],
  ['seuilAlerte', "un seuil d'alerte de recettes", 'alerte'],
  ['seuilImmo', 'un seuil de petit équipement', 'immo'],
];

/**
 * Reconstruit un dossier sûr à partir d'un objet lu (fichier, brouillon). Lève une erreur si ce n'est pas un dossier.
 * avis (facultatif) : tableau où la lecture ajoute, en clair, ce qu'elle a écarté ou corrigé.
 */
export function normaliser(brut, avis = []) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut) || brut.format !== 'lmnp-pas-a-pas') throw new Error("Ce fichier n'est pas un dossier LMNP pas à pas.");
  if (brut.annee !== undefined && !(Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2000 && Number(brut.annee) <= 2100)) throw new Error("L'année de ce dossier est illisible : le fichier n'a pas été ouvert.");
  // Version du format : un fichier d'une version plus récente n'est pas relu à moitié puis réécrit en version 1.
  if (typeof brut.version === 'number' && brut.version > VERSION_FORMAT) throw new Error(`Ce fichier a été créé par une version plus récente de LMNP pas à pas (format ${nombreFr(brut.version)}) : mettez l'appli à jour pour l'ouvrir. Il n'a pas été modifié.`);
  if (brut.version !== VERSION_FORMAT) avis.push(`Ce fichier n'indique pas la version attendue du format (${VERSION_FORMAT}) : il a été relu comme un dossier de cette version. Vérifiez vos chiffres avant de l'enregistrer.`);
  const annee = Number.isInteger(Number(brut.annee)) && Number(brut.annee) >= 2000 && Number(brut.annee) <= 2100 ? Number(brut.annee) : undefined;
  const d = dossierVide(annee);
  const o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const B = o(brut.bien), R = o(brut.reprise), F = o(brut.foyer), E = o(brut.emprunt), G = o(brut.gestion), S = o(brut.source);

  for (const k of Object.keys(d.bien)) d.bien[k] = txt(B[k], 200) || d.bien[k];
  d.bien.nom = nomSeul(d.bien.nom, d.bien.prenom);   // avant la v0.32, « NOM Prénom » tenait dans une seule case
  d.bien.debutActivite = date(B.debutActivite) || '';
  d.bien.courteDuree = choixDe(B.courteDuree, ['oui', 'non'], '');
  for (const k of ['brut', 'amort', 'capitaux', 'emprunt', 'ard', 'deficit', 'alur', 'pv']) d.reprise[k] = nb(R[k]) ?? 0;
  // Avant la v0.20, « faux » voulait aussi dire « pas encore répondu » : sans aucun chiffre repris, on repose la question.
  d.reprise.premierReel = R.premierReel === true ? true : (R.premierReel === false && (d.reprise.brut > 0 || S.annee) ? false : null);
  d.saisieFinie = brut.saisieFinie === true;
  d.validees = Array.isArray(brut.validees) ? [1, 2, 3, 4, 6].filter((n) => brut.validees.includes(n)) : [];
  d.relus = Array.isArray(brut.relus) ? [...new Set(brut.relus.slice(0, 100).map((x) => txt(x, 100)).filter(Boolean))] : [];
  d.reprise.ardImm = nb(R.ardImm) >= 0 && nb(R.ardImm) !== null ? nb(R.ardImm) : null;
  // Stocks qui ne peuvent pas être négatifs
  for (const k of ['ard', 'alur', 'pv', 'deficit']) d.reprise[k] = Math.max(0, d.reprise[k]);
  // Déficits par année d'origine : années entières, montants positifs, une ligne par année (au plus 30)
  d.reprise.deficits = nettoyerDeficits(Array.isArray(R.deficits) ? R.deficits.slice(0, 30) : [], d.annee);
  const RB = o(R.bilan), C = o(brut.cloture);
  for (const p of POSTES_BILAN) {
    d.reprise.bilan[p.cle] = nb(RB[p.cle]) ?? 0;
    d.cloture[p.cle] = nb(C[p.cle]);
  }
  for (const k of ['autresRevenus', 'rembN1']) d.foyer[k] = nb(F[k]);
  // Les seuils réglementaires ne se lisent jamais dans le fichier (millésime du code, js/millesimes). Un fichier qui en porte
  // d'autres ne peut ni masquer ni déclencher une alerte : la différence est signalée en clair à l'ouverture.
  const seuilsLegaux = regles(d.annee).seuils;
  for (const [k, nom, cle] of SEUILS_LEGAUX) {
    const legal = seuilsLegaux[cle];
    const lu = nb(F[k]);
    if (lu !== null && lu !== legal) avis.push(`Le fichier indiquait ${nom} de ${nombreFr(lu)} € : l'appli applique la valeur légale, ${nombreFr(legal)} €. Si vous n'avez pas modifié ce fichier vous-même, vérifiez d'où il vient.`);
  }
  d.optionSuperSimplifiee = brut.optionSuperSimplifiee === true ? true : (brut.optionSuperSimplifiee === false ? false : null);

  const mois = Array.isArray(E.mois) ? E.mois : [];
  d.emprunt.mois = Array.from({ length: 12 }, (_, i) => { const m = o(mois[i]); return { capital: nb(m.capital), interets: nb(m.interets), assurance: nb(m.assurance) }; });
  d.emprunt.crdBanque = nb(E.crdBanque);
  d.emprunt.nouveau = nb(E.nouveau);
  d.emprunt.ouAssurance = choixDe(E.ouAssurance, ['banque', 'part', 'deux', 'non']);
  d.emprunt.aucun = typeof E.aucun === 'boolean' ? E.aucun : null;

  for (const k of Object.keys(d.gestion)) {
    d.gestion[k] = ['loyerHC', 'charges', 'depot', 'jourPaiement'].includes(k) ? nb(G[k]) : (k === 'bailDebut' ? date(G[k]) : txt(G[k], 200));
  }
  // Jour de paiement : un entier de 1 à 31, comme à la saisie dans les Réglages.
  if (!(Number.isInteger(d.gestion.jourPaiement) && d.gestion.jourPaiement >= 1 && d.gestion.jourPaiement <= 31)) d.gestion.jourPaiement = null;
  d.source = { annee: Number.isInteger(S.annee) ? S.annee : null, date: date(S.date) || null };

  // Logements (une seule activité, une seule liasse). Ancien dossier : un logement, à l'adresse du bien.
  const vusL = new Set();
  d.logements = liste(brut.logements, MAX_LOGEMENTS).map((l) => ({ id: idSur(l.id, vusL), adresse: txt(l.adresse, 200) }));
  if (!d.logements.length) d.logements = [{ id: idSur('L1', vusL), adresse: d.bien.adresse }];
  d.bien.adresse = d.logements[0].adresse;
  const idsL = new Set(d.logements.map((l) => l.id));
  const logement = (x) => (typeof x === 'string' && idsL.has(x) ? x : '');
  d.categoriesPerso = normaliserPerso(liste(brut.categoriesPerso, PERSO_MAX), txt);
  d.penseBete = normaliserPenseBete(brut.penseBete, d);
  const perso = (x, categorie) => (d.categoriesPerso.some((p) => p.id === x && p.base === categorie) ? { perso: x } : {});
  const vusJ = new Set();
  d.journal = liste(brut.journal, MAX.journal).map((l) => ({
    id: idSur(l.id, vusJ), date: date(l.date), libelle: txt(l.libelle, 200), categorie: choixDe(l.categorie, CATEGORIES.map((c) => c.id)),
    montant: nb(l.montant), justificatif: txt(l.justificatif, 500), remarque: txt(l.remarque, 500), logement: logement(l.logement),
    ...autresPieces(l),
    ...(l.enMain === true ? { enMain: true } : {}), ...(l.aRevoir === true ? { aRevoir: true } : {}), ...perso(l.perso, l.categorie),
    // Mois concerné d'un loyer : celui de l'année du dossier ou de la précédente (décembre payé en janvier).
    ...(typeof l.mois === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(l.mois) && [annee, annee - 1].includes(Number(l.mois.slice(0, 4))) ? { mois: l.mois } : {}),
    ...(typeof l.ref === 'string' && /^R\d{1,5}\|\d{4}-\d{2}-\d{2}$/.test(l.ref) ? { ref: l.ref } : {}),
  }));
  const vusI = new Set();
  d.immos = liste(brut.immos, MAX.immos).map((i) => ({
    id: idSur(i.id, vusI), designation: txt(i.designation, 200), poste: choixDe(i.poste, ['terrains', 'constructions', 'autres'], 'autres'),
    miseEnService: date(i.miseEnService), valeur: nb(i.valeur), duree: nb(i.duree), cumulDebut: nb(i.cumulDebut) ?? 0, sortie: date(i.sortie), prixSortie: nb(i.prixSortie), logement: logement(i.logement), ...(i.dejaPossede === true ? { dejaPossede: true } : {}),
  }));
  const vusR = new Set();
  d.recurrences = liste(brut.recurrences, MAX.recurrences).map((r) => ({
    id: typeof r.id === 'string' && /^R\d{1,5}$/.test(r.id) && !vusR.has(r.id) ? (vusR.add(r.id), r.id) : '',
    active: r.active === undefined ? true : (typeof r.active === 'string' ? r.active.trim().toLowerCase() !== 'non' : r.active !== false),
    libelle: txt(r.libelle, 200), categorie: choixDe(r.categorie, CATEGORIES.map((c) => c.id)),
    frequence: choixDe(r.frequence, ['mensuelle', 'trimestrielle', 'semestrielle', 'annuelle', 'dates']),
    debut: date(r.debut), fin: date(r.fin), variable: bool(r.variable), montant: nb(r.montant),
    justif: choixDe(r.justif, ['echeance', 'periode', 'aucun'], 'echeance'), dates: txt(r.dates, 300),
    lien: txt(r.lien, 500), remarque: txt(r.remarque, 500), jusqua: date(r.jusqua), ...(logement(r.logement) ? { logement: r.logement } : {}),
  }));
  const vusH = new Set();
  d.habitudes = liste(brut.habitudes, HABITUDES_MAX).filter((x) => typeof x.h === 'string' && RE_EMPREINTE.test(x.h) && categorieHabitude(x.c, d) && (x.c !== 'repartir' || repartitionPropre(x.r, d)) && !vusH.has(x.h) && vusH.add(x.h)).map((x) => (x.c === 'repartir' ? { h: x.h, c: x.c, r: repartitionPropre(x.r, d) } : { h: x.h, c: x.c }));
  const vusQ = new Set(), moisVus = new Set(), idsJournal = new Set(d.journal.map((l) => l.id));
  d.quittances = liste(brut.quittances, MAX.quittances).map((q) => ({
    id: idSur(q.id, vusQ), mois: typeof q.mois === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(q.mois) ? q.mois : '',
    loyer: nb(q.loyer) ?? 0, charges: nb(q.charges) ?? 0, paiement: date(q.paiement), emise: date(q.emise),
    lignes: Array.isArray(q.lignes) ? q.lignes.filter((x) => typeof x === 'string' && idsJournal.has(x)).slice(0, 12) : [],
    fichier: txt(q.fichier, 500),
    ...(date(q.envoyee) ? { envoyee: date(q.envoyee) } : {}),
    ...(q.pour && typeof q.pour === 'object' && !Array.isArray(q.pour) ? { pour: { nom: txt(q.pour.nom, 200), mail: txt(q.pour.mail, 254), adresse: txt(q.pour.adresse, 200) } } : {}),
    // « À recevoir » : seulement pour un paiement daté d'une année postérieure au mois, au plus loyer + charges.
    ...(nb(q.aRecevoir) > 0 && date(q.paiement) && typeof q.mois === 'string' && date(q.paiement).slice(0, 4) > q.mois.slice(0, 4)
      ? { aRecevoir: Math.min(nb(q.aRecevoir), (nb(q.loyer) ?? 0) + (nb(q.charges) ?? 0)) } : {}),
  })).filter((q) => q.mois && !moisVus.has(q.mois) && moisVus.add(q.mois));
  // Montants d'une quittance : mêmes bornes qu'à la saisie (loyer de 0 à 1 000 000 € exclus/inclus, charges de 0 à 1 000 000 €).
  // Une quittance « déjà émise » venue d'un fichier ne peut pas porter un montant que l'appli aurait refusé.
  const nbQuittances = d.quittances.length;
  d.quittances = d.quittances.filter((q) => q.loyer > 0 && q.loyer <= 1e6 && q.charges >= 0 && q.charges <= 1e6);
  if (d.quittances.length < nbQuittances) avis.push(`${pl(nbQuittances - d.quittances.length, 'quittance écartée', 'quittances écartées')} à la lecture : montant impossible (négatif, nul ou démesuré).`);
  // Listes trop longues : le surplus est écarté, et c'est dit.
  for (const [cle, nom] of [['journal', 'lignes du journal'], ['immos', 'biens amortis'], ['recurrences', 'récurrences'], ['quittances', 'quittances']]) {
    if (Array.isArray(brut[cle]) && brut[cle].length > MAX[cle]) avis.push(`Ce fichier contenait ${nombreFr(brut[cle].length)} ${nom} : seules les ${nombreFr(MAX[cle])} premières ont été lues.`);
  }
  d.liasseFaites = {};
  const LF = o(brut.liasseFaites);
  // Étapes du dépôt (« depot:… ») : vrai. Cases de la liasse : le montant recopié, pour voir s'il a changé depuis.
  let sansMontant = 0;
  for (const k of Object.keys(LF).slice(0, MAX.liasse)) {
    if (CLES_INTERDITES.has(k) || k.length > 300) continue;
    if (k.startsWith('depot:')) { if (LF[k] === true) d.liasseFaites[k] = true; }
    else if (k.split('|').length === 3) { if (typeof LF[k] === 'string') d.liasseFaites[k] = txt(LF[k], 200); else if (LF[k] === true) sansMontant++; }
  }
  if (sansMontant) avis.push(`${pl(sansMontant, 'case de la liasse était cochée', 'cases de la liasse étaient cochées')} « recopiée » sans son montant (ancienne version) : vérifiez-${sansMontant > 1 ? 'les' : 'la'} et recochez-${sansMontant > 1 ? 'les' : 'la'} à l'étape 7.`);
  d.licences = Array.isArray(brut.licences) ? [...new Set(brut.licences.slice(0, MAX_CODES).filter((c) => typeof c === 'string' && c.length <= LONGUEUR_MAX_CODE && /^LMNP1\.[A-Za-z0-9._-]+$/.test(c)))] : [];
  return d;
}

function chargerBrouillon() {
  let s = null;
  try { s = localStorage.getItem(CLE_BROUILLON); } catch { return null; } // stockage indisponible
  if (!s) return null;
  try { const avis = []; const d = normaliser(JSON.parse(s), avis); store.avis = avis.slice(0, 20); return d; } catch (e) {
    console.warn('Copie de travail illisible, ignorée :', e && e.message);
    return null;
  }
}

/** Efface la copie de travail gardée par le navigateur (ordinateur partagé). Le fichier .lmnp n'est pas touché. */
export function effacerBrouillon() {
  try { localStorage.removeItem(CLE_BROUILLON); localStorage.removeItem(CLE_ETAT); } catch { /* rien à effacer */ }
}

function magasin(nom) { try { return globalThis[nom] || null; } catch { return null; } }

/** Prénom et mail confiés à la page « Nous écrire » pour la préremplir : js/contact.js les efface aussitôt lus. Rien en mode « ne rien garder ». */
export function confierContact() {
  if (!copieNavigateur()) return;
  const d = store.dossier;
  try { localStorage.setItem(PREFIXE_STOCKAGE + 'contact', JSON.stringify({ prenom: d.bien.prenom || '', mail: d.gestion.mailGestion || '' })); } catch { /* stockage refusé : la page s'ouvre sans prénom */ }
}

/**
 * Efface TOUT ce que l'appli a écrit dans le stockage de ce navigateur : copie de travail, préférence
 * « ne rien garder », signaux entre onglets — toutes les clés à son préfixe, dans localStorage et sessionStorage.
 * La poignée du dossier des justificatifs (IndexedDB) est effacée par oublierTout() de js/justificatifs.js,
 * et l'état en mémoire des écrans par le rechargement de la page (voir js/app.js).
 * Renvoie le nombre de clés retirées.
 */
export function effacerStockage() {
  let n = 0;
  for (const nom of ['localStorage', 'sessionStorage']) {
    const m = magasin(nom);
    if (!m) continue;
    try {
      const cles = [];
      for (let i = 0; i < m.length; i++) { const k = m.key(i); if (typeof k === 'string' && k.startsWith(PREFIXE_STOCKAGE)) cles.push(k); }
      for (const k of cles) { m.removeItem(k); n++; }
    } catch { /* stockage indisponible */ }
  }
  return n;
}

/** Après « Effacer de ce navigateur » : note, pour le seul rechargement qui suit, qu'un message est à afficher. */
export function noterEffacement() { try { magasin('sessionStorage')?.setItem(CLE_EFFACE, '1'); } catch { /* pas de message, sans gravité */ } }
/** Vrai une seule fois, juste après un effacement suivi d'un rechargement. */
export function effacementRecent() {
  try { const m = magasin('sessionStorage'); if (m && m.getItem(CLE_EFFACE)) { m.removeItem(CLE_EFFACE); return true; } } catch { /* rien */ }
  return false;
}

// ------------------------------------------------------------ autres onglets
// Deux onglets de l'appli partagent une seule copie de travail : le dernier qui écrit l'emporte. On ne peut pas
// l'empêcher sans changer le format du stockage ; on le DIT, dès qu'un second onglet s'ouvre et dès qu'il écrit.
const idOnglet = Math.random().toString(36).slice(2, 10);

function signaler(mot) {
  // La clé est écrite puis retirée aussitôt : les autres onglets reçoivent l'événement, rien ne reste dans le stockage.
  try { localStorage.setItem(CLE_ONGLET, `${mot}:${idOnglet}:${Date.now()}`); localStorage.removeItem(CLE_ONGLET); } catch { /* stockage indisponible */ }
}

/** Traite un événement « storage » (écrit par un AUTRE onglet). Exportée pour les tests. */
export function surStockage(e) {
  if (!e) return;
  if (e.key === CLE_BROUILLON) {
    store.autreOnglet = e.newValue === null ? 'efface' : 'modifie';
    notifier();
  } else if (e.key === CLE_ONGLET && typeof e.newValue === 'string') {
    if (e.newValue.startsWith('bonjour:')) signaler('present');   // un onglet vient de s'ouvrir : lui répondre
    if (!store.autreOnglet) { store.autreOnglet = 'ouvert'; notifier(); }
  } else if (e.key === null) {
    // localStorage.clear() dans un autre onglet (ou « Effacer les données du site »)
    store.autreOnglet = 'efface';
    notifier();
  }
}

/** L'utilisateur a lu le bandeau « autre onglet ». */
export function oublierAutreOnglet() { store.autreOnglet = null; notifier(); }

/** À appeler une fois au démarrage (js/app.js) : écoute les autres onglets et leur signale celui-ci. */
export function surveillerOnglets() {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  window.addEventListener('storage', (e) => { try { if (e.storageArea === localStorage) surStockage(e); } catch { /* stockage indisponible */ } });
  signaler('bonjour');
}

/** Écrit la copie de travail dans ce navigateur (si le bailleur la garde). */
export function ecrireCopie() { enregistrerBrouillon(); }

function enregistrerBrouillon() {
  if (!copieNavigateur()) return;
  try { localStorage.setItem(CLE_BROUILLON, JSON.stringify(store.dossier)); } catch { /* stockage indisponible : le fichier reste la référence */ }
  noterEtat();
}
/** Garde, à côté de la copie de travail, si elle a des modifications non enregistrées et le nom du fichier. */
function noterEtat() {
  if (!copieNavigateur()) return;
  try { localStorage.setItem(CLE_ETAT, JSON.stringify({ modifie: store.modifie === true, nomFichier: store.nomFichier || null })); } catch { /* sans gravité */ }
}
function lireEtat() {
  try {
    const o = JSON.parse(localStorage.getItem(CLE_ETAT) || 'null');
    if (!o || typeof o !== 'object') return null;
    const nom = typeof o.nomFichier === 'string' ? o.nomFichier.replace(INVISIBLES, '').replace(/[\\/:*?"<>|]/g, '').slice(0, 120) : '';
    return { modifie: o.modifie === true, nomFichier: /\.lmnp$/i.test(nom) ? nom : null };
  } catch { return null; }
}

// Chemins que l'interface a le droit de modifier. Tout le reste est refusé : « journal.length », « format »,
// « version », une liste entière, ou les seuils légaux du foyer. Un nouveau champ lié par data-bind dans un
// groupe existant (bien, reprise, gestion) passe sans rien changer ici ; un nouveau groupe s'ajoute à cette liste.
const ID = '[A-Za-z0-9_-]{1,40}';
/** Champs v0.11 qu'un dossier construit en mémoire peut ne pas encore avoir (voir modifier()). */
const CHAMPS_OPTIONNELS = new Set(['premierReel', 'sortie', 'prixSortie', 'dejaPossede', 'nouveau', 'aucun', 'saisieFinie', 'enMain', 'aRevoir']);
const CHEMINS_MODIFIABLES = [
  /^annee$/, /^optionSuperSimplifiee$/, /^saisieFinie$/,
  /^bien\.[A-Za-z]+$/, /^reprise\.[A-Za-z]+$/, /^gestion\.[A-Za-z]+$/,
  /^foyer\.(autresRevenus|rembN1)$/,
  /^emprunt\.(crdBanque|nouveau|aucun|ouAssurance)$/, /^emprunt\.mois\.([0-9]|1[01])\.(capital|interets|assurance)$/,
  // v0.11 : autres postes du bilan d'ouverture et de clôture (clés de POSTES_BILAN), logements, sorties de biens.
  /^reprise\.bilan\.[A-Za-z0-9]+$/, /^cloture\.[A-Za-z0-9]+$/,
  new RegExp(`^logements#${ID}\\.adresse$`),
  new RegExp(`^journal#${ID}\\.(date|libelle|categorie|montant|justificatif|remarque|logement|enMain|aRevoir)$`),
  new RegExp(`^immos#${ID}\\.(designation|poste|miseEnService|valeur|duree|cumulDebut|logement|sortie|prixSortie|dejaPossede)$`),
];
/** Le chemin désigne-t-il un champ que l'interface peut modifier ? Exportée pour les tests. */
export const cheminModifiable = (chemin) => typeof chemin === 'string' && CHEMINS_MODIFIABLES.some((r) => r.test(chemin));

/** Modifie une valeur du dossier. Chemin : "bien.nom", "emprunt.mois.3.capital", "journal#<id>.montant". */
/** Durée proposée pour un nouveau bien : celle d'un meuble courant, modifiable. */
export const DUREE_MEUBLE = 5;

export function modifier(chemin, valeur) {
  if (!cheminModifiable(chemin)) { console.warn('modifier() : chemin refusé (voir CHEMINS_MODIFIABLES dans js/store.js) :', String(chemin).slice(0, 80)); return; }
  // Une case de formulaire donne un texte, un nombre, un booléen ou rien : jamais un objet ni une liste.
  if (valeur !== null && !['string', 'number', 'boolean'].includes(typeof valeur)) return;
  const morceaux = String(chemin).split('.');
  // Un chemin ne peut viser que les données du dossier, jamais les objets internes du navigateur.
  if (morceaux.some((m) => m.split('#').some((x) => CLES_INTERDITES.has(x)))) return;
  let cible = store.dossier;
  for (let i = 0; i < morceaux.length - 1; i++) {
    const m = morceaux[i];
    if (m.includes('#')) {
      const [liste, id] = m.split('#');
      cible = Array.isArray(cible[liste]) ? cible[liste].find((x) => x.id === id) : null;
    } else cible = Object.prototype.hasOwnProperty.call(cible, m) ? cible[m] : null;
    if (!cible) return;
  }
  const cle = morceaux.at(-1);
  // L'année du dossier reste entre 2000 et 2100 : au-delà, le fichier ne pourrait plus être rouvert.
  if (chemin === 'annee' && !(Number.isInteger(valeur) && valeur >= 2000 && valeur <= 2100)) { console.warn('modifier() : année refusée'); return; }
  // Seuls les champs qui existent déjà dans le dossier peuvent être modifiés. Exceptions : le logement d'une ligne ou
  // d'un bien, limité aux identifiants de logements existants ; et quelques champs ajoutés en v0.11 qu'un dossier
  // construit en mémoire (année suivante, biens ajoutés par la reprise) n'a pas encore. La liste blanche a déjà
  // restreint le chemin : seul le nom du champ est contrôlé ici.
  const rattachement = cle === 'logement' && /^(journal|immos)#/.test(morceaux[0]) && morceaux.length === 2;
  const optionnel = !rattachement && CHAMPS_OPTIONNELS.has(cle) && !Object.prototype.hasOwnProperty.call(cible, cle);
  if (rattachement) {
    if (valeur !== '' && !(store.dossier.logements || []).some((l) => l.id === valeur)) return;
  } else if (!optionnel && (!Object.prototype.hasOwnProperty.call(cible, cle) || typeof cible[cle] === 'function')) { console.warn('modifier() : champ absent du dossier :', String(chemin).slice(0, 80)); return; }
  // Un champ simple ne remplace jamais un objet ni une liste du dossier.
  if (!rattachement && cible[cle] !== null && typeof cible[cle] === 'object') return;
  cible[cle] = valeur;
  // Nature d'un bien : un terrain n'a pas de durée, et les 5 ans proposés pour un meuble ne valent pas pour un logement.
  if (/^immos#/.test(morceaux[0]) && cle === 'poste') {
    if (valeur === 'terrains' || (valeur === 'constructions' && cible.duree === DUREE_MEUBLE)) cible.duree = null;
    else if (valeur === 'autres' && !cible.duree) cible.duree = DUREE_MEUBLE;
  }
  // L'adresse du premier logement et celle du bien sont la même (en-tête de liasse, quittances) : les deux suivent,
  // quel que soit l'écran qui la modifie (étape 1 ou Réglages).
  if (/^logements#/.test(morceaux[0]) && cle === 'adresse' && store.dossier.logements[0] === cible) store.dossier.bien.adresse = valeur;
  if (chemin === 'bien.adresse' && Array.isArray(store.dossier.logements) && store.dossier.logements[0]) store.dossier.logements[0].adresse = valeur;
  if (!enLot) changer();
}

/**
 * Ajoute des lignes au journal d'un coup (import du relevé bancaire) : tout ou rien. Chaque ligne est vérifiée et
 * reconstruite (date de l'année, catégorie connue, montant non nul, textes nettoyés, logement existant).
 * Renvoie la liste des identifiants créés, ou null si une seule ligne est refusée (rien n'est écrit).
 */
export function ajouterLignesJournal(lignes) {
  const d = store.dossier;
  if (!Array.isArray(lignes) || !lignes.length || d.journal.length + lignes.length > 5000) return null;
  const idsL = new Set((d.logements || []).map((l) => l.id));
  const propres = [];
  for (const l of lignes) {
    const m = typeof l.montant === 'number' && Number.isFinite(l.montant) ? Math.round(l.montant * 100) / 100 : NaN;
    if (!l || typeof l.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(l.date) || Number(l.date.slice(0, 4)) !== d.annee) return null;
    if (!CATEGORIES.some((c) => c.id === l.categorie) || !m || Math.abs(m) >= 1e9) return null;
    if (l.logement && !idsL.has(l.logement)) return null;
    propres.push({ id: uid(), date: l.date, libelle: txt(l.libelle, 200), categorie: l.categorie, montant: m, justificatif: '', remarque: txt(l.remarque, 500), logement: l.logement || '', ...(l.aRevoir === true ? { aRevoir: true } : {}), ...((d.categoriesPerso || []).some((p) => p.id === l.perso && p.base === l.categorie) ? { perso: l.perso } : {}) });
  }
  d.journal.push(...propres);
  changer();
  return propres.map((l) => l.id);
}

/** Retire des lignes du journal par identifiant (annulation d'un import). Renvoie le nombre de lignes retirées. */
export function retirerLignesJournal(ids) {
  const a = new Set(Array.isArray(ids) ? ids : []);
  const avant = store.dossier.journal.length;
  store.dossier.journal = store.dossier.journal.filter((l) => !a.has(l.id));
  const n = avant - store.dossier.journal.length;
  if (n) changer();
  return n;
}

let enLot = false;
// Chemins qu'une écriture groupée peut viser : les montants de l'étape 4 (collage du tableau d'amortissement).
const CHEMINS_LOT = [/^emprunt\.mois\.([0-9]|1[01])\.(capital|interets|assurance)$/, /^emprunt\.crdBanque$/, /^foyer\.rembN1$/];
/**
 * Écrit plusieurs montants d'un coup : tout ou rien. Chaque élément : { chemin, apres } (nombre ou null).
 * Si un seul élément est refusé (chemin hors liste, champ absent, valeur qui n'est pas un montant), rien n'est écrit.
 * Renvoie true si tout a été écrit.
 */
export function modifierMontants(liste) {
  if (!Array.isArray(liste) || !liste.length || liste.length > 64) return false;
  for (const x of liste) {
    if (!x || !CHEMINS_LOT.some((r) => r.test(x.chemin)) || !cheminModifiable(x.chemin)) return false;
    if (!(x.apres === null || (typeof x.apres === 'number' && Number.isFinite(x.apres) && Math.abs(x.apres) < 1e10))) return false;
    let cible = store.dossier;
    const m = x.chemin.split('.');
    for (const k of m.slice(0, -1)) cible = cible && Object.prototype.hasOwnProperty.call(cible, k) ? cible[k] : null;
    if (!cible || !Object.prototype.hasOwnProperty.call(cible, m.at(-1))) return false;
  }
  enLot = true;
  try { for (const x of liste) modifier(x.chemin, x.apres); } finally { enLot = false; }
  changer();
  return true;
}

export function changer() {
  store.modifie = true;
  store.revision += 1;
  enregistrerBrouillon();
  notifier();
  programmerAuto();
}

// ------------------------------------------------------------ enregistrement automatique
let minuterie = null;
let enCours = false;

function programmerAuto() {
  if (!store.auto || !store.fichier) return;
  clearTimeout(minuterie);
  minuterie = setTimeout(ecrireAuto, 1200);
}

async function ecrireAuto() {
  if (!store.auto || !store.fichier || !store.modifie) return;
  if (enCours) { programmerAuto(); return; }
  enCours = true;
  try {
    const perm = store.fichier.queryPermission ? await store.fichier.queryPermission({ mode: 'readwrite' }) : 'granted';
    if (perm !== 'granted') throw new Error('permission');
    const rev = store.revision, fichier = store.fichier;
    await ecrireFichier(fichier, await texteFichier());
    if (fichier !== store.fichier) return;   // un autre dossier a été ouvert pendant l'écriture
    store.erreurAuto = '';
    terminer(rev);
  } catch {
    store.auto = false;
    store.erreurAuto = 'L\'enregistrement automatique s\'est arrêté : cliquez sur la disquette, en haut à droite, pour le relancer.';
    notifier();
  } finally {
    enCours = false;
  }
}

async function ecrireFichier(handle, texte) {
  const w = await handle.createWritable();
  await w.write(texte);
  await w.close();
}

/** Active l'enregistrement automatique sur une poignée de fichier (à appeler pendant un geste de l'utilisateur). */
export async function activerAuto(handle) {
  if (!handle || !handle.createWritable) return false;
  try {
    let perm = handle.queryPermission ? await handle.queryPermission({ mode: 'readwrite' }) : 'granted';
    if (perm !== 'granted' && handle.requestPermission) perm = await handle.requestPermission({ mode: 'readwrite' });
    store.auto = perm === 'granted';
  } catch { store.auto = false; }
  store.erreurAuto = '';
  return store.auto;
}

export function remplacer(dossier, { fichier = null, nomFichier = null, avis = [], protege = null } = {}) {
  store.dossier = dossier;
  coffre = protege;
  if (coffre) effacerBrouillon();
  store.generation += 1;
  store.destinataire = { saisi: null, confirme: null };
  store.avis = Array.isArray(avis) ? avis.slice(0, 20) : [];
  store.fichier = fichier;
  if (!fichier) store.auto = false;
  store.telecharge = false;
  store.derniereSauvegarde = null;   // l'heure affichée est celle de CE fichier
  store.nomFichier = nomFichier;
  store.modifie = false;
  enregistrerBrouillon();
  notifier();
}

/**
 * Nom d'une copie téléchargée : jour et heure à la fin. Le navigateur ne peut pas remplacer la copie d'avant ; sans cela,
 * il ajoute « (1) », « (2) » et on ne sait plus laquelle rouvrir.
 */
export function nomCopie(nom, quand = new Date()) {
  const d = (n) => String(n).padStart(2, '0');
  const base = String(nom || nomParDefaut()).replace(/\.lmnp$/i, '').replace(/( \(\d{1,3}\))+$/, '').replace(/ \d{4}-\d{2}-\d{2}( a)? \d{2}h\d{2}( \(\d{1,3}\))?$/, '').trim();
  return `${base} ${quand.getFullYear()}-${d(quand.getMonth() + 1)}-${d(quand.getDate())} ${d(quand.getHours())}h${d(quand.getMinutes())}.lmnp`;
}

/** Nom de fichier sûr : lettres, chiffres, espaces, « - » et « _ » ; extension .lmnp ajoutée. */
export function nomFichierSur(nom) {
  let n = String(nom || '').replace(/\.lmnp$/i, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!n) n = nomParDefaut().replace(/\.lmnp$/, '');
  return n + '.lmnp';
}

export function nomParDefaut() {
  const n = (nomLoueur(store.dossier.bien) || 'mon-meuble').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-');
  return `LMNP-${n || 'mon-meuble'}-${store.dossier.annee}.lmnp`;
}

/** Enregistre dans un fichier. Chrome et Edge écrivent directement dans le fichier choisi ; les autres téléchargent une copie. */
export async function enregistrer(options = {}) {
  try { return await enregistrerFichier(options); } catch (e) {
    if (!(e instanceof DossierTropGros)) throw e;
    store.auto = false;
    store.erreurAuto = 'Dossier trop gros pour un fichier avec mot de passe : retirez le mot de passe dans la fenêtre « Enregistrer », puis recommencez. Rien n\'a été enregistré.';
    notifier();
    return false;
  }
}

async function enregistrerFichier({ sous = false, nom = null, lieu = null } = {}) {
  store.nonEcrit = null;
  // lieu : 'meme' (le fichier déjà choisi), 'choisir' (l'utilisateur choisit l'emplacement), 'telechargements'
  if (lieu === 'telechargements') { store.fichier = null; store.auto = false; return telecharger(await texteFichier(), nom || store.nomFichier || nomParDefaut()); }
  if (lieu === 'choisir') sous = true;
  if ('showSaveFilePicker' in window) {
    try {
      if (!store.fichier || sous) {
        store.fichier = await window.showSaveFilePicker({
          suggestedName: nom || store.nomFichier || nomParDefaut(),
          types: [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp'] } }],
        });
        store.nomFichier = store.fichier.name;
      }
      const rev = store.revision;
      await ecrireFichier(store.fichier, await texteFichier());
      store.auto = true;            // les prochaines modifications s'enregistrent toutes seules
      store.erreurAuto = '';
      return terminer(rev);
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
      if (e instanceof DossierTropGros) throw e;
      store.nonEcrit = store.nomFichier;
      store.fichier = null; store.auto = false;   // fichier déplacé, ou écriture refusée : une copie est téléchargée, et c'est dit
    }
  }
  return telecharger(await texteFichier(), nom || store.nomFichier || nomParDefaut());
}

export const choixEmplacementPossible = () => typeof window !== 'undefined' && 'showSaveFilePicker' in window;

function telecharger(texte, nom) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nomCopie(nom);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  store.nomFichier = a.download;
  terminer();
  store.telecharge = true;
  notifier();
  return true;
}

/** Fin d'une écriture. rev : la dernière modification qu'elle contenait ; ce qui a été tapé pendant ce temps reste à écrire. */
function terminer(rev = store.revision) {
  store.telecharge = false;
  store.modifie = rev !== store.revision;
  if (store.modifie) programmerAuto();
  store.derniereSauvegarde = new Date();
  noterEtat();
  notifier();
  return true;
}

let demanderMotDePasse = null;
/** fn(erreur) → le mot de passe tapé, ou null si l'utilisateur renonce. */
export function surMotDePasse(fn) { demanderMotDePasse = fn; }

async function ouvrirCoffre(enveloppe) {
  if (!demanderMotDePasse) throw new Error('Ce dossier est protégé par un mot de passe.');
  for (let erreur = ''; ;) {
    const mdp = await demanderMotDePasse(erreur);
    if (mdp === null) throw new Error('Ouverture annulée : le dossier est protégé par un mot de passe.');
    try { return await dechiffrer(enveloppe, mdp); } catch (e) { if (!(e instanceof MotDePasseRefuse)) throw e; erreur = 'Ce mot de passe n\'ouvre pas le dossier. Vérifiez les majuscules et réessayez.'; }
  }
}

/**
 * Lit un fichier .lmnp choisi par l'utilisateur. SEUL point d'entrée des fichiers de dossier :
 * taille plafonnée AVANT toute lecture, JSON, puis lecture stricte (normaliser).
 * Renvoie { dossier, avis, protege } ; avis = ce que la lecture a écarté ou corrigé, à montrer à l'utilisateur ;
 * protege = la clé du fichier s'il a un mot de passe (demandé par la fenêtre de js/app.js), sinon null.
 */
export async function lireFichierDossier(file) {
  if (!file || typeof file.text !== 'function' || !(file.size <= TAILLE_MAX_DOSSIER)) throw new Error('Ce fichier est trop gros pour être un dossier LMNP pas à pas (5 Mo au plus).');
  const lire = (t) => {
    // file.size vient du système : le texte réellement lu est recontrôlé (un caractère pèse au moins un octet).
    if (t.length > TAILLE_MAX_DOSSIER) throw new Error('Ce fichier est trop gros pour être un dossier LMNP pas à pas (5 Mo au plus).');
    try { return JSON.parse(t); } catch { throw new Error("Ce fichier est illisible : ce n'est pas un dossier LMNP pas à pas."); }
  };
  let brut = lire(await file.text()), protege = null;
  if (estProtegeFichier(brut)) {
    const r = await ouvrirCoffre(brut);
    brut = lire(r.texte);
    protege = r.coffre;
  }
  const avis = [];
  return { dossier: normaliser(brut, avis), avis, protege };
}

export async function ouvrirDepuisFichier(file, handle = null) {
  const { dossier, avis, protege } = await lireFichierDossier(file);
  remplacer(dossier, { fichier: handle, nomFichier: file.name, avis, protege });
}

// Chargement de la copie de travail du navigateur, après la définition de toutes les règles de lecture.
{
  const b = chargerBrouillon();
  store.dossier = b || dossierVide();
  store.depuisBrouillon = !!b;   // une copie de travail existait : on reprend là où on en était
  // Après un rechargement, on dit encore vrai : modifications non enregistrées, et nom du fichier d'origine.
  const e = b ? lireEtat() : null;
  if (e) { store.modifie = e.modifie; store.nomFichier = e.nomFichier; }
}

// ---- Inscription : prénom et nom confiés par la page d'accueil (js/site.js), lus une seule fois puis effacés.
const CLE_INSCRIPTION = PREFIXE_STOCKAGE + 'inscription';
export function lireInscription() {
  try {
    const brut = sessionStorage.getItem(CLE_INSCRIPTION);
    sessionStorage.removeItem(CLE_INSCRIPTION);
    if (!brut || brut.length > 500) return null;
    const o = JSON.parse(brut);
    const t = (v) => (typeof v === 'string' ? v.replace(INVISIBLES, '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 60) : '');
    const r = { prenom: t(o && o.prenom), nom: t(o && o.nom) };
    return r.prenom || r.nom ? r : null;
  } catch { return null; }
}
