// Assurance du prêt : dans le tableau de la banque (étape 4), ou payée à part (étape 5), jamais comptée deux fois.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { normaliser } from '../js/store.js';
import { analyserReleve } from '../js/releve.js';

function dossier(ou, { tableau = 0, part = 0 } = {}) {
  const d = dossierVide(2026);
  Object.assign(d.emprunt, { nouveau: 50000, ouAssurance: ou, crdBanque: 48800 });
  d.emprunt.mois = Array.from({ length: 12 }, () => ({ capital: 100, interets: 50, assurance: tableau }));
  d.journal = Array.from({ length: 12 }, (_, i) => ({ id: `l${i}`, date: `2026-${String(i + 1).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 600, justificatif: '', remarque: '', logement: '' }));
  if (part) d.journal.push({ id: 'ass', date: '2026-03-10', libelle: 'Assurance du prêt', categorie: 'assurance_pret', montant: part, justificatif: '', remarque: '', logement: '' });
  return normaliser(d);
}
const controle = (d, titre) => calculer(d).controles.find((c) => c.titre.startsWith(titre));

test('payée à part ou dans le tableau : exactement la même liasse', () => {
  const a = calculer(dossier('banque', { tableau: 20 })), b = calculer(dossier('part', { part: 240 }));
  const nette = (r) => r.liasse.map((l) => [l.form, l.case, l.valeur]);
  assert.deepEqual(nette(b), nette(a));
  assert.equal(b.valeurs.plaf, a.valeurs.plaf);
});
test('aux deux endroits, oubliée, ou deux assurances : chaque cas a le bon message', () => {
  const niveau = (ou, x, titre = 'Assurance du prêt') => controle(dossier(ou, x), titre)?.niveau;
  const deux = { tableau: 20, part: 240 };
  assert.equal(niveau('part', deux, 'Assurance du prêt comptée'), 'alerte');
  for (const ou of ['', 'banque']) assert.equal(niveau(ou, deux, 'Assurance du prêt comptée'), 'verifier');
  assert.equal(niveau('deux', deux), undefined);   // deux prêts, deux assurances : rien ne bloque
  assert.equal(niveau('part'), 'verifier'); assert.equal(niveau('part', { part: 240 }), 'ok');
  assert.match(controle(dossier('part', { tableau: 20 }), 'Assurance du prêt').detail ?? controle(dossier('part', { tableau: 20 }), 'Assurance du prêt').texte, /déjà comptés/);
  for (const ou of ['', 'banque']) assert.equal(niveau(ou), 'verifier', 'oubliée');
  assert.equal(niveau('non'), undefined); assert.equal(niveau('banque', { tableau: 20 }), undefined);
});
test('réponse gardée dans le fichier, valeur inconnue ignorée', () => {
  for (const ou of ['banque', 'part', 'deux', 'non']) assert.equal(normaliser(JSON.parse(JSON.stringify(dossier(ou)))).emprunt.ouAssurance, ou);
  assert.equal(normaliser({ ...dossierVide(2026), emprunt: { ouAssurance: '<b>' } }).emprunt.ouAssurance, '');
});
test('relevé bancaire : « assurance prêt » proposée en dépense seulement si elle est payée à part', () => {
  const op = { n: 1, date: '2026-04-05', libelle: 'PRLV ASSURANCE PRET 1234', montant: -20, brut: '' };
  assert.equal(analyserReleve({ ops: [op] }, dossier('part')).lignes[0].categorie, 'assurance_pret');
  assert.equal(analyserReleve({ ops: [op] }, dossier('banque')).lignes[0].statut, 'emprunt');
});
