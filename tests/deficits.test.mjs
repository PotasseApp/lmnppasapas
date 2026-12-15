// Déficits LMNP par année d'origine (10 ans, les plus anciens d'abord). Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { imputerDeficits, nettoyerDeficits, utilisable } from '../js/deficits.js';

test('utilisable : 10 années suivantes, pas l’année elle-même', () => {
  assert.equal(utilisable(2016, 2026), true);
  assert.equal(utilisable(2015, 2026), false);
  assert.equal(utilisable(2026, 2026), false);
  assert.equal(utilisable(2025, 2026), true);
});

test('nettoyage : années invalides, montants nuls, doublons regroupés, tri', () => {
  const l = nettoyerDeficits([{ annee: 2020, montant: 100 }, { annee: '2018', montant: '50.5' }, { annee: 2020, montant: 10 }, { annee: 2030, montant: 5 }, { annee: 2019, montant: 0 }, { annee: 'x', montant: 3 }, null], 2026);
  assert.deepEqual(l, [{ annee: 2018, montant: 51 }, { annee: 2020, montant: 110 }]);
});

test('bénéfice : les plus anciens d’abord, puis report des restes', () => {
  const r = imputerDeficits([{ annee: 2020, montant: 1000 }, { annee: 2017, montant: 500 }, { annee: 2023, montant: 2000 }], 2026, 1800);
  assert.deepEqual(r.lignes.map((l) => [l.annee, l.impute, l.reste]), [[2017, 500, 0], [2020, 1000, 0], [2023, 300, 1700]]);
  assert.equal(r.impute, 1800);
  assert.deepEqual(r.fin, [{ annee: 2023, montant: 1700 }]);
});

test('déficit périmé : ignoré, et signalé', () => {
  const r = imputerDeficits([{ annee: 2014, montant: 900 }, { annee: 2016, montant: 100 }], 2026, 5000);
  assert.deepEqual(r.perimes, [{ annee: 2014, montant: 900 }]);
  assert.equal(r.impute, 100);
});

test('reste qui expire à la fin de l’année : perdu, pas reporté', () => {
  const r = imputerDeficits([{ annee: 2016, montant: 1000 }], 2026, 300);
  assert.equal(r.impute, 300);
  assert.equal(r.perdusFinAnnee, 700);
  assert.deepEqual(r.fin, []);
});

test('déficit de l’année : ajouté à la liste pour 10 ans', () => {
  const r = imputerDeficits([{ annee: 2024, montant: 100 }], 2026, -2500.4);
  assert.equal(r.impute, 0);
  assert.deepEqual(r.fin, [{ annee: 2024, montant: 100 }, { annee: 2026, montant: 2500.4 }]);
});

test('déficits en euros entiers (cases de la 2042-C-PRO)', () => {
  const r = imputerDeficits(nettoyerDeficits([{ annee: 2020, montant: 100.37 }, { annee: 2021, montant: 0.5 }, { annee: 2022, montant: 0.49 }], 2026), 2026, 50);
  assert.deepEqual(r.utilisables.map((l) => l.montant), [100, 1]);
  assert.equal(r.impute, 50);
  assert.deepEqual(r.fin, [{ annee: 2020, montant: 50 }, { annee: 2021, montant: 1 }]);
});
