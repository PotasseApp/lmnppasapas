// Tests de sécurité : lecture d'un dossier .lmnp abîmé ou piégé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliser, modifier, store } from '../js/store.js';
import { calculer } from '../js/engine.js';
import { verifierFichier, decouperChemin } from '../js/justificatifs.js';

const PIEGE = '<img src=x onerror=alert(1)><script>alert(2)</script>';

function dossierPiege() {
  return {
    format: 'lmnp-pas-a-pas', annee: 2026,
    bien: { nom: PIEGE, siret: { a: 1 }, adresse: 'x'.repeat(10000), domicile: ['tableau'] },
    reprise: { brut: '150 000', amort: 'abc', capitaux: 1e300, emprunt: null },
    journal: [
      { id: '__proto__', date: '2026-01-05', libelle: PIEGE, categorie: 'loyers', montant: '650,5', justificatif: 'javascript:alert(1)' },
      { id: 'a.b', date: '05/01/2026', categorie: 'inconnue', montant: { valueOf: 1 } },
      { id: 'ok', date: '2026-02-05', categorie: 'loyers', montant: 650, ref: 'R1|2026-02-05' },
      { id: 'ok', date: '2026-03-05', categorie: 'loyers', montant: 650, ref: '<b>' },
      'pas un objet', null, [1, 2],
    ],
    immos: [{ id: 'constructor', designation: PIEGE, poste: 'toit', valeur: '1000', duree: 'cinq' }],
    recurrences: [{ id: 'R1', libelle: PIEGE, categorie: 'loyers', frequence: 'chaque jour', justif: 'tout', active: 'non' }, { id: 'R1', libelle: 'copie' }],
    liasseFaites: { '__proto__': true, ok: true, faux: 'oui', 'depot:acces': true, 'depot:envoi': 'oui', '2033-B|218|x': '1200', '2033-B|230|x': true, '2033-B|242|x': { a: 1 } },
    emprunt: { mois: 'nimporte', crdBanque: '12 000' },
    gestion: { loyerHC: '650 €', bailDebut: 'demain', locNom: PIEGE },
    source: { annee: '2025', date: 'hier' },
    champInconnu: { x: 1 },
  };
}

test('un fichier qui n\'est pas un dossier est refusé', () => {
  for (const x of [null, 42, 'texte', [], {}, { format: 'autre' }]) assert.throws(() => normaliser(x));
});

test('chaque champ est reconstruit selon le schéma', () => {
  const d = normaliser(dossierPiege());
  assert.equal(d.annee, 2026);
  // Une année illisible fait refuser le fichier : sinon tout le journal serait rattaché à une autre année.
  for (const a of ['2026; DROP', 1999, 'abc', 2026.5]) assert.throws(() => normaliser({ format: 'lmnp-pas-a-pas', annee: a }), /année/);
  assert.equal(d.bien.siret, '');
  assert.equal(d.bien.adresse.length, 200);
  assert.equal(d.reprise.brut, 150000);
  assert.equal(d.reprise.amort, 0);
  assert.equal(d.reprise.capitaux, 0); // 1e300 rejeté
  assert.equal(d.journal.length, 4); // les entrées qui ne sont pas des objets sont écartées
  assert.equal(d.journal[0].montant, 650.5);
  assert.equal(d.journal[1].date, '');
  assert.equal(d.journal[1].categorie, '');
  assert.equal(d.journal[1].montant, null);
  assert.equal(d.journal[2].ref, 'R1|2026-02-05');
  assert.equal(d.journal[3].ref, undefined);
  assert.equal(d.immos[0].poste, 'autres');
  assert.equal(d.immos[0].duree, null);
  assert.equal(d.recurrences[0].frequence, '');
  assert.equal(d.recurrences[0].justif, 'echeance');
  assert.equal(d.recurrences[0].active, false);
  assert.equal(d.recurrences[1].id, ''); // numéro en double : renuméroté plus tard
  assert.deepEqual({ ...d.liasseFaites }, { 'depot:acces': true, '2033-B|218|x': '1200' });   // étape du dépôt, ou case avec son montant
  assert.equal(d.emprunt.mois.length, 12);
  assert.equal(d.emprunt.crdBanque, 12000);
  assert.equal(d.gestion.loyerHC, 650);
  assert.equal(d.gestion.bailDebut, '');
  assert.equal(d.source.annee, null);
  assert.equal(d.champInconnu, undefined);
  assert.doesNotThrow(() => calculer(d));
});

test('identifiants : jamais de clé interne, jamais de point, jamais de doublon', () => {
  const d = normaliser(dossierPiege());
  const ids = [...d.journal.map((l) => l.id), ...d.immos.map((i) => i.id)];
  for (const id of ids) assert.match(id, /^[A-Za-z0-9_-]{1,40}$/);
  assert.ok(!ids.includes('__proto__') && !ids.includes('constructor'));
  assert.equal(new Set(d.journal.map((l) => l.id)).size, d.journal.length);
});

test('aucune pollution des objets internes', () => {
  normaliser(dossierPiege());
  store.dossier = normaliser(dossierPiege());
  modifier('__proto__.pollue', 'oui');
  modifier('journal#x.__proto__.pollue', 'oui');
  modifier('bien.constructor.prototype.pollue', 'oui');
  modifier('bien.toString', 'oui');
  assert.equal(({}).pollue, undefined);
  assert.equal(Object.prototype.pollue, undefined);
  assert.equal(typeof store.dossier.bien.toString, 'function');
});

test('justificatifs : SVG et HTML refusés, chemins sans remontée', () => {
  const f = (name, type, size = 1000) => ({ name, type, size });
  assert.ok(verifierFichier(f('dessin.svg', 'image/svg+xml')));
  assert.ok(verifierFichier(f('page.html', 'text/html')));
  assert.ok(!verifierFichier(f('facture.pdf', 'application/pdf')));
  assert.ok(verifierFichier(f('gros.pdf', 'application/pdf', 11 * 1024 * 1024)));
  assert.deepEqual(decouperChemin('../../Windows/system32/x.pdf'), ['Windows', 'system32', 'x.pdf']);
});
