// Reprise d'une année sur l'autre : AUCUNE perte ni erreur (bilan, biens, déficits par année, suivis).
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { construireAnneeSuivante, soldesCloture, changementsOuverture, appliquerSoldes } from '../js/annee.js';
import { normaliser } from '../js/store.js';

function dossier2026() {
  const d = dossierVide(2026);
  d.bien.nom = 'EXEMPLE Camille';
  // Bilan au 1er janvier : biens 150 000 − amort. 10 000 + banque 500 = capitaux 99 500 + emprunt 40 000 + dépôt 1 000
  d.reprise = {
    brut: 150000, amort: 10000, capitaux: 99500, emprunt: 40000, ard: 300, deficit: 0, alur: 0, pv: 2000,
    deficits: [{ annee: 2016, montant: 400 }, { annee: 2021, montant: 1500 }, { annee: 2014, montant: 99 }],
    bilan: { clients: 0, creances: 0, dispo: 500, cca: 0, depot: 1000, fournisseurs: 0, autresDettes: 0, pca: 0 },
  };
  d.cloture = { clients: 650, creances: null, dispo: 1200, cca: null, depot: null, fournisseurs: 180, autresDettes: null, pca: null };
  d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 3700; d.optionSuperSimplifiee = true;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2022-03-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2022-03-01', valeur: 110000, duree: 50, cumulDebut: 7000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2022-03-01', valeur: 10000, duree: 10, cumulDebut: 3000 },
  ];
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 700, justificatif: 'q' });
  d.journal.push({ id: 'tf', date: '2026-10-01', libelle: 'TF', categorie: 'taxe_fonciere', montant: 900, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 90, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  return d;
}

test('bilan avec autres postes : ouverture et clôture équilibrées', () => {
  const v = calculer(dossier2026()).valeurs;
  assert.equal(v.ecart_ouv, 0);
  assert.equal(v.ecart, 0);
  assert.equal(v.circ_fin, 650 + 1200);
  assert.equal(v.dettes_fin, 1000 + 180);
});

test('déficits : périmé ignoré, plus ancien imputé d’abord, cases 2042 par année', () => {
  const r = calculer(dossier2026());
  const v = r.valeurs;
  assert.deepEqual(v.defs.perimes, [{ annee: 2014, montant: 99 }]);
  assert.ok(v.rf > 1900, 'bénéfice suffisant pour tout imputer');
  assert.equal(v.defs.impute, 1900);
  const cases = r.liasse.filter((l) => l.form === '2042-C-PRO' && l.case.startsWith('5G')).map((l) => [l.case, l.valeur]);
  assert.deepEqual(cases, [['5GA', 400], ['5GF', 1500]]);
});

test('passage à N+1 : tout est repris sans écart ni perte', () => {
  const d = dossier2026();
  const r = calculer(d);
  const n1 = construireAnneeSuivante(d, { date: '2027-01-10', resultat: r });
  const v1 = calculer(n1).valeurs;
  assert.equal(v1.ecart_ouv, 0, 'bilan d’ouverture N+1 équilibré');
  assert.deepEqual(n1.reprise.bilan, r.valeurs.clo, 'autres postes : clôture N = ouverture N+1');
  assert.deepEqual(n1.reprise.deficits, r.valeurs.defs.fin, 'déficits par année repris');
  assert.equal(v1.brut_deb, r.valeurs.brut_fin);
  assert.equal(v1.amo_deb, r.valeurs.amo_fin);
  assert.equal(n1.reprise.ard, r.valeurs.ard_fin);
  assert.equal(n1.reprise.pv, r.valeurs.pv_fin);
  assert.equal(n1.reprise.emprunt, 36400);
  for (const im of n1.immos) assert.equal(im.cumulDebut, r.immos.find((i) => i.id === im.id).cumulFin);
  assert.ok(Object.values(n1.cloture).every((x) => x === null), 'clôture N+1 vide (= ouverture)');
  assert.equal(calculer(n1).controles.find((c) => c.titre === "Reprise : bilan d'ouverture équilibré").niveau, 'ok');
});

test('passage à N+1 : un déficit de l’année entre dans la liste, avec son année', () => {
  const d = dossier2026();
  d.journal.push({ id: 'gros', date: '2026-06-01', libelle: 'Travaux', categorie: 'entretien', montant: 20000, justificatif: 'x' });
  const r = calculer(d);
  assert.ok(r.valeurs.rf < 0);
  const n1 = construireAnneeSuivante(d, { date: '2027-01-10', resultat: r });
  const d26 = n1.reprise.deficits.find((l) => l.annee === 2026);
  assert.ok(d26 && Math.abs(d26.montant + r.valeurs.rf) < 0.005);
  assert.ok(!n1.reprise.deficits.some((l) => l.annee < 2017), 'aucun déficit de plus de 10 ans reporté');
});

test('aller-retour fichier : enregistrer puis rouvrir ne perd rien', () => {
  const d = dossier2026();
  const relu = normaliser(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(relu.reprise.bilan, d.reprise.bilan);
  assert.deepEqual(relu.cloture, d.cloture);
  assert.deepEqual(relu.reprise.deficits, [{ annee: 2014, montant: 99 }, { annee: 2016, montant: 400 }, { annee: 2021, montant: 1500 }]);
  assert.deepEqual(calculer(relu).valeurs, calculer(d).valeurs);
  const n1 = construireAnneeSuivante(d, { date: '2027-01-10' });
  const n1relu = normaliser(JSON.parse(JSON.stringify(n1)));
  assert.deepEqual(calculer(n1relu).valeurs, calculer(n1).valeurs);
});

test('mise à jour des soldes d’ouverture : les déficits et postes corrigés sont repérés et appliqués', () => {
  const d = dossier2026();
  const n1 = construireAnneeSuivante(d, { date: '2027-01-10' });
  d.journal.push({ id: 'corr', date: '2026-12-01', libelle: 'Oubli', categorie: 'entretien', montant: 500, justificatif: 'x' });
  d.cloture.dispo = 900;
  const s = soldesCloture(d);
  const ch = changementsOuverture(n1, s);
  assert.ok(ch.some((c) => c.label.startsWith('Disponibilités')));
  const n1b = appliquerSoldes(n1, s, '2027-02-01');
  assert.equal(calculer(n1b).valeurs.ecart_ouv, 0);
  assert.deepEqual(n1b.reprise.deficits, s.reprise.deficits);
});

test('fichier malveillant : champs de reprise piégés neutralisés', () => {
  const brut = JSON.parse(JSON.stringify(dossier2026()));
  brut.reprise.deficits = [{ annee: 2020, montant: '1e400' }, { annee: '__proto__', montant: 5 }, { annee: 2019, montant: -50 }, 'x', ...Array(100).fill({ annee: 2018, montant: 1 })];
  brut.reprise.bilan = { dispo: '<img src=x>', __proto__: { pollue: 1 } };
  brut.cloture = { depot: 'abc' };
  const d = normaliser(brut);
  assert.ok(d.reprise.deficits.every((l) => Number.isInteger(l.annee) && l.montant > 0 && Number.isFinite(l.montant)));
  assert.equal(d.reprise.bilan.dispo, 0);
  assert.equal(d.cloture.depot, null);
  assert.equal({}.pollue, undefined);
});
