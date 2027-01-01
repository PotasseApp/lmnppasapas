// Relevé : une opération répartie entre plusieurs postes, et les lignes « à revoir plus tard ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { resteARepartir, deduire, verifierRepartition, tombeJuste, repartitionPropre } from '../js/repartition.js';
import { lireReleve, analyserReleve, lignesAEcrire } from '../js/releve.js';
import { apprendreRepartition, repartitionRetenue, habitude } from '../js/habitudes.js';
import { dossierVide } from '../js/engine.js';
import { normaliser } from '../js/store.js';

const releve = (...l) => lireReleve(['Date;Libellé;Montant', ...l].join('\n'));

test('reste à répartir et déduction dans la dernière case pas encore remplie', () => {
  assert.equal(resteARepartir([{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }], -89.99), 0);
  assert.equal(resteARepartir([{ c: 'energie', m: 60 }, { c: '', m: 0 }], 89.99), 29.99);
  // 2 lignes : écrire 30 dans la 1re met 59,99 dans la 2e ; écrire dans la 2e change la 1re.
  assert.deepEqual(deduire([{ c: 'a', m: 30 }, { c: 'b', m: 0 }], 89.99, 0, [0]).map((p) => p.m), [30, 59.99]);
  assert.deepEqual(deduire([{ c: 'a', m: 89.99 }, { c: 'b', m: 10 }], 89.99, 1, [1]).map((p) => p.m), [79.99, 10]);
  // 3 lignes : la dernière non touchée prend le reste ; toutes touchées : rien ne bouge.
  assert.deepEqual(deduire([{ m: 50 }, { m: 20 }, { m: 0 }], 100, 1, [0, 1]).map((p) => p.m), [50, 20, 30]);
  // Toutes déjà remplies : corriger l'une change encore une autre (la dernière, ou l'avant-dernière si c'est elle qu'on corrige).
  assert.deepEqual(deduire([{ m: 50 }, { m: 20 }, { m: 10 }], 100, 2, [0, 1, 2]).map((p) => p.m), [50, 40, 10]);
  assert.deepEqual(deduire([{ m: 70 }, { m: 30 }], 100, 0, [0, 1]).map((p) => p.m), [70, 30]);
  assert.deepEqual(deduire([{ m: 80 }, { m: 30 }], 100, 0, [0, 1]).map((p) => p.m), [80, 20]);
  assert.deepEqual(deduire([{ m: 80 }, { m: 35 }], 100, 1, [0, 1]).map((p) => p.m), [65, 35]);
  // Jamais de montant négatif proposé.
  assert.deepEqual(deduire([{ m: 150 }, { m: 0 }], 100, 0, [0]).map((p) => p.m), [150, 0]);
});

test('une répartition se valide seulement au centime, avec un poste et un montant sur chaque ligne', () => {
  const d = dossierVide(2026);
  assert.equal(verifierRepartition([{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }], -89.99, d).ok, true);
  assert.match(verifierRepartition([{ c: 'energie', m: 60 }, { c: 'internet', m: 29 }], -89.99, d).erreurs.join(), /reste 0,99 €/);
  assert.match(verifierRepartition([{ c: 'energie', m: 60 }, { c: 'internet', m: 31 }], -89.99, d).erreurs.join(), /dépassent .* 1,01 €/);
  assert.match(verifierRepartition([{ c: 'energie', m: 89.99 }], -89.99, d).erreurs.join(), /au moins deux postes/);
  assert.match(verifierRepartition([{ c: '', m: 60 }, { c: 'internet', m: 29.99 }], -89.99, d).erreurs.join(), /Ligne 1 : choisissez un poste/);
  assert.match(verifierRepartition([{ c: 'energie', m: 89.99 }, { c: 'internet', m: 0 }], -89.99, d).erreurs.join(), /Ligne 2 : écrivez un montant/);
  assert.equal(tombeJuste([{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }], -89.99), true);
  assert.equal(tombeJuste([{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }], -91.5), false);
});

test('lignes écrites : une par poste, dans le bon sens, avec « à revoir » si coché', () => {
  const d = dossierVide(2026);
  const a = analyserReleve(releve('05/03/2026;PRLV FOURNISSEUR BOX ET ENERGIE;-89,99', '06/03/2026;VIR LOCATAIRE;700,00'), d);
  const op = a.lignes.find((o) => o.montant < 0), vir = a.lignes.find((o) => o.montant > 0);
  const choix = { [op.n]: 'repartir', [vir.n]: 'repartir' };
  const repartitions = { [op.n]: [{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }], [vir.n]: [{ c: 'loyers', m: 650 }, { c: 'charges_refact', m: 50 }] };
  const w = lignesAEcrire(a, choix, d, '', { repartitions, revoir: { [op.n]: true } });
  assert.equal(w.ok, true, w.erreurs.join());
  const par = (c) => w.lignes.find((l) => l.categorie === c);
  assert.equal(par('energie').montant, 60); assert.equal(par('internet').montant, 29.99);
  assert.equal(par('loyers').montant, 650); assert.equal(par('charges_refact').montant, 50);
  assert.equal(par('energie').aRevoir, true); assert.equal(par('internet').aRevoir, true); assert.equal(par('loyers').aRevoir, undefined);
  assert.equal(w.lignes.length, 4);
  // Répartition qui ne tombe pas juste : refusée, rien n'est écrit pour elle.
  const faux = lignesAEcrire(a, { [op.n]: 'repartir', [vir.n]: 'ignorer' }, d, '', { repartitions: { [op.n]: [{ c: 'energie', m: 60 }, { c: 'internet', m: 20 }] } });
  assert.equal(faux.ok, false); assert.match(faux.erreurs[0], /reste 9,99 €/);
  // Sans répartition du tout : refusé aussi.
  assert.equal(lignesAEcrire(a, { [op.n]: 'repartir', [vir.n]: 'ignorer' }, d, '').ok, false);
});

test('la répartition est retenue en montants fixes, proposée la fois suivante, et relue depuis le fichier', () => {
  const d = dossierVide(2026);
  assert.equal(apprendreRepartition(d, 'PRLV FOURNISSEUR BOX ET ENERGIE 0326', -89.99, [{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }]), true);
  assert.equal(habitude(d, 'PRLV FOURNISSEUR BOX ET ENERGIE 0426', -89.99), 'repartir');
  assert.deepEqual(repartitionRetenue(d, 'PRLV FOURNISSEUR BOX ET ENERGIE 0426', -89.99), [{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }]);
  const a = analyserReleve(releve('05/04/2026;PRLV FOURNISSEUR BOX ET ENERGIE 0426;-89,99', '05/05/2026;PRLV FOURNISSEUR BOX ET ENERGIE 0526;-95,10'), d);
  const [avril, mai] = a.lignes;
  assert.equal(avril.categorie, 'repartir'); assert.match(avril.note, /comme la dernière fois/);
  assert.equal(mai.categorie, 'repartir'); assert.match(mai.note, /montant a changé/);
  // Relu depuis un .lmnp : gardé s'il est propre, écarté sinon.
  const relu = normaliser(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(relu.habitudes.find((x) => x.c === 'repartir').r, [{ c: 'energie', m: 60 }, { c: 'internet', m: 29.99 }]);
  const abime = JSON.parse(JSON.stringify(d)); abime.habitudes[0].r = [{ c: 'energie', m: 60 }, { c: 'inconnue', m: 'x' }];
  assert.equal(normaliser(abime).habitudes.length, 0);
  assert.equal(repartitionPropre([{ c: 'energie', m: 1 }], d), null);
  assert.equal(repartitionPropre([{ c: 'depot_garantie', m: 1 }, { c: 'energie', m: 1 }], d), null);
});
