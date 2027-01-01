// Relecture du 01/01/2027 : lectures fausses en silence trouvées dans le correctif des relevés (35 formats), une fois corrigées.
// Fichiers inventés : noms, comptes et montants fictifs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lireReleve, analyserReleve } from '../js/releve.js';
import { ecriture, montantCase } from '../js/releve-csv.js';
import { dossierVide } from '../js/engine.js';

const L = (...l) => l.join('\n');
const alertes = (lu) => analyserReleve(lu, dossierVide(2026)).constats.filter((c) => ['erreur', 'avertissement'].includes(c.niveau)).map((c) => c.texte).join(' ');

test('tableau : « 650.000 » (trois chiffres après le point, rien d\'autre) n\'est pas lu 650 000 €', () => {
  for (const sep of [';', ',']) {
    const lu = lireReleve(L(['Date', 'Libellé', 'Montant'].join(sep), ['05/03/2026', 'LOYER FICTIF', '650.000'].join(sep), ['12/03/2026', 'ENERGIE FICTIVE', '-45.200'].join(sep)));
    assert.deepEqual(lu.ops.map((o) => o.montant), [null, null]);
    assert.match(alertes(lu), /illisible/);
  }
  assert.equal(ecriture(['650.000', '-45.200']), 'doute');
  assert.equal(montantCase('1.250', 'doute'), null);
  assert.equal(montantCase('1.250', 'en'), null);      // colonne à point : « 1.250 » parmi des « 45.20 », un et quart ou mille deux cent cinquante
  assert.equal(montantCase('1.250', 'fr'), 1250);      // colonne à virgule : le point sépare les milliers
  assert.equal(montantCase('651.000000', 'en'), 651);  // Trade Republic : six décimales
});
test('tableau : des milliers à point dans une colonne à virgule restent lus', () => {
  const lu = lireReleve(L('Date;Libellé;Débit;Crédit', '05/03/2026;LOYER FICTIF;;1.250', '12/03/2026;ENERGIE FICTIVE;45,20;'));
  assert.deepEqual(lu.ops.map((o) => o.montant), [1250, -45.2]);
});

test('OFX : montants à trois décimales ou illisibles refusés, pas multipliés par mille', () => {
  const ofx = (m) => lireReleve(`<OFX><STMTTRN><DTPOSTED>20260305<TRNAMT>${m}<NAME>LOYER FICTIF</STMTTRN></OFX>`).ops[0].montant;
  for (const m of ['1.250', '-1.250', '650.000', '45.2.1', '45.205', '12abc']) assert.equal(ofx(m), null, m);
  for (const [m, v] of [['-45,20', -45.2], ['1.234,56', 1234.56], ['1,234.56', 1234.56], ['1234.5', 1234.5], ['+650.00', 650], ['45.2000', 45.2], ['−12,00', -12]]) assert.equal(ofx(m), v, m);
});
test('OFX : deux comptes, dont un en dollars : refusé', () => {
  const lu = lireReleve('<OFX><STMTRS><CURDEF>EUR<ACCTID>0001<STMTTRN><DTPOSTED>20260305<TRNAMT>650.00<NAME>LOYER FICTIF</STMTTRN></STMTRS>'
    + '<STMTRS><CURDEF>USD<ACCTID>0002<STMTTRN><DTPOSTED>20260306<TRNAMT>-100.00<NAME>MAGASIN FICTIF</STMTTRN></STMTRS></OFX>');
  assert.match(alertes(lu), /USD/);
  assert.equal(analyserReleve(lu, dossierVide(2026)).constats.some((c) => c.niveau === 'erreur' && /USD/.test(c.texte)), true);
});

test('QIF : plusieurs comptes dans un même fichier (Money, Quicken) : dit', () => {
  const qif = L('!Option:AutoSwitch', '!Account', 'NCompte fictif', 'TBank', '^', 'NLivret fictif', 'TBank', '^', '!Clear:AutoSwitch',
    '!Account', 'NCompte fictif', 'TBank', '^', '!Type:Bank', 'D05/03/2026', 'T650.00', 'PLOYER FICTIF', '^',
    '!Account', 'NLivret fictif', 'TBank', '^', '!Type:Bank', 'D06/03/2026', 'T-200.00', 'PVIREMENT INTERNE', '^');
  const lu = lireReleve(qif);
  assert.deepEqual(lu.ops.map((o) => o.montant), [650, -200]);
  assert.equal(lu.plusieursComptes, 2);
  assert.match(alertes(lu), /2 comptes/);
  // Un seul compte : rien à dire.
  assert.equal(lireReleve('!Account\nNCompte fictif\nTBank\n^\n!Type:Bank\nD25/03/2026\nT650.00\nPLOYER\n^').plusieursComptes, undefined);
});
