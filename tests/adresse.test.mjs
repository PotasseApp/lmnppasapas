import test from 'node:test';
import assert from 'node:assert/strict';
import { assemblerAdresse, codePostalValide, decouperAdresse } from '../js/adresse.js';

test('adresse : trois cases, une seule ligne dans le dossier, aller et retour', () => {
  for (const [ligne, rue, cp, ville] of [
    ['12 rue des Lilas, 72000 Le Mans', '12 rue des Lilas', '72000', 'Le Mans'],
    ['12 rue des Lilas 72000 Le Mans', '12 rue des Lilas', '72000', 'Le Mans'],
    ['Bât. C, appt 214, 5 bis av. de Gaulle, 75014 Paris 14e', 'Bât. C, appt 214, 5 bis av. de Gaulle', '75014', 'Paris 14e'],
    ['Résidence 12345, 8 rue A, 20200 Bastia', 'Résidence 12345, 8 rue A', '20200', 'Bastia'],
    ['1 rue A, 35400 Saint-Malo', '1 rue A', '35400', 'Saint-Malo'],
    ['75001 Paris', '', '75001', 'Paris'], ['3 rue B', '3 rue B', '', ''], ['', '', '', ''], [null, '', '', ''],
  ]) {
    const A = decouperAdresse(ligne);
    assert.deepEqual(A, { rue, cp, ville }, ligne);
    assert.deepEqual(decouperAdresse(assemblerAdresse(A)), A, `aller-retour : ${ligne}`);
  }
  assert.equal(assemblerAdresse({ rue: ' 12  rue A, ', cp: '72000', ville: ' Le Mans ' }), '12 rue A, 72000 Le Mans');
  assert.ok(codePostalValide('') && codePostalValide('72 000') && codePostalValide('01000'));
  assert.ok(!codePostalValide('7200') && !codePostalValide('1000 BE'));
});
