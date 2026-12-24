// Noms lisibles des opérations de la banque, et mémoire des catégories déjà choisies.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nomOperation, libelleJournal, remarqueImport, libelleBanque, cleOperation, apprendre, habitude, memeOperation, montantBanque, HABITUDES_MAX } from '../js/habitudes.js';
import { lireReleve, analyserReleve, lignesAEcrire } from '../js/releve.js';
import { dossierVide } from '../js/engine.js';
import { normaliser } from '../js/store.js';
import { construireAnneeSuivante } from '../js/annee.js';

test('le nom sort du jargon de la banque', () => {
  for (const [l, nom] of [
    ['PRLV SEPA FREE MOBILE ECH/211026', 'FREE MOBILE'],
    ['FACTURE(S) CARTE 0000XXXXXXXX0000 DU 031126 PAYPAL *PAIEMEN 0187153625', 'PAYPAL *PAIEMEN'],
    ['VIR SEPA RECU /DE LOCATAIRE FICTIF /MOTIF LOYER JANVIER', 'LOCATAIRE FICTIF'],
    ['VIR CPTE A CPTE EMIS /MOTIF EPARGNE /BEN MME EXEMPLE CLAIRE', 'MME EXEMPLE CLAIRE'],
    ['CB LEROY MERLIN 12/03', 'LEROY MERLIN'], ['VIR LOYER 01/2026', 'LOYER'], ['PRLV TOTAL ENERGIES', 'TOTAL ENERGIES'],
    ['CHEQUE 0000001', 'Chèque 0000001'], ['RETRAIT DAB', 'RETRAIT DAB'], ['VIR', 'VIR'], ['', ''],
  ]) assert.equal(nomOperation(l), nom, l);
  assert.equal(libelleJournal('VIR SEPA RECU /DE LOCATAIRE FICTIF /MOTIF LOYER JANVIER'), 'LOCATAIRE FICTIF : LOYER JANVIER');
  const r = remarqueImport('PRLV SEPA EDF'); assert.equal(libelleBanque({ remarque: r }), 'PRLV SEPA EDF'); assert.equal(libelleBanque({ remarque: 'à moi' }), '');
});

test('même nom malgré la date et les références ; un nom vague ne retient rien', () => {
  assert.equal(cleOperation('PRLV SEPA EDF FACTURE 02', -40), cleOperation('PRLV SEPA EDF FACTURE 03', -52));
  assert.equal(cleOperation('VIR SEPA MARTIN LOYER JANVIER', 650), cleOperation('VIR SEPA MARTIN LOYER FEVRIER', 650));
  assert.notEqual(cleOperation('EDF', -40), cleOperation('EDF', 40));
  for (const l of ['CHEQUE 0000001', 'RETRAIT DAB', 'CB PAYPAL 0187153625', 'VIR', '']) assert.equal(cleOperation(l, -5), '', l);
});

test('une réponse sert aux relevés suivants, la dernière l\'emporte', () => {
  const d = dossierVide(2026);
  assert.equal(habitude(d, 'PRLV SEPA FREE MOBILE', -10), '');
  apprendre(d, 'PRLV SEPA FREE MOBILE ECH/211026', -10.99, 'internet'); assert.equal(habitude(d, 'PRLV SEPA FREE MOBILE ECH/211126', -12), 'internet');
  apprendre(d, 'PRLV SEPA FREE MOBILE ECH/211126', -12, 'ignorer'); assert.equal(habitude(d, 'PRLV SEPA FREE MOBILE', -10), 'ignorer'); assert.equal(d.habitudes.length, 1);
  // Le nom n'est pas écrit dans le dossier.
  assert.doesNotMatch(JSON.stringify(d.habitudes), /FREE|MOBILE/i);
  // Ni gros achat, ni dépôt de garantie, ni catégorie inventée ; un petit équipement ne devient pas un gros achat en silence.
  for (const c of ['achat_amortissable', 'depot_garantie', 'constructor', '__proto__', '']) assert.equal(apprendre(d, 'IKEA', -50, c), false, c);
  apprendre(d, 'CB IKEA', -50, 'petit_equipement'); assert.equal(habitude(d, 'CB IKEA', -60), 'petit_equipement'); assert.equal(habitude(d, 'CB IKEA', -900), '');
  assert.equal(memeOperation({ libelle: 'CB IKEA', montant: -50 }, { libelle: 'CB IKEA', montant: -900 }, 'petit_equipement'), false);
  for (let i = 0; i < HABITUDES_MAX + 20; i++) apprendre(d, `MAGASIN ${String.fromCharCode(65 + (i % 26), 65 + Math.floor(i / 26) % 26, 65)}`, -1, 'entretien');
  assert.ok(d.habitudes.length <= HABITUDES_MAX);
});

test('dans un relevé : la réponse passée passe avant les règles, mais pas avant le bail ni le dépôt de garantie', () => {
  const d = dossierVide(2026); d.gestion = { ...d.gestion, loyerHC: 650, charges: 50 };
  apprendre(d, 'PRLV SEPA EDF', -40, 'ignorer'); apprendre(d, 'VIR SEPA MARTIN', 700, 'ignorer');
  const a = analyserReleve(lireReleve('Date;Libellé;Débit;Crédit\n05/03/2026;PRLV SEPA EDF;45,20;\n06/03/2026;VIR SEPA MARTIN;;700,00\n07/03/2026;VIR SEPA MARTIN DEPOT DE GARANTIE;;1300,00\n08/03/2026;VIR SEPA MARTIN;;12,00'), d);
  assert.deepEqual(a.lignes.map((o) => [o.categorie, !!o.habitude]), [['ignorer', true], ['loyers+charges', false], ['depot_garantie', false], ['ignorer', true]]);
  const w = lignesAEcrire(a, {}, d, d.logements[0].id);
  assert.deepEqual([w.ok, w.lignes.map((l) => l.montant)], [true, [650, 50, 1300]]);
});

test('le dossier garde ces réponses, écarte ce qui est abîmé, et les passe à l\'année suivante', () => {
  const d = dossierVide(2026); apprendre(d, 'PRLV SEPA EDF', -40, 'energie');
  const lu = normaliser(JSON.parse(JSON.stringify({ ...d, habitudes: [...d.habitudes, { h: '<img>', c: 'energie' }, { h: 'abc', c: '__proto__' }, null, { h: d.habitudes[0].h, c: 'ignorer' }] })));
  assert.deepEqual(lu.habitudes, d.habitudes);
  assert.equal(habitude(construireAnneeSuivante(lu), 'PRLV SEPA EDF', -44), 'energie');
  assert.equal(montantBanque({ categorie: 'energie', montant: 40 }), -40); assert.equal(montantBanque({ categorie: 'loyers', montant: 650 }), 650);
});

test('libellé énorme ou piégé : lu en temps court', () => {
  const t0 = Date.now();
  for (const s of ['/DE '.repeat(50000), 'A '.repeat(50000), 'X*'.repeat(50000), 'CHEQUE '.repeat(50000), ' 1/11'.repeat(50000)]) { nomOperation(s); libelleJournal(s); cleOperation(s, -1); }
  assert.ok(Date.now() - t0 < 1000);
});
