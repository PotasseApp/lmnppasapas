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
  assert.ok(w.lignes.every((x) => x.remarque === 'Importé du relevé bancaire' && x.logement === 'L1'));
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
