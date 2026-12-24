// Import du relevé bancaire : lecture des formats courants, rapprochement, rien d'importé en silence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dossierVide } from '../js/engine.js';
import { lireReleve, analyserReleve, lignesAEcrire, decoderFichier } from '../js/releve.js';

function dossier() {
  const d = dossierVide(2026);
  d.gestion.loyerHC = 650; d.gestion.charges = 50;
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 90.5, assurance: 10 };
  d.journal.push({ id: 'j1', date: '2026-01-05', libelle: 'Loyer janvier', categorie: 'loyers', montant: 650 },
    { id: 'j2', date: '2026-01-05', libelle: 'Charges janvier', categorie: 'charges_refact', montant: 50 },
    { id: 'j3', date: '2026-02-12', libelle: 'EDF', categorie: 'energie', montant: 45.2 });
  return d;
}

const statut = (a, n) => a.lignes.find((o) => o.n === n);

test('CSV à colonnes Débit / Crédit, avec en-tête de banque et ligne de solde', () => {
  const t = [
    'Téléchargement du 16/12/2026;;;',
    'Solde au 15/12/2026;;;1 234,56 €',
    '',
    'Date;Libellé;Débit euros;Crédit euros',
    '05/01/2026;VIR SEPA MARTIN LOYER JANVIER;;700,00',
    '12/02/2026;PRLV SEPA EDF;45,20;',
    '05/03/2026;VIR SEPA MARTIN LOYER MARS;;700,00',
    '31/03/2026;PRLV SEPA ECHEANCE PRET IMMO;400,50;',
    '15/04/2026;PRLV SEPA FREE MOBILE;19,99;',
    '20/04/2026;CB LEROY MERLIN;612,00;',
    '28/12/2025;PRLV SEPA EDF;45,20;',
  ].join('\n');
  const l = lireReleve(t);
  assert.equal(l.erreur, undefined);
  assert.equal(l.ops.length, 7);
  const a = analyserReleve(l, dossier());
  assert.equal(statut(a, 5).statut, 'deja');            // loyer + charges du 05/01 déjà saisis
  assert.equal(statut(a, 6).statut, 'deja');            // EDF déjà saisi
  assert.equal(statut(a, 7).categorie, 'loyers+charges'); // proposé en deux lignes (réglages du bail)
  assert.equal(statut(a, 8).statut, 'emprunt');         // = échéance de l'étape 4
  assert.equal(statut(a, 9).categorie, 'internet');
  assert.equal(statut(a, 10).categorie, '');            // à classer
  assert.match(statut(a, 10).note, /500/);
  assert.equal(statut(a, 11).statut, 'hors');
});

test('écriture : choix obligatoire pour chaque nouvelle opération, loyer + charges en deux lignes, montants positifs', () => {
  const d = dossier();
  const t = 'Date;Libellé;Débit;Crédit\n05/03/2026;VIR LOYER;;700,00\n15/04/2026;FREE MOBILE;19,99;\n20/04/2026;CB LEROY MERLIN;612,00;';
  const a = analyserReleve(lireReleve(t), d);
  let w = lignesAEcrire(a, {}, d, 'L1');
  assert.equal(w.ok, false);
  assert.match(w.erreurs.join(' '), /20\/04\/2026.*choisissez une catégorie/);
  w = lignesAEcrire(a, { 4: 'achat_amortissable' }, d, 'L1');
  assert.equal(w.ok, true);
  assert.deepEqual(w.lignes.map((x) => [x.categorie, x.montant]), [['loyers', 650], ['charges_refact', 50], ['internet', 19.99], ['achat_amortissable', 612]]);
  assert.ok(w.lignes.every((x) => x.remarque.startsWith('Importé du relevé bancaire : ') && x.logement === 'L1'));
  // « Ne pas importer » (dépense personnelle).
  w = lignesAEcrire(a, { 4: 'ignorer' }, d, 'L1');
  assert.equal(w.lignes.length, 3);
});

test('format Boursorama (montant signé, date de valeur, solde) : bonnes colonnes', () => {
  const t = 'dateOp;dateVal;label;category;categoryParent;supplierFound;amount;accountNum;accountLabel;accountbalance\n'
    + '2026-02-12;2026-02-13;"PRLV SEPA EDF";"Energie";"Logement";"edf";-45,20;00012345;"Compte";1000,00\n'
    + '2026-06-05;2026-06-05;"VIR SEPA MARTIN";"Virements";"Revenus";"";700,00;00012345;"Compte";1700,00';
  const l = lireReleve(t);
  assert.equal(l.ops.length, 2);
  assert.deepEqual(l.ops.map((o) => [o.date, o.montant]), [['2026-02-12', -45.2], ['2026-06-05', 700]]);
  const a = analyserReleve(l, dossier());
  assert.equal(a.lignes[0].statut, 'deja');
});

test('format Société Générale (montant de l\'opération, devise)', () => {
  const t = "Date de l'opération;Libellé;Détail de l'écriture;Montant de l'opération;Devise\n15/11/2026;CFE;PRLV DGFIP CFE 2026;-264,00;EUR\n01/10/2026;TAXE FONCIERE;PRLV DGFIP TAXE FONCIERE;-1 522,00;EUR";
  const l = lireReleve(t);
  assert.deepEqual(l.ops.map((o) => o.montant), [-264, -1522]);
  const a = analyserReleve(l, dossier());
  assert.deepEqual(a.lignes.map((o) => o.categorie), ['cfe', 'taxe_fonciere']);
});

test('OFX : opérations lues', () => {
  const t = '<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>\n<STMTTRN>\n<TRNTYPE>DEBIT\n<DTPOSTED>20260415\n<TRNAMT>-19.99\n<FITID>1\n<NAME>FREE MOBILE\n</STMTTRN>\n<STMTTRN>\n<TRNTYPE>CREDIT\n<DTPOSTED>20260505120000\n<TRNAMT>700.00\n<FITID>2\n<NAME>VIR MARTIN\n<MEMO>LOYER MAI\n</STMTTRN>\n</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>';
  const l = lireReleve(t);
  assert.deepEqual(l.ops.map((o) => [o.date, o.montant, o.libelle]), [['2026-04-15', -19.99, 'FREE MOBILE'], ['2026-05-05', 700, 'VIR MARTIN LOYER MAI']]);
});

test('relevés qui se chevauchent : le doublon est signalé et non importé', () => {
  const t = 'Date;Libellé;Montant\n15/04/2026;FREE MOBILE;-19,99\n15/04/2026;FREE MOBILE;-19,99';
  const a = analyserReleve(lireReleve(t), dossier());
  assert.equal(a.lignes[1].statut, 'doublon');
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /double/.test(c.texte)));
  assert.equal(lignesAEcrire(a, {}, dossier(), 'L1').lignes.length, 1);
});

test('une ligne illisible de l\'année bloque ; échéance d\'emprunt différente de l\'étape 4 : signalée', () => {
  const t = 'Date;Libellé;Montant\n15/04/2026;FREE MOBILE;abc\n30/04/2026;ECHEANCE PRET;-555,00';
  const a = analyserReleve(lireReleve(t), dossier());
  assert.ok(a.constats.some((c) => c.niveau === 'erreur' && /illisible/.test(c.texte)));
  assert.equal(a.lignes[1].statut, 'emprunt');
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /étape 4/.test(c.texte)));
});

test('plusieurs logements : le logement doit être choisi', () => {
  const d = dossier(); d.logements = [{ id: 'L1', adresse: 'A' }, { id: 'L2', adresse: 'B' }];
  const a = analyserReleve(lireReleve('Date;Libellé;Montant\n15/04/2026;FREE;-19,99'), d);
  assert.match(lignesAEcrire(a, {}, d, '').erreurs.join(' '), /logement/);
  assert.equal(lignesAEcrire(a, {}, d, 'L2').lignes[0].logement, 'L2');
});

test('un crédit classé en dépense est un avoir (montant négatif), signalé ; jamais pour un achat amortissable', () => {
  const d = dossier();
  const a = analyserReleve(lireReleve('Date;Libellé;Montant\n15/04/2026;REMBOURSEMENT EDF;30,00'), d);
  const w = lignesAEcrire(a, { 2: 'energie' }, d, 'L1');
  assert.deepEqual([w.lignes[0].montant, w.lignes[0].sensContraire], [-30, true]);
  assert.equal(lignesAEcrire(a, { 2: 'achat_amortissable' }, d, 'L1').ok, false);
});

test('fichier en Windows-1252 (exports des banques) : accents lus', () => {
  const octets = new Uint8Array([0x44, 0xe9, 0x62, 0x69, 0x74]); // « Débit » en Windows-1252
  assert.equal(decoderFichier(octets), 'Débit');
  assert.equal(decoderFichier(new TextEncoder().encode('Crédit')), 'Crédit');
});

test('texte vide, sans opération, trop long : erreur claire', () => {
  assert.match(lireReleve('').erreur, /Rien/);
  assert.match(lireReleve('Bonjour\nrien ici').erreur, /Aucune opération/);
  assert.match(lireReleve('x'.repeat(2000001)).erreur, /trop long/);
});

// ---- Revue contradictoire : rien ne doit disparaître ni changer de sens en silence.
const lire = (t, d = dossier()) => analyserReleve(lireReleve(t), d);
const cat = (a) => a.lignes.map((o) => [o.libelle, o.montant, o.statut, o.categorie]);

test('« report », « total », « solde » dans un libellé : l\'opération est gardée (ou signalée), jamais perdue', () => {
  const a = lire(['Date;Libellé;Débit;Crédit', '05/01/2026;VIR REPORT LOYER;;700,00', '12/02/2026;PRLV TOTAL ENERGIES;45,20;', '15/03/2026;SOLDE FACTURE EDF;120,00;', '20/03/2026;PRLV CUMUL PNO;15,00;'].join('\n'), dossierVide(2026));
  assert.equal(a.lignes.length, 4);
  assert.deepEqual(a.lignes.map((o) => o.statut), ['nouvelle', 'nouvelle', 'resume', 'nouvelle']);
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /Solde/.test(c.texte)));
});

test('collage de texte : l\'année d\'un libellé n\'est pas prise pour un montant ni pour un signe', () => {
  const a = lire('05/01/2026 VIR LOYER 01/2026 +700,00\n06/01/2026 PRLV EDF 45,20');
  assert.equal(a.lignes[0].montant, 700);
  assert.equal(a.lignes[0].libelle, 'VIR LOYER 01/2026');
  assert.equal(a.lignes[1].montant, 45.2);
  assert.ok(a.constats.some((c) => /sans signe/.test(c.texte)));
});

test('« échéance » d\'une taxe ou d\'une assurance n\'est pas un prêt ; un appel de syndic égal à l\'échéance non plus', () => {
  const d = dossier();
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 400, interets: 90, assurance: 10 };
  const a = lire(['Date;Libellé;Montant', '15/01/2026;PRLV DGFIP TAXE FONCIERE ECHEANCE 01;-120,00', '15/02/2026;PRLV AXA ECHEANCE PNO;-15,00', '05/03/2026;PRLV FONCIA SYNDIC APPEL T1;-500,00', '05/04/2026;PRLV ECHEANCE PRET;-500,00'].join('\n'), d);
  assert.deepEqual(cat(a).map((x) => x[3] || x[2]), ['taxe_fonciere', 'pno', 'copro', 'emprunt']);
  assert.match(a.lignes[2].note, /Même montant que l'échéance/);
});

test('une échéance d\'emprunt peut être importée si l\'utilisateur lui choisit une catégorie', () => {
  const a = lire('Date;Libellé;Montant\n31/03/2026;PRLV ECHEANCE PRET;-400,50');
  assert.equal(a.lignes[0].statut, 'emprunt');
  assert.equal(lignesAEcrire(a, {}, dossier(), '').lignes.length, 0);
  assert.equal(lignesAEcrire(a, { 2: 'banque' }, dossier(), '').lignes.length, 1);
});

test('dépôt de garantie égal au loyer : proposé en dépôt, pas en loyer ; restitution aussi', () => {
  const a = lire('Date;Libellé;Montant\n01/09/2026;VIR DEPOT DE GARANTIE MARTIN;650,00\n01/09/2026;VIR CAUTION MARTIN;700,00\n02/09/2026;REMBOURSEMENT CAUTION LOCATAIRE;-700,00');
  assert.deepEqual(a.lignes.map((o) => o.categorie), ['depot_garantie', 'depot_garantie', 'depot_garantie']);
  const w = lignesAEcrire(a, {}, dossier(), '');
  assert.deepEqual(w.lignes.map((x) => [x.montant, !!x.sensContraire]), [[650, false], [700, false], [-700, false]]);
});

test('montant sans signe et colonne « Sens » : le débit reste un débit', () => {
  const a = lire('Date;Libellé;Montant;Sens\n12/02/2026;PRLV EDF;45,20;D\n05/03/2026;VIR LOYER;700,00;C');
  assert.deepEqual(a.lignes.map((o) => o.montant), [-45.2, 700]);
});

test('montants tous positifs sans sens : signalé', () => {
  const a = lire('Date;Libellé;Montant\n12/02/2026;PRLV EDF;45,20\n13/03/2026;PRLV FREE;19,99\n14/04/2026;PRLV SFR;20,00');
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /crédits/.test(c.texte)));
});

test('sans ligne de titres : colonnes devinées, et c\'est dit', () => {
  const a = lire('12/02/2026;PRLV EDF;;45,20\n05/03/2026;VIR LOYER MARS;700,00;');
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /devinées/.test(c.texte)));
});

test('date avec heure (Revolut, Qonto) lue ; date impossible refusée', () => {
  assert.equal(lireReleve('Date;Description;Amount\n2026-02-12 10:11:12;EDF;-45.20').ops[0].date, '2026-02-12');
  assert.equal(lireReleve('Date;Libellé;Montant\n12-02-2026 10:11:12;EDF;-45,20').ops[0].date, '2026-02-12');
  assert.ok(lireReleve('Date;Libellé;Montant\n31/02/2026;EDF;-45,20').erreur);
});

test('rapprochement : la ligne de la bonne catégorie d\'abord ; une autre catégorie est signalée ; pas le fonds ALUR', () => {
  const d = dossier();
  d.journal.push({ id: 'e1', date: '2026-04-10', libelle: 'Ménage', categorie: 'entretien', montant: 19.99 },
    { id: 'i1', date: '2026-04-14', libelle: 'Box', categorie: 'internet', montant: 19.99 },
    { id: 'al', date: '2026-06-05', libelle: 'ALUR utilisé', categorie: 'alur_utilise', montant: 250 });
  const a = lire('Date;Libellé;Montant\n15/04/2026;PRLV FREE MOBILE;-19,99\n16/04/2026;PRLV FREE MOBILE B;-19,99\n05/06/2026;PRLV SYNDIC APPEL;-250,00', d);
  assert.deepEqual(a.lignes[0].rapprochee, ['i1']);
  assert.ok(a.lignes[1].douteux);
  assert.equal(a.lignes[2].statut, 'nouvelle');
});

test('ligne du journal sans montant à côté : signalée', () => {
  const d = dossier();
  d.journal.push({ id: 'v', date: '2026-03-12', libelle: 'EDF', categorie: 'energie', montant: null });
  const a = lire('Date;Libellé;Montant\n12/03/2026;PRLV EDF;-47,10', d);
  assert.ok(a.lignes[0].ligneVide);
  assert.ok(a.constats.some((c) => /sans montant/.test(c.texte)));
});

test('colonne « Numéro d\'opération » ignorée ; deux colonnes de libellé réunies ; date d\'opération préférée', () => {
  const L = lireReleve('Date comptable;Numéro d\'opération;Libellé;Date opération;Débit;Crédit;Détail\n13/02/2026;0012345;PRLV SEPA EDF;12/02/2026;-45,20;;FACTURE 02\n');
  assert.equal(L.ops[0].libelle, 'PRLV SEPA EDF FACTURE 02');
  assert.equal(L.ops[0].date, '2026-02-12');
});

test('libellé sur deux lignes : la suite est rattachée', () => {
  const L = lireReleve('Date;Libellé;Montant\n05/01/2026;VIR SEPA MARTIN;700,00\n;LOYER JANVIER;\n06/01/2026;PRLV EDF;-45,20');
  assert.equal(L.ops[0].libelle, 'VIR SEPA MARTIN LOYER JANVIER');
  assert.equal(L.ops.length, 2);
});

test('OFX : montants signés ou avec séparateur de milliers, entités, plusieurs comptes signalés', () => {
  const t = '<OFX><BANKACCTFROM><ACCTID>111</BANKACCTFROM><STMTTRN><DTPOSTED>20260105<TRNAMT>+700.00<NAME>VIR M &amp; MME MARTIN</STMTTRN>'
    + '<BANKACCTFROM><ACCTID>222</BANKACCTFROM><STMTTRN><DTPOSTED>20260106<TRNAMT>-1,234.56<NAME>TRAVAUX</STMTTRN></OFX>';
  const L = lireReleve(t);
  assert.deepEqual(L.ops.map((o) => o.montant), [700, -1234.56]);
  assert.equal(L.ops[0].libelle, 'VIR M & MME MARTIN');
  assert.ok(analyserReleve(L, dossier()).constats.some((c) => /2 comptes/.test(c.texte)));
});

test('fichier UTF-16 (avec BOM) lu', () => {
  const s = 'Date;Libellé;Montant\n05/01/2026;LOYER;700,00';
  const b = new Uint8Array(2 + s.length * 2); b[0] = 0xff; b[1] = 0xfe;
  for (let i = 0; i < s.length; i++) { b[2 + 2 * i] = s.charCodeAt(i) & 0xff; b[3 + 2 * i] = s.charCodeAt(i) >> 8; }
  assert.equal(decoderFichier(b), s);
});

test('nom de personne « Orange » : pas une facture internet', () => {
  const a = lire('Date;Libellé;Montant\n01/03/2026;VIR M ORANGE PIERRE REMBOURSEMENT;-50,00\n02/03/2026;PRLV ORANGE SA;-30,00');
  assert.deepEqual(a.lignes.map((o) => o.categorie), ['', 'internet']);
});

// ---- Seconde revue (22/12) : régressions et cas silencieux restants.
test('titres « Recettes ; Dépenses » : sens correct ; titres de montants inconnus : devinés, et c\'est dit', () => {
  const a = lire('Date;Libellé;Recettes;Dépenses\n05/03/2026;VIR LOYER;700,00;\n12/04/2026;PRLV EDF;;45,20', dossierVide(2026));
  assert.deepEqual(a.lignes.map((o) => o.montant), [700, -45.2]);
  const b = lire('Date;Libellé;Plus;Moins\n05/03/2026;VIR LOYER;700,00;\n12/04/2026;PRLV EDF;;45,20', dossierVide(2026));
  assert.ok(b.constats.some((c) => c.niveau === 'avertissement' && /devinées/.test(c.texte)));
});

test('une colonne de tirets, de C ou « Type » ne change jamais le signe d\'un montant déjà signé', () => {
  for (const [titre, x, y] of [['Commentaire', '-', '-'], ['Statut', 'C', 'C'], ['Type', 'Virement', 'Prélèvement'], ['Sens', 'D', 'D']]) {
    const a = lire(`Date;Libellé;Montant;${titre}\n05/03/2026;VIR LOYER;700,00;${x}\n12/04/2026;PRLV EDF;-45,20;${y}`, dossierVide(2026));
    assert.deepEqual(a.lignes.map((o) => o.montant), [700, -45.2], titre);
  }
});

test('« Montant EUR » préféré au montant en devise', () => {
  const L = lireReleve('Date;Libellé;Montant en devise;Devise;Montant EUR\n12/02/2026;ACHAT;-50,00;USD;-45,20');
  assert.equal(L.ops[0].montant, -45.2);
});

test('ligne sans date ou au montant illisible : signalée, pas sautée', () => {
  for (const l of [';PRLV TOTAL ENERGIES;-45,20', '05/02;PRLV EDF;12,00-']) {
    const a = lire(`Date;Libellé;Montant\n05/01/2026;LOYER;700,00\n${l}\n06/01/2026;EDF;-3,00`);
    assert.ok(a.constats.some((c) => c.niveau === 'erreur' && /illisible/.test(c.texte)), l);
  }
  assert.equal(lireReleve('<STMTTRN><DTPOSTED>20260231<TRNAMT>-45.20<NAME>EDF').ops[0].date, null);
});

test('collage « APPT 3 700,00 » : montant signalé à vérifier', () => {
  const a = lire('05/03/2026 VIR LOYER APPT 3 700,00', dossierVide(2026));
  assert.match(a.lignes[0].note, /Montant à vérifier/);
  assert.ok(a.constats.some((c) => c.niveau === 'avertissement' && /milliers/.test(c.texte)));
});

test('relire un relevé déjà importé (doublon et ligne de solde compris) n\'ajoute rien', () => {
  const t = 'Date;Libellé;Montant\n05/01/2026;VIR CAF;250,00\n05/01/2026;VIR CAF;250,00\n06/02/2026;SOLDE FACTURE PLOMBIER;-120,00';
  const d = dossierVide(2026); const choix = { 3: 'loyers', 4: 'entretien' };
  const w = lignesAEcrire(analyserReleve(lireReleve(t), d), choix, d, d.logements?.[0]?.id || '');
  assert.equal(w.lignes.length, 3);
  d.journal.push(...w.lignes.map((x, i) => ({ id: 'i' + i, ...x })));
  assert.equal(lignesAEcrire(analyserReleve(lireReleve(t), d), choix, d, d.logements?.[0]?.id || '').lignes.length, 0);
});

test('pied de page après la dernière opération : sans effet sur la catégorie proposée', () => {
  const a = lire('Date;Libellé;Montant\n12/03/2026;CHQ 123;-45,20\n;Votre agence vous remercie;', dossierVide(2026));
  assert.equal(a.lignes[0].categorie, '');
});

test('rapprochement douteux : importable si l\'utilisateur choisit une catégorie', () => {
  const d = dossierVide(2026);
  d.journal.push({ id: 'e', date: '2026-04-10', libelle: 'Ménage', categorie: 'entretien', montant: 19.99 });
  const a = lire('Date;Libellé;Montant\n15/04/2026;PRLV FREE MOBILE;-19,99', d);
  assert.ok(a.lignes[0].douteux);
  assert.equal(lignesAEcrire(a, {}, d, d.logements?.[0]?.id || '').lignes.length, 0);
  assert.equal(lignesAEcrire(a, { 2: 'internet' }, d, d.logements?.[0]?.id || '').lignes.length, 1);
});
