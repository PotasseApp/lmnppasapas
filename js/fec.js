// Fichier des écritures comptables (FEC), produit à partir du dossier : rien à ressaisir.
//
// Principe : les écritures reprennent exactement ce qui fait la liasse.
//   - À-nouveaux (journal AN) : le bilan d'ouverture (liasse de l'an dernier, ou premier exercice au réel).
//   - Banque (journal BQ) : chaque ligne du journal de l'appli (encaissements et paiements), les échéances de l'emprunt,
//     l'emprunt débloqué, les achats de biens amortissables (valeurs de l'étape 5).
//   - Opérations diverses (journal OD) au 31 décembre : dotations aux amortissements, sorties d'actif, variations des
//     loyers à recevoir, des loyers perçus d'avance, des factures non payées, des charges payées d'avance, des autres
//     créances et dettes, du dépôt de garantie ; enfin les prélèvements (ou apports) de l'exploitant, qui ramènent
//     le compte bancaire au solde du 31 décembre saisi à l'étape 2.
// Les soldes des comptes, arrondis à l'euro, retombent sur les cases de la liasse : c'est vérifié par les tests
// (tests/fec.test.mjs) et contrôlé à chaque export (controleFEC).
// Le plan de comptes suit le plan comptable général ; les sous-comptes à six chiffres sont une convention de l'appli.
// Module sans accès à l'écran : il est testé seul.

import { calculer, lireDate } from './engine.js';
import { CAT } from './categories.js';

export const COLONNES = ['JournalCode', 'JournalLib', 'EcritureNum', 'EcritureDate', 'CompteNum', 'CompteLib', 'CompAuxNum', 'CompAuxLib',
  'PieceRef', 'PieceDate', 'EcritureLib', 'Debit', 'Credit', 'EcritureLet', 'DateLet', 'ValidDate', 'Montantdevise', 'Idevise'];

export const JOURNAUX = { AN: 'A-nouveaux', BQ: 'Banque', OD: 'Operations diverses' };

/** Plan de comptes de l'appli. */
export const COMPTES = {
  capital: ['101000', 'Capital individuel'],
  exploitant: ['108000', "Compte de l'exploitant"],
  emprunt: ['164000', 'Emprunts aupres des etablissements de credit'],
  depot: ['165000', 'Depots de garantie recus'],
  terrains: ['211000', 'Terrains'],
  constructions: ['213000', 'Constructions et agencements'],
  autres: ['218400', 'Mobilier et equipements'],
  amo_constructions: ['281300', 'Amortissements des constructions'],
  amo_autres: ['281840', 'Amortissements du mobilier'],
  fournisseurs: ['401000', 'Fournisseurs'],
  clients: ['411000', 'Locataires'],
  creances: ['467100', 'Autres creances'],
  autresDettes: ['467200', 'Autres dettes'],
  cca: ['486000', "Charges constatees d'avance"],
  pca: ['487000', "Produits constates d'avance (loyers percus d'avance)"],
  dispo: ['512000', 'Banque (compte de la location)'],
  regulCharges: ['628100', 'Regularisation des charges au 31/12'],
  assuranceEmprunt: ['616100', 'Assurance emprunteur'],
  interets: ['661100', 'Interets des emprunts'],
  dotations: ['681120', 'Dotations aux amortissements'],
};

/** Compte de chaque catégorie du journal (null : pas d'écriture, voir la raison). */
export const COMPTE_CATEGORIE = {
  loyers: ['706000', 'Loyers'],
  charges_refact: ['708300', 'Charges refacturees aux locataires'],
  indemn_impayes: ['708800', "Indemnites d'assurance loyers impayes"],
  autres_produits: ['758000', 'Produits divers'],
  energie: ['606100', 'Energie et eau'],
  internet: ['626000', 'Internet et abonnements'],
  copro: ['614000', 'Charges de copropriete'],
  travaux_copro: ['615200', 'Travaux votes en copropriete'],
  alur: ['614100', 'Fonds travaux ALUR (reintegre)'],
  pno: ['616000', 'Assurance proprietaire non occupant'],
  entretien: ['615000', 'Entretien et reparations'],
  petit_equipement: ['606300', 'Petit equipement'],
  honoraires: ['622600', "Honoraires d'agence et de gestion"],
  compta: ['622610', 'Frais de comptabilite'],
  banque: ['627000', 'Services bancaires'],
  non_deductible: ['628800', 'Penalites et amendes (non deductibles)'],
  autres_charges: ['628000', 'Autres charges externes'],
  taxe_fonciere: ['635120', 'Taxe fonciere'],
  cfe: ['635110', 'Cotisation fonciere des entreprises'],
  autres_impots: ['635800', 'Autres impots et taxes'],
  // Sans écriture ici : l'achat d'un bien est passé depuis l'étape 5 (valeur et date de mise en service) ; le dépôt de
  // garantie et le fonds ALUR utilisé sont repris par le bilan et le résultat fiscal, pas par une ligne du journal.
  achat_amortissable: null,
  depot_garantie: null,
  alur_utilise: null,
};

const MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
const cts = (x) => Math.round((Number(x) || 0) * 100);
const deux = (n) => String(n).padStart(2, '0');
const dateFEC = (a, m, j) => `${a}${deux(m)}${deux(j)}`;
const finDeMois = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
const montantFEC = (c) => (c === 0 ? '0,00' : `${Math.floor(c / 100)},${deux(c % 100)}`);
// Libellés : un champ ne doit contenir ni le séparateur ni retour à la ligne (l'appli normalise déjà les textes).
const propre = (s, max = 200) => String(s ?? '').replace(/[\t|\r\n\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * Prépare les écritures. Renvoie { ok, erreurs, avertissements, ecritures, nomFichier, texte, soldes }.
 * Un FEC n'est produit que si le dossier est prêt : aucune alerte à l'étape 6, aucune ligne de l'année sans montant
 * ou sans catégorie (une écriture fausse ou manquante ne doit jamais partir en silence).
 */
export function genererFEC(dossier, { dateValidation = null } = {}) {
  const erreurs = [], avertissements = [];
  const res = { ok: false, erreurs, avertissements, ecritures: [], nomFichier: '', texte: '', soldes: {} };
  const annee = dossier.annee;
  const r = calculer(dossier);
  const v = r.valeurs;

  // ---- Le dossier doit être prêt.
  const alertes = r.controles.filter((c) => c.niveau === 'alerte');
  if (alertes.length) erreurs.push(`${alertes.length} point${alertes.length > 1 ? 's' : ''} en alerte à l'étape 6 (${alertes.slice(0, 3).map((c) => c.titre).join(' ; ')}) : corrigez-les d'abord, le FEC doit correspondre à une liasse juste.`);
  const lignesAnnee = r.lignes.filter((l) => l.dansExercice);
  const sansMontant = lignesAnnee.filter((l) => l.categorie && !l.montantLisible);
  if (sansMontant.length) erreurs.push(`${sansMontant.length} ligne${sansMontant.length > 1 ? 's' : ''} de ${annee} sans montant (étape 3) : complétez-les.`);
  const sansCategorie = lignesAnnee.filter((l) => !CAT[l.categorie] && l.montantLisible && Number(l.montant));
  if (sansCategorie.length) erreurs.push(`${sansCategorie.length} ligne${sansCategorie.length > 1 ? 's' : ''} de ${annee} sans catégorie (étape 3) : choisissez-en une.`);
  const siret = String(dossier.bien?.siret || '').replace(/\s/g, '');
  if (!/^\d{14}$/.test(siret)) erreurs.push('Numéro SIRET manquant ou incomplet (étape 1) : il donne le nom du fichier (SIREN + FEC + date de clôture).');
  if (erreurs.length) return res;

  // ---- Écritures.
  const ecritures = [];
  const ecrire = (journal, date, piece, lib, lignes) => {
    const lg = lignes.filter((x) => x.debit || x.credit);
    if (!lg.length) return;
    const d = lg.reduce((s, x) => s + x.debit, 0), c = lg.reduce((s, x) => s + x.credit, 0);
    if (d !== c) throw new Error(`Écriture déséquilibrée (${lib}) : ${d} ≠ ${c}`);
    ecritures.push({ journal, date, piece: propre(piece, 40), lib: propre(lib), lignes: lg });
  };
  // Une ligne : montant positif au débit, négatif au crédit (et inversement pour « credit »).
  const D = ([compte, lib], c) => (c >= 0 ? { compte, lib, debit: c, credit: 0 } : { compte, lib, debit: 0, credit: -c });
  const C = ([compte, lib], c) => (c >= 0 ? { compte, lib, debit: 0, credit: c } : { compte, lib, debit: -c, credit: 0 });
  const ouverture = dateFEC(annee, 1, 1), cloture = dateFEC(annee, 12, 31);

  // À-nouveaux : bilan d'ouverture tel que la liasse le reprend (euros entiers).
  const p = v.poste;
  const brutOuv = (k) => cts(dossier.reprise.premierReel ? p[k].brutDeb : p[k].brutDeb);
  const an = [
    D(COMPTES.terrains, brutOuv('terrains')),
    D(COMPTES.constructions, brutOuv('constructions')),
    D(COMPTES.autres, brutOuv('autres')),
    C(COMPTES.amo_constructions, cts(p.constructions.amoDeb)),
    C(COMPTES.amo_autres, cts(p.autres.amoDeb)),
    ...['clients', 'creances', 'dispo', 'cca'].map((k) => D(COMPTES[k], cts(v.ouv[k]))),
    ...['depot', 'fournisseurs', 'autresDettes', 'pca'].map((k) => C(COMPTES[k], cts(v.ouv[k]))),
    C(COMPTES.emprunt, cts(v.emp_ouv)),
  ];
  // Le capital d'ouverture équilibre l'à-nouveau. Il doit retomber sur celui de la liasse précédente (à l'euro près,
  // écart d'arrondi de cette liasse compris) : sinon les biens repris ne sont pas ceux de la liasse.
  const soldeAN = an.reduce((s, x) => s + x.debit - x.credit, 0);
  const capitalAttendu = cts(v.ouvCap + v.arrondi_ouv);
  if (Math.abs(soldeAN - capitalAttendu) > 100) {
    erreurs.push(`Bilan d'ouverture : les biens et postes repris donnent un capital de ${montantFEC(soldeAN)} €, la liasse précédente ${montantFEC(capitalAttendu)} €. Vérifiez l'étape 2 et l'étape 5.`);
    return res;
  }
  an.push(C(COMPTES.capital, soldeAN));
  ecrire('AN', ouverture, 'AN', `A-nouveaux au 1er janvier ${annee}`, an);

  // Journal de l'appli : une écriture par ligne, à sa date (comptabilité tenue à l'encaissement).
  let n = 0;
  const ignorees = { achat_amortissable: 0, depot_garantie: 0, alur_utilise: 0 };
  for (const l of lignesAnnee.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    n++;
    const cat = CAT[l.categorie];
    const montant = cts(l.montant);
    if (!cat || !montant) continue;
    const compte = COMPTE_CATEGORIE[l.categorie];
    if (compte === null) { ignorees[l.categorie]++; continue; }
    if (!compte) throw new Error(`Catégorie sans compte : ${l.categorie}`);
    const date = dateFEC(l.d.a, l.d.m, l.d.j);
    const lib = l.libelle || cat.label;
    const piece = l.justificatif ? `J${n} ${l.justificatif.split(/[\\/]/).pop()}` : `J${n}`;
    if (cat.type === 'produit') ecrire('BQ', date, piece, lib, [D(COMPTES.dispo, montant), C(compte, montant)]);
    else ecrire('BQ', date, piece, lib, [D(compte, montant), C(COMPTES.dispo, montant)]);
  }

  // Emprunt : déblocage, puis échéances mois par mois (capital, intérêts, assurance), datées du dernier jour du mois.
  const nouveau = cts(v.nouveauPret);
  if (nouveau) ecrire('BQ', ouverture, 'EMP', `Emprunt debloque en ${annee}`, [D(COMPTES.dispo, nouveau), C(COMPTES.emprunt, nouveau)]);
  dossier.emprunt.mois.forEach((m, i) => {
    const cap = cts(m.capital), int = cts(m.interets), ass = cts(m.assurance);
    if (!cap && !int && !ass) return;
    ecrire('BQ', dateFEC(annee, i + 1, finDeMois(annee, i + 1)), `EMP${deux(i + 1)}`, `Echeance d'emprunt ${MOIS[i]} ${annee}`,
      [D(COMPTES.emprunt, cap), D(COMPTES.interets, int), D(COMPTES.assuranceEmprunt, ass), C(COMPTES.dispo, cap + int + ass)]);
  });

  // Biens acquis dans l'année (étape 5), à leur date de mise en service.
  for (const im of r.immos.filter((i) => i.statut === 'acquis' || (i.statut === 'sorti' && lireDate(i.miseEnService)?.a === annee))) {
    const d = lireDate(im.miseEnService);
    const val = cts(im.valeur);
    ecrire('BQ', dateFEC(d.a, d.m, d.j), 'IMMO', `Acquisition : ${im.designation || 'bien'}`, [D(COMPTES[im.poste], val), C(COMPTES.dispo, val)]);
  }
  // Écart d'arrondi entre les biens (au centime) et la colonne « augmentations » du 2033-C (à l'euro) : la liasse fait foi.
  const augCts = r.immos.filter((i) => i.statut === 'acquis' || (i.statut === 'sorti' && lireDate(i.miseEnService)?.a === annee)).reduce((s, i) => s + cts(i.valeur), 0);
  if (Math.abs(augCts - cts(v.acq)) > 100 * Math.max(1, r.immos.length)) avertissements.push('Écart entre les biens acquis (étape 5) et la liasse : vérifiez l\'étape 5.');

  // Dotations aux amortissements et sorties d'actif (biens jetés, totalement amortis).
  const dotLignes = [['constructions', 'amo_constructions'], ['autres', 'amo_autres']].map(([k, ka]) => [k, ka, cts(p[k].dot)]);
  ecrire('OD', cloture, 'DOT', `Dotations aux amortissements ${annee}`,
    [D(COMPTES.dotations, dotLignes.reduce((s, x) => s + x[2], 0)), ...dotLignes.map(([, ka, c]) => C(COMPTES[ka], c))]);
  for (const [k, ka] of [['constructions', 'amo_constructions'], ['autres', 'amo_autres']]) {
    const dim = cts(p[k].dim), dimAmo = cts(p[k].dimAmo);
    if (dim || dimAmo) ecrire('OD', cloture, 'SORTIE', `Sortie d'actif (bien totalement amorti) : ${k === 'autres' ? 'mobilier' : 'constructions'}`,
      [D(COMPTES[ka], dimAmo), C(COMPTES[k], dim), ...(dim !== dimAmo ? [D(COMPTES.regulCharges, dim - dimAmo)] : [])]);
  }

  // Variations des postes du bilan entre le 1er janvier et le 31 décembre.
  const delta = (k) => cts(v.clo[k]) - cts(v.ouv[k]);
  ecrire('OD', cloture, 'REG', 'Loyers a recevoir au 31/12 (variation)', [D(COMPTES.clients, delta('clients')), C(COMPTE_CATEGORIE.loyers, delta('clients'))]);
  ecrire('OD', cloture, 'REG', "Loyers percus d'avance au 31/12 (variation)", [D(COMPTE_CATEGORIE.loyers, delta('pca')), C(COMPTES.pca, delta('pca'))]);
  ecrire('OD', cloture, 'REG', 'Factures non payees au 31/12 (variation)', [D(COMPTES.regulCharges, delta('fournisseurs')), C(COMPTES.fournisseurs, delta('fournisseurs'))]);
  ecrire('OD', cloture, 'REG', "Charges payees d'avance au 31/12 (variation)", [D(COMPTES.cca, delta('cca')), C(COMPTES.regulCharges, delta('cca'))]);
  ecrire('OD', cloture, 'REG', 'Autres creances au 31/12 (variation)', [D(COMPTES.creances, delta('creances')), C(COMPTES.dispo, delta('creances'))]);
  ecrire('OD', cloture, 'REG', 'Autres dettes au 31/12 (variation)', [D(COMPTES.dispo, delta('autresDettes')), C(COMPTES.autresDettes, delta('autresDettes'))]);
  ecrire('OD', cloture, 'DG', 'Depot de garantie au 31/12 (variation)', [D(COMPTES.dispo, delta('depot')), C(COMPTES.depot, delta('depot'))]);

  // Prélèvements (ou apports) de l'exploitant : ramènent la banque au solde du 31 décembre.
  const banque = ecritures.flatMap((e) => e.lignes).filter((x) => x.compte === COMPTES.dispo[0]).reduce((s, x) => s + x.debit - x.credit, 0);
  const prelev = banque - cts(v.clo.dispo);
  ecrire('OD', cloture, 'EXPL', prelev >= 0 ? `Prelevements de l'exploitant ${annee}` : `Apports de l'exploitant ${annee}`, [D(COMPTES.exploitant, prelev), C(COMPTES.dispo, prelev)]);

  // ---- Numérotation (continue, dans l'ordre des dates, à-nouveaux en tête) et texte.
  ecritures.sort((a, b) => (a.journal === 'AN' ? 0 : 1) - (b.journal === 'AN' ? 0 : 1) || a.date.localeCompare(b.date));
  // Sans brouillard (pas de saisie provisoire dans l'appli), la date de validation est celle de l'écriture
  // (BOI-CF-IOR-60-40-20 § 250).
  const valid = (e) => dateValidation || e.date;
  const lignesTexte = [COLONNES.join('\t')];
  ecritures.forEach((e, i) => {
    e.num = String(i + 1);
    for (const x of e.lignes) {
      lignesTexte.push([e.journal, JOURNAUX[e.journal], e.num, e.date, x.compte, propre(x.lib), '', '', e.piece, e.date, e.lib,
        montantFEC(x.debit), montantFEC(x.credit), '', '', valid(e), '', ''].join('\t'));
    }
  });

  // ---- Soldes par compte, et contrôle avec la liasse.
  const soldes = {};
  for (const e of ecritures) for (const x of e.lignes) soldes[x.compte] = (soldes[x.compte] || 0) + x.debit - x.credit;
  res.soldes = soldes;
  res.ecritures = ecritures;
  const ecarts = controleFEC(soldes, v);
  if (ecarts.length) { erreurs.push(`Le FEC ne retombe pas sur la liasse : ${ecarts.join(' ; ')}. Rien n'est produit ; signalez-nous ce dossier.`); return res; }
  for (const [cat, nb] of Object.entries(ignorees)) if (nb) avertissements.push({
    achat_amortissable: `${nb} ligne${nb > 1 ? 's' : ''} « achat amortissable » : passée${nb > 1 ? 's' : ''} depuis l'étape 5 (valeur et date de mise en service), pas en double.`,
    depot_garantie: `${nb} ligne${nb > 1 ? 's' : ''} « dépôt de garantie » : le FEC reprend le dépôt détenu au 31 décembre (étape 2), pas chaque mouvement.`,
    alur_utilise: `${nb} ligne${nb > 1 ? 's' : ''} « fonds ALUR utilisé » : déduction fiscale (case 350), sans écriture comptable.`,
  }[cat]);
  res.texte = lignesTexte.join('\r\n') + '\r\n';
  res.nomFichier = `${siret.slice(0, 9)}FEC${cloture}.txt`;
  res.ok = true;
  return res;
}

/**
 * Compare les soldes du FEC (au centime) aux cases de la liasse (à l'euro). Renvoie la liste des écarts (vide si juste).
 * Tolérance : 1 € par case (la liasse arrondit chaque total à l'euro).
 */
export function controleFEC(soldes, v) {
  const s = (pred) => Object.entries(soldes).filter(([c]) => pred(c)).reduce((t, [, x]) => t + x, 0) / 100;
  const ecarts = [];
  const verif = (nom, fec, liasse) => { if (Math.abs(fec - liasse) > 1) ecarts.push(`${nom} : FEC ${fec.toFixed(2)} €, liasse ${liasse} €`); };
  const charges242 = (c) => /^6/.test(c) && !/^635/.test(c) && !/^661/.test(c) && !/^681/.test(c);
  verif('Chiffre d\'affaires (case 218)', -s((c) => /^70/.test(c)), v.p218);
  verif('Autres produits (case 230)', -s((c) => /^75/.test(c)), v.p230);
  verif('Autres charges externes (case 242)', s(charges242), v.c242);
  verif('Impôts et taxes (case 244)', s((c) => /^635/.test(c)), v.c244);
  verif('Dotations aux amortissements (case 254)', s((c) => /^681/.test(c)), v.c254);
  verif('Charges financières (case 294)', s((c) => /^661/.test(c)), v.c294);
  verif('Immobilisations brutes', s((c) => /^21/.test(c)), v.brut_fin);
  verif('Amortissements cumulés', -s((c) => /^28/.test(c)), v.amo_fin);
  verif('Emprunt (case 156)', -s((c) => /^164/.test(c)), v.emp_fin);
  verif('Banque (case 084)', s((c) => /^512/.test(c)), v.clo.dispo);
  verif('Loyers à recevoir (case 068)', s((c) => /^411/.test(c)), v.clo.clients);
  verif('Dépôt de garantie', -s((c) => /^165/.test(c)), v.clo.depot);
  verif('Prélèvements de l\'exploitant', s((c) => /^108/.test(c)), v.prelev);
  return ecarts;
}
