// Quittances de loyer : logique pure (testable), sans interface.
// Le bailleur prépare, vérifie et valide ; rien n'est envoyé sans lui, et tout reste sur son ordinateur.
import { construirePdf, couper } from './pdf.js';

export const MAX_QUITTANCES = 600;
const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const arrondi2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const euros2 = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(arrondi2(n)) + ' €';
const dateFr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '');
const joursDansMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
export const moisValide = (m) => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

/** « 2026-01 » → « janvier 2026 ». */
export function nomMois(mois) {
  if (!moisValide(mois)) return '';
  const [a, m] = mois.split('-').map(Number);
  return `${NOMS_MOIS[m - 1]} ${a}`;
}

/** « 2026-02 » → « du 1er février 2026 au 28 février 2026 ». */
export function periode(mois) {
  if (!moisValide(mois)) return '';
  const [a, m] = mois.split('-').map(Number);
  return `du 1er ${NOMS_MOIS[m - 1]} ${a} au ${joursDansMois(a, m)} ${NOMS_MOIS[m - 1]} ${a}`;
}

/** Date de paiement proposée : le jour de paiement du bail, ramené au dernier jour des mois courts. */
export function paiementPropose(mois, jour) {
  if (!moisValide(mois)) return '';
  const [a, m] = mois.split('-').map(Number);
  const j = Math.min(Math.max(1, Math.round(Number(jour) || 1)), joursDansMois(a, m));
  return `${mois}-${String(j).padStart(2, '0')}`;
}

/** Informations manquantes pour établir une quittance. */
export function manquants(d) {
  const G = d.gestion || {}, B = d.bien || {};
  const m = [];
  if (!B.nom) m.push('votre nom (bailleur)');
  if (!B.domicile) m.push('votre adresse');
  if (!B.adresse) m.push("l'adresse du logement loué");
  if (!G.locNom) m.push('le nom du locataire');
  return m;
}

/** Contrôle d'une saisie. Renvoie la liste des problèmes (vide si tout va bien). */
export function verifier(d, { mois, loyer, charges, paiement }) {
  const p = [];
  if (!moisValide(mois)) p.push('Choisissez le mois.');
  else if (Number(mois.slice(0, 4)) !== d.annee) p.push(`Le mois doit être en ${d.annee}, l'année de ce dossier.`);
  if (!(Number(loyer) > 0) || Number(loyer) > 1e6) p.push('Indiquez le loyer hors charges encaissé.');
  if (charges !== null && charges !== '' && (Number(charges) < 0 || Number(charges) > 1e6 || !Number.isFinite(Number(charges)))) p.push('Le montant des charges est incorrect.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paiement || '')) p.push('Indiquez la date à laquelle le locataire a payé.');
  return p;
}

/**
 * J-40 : une quittance atteste un paiement COMPLET ; pour un paiement partiel, la loi prévoit un reçu (loi du
 * 6 juillet 1989, art. 21). Le loyer reçu est comparé à celui des Réglages. Ce n'est qu'un avertissement : un mois au
 * prorata (entrée ou sortie), une révision de loyer ou un second logement expliquent un écart légitime.
 */
export function avertissementPaiement(d, { loyer }) {
  const duL = Number(d.gestion?.loyerHC) || 0;
  if (!(duL > 0) || !(Number(loyer) > 0) || Number(loyer) >= duL - 0.005) return '';
  const f = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n);
  return `Le loyer reçu (${f(Number(loyer))} €) est inférieur au loyer indiqué dans les Réglages (${f(duL)} €).\n\nUne quittance ne se délivre que pour un paiement complet : pour un paiement partiel, la loi prévoit un reçu.\n\nC'est bien le loyer complet de ce mois (mois au prorata, loyer révisé, autre logement) ?`;
}

/** Nom de fichier sûr : « Quittance 2026-01 Dupont.pdf ». */
export function nomFichierQuittance(q, locataire) {
  const nom = String(locataire || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  return `Quittance ${q.mois}${nom ? ' ' + nom : ''}.pdf`;
}

/**
 * Valide une quittance : l'ajoute (ou la remplace pour ce mois) et range le loyer et les charges dans le journal,
 * sans doublon. Une ligne déjà présente dans le mois (même catégorie) est reprise telle quelle.
 * Renvoie { quittance, ajoutees, reprises, ecarts } ; ecarts liste les lignes reprises dont le montant diffère.
 */
export function valider(d, saisie, { aujourdhui = new Date().toISOString().slice(0, 10), uid = () => Math.random().toString(36).slice(2, 10) } = {}) {
  const pb = verifier(d, saisie);
  if (pb.length) throw new Error(pb.join(' '));
  const q = { id: uid(), mois: saisie.mois, loyer: arrondi2(saisie.loyer), charges: arrondi2(saisie.charges || 0), paiement: saisie.paiement, emise: aujourdhui, lignes: [] };
  d.journal = d.journal || [];
  const ajoutees = [], reprises = [], ecarts = [], dejaDansLAnnee = [], peutEtreDecembre = [];
  // J-6 : loyer d'un mois de l'année payé l'année suivante (décembre encaissé en janvier). Il appartient à
  // l'exercice, mais rien n'est arrivé sur le compte au 31/12 : la quittance n'ajoute pas de ligne au journal et
  // note le montant « à recevoir ». Elle ne modifie JAMAIS la case de clôture « Loyers à recevoir » (case 068) :
  // le bailleur la remplit lui-même à l'étape 2 ; un contrôle compare les deux. Une ligne déjà présente dans le mois
  // (récurrence, saisie) est reprise comme d'habitude : rien en double.
  const apres = Number(String(q.paiement).slice(0, 4)) > Number(d.annee);
  // Mois concerné d'une ligne : son champ « mois » s'il existe (loyer de décembre payé en janvier…), sinon le mois
  // de sa date (I4). Avec plusieurs logements, les quittances sont celles du logement 1 (le locataire des Réglages,
  // I5) : seules ses lignes, ou celles sans logement, sont rapprochées.
  const L1 = (d.logements || []).length > 1 ? d.logements[0].id : '';
  const dansLeMois = (l) => (typeof l.mois === 'string' ? l.mois : (typeof l.date === 'string' ? l.date.slice(0, 7) : '')) === q.mois
    && (!L1 || !l.logement || l.logement === L1);
  for (const [categorie, montant, libelle] of [['loyers', q.loyer, 'Loyer'], ['charges_refact', q.charges, 'Charges']]) {
    if (!(montant > 0)) continue;
    const existante = d.journal.find((l) => l.categorie === categorie && dansLeMois(l));
    if (existante) {
      q.lignes.push(existante.id); reprises.push(existante);
      // R1 : ligne du mois déjà au journal (récurrence, « tous les mois ») alors que le paiement arrive l'an prochain.
      if (apres) dejaDansLAnnee.push(existante);
      // I4 : en janvier, une ligne sans mois concerné peut être le règlement du loyer de décembre de l'an dernier.
      if (q.mois.endsWith('-01') && typeof existante.mois !== 'string' && (Number(d.reprise?.bilan?.clients) || 0) > 0) peutEtreDecembre.push(existante);
      if (arrondi2(existante.montant) !== montant) ecarts.push({ libelle: existante.libelle, journal: arrondi2(existante.montant), quittance: montant });
    } else if (apres) {
      q.aRecevoir = arrondi2((q.aRecevoir || 0) + montant);
    } else {
      const l = { id: uid(), date: q.paiement, libelle: `${libelle} — ${nomMois(q.mois)}`, categorie, montant, justificatif: '', remarque: 'Quittance émise', ...(q.paiement.slice(0, 7) !== q.mois ? { mois: q.mois } : {}), ...(L1 ? { logement: L1 } : {}) };
      d.journal.push(l); q.lignes.push(l.id); ajoutees.push(l);
    }
  }
  d.quittances = (d.quittances || []).filter((x) => x.mois !== q.mois);
  d.quittances.push(q);
  d.quittances.sort((a, b) => a.mois.localeCompare(b.mois));
  if (d.quittances.length > MAX_QUITTANCES) d.quittances = d.quittances.slice(-MAX_QUITTANCES);
  return { quittance: q, ajoutees, reprises, ecarts, dejaDansLAnnee, peutEtreDecembre };
}

/** Texte tenu sur une ligne : retours à la ligne et espaces multiples ramenés à une espace (S-8). */
export const uneLigne = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/** La phrase signée par le bailleur, telle qu'elle figure sur le PDF : l'aperçu montre exactement ce texte (S-8). */
export function phraseQuittance(d, q) {
  const B = d.bien || {}, G = d.gestion || {};
  const total = arrondi2((Number(q.loyer) || 0) + (Number(q.charges) || 0));
  return `Je soussigné(e) ${uneLigne(B.nom)}, bailleur du logement désigné ci-dessus, déclare avoir reçu de ${uneLigne(G.locNom)} la somme de ${euros2(total)} au titre du loyer et des charges de la période ${periode(q.mois)}, et lui en donne quittance, sous réserve de tous mes droits.`;
}

/**
 * Noms qui ne ressemblent pas à des noms (S-8) : un nom venu d'un fichier, ou recopié tel que le locataire l'a fourni,
 * peut contenir un morceau de phrase (« … la somme de 9 999 € … ») qui change le sens de la quittance.
 * Renvoie les avertissements à montrer avant de valider (vide si rien à signaler).
 */
export function alertesTexte(d) {
  const B = d.bien || {}, G = d.gestion || {};
  const a = [];
  for (const [nom, valeur] of [['du bailleur', B.nom], ['du locataire', G.locNom]]) {
    const v = uneLigne(valeur);
    if (/[0-9€]/.test(v) || v.length > 80 || /quittance|somme de|solde de/i.test(v)) a.push(`Le nom ${nom} contient autre chose qu'un nom (chiffres, montant ou phrase) : relisez la phrase ci-dessous, c'est elle que vous signez.`);
  }
  return a;
}

/** Le PDF de la quittance (Uint8Array), établi avec les informations du dossier. */
export function pdfQuittance(d, q) {
  const B = d.bien || {}, G = d.gestion || {};
  const total = arrondi2(q.loyer + q.charges);
  const libCharges = G.chargesMode === 'Forfait' ? 'Charges (forfait)' : (G.chargesMode === 'Provision' ? 'Provision pour charges' : 'Charges');
  const E = [];
  const t = (x, y, texte, o = {}) => E.push({ t: 'texte', x, y, texte, ...o });
  const trait = (y) => E.push({ t: 'trait', x1: 60, y1: y, x2: 535, y2: y, epaisseur: 0.6 });

  t(60, 80, 'QUITTANCE DE LOYER', { taille: 20, gras: true });
  t(60, 102, `Période ${periode(q.mois)}`, { taille: 11 });
  trait(118);

  t(60, 145, 'Bailleur', { taille: 9, gras: true });
  t(60, 160, B.nom || '', { taille: 11 });
  couper(B.domicile || '', 10, 220).slice(0, 3).forEach((l, i) => t(60, 175 + i * 13, l, { taille: 10 }));
  t(320, 145, 'Locataire', { taille: 9, gras: true });
  t(320, 160, G.locNom || '', { taille: 11 });
  t(60, 225, 'Logement loué', { taille: 9, gras: true });
  couper(B.adresse || '', 10, 470).slice(0, 2).forEach((l, i) => t(60, 240 + i * 13, l, { taille: 10 }));

  const phrase = phraseQuittance(d, q);
  let y = 290;
  for (const l of couper(phrase, 10.5, 475)) { t(60, y, l, { taille: 10.5 }); y += 15; }

  y += 18; trait(y - 12);
  t(60, y, 'Détail du paiement', { taille: 11, gras: true }); y += 22;
  t(60, y, 'Loyer hors charges', { taille: 11 }); t(535, y, euros2(q.loyer), { taille: 11, droite: true }); y += 18;
  if (q.charges > 0) { t(60, y, libCharges, { taille: 11 }); t(535, y, euros2(q.charges), { taille: 11, droite: true }); y += 18; }
  trait(y - 8);
  t(60, y + 6, 'Total reçu', { taille: 12, gras: true }); t(535, y + 6, euros2(total), { taille: 12, gras: true, droite: true }); y += 34;
  t(60, y, `Paiement reçu le ${dateFr(q.paiement)}.`, { taille: 10.5 }); y += 30;

  t(60, y, `Fait le ${dateFr(q.emise)}.`, { taille: 10.5 }); y += 18;
  t(60, y, `${B.nom || ''}, bailleur`, { taille: 10.5, gras: true });

  const mention = "Cette quittance annule tous les reçus qui auraient pu être établis précédemment en cas de paiement partiel du montant du présent terme. Elle est remise gratuitement au locataire (article 21 de la loi du 6 juillet 1989).";
  let ym = 760;
  for (const l of couper(mention, 8.5, 475)) { t(60, ym, l, { taille: 8.5 }); ym += 11; }
  return construirePdf(E, { titre: `Quittance de loyer ${nomMois(q.mois)}` });
}
