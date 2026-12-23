// « Voir la case » : chaque point signalé mène à une étape, et ses sélecteurs visent des cases qui existent vraiment.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { caseDe, cibleControle } from '../js/cibles.js';
import { pointsManquants, rappels } from '../js/etapes.js';

const lire = (d, sel) => {   // la case visée correspond à un champ du dossier
  const m = sel.match(/^\[data-bind="(.+)"\]$/); if (!m) return true;
  return m[1].split('.').reduce((o, k) => { const [l, id] = k.split('#'); if (o === undefined || o === null) return undefined; return id ? o[l]?.find((x) => x.id === id) : k in o ? (o[k] ?? 'vide') : undefined; }, d) !== undefined;
};
function dossier() {
  const d = dossierVide(2026), L = d.logements[0].id;
  Object.assign(d.reprise, { premierReel: false, brut: 5000, amort: 900, capitaux: 1, emprunt: 9000 });
  d.journal = [['a', '2026-01-05', 'loyers', 500], ['b', '2026-01-06', 'loyers', 500], ['c', '', 'pno', 10], ['e', '2025-03-01', 'pno', 10], ['f', '2026-03-01', '', 10], ['g', '2026-03-01', 'entretien', -10], ['h', '2026-04-01', 'petit_equipement', 900], ['i', '2026-04-02', 'entretien', null]]
    .map(([id, date, categorie, montant]) => ({ id, date, categorie, montant, libelle: '', justificatif: '', remarque: '', logement: L }));
  d.immos = [{ id: 'x"]', designation: 'Studio', poste: 'constructions', miseEnService: '2024-01-01', valeur: 90000, duree: 4, cumulDebut: 100, logement: L }, { id: 'y', designation: '', poste: 'autres', miseEnService: '', valeur: null, duree: 5, cumulDebut: 0, logement: L }];
  return d;
}

test('chaque point du moteur mène à une étape ou un écran, et à des cases du dossier', () => {
  for (const d of [dossierVide(2026), dossier()]) {
    const r = calculer(d);
    for (const c of r.controles.filter((x) => x.niveau !== 'ok')) {
      const t = cibleControle(c, d, r);
      assert.ok(t.vue || (t.etape >= 1 && t.etape <= 6), c.titre);
      for (const s of t.sel || []) if (!s.includes('\\"')) assert.ok(lire(d, s), `${c.titre} : ${s}`);
    }
    for (let n = 1; n <= 5; n++) for (const p of [...pointsManquants(n, d, r), ...rappels(n, d, r)]) assert.ok(p.cible?.etape || p.cible?.vue, p.texte || p.titre);
  }
});

test('les lignes et les biens en cause, et eux seuls', () => {
  const d = dossier(), r = calculer(d), c = (titre) => cibleControle(r.controles.find((x) => x.titre === titre), d, r);
  assert.deepEqual(c('Lignes sans catégorie').sel, [caseDe('journal#f.categorie')]);
  assert.deepEqual(c('Lignes sans date valable').sel, [caseDe('journal#c.date')]);
  assert.deepEqual(c("Dates hors de l'année").sel, [caseDe('journal#e.date')]);
  assert.deepEqual(c('Montants négatifs').sel, [caseDe('journal#g.montant')]);
  assert.deepEqual(c('Montants à compléter').sel, [caseDe('journal#i.montant')]);
  assert.deepEqual(c('Deux loyers le même mois').sel, [caseDe('journal#a.date'), caseDe('journal#b.date')]);
  assert.equal(c("Durée d'un logement").bien, 'x"]');
  assert.deepEqual([c('Biens amortis').bien, c('Biens amortis').sel], ['y', [caseDe('immos#y.valeur')]]);
});

test('un identifiant ne peut pas sortir de son sélecteur', () => {
  assert.equal(caseDe('immos#x"],body *,[a="'), '[data-bind="immos#x\\"],body *,[a=\\""]');
});
