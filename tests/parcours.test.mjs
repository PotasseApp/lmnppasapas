// Rien d'oublié en silence : biens, prêt, liasse de l'an dernier, saisie de l'année, cases déjà recopiées.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide, etatDossier } from '../js/engine.js';
import { cheminModifiable, modifier, normaliser, remplacer, store } from '../js/store.js';
import { construireAnneeSuivante } from '../js/annee.js';
import { caseChangee, caseFaite, cleLiasse, etapeFaite, manques, valider } from '../js/etapes.js';

const loyer = (m, x = {}) => ({ id: 'l' + m, date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 700, justificatif: 'x', remarque: '', ...x });
const bien = (x) => ({ id: 'b', designation: 'Logement', poste: 'constructions', miseEnService: '2026-01-01', valeur: 100000, duree: 30, cumulDebut: 0, ...x });
const terrain = bien({ id: 't', designation: 'Terrain', poste: 'terrains', valeur: 20000, duree: null });
const c = (d, titre) => calculer(d).controles.find((x) => x.titre === titre);
const relire = (d) => normaliser(JSON.parse(JSON.stringify(d)));

test('aucun bien : dit d\'abord, bloquant dès que la suite est commencée', () => {
  const d = dossierVide(2026);
  assert.equal(c(d, 'Biens amortis').niveau, 'verifier');
  d.journal = [loyer(1)];
  assert.deepEqual([c(d, 'Biens amortis').niveau, c(d, 'Biens amortis').etape], ['alerte', 3]);
  d.immos = [bien({ poste: 'autres', designation: 'Canapé' })];
  assert.equal(c(d, 'Logement absent des biens').niveau, 'verifier');
  d.immos = [bien()];
  assert.equal(c(d, 'Logement absent des biens'), undefined);
  assert.equal(c(d, 'Part du terrain').niveau, 'verifier', 'terrain compris dans le prix');
  d.immos.push(terrain);
  assert.equal(c(d, 'Part du terrain'), undefined);
});

test('prêt : la question reste posée tant qu\'on n\'a pas répondu', () => {
  const d = dossierVide(2026); d.journal = [loyer(1)];
  assert.deepEqual([c(d, 'Prêt').niveau, c(d, 'Prêt').etape], ['verifier', 4]);
  d.emprunt.aucun = false;
  assert.equal(c(d, 'Prêt').niveau, 'verifier', 'prêt annoncé, rien de saisi');
  assert.ok(!etapeFaite(4, d, calculer(d)));
  d.emprunt.aucun = true;
  assert.equal(c(d, 'Prêt').niveau, 'ok');
  assert.ok(valider(4, d, calculer(d)) && etapeFaite(4, d, calculer(d)));
  d.reprise.emprunt = 1000;   // petit montant en case 156 et « pas de prêt » : la caution du locataire, à vérifier
  assert.equal(c(d, 'Prêt').niveau, 'verifier');
  assert.match(c(d, 'Prêt').detail, /caution/);
  d.reprise.emprunt = 100000;
  assert.equal(c(d, 'Prêt'), undefined);
  assert.ok(!etapeFaite(4, d, calculer(d)), 'un prêt saisi l\'emporte sur la réponse');
});

test('liasse de l\'an dernier : sans réponse, jamais « prêt », et l\'ancien « faux » par défaut n\'est pas une réponse', () => {
  const d = dossierVide(2026), T = "Liasse de l'an dernier";
  assert.equal(c(d, T).niveau, 'verifier');
  d.journal = [loyer(1)];
  assert.deepEqual([c(d, T).niveau, c(d, T).etape], ['alerte', 2]);
  d.reprise.premierReel = true;
  assert.equal(c(d, T), undefined);
  const vieux = dossierVide(2026); vieux.reprise.premierReel = false;
  assert.equal(relire(vieux).reprise.premierReel, null);
  vieux.reprise.brut = 1000;
  assert.equal(relire(vieux).reprise.premierReel, false);
  assert.equal(c(construireAnneeSuivante(d), T), undefined, 'dossier issu de l\'an dernier');
});

test('première année au réel : l\'amortissement déjà couru en micro-BIC est chiffré', () => {
  const d = dossierVide(2026); d.reprise.premierReel = true;
  d.immos = [bien({ miseEnService: '2024-01-01', valeur: 90000 })];
  const r = calculer(d);
  assert.match(r.immos[0].problemes.join(), /Cumul au 1er janvier à indiquer : 6000,00 €/);   // 90 000 / 30 × 2 ans
  d.immos[0].cumulDebut = 6000;
  assert.deepEqual(calculer(d).immos[0].problemes, []);
  assert.equal(calculer(d).valeurs.c254, 3000, 'la dotation de l\'année ne change pas');
  d.immos[0].miseEnService = '1980-01-01'; d.immos[0].cumulDebut = 0;
  assert.match(calculer(d).immos[0].problemes.join(), /90000,00 €/, 'jamais plus que la valeur');
  d.reprise.premierReel = false;
  assert.match(calculer(d).immos[0].problemes.join(), /sans cumul/);
});

test('étape 6 : seulement quand les cinq premières sont faites', () => {
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'X', prenom: 'Y', courteDuree: 'non' });
  d.reprise.premierReel = true; d.emprunt.aucun = true;
  d.immos = [bien({ miseEnService: '2025-01-01', cumulDebut: 3333.33 }), { ...terrain, miseEnService: '2025-01-01' }];
  d.journal = [loyer(1)]; d.cloture.dispo = 0;
  assert.notEqual(etatDossier(calculer(d).controles), 'bloquant');
  d.bien.siret = '12345678900011'; d.logements[0].adresse = '1 rue de l\'Exemple';
  assert.ok(!etapeFaite(5, d, calculer(d)) && !etapeFaite(6, d, calculer(d)), 'un seul loyer');
  assert.match(manques(6, d, calculer(d)).join(), /étapes 1, 2, 3, 4, 5/i);
  for (const n of [1, 2, 3, 4, 5]) assert.ok(valider(n, d, calculer(d)), `étape ${n}`);
  assert.ok(!etapeFaite(6, d, calculer(d)), 'les points restent à relire');
  assert.ok(valider(6, d, calculer(d)) && etapeFaite(6, d, calculer(d)));
  d.foyer.autresRevenus = 30000;
  assert.ok(etapeFaite(6, d, calculer(d)), 'un point réglé ne rouvre pas la relecture');
  d.immos = d.immos.filter((x) => x.poste !== 'terrains');
  assert.ok(!etapeFaite(6, d, calculer(d)), 'un nouveau point à vérifier la rouvre');
  d.immos.push({ ...terrain, miseEnService: '2025-01-01' });
  d.emprunt.aucun = null;
  assert.ok(!etapeFaite(6, d, calculer(d)));
});

test('étape 7 : une case dont le montant change se décoche et le dit', () => {
  const d = dossierVide(2026); d.journal = [loyer(1)];
  const l = () => calculer(d).liasse.find((x) => x.form === '2033-B' && Number(x.valeur) === calculer(d).valeurs.p218);
  const avant = l();
  d.liasseFaites[cleLiasse(avant)] = String(avant.valeur);
  assert.ok(caseFaite(d, avant) && !caseChangee(d, avant));
  d.journal.push(loyer(2));
  const apres = calculer(d).liasse.find((x) => cleLiasse(x) === cleLiasse(avant));
  assert.ok(!caseFaite(d, apres) && caseChangee(d, apres));
  assert.equal(relire(d).liasseFaites[cleLiasse(avant)], '700');
  const avis = [];
  const ancien = JSON.parse(JSON.stringify(d)); ancien.liasseFaites = { [cleLiasse(avant)]: true, 'depot:acces': true };
  assert.deepEqual({ ...normaliser(ancien, avis).liasseFaites }, { 'depot:acces': true });
  assert.match(avis.join(), /recochez-la à l'étape 7/);
});

test('chaque point mène à l\'écran où il se corrige', () => {
  const ou = (x) => x.aller || x.etape;
  const d = dossierVide(2026);
  d.reprise.premierReel = false; d.reprise.brut = 100000; d.reprise.capitaux = 100000;
  assert.equal(ou(c(d, 'Reprise : valeur des biens')), 3, 'bien ancien manquant');
  d.emprunt.mois[8].capital = 200;
  assert.equal(ou(c(d, 'Emprunt sans capital de départ')), 4, 'première échéance en septembre : prêt de l\'année');
  d.emprunt.mois[0].capital = 200;
  assert.equal(ou(c(d, 'Emprunt sans capital de départ')), 2, 'échéance dès janvier : prêt déjà en cours');
  d.gestion.bailType = 'Bail mobilité'; d.gestion.depot = 500;
  assert.equal(ou(c(d, 'Bail mobilité')), 'reglages');
  d.recurrences = [{ id: 'R1', active: true, libelle: '', categorie: '', frequence: '', debut: '', montant: null }];
  assert.equal(ou(c(d, 'Récurrences à corriger')), 'recurrences');
});

test('réponses gardées dans le fichier, remises à zéro l\'année suivante', () => {
  const d = dossierVide(2026); d.emprunt.aucun = true; d.saisieFinie = true;
  assert.deepEqual([relire(d).emprunt.aucun, relire(d).saisieFinie], [true, true]);
  assert.equal(normaliser({ ...JSON.parse(JSON.stringify(d)), saisieFinie: 'oui', emprunt: { aucun: 'oui' } }).emprunt.aucun, null);
  const n = construireAnneeSuivante(d);
  assert.deepEqual([n.emprunt.aucun, n.saisieFinie], [null, false]);
  assert.ok(cheminModifiable('emprunt.aucun') && cheminModifiable('saisieFinie'));
});

test('nature d\'un bien : un terrain perd sa durée, un logement ne garde pas les 5 ans d\'un meuble', () => {
  const d = dossierVide(2026); d.immos = [bien({ poste: 'autres', duree: 5 })]; remplacer(d);
  const passe = (poste) => { modifier('immos#b.poste', poste); return store.dossier.immos[0].duree; };
  assert.deepEqual([passe('terrains'), passe('autres'), passe('constructions')], [null, 5, null]);
  assert.match(calculer(store.dossier).immos[0].problemes.join(), /Durée manquante/);
  modifier('immos#b.duree', 40); assert.equal(passe('constructions'), 40, 'une durée choisie reste');
  modifier('immos#b.duree', 5);
  assert.equal(c(store.dossier, "Durée d'un logement").niveau, 'verifier', 'logement amorti en 5 ans : signalé');
});

test('budget 2027 : prévenir sans rien calculer, seulement si le dossier peut être touché', () => {
  const d = dossierVide(2026); d.immos = [bien({ valeur: 100000, duree: 20 })];   // 5 000 € par an, limite 2 500 €
  const x = c(d, 'Budget 2027');
  assert.equal(x.niveau, 'verifier'); assert.match(x.detail.replace(/\s/g, ' '), /5 000 €.*2 500 €.*si 2026 est concernée/);
  assert.equal(calculer(d).valeurs.c254, 5000, 'aucun calcul changé');
  d.immos[0].duree = 50; assert.equal(c(d, 'Budget 2027').niveau, 'ok');
  Object.assign(d.immos[0], { valeur: 600000, duree: 40 }); assert.match(c(d, 'Budget 2027').detail.replace(/\s/g, ' '), /environ 10 000 €/, 'plafond de 10 000 €');
  Object.assign(d.immos[0], { valeur: 100000, duree: 50 }); d.bien.courteDuree = 'oui'; assert.match(c(d, 'Budget 2027').detail.replace(/\s/g, ' '), /1,5 %.*1 500 €/, 'tourisme');
  const v = dossierVide(2025); v.immos = [bien({ miseEnService: '2025-01-01', duree: 20 })]; assert.equal(c(v, 'Budget 2027'), undefined);
});

test('bouton retour : chaque écran entre dans l\'historique', async () => {
  const app = (await import('node:fs')).readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const f = app.slice(app.indexOf('function allerA('), app.indexOf('// ---', app.indexOf('function allerA(')));
  assert.match(f, /history\.pushState\(\{ ecran: true \}/); assert.doesNotMatch(f, /replaceState/);
});
