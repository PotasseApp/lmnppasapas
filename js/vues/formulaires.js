// Écran « La liasse en PDF » (étape 7) : la liasse au format des formulaires officiels, imprimable en PDF.
// Reproduit les 8 onglets « PDF … » du classeur (mêmes lignes, même ordre, mêmes cases,
// cases non servies grisées, zéro = case vide). Aucune valeur n'est recalculée ici : tout vient de
// ctx.resultat (js/engine.js), comme l'onglet Liasse du classeur lit l'onglet Calculs.
import { nomLoueur } from '../mots.js';
import { entete, esc } from '../ui.js';
import { etatDossier, exercice, arrondi } from '../engine.js';
import { CATEGORIES, POSTE_2033B } from '../categories.js';
import { regles } from '../millesimes/index.js';

// ---------------------------------------------------------------- formats

const nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (x) => (typeof x === 'number' ? x : Number(x));
/** Format du classeur « #,##0;-#,##0;"" » : zéro = case vide. */
const f0 = (x) => { const n = num(x); return Number.isFinite(n) && Math.round(n) !== 0 ? nf0.format(Math.round(n)).replace('-', '−') : ''; };
/** Format « #,##0.00;-#,##0.00;"" » (annexe 1, détail au centime). */
const f2 = (x) => { const n = num(x); return Number.isFinite(n) && Math.round(n * 100) !== 0 ? nf2.format(n).replace('-', '−') : ''; };
/** Format « #,##0;-#,##0;"-" » (annexe 2, limite de déduction). */
const fTiret = (x) => f0(x) || '-';
const dateFr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '');

// ---------------------------------------------------------------- cellules
// Une ligne = liste de cellules. La première cellule texte d'une ligne de données devient <th scope="row">.
const lib = (txt, opts = {}) => ({ t: 'lib', txt, ...opts });       // libellé de ligne
const cs = (txt) => ({ t: 'case', txt });                             // numéro de case
const val = (v, cle = '', fmt = f0) => ({ t: 'val', v, cle, fmt });   // montant (cle = case contrôlée, ex. "2033-B:218")
const txt = (s, opts = {}) => ({ t: 'txt', s, ...opts });             // texte libre (identification…)
const gris = (span = 1) => ({ t: 'gris', span });                      // case non servie
const vide = (span = 1) => ({ t: 'vide', span });                      // case servie mais sans montant

/** Ligne de titre de cadre (fond gris soutenu) : [texte, span] … rendue en <th scope="col">. */
const sec = (...cols) => ({ type: 'sec', cols });
/** Sous-titre sur toute la largeur. */
const sub = (texte) => ({ type: 'sub', texte });
/** Ligne de données (total = ligne de total, en gras sur fond clair). */
const row = (cells, { total = false, retrait = false } = {}) => ({ type: 'row', cells, total, retrait });
const blanc = () => ({ type: 'blanc' });
const note = (texte) => ({ type: 'note', texte });

// Aperçu avant paiement : les montants sont remplacés par des points, sauf dans le formulaire montré en exemple.
export const FORMULAIRE_EXEMPLE = '2033-C';
const CACHE = '•••';

function rendreCellule(c, premiere, masque) {
  const span = c.span && c.span > 1 ? ` colspan="${c.span}"` : '';
  switch (c.t) {
    case 'lib': return premiere ? `<th scope="row" class="lib${c.retrait ? ' retrait' : ''}"${span}>${esc(c.txt)}</th>` : `<td class="lib"${span}>${esc(c.txt)}</td>`;
    case 'case': return `<td class="cs">${esc(c.txt)}</td>`;
    case 'val': return `<td class="mt"${c.cle ? ` data-case="${esc(c.cle)}"` : ''}>${masque ? CACHE : esc(c.fmt(c.v))}</td>`;
    case 'txt': return `<td class="tx${c.centre ? ' centre' : ''}"${span}>${esc(c.s)}</td>`;
    case 'gris': return `<td class="gr"${span}><span class="sr-only">case non servie</span></td>`;
    default: return `<td class="vd"${span}></td>`;
  }
}

function rendreLigne(l, nbCol, masque) {
  switch (l.type) {
    case 'sec': return `<tr class="sec">${l.cols.map(([t, span], i) => `<th scope="col"${span > 1 ? ` colspan="${span}"` : ''}${i === 0 ? ' class="lib"' : ''}>${esc(t)}</th>`).join('')}</tr>`;
    case 'sub': return `<tr class="sub"><th scope="colgroup" colspan="${nbCol}">${esc(l.texte)}</th></tr>`;
    case 'blanc': return `<tr class="blanc" aria-hidden="true"><td colspan="${nbCol}"></td></tr>`;
    case 'note': return `<tr class="note-l"><td colspan="${nbCol}">${esc(l.texte)}</td></tr>`;
    default: return `<tr class="${l.total ? 'tot' : ''}${l.retrait ? ' retrait' : ''}">${l.cells.map((c, i) => rendreCellule(c, i === 0, masque)).join('')}</tr>`;
  }
}

// ---------------------------------------------------------------- formulaires
// Les lignes et les libellés reproduisent les formulaires ; les numéros de cases viennent du millésime de l'année
// du dossier (js/millesimes). Un formulaire dont les lignes changent se relit ici.

const MENTION = "Document de travail établi à partir de la comptabilité tenue dans LMNP pas à pas. La déclaration est souscrite en ligne dans l'espace professionnel impots.gouv.fr ; ce document en est la copie de contrôle et d'archive.";

/** Les 8 formulaires, dans l'ordre des onglets du classeur. */
function formulaires(ctx) {
  const d = ctx.dossier;
  const v = ctx.resultat.valeurs;
  const p = v.poste, pc = v.poste2033C;
  const pos = (x) => Math.max(0, x), neg = (x) => Math.max(0, -x);
  const bic = (x, c1, c2) => [cs(c1), val(pos(x), `2031:${c1}`), cs(c2), val(neg(x), `2031:${c2}`)];
  const RG = regles(d.annee);
  const L31 = RG.cases['2031'], KA = RG.cases['2033-A'].actif, KP = RG.cases['2033-A'].passif, KB = RG.cases['2033-B'];
  const KI = RG.cases['2033-C'].immobilisations, KM = RG.cases['2033-C'].amortissements, KH = RG.cases['2033-C'].horsService;
  const ligne7 = L31.bicNonProBenefice.replace(/[a-z]$/, '');

  // ---- 2031 + cadre I du 2031 bis
  const f2031 = {
    id: '2031', onglet: '2031', classe: 'f-2031', cols: 5,
    titre: "N° 2031-SD   —   IMPÔT SUR LE REVENU — BÉNÉFICES INDUSTRIELS ET COMMERCIAUX",
    sous: "Déclaration de résultat — régime simplifié d'imposition (art. 53 A et 302 septies A bis du CGI)",
    lignes: [
      sub('A — IDENTIFICATION'),
      row([lib('Activité exercée'), vide(), txt(d.bien.activite, { span: 3 })]),
      row([lib("Adresse du domicile de l'exploitant"), vide(), txt(d.bien.domicile, { span: 3 })]),
      row([lib('Service des impôts des entreprises'), vide(), txt(d.bien.sie, { span: 3 })]),
      blanc(),
      sec(["C — RÉCAPITULATION DES ÉLÉMENTS D'IMPOSITION", 1], ['Col. 1 — Bénéfice', 2], ['Col. 2 — Déficit', 2]),
      row([lib(`${L31.resultatFiscal}. Résultat fiscal (report des cases ${KB.rfApresBenefice} ou ${KB.rfApresDeficit} du 2033-B)`), ...bic(0, L31.resultatFiscal, L31.resultatFiscal)], { total: true }),
      row([lib(`${L31.revenusCapitaux}. Revenus de valeurs et capitaux mobiliers`), gris(), gris(), gris(), gris()]),
      row([lib(`${L31.total}. Total`), ...bic(0, L31.total, L31.total)]),
      row([lib(`${L31.beneficeImposable}. Bénéfice imposable ou déficit déductible`), ...bic(0, L31.beneficeImposable, L31.beneficeImposable)], { total: true }),
      note(`Lignes ${L31.resultatFiscal}, ${L31.total} et ${L31.beneficeImposable} à 0 : le résultat de la location meublée non professionnelle figure en ligne ${ligne7} (notice 2033-NOT-SD).`),
      row([lib(`${L31.plusValues}. Plus-values`), gris(), gris(), gris(), gris()]),
      row([lib(`${L31.exonerations}. Exonérations, abattements et crédits d'impôt`), gris(), gris(), gris(), gris()]),
      row([lib(`${ligne7}. dont BIC non professionnels (2031 bis)`), ...bic(v.rf, L31.bicNonProBenefice, L31.bicNonProDeficit)], { total: true }),
      row([lib(`${L31.comptaInformatisee}. Comptabilité informatisée`), vide(), txt('Oui'), vide(), txt('LMNP pas à pas')]),
      blanc(),
      sec(['N° 2031 bis-SD — CADRE I — BIC NON PROFESSIONNELS', 1], ['Bénéfice', 2], ['Déficit', 2]),
      row([lib('Autres locations meublées non professionnelles'), vide(), val(pos(v.rf), '2031 bis:I+'), vide(), val(neg(v.rf), '2031 bis:I-')]),
      row([lib(`Résultat avant imputation des déficits antérieurs (à reporter case ${L31.bicNonProBenefice} / ${L31.bicNonProDeficit})`), vide(), val(pos(v.rf)), vide(), val(neg(v.rf))], { total: true }),
    ],
  };

  // ---- 2033-A bilan simplifié
  const actifVide = (l, [c1, c2]) => row([lib(l), cs(c1), vide(), cs(c2), vide(), vide(), vide()]);
  // Actif circulant : même montant en colonnes 1 (brut) et 3 (net), comme le demande la notice.
  const circ = (l, cle) => { const [c1, c2] = KA[cle]; return row([lib(l), cs(c1), val(v.clo[cle], `2033-A:${c1}`), cs(c2), vide(), vide(), val(v.clo[cle], `net:${c1}`)]); };
  // controle : la case est comparée à la liasse (data-case « 2033-A:… ») ; sinon simple montant.
  const passif = (l, k, x, controle, total = false) => row([lib(l), gris(), gris(), gris(), gris(), cs(KP[k]), val(x, controle ? `2033-A:${KP[k]}` : '')], { total });
  const f2033A = {
    id: '2033-A', onglet: '2033-A', classe: 'f-2033a', cols: 7,
    titre: "N° 2033-A-SD   —   BILAN SIMPLIFIÉ",
    sous: 'Formulaire obligatoire (article 302 septies A bis du CGI)',
    lignes: [
      sec(['ACTIF', 1], ['Brut', 2], ['Amortissements — provisions', 2], ['Net', 2]),
      sub('Actif immobilisé'),
      actifVide('Immobilisations incorporelles — fonds commercial', KA.fondsCommercial),
      actifVide('Immobilisations incorporelles — autres', KA.incorporellesAutres),
      row([lib('Immobilisations corporelles'), cs(KA.corporelles[0]), val(v.brut_fin, `2033-A:${KA.corporelles[0]}`), cs(KA.corporelles[1]), val(v.amo_fin, `2033-A:${KA.corporelles[1]}`), vide(), val(v.imm_net, 'net:corporelles')]),
      actifVide('Immobilisations financières', KA.financieres),
      row([lib('Total I'), cs(KA.totalI[0]), val(v.brut_fin, `2033-A:${KA.totalI[0]}`), cs(KA.totalI[1]), val(v.amo_fin, `2033-A:${KA.totalI[1]}`), vide(), val(v.imm_net, 'net:I')], { total: true }),
      sub('Actif circulant'),
      actifVide('Stocks — matières premières, approvisionnements', KA.stocksMatieres),
      actifVide('Stocks — marchandises', KA.stocksMarchandises),
      actifVide('Avances et acomptes versés sur commandes', KA.avancesVersees),
      circ('Créances — clients et comptes rattachés', 'clients'),
      circ('Créances — autres', 'creances'),
      actifVide('Valeurs mobilières de placement', KA.valeursMobilieres),
      circ('Disponibilités', 'dispo'),
      circ("Charges constatées d'avance", 'cca'),
      row([lib('Total II'), cs(KA.totalII[0]), val(v.circ_fin, `2033-A:${KA.totalII[0]}`), cs(KA.totalII[1]), vide(), vide(), val(v.circ_fin, 'net:II')], { total: true }),
      row([lib('Total général (I + II)'), cs(KA.totalGeneral[0]), val(v.brut_fin + v.circ_fin, `2033-A:${KA.totalGeneral[0]}`), cs(KA.totalGeneral[1]), val(v.amo_fin, `2033-A:${KA.totalGeneral[1]}`), vide(), val(v.actif, 'net:actif')], { total: true }),
      blanc(),
      sec(['PASSIF', 1], ['', 2], ['', 2], ['Exercice N', 2]),
      sub('Capitaux propres'),
      passif('Capital social ou individuel', 'capital', v.cap120, true),
      passif('Écarts de réévaluation', 'ecartsReevaluation', 0),
      passif('Réserve légale', 'reserveLegale', 0),
      passif('Réserves réglementées', 'reservesReglementees', 0),
      passif('Autres réserves', 'autresReserves', 0),
      passif('Report à nouveau', 'reportANouveau', 0),
      passif("Résultat de l'exercice", 'resultat', v.r310, true),
      passif('Provisions réglementées', 'provisionsReglementees', 0),
      passif('Total I', 'totalI', v.cap142, true, true),
      passif('Provisions pour risques et charges — Total II', 'provisionsRisques', 0, false, true),
      sub('Dettes'),
      passif('Emprunts et dettes assimilées (dont dépôt de garantie reçu)', 'emprunts', v.emp_fin + v.clo.depot, true),
      passif('Avances et acomptes reçus sur commandes en cours', 'avancesRecues', 0),
      passif('Fournisseurs et comptes rattachés', 'fournisseurs', v.clo.fournisseurs, true),
      passif('Dettes fiscales et sociales', 'dettesFiscales', 0),
      passif("Comptes courants d'associés", 'comptesCourants', 0),
      passif('Autres dettes', 'autresDettes', v.clo.autresDettes, true),
      passif("Produits constatés d'avance", 'pca', v.clo.pca, true),
      passif('Total III', 'totalIII', v.emp_fin + v.dettes_fin, true, true),
      passif('Total général (I + II + III)', 'totalGeneral', v.passif, true, true),
      sub('Renvois'),
      passif("Dont dettes à plus d'un an", 'dettesPlusUnAn', v.dette_lt ?? 0, true),
      passif('Coût de revient des immobilisations acquises ou créées', 'acquisitions', v.acq, true),
      passif('Prix de vente hors TVA des immobilisations cédées', 'cessions', 0),
    ],
  };

  // ---- 2033-B compte de résultat simplifié
  const b = (l, k, x, opts = {}) => { const c = KB[k]; return row([lib(l, { retrait: opts.retrait }), cs(c), val(x, x === undefined ? '' : `2033-B:${c}`)], opts); };
  const f2033B = {
    id: '2033-B', onglet: '2033-B', classe: 'f-3col', cols: 3,
    titre: "N° 2033-B-SD   —   COMPTE DE RÉSULTAT SIMPLIFIÉ DE L'EXERCICE (en liste)",
    sous: 'Formulaire obligatoire (article 302 septies A bis du CGI)',
    lignes: [
      row([lib("Formulaire déposé au titre de l'impôt sur le revenu"), cs(KB.impotRevenu), txt('X')]),
      sec(['A — RÉSULTAT COMPTABLE', 1], ['Exercice N', 2]),
      sub("Produits d'exploitation"),
      b('Ventes de marchandises', 'ventesMarchandises'),
      b('Production vendue — biens', 'productionBiens'),
      b('Production vendue — services', 'productionServices', v.p218),
      b('Production stockée', 'productionStockee'),
      b('Production immobilisée', 'productionImmobilisee'),
      b("Subventions d'exploitation reçues", 'subventions'),
      b('Autres produits', 'autresProduits', v.p230),
      b("Total des produits d'exploitation hors TVA (I)", 'totalProduits', v.p232, { total: true }),
      sub("Charges d'exploitation"),
      b('Achats de marchandises', 'achatsMarchandises'),
      b('Variation de stock (marchandises)', 'variationStockMarchandises'),
      b('Achats de matières premières et autres approvisionnements', 'achatsMatieres'),
      b('Variation de stock (matières premières et approvisionnements)', 'variationStockMatieres'),
      b('Autres charges externes', 'chargesExternes', v.c242),
      b('Impôts, taxes et versements assimilés', 'impots', v.c244),
      b('dont cotisation foncière des entreprises', 'dontCfe', v.c243, { retrait: true }),
      b('Rémunérations du personnel', 'remunerations'),
      b('Cotisations sociales', 'cotisationsSociales'),
      b('Dotations aux amortissements', 'dotations', v.c254),
      b('Dotations aux dépréciations', 'dotationsDepreciations'),
      b('Autres charges', 'autresCharges'),
      b("Total des charges d'exploitation (II)", 'totalCharges', v.c264, { total: true }),
      b("1 — RÉSULTAT D'EXPLOITATION (I − II)", 'resultatExploitation', v.r270, { total: true }),
      b('Produits financiers (III)', 'produitsFinanciers'),
      b('Produits exceptionnels (IV)', 'produitsExceptionnels'),
      b('Charges financières (V)', 'chargesFinancieres', v.c294),
      b('Charges exceptionnelles (VI)', 'chargesExceptionnelles'),
      b('Impôt sur les bénéfices (VII)', 'impotBenefices'),
      b('2 — BÉNÉFICE OU PERTE : produits (I + III + IV) − charges (II + V + VI + VII)', 'resultat', v.r310, { total: true }),
      blanc(),
      sec(['B — RÉSULTAT FISCAL', 1], ['Exercice N', 2]),
      b('Bénéfice comptable (col. 1)', 'beneficeComptable', pos(v.r310)),
      b('Déficit comptable (col. 2)', 'deficitComptable', neg(v.r310)),
      sub('Réintégrations'),
      b('Rémunérations et avantages personnels non déductibles', 'remunerationsNonDeductibles'),
      b('Amortissements excédentaires et autres amortissements non déductibles', 'amortissementsNonDeductibles', v.r318),
      b('Provisions non déductibles', 'provisionsNonDeductibles'),
      b('Impôts et taxes non déductibles', 'impotsNonDeductibles'),
      b(v.rf < 0 ? 'Divers à réintégrer — fonds ALUR, charges non déductibles, déficit LMNP non soumis aux CS' : 'Divers à réintégrer — fonds de travaux ALUR, charges non déductibles', 'diversAReintegrer', v.c330),
      sub('Déductions'),
      b(v.rf > 0 ? 'Divers à déduire — amortissements reportés, fonds ALUR utilisé, résultat LMNP non soumis aux CS' : 'Divers à déduire — amortissements reportés (art. 39 C) et fonds ALUR utilisé', 'diversADeduire', v.c350),
      sub('Résultat fiscal'),
      b('Résultat fiscal avant imputation des déficits antérieurs — bénéfice (col. 1)', 'rfAvantBenefice', 0, { total: true }),
      b('Résultat fiscal avant imputation des déficits antérieurs — déficit (col. 2)', 'rfAvantDeficit', 0, { total: true }),
      b('Résultat fiscal après imputation des déficits — bénéfice (col. 1)', 'rfApresBenefice', 0, { total: true }),
      b('Résultat fiscal après imputation des déficits — déficit (col. 2)', 'rfApresDeficit', 0, { total: true }),
    ],
  };

  // ---- 2033-C immobilisations et amortissements
  const c4 = (l, codes, xs = [], prefixe = '') => row([lib(l), ...codes.flatMap((c, i) => [cs(c), val(xs[i], xs[i] === undefined ? '' : `2033-C:${c}`)])], { total: prefixe === 'tot' });
  // k : ligne du millésime (KI / KM) ; servi : poste calculé par le moteur (terrains, constructions, autres), sinon ligne vide.
  const imm = (l, k, servi) => c4(l, KI[k], servi ? [pc[k].brutDeb, pc[k].aug, p[k].dim || undefined, p[k].brutFin] : []);
  const amo = (l, k, servi) => c4(l, KM[k], servi ? [pc[k].amoDeb, pc[k].dot, p[k].dimAmo || undefined, p[k].amoFin] : []);
  const f2033C = {
    id: '2033-C', onglet: '2033-C', classe: 'f-2033c', cols: 9,
    titre: 'N° 2033-C-SD   —   IMMOBILISATIONS — AMORTISSEMENTS — PLUS-VALUES — MOINS-VALUES',
    sous: 'Formulaire obligatoire (article 302 septies A bis du CGI)',
    lignes: [
      sec(['I — IMMOBILISATIONS', 1], ["Valeur brute au début de l'exercice", 2], ['Augmentations', 2], ['Diminutions', 2], ["Valeur brute à la fin de l'exercice", 2]),
      imm('Immobilisations incorporelles — fonds commercial', 'fondsCommercial'),
      imm('Immobilisations incorporelles — autres', 'incorporellesAutres'),
      imm('Terrains', 'terrains', true),
      imm('Constructions', 'constructions', true),
      imm('Installations techniques, matériel et outillage', 'installationsTechniques'),
      imm('Installations générales, agencements, aménagements', 'installationsGenerales'),
      imm('Matériel de transport', 'transport'),
      imm('Autres immobilisations corporelles', 'autres', true),
      imm('Immobilisations financières', 'financieres'),
      c4('TOTAL', KI.total, [v.c2033.brut_deb, v.c2033.acq, v.dim || undefined, v.brut_fin], 'tot'),
      blanc(),
      sec(['II — AMORTISSEMENTS', 1], ["Amortissements au début de l'exercice", 2], ["Augmentations : dotations de l'exercice", 2], ['Diminutions', 2], ["Amortissements à la fin de l'exercice", 2]),
      amo('Immobilisations incorporelles — autres', 'incorporellesAutres'),
      amo('Terrains', 'terrains'),
      amo('Constructions', 'constructions', true),
      amo('Installations techniques, matériel et outillage', 'installationsTechniques'),
      amo('Installations générales, agencements, aménagements', 'installationsGenerales'),
      amo('Matériel de transport', 'transport'),
      amo('Autres immobilisations corporelles', 'autres', true),
      c4('TOTAL', KM.total, [v.c2033.amo_deb, v.c2033.dot, v.dimAmo || undefined, v.amo_fin], 'tot'),
      blanc(),
      ...(v.dim ? [
        sub('III — IMMOBILISATIONS MISES HORS SERVICE (biens jetés ou donnés, totalement amortis, sans prix)'),
        row([lib("Total — valeur d'actif / amortissements / valeur résiduelle / prix de cession"), cs(KH.valeurActif), val(v.dim, `2033-C:${KH.valeurActif}`), cs(KH.amortissements), val(v.dimAmo, `2033-C:${KH.amortissements}`), cs(KH.valeurResiduelle), val(v.dim - v.dimAmo, `2033-C:${KH.valeurResiduelle}`), cs(KH.prixCession), val(0, `2033-C:${KH.prixCession}`)]),
        note('Plus ou moins-value : néant.'),
      ] : [sub("III — PLUS-VALUES, MOINS-VALUES : néant (aucune cession dans l'exercice)")]),
    ],
  };

  // ---- 2033-D à G
  const neant = (l, s) => row([lib(l), vide(), txt(s)]);
  const f2033D = {
    id: '2033-D', onglet: '2033-D à G', classe: 'f-3col', cols: 3,
    titre: 'N° 2033-D à 2033-G-SD   —   PROVISIONS, DÉFICITS, EFFECTIFS, CAPITAL, FILIALES',
    sous: "Formulaires obligatoires (article 302 septies A bis du CGI et article 38 de l'annexe III)",
    lignes: [
      sec(['N° 2033-D-SD', 1], ['Exercice N', 2]),
      neant('I — Provisions et amortissements dérogatoires', 'Néant'),
      neant("II — Déficits reportables (cadre réservé aux sociétés soumises à l'impôt sur les sociétés)", 'Sans objet'),
      row([lib("III — Divers : montant des prélèvements personnels de l'exploitant"), cs(RG.cases['2033-D'].prelevements), val(Math.max(0, v.prelev), `2033-D:${RG.cases['2033-D'].prelevements}`)]),
      blanc(),
      sec(['N° 2033-E-SD — EFFECTIFS ET VALEUR AJOUTÉE', 1], ['Exercice N', 2]),
      neant(`Tableau dû au-delà de ${RG.seuilsTexte.tableau2033E} de chiffre d'affaires`, v.p232 > RG.seuils.tableau2033E ? 'À remplir' : 'Néant'),
      blanc(),
      sec(['N° 2033-F-SD et 2033-G-SD', 1], ['Exercice N', 2]),
      neant('Composition du capital social (2033-F) — entreprise individuelle', 'Non concerné'),
      neant('Filiales et participations (2033-G) — entreprise individuelle', 'Non concerné'),
    ],
  };

  // ---- Annexe 1 : formation du résultat
  const detail = (ligne) => CATEGORIES.filter((c) => c.ligne === ligne).map((c) => row([lib(c.label), vide(), val(v.totCat[c.id], '', f2)]));
  const a3 = (l, c, x, cle, total = true) => row([lib(l), c ? cs(c) : vide(), val(x, cle)], { total });
  // Une ligne du compte de résultat : sous-titre, détail par catégorie, total arrondi (= case de la liasse).
  const kc = (ligne) => KB[POSTE_2033B[ligne]];
  const fA1 = {
    id: 'annexe-1', onglet: 'Annexe 1', classe: 'f-3col', cols: 3,
    titre: 'ANNEXE 1   —   FORMATION DU RÉSULTAT ET SUIVIS',
    sous: 'Détail des montants portés dans la liasse',
    lignes: [
      sec(['A — Produits et charges par nature (au centime ; totaux arrondis = cases de la liasse)', 1], ['Montant', 2]),
      sub(`Production vendue — services — case ${kc(218)}`),
      ...detail(218),
      ...(v.varProduits ? [row([lib("Loyers à recevoir et perçus d'avance : variation de l'année"), vide(), val(v.varProduits, '', f2)])] : []),
      a3(`Total arrondi — case ${kc(218)}`, kc(218), v.p218, `2033-B:${kc(218)}`),
      sub(`Autres produits — case ${kc(230)}`),
      ...detail(230),
      a3(`Total arrondi — case ${kc(230)}`, kc(230), v.p230, `2033-B:${kc(230)}`),
      sub(`Autres charges externes — case ${kc(242)}`),
      ...detail(242),
      row([lib('Assurance emprunteur'), vide(), val(v.assurance, '', f2)]),
      ...(v.varCharges ? [row([lib("Factures à payer et charges payées d'avance : variation de l'année"), vide(), val(v.varCharges, '', f2)])] : []),
      a3(`Total arrondi — case ${kc(242)}`, kc(242), v.c242, `2033-B:${kc(242)}`),
      sub(`Impôts, taxes et versements assimilés — case ${kc(244)}`),
      ...detail(244),
      a3(`Total arrondi — case ${kc(244)}`, kc(244), v.c244, `2033-B:${kc(244)}`),
      a3('Dotations aux amortissements', KB.dotations, v.c254, `2033-B:${KB.dotations}`),
      a3("Intérêts d'emprunt", KB.chargesFinancieres, v.c294, `2033-B:${KB.chargesFinancieres}`),
      a3('Résultat comptable', KB.resultat, v.r310, `2033-B:${KB.resultat}`),
      blanc(),
      sec(['B — Passage du résultat comptable au résultat fiscal', 1], ['Montant', 2]),
      a3('Résultat comptable', KB.resultat, v.r310, `2033-B:${KB.resultat}`, false),
      a3('+ Amortissements non déduits (art. 39 C)', KB.amortissementsNonDeductibles, v.r318, `2033-B:${KB.amortissementsNonDeductibles}`, false),
      a3('+ Fonds de travaux ALUR et charges non déductibles', KB.diversAReintegrer, v.r330, `suivi:${KB.diversAReintegrer}`, false),
      a3('− Amortissements reportés imputés et fonds ALUR utilisé', KB.diversADeduire, v.d350, `suivi:${KB.diversADeduire}`, false),
      a3('Résultat fiscal', '', v.rf, 'rf'),
      a3('Déficits LMNP antérieurs restant à reporter après cet exercice', '', v.def_fin, '', false),
    ],
  };

  // ---- Annexe 2 : suivis
  const R = d.reprise, F = d.foyer;
  const autres = F.autresRevenus === null || F.autresRevenus === '' ? null : Number(F.autresRevenus);
  const lmp = v.lmp;
  const fA2 = {
    id: 'annexe-2', onglet: 'Annexe 2', classe: 'f-3col', cols: 3,
    titre: 'ANNEXE 2   —   SUIVIS : AMORTISSEMENTS REPORTÉS, EMPRUNT, CAPITAUX, STATUT',
    sous: 'Détail des montants portés dans la liasse',
    lignes: [
      sec(['A — Limitation des amortissements (article 39 C II du CGI) — état de suivi', 1], ['Montant', 2]),
      a3('Loyers acquis', '', v.p218, '', false),
      a3('Charges afférentes au bien, hors amortissements', '', v.plaf_ch, '', false),
      row([lib('Limite de déduction des amortissements'), vide(), val(Math.max(0, v.plaf), '', fTiret)], { total: true }),
      a3('Amortissements non déduits au titre des exercices antérieurs', '', Number(R.ard) || 0, '', false),
      a3("Amortissements de l'exercice", '', v.c254, '', false),
      a3("Amortissements de l'exercice non déduits", '', v.r318, '', false),
      a3('Imputation des amortissements non déduits antérieurement', '', v.ard_use, '', false),
      a3('Amortissements restant à déduire sur les exercices ultérieurs', '', v.ard_fin, ''),
      blanc(),
      sec(["B — Emprunt et compte de l'exploitant", 1], ['Montant', 2]),
      a3('Capital restant dû au 1er janvier', '', v.emprunt_ouv, '', false),
      ...(v.nouveauPret ? [a3("Emprunt débloqué dans l'exercice", '', arrondi(v.nouveauPret), '', false)] : []),
      a3("Capital remboursé dans l'exercice", '', arrondi(v.capRemb), '', false),
      a3(v.caution.exces > 1 ? 'Capital restant dû au 31 décembre (caution éventuelle comprise)' : 'Capital restant dû au 31 décembre (hors dépôt de garantie)', '', v.emp_fin, 'suivi:crd'),
      a3('Capitaux propres au 1er janvier', '', Number(R.capitaux) || 0, '', false),
      a3("Prélèvements nets de l'exploitant (− si apport)", '', v.prelev, '', false),
      a3("Résultat de l'exercice", KP.resultat, v.r310, `2033-A:${KP.resultat}`, false),
      a3('Capitaux propres au 31 décembre', KP.totalI, v.cap142, `2033-A:${KP.totalI}`),
      blanc(),
      sec(['C — Statut du loueur (article 155 IV du CGI)', 1], ['Montant', 2]),
      a3("Recettes de location meublée de l'année", '', v.recettes, '', false),
      ...(arrondi(v.recettes12) !== v.recettes ? [a3("Recettes ramenées à 12 mois (logement acheté dans l'année)", '', arrondi(v.recettes12), '', false)] : []),
      a3('Seuil de recettes', '', RG.seuils.lmp, '', false),
      a3("Autres revenus d'activité du foyer fiscal", '', autres ?? 0, '', false),
      row([lib('Statut'), vide(), txt(lmp ? 'LMP — à vérifier' : 'LMNP')], { total: true }),
      blanc(),
      sec(['D — Suivis pluriannuels', 1], ['Montant', 2]),
      a3("Fonds travaux ALUR réintégré, cumul au 31 décembre (à déduire à l'utilisation du fonds)", '', v.alur_fin, '', false),
      a3("Amortissements de l'immeuble admis en déduction dans l'exercice", '', v.pv_ex, '', false),
      a3("Amortissements de l'immeuble admis en déduction, cumul (plus-value future)", '', v.pv_fin, ''),
    ],
  };

  // ---- Annexe 3 : tableau des immobilisations (30 lignes comme le classeur, plus si nécessaire)
  const biens = ctx.resultat.immos.filter((i) => num(i.valeur));
  const lignesBiens = biens.map((i) => row([lib(i.designation || ''), txt(dateFr(i.miseEnService), { centre: true }), val(i.valeur), txt(num(i.duree) ? String(Math.round(num(i.duree))) : '', { centre: true }), val(i.cumulDebut), val(i.dotation), val(i.cumulFin), val(i.valeurNette)]));
  while (lignesBiens.length < 30) lignesBiens.push(row([lib(''), vide(), vide(), vide(), vide(), vide(), vide(), vide()]));
  const fA3 = {
    id: 'annexe-3', onglet: 'Annexe 3', classe: 'f-a3', cols: 8,
    titre: 'ANNEXE 3   —   TABLEAU DES IMMOBILISATIONS ET DES AMORTISSEMENTS',
    sous: 'Détail par bien — amortissement linéaire, prorata en jours sur 360',
    lignes: [
      sec(['Désignation', 1], ['Mise en service', 1], ['Valeur brute', 1], ['Durée (ans)', 1], ['Amort. au 1er janvier', 1], ["Dotation de l'exercice", 1], ['Amort. au 31 décembre', 1], ['Valeur nette', 1]),
      ...lignesBiens,
      row([lib('TOTAL (= cases de la liasse)'), vide(), val(v.brut_fin, `suivi:${KI.total[3]}`), vide(), val(v.amo_deb, `suivi:${KM.total[0]}`), val(v.c254, `suivi:${KM.total[1]}`), val(v.amo_fin, `2033-C:${KM.total[3]}`), val(v.imm_net, 'suivi:net-immos')], { total: true }),
      blanc(),
      note('Le cumul des amortissements déduits est à conserver : en cas de vente, il est réintégré dans le calcul de la plus-value (loi de finances pour 2025).'),
    ],
  };

  return [f2031, f2033A, f2033B, f2033C, f2033D, fA1, fA2, fA3];
}

// ---------------------------------------------------------------- rendu

let actif = '2031';

function feuille(f, d, brouillon, verrouille) {
  const masque = verrouille && f.id !== FORMULAIRE_EXEMPLE;
  const ident = [
    ["Désignation de l'entreprise", nomLoueur(d.bien)],
    ["Adresse de l'entreprise", d.bien.adresse],
    ['SIRET', d.bien.siret],
    ['Exercice', (() => { const ex = exercice(d); return `du ${ex.ouvert} au ${ex.clos}  (durée : ${ex.mois} mois${ex.moisPrec === null ? ', premier exercice' : `, exercice précédent : ${ex.moisPrec} mois`})`; })()],
  ];
  return `<section class="feuille ${f.classe}${f.id === actif ? ' active' : ''}" id="feuille-${esc(f.id)}" aria-labelledby="titre-${esc(f.id)}"${f.id === actif ? '' : ' hidden'}>
    ${verrouille ? '<p class="filigrane apercu" aria-hidden="true">APERÇU</p>' : brouillon ? '<p class="filigrane" aria-hidden="true">BROUILLON</p>' : ''}
    <h2 class="f-titre" id="titre-${esc(f.id)}">${esc(f.titre)}${brouillon ? ' <span class="f-brouillon">— BROUILLON</span>' : ''}</h2>
    <p class="f-sous">${esc(f.sous)}</p>
    <dl class="f-ident">${ident.map(([k, x]) => `<div><dt>${esc(k)} :</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>
    <table class="f-table">
      <caption class="sr-only">${esc(f.onglet)} — exercice ${esc(d.annee)}</caption>
      <colgroup>${Array.from({ length: f.cols }, (_, i) => `<col class="k${i + 1}">`).join('')}</colgroup>
      <tbody>${f.lignes.map((l) => rendreLigne(l, f.cols, masque)).join('')}</tbody>
    </table>
    <p class="f-mention">${esc(MENTION)}</p>
  </section>`;
}

/** Titre proposé comme nom de fichier par le navigateur pendant l'impression. */
function titreImpression(ctx) {
  const brouillon = etatDossier(ctx.resultat.controles) === 'bloquant' || !(ctx.dossier.journal || []).length;   // Journal vide = brouillon
  return `Liasse LMNP ${ctx.dossier.annee}${brouillon ? ' - BROUILLON' : ''}`;
}

let titreAvant = null;
function avantImpression(ctx) {
  if (!document.querySelector('.m-formulaires')) return;
  if (titreAvant === null) titreAvant = document.title;
  document.title = titreImpression(ctx);
}
function apresImpression() {
  if (titreAvant !== null) { document.title = titreAvant; titreAvant = null; }
  document.querySelector('.m-formulaires')?.classList.remove('imprimer-seul');
}

function imprimer(ctx, seul) {
  if (ctx.acces && !ctx.acces.ouvert) return;
  const racine = document.querySelector('.m-formulaires');
  if (!racine) return;
  racine.classList.toggle('imprimer-seul', !!seul);
  avantImpression(ctx);
  window.print();
  // Chrome bloque pendant la boîte d'impression ; Firefox et Safari préviennent par « afterprint ».
  setTimeout(apresImpression, 0);
}

export default {
  id: 'formulaires',
  titre: "La liasse en PDF",
  sous: "la liasse au format officiel",
  icone: '▤',
  rendre(ctx) {
    const d = ctx.dossier;
    const brouillon = etatDossier(ctx.resultat.controles) === 'bloquant' || !(ctx.dossier.journal || []).length;   // Journal vide = brouillon
    const forms = formulaires(ctx);
    if (!forms.some((f) => f.id === actif)) actif = forms[0].id;
    const courant = forms.find((f) => f.id === actif);
    const verrouille = ctx.acces ? !ctx.acces.ouvert : false;
    return `<div class="m-formulaires">
      <div class="ecran-seul">
        ${entete('Étape 7', 'La liasse en PDF', "La liasse présentée comme les formulaires officiels : 2031, 2033-A à G et trois annexes. Imprimez-la ou enregistrez-la en PDF pour garder une copie de contrôle et d'archive. La déclaration elle-même se fait en ligne, à l'étape 7.")}
        ${brouillon ? `<div class="etat bloquant" role="alert"><span>${(ctx.dossier.journal || []).length ? "Il reste des alertes à l'étape 6 : les formulaires sont marqués « BROUILLON » tant qu'elles ne sont pas corrigées." : "Le journal de l'étape 5 est vide : les formulaires restent marqués « BROUILLON » tant que les recettes et les dépenses ne sont pas saisies."}</span>
          ${(ctx.dossier.journal || []).length ? '<button type="button" class="bouton petit" data-etape="6">Voir les vérifications</button>' : '<button type="button" class="bouton petit" data-etape="5">Aller à l\'étape 5</button>'}</div>` : ''}
        ${verrouille ? ctx.blocDeblocage() : `<div class="f-barre">
          <button type="button" class="bouton plein" data-action="formulairesToutImprimer">Tout imprimer / enregistrer en PDF</button>
          <button type="button" class="bouton" data-action="formulairesImprimerUn">Imprimer seulement le ${esc(courant.onglet)}</button>
        </div>
        <p class="note">Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF », format A4 portrait. Un formulaire par page.</p>`}
        <div class="f-onglets" role="tablist" aria-label="Formulaires">${forms.map((f) => `<button type="button" role="tab" id="onglet-${esc(f.id)}" aria-controls="feuille-${esc(f.id)}" aria-selected="${f.id === actif}" tabindex="${f.id === actif ? 0 : -1}" data-action="formulairesOnglet" data-form="${esc(f.id)}">${esc(f.onglet)}</button>`).join('')}</div>
      </div>
      <div class="feuilles${brouillon ? ' brouillon' : ''}">${forms.map((f) => feuille(f, d, brouillon, verrouille)).join('')}</div>
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>À quoi servent ces formulaires ?</h3><p>Ils reprennent la liasse case par case, dans la présentation des formulaires officiels. Une case vide vaut zéro ; une case grisée n'existe pas pour cette ligne.</p></div>
      <div class="encart"><h3>Annexes</h3><p>Les trois annexes détaillent la formation du résultat, l'état de suivi des amortissements non déduits (art. 39 C) et le tableau des biens amortis. Gardez-les avec vos justificatifs.</p></div>`;
  },
  actions: {
    formulairesOnglet(b, ctx) {
      actif = b.dataset.form;
      ctx.rendre();
      document.getElementById('onglet-' + actif)?.focus();
    },
    formulairesToutImprimer(b, ctx) { imprimer(ctx, false); },
    formulairesImprimerUn(b, ctx) { imprimer(ctx, true); },
  },
  init(ctx) {
    // Impression par le menu du navigateur (Ctrl+P) : même nom de fichier que par le bouton.
    window.addEventListener('beforeprint', () => avantImpression(ctx));
    window.addEventListener('afterprint', apresImpression);
    // Flèches gauche/droite dans la liste d'onglets (motif ARIA « tabs »).
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || !t.closest('.m-formulaires .f-onglets') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const tabs = [...document.querySelectorAll('.m-formulaires .f-onglets [role="tab"]')];
      const i = tabs.indexOf(t);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      tabs[j].click();
    });
  },
};
