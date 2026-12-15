// Saisies qui faussaient un chiffre sans prévenir (audit de reprise : J-2, J-3, J-7, G.3, G.4, G.20).
import test from 'node:test';
import assert from 'node:assert/strict';
import { lireNombre, pointDeMilliers } from '../js/ui.js';
import { normaliser } from '../js/store.js';
import { calculer, dossierVide } from '../js/engine.js';
import { generer } from '../js/recurrences.js';

test('montants à la française : milliers, décimales, refus des textes', () => {
  const cas = {
    '1550': 1550, '1 550': 1550, '1 550,50': 1550.5, '1 550,50 €': 1550.5, '1 550': 1550,
    '1.550': 1550, '276.500': 276500, '1.234.567': 1234567, '1.550,50': 1550.5, '1,550.50': 1550.5,
    '96,5': 96.5, '96.5': 96.5, '96.50': 96.5, '0,07': 0.07, '-12,5': -12.5, '−12,5': -12.5, '4.298,10': 4298.1, '': null, '   ': null,
  };
  for (const [s, v] of Object.entries(cas)) assert.equal(lireNombre(s), v, JSON.stringify(s));
  for (const s of ['deux cent', '128,37x', '1,2,3', '1.2.3', '12..5', 'abc', '1e5', '--3', '.', ',']) assert.equal(typeof lireNombre(s), 'string', s);
  assert.equal(pointDeMilliers('1.550'), true);
  assert.equal(pointDeMilliers('96.50'), false);
});

test('fichier : montants au format français lus juste, illisibles écartés (jamais comptés 0 en silence)', () => {
  const d = dossierVide(2026);
  d.reprise.alur = 'deux cent';
  d.reprise.capitaux = '123.456';
  d.emprunt.mois[0] = { capital: '495,15', interets: '128,37x', assurance: '20,96' };
  d.immos = [{ id: 'g', designation: 'Gros oeuvre', poste: 'constructions', miseEnService: '2023-10-30', valeur: '148.400', duree: 75, cumulDebut: '4.298,10' }];
  const n = normaliser(JSON.parse(JSON.stringify(d)));
  assert.equal(n.reprise.capitaux, 123456);
  assert.equal(n.reprise.alur, 0);
  assert.equal(n.emprunt.mois[0].capital, 495.15);
  assert.equal(n.emprunt.mois[0].interets, null);
  assert.equal(n.immos[0].valeur, 148400);
  assert.equal(n.immos[0].cumulDebut, 4298.1);
});

test('récurrence : changer le jour puis « Vider » ne crée pas 12 loyers de plus ; contrôle des doublons', () => {
  const d = dossierVide(2026);
  d.recurrences = [{ id: 'R1', active: true, libelle: 'Loyer', categorie: 'loyers', frequence: 'mensuelle', debut: '2026-01-05', fin: '', variable: false, montant: 650, justif: 'aucun', dates: '', lien: '', remarque: '', jusqua: '' }];
  generer(d, '2026-12-31', { ecrire: true }); // écrit lui-même dans le journal
  assert.equal(d.journal.filter((l) => l.categorie === 'loyers').length, 12);
  d.recurrences[0].debut = '2026-01-01';
  d.recurrences[0].jusqua = '';
  const b = generer(d, '2026-12-31', { ecrire: true });
  assert.equal(b.total, 0);
  assert.equal(d.journal.filter((l) => l.categorie === 'loyers').length, 12);
  // Saisie en double à la main : signalée
  d.journal.push({ id: 'x', date: '2026-03-20', libelle: 'Loyer mars', categorie: 'loyers', montant: 650, justificatif: '', remarque: '' });
  const c = calculer(d).controles.find((x) => x.titre === 'Deux loyers le même mois');
  assert.equal(c.niveau, 'verifier');
  assert.match(c.detail, /mars/);
});
