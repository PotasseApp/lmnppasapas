// Catégories ajoutées par la personne et case « Je l'ai » : elles aident à s'y retrouver, la liasse n'en dépend pas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ajouterPerso, supprimerPerso, lireChoix, nomCategorieLigne, choixLigne, PERSO_MAX, BASES } from '../js/categories-perso.js';
import { etatPiece, pieceManquante, logoPiece } from '../js/pieces.js';
import { apprendre, habitude } from '../js/habitudes.js';
import { lireReleve, analyserReleve, lignesAEcrire } from '../js/releve.js';
import { calculer, dossierVide } from '../js/engine.js';
import { normaliser, cheminModifiable } from '../js/store.js';
import { construireAnneeSuivante } from '../js/annee.js';
import { lignesSansJustificatif } from '../js/justificatifs.js';
import { filtrerJournal } from '../js/filtres.js';

const ligne = (x) => ({ id: 'a', date: '2026-03-05', libelle: 'Ménage', categorie: 'entretien', montant: 80, justificatif: '', remarque: '', logement: 'L1', ...x });

test('ajouter : un nom, un rattachement, pas de doublon', () => {
  const d = dossierVide(2026);
  assert.deepEqual(ajouterPerso(d, { nom: '  Ménage   du studio ', base: 'entretien' }), { id: 'P1' }); assert.equal(d.categoriesPerso[0].nom, 'Ménage du studio');
  for (const [nom, base] of [['', 'entretien'], ['Ménage', ''], ['Ménage', 'alur'], ['Ménage', 'achat_amortissable'], ['Ménage', '__proto__'], ['menage DU studio', 'copro'], ['CFE', 'cfe']]) assert.ok(ajouterPerso(d, { nom, base }).erreur, `${nom} ${base}`);
  for (let i = 0; i < PERSO_MAX + 5; i++) ajouterPerso(d, { nom: `Nom ${i}`, base: 'copro' });
  assert.equal(d.categoriesPerso.length, PERSO_MAX);
  assert.ok(BASES.every((c) => c.ligne), 'chaque rattachement a sa case dans la liasse');
});

test('la liasse est la même avec ou sans nom personnel ; supprimer le nom garde les lignes', () => {
  const d = dossierVide(2026), sans = dossierVide(2026);
  const { id } = ajouterPerso(d, { nom: 'Ménage', base: 'entretien' });
  d.journal.push(ligne({ perso: id })); sans.journal.push(ligne());
  assert.deepEqual(calculer(d).liasse, calculer(sans).liasse);
  assert.equal(nomCategorieLigne(d, d.journal[0]), 'Ménage'); assert.equal(choixLigne(d, d.journal[0]), 'perso:P1');
  assert.deepEqual(filtrerJournal(d.journal, { texte: 'menage' }, (l) => nomCategorieLigne(d, l)).length, 1);
  assert.equal(supprimerPerso(d, id), 1); assert.equal(d.journal[0].categorie, 'entretien'); assert.equal(nomCategorieLigne(d, d.journal[0]), 'Entretien et réparations');
  assert.deepEqual(lireChoix(d, 'perso:P1'), { categorie: '', perso: '' });
});

test('relevé : une catégorie à soi se choisit, se retient, et passe à l\'année suivante', () => {
  const d = dossierVide(2026), { id } = ajouterPerso(d, { nom: 'Ménage', base: 'entretien' });
  const csv = (j, m) => lireReleve(`Date;Libellé;Débit;Crédit\n${j}/03/2026;CB CLEAN SERVICE;${m};\n28/03/2026;VIR X;;1,00`);
  const a = analyserReleve(csv('05', '80,00'), d), w = lignesAEcrire(a, { [a.lignes[0].n]: `perso:${id}`, [a.lignes[1].n]: 'ignorer' }, d, 'L1');
  assert.deepEqual([w.ok, w.lignes.length, w.lignes[0].categorie, w.lignes[0].perso, w.lignes[0].montant], [true, 1, 'entretien', id, 80]);
  apprendre(d, 'CB CLEAN SERVICE', -80, `perso:${id}`);
  const n1 = normaliser(JSON.parse(JSON.stringify(construireAnneeSuivante(d))));
  assert.equal(habitude(n1, 'CB CLEAN SERVICE', -85), `perso:${id}`); assert.equal(habitude(n1, 'CB CLEAN SERVICE', -900), '', 'gros montant : on repose la question');
  // Déjà notée au journal sous son rattachement : pas de doute, pas de doublon.
  d.journal.push(ligne({ libelle: 'x', perso: id })); assert.equal(analyserReleve(csv('06', '80,00'), d).lignes[0].statut, 'deja'); assert.ok(!analyserReleve(csv('06', '80,00'), d).lignes[0].douteux);
  supprimerPerso(d, id); assert.equal(habitude(d, 'CB CLEAN SERVICE', -85), '');
});

test('fichier abîmé : seules les catégories complètes passent, une ligne ne garde pas un nom qui ment sur son rattachement', () => {
  const brut = JSON.parse(JSON.stringify(dossierVide(2026)));
  brut.categoriesPerso = [{ id: 'P1', nom: 'Ménage', base: 'entretien' }, { id: 'P1', nom: 'Bis', base: 'copro' }, { id: '<b>', nom: 'X', base: 'copro' }, { id: 'P2', nom: '', base: 'copro' }, { id: 'P3', nom: 'Y', base: 'achat_amortissable' }, null, 'x'];
  brut.journal = [ligne({ perso: 'P1', enMain: true }), ligne({ id: 'b', perso: 'P1', categorie: 'copro', enMain: 'oui' }), ligne({ id: 'c', perso: 'P9' })];
  const d = normaliser(brut);
  assert.deepEqual(d.categoriesPerso, [{ id: 'P1', nom: 'Ménage', base: 'entretien' }]);
  assert.deepEqual(d.journal.map((l) => [l.perso, l.enMain]), [['P1', true], [undefined, undefined], [undefined, undefined]]);
});

test('justificatif : joint, gardé chez soi ou manquant, compté partout pareil', () => {
  assert.deepEqual([{}, { enMain: true }, { justificatif: '2026/x.pdf' }, { justificatif: 'Sans justificatif (récurrence)' }, { enMain: false }].map(etatPiece), ['manque', 'garde', 'joint', 'garde', 'manque']);
  const d = dossierVide(2026); d.journal.push(ligne(), ligne({ id: 'b', enMain: true }), ligne({ id: 'c', justificatif: 'f.pdf' }));
  assert.equal(d.journal.filter(pieceManquante).length, 1); assert.deepEqual(lignesSansJustificatif(d).map((l) => l.id), ['a']);
  assert.match(calculer(d).controles.find((c) => c.titre === 'Justificatifs').detail, /^1 ligne sans justificatif/);
  assert.deepEqual(filtrerJournal(d.journal, { justif: 'sans' }).map((l) => l.id), ['a']);
  assert.match(logoPiece({}), /justificatif manquant/);
  assert.ok(cheminModifiable('journal#a.enMain')); assert.ok(!cheminModifiable('journal#a.perso'));
});
