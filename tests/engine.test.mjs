// Tests du moteur sur un dossier fictif. Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide, arrondi, jours360, lireDate, etatDossier } from '../js/engine.js';

function dossierFictif() {
  const d = dossierVide(2026);
  // Bilan d'ouverture équilibré : 150 000 − 10 000 = 100 000 + 40 000
  d.reprise = { brut: 150000, amort: 10000, capitaux: 100000, emprunt: 40000, ard: 0, deficit: 0, alur: 0, pv: 0 };
  d.foyer.autresRevenus = 30000;
  d.foyer.rembN1 = 4000;
  d.optionSuperSimplifiee = true;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 50, cumulDebut: 4000 },
    { id: 'a', designation: 'Aménagements', poste: 'constructions', miseEnService: '2024-01-01', valeur: 15000, duree: 10, cumulDebut: 3000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2024-01-01', valeur: 5000, duree: 5, cumulDebut: 3000 },
  ];
  for (let m = 1; m <= 12; m++) {
    d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  }
  d.journal.push({ id: 'c1', date: '2026-03-01', libelle: 'Copro', categorie: 'copro', montant: 1200, justificatif: 'x' });
  d.journal.push({ id: 'tf', date: '2026-10-01', libelle: 'TF', categorie: 'taxe_fonciere', montant: 800, justificatif: 'x' });
  d.journal.push({ id: 'cfe', date: '2026-11-15', libelle: 'CFE', categorie: 'cfe', montant: 200, justificatif: 'x' });
  d.journal.push({ id: 'cp', date: '2026-02-01', libelle: 'Logiciel', categorie: 'compta', montant: 39, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 100, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  return d;
}

test('arrondi comme le tableur', () => {
  assert.equal(arrondi(2.5), 3);
  assert.equal(arrondi(-2.5), -3);
  assert.equal(arrondi(1.4999), 1);
});

test('jours360 européen', () => {
  assert.equal(jours360(lireDate('2026-01-01'), lireDate('2026-12-31')) + 1, 360);
  assert.equal(jours360(lireDate('2026-07-01'), lireDate('2026-12-31')) + 1, 180);
  assert.equal(lireDate('2026-02-30'), null);
});

test('compte de résultat et limitation des amortissements', () => {
  const { valeurs: v } = calculer(dossierFictif());
  assert.equal(v.p218, 7800);
  assert.equal(v.c242, 1200 + 39 + 120); // copro + compta + assurance emprunteur
  assert.equal(v.c244, 1000);
  assert.equal(v.c243, 200);
  assert.equal(v.c294, 1200);
  assert.equal(v.c254, 2000 + 1500 + 1000);
  assert.equal(v.r310, 7800 - 1359 - 1000 - 4500 - 1200);
  // Plafond 39 C : loyers − charges afférentes (hors CFE et frais de compta) − intérêts
  assert.equal(v.plaf, 7800 - (1200 + 800 + 120) - 1200);
  assert.equal(v.r318, 4500 - v.plaf);
  // CFE et frais de comptabilité sont hors plafond : ils restent déductibles et créent ici un petit déficit
  assert.equal(v.rf, -(200 + 39));
  assert.equal(v.ard_fin, v.r318);
});

test('bilan équilibré à la clôture', () => {
  const { valeurs: v, controles } = calculer(dossierFictif());
  assert.equal(v.ecart_ouv, 0);
  assert.equal(v.ecart, 0);
  assert.equal(v.emp_fin, 36400);
  assert.equal(v.dette_lt, 32400);
  assert.equal(controles.filter((c) => c.niveau === 'alerte').length, 0);
});

test('achat en cours d\'année : prorata et contrôle de cohérence', () => {
  const d = dossierFictif();
  d.journal.push({ id: 'canap', date: '2026-07-01', libelle: 'Canapé', categorie: 'achat_amortissable', montant: 1200, justificatif: 'x' });
  let r = calculer(d);
  assert.ok(r.controles.some((c) => c.titre === 'Achats amortissables reportés' && c.niveau === 'alerte'));
  d.immos.push({ id: 'k', designation: 'Canapé', poste: 'autres', miseEnService: '2026-07-01', valeur: 1200, duree: 5, cumulDebut: 0 });
  r = calculer(d);
  assert.equal(r.immos.find((i) => i.id === 'k').dotation, 120); // 1200/5 × 180/360
  assert.equal(r.valeurs.acq, 1200);
  assert.equal(r.valeurs.ecart, 0);
});

test('ligne hors exercice : non comptée et signalée', () => {
  const d = dossierFictif();
  d.journal.push({ id: 'x', date: '2025-12-31', libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  const r = calculer(d);
  assert.equal(r.valeurs.p218, 7800);
  assert.equal(etatDossier(r.controles), 'bloquant');
});

test('déficit et amortissements reportés imputés une année bénéficiaire', () => {
  const d = dossierFictif();
  d.reprise.ard = 3000;
  d.journal.forEach((l) => { if (l.categorie === 'loyers') l.montant = 1500; });
  const { valeurs: v } = calculer(d);
  assert.ok(v.ard_use > 0);
  assert.equal(v.d350, v.ard_use);
  assert.equal(v.rf, v.r310 + v.r318 - v.d350);
});

test('liasse : cases présentes et cohérentes', () => {
  const { liasse, valeurs: v } = calculer(dossierFictif());
  const c = (form, num) => liasse.find((l) => l.form === form && l.case === num).valeur;
  assert.equal(c('2033-B', '218'), 7800);
  assert.equal(c('2033-A', '180'), v.imm_net);
  assert.equal(c('2033-C', '576'), v.amo_fin);
});
