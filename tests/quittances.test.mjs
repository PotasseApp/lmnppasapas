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
