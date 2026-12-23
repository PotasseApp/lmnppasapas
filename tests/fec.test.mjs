// FEC : format officiel, équilibre, et soldes des comptes qui retombent sur la liasse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { construireAnneeSuivante } from '../js/annee.js';
import { genererFEC, controleFEC, COLONNES, COMPTE_CATEGORIE } from '../js/fec.js';
import { CATEGORIES } from '../js/categories.js';

const SIRET = '12345678900011'; // fictif

function dossier() {
  const d = dossierVide(2026);
  d.bien.nom = 'EXEMPLE Camille'; d.bien.siret = SIRET;
  d.reprise = {
    brut: 150000, amort: 10000, capitaux: 99500, emprunt: 40000, ard: 300, deficit: 0, alur: 0, pv: 2000, deficits: [],
    bilan: { clients: 0, creances: 0, dispo: 500, cca: 0, depot: 1000, fournisseurs: 0, autresDettes: 0, pca: 0 },
  };
  d.cloture = { clients: 650, creances: null, dispo: 1200, cca: 120, depot: 1700, fournisseurs: 180, autresDettes: null, pca: 0 };
  d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 3700; d.optionSuperSimplifiee = false;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2022-03-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2022-03-01', valeur: 110000, duree: 50, cumulDebut: 7000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2022-03-01', valeur: 10000, duree: 10, cumulDebut: 3000 },
    { id: 'k', designation: 'Canapé', poste: 'autres', miseEnService: '2026-07-01', valeur: 1234.56, duree: 5, cumulDebut: 0 },
  ];
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 700, justificatif: 'q' });
  d.journal.push(
    { id: 'ch', date: '2026-01-05', libelle: 'Charges', categorie: 'charges_refact', montant: 50.25 },
    { id: 'tf', date: '2026-10-01', libelle: 'TF', categorie: 'taxe_fonciere', montant: 900.4 },
    { id: 'cfe', date: '2026-11-15', libelle: 'CFE', categorie: 'cfe', montant: 210 },
    { id: 'ed', date: '2026-02-11', libelle: 'EDF', categorie: 'energie', montant: 45.67 },
    { id: 'av', date: '2026-03-11', libelle: 'Avoir EDF', categorie: 'energie', montant: -12.3 },
    { id: 'ca', date: '2026-07-01', libelle: 'Canapé', categorie: 'achat_amortissable', montant: 1234.56 },
    { id: 'dg', date: '2026-01-02', libelle: 'Dépôt', categorie: 'depot_garantie', montant: 700 },
    { id: 'pe', date: '2026-04-02', libelle: 'Vaisselle', categorie: 'petit_equipement', montant: 89.9 },
    { id: 'am', date: '2026-05-02', libelle: 'Amende', categorie: 'non_deductible', montant: 35 },
    { id: 'ap', date: '2026-06-02', libelle: 'Divers', categorie: 'autres_produits', montant: 60 },
  );
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300.11, interets: 90.07, assurance: 10 };
  d.emprunt.crdBanque = 36398.68;
  return d;
}

const lignesFEC = (texte) => texte.replace(/\r\n$/, '').split('\r\n').map((l) => l.split('\t'));

test('dossier prêt : FEC produit, 18 colonnes, en-tête officiel, nom SIREN + FEC + date de clôture', () => {
  const f = genererFEC(dossier());
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  assert.equal(f.nomFichier, '123456789FEC20261231.txt');
  const L = lignesFEC(f.texte);
  assert.deepEqual(L[0], COLONNES);
  assert.equal(COLONNES.length, 18);
  for (const l of L) assert.equal(l.length, 18);
  for (const l of L.slice(1)) {
    assert.match(l[3], /^2026\d{4}$/);
    assert.match(l[11], /^\d+,\d{2}$/);
    assert.match(l[12], /^\d+,\d{2}$/);
    assert.ok(l[11] === '0,00' || l[12] === '0,00', 'une ligne est au débit ou au crédit');
  }
  // À-nouveaux en tête, numérotation continue.
  assert.equal(L[1][0], 'AN');
  const nums = [...new Set(L.slice(1).map((l) => Number(l[2])))];
  assert.deepEqual(nums, nums.map((_, i) => i + 1));
});

test('chaque écriture est équilibrée, et le FEC dans son ensemble aussi', () => {
  const f = genererFEC(dossier());
  for (const e of f.ecritures) assert.equal(e.lignes.reduce((s, x) => s + x.debit - x.credit, 0), 0, e.lib);
  assert.equal(Object.values(f.soldes).reduce((s, x) => s + x, 0), 0);
});

test('les soldes retombent sur la liasse, case par case', () => {
  const d = dossier();
  const f = genererFEC(d);
  const v = calculer(d).valeurs;
  assert.deepEqual(controleFEC(f.soldes, v), []);
  assert.equal(f.soldes['512000'] / 100, v.clo.dispo);
  assert.equal(-f.soldes['164000'] / 100, 36398.68);
  assert.equal(f.soldes['411000'] / 100, 650);
});

test('ce qui n\'est pas une écriture de banque est dit : achat (étape 3), dépôt (bilan)', () => {
  const f = genererFEC(dossier());
  assert.ok(f.avertissements.some((x) => /achat amortissable/.test(x)));
  assert.ok(f.avertissements.some((x) => /dépôt de garantie/.test(x)));
  // Le canapé est passé une seule fois, depuis l'étape 3.
  assert.equal(f.ecritures.filter((e) => /Canap/.test(e.lib)).length, 1);
});

test('un avoir (montant négatif) est passé en sens inverse', () => {
  const f = genererFEC(dossier());
  const av = f.ecritures.find((e) => e.lib === 'Avoir EDF');
  assert.deepEqual(av.lignes.map((x) => [x.compte, x.debit, x.credit]), [['606100', 0, 1230], ['512000', 1230, 0]]);
});

test('dossier pas prêt : rien n\'est produit, et on dit pourquoi', () => {
  const d = dossier(); d.bien.siret = '';
  assert.match(genererFEC(d).erreurs.join(' '), /SIRET/);
  const d2 = dossier(); d2.journal.push({ id: 'x', date: '2026-08-01', libelle: 'Facture', categorie: 'entretien', montant: null });
  assert.match(genererFEC(d2).erreurs.join(' '), /sans montant/);
  const d3 = dossier(); d3.reprise.brut = 999999;
  const f3 = genererFEC(d3);
  assert.equal(f3.ok, false);
  assert.match(f3.erreurs.join(' '), /alerte/);
});

test('chaque catégorie a un compte (ou une raison de ne pas en avoir)', () => {
  for (const c of CATEGORIES) assert.ok(c.id in COMPTE_CATEGORIE, c.id);
});

test('premier exercice au réel, emprunt débloqué dans l\'année : juste aussi', () => {
  const d = dossierVide(2026);
  d.bien.siret = SIRET;
  d.reprise.premierReel = true;
  d.reprise.bilan.dispo = 0;
  d.immos = [{ id: 'c', designation: 'Appartement', poste: 'constructions', miseEnService: '2026-03-01', valeur: 120000, duree: 40, cumulDebut: 0 }];
  d.emprunt.nouveau = 100000;
  for (let m = 2; m < 12; m++) d.emprunt.mois[m] = { capital: 400, interets: 150, assurance: 20 };
  d.emprunt.crdBanque = 96000;
  for (let m = 4; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 800 });
  d.journal.push({ id: 'achat', date: '2026-03-01', libelle: 'Appartement', categorie: 'achat_amortissable', montant: 120000 });
  d.cloture.dispo = 1500;
  d.foyer.rembN1 = 4800; d.optionSuperSimplifiee = true;
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  assert.deepEqual(controleFEC(f.soldes, calculer(d).valeurs), []);
});

test('les libellés ne cassent jamais une ligne (tabulation, retour à la ligne)', () => {
  const d = dossier();
  d.journal.push({ id: 'z', date: '2026-08-08', libelle: 'Ligne\tpiégée\r\navec|barre', categorie: 'entretien', montant: 10 });
  const f = genererFEC(d);
  for (const l of lignesFEC(f.texte)) assert.equal(l.length, 18);
});

// ---- Revue contradictoire : arrondis, cas limites, données hostiles.

function simple() {
  const d = dossierVide(2026);
  d.bien.siret = SIRET; d.bien.courteDuree = 'non';
  d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 0; d.optionSuperSimplifiee = false;
  d.reprise = { ...d.reprise, brut: 0, amort: 0, capitaux: 0, emprunt: 0, bilan: { clients: 0, creances: 0, dispo: 0, cca: 0, depot: 0, fournisseurs: 0, autresDettes: 0, pca: 0 } };
  d.cloture = { ...d.cloture, dispo: 0 };
  d.reprise.premierReel = true;
  d.immos = [{ id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2025-01-01', valeur: 1000, duree: null, cumulDebut: 0 }];
  return d;
}

test('arrondis de la liasse : un dossier juste n\'est jamais refusé pour quelques centimes', () => {
  const d = simple();
  d.journal.push(
    { id: 'a', date: '2026-02-01', libelle: 'Loyer', categorie: 'loyers', montant: 100.5 },
    { id: 'b', date: '2026-02-02', libelle: 'Divers', categorie: 'autres_produits', montant: 10.5 },
    { id: 'c', date: '2026-02-03', libelle: 'Entretien', categorie: 'entretien', montant: 10.49 },
    { id: 'e', date: '2026-02-04', libelle: 'TF', categorie: 'taxe_fonciere', montant: 10.49 },
  );
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
});

test('emprunt : à-nouveau au centime, capital restant dû de la banque retenu (écart passé en capital)', () => {
  const d = dossier();
  d.reprise.emprunt = 40000.49;
  d.emprunt.crdBanque = 36399.99; // calcul : 40 000,49 − 12 × 300,11 = 36 399,17 ; banque à moins d'1 €
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  assert.equal(-f.soldes['164000'], 3639999);
  assert.ok(f.ecritures.some((e) => /Ajustement du capital restant du/.test(e.lib)));
});

test('une vraie erreur reste détectée (charge de 50 € sortie de la banque en trop)', () => {
  const d = dossier();
  const f = genererFEC(d);
  const s = { ...f.soldes, 606100: (f.soldes['606100'] || 0) + 5000, 512000: f.soldes['512000'] - 5000 };
  const e = controleFEC(s, calculer(d).valeurs);
  assert.ok(e.some((x) => /242/.test(x)) && e.some((x) => /Banque/.test(x)), e.join(' / '));
});

test('échéances saisies sans emprunt : alerte, pas d\'emprunt négatif en silence', () => {
  const d = simple();
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 50, assurance: 0 };
  const r = calculer(d);
  assert.ok(r.controles.some((c) => c.niveau === 'alerte' && c.titre === 'Emprunt sans capital de départ'));
  assert.equal(genererFEC(d).ok, false);
});

test('bien totalement amorti jeté : bilan équilibré, sans écart de 1 €', () => {
  const d = simple();
  d.reprise.brut = 37588; d.reprise.amort = 19754;
  d.immos = [
    { id: 'a', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2020-01-01', valeur: 20802.27, duree: 43, cumulDebut: 2967.52 },
    { id: 'b', designation: 'Agencements', poste: 'constructions', miseEnService: '2010-01-01', valeur: 16786.17, duree: 10, cumulDebut: 16786.17, sortie: '2026-05-15', prixSortie: 0 },
  ];
  const v = calculer(d).valeurs;
  assert.equal(v.poste.constructions.dim, v.poste.constructions.dimAmo);
});

test('bien acheté et jeté la même année : présent en augmentation et en diminution', () => {
  const d = simple();
  d.immos = [{ id: 'x', designation: 'Petit meuble', poste: 'autres', miseEnService: '2026-01-01', valeur: 600, duree: 1, cumulDebut: 0, sortie: '2026-12-31', prixSortie: 0 }];
  const v = calculer(d).valeurs;
  assert.equal(v.acq, 600); assert.equal(v.dim, 600); assert.equal(v.dimAmo, 600);
});

test('libellé vide ou piégé : libellé de la catégorie, caractères invisibles retirés', () => {
  const d = dossier();
  d.journal.push({ id: 'v', date: '2026-03-03', libelle: ' \u0001 ', categorie: 'entretien', montant: 20 },
    { id: 'w', date: '2026-03-04', libelle: 'EDF\u0085facture\u202Exy', categorie: 'energie', montant: 21 });
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  assert.ok(!/[\u0080-\u009f\u200b-\u200f\u202a-\u202e]/.test(f.texte));
  assert.ok(f.ecritures.every((e) => e.lib.length > 0));
});

test('catégorie « constructor » (fichier piégé) : refusée comme inconnue, sans plantage', () => {
  const d = dossier();
  d.journal.push({ id: 'p', date: '2026-03-05', libelle: 'x', categorie: 'constructor', montant: 10 });
  const f = genererFEC(d);
  assert.equal(f.ok, false);
  assert.ok(f.erreurs.some((x) => /sans catégorie/.test(x)));
});

test('solde bancaire du 31 décembre non saisi : le FEC le demande', () => {
  const d = simple();
  d.cloture.dispo = null;
  d.journal.push({ id: 'a', date: '2026-02-01', libelle: 'Loyer', categorie: 'loyers', montant: 500 });
  const f = genererFEC(d);
  assert.equal(f.ok, false);
  assert.ok(f.erreurs.some((x) => /Solde bancaire au 31 décembre/.test(x)));
});

// ---- Seconde revue (22/12).
test('bien jeté : l\'année suivante reprend exactement les amortissements, sans alerte', () => {
  const d = simple();
  d.reprise.brut = 1701; d.reprise.amort = 1200; d.reprise.capitaux = 501;
  d.immos = [
    { id: 'a', designation: 'Table', poste: 'autres', miseEnService: '2021-01-01', valeur: 1000.4, duree: 10, cumulDebut: 500 },
    { id: 'b', designation: 'Lit', poste: 'autres', miseEnService: '2016-01-01', valeur: 700.1, duree: 5, cumulDebut: 700.1, sortie: '2026-05-15', prixSortie: 0 },
  ];
  const v = calculer(d).valeurs;
  assert.equal(v.ecart, 0);
  const n1 = construireAnneeSuivante(d);
  assert.deepEqual(calculer(n1).controles.filter((c) => c.niveau === 'alerte' && /Reprise|Bilan/.test(c.titre)).map((c) => c.titre), []);
});

test('clôture du FEC de N = ouverture du FEC de N+1, au centime', () => {
  const d = dossier();
  d.cloture.dispo = 1234.44; d.cloture.clients = 650.3;
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  const n1 = construireAnneeSuivante(d);
  assert.equal(n1.reprise.bilan.dispo, 1234.44);
  n1.cloture = { ...n1.cloture, dispo: 1000 };
  const an = genererFEC(n1).ecritures.find((e) => e.journal === 'AN');
  const solde = (c) => an.lignes.filter((x) => x.compte === c).reduce((t, x) => t + x.debit - x.credit, 0);
  assert.equal(solde('512000'), f.soldes['512000']);
  assert.equal(solde('411000'), f.soldes['411000']);
});

test('capital restant dû saisi sans aucun emprunt : aucune dette créée', () => {
  const d = simple(); d.emprunt.crdBanque = 0.8;
  assert.equal(calculer(d).valeurs.emp_fin, 0);
});
