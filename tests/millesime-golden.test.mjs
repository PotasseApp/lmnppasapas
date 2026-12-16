// Test « golden » des millésimes : la sortie complète de l'appli (calcul, liasse, contrôles, formulaires PDF,
// catégories, avis de lecture) pour des dossiers FICTIFS est identique, octet pour octet, à celle enregistrée AVANT
// que les règles fiscales soient rassemblées dans js/millesimes/ (tests/golden/millesime-2026.json).
// Si ce test échoue, un nombre, une case ou un texte a changé : ce n'est jamais anodin.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FICHIER, sorties, TITRE_REGLES } from './golden/sortie.mjs';
import { dossiersSansTable } from './golden/dossiers.mjs';
import { calculer, etatDossier } from '../js/engine.js';

const attendu = JSON.parse(fs.readFileSync(FICHIER, 'utf8'));
const obtenu = sorties();

test('golden : mêmes dossiers fictifs qu\'à l\'enregistrement', () => {
  assert.deepEqual(Object.keys(obtenu), Object.keys(attendu));
  assert.ok(Object.keys(obtenu).length >= 20);
});

for (const nom of Object.keys(attendu)) {
  test(`golden : ${nom} — chaque case et chaque sortie à l'identique`, () => {
    const a = attendu[nom], o = obtenu[nom];
    assert.ok(o, `dossier ${nom} absent`);
    // D'abord la liasse en clair, pour qu'un écart se lise (formulaire, case, valeur).
    assert.deepEqual(o.liasse, a.liasse);
    for (const k of Object.keys(a.empreintes)) assert.equal(o.empreintes[k], a.empreintes[k], `${nom} : « ${k} » a changé`);
  });
}

test('golden : une année sans table ajoute SEULEMENT le contrôle « règles à vérifier »', () => {
  for (const [nom, d] of dossiersSansTable()) {
    const ajoutes = calculer(d).controles.filter((c) => c.titre.startsWith(TITRE_REGLES));
    assert.equal(ajoutes.length, 1, nom);
    assert.equal(ajoutes[0].niveau, 'verifier');
    assert.equal(ajoutes[0].etape, 6);
    assert.notEqual(etatDossier(calculer(d).controles), 'pret');
  }
});
