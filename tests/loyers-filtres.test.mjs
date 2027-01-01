import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerLoyersAnnee, moisACreer } from '../js/loyers.js';
import { filtrerJournal, nettoyerFiltres, filtresActifs, trierJournal } from '../js/filtres.js';

let k = 0; const uid = () => 'id' + (++k);
const dossier = (journal = []) => ({ annee: 2026, journal });

test('loyers : 12 mois et charges, sans doublon', () => {
  const d = dossier([{ id: 'x', date: '2026-03-05', categorie: 'loyers', montant: 600, libelle: 'Loyer mars' }]);
  assert.equal(moisACreer(d), 11);
  const n = creerLoyersAnnee(d, { hc: 610, ch: 50, jour: 5, debut: 1, uid });
  assert.equal(n, 11);
  assert.equal(d.journal.filter((l) => l.categorie === 'loyers').length, 12);
  assert.equal(d.journal.filter((l) => l.categorie === 'charges_refact').length, 11);
  assert.equal(creerLoyersAnnee(d, { hc: 610, uid }), 0);
});

test('loyers : mois de début, jour borné, montant refusé', () => {
  const d = dossier();
  assert.equal(creerLoyersAnnee(d, { hc: 500, jour: 31, debut: 10, uid }), 3);
  assert.deepEqual(d.journal.map((l) => l.date), ['2026-10-28', '2026-11-28', '2026-12-28']);
  assert.throws(() => creerLoyersAnnee(d, { hc: -1, uid }));
  assert.throws(() => creerLoyersAnnee(d, { hc: NaN, uid }));
});

test('filtres : type, mois, justificatif, recherche sans accents', () => {
  const j = [
    { id: 1, date: '2026-01-05', categorie: 'loyers', libelle: 'Loyer janvier', justificatif: '' },
    { id: 2, date: '2026-09-15', categorie: 'taxe_fonciere', libelle: 'Taxe foncière', justificatif: 'avis.pdf' },
    { id: 3, date: '2026-09-20', categorie: 'achat_amortissable', libelle: 'Canapé', justificatif: 'Sans justificatif (récurrence)' },
  ];
  assert.deepEqual(filtrerJournal(j, { type: 'recettes' }).map((l) => l.id), [1]);
  assert.deepEqual(filtrerJournal(j, { type: 'depenses' }).map((l) => l.id), [2]);
  assert.deepEqual(filtrerJournal(j, { type: 'amortissable' }).map((l) => l.id), [3]);
  assert.deepEqual(filtrerJournal(j, { mois: '09' }).map((l) => l.id), [2, 3]);
  assert.deepEqual(filtrerJournal(j, { justif: 'avec' }).map((l) => l.id), [2]);
  assert.deepEqual(filtrerJournal(j, { justif: 'sans' }).map((l) => l.id), [1, 3]);
  assert.deepEqual(filtrerJournal(j, { texte: 'FONCIERE' }).map((l) => l.id), [2]);
});

test('filtres : valeurs inattendues ignorées', () => {
  assert.deepEqual(nettoyerFiltres({ type: '__proto__', mois: '13', justif: '<x>', texte: 'a'.repeat(500) }), { texte: 'a'.repeat(100), type: '', mois: '', justif: '', postes: [], min: '', max: '', revoir: '', tri: '' });
  assert.equal(filtresActifs({}), false);
  assert.equal(filtresActifs({ mois: '02' }), true);
});

test('filtres : postes, montant, à revoir ; tri par colonne, vides à la fin', () => {
  const j = [
    { id: 1, date: '2026-03-05', categorie: 'loyers', libelle: 'Loyer mars', montant: 800 },
    { id: 2, date: '2026-01-12', categorie: 'energie', libelle: 'EDF', montant: 45.9, aRevoir: true },
    { id: 3, date: '2026-02-01', categorie: 'copro', libelle: 'appel syndic', montant: 310 },
    { id: 4, date: '', categorie: 'copro', libelle: 'Écran', montant: null },
  ];
  assert.deepEqual(filtrerJournal(j, { postes: ['Copropriété'] }, (l) => ({ copro: 'Copropriété' })[l.categorie] || 'Autre').map((l) => l.id), [3, 4]);
  assert.deepEqual(filtrerJournal(j, { min: '100', max: '500,5' }).map((l) => l.id), [3]);
  assert.deepEqual(filtrerJournal(j, { revoir: 'oui' }).map((l) => l.id), [2]);
  assert.deepEqual(trierJournal(j, 'libelle').map((l) => l.id), [3, 4, 2, 1]);   // sans accents : appel, Écran, EDF, Loyer
  assert.deepEqual(trierJournal(j, '-montant').map((l) => l.id), [1, 3, 2, 4]);
  assert.deepEqual(trierJournal(j, 'date').map((l) => l.id), [2, 3, 1, 4]);
  assert.equal(filtresActifs({ tri: '-montant' }), false);
  assert.equal(filtresActifs({ postes: ['x'] }), true);
  assert.deepEqual(nettoyerFiltres({ min: 'abc', tri: 'constructor', postes: 'x' }), { texte: '', type: '', mois: '', justif: '', postes: [], min: '', max: '', revoir: '', tri: '' });
});

test('salutation : bonjour le jour, bonsoir le soir, et un mot de saison quelques jours par an', async () => {
  const { salutation, paques } = await import('../js/salutation.js');
  const le = (a, m, j, h = 9) => salutation(new Date(a, m - 1, j, h));
  assert.deepEqual([9, 17, 18, 2].map((h) => le(2026, 10, 5, h)), ['Bonjour', 'Bonjour', 'Bonsoir', 'Bonsoir']);
  assert.deepEqual([2024, 2025, 2026, 2027, 2038].map(paques), [[3, 31], [4, 20], [4, 5], [3, 28], [4, 25]]);
  assert.deepEqual([le(2027, 3, 28), le(2027, 3, 29), le(2027, 3, 30), le(2024, 4, 1)], ['Joyeuses Pâques', 'Joyeuses Pâques', 'Bonjour', 'Joyeuses Pâques']);
  assert.deepEqual([[12, 19], [12, 23], [12, 24], [12, 26], [12, 31], [1, 1], [1, 15], [1, 16], [7, 14], [9, 1]].map(([m, j]) => le(2026, m, j)),
    ['Bonjour', 'Bonnes fêtes', 'Joyeux Noël', 'Joyeux Noël', 'Bonnes fêtes', 'Bonne année', 'Bonne année', 'Bonjour', 'Bon 14 juillet', 'Bonne rentrée']);
});

test('loyer de décembre N-1 payé en janvier : le loyer de janvier est quand même créé (mois concerné)', () => {
  const d = dossier();
  d.journal.push({ id: 'x', date: '2026-01-05', mois: '2025-12', libelle: 'Loyer de décembre', categorie: 'loyers', montant: 700 });
  assert.equal(moisACreer(d), 12);
  let i = 0;
  assert.equal(creerLoyersAnnee(d, { hc: 700, uid: () => `n${i++}` }), 12);
  assert.ok(d.journal.some((l) => l.id !== 'x' && l.date === '2026-01-05'));
});
