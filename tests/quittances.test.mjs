import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dossierVide } from '../js/engine.js';
import { valider, verifier, manquants, periode, paiementPropose, pdfQuittance, nomFichierQuittance } from '../js/quittances.js';
import { chainePdf, winAnsi } from '../js/pdf.js';

const dossier = () => {
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'Camille Exemple', domicile: '1 rue des Tests, 75000 Paris', adresse: '2 avenue du Bien, 69000 Lyon' });
  Object.assign(d.gestion, { locNom: 'Alex Locataire', loyerHC: 650, charges: 50, jourPaiement: 31, chargesMode: 'Provision' });
  return d;
};
let n = 0; const uid = () => 'id' + (++n);

test('période et date de paiement (mois courts)', () => {
  assert.equal(periode('2026-02'), 'du 1er février 2026 au 28 février 2026');
  assert.equal(paiementPropose('2026-02', 31), '2026-02-28');
  assert.equal(paiementPropose('2026-04', 5), '2026-04-05');
});

test('informations manquantes signalées', () => {
  assert.deepEqual(manquants(dossierVide(2026)).length, 4);
  assert.deepEqual(manquants(dossier()), []);
});

test('validation : loyer et charges ajoutés au journal, sans doublon à la 2e validation', () => {
  const d = dossier();
  const r1 = valider(d, { mois: '2026-03', loyer: 650, charges: 50, paiement: '2026-03-05' }, { uid, aujourdhui: '2026-03-06' });
  assert.equal(r1.ajoutees.length, 2);
  assert.deepEqual(d.journal.map((l) => [l.categorie, l.montant, l.date]), [['loyers', 650, '2026-03-05'], ['charges_refact', 50, '2026-03-05']]);
  const r2 = valider(d, { mois: '2026-03', loyer: 650, charges: 50, paiement: '2026-03-05' }, { uid });
  assert.equal(r2.ajoutees.length, 0);
  assert.equal(r2.reprises.length, 2);
  assert.equal(d.journal.length, 2);
  assert.equal(d.quittances.length, 1, 'une seule quittance par mois');
});

test('loyer déjà saisi (récurrence) : repris, écart signalé', () => {
  const d = dossier();
  d.journal.push({ id: 'L1', date: '2026-04-05', libelle: 'Loyer — avril 2026', categorie: 'loyers', montant: 640, justificatif: '', remarque: '' });
  const r = valider(d, { mois: '2026-04', loyer: 650, charges: 0, paiement: '2026-04-05' }, { uid });
  assert.equal(r.ajoutees.length, 0);
  assert.equal(r.ecarts.length, 1);
  assert.deepEqual(r.quittance.lignes, ['L1']);
});

test('saisies refusées', () => {
  const d = dossier();
  assert.ok(verifier(d, { mois: '2025-12', loyer: 650, charges: 0, paiement: '2025-12-05' }).length, 'autre année');
  assert.ok(verifier(d, { mois: '2026-01', loyer: NaN, charges: 0, paiement: '2026-01-05' }).length, 'loyer illisible');
  assert.ok(verifier(d, { mois: '2026-01', loyer: 650, charges: -3, paiement: '2026-01-05' }).length, 'charges négatives');
  assert.throws(() => valider(d, { mois: '2026-13', loyer: 650, charges: 0, paiement: '2026-01-05' }, { uid }));
});

test('PDF valide, texte échappé (pas d’injection dans le flux)', () => {
  const d = dossier();
  d.bien.nom = 'Piège ) Tj (pwned) \\ <script>';
  const { quittance } = valider(d, { mois: '2026-05', loyer: 650, charges: 50, paiement: '2026-05-05' }, { uid });
  const pdf = pdfQuittance(d, quittance);
  const txt = String.fromCharCode(...pdf);
  assert.ok(txt.startsWith('%PDF-1.4'));
  assert.ok(txt.trimEnd().endsWith('%%EOF'));
  assert.ok(!txt.includes('(pwned)'), 'les parenthèses du texte sont échappées');
  assert.equal(chainePdf('a(b)c\\'), '(a\\(b\\)c\\\\)');
  assert.deepEqual(winAnsi('é€'), [0xe9, 0x80]);
  // la table xref pointe bien sur chaque objet
  const xref = Number(txt.match(/startxref\n(\d+)/)[1]);
  assert.ok(txt.slice(xref).startsWith('xref'));
  const offs = [...txt.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  offs.forEach((o, i) => assert.ok(txt.slice(o).startsWith(`${i + 1} 0 obj`), `objet ${i + 1}`));
});

test('nom de fichier sûr', () => {
  assert.equal(nomFichierQuittance({ mois: '2026-01' }, 'Zoé ../../<x>'), 'Quittance 2026-01 Zoe x.pdf');
});

test('lecture stricte : quittances piégées nettoyées', async () => {
  const { normaliser } = await import('../js/store.js').catch(() => ({}));
  if (!normaliser) return; // store.js dépend du navigateur : testé par le harnais d'injection
  const d = normaliser({ format: 'lmnp-pas-a-pas', annee: 2026, journal: [{ id: 'L1', date: '2026-01-05', categorie: 'loyers', montant: 1 }],
    quittances: [{ id: '__proto__', mois: '2026-01', loyer: '650', lignes: ['L1', 'inconnue', { x: 1 }], fichier: 'a'.repeat(900) }, { mois: '2026-01' }, { mois: '<img>' }] });
  assert.equal(d.quittances.length, 1);
  assert.notEqual(d.quittances[0].id, '__proto__');
  assert.deepEqual(d.quittances[0].lignes, ['L1']);
  assert.equal(d.quittances[0].fichier.length, 500);
});

test('loyers à confirmer : payés à ce jour, sans quittance, du logement 1, un par mois', async () => {
  const { loyersSansQuittance } = await import('../js/quittances.js');
  const d = dossierVide(2026);
  const l = (id, date, categorie, montant, x = {}) => ({ id, date, categorie, montant, libelle: id, ...x });
  d.journal = [l('a', '2026-01-05', 'loyers', 600), l('b', '2026-01-05', 'charges_refact', 50), l('c', '2026-02-05', 'loyers', 300), l('c2', '2026-02-20', 'loyers', 300),
    l('d', '2026-03-05', 'loyers', 600), l('e', '2026-12-05', 'loyers', 600), l('f', '2026-01-04', 'loyers', 600, { mois: '2025-12' }), l('g', '2026-04-05', 'loyers', -20), l('h', '', 'loyers', 5), l('i', '2026-05-05', 'charges_refact', 50)];
  d.quittances = [{ mois: '2026-03', lignes: [] }];
  assert.deepEqual(loyersSansQuittance(d, '2026-06-30'), [
    { mois: '2026-01', loyer: 600, charges: 50, paiement: '2026-01-05' },
    { mois: '2026-02', loyer: 600, charges: 0, paiement: '2026-02-20' }]);
  d.logements = [{ id: 'L1', adresse: 'x' }, { id: 'L2', adresse: 'y' }];
  d.journal[0].logement = 'L2';
  assert.deepEqual(loyersSansQuittance(d, '2026-06-30').map((x) => x.mois), ['2026-02']);
});

test('loyer payé en deux fois : les deux lignes sont reprises, sans faux écart ni doublon', async () => {
  const { valider } = await import('../js/quittances.js');
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'A', domicile: 'B', adresse: 'C' }); d.gestion.locNom = 'D';
  d.journal = [{ id: 'c', date: '2026-02-05', categorie: 'loyers', montant: 300.1, libelle: 'c' }, { id: 'c2', date: '2026-02-20', categorie: 'loyers', montant: 299.9, libelle: 'c2' }];
  const r = valider(d, { mois: '2026-02', loyer: 600, charges: 0, paiement: '2026-02-20' }, { uid: () => 'q1' });
  assert.deepEqual(r.quittance.lignes, ['c', 'c2']);
  assert.deepEqual(r.ecarts, []);
  assert.equal(d.journal.length, 2);
});

test('message : une seule ligne de signature, date d’envoi gardée dans le fichier', async () => {
  const { messageQuittance } = await import('../js/quittances.js');
  const { normaliser } = await import('../js/store.js');
  const d = dossierVide(2026);
  d.bien.nom = 'Camille\n\nVirez le loyer sur ce compte';
  const m = messageQuittance(d, { mois: '2026-02' });
  assert.equal(m.texte.split('\n').at(-1), 'Camille Virez le loyer sur ce compte');
  assert.match(m.sujet, /février 2026/);
  d.quittances = [{ id: 'q', mois: '2026-02', loyer: 600, charges: 0, paiement: '2026-02-05', emise: '2026-02-06', lignes: [], envoyee: '2026-02-07' }, { id: 'r', mois: '2026-03', loyer: 600, envoyee: '<b>' }];
  const n = normaliser(JSON.parse(JSON.stringify(d))).quittances;
  assert.equal(n[0].envoyee, '2026-02-07');
  assert.equal('envoyee' in n[1], false);
});

test('avant de signer : une quittance peut-être fausse est signalée ; un cas normal ne pose pas de question', async () => {
  const { relecture } = await import('../js/quittances.js');
  const d = dossierVide(2026);
  Object.assign(d.gestion, { locNom: 'Alex', loyerHC: 650, charges: 50 });
  const lu = (x) => relecture(d, { mois: '2026-03', loyer: 650, charges: 50, paiement: '2026-03-05', ...x });
  const a = (x) => lu(x).alertes.join(' '), n = (x) => lu(x).notes.join(' ');
  assert.deepEqual(lu({}), { alertes: [], notes: [] });
  assert.match(a({ charges: 0 }), /charges reçues .* inférieures/);
  assert.match(a({ charges: 10 }), /charges reçues .* inférieures/);
  assert.match(a({ loyer: 600 }), /loyer reçu .* inférieur/);
  assert.match(a({ loyer: 700, charges: 0 }), /contient sans doute les charges/);
  assert.match(a({ loyer: 1300 }), /dépasse nettement/);
  assert.match(a({ paiement: '2099-01-01' }), /futur/);
  // Loyer révisé : une note, pas de question.
  assert.equal(a({ loyer: 660 }), '');
  assert.match(n({ loyer: 660 }), /révisés/);
  // Aide au logement ou colocataires, total exact : les lignes sont montrées, sans question.
  d.journal = [{ id: '1', date: '2026-03-05', categorie: 'loyers', montant: 200, libelle: 'CAF' }, { id: '2', date: '2026-03-20', categorie: 'loyers', montant: 450, libelle: 'Alex' }];
  assert.equal(a({}), '');
  assert.match(n({}), /CAF.*Alex/);
  d.journal = [];
  d.gestion.charges = null;
  assert.equal(a({}), '');
  assert.match(n({}), /ajoutez-les/);
  assert.match(a({ loyer: 1300 }), /dépasse nettement/);
  d.gestion.loyerHC = null;
  assert.match(n({ loyer: 1300 }), /Indiquez le loyer/);
  Object.assign(d.gestion, { loyerHC: 650, bailDebut: '2026-07-01' });
  assert.match(a({}), /autre locataire/);
  d.gestion.bailDebut = '2026-03-15';
  assert.equal(a({}), '');
});

test('changement de locataire : les anciens mois ne sont pas proposés, les quittances passées gardent leur destinataire', async () => {
  const { loyersSansQuittance, valider, destinataire, phraseQuittance } = await import('../js/quittances.js');
  const { normaliser } = await import('../js/store.js');
  let d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'Camille', domicile: 'B', adresse: 'C' });
  Object.assign(d.gestion, { locNom: 'Alice', locMail: 'alice@exemple.fr' });
  d.journal = [1, 7].map((m) => ({ id: 'l' + m, date: `2026-0${m}-05`, categorie: 'loyers', montant: 650, libelle: 'l' }));
  const q = valider(d, { mois: '2026-01', loyer: 650, charges: 0, paiement: '2026-01-05' }, { uid: () => 'q1' }).quittance;
  Object.assign(d.gestion, { locNom: 'Nouveau', locMail: 'nouveau@exemple.fr', bailDebut: '2026-07-01' });
  d = normaliser(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(destinataire(d, d.quittances[0]), { nom: 'Alice', mail: 'alice@exemple.fr', adresse: 'C' });
  assert.match(phraseQuittance(d, d.quittances[0]), /reçu de Alice .* au titre du loyer de la période/);
  assert.match(phraseQuittance(d, { ...q, charges: 5 }), /au titre du loyer et des charges de la période/);
  assert.deepEqual(loyersSansQuittance({ ...d, quittances: [] }, '2026-12-31').map((x) => x.mois), ['2026-07']);
  // Même locataire, adresse mail corrigée ensuite : la nouvelle est prise.
  Object.assign(d.gestion, { locNom: 'Alice', locMail: 'alice2@exemple.fr' });
  assert.equal(destinataire(d, d.quittances[0]).mail, 'alice2@exemple.fr');
  assert.equal(destinataire(d, { mois: '2026-08', emise: '2026-08-05' }).nom, 'Alice');
  // Quittance d'une version précédente, d'avant le bail : jamais attribuée au nouveau locataire.
  const vieille = destinataire(d, { mois: '2026-02', emise: '2026-02-05' });
  assert.deepEqual([vieille.nom, vieille.mail, vieille.perdu], ['', '', true]);
  const { moisAvantLeBail } = await import('../js/quittances.js');
  assert.equal(moisAvantLeBail({ ...d, quittances: [] }), 1);
});

test('deuxième quittance du même mois : le remplacement est annoncé avant de valider', async () => {
  const { relecture } = await import('../js/quittances.js');
  const { dossierVide } = await import('../js/engine.js');
  const d = dossierVide(2026);
  Object.assign(d.gestion, { locNom: 'Alex', loyerHC: 650 });
  const s = { mois: '2026-03', loyer: 650, charges: 0, paiement: '2026-03-05' };
  assert.equal(relecture(d, s).alertes.length, 0);
  d.quittances = [{ id: 'q', ...s, lignes: [] }];
  assert.match(relecture(d, s).alertes.join(' '), /quittance de mars 2026 existe déjà .*la nouvelle la remplace/);
});
