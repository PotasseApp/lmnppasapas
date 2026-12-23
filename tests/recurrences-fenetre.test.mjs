// Fenêtre d'une récurrence : modification contrôlée, création des lignes d'une seule récurrence, plusieurs logements.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dossierVide } from '../js/engine.js';
import { ajouterRecurrence, modifierRecurrence, generer } from '../js/recurrences.js';
import { normaliser } from '../js/store.js';

const FORMAT = 'lmnp-pas-a-pas';

const loyer = (x = {}) => ({ libelle: 'Loyer', categorie: 'loyers', frequence: 'mensuelle', debut: '2026-01-05', montant: '650', ...x });

test('modifier : mêmes contrôles qu\'à l\'ajout, numéro et lignes déjà créées gardés', () => {
  const d = dossierVide(2026);
  const { rec } = ajouterRecurrence(d, loyer());
  generer(d, '2026-03-31', { ecrire: true });
  assert.equal(modifierRecurrence(d, rec.id, loyer({ montant: '' })).ok, false);
  assert.equal(modifierRecurrence(d, rec.id, loyer({ libelle: '=1+1' })).ok, false);
  assert.equal(modifierRecurrence(d, 'R99', loyer()).ok, false);
  assert.equal(rec.montant, 650, 'refusé : rien ne change');
  assert.equal(modifierRecurrence(d, rec.id, loyer({ montant: '700', active: false, id: 'R50', jusqua: '2030-01-01' })).ok, true);
  assert.deepEqual([rec.id, rec.montant, rec.active, rec.jusqua], ['R1', 700, false, '2026-03-31']);
  assert.deepEqual(d.journal.map((l) => l.montant), [650, 650, 650]);
});

test('créer les lignes d\'une seule récurrence : les autres ne bougent pas, rien en double', () => {
  const d = dossierVide(2026);
  ajouterRecurrence(d, loyer());
  const { rec } = ajouterRecurrence(d, loyer({ libelle: 'Assurance', categorie: 'pno', frequence: 'annuelle', debut: '2026-02-01', montant: '90' }));
  const g = generer(d, '2026-12-31', { ecrire: true, seule: rec.id });
  assert.equal(g.total, 1);
  assert.deepEqual(d.recurrences.map((r) => r.jusqua), ['', '2026-12-31']);
  assert.equal(generer(d, '2026-12-31', { seule: rec.id, depuisDebut: true }).total, 0);
  d.journal = [];
  assert.equal(generer(d, '2026-12-31', { seule: rec.id }).total, 0);
  assert.equal(generer(d, '2026-12-31', { seule: rec.id, depuisDebut: true }).total, 1, 'ligne supprimée : retrouvée à la demande');
});

test('deux logements : deux loyers identiques le même jour sont deux lignes, chacune à son logement', () => {
  const d = dossierVide(2026);
  d.logements.push({ id: 'L2', adresse: '' });
  ajouterRecurrence(d, loyer({ logement: 'L1' })); ajouterRecurrence(d, loyer({ logement: 'L2' }));
  generer(d, '2026-01-31', { ecrire: true });
  assert.deepEqual(d.journal.map((l) => l.logement), ['L1', 'L2']);
  assert.equal(generer(d, '2026-01-31', { depuisDebut: true }).total, 0);
  const lu = normaliser(JSON.parse(JSON.stringify({ ...d, format: FORMAT, version: 1 })));
  assert.deepEqual(lu.recurrences.map((r) => r.logement), ['L1', 'L2']);
  d.recurrences[0].logement = 'inconnu';
  assert.ok(!('logement' in normaliser(JSON.parse(JSON.stringify({ ...d, format: FORMAT, version: 1 }))).recurrences[0]));
});
