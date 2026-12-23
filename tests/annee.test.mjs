// Tests du passage à l'année suivante (données fictives). Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { construireAnneeSuivante, soldesCloture, changementsOuverture, appliquerSoldes, avertissementsCreation, nomFichier, REPRISE } from '../js/annee.js';

function dossierFictif() {
  const d = dossierVide(2026);
  d.bien.nom = 'Camille Exemple';
  d.reprise = { brut: 150000, amort: 10000, capitaux: 100000, emprunt: 40000, ard: 0, deficit: 0, alur: 0, pv: 0 };
  d.foyer.autresRevenus = 30000;
  d.foyer.rembN1 = 4000;
  d.optionSuperSimplifiee = true;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 50, cumulDebut: 4000 },
    { id: 'a', designation: 'Aménagements', poste: 'constructions', miseEnService: '2024-01-01', valeur: 15000, duree: 10, cumulDebut: 3000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2024-01-01', valeur: 5000, duree: 5, cumulDebut: 3000 },
    { id: 'k', designation: 'Canapé', poste: 'autres', miseEnService: '2026-07-14', valeur: 1234, duree: 7, cumulDebut: 0 },
  ];
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  d.journal.push({ id: 'c1', date: '2026-03-01', libelle: 'Copro', categorie: 'copro', montant: 1200, justificatif: 'x' });
  d.journal.push({ id: 'al', date: '2026-03-01', libelle: 'ALUR', categorie: 'alur', montant: 90, justificatif: 'x' });
  d.journal.push({ id: 'tf', date: '2026-10-01', libelle: 'TF', categorie: 'taxe_fonciere', montant: 800, justificatif: 'x' });
  d.journal.push({ id: 'cfe', date: '2026-11-15', libelle: 'CFE', categorie: 'cfe', montant: 200, justificatif: 'x' });
  d.journal.push({ id: 'k', date: '2026-07-14', libelle: 'Canapé', categorie: 'achat_amortissable', montant: 1234, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 100, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  d.liasseFaites = { '2033-B|218|x': true };
  d.recurrences = [{ id: 'R1', active: true, libelle: 'Copro', categorie: 'copro', frequence: 'trimestrielle', debut: '2026-01-01', fin: '', variable: false, montant: 300, justif: 'echeance', dates: '', lien: 'appel.pdf', remarque: '', jusqua: '2026-12-31' }];
  return d;
}

test('le dossier N est équilibré (point de départ du test)', () => {
  const v = calculer(dossierFictif()).valeurs;
  assert.equal(v.ecart_ouv, 0);
  assert.equal(v.ecart, 0);
});

test('dossier N+1 : bilan d\'ouverture équilibré et soldes repris', () => {
  const d = dossierFictif();
  const avant = JSON.stringify(d);
  const v = calculer(d).valeurs;
  const n1 = construireAnneeSuivante(d, { date: '2027-01-15' });
  assert.equal(JSON.stringify(d), avant, 'le dossier N ne doit pas changer');
  assert.equal(n1.annee, 2027);
  assert.deepEqual(n1.reprise, { brut: v.brut_fin, amort: v.amo_fin, capitaux: v.cap142, emprunt: v.emp_fin, ard: v.ard_fin, deficit: v.def_fin, alur: v.alur_fin, pv: v.pv_fin, ardImm: v.ardImm_fin, deficits: v.defs.fin, bilan: v.clo });
  assert.equal(n1.reprise.alur, 90);
  assert.equal(n1.reprise.emprunt, 36400);
  const v1 = calculer(n1).valeurs;
  assert.equal(v1.ecart_ouv, 0);
  assert.equal(v1.brut_deb, n1.reprise.brut);
  assert.equal(v1.amo_deb, n1.reprise.amort);
  assert.deepEqual(n1.source, { annee: 2026, date: '2027-01-15' });
  const r1 = calculer(n1);
  for (const t of ['Reprise : valeur des biens', 'Reprise : amortissements cumulés', "Reprise : bilan d'ouverture équilibré"]) {
    assert.equal(r1.controles.find((c) => c.titre === t).niveau, 'ok', t);
  }
});

test('cumuls des biens repris sans arrondi', () => {
  const d = dossierFictif();
  const r = calculer(d);
  const n1 = construireAnneeSuivante(d);
  for (const im of r.immos) assert.equal(n1.immos.find((x) => x.id === im.id).cumulDebut, im.cumulFin);
  const canape = n1.immos.find((x) => x.id === 'k');
  assert.notEqual(canape.cumulDebut, Math.round(canape.cumulDebut)); // 1234/7 × 167/360 n'est pas entier
});

test('ce qui est vidé et ce qui est conservé', () => {
  const d = dossierFictif();
  const n1 = construireAnneeSuivante(d);
  assert.equal(n1.journal.length, 0);
  assert.ok(n1.emprunt.mois.length === 12 && n1.emprunt.mois.every((m) => m.capital === null && m.interets === null && m.assurance === null));
  assert.equal(n1.emprunt.crdBanque, null);
  assert.equal(n1.foyer.rembN1, null);
  assert.equal(n1.foyer.autresRevenus, null); // propre à chaque année (test LMP)
  assert.deepEqual(n1.liasseFaites, {});
  assert.deepEqual(n1.bien, d.bien);
  assert.deepEqual(n1.gestion, d.gestion);
  assert.equal(n1.recurrences.length, 1);
  assert.equal(n1.recurrences[0].jusqua, '');
  assert.equal(n1.recurrences[0].lien, '');
  assert.equal(n1.recurrences[0].montant, 300);
  assert.equal(n1.immos.length, d.immos.length);
});

test('mise à jour des soldes d\'ouverture après correction du dossier N', () => {
  const d = dossierFictif();
  const n1 = construireAnneeSuivante(d, { date: '2027-01-15' });
  // correction tardive du dossier N : une facture d'entretien oubliée
  d.journal.push({ id: 'e', date: '2026-12-01', libelle: 'Plombier', categorie: 'entretien', montant: 150, justificatif: 'x' });
  const s = soldesCloture(d);
  const ch = changementsOuverture(n1, s);
  assert.ok(ch.length > 0);
  assert.ok(ch.some((c) => c.label === REPRISE.find((x) => x.cle === 'ard').label));
  const maj = appliquerSoldes(n1, s, '2027-02-01');
  assert.deepEqual(maj.reprise, s.reprise);
  assert.equal(maj.source.date, '2027-02-01');
  assert.equal(calculer(maj).valeurs.ecart_ouv, 0);
  assert.equal(changementsOuverture(maj, s).length, 0);
});

test('mise à jour : biens rattachés par position si les id diffèrent', () => {
  const d = dossierFictif();
  const n1 = construireAnneeSuivante(d);
  n1.immos.forEach((im, i) => { im.id = 'autre' + i; im.cumulDebut = 0; });
  const s = soldesCloture(d);
  const maj = appliquerSoldes(n1, s);
  maj.immos.forEach((im, i) => assert.equal(im.cumulDebut, s.immos[i].cumulFin));
});

test('avertissements : année non terminée et dossier bloquant', () => {
  const d = dossierFictif();
  assert.equal(avertissementsCreation(d, calculer(d), new Date(2027, 0, 10)).length, 0);
  assert.equal(avertissementsCreation(d, calculer(d), new Date(2026, 11, 10)).length, 1);
  d.journal.push({ id: 'z', date: '2025-12-31', libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  assert.equal(avertissementsCreation(d, calculer(d), new Date(2027, 0, 10)).length, 1);
});

test('nom du fichier N+1', () => {
  assert.equal(nomFichier(construireAnneeSuivante(dossierFictif())), 'LMNP-Camille-Exemple-2027.lmnp');
});

test('les quittances de N ne passent pas dans le dossier N+1', () => {
  const d = dossierFictif();
  d.quittances = [{ id: 'q', mois: '2026-03', loyer: 650, charges: 0, paiement: '2026-03-05', emise: '2026-03-05', lignes: [] }];
  assert.deepEqual(construireAnneeSuivante(d).quittances, []);
  assert.equal(d.quittances.length, 1);
});
