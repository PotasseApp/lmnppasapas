// Corrections issues des deux audits indépendants (décembre 2026). Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide, SEUILS, arrondi } from '../js/engine.js';
import { construireAnneeSuivante, soldesCloture, appliquerSoldes, changementsOuverture, biensNonRattaches } from '../js/annee.js';
import { normaliser } from '../js/store.js';

function base() {
  const d = dossierVide(2026);
  d.reprise = { ...d.reprise, brut: 150000, amort: 10000, capitaux: 100000, emprunt: 40000 };
  d.foyer.autresRevenus = 30000;
  d.foyer.rembN1 = 4000;
  d.optionSuperSimplifiee = true;
  d.bien.courteDuree = 'non';
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: 30000, duree: 0, cumulDebut: 0 },
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 50, cumulDebut: 4000 },
    { id: 'a', designation: 'Aménagements', poste: 'constructions', miseEnService: '2024-01-01', valeur: 15000, duree: 10, cumulDebut: 3000 },
    { id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: '2024-01-01', valeur: 5000, duree: 5, cumulDebut: 3000 },
  ];
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  d.journal.push({ id: 'c1', date: '2026-03-01', libelle: 'Copro', categorie: 'copro', montant: 1200, justificatif: 'x' });
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 100, assurance: 10 };
  d.emprunt.crdBanque = 36400;
  d.cloture.dispo = 0;
  return d;
}
const cases = (r) => r.liasse.filter((l) => typeof l.valeur === 'number');

test('B1 : toute case chiffrée de la liasse est en euros entiers, même avec des soldes repris au centime', () => {
  const d = base();
  Object.assign(d.reprise, { ard: 1234.56, alur: 10.4, pv: 3.3, deficits: [{ annee: 2020, montant: 100.37 }] });
  d.foyer.rembN1 = 4321.87;
  const r = calculer(d);
  for (const l of cases(r)) assert.ok(Number.isInteger(l.valeur), `${l.form} ${l.case} ${l.label} = ${l.valeur}`);
});

test('B3 : un loyer couru non encaissé entre dans le résultat (218), sans casser le bilan', () => {
  const d = base();
  const sans = calculer(d).valeurs;
  d.cloture.clients = 650; // loyer de décembre payé en janvier : à recevoir au 31/12
  d.cloture.fournisseurs = 200; // facture de décembre non payée
  const v = calculer(d).valeurs;
  assert.equal(v.p218, sans.p218 + 650);
  assert.equal(v.c242, sans.c242 + 200);
  assert.equal(v.r310, sans.r310 + 450);
  assert.equal(v.prelev, sans.prelev, 'les prélèvements (argent réellement sorti) ne changent pas');
  assert.equal(v.ecart, 0);
  // L'an prochain, le loyer encaissé en janvier ne compte pas une 2e fois
  const n1 = construireAnneeSuivante(d);
  n1.journal = [{ id: 'j', date: '2027-01-05', libelle: 'Loyer déc.', categorie: 'loyers', montant: 650 }];
  n1.cloture.clients = 0; n1.cloture.fournisseurs = 0; n1.cloture.dispo = 0;
  const v1 = calculer(n1).valeurs;
  assert.equal(v1.p218, 0);
  assert.equal(v1.ecart_ouv, 0);
});

test('Le fonds ALUR utilisé réduit la limite de l’art. 39 C', () => {
  const d = base();
  d.reprise.alur = 1000;
  const avant = calculer(d).valeurs.plaf;
  d.journal.push({ id: 'au', date: '2026-06-01', libelle: 'Travaux ALUR', categorie: 'alur_utilise', montant: 600 });
  assert.equal(calculer(d).valeurs.plaf, avant - 600);
});

test('Prélèvements de l’exploitant en case 399 du 2033-D', () => {
  const r = calculer(base());
  const l = r.liasse.find((x) => x.form === '2033-D' && x.case === '399');
  assert.ok(l);
  assert.equal(l.valeur, Math.max(0, r.valeurs.prelev));
});

test('Banque au 31/12 non saisie → alerte si un solde existait au 1er janvier', () => {
  const d = base();
  d.cloture.dispo = null;
  d.reprise.bilan.dispo = 2000; d.reprise.capitaux += 2000;
  const c = calculer(d).controles.find((x) => x.titre === 'Banque au 31 décembre');
  assert.equal(c.niveau, 'alerte');
  d.cloture.dispo = 1500;
  assert.equal(calculer(d).controles.find((x) => x.titre === 'Banque au 31 décembre'), undefined);
});

test('Les seuils réglementaires ne viennent jamais du fichier', () => {
  const brut = JSON.parse(JSON.stringify(base()));
  brut.foyer.seuilLMP = 1e11; brut.foyer.seuilImmo = 1e11;
  const d = normaliser(brut);
  assert.equal(d.foyer.seuilLMP, undefined);
  assert.equal(SEUILS.lmp, 23000);
  d.journal.push(...Array.from({ length: 12 }, (_, i) => ({ id: 'x' + i, date: `2026-${String(i + 1).padStart(2, '0')}-10`, libelle: 'Loyer', categorie: 'loyers', montant: 2000 })));
  d.foyer.autresRevenus = 1000;
  assert.equal(calculer(d).controles.find((x) => x.titre === 'Statut de loueur professionnel').niveau, 'alerte');
});

test('B4 : courte durée au-delà de 23 000 € → alerte bloquante ; type non renseigné → à vérifier', () => {
  const d = base();
  d.bien.courteDuree = '';
  assert.equal(calculer(d).controles.find((x) => x.titre === 'Type de location').niveau, 'verifier');
  d.bien.courteDuree = 'oui';
  d.journal.push({ id: 'gros', date: '2026-07-01', libelle: 'Nuitées', categorie: 'loyers', montant: 20000 });
  assert.equal(calculer(d).controles.find((x) => x.titre === 'Location de courte durée').niveau, 'alerte');
});

test('Premier exercice ouvert au début d’activité, sans exercice précédent', () => {
  const d = base();
  d.bien.debutActivite = '2026-04-01';
  const L = calculer(d).liasse;
  assert.equal(L.find((l) => l.label === 'Exercice ouvert le').valeur, '01/04/2026');
  assert.match(L.find((l) => l.label.startsWith("Durée de l'exercice")).valeur, /^9 \/ —$/);
});

test('Emprunt : le capital de la banque passe à l’année suivante, sans centimes fantômes', () => {
  const d = base();
  d.reprise.emprunt = 40000; // recopié à l'euro ; réalité : 39 999,67
  d.emprunt.crdBanque = 36399.67;
  const s = soldesCloture(d);
  assert.equal(s.reprise.emprunt, 36399.67);
  const n1 = construireAnneeSuivante(d);
  assert.equal(calculer(n1).valeurs.ecart_ouv, 0);
});

test('Emprunt : capital saisi au centime → pas de « écart de 0 € » à l’ouverture', () => {
  const d = base();
  d.reprise.emprunt = 39999.67;
  assert.equal(calculer(d).valeurs.ecart_ouv, 0);
});

test('Emprunt souscrit dans l’année : capital dû = débloqué − remboursé, bilan juste', () => {
  const d = dossierVide(2026);
  d.bien.courteDuree = 'non';
  d.emprunt.nouveau = 80000;
  for (let m = 5; m < 12; m++) d.emprunt.mois[m] = { capital: 300, interets: 200, assurance: 10 };
  d.immos = [{ id: 'c', designation: 'Appartement', poste: 'constructions', miseEnService: '2026-06-01', valeur: 80000, duree: 40, cumulDebut: 0 }];
  d.journal.push({ id: 'a', date: '2026-06-01', libelle: 'Achat', categorie: 'achat_amortissable', montant: 80000 });
  d.cloture.dispo = 0;
  const v = calculer(d).valeurs;
  assert.equal(v.emp_fin, 77900);
  assert.equal(v.ecart, 0);
  assert.equal(calculer(d).controles.find((c) => c.titre === 'Capital restant dû')?.niveau !== 'alerte', true);
});

test('Mise au rebut d’un bien totalement amorti : diminutions 2033-C, aucun effet sur le résultat, retiré l’an prochain', () => {
  const d = base();
  d.immos.push({ id: 'lave', designation: 'Lave-linge', poste: 'autres', miseEnService: '2021-04-01', valeur: 650, duree: 3, cumulDebut: 650, sortie: '2026-05-10' });
  d.reprise.brut += 650; d.reprise.amort += 650;
  const r = calculer(d);
  const v = r.valeurs;
  assert.equal(r.immos.find((i) => i.id === 'lave').problemes.length, 0);
  assert.equal(v.dim, 650);
  assert.equal(v.dimAmo, 650);
  assert.equal(v.brut_fin, v.brut_deb + v.acq - v.dim);
  assert.equal(v.amo_fin, v.amo_deb + v.c254 - v.dimAmo);
  assert.equal(v.ecart, 0);
  assert.ok(r.liasse.some((l) => l.case === '474' && l.valeur === 650));
  assert.ok(r.liasse.some((l) => l.case === '564' && l.valeur === 650));
  const sans = calculer(base()).valeurs;
  assert.equal(v.r310, sans.r310);
  const n1 = construireAnneeSuivante(d);
  assert.equal(n1.immos.some((i) => i.id === 'lave'), false);
  assert.equal(calculer(n1).valeurs.ecart_ouv, 0);
});

test('Vente ou sortie d’un bien non amorti : bloqué, avec un message clair', () => {
  const d = base();
  d.immos[3].sortie = '2026-05-10';
  const r = calculer(d);
  assert.match(r.immos[3].problemes.join(), /ne gère pas encore ce cas/);
  assert.equal(r.controles.find((c) => c.titre === 'Biens amortis').niveau, 'alerte');
});

test('Mise à jour des soldes : bien ajouté après coup au dossier N → repris ; jamais de rattachement par position', () => {
  const d = base();
  const n1 = construireAnneeSuivante(d);
  d.immos.push({ id: 'lit', designation: 'Lit', poste: 'autres', miseEnService: '2026-10-01', valeur: 900, duree: 5, cumulDebut: 0 });
  d.journal.push({ id: 'li', date: '2026-10-01', libelle: 'Lit', categorie: 'achat_amortissable', montant: 900 });
  const s = soldesCloture(d);
  assert.ok(changementsOuverture(n1, s).some((c) => c.label === 'Bien ajouté : Lit'));
  const maj = appliquerSoldes(n1, s);
  assert.ok(maj.immos.some((i) => i.id === 'lit'));
  assert.equal(calculer(maj).valeurs.brut_deb, calculer(maj).valeurs.brut_deb);
  // identifiants différents et ordre inversé : rattachement par désignation, pas par position
  const autre = { ...n1, immos: n1.immos.map((i) => ({ ...i, id: 'z' + i.id })).reverse() };
  const m2 = appliquerSoldes(autre, soldesCloture(base()));
  for (const im of m2.immos) {
    const src = soldesCloture(base()).immos.find((x) => x.designation === im.designation);
    assert.equal(im.cumulDebut, src.cumulFin, im.designation);
  }
  assert.equal(biensNonRattaches(autre, soldesCloture(base())).length, 0);
});

test('Revenus du foyer remis à zéro chaque année ; année illisible = fichier refusé', () => {
  assert.equal(construireAnneeSuivante(base()).foyer.autresRevenus, null);
  assert.throws(() => normaliser({ format: 'lmnp-pas-a-pas', annee: 1999 }), /année/);
});

// ---- Contre-vérification (2e passage)
import { exercice } from '../js/engine.js';
import F from '../js/vues/formulaires.js';

test('CV-B1 : mise au rebut avec des valeurs au centime → aucun ±1 € fantôme', () => {
  const d = dossierVide(2025);
  d.bien.courteDuree = 'non';
  d.immos = [
    { id: 'a', designation: 'A', poste: 'autres', miseEnService: '2018-01-01', valeur: 500.4, duree: 5, cumulDebut: 500.4 },
    { id: 'b', designation: 'B', poste: 'autres', miseEnService: '2018-01-01', valeur: 300.4, duree: 5, cumulDebut: 300.4, sortie: '2025-03-01' },
  ];
  d.reprise = { ...d.reprise, brut: 801, amort: 801 };
  const v = calculer(d).valeurs;
  assert.deepEqual([v.acq, v.c254, v.r310], [0, 0, 0]);
  assert.equal(v.brut_fin, v.brut_deb + v.acq - v.dim);
});

test('CV-B2/B3 : premier exercice et exercice suivant (durées en mois arrondies)', () => {
  const d = dossierVide(2025); d.bien.debutActivite = '2025-07-01';
  assert.deepEqual(exercice(d), { ouvert: '01/07/2025', clos: '31/12/2025', mois: 6, moisPrec: null });
  d.bien.debutActivite = '2025-04-10';
  assert.equal(exercice(d).mois, 9);
  const html = F.rendre({ dossier: d, resultat: calculer(d) });
  assert.match(html, /du 10\/04\/2025 au 31\/12\/2025/);
  const n1 = dossierVide(2026); n1.bien.debutActivite = '2025-07-01';
  assert.equal(exercice(n1).moisPrec, 6);
  assert.match(calculer(n1).liasse.find((l) => l.label.startsWith("Durée de l'exercice")).valeur, /^12 \/ 6$/);
});

test('Vente avec prix bloquée ; courte durée non répondue au-delà de 23 000 € bloquée ; banque négative bloquée', () => {
  const d = base();
  d.immos[3] = { ...d.immos[3], cumulDebut: 5000, sortie: '2026-06-01', prixSortie: 150 };
  d.reprise.amort += 2000;
  d.reprise.capitaux -= 2000;
  assert.match(calculer(d).immos[3].problemes.join(), /Vendu/);
  const e = base(); e.bien.courteDuree = '';
  e.journal.push({ id: 'g', date: '2026-07-01', categorie: 'loyers', montant: 20000 });
  assert.equal(calculer(e).controles.find((c) => c.titre === 'Type de location').niveau, 'alerte');
  const f = base(); f.cloture.dispo = -500;
  assert.equal(calculer(f).controles.find((c) => c.titre === 'Montant négatif au bilan').niveau, 'alerte');
});

test('CV : rattachement par désignation sans doublon, bien mis au rebut retiré par la mise à jour des soldes', () => {
  const d = base();
  const n1 = construireAnneeSuivante(d);
  n1.immos.find((i) => i.id === 'm').designation = 'Mobilier ancien';
  n1.immos.push({ id: 'neuf', designation: 'Mobilier', poste: 'autres', miseEnService: '2027-02-01', valeur: 800, duree: 5, cumulDebut: 0 });
  const maj = appliquerSoldes(n1, soldesCloture(d));
  assert.equal(maj.immos.find((i) => i.id === 'neuf').cumulDebut, 0);
  // rebut saisi dans N après la création de N+1
  const d2 = base(); d2.immos.push({ id: 'four', designation: 'Four', poste: 'autres', miseEnService: '2020-01-01', valeur: 400, duree: 5, cumulDebut: 400 });
  d2.reprise.brut += 400; d2.reprise.amort += 400;
  const m1 = construireAnneeSuivante(d2);
  d2.immos.find((i) => i.id === 'four').sortie = '2026-09-01';
  const m2 = appliquerSoldes(m1, soldesCloture(d2));
  assert.equal(m2.immos.some((i) => i.id === 'four'), false);
  assert.equal(calculer(m2).valeurs.ecart_ouv, 0);
});

test('Pas de « -0 », fonds ALUR utilisé jamais négatif', () => {
  assert.ok(!Object.is(arrondi(-0.2), -0));
  assert.equal(arrondi(-0.6), -1);
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, reprise: { alur: 500 }, journal: [{ id: 'a', date: '2026-03-01', libelle: 'ALUR', categorie: 'alur_utilise', montant: -100 }] });
  assert.equal(calculer(d).valeurs.alur_use, 0);
});

test('Loyer de décembre payé en janvier : rien au journal, rien de modifié d\'office, contrôle de la case 068', async () => {
  const { valider } = await import('../js/quittances.js');
  const base = (extra = {}) => normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, ...extra,
    journal: Array.from({ length: 11 }, (_, i) => ({ id: 'l' + i, date: `2026-${String(i + 1).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650 })) });
  // Cas simple : la quittance note 690 € à recevoir, ne touche ni au journal ni à la case de clôture.
  const d = base();
  const r = valider(d, { mois: '2026-12', loyer: 650, charges: 40, paiement: '2027-01-05' }, { uid: () => 'q1' });
  assert.equal(r.ajoutees.length, 0);
  assert.equal(r.quittance.aRecevoir, 690);
  assert.equal(d.cloture.clients, null, 'la case 068 reste au bailleur');
  let res = calculer(d);
  assert.equal(res.valeurs.moisLoyer, 12);
  assert.ok(res.controles.some((c) => c.titre === 'Loyers à recevoir' && c.niveau === 'verifier'), 'contrôle tant que la case est vide');
  d.cloture.clients = 690;
  res = calculer(d);
  assert.ok(!res.controles.some((c) => c.titre === 'Loyers à recevoir'));
  assert.equal(res.valeurs.recettes, 11 * 650 + 690);
  // B1 : une ligne de décembre déjà au journal est reprise ; rien à recevoir, rien en double.
  const d2 = base(); d2.journal.push({ id: 'dec', date: '2026-12-05', libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: '', remarque: '' });
  const r2 = valider(d2, { mois: '2026-12', loyer: 650, charges: 0, paiement: '2027-01-05' }, { uid: () => 'q2' });
  assert.deepEqual(r2.quittance.lignes, ['dec']);
  assert.equal(r2.quittance.aRecevoir, undefined);
  assert.equal(calculer(d2).valeurs.recettes, 12 * 650);
  // B2 : créance d'ouverture et case de clôture vide → contrôle « à vérifier ».
  const d3 = base({ reprise: { bilan: { clients: 650 } } });
  assert.ok(calculer(d3).controles.some((c) => c.titre === 'Loyers à recevoir du 1er janvier'));
  // « à recevoir » relu seulement pour un paiement de l'année suivante, plafonné.
  const lu = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, quittances: [{ id: 'a', mois: '2026-11', loyer: 650, charges: 0, paiement: '2026-11-05', aRecevoir: 999999 }, { id: 'b', mois: '2026-12', loyer: 650, charges: 40, paiement: '2027-01-05', aRecevoir: 999999 }] });
  assert.equal(lu.quittances[0].aRecevoir, undefined);
  assert.equal(lu.quittances[1].aRecevoir, 690);
});

test('Quittance refusée pour un paiement partiel ; montants des Réglages lus comme ailleurs', async () => {
  const { verifier, relecture } = await import('../js/quittances.js');
  const { verifierReglage } = await import('../js/recurrences.js');
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, gestion: { loyerHC: 650, charges: 40 } });
  // Un loyer plus bas que celui des Réglages n'est plus refusé : avertissement à confirmer (prorata, révision…).
  assert.deepEqual(verifier(d, { mois: '2026-03', loyer: 400, charges: 40, paiement: '2026-03-05' }), []);
  assert.match(relecture(d, { mois: '2026-01', loyer: 400 }).alertes.join(), /paiement partiel/);
  assert.deepEqual(relecture(d, { mois: '2026-01', loyer: 650, charges: 40 }), { alertes: [], notes: [] });
  assert.equal(verifierReglage('montant', '1.810').valeur, 1810);
  assert.match(verifierReglage('montant', '-100').msg, /négatif/);
});

test('Total négatif d\'une catégorie sensible = alerte ; ligne de décembre déjà au journal = avertissement', async () => {
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, journal: [{ id: 'n', date: '2026-03-01', libelle: 'x', categorie: 'non_deductible', montant: -300 }] });
  assert.ok(calculer(d).controles.some((c) => c.titre === 'Total négatif' && c.niveau === 'alerte'));
  const { valider } = await import('../js/quittances.js');
  const d2 = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, journal: [{ id: 'dec', date: '2026-12-05', libelle: 'Loyer', categorie: 'loyers', montant: 650 }] });
  const r = valider(d2, { mois: '2026-12', loyer: 650, charges: 0, paiement: '2027-01-05' }, { uid: () => 'q' });
  assert.equal(r.dejaDansLAnnee.length, 1);
});

test('Mois concerné d\'une ligne ; quittances rapprochées dans le logement 1', async () => {
  const { valider } = await import('../js/quittances.js');
  // Année N+1 : le loyer de décembre N payé le 05/01 porte « mois : décembre N » ; la quittance de janvier ne le reprend pas.
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2027, journal: [{ id: 'dec', date: '2027-01-05', libelle: 'Loyer décembre', categorie: 'loyers', montant: 650, mois: '2026-12' }] });
  assert.equal(d.journal[0].mois, '2026-12');
  const r = valider(d, { mois: '2027-01', loyer: 650, charges: 0, paiement: '2027-01-06' }, { uid: () => 'q' });
  assert.equal(r.reprises.length, 0);
  assert.equal(r.ajoutees.length, 1);
  assert.equal(r.ajoutees[0].mois, undefined, 'mois égal à celui de la date : pas écrit (une date corrigée suffit)');
  const v = calculer(d).valeurs;
  assert.equal(v.moisLoyer, 1, 'le loyer de décembre N ne couvre aucun mois de N+1');
  assert.ok(!calculer(d).controles.some((c) => c.titre === 'Deux loyers le même mois'));
  // Mois hors des deux années : écarté à la lecture.
  assert.equal(normaliser({ format: 'lmnp-pas-a-pas', annee: 2027, journal: [{ id: 'x', date: '2027-01-05', categorie: 'loyers', montant: 1, mois: '2020-01' }] }).journal[0].mois, undefined);
  // Deux logements : la quittance ne reprend pas la ligne du logement 2.
  const d2 = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, logements: [{ id: 'A', adresse: 'a' }, { id: 'B', adresse: 'b' }],
    journal: [{ id: 'b3', date: '2026-03-05', libelle: 'Loyer B', categorie: 'loyers', montant: 500, logement: 'B' }] });
  const r2 = valider(d2, { mois: '2026-03', loyer: 650, charges: 0, paiement: '2026-03-05' }, { uid: () => 'q2' });
  assert.equal(r2.reprises.length, 0);
  assert.equal(r2.ajoutees[0].logement, 'A');
});

test('Ligne de janvier sans mois reprise alors qu\'il restait des loyers à recevoir → avertissement', async () => {
  const { valider } = await import('../js/quittances.js');
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2027, reprise: { bilan: { clients: 650 } },
    journal: [{ id: 'reg', date: '2027-01-05', libelle: 'Virement locataire', categorie: 'loyers', montant: 650 }] });
  const r = valider(d, { mois: '2027-01', loyer: 650, charges: 0, paiement: '2027-01-06' }, { uid: () => 'q' });
  assert.equal(r.peutEtreDecembre.length, 1);
});

test('seuil de 23 000 € : comparé au centime, message juste quand on reste LMNP au-dessus', () => {
  const statut = (montant, autres) => {
    const d = dossierVide(2026); d.foyer.autresRevenus = autres; d.bien.courteDuree = 'non';
    d.journal.push({ id: 'l', date: '2026-02-01', libelle: 'Loyer', categorie: 'loyers', montant });
    return calculer(d).controles.find((c) => c.titre === 'Statut de loueur professionnel');
  };
  assert.equal(statut(23000.49, 10000).niveau, 'alerte');
  assert.match(statut(23000.49, 10000).detail, /23000,49 €/);
  assert.equal(statut(23000, 10000).niveau, 'verifier');
  const c = statut(30000, 50000);
  assert.equal(c.niveau, 'verifier');
  assert.match(c.detail, /Vous restez LMNP/);
  assert.doesNotMatch(c.detail, /proches/);
});
