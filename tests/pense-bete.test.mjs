// Pense-bête : lecture du fichier, lignes rattachées, rappel à l'étape 6, année suivante.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliserPenseBete, lignesDuPoste, restants, penseBeteAnneeSuivante, EXEMPLES, nouvelId, PENSE_BETE_MAX } from '../js/pense-bete.js';
import { dossierVide, calculer } from '../js/engine.js';
import { normaliser } from '../js/store.js';
import { construireAnneeSuivante } from '../js/annee.js';
import { CAT } from '../js/categories.js';

test('lecture du fichier : textes nettoyés, identifiants uniques, catégorie inconnue retirée, taille limitée', () => {
  const d = dossierVide(2026);
  const L = normaliserPenseBete([{ id: 'B1', texte: '  Taxe\n foncière ', poste: 'taxe_fonciere', fait: true }, { id: 'B1', texte: 'Doublon', poste: 'inconnue' }, { texte: 'x'.repeat(500) }, null, 'texte'], d);
  assert.equal(L.length, 3);
  assert.deepEqual(L[0], { id: 'B1', texte: 'Taxe foncière', poste: 'taxe_fonciere', fait: true });
  assert.notEqual(L[1].id, 'B1'); assert.equal(L[1].poste, ''); assert.equal(L[1].fait, false);
  assert.equal(L[2].texte.length, 200);
  assert.equal(normaliserPenseBete(Array.from({ length: 80 }, (_, i) => ({ texte: `p${i}` })), d).length, PENSE_BETE_MAX);
  assert.deepEqual(normaliserPenseBete(undefined, d), []);
  assert.equal(nouvelId([{ id: 'B1' }, { id: 'B2' }]), 'B3');
});

test('les exemples sont génériques et leurs catégories existent', () => {
  for (const [texte, poste] of EXEMPLES) { assert.ok(texte.length > 3 && texte.length <= 200); if (poste) assert.ok(CAT[poste], poste); }
  assert.ok(!EXEMPLES.some(([t]) => /\b(Anne|Chaville|Laval)\b/i.test(t)));
});

test('lignes de l\'année rattachées, rappel à l\'étape 6 sans blocage, gardé dans le fichier, décoché l\'année suivante', () => {
  const d = dossierVide(2026);
  d.journal = [{ id: 'a', date: '2026-10-02', libelle: 'Taxe', categorie: 'taxe_fonciere', montant: 812 }, { id: 'b', date: '2025-10-02', libelle: 'Ancienne', categorie: 'taxe_fonciere', montant: 700 }];
  d.penseBete = [{ id: 'B1', texte: 'Taxe foncière', poste: 'taxe_fonciere', fait: false }, { id: 'B2', texte: 'CFE', poste: 'cfe', fait: true }, { id: 'B3', texte: '', poste: '', fait: false }];
  assert.deepEqual(lignesDuPoste(d, 'taxe_fonciere'), { n: 1, total: 812 });
  assert.deepEqual(lignesDuPoste(d, 'cfe'), { n: 0, total: 0 });
  assert.equal(restants(d).length, 1);
  const c = calculer(d).controles.find((x) => x.titre === 'Pense-bête');
  assert.equal(c.niveau, 'verifier'); assert.equal(c.etape, 6); assert.match(c.detail, /1 point .*« Taxe foncière »/);
  assert.deepEqual(normaliser(JSON.parse(JSON.stringify(d))).penseBete.map((x) => [x.texte, x.fait]), [['Taxe foncière', false], ['CFE', true], ['', false]]);
  assert.deepEqual(penseBeteAnneeSuivante(d.penseBete).map((x) => x.fait), [false, false, false]);
  assert.deepEqual(construireAnneeSuivante(d).penseBete.map((x) => [x.texte, x.fait]), [['Taxe foncière', false], ['CFE', false], ['', false]]);
  d.penseBete.forEach((x) => { x.fait = true; });
  assert.equal(calculer(d).controles.some((x) => x.titre === 'Pense-bête'), false);
});
