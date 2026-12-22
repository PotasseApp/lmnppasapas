// Guide de dépôt (étape 7) : bonnes cases, montants du dossier, aucune valeur non échappée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { guideDepot } from '../js/depot.js';

function dossier() {
  const d = dossierVide(2026);
  d.bien.siret = '12345678900011';
  d.optionSuperSimplifiee = true;
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 700 });
  return d;
}

test('bénéfice : 5NA, 7a, option cochée, SIREN rappelé, date de 2027', () => {
  const d = dossier();
  const h = guideDepot(d, calculer(d));
  assert.match(h, /case <strong>5NA<\/strong>/);
  assert.match(h, /7a, bénéfice <strong>8\s400 €<\/strong>/);
  assert.match(h, /Option pour la comptabilité super simplifiée » : <strong>cocher<\/strong>/);
  assert.match(h, /<strong>123456789<\/strong>/);
  assert.match(h, /4 mai 2027/);
  assert.match(h, /Ne cochez pas la case 5NK/);
});

test('déficit : 5NY et 7b ; année sans date connue : règle générale', () => {
  const d = dossierVide(2027);
  d.journal.push({ id: 'x', date: '2027-03-01', libelle: 'Entretien', categorie: 'entretien', montant: 500 });
  const h = guideDepot(d, calculer(d));
  assert.match(h, /case <strong>5NY<\/strong>/);
  assert.match(h, /7b, déficit/);
  assert.match(h, /deuxième jour ouvré après le 1er mai 2028/);
});

test('les cases cochées sont reprises, et rien du dossier n\'entre sans échappement', () => {
  const d = dossier();
  d.bien.siret = '<img src=x>';
  d.liasseFaites['depot:espace'] = true;
  const h = guideDepot(d, calculer(d));
  assert.ok(!h.includes('<img'));
  assert.match(h, /data-liasse="depot:espace" checked/);
});

test('une seule partie ouverte au départ ; la suivante s\'ouvre quand la première est finie', () => {
  const d = dossier();
  const ouvertes = () => [...guideDepot(d, calculer(d)).matchAll(/<details class="depot-groupe"( open)?>/g)].map((m) => !!m[1]);
  assert.deepEqual(ouvertes(), [true, false, false]);
  d.liasseFaites['depot:espace'] = true;
  assert.deepEqual(ouvertes(), [false, true, false]);
});
