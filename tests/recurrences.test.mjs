// Tests du moteur des récurrences et des réglages (règles du script du classeur). Lancer : node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { dossierVide, calculer } from '../js/engine.js';
import {
  echeances, echeancesDetail, probleme, libelleEcheance, numeroter, dernierNumero, generer, recurrencesDuBail,
  ajouterRecurrence, verifierReglage, estActive, estVide, borner, SANS_JUSTIF, controler, textesGeneration,
} from '../js/recurrences.js';

const rec = (x = {}) => ({ id: 'R1', active: true, libelle: 'Loyer', categorie: 'loyers', frequence: 'mensuelle', debut: '2026-01-05', fin: '', variable: false, montant: 650, justif: 'echeance', dates: '', lien: '', remarque: '', jusqua: '', ...x });
const dossier = (recs = []) => { const d = dossierVide(2026); d.recurrences = recs; return d; };
const dates = (d) => d.journal.map((l) => l.date);

// ---------------------------------------------------------------- échéances
test('mensuelle : 12 échéances sur l\'année, bornes incluses', () => {
  const e = echeances(rec(), '2026-01-01', '2026-12-31');
  assert.equal(e.length, 12);
  assert.equal(e[0], '2026-01-05');
  assert.equal(e[11], '2026-12-05');
  assert.deepEqual(echeances(rec(), '2026-01-05', '2026-01-05'), ['2026-01-05']);
});

test('jour 31 : ramené au dernier jour du mois, sans dériver ensuite', () => {
  assert.deepEqual(echeances(rec({ debut: '2026-01-31' }), '2026-01-01', '2026-04-30'), ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
  assert.equal(echeances(rec({ debut: '2028-01-31' }), '2028-02-01', '2028-02-29')[0], '2028-02-29');
});

test('29/02 annuel : 28/02 les années non bissextiles', () => {
  assert.deepEqual(echeances(rec({ frequence: 'annuelle', debut: '2024-02-29' }), '2024-01-01', '2028-12-31'),
    ['2024-02-29', '2025-02-28', '2026-02-28', '2027-02-28', '2028-02-29']);
});

test('trimestrielle et semestrielle', () => {
  assert.deepEqual(echeances(rec({ frequence: 'trimestrielle', debut: '2025-11-15' }), '2026-01-01', '2026-12-31'), ['2026-02-15', '2026-05-15', '2026-08-15', '2026-11-15']);
  assert.deepEqual(echeances(rec({ frequence: 'semestrielle', debut: '2026-03-10' }), '2026-01-01', '2026-12-31'), ['2026-03-10', '2026-09-10']);
});

test('date de fin et première échéance comme bornes', () => {
  assert.deepEqual(echeances(rec({ debut: '2026-06-05', fin: '2026-08-04' }), '2026-01-01', '2026-12-31'), ['2026-06-05', '2026-07-05']);
});

test('dates choisies : plusieurs années, année facultative, 29/02 seulement les années bissextiles', () => {
  const r = rec({ frequence: 'dates', debut: '2026-01-01', dates: '15/07; 15/01, 29/02, 10/03/2027' });
  assert.deepEqual(echeances(r, '2026-01-01', '2028-03-01'), ['2026-01-15', '2026-07-15', '2027-01-15', '2027-03-10', '2027-07-15', '2028-01-15', '2028-02-29']);
  const e = echeancesDetail(rec({ frequence: 'dates', dates: '31/04, 1/13, abc, 10/10' }), '2026-01-01', '2026-12-31');
  assert.deepEqual(e.erreurs, ['date impossible « 31/04 »', 'date impossible « 1/13 »', 'date illisible « abc »']);
  assert.deepEqual(e.cles, ['2026-10-10']);
});

test('libellés des échéances : mois et année, ou année seule si annuelle', () => {
  assert.equal(libelleEcheance(rec(), '2026-01-05'), 'Loyer — janvier 2026');
  assert.equal(libelleEcheance(rec({ libelle: 'Copro', frequence: 'trimestrielle' }), '2026-04-01'), 'Copro — avril 2026');
  assert.equal(libelleEcheance(rec({ libelle: 'TF', frequence: 'dates' }), '2026-10-15'), 'TF — octobre 2026');
  assert.equal(libelleEcheance(rec({ libelle: 'PNO', frequence: 'annuelle' }), '2026-09-01'), 'PNO — 2026');
});

// ---------------------------------------------------------------- contrôle
test('problèmes : mêmes règles et messages que la colonne Contrôle', () => {
  assert.equal(probleme(rec()), '');
  assert.equal(probleme({ libelle: '', categorie: '', debut: '', montant: null }), '', 'ligne vide');
  assert.equal(probleme(rec({ libelle: '' })), 'ligne incomplète');
  assert.equal(probleme(rec({ categorie: '' })), 'ligne incomplète');
  assert.equal(probleme(rec({ debut: '' })), 'ligne incomplète');
  assert.equal(probleme(rec({ debut: '2026-02-30' })), 'ligne incomplète');
  assert.equal(probleme(rec({ categorie: 'xyz' })), 'catégorie inconnue');
  assert.equal(probleme(rec({ frequence: 'hebdo' })), 'fréquence inconnue');
  assert.equal(probleme(rec({ montant: null })), 'montant fixe manquant');
  assert.equal(probleme(rec({ montant: '650' })), 'montant fixe manquant');
  assert.equal(probleme(rec({ montant: -5 })), 'montant fixe manquant');
  assert.equal(probleme(rec({ montant: null, variable: true })), '');
  assert.equal(probleme(rec({ frequence: 'dates', dates: '' })), 'dates choisies manquantes');
  assert.equal(probleme(rec({ frequence: 'dates', dates: '15/01, 32/01' })), 'dates choisies : date impossible « 32/01 »');
  assert.equal(probleme(rec({ frequence: 'dates', dates: '15 janvier' })), 'dates choisies : date illisible « 15 janvier »');
  assert.equal(probleme(rec({ frequence: 'dates', dates: '29/02' })), '');
  assert.equal(probleme(rec({ fin: '2025-12-31' })), 'fin avant la première échéance');
});

test('« Active » : tout sauf « non », sans tenir compte de la casse', () => {
  for (const v of [true, 'Oui', 'OUI', 'oui ', '', undefined, 'x']) assert.equal(estActive({ active: v }), true, String(v));
  for (const v of [false, 'Non', 'NON', ' non ']) assert.equal(estActive({ active: v }), false, String(v));
});

// ---------------------------------------------------------------- numérotation
test('numéros jamais réattribués : max sur les récurrences et le journal', () => {
  const d = dossier([rec({ id: 'R1' }), rec({ id: '', libelle: 'Internet', categorie: 'internet' }), rec({ id: 'R7', libelle: 'Copro', categorie: 'copro' })]);
  numeroter(d);
  assert.deepEqual(d.recurrences.map((r) => r.id), ['R1', 'R8', 'R7']);
  generer(d, '2026-01-31', { ecrire: true });
  d.recurrences = d.recurrences.filter((r) => r.id !== 'R8');
  assert.equal(dernierNumero(d), 8, 'R8 supprimée mais encore au journal');
  assert.equal(ajouterRecurrence(d, { libelle: 'Box', categorie: 'internet', frequence: 'mensuelle', debut: '2026-01-10', montant: 30 }).rec.id, 'R9');
});

test('copies : celle dont le libellé correspond au journal garde le numéro, l\'autre repart à zéro', () => {
  const d = dossier([rec({ id: 'R1', libelle: 'Loyer' })]);
  generer(d, '2026-02-28', { ecrire: true });
  d.recurrences.unshift(rec({ id: 'R1', libelle: 'Loyer garage', jusqua: '2026-02-28' }));
  const neufs = numeroter(d);
  assert.equal(neufs.length, 1);
  assert.equal(d.recurrences[0].id, 'R2');
  assert.equal(d.recurrences[0].jusqua, '', 'mémoire remise à zéro');
  assert.equal(d.recurrences[1].id, 'R1');
  assert.equal(d.recurrences[1].jusqua, '2026-02-28');
  generer(d, '2026-02-28', { ecrire: true });
  assert.equal(d.journal.filter((l) => l.libelle.startsWith('Loyer garage')).length, 2);
});

// ---------------------------------------------------------------- génération
test('génération : lignes conformes, mémoire posée, pas de doublon en relançant', () => {
  const d = dossier([rec({ justif: 'aucun' })]);
  const apercu = generer(d, '2026-03-31');
  assert.equal(apercu.total, 3);
  assert.equal(d.journal.length, 0, "l'aperçu n'écrit rien");
  assert.equal(d.recurrences[0].jusqua, '');
  assert.equal(textesGeneration.apercu(apercu), "3 écriture(s) à créer jusqu'au 31/03/2026.");
  assert.equal(textesGeneration.ligne(apercu.resume[0]), 'Loyer : 3 à créer, 0 déjà présente(s)');
  const g = generer(d, '2026-03-31', { ecrire: true });
  assert.equal(textesGeneration.fait(g), '3 écriture(s) créée(s) dans le journal. Les montants variables sont à compléter.');
  assert.deepEqual({ ...d.journal[0], id: 'x' }, { id: 'x', date: '2026-01-05', libelle: 'Loyer — janvier 2026', categorie: 'loyers', montant: 650, justificatif: SANS_JUSTIF, remarque: '', ref: 'R1|2026-01-05' });
  assert.equal(d.recurrences[0].jusqua, '2026-03-31');
  assert.equal(generer(d, '2026-03-31', { ecrire: true }).total, 0);
  d.recurrences[0].jusqua = '';
  const g2 = generer(d, '2026-04-30', { ecrire: true });
  assert.equal(g2.total, 1);
  assert.deepEqual(g2.resume[0], { id: 'R1', libelle: 'Loyer', nouvelles: 1, deja: 3, dates: ['2026-04-05'] });
});

test('une ligne saisie à la main identique (date, catégorie, libellé) n\'est pas recréée', () => {
  const d = dossier([rec()]);
  d.journal.push({ id: 'm', date: '2026-01-05', libelle: 'Loyer — janvier 2026', categorie: 'loyers', montant: 600, justificatif: '', remarque: '' });
  const g = generer(d, '2026-02-28', { ecrire: true });
  assert.equal(g.total, 1);
  assert.equal(g.resume[0].deja, 1);
});

test('montant variable : ligne sans montant ; période : justificatif repris', () => {
  const d = dossier([rec({ libelle: 'Électricité', categorie: 'energie', variable: true, montant: null, justif: 'periode', lien: 'contrat-edf.pdf' })]);
  generer(d, '2026-01-31', { ecrire: true });
  assert.equal(d.journal[0].montant, null);
  assert.equal(d.journal[0].justificatif, 'contrat-edf.pdf');
  const e = dossier([rec()]);
  generer(e, '2026-01-31', { ecrire: true });
  assert.equal(e.journal[0].justificatif, '');
});

test('pas de doublon entre deux récurrences identiques', () => {
  const d = dossier([rec({ id: 'R1' }), rec({ id: 'R2' })]);
  const g = generer(d, '2026-02-28', { ecrire: true });
  assert.equal(g.total, 2);
  assert.deepEqual(d.journal.map((l) => l.ref), ['R1|2026-01-05', 'R1|2026-02-05']);
  assert.deepEqual(g.resume[1], { id: 'R2', libelle: 'Loyer', nouvelles: 0, deja: 2, dates: [] });
  assert.equal(d.recurrences[1].jusqua, '2026-02-28');
});

test('copie exacte (même numéro) : renumérotée, sans doublon', () => {
  const d = dossier([rec({ id: 'R1' }), rec({ id: 'R1' })]);
  const g = generer(d, '2026-02-28', { ecrire: true });
  assert.deepEqual(d.recurrences.map((r) => r.id), ['R1', 'R2']);
  assert.equal(g.total, 2);
});

test('désactivation : période sautée définitivement, puis reprise à la réactivation', () => {
  const d = dossier([rec({ active: 'Non' })]);
  const g = generer(d, '2026-03-31', { ecrire: true });
  assert.equal(g.total, 0);
  assert.deepEqual(g.ignorees, []);
  assert.equal(d.recurrences[0].jusqua, '2026-03-31');
  d.recurrences[0].active = 'oui';
  generer(d, '2026-05-31', { ecrire: true });
  assert.deepEqual(dates(d), ['2026-04-05', '2026-05-05']);
});

test('mémoire jamais posée avant la première échéance (première échéance déplacée)', () => {
  const d = dossier([rec({ debut: '2026-06-05' })]);
  const g = generer(d, '2026-03-31', { ecrire: true });
  assert.deepEqual(g.ignorees, ['Loyer : première échéance le 05/06/2026, après la date choisie']);
  assert.equal(d.recurrences[0].jusqua, '');
  d.recurrences[0].debut = '2026-02-05';
  generer(d, '2026-03-31', { ecrire: true });
  assert.deepEqual(dates(d), ['2026-02-05', '2026-03-05']);
  const e = dossier([rec({ debut: '2026-06-05', active: false })]);
  generer(e, '2026-03-31', { ecrire: true });
  assert.equal(e.recurrences[0].jusqua, '');
});

test('première échéance repoussée après une génération', () => {
  const d = dossier([rec()]);
  generer(d, '2026-02-28', { ecrire: true });
  d.recurrences[0].debut = '2026-05-20';
  generer(d, '2026-06-30', { ecrire: true });
  assert.deepEqual(dates(d), ['2026-01-05', '2026-02-05', '2026-05-20', '2026-06-20']);
});

test('récurrence à corriger : ignorée avec sa raison, mémoire intacte', () => {
  const d = dossier([rec({ frequence: 'dates', dates: '15/01, 45/02' }), rec({ id: 'R2', libelle: '', montant: 10 })]);
  const g = generer(d, '2026-12-31', { ecrire: true });
  assert.equal(g.total, 0);
  assert.deepEqual(g.ignorees, ['Loyer : dates choisies : date impossible « 45/02 »', 'Ligne 2 : ligne incomplète']);
  assert.equal(d.recurrences[0].jusqua, '');
  assert.match(probleme(d.recurrences[0]), /impossible/);
  assert.equal(d.recurrences[0].probleme, undefined, 'J-36 : rien de calculé n\'est écrit dans le dossier');
});

test('fin avant début : signalée, rien n\'est généré', () => {
  const d = dossier([rec({ debut: '2026-05-05', fin: '2026-04-01' })]);
  const g = generer(d, '2026-12-31', { ecrire: true });
  assert.equal(g.total, 0);
  assert.deepEqual(g.ignorees, ['Loyer : fin avant la première échéance']);
});

test('date limite bornée à la fin de l\'exercice ; la case de l\'écran est bornée à l\'année', () => {
  const d = dossier([rec({ debut: '2025-01-05' })]);
  assert.equal(borner(d, '2027-06-01'), '2026-12-31');
  assert.equal(borner(d, '2025-06-01'), '2026-01-01');
  const g = generer(d, '2030-01-01', { ecrire: true });
  assert.equal(g.jusqua, '2026-12-31');
  assert.equal(g.total, 12);
  assert.ok(d.journal.every((l) => l.date.startsWith('2026')));
  assert.equal(generer(dossier([rec()]), '2025-12-31').total, 0, 'date avant l\'exercice : rien');
});

test('les écritures générées entrent dans le calcul et le contrôle du dossier', () => {
  const d = dossier([rec()]);
  generer(d, '2026-12-31', { ecrire: true });
  assert.equal(calculer(d).valeurs.p218, 7800);
  const e = dossier([rec(), rec({ id: 'R2', libelle: '' })]);
  controler(e);
  assert.equal(calculer(e).controles.find((x) => x.titre === 'Récurrences à corriger').niveau, 'verifier');
});

// ---------------------------------------------------------------- ajout
test('ajouterRecurrence : règles et messages de la fenêtre', () => {
  const d = dossier();
  const base = { libelle: 'Copro', categorie: 'copro', frequence: 'trimestrielle', debut: '2026-01-01', montant: '310,5' };
  assert.equal(ajouterRecurrence(d, { ...base, montant: '' }).erreur, 'Récurrence non enregistrée : montant fixe manquant.');
  assert.equal(ajouterRecurrence(d, { ...base, montant: 'abc' }).erreur, 'Montant : montant illisible (exemple : 650 ou 650,50).');
  assert.equal(ajouterRecurrence(d, { ...base, libelle: '=SOMME(A1)' }).erreur, 'Libellé : ne doit pas commencer par =, +, - ou @.');
  assert.equal(ajouterRecurrence(d, { ...base, remarque: '@x' }).erreur, 'Remarque : ne doit pas commencer par =, +, - ou @.');
  assert.equal(ajouterRecurrence(d, { ...base, fin: '2026-13-01' }).erreur, 'Date de fin invalide.');
  assert.equal(ajouterRecurrence(d, { ...base, frequence: 'dates', dates: '15/01, 31/04, xx' }).erreur, 'Dates choisies : date impossible « 31/04 », date illisible « xx ».');
  assert.equal(ajouterRecurrence(d, { ...base, fin: '2025-01-01' }).erreur, 'Récurrence non enregistrée : fin avant la première échéance.');
  assert.equal(ajouterRecurrence(d, {}).erreur, 'Récurrence non enregistrée : ligne incomplète.');
  assert.equal(d.recurrences.length, 0);
  const ok = ajouterRecurrence(d, { ...base, justif: 'bizarre' });
  assert.equal(ok.ok, true);
  assert.deepEqual([ok.rec.id, ok.rec.montant, ok.rec.justif, ok.rec.active, ok.rec.jusqua], ['R1', 310.5, 'echeance', true, '']);
  assert.equal(ajouterRecurrence(d, { ...base, variable: 'variable', montant: 'abc' }).rec.montant, null);
});

// ---------------------------------------------------------------- bail
test('recurrencesDuBail : bail commencé en cours d\'année', () => {
  const d = dossier();
  assert.equal(recurrencesDuBail(d).raison, 'indiquez le loyer hors charges');
  Object.assign(d.gestion, { bailDebut: '2026-04-10', loyerHC: 600, charges: 50, chargesMode: 'Forfait', jourPaiement: 5 });
  const r = recurrencesDuBail(d);
  assert.deepEqual(r.faites, ['Loyer', 'Charges']);
  assert.deepEqual(d.recurrences.map((x) => [x.id, x.libelle, x.categorie, x.debut, x.montant, x.justif]), [
    ['R1', 'Loyer', 'loyers', '2026-05-05', 600, 'aucun'], ['R2', 'Charges', 'charges_refact', '2026-05-05', 50, 'aucun']]);
  const r2 = recurrencesDuBail(d);
  assert.equal(r2.ok, false);
  assert.match(r2.raison, /existent déjà/);
  generer(d, '2026-12-31', { ecrire: true });
  assert.equal(d.journal.filter((l) => l.categorie === 'loyers').length, 8);
});

test('recurrencesDuBail : bail ancien, jour par défaut, jour 31, jour du début', () => {
  const d = dossier();
  Object.assign(d.gestion, { bailDebut: '2023-09-15', loyerHC: 700, charges: 0, jourPaiement: null });
  recurrencesDuBail(d);
  assert.deepEqual(d.recurrences.map((x) => x.debut), ['2026-01-01']);
  const e = dossier();
  Object.assign(e.gestion, { bailDebut: '2026-02-10', loyerHC: 700, charges: 40, jourPaiement: 31 });
  recurrencesDuBail(e);
  assert.equal(e.recurrences[0].debut, '2026-02-28');
  const f = dossier();
  Object.assign(f.gestion, { bailDebut: '2026-03-05', loyerHC: 700, jourPaiement: 5 });
  recurrencesDuBail(f);
  assert.equal(f.recurrences[0].debut, '2026-03-05');
});

// ---------------------------------------------------------------- réglages
test('verifierReglage : mêmes types et messages', () => {
  assert.deepEqual(verifierReglage('texte', ''), { ok: true, valeur: '' });
  assert.deepEqual(verifierReglage('texte', '=HYPERLINK()'), { ok: false, msg: 'ne doit pas commencer par =, +, - ou @' });
  assert.deepEqual(verifierReglage('siret', '732 829 320 00074'), { ok: true, valeur: '73282932000074' });
  assert.deepEqual(verifierReglage('siret', '12345'), { ok: false, msg: 'le SIRET doit avoir 14 chiffres' });
  assert.equal(verifierReglage('mail', 'a.b@exemple.fr').ok, true);
  assert.equal(verifierReglage('mail', 'a.b@exemple').msg, 'adresse mail invalide');
  assert.equal(verifierReglage('date', '2026-02-30').msg, 'date invalide');
  assert.deepEqual(verifierReglage('montant', '1 234,567 €'), { ok: true, valeur: 1234.57 });
  assert.equal(verifierReglage('montant', '-5').msg, 'un montant ne peut pas être négatif ici');   // J-32
  assert.equal(verifierReglage('montant', 'abc').msg, 'montant illisible (exemple : 650 ou 650,50)');
  assert.deepEqual(verifierReglage('jour', '31'), { ok: true, valeur: 31 });
  assert.equal(verifierReglage('jour', '4.5').msg, 'jour entre 1 et 31');
  assert.equal(verifierReglage('jour', '0').msg, 'jour entre 1 et 31');
  assert.equal(verifierReglage('choix:Forfait|Provision', 'Provision').ok, true);
  assert.equal(verifierReglage('choix:Forfait|Provision', 'Autre').msg, 'choix invalide');
  assert.equal(estVide({}), true);
});
