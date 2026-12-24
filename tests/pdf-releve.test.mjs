// Relevé de compte en PDF : chaque mise en page est lue au centime, et une lecture fausse ne passe jamais en silence.
// Les PDF sont inventés (tests/pdf/releves.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lireRelevePdf, lireRelevePages, assemblerReleves } from '../js/pdf-releve.js';
import { analyserReleve, lignesAEcrire } from '../js/releve.js';
import { dossierVide } from '../js/engine.js';

const pdf = (f) => new Uint8Array(fs.readFileSync(new URL(`./pdf/${f}.pdf`, import.meta.url)));
const lu = (f) => lireRelevePdf(pdf(`releve-${f}`), `${f}.pdf`);
const dossier = () => dossierVide(2026);
const textes = (c, n) => c.filter((x) => x.niveau === n).map((x) => x.texte).join(' ');
const ops = (L) => L.ops.map((o) => [o.date, o.montant]);

test('dates courtes, deux pages, à cheval sur deux années : chaque opération dans la bonne année, avec le bon signe', async () => {
  const L = assemblerReleves([await lu('valeur')], 2026);
  assert.deepEqual(ops(L), [['2025-12-19', 650], ['2025-12-28', -43.1], ['2025-12-30', -74], ['2026-01-02', 1250.5], ['2026-01-03', -8.55], ['2026-01-05', -210], ['2026-01-09', -20], ['2026-01-09', -20]]);
  assert.equal(L.ops[0].libelle, 'VIR SEPA RECU /DE LOCATAIRE FICTIF /MOTIF LOYER DECEMBRE');
  assert.match(textes(L.constats, 'ok'), /1\s624,85/);
  assert.doesNotMatch(JSON.stringify(L.ops), /EMETTEUR|ABC123|XYZ456|satisfaction|MME EXEMPLE/);
  const a = analyserReleve(L, dossier());
  assert.equal(a.lignes.filter((o) => o.statut === 'hors').length, 3);
  // Deux retraits identiques sur un relevé juste : deux vraies opérations.
  assert.equal(a.lignes.filter((o) => o.statut === 'doublon').length, 0);
  assert.equal(a.lignes.filter((o) => o.statut === 'nouvelle').length, 5);
});

test('autres mises en page : deux dates, dates entières, montant signé', async () => {
  assert.deepEqual(ops(assemblerReleves([await lu('deux-dates')], 2026)), [['2026-03-02', 650], ['2026-03-05', -12.35], ['2026-03-16', -1030.2], ['2026-03-27', 15]]);
  const s = assemblerReleves([await lu('signe')], 2026);
  assert.deepEqual(ops(s), [['2026-05-02', 650], ['2026-05-12', -29.99], ['2026-05-28', -120]]);
  assert.match(textes(s.constats, 'ok'), /lu en entier/);
});

test('deux comptes dans le même PDF : lus tous les deux, et c\'est dit', async () => {
  const L = assemblerReleves([await lu('deux-comptes')], 2026);
  assert.deepEqual(ops(L), [['2026-04-01', 650], ['2026-04-14', -1080.4], ['2026-04-10', 1200]]);
  assert.match(textes(analyserReleve(L, dossier()).constats, 'avertissement'), /2 comptes/);
});

test('solde qui ne tombe pas juste : erreur, avec le nom du fichier ; sans solde : à vérifier', async () => {
  assert.match(textes(assemblerReleves([await lu('faux')], 2026).constats, 'erreur'), /faux\.pdf.*pas bon.*1\s624,85.*1\s629,85/);
  assert.match(textes(assemblerReleves([await lu('sans-solde')], 2026).constats, 'avertissement'), /impossible de vérifier/);
});

test('plusieurs relevés : remis dans l\'ordre, mois manquant signalé, même fichier compté une fois', async () => {
  const [a, b, c] = [await lu('valeur'), await lu('mois-suivant'), await lu('deux-dates')];
  const suite = assemblerReleves([b, a], 2026);
  assert.equal(suite.ops.length, 10); assert.equal(suite.ops[0].date, '2025-12-19');
  assert.equal(textes(suite.constats, 'avertissement'), '');
  assert.match(textes(assemblerReleves([a, b, c], 2026).constats, 'avertissement'), /mois-suivant.*deux-dates.*ne se suivent pas/);
  const deux = assemblerReleves([a, await lu('valeur')], 2026);
  assert.equal(deux.ops.length, 8); assert.match(textes(deux.constats, 'info'), /deux fois/);
});

test('les opérations lues vont jusqu\'au journal, et une seconde lecture n\'ajoute rien', async () => {
  const d = dossier(), L = assemblerReleves([await lu('valeur')], 2026);
  const a = analyserReleve(L, d), choix = Object.fromEntries(a.lignes.filter((o) => o.statut === 'nouvelle').map((o) => [o.n, o.montant > 0 ? 'loyers' : 'copro']));
  const w = lignesAEcrire(a, choix, d, d.logements?.[0]?.id || '');
  assert.equal(w.ok, true, w.erreurs.join()); assert.equal(w.lignes.length, 5);
  d.journal = w.lignes.map((l, i) => ({ id: `x${i}`, ...l }));
  assert.equal(analyserReleve(L, d).lignes.filter((o) => o.statut === 'deja').length, 5);
});

test('PDF qui n\'est pas un relevé : la raison est dite', async () => {
  await assert.rejects(lireRelevePdf(pdf('quadrille'), 'pret.pdf'), /pret\.pdf.*CSV ou OFX/);
  await assert.rejects(lireRelevePdf(pdf('scan'), 's.pdf'), /scan ou une photo.*CSV ou OFX/);
  await assert.rejects(lireRelevePdf(pdf('motdepasse'), 'm.pdf'), /mot de passe/);
});

const M = (y, ...c) => c.map(([s, x, f]) => ({ s, x: f ? f - s.length * 4 : x, l: s.length * 4, y, h: 8 }));
const page = (...lignes) => [M(100, ['Du 01/02/2026 au 28/02/2026', 40]), M(120, ['Date', 30], ['Opérations', 80], ['Débit', 0, 450], ['Crédit', 0, 540]), ...lignes].flat();
test('ligne douteuse : jamais écartée en silence', () => {
  const S = (y, t, v) => M(y, [t, 80], [v, 0, 540]);
  // Montant sans date : le compte n'est pas bon, la ligne reste et elle est illisible.
  const L = lireRelevePages([page(S(140, 'SOLDE AU 01/02/2026', '100,00'), M(160, ['03/02', 30], ['EDF', 80], ['10,00', 0, 450]), M(200, ['LIGNE SANS DATE', 80], ['5,00', 0, 450]), S(240, 'SOLDE AU 28/02/2026', '85,00'))]);
  assert.equal(L.comptes[0].preuve, 'faux'); assert.equal(L.comptes[0].ops.at(-1).montant, null);
  // Deux montants sur la même ligne : on ne choisit pas.
  const D = lireRelevePages([page(M(160, ['03/02', 30], ['EDF', 80], ['10,00', 0, 450], ['12,00', 0, 540]), M(180, ['04/02', 30], ['EAU', 80], ['7,00', 0, 450]))]);
  assert.equal(D.comptes[0].ops[0].montant, null);
  // Année introuvable : refusé.
  assert.match(lireRelevePages([page(M(160, ['03/02', 30], ['EDF', 80], ['10,00', 0, 450])).slice(1)]).erreur, /année/);
});

test('texte énorme ou piégé : lu en temps court', () => {
  const t0 = Date.now();
  for (const s of ['1 111'.repeat(20000), 'DU 1 '.repeat(20000), 'REF/'.repeat(20000), 'SOLDE '.repeat(20000), '/REFDO'.repeat(20000), '1ER JANV '.repeat(10000), 'ARRETE '.repeat(20000)]) lireRelevePages([page(M(160, ['03/02', 30], ['X', 80], ['10,00', 0, 450]), [{ s, x: 80, l: 200, y: 170, h: 8 }])]);
  assert.ok(Date.now() - t0 < 6000, `${Date.now() - t0} ms`);
});
