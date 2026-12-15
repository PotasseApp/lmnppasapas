// Le PDF officiel (module Formulaires) doit reprendre EXACTEMENT les cases de « Liasse à recopier ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import F from '../js/vues/formulaires.js';

function dossier() {
  const d = dossierVide(2026);
  d.bien.courteDuree = 'non';
  d.reprise = { ...d.reprise, brut: 200650, amort: 20650, capitaux: 82000, emprunt: 100000, ard: 300,
    bilan: { ...d.reprise.bilan, dispo: 2000, depot: 1000, clients: 700, fournisseurs: 100, pca: 50, cca: 40, creances: 10, autresDettes: 0 } };
  d.reprise.capitaux = 200650 - 20650 + 2000 + 700 + 40 + 10 - 100000 - 1000 - 100 - 50;
  d.immos = [
    { id: 'c', designation: 'Gros œuvre', poste: 'constructions', miseEnService: '2020-01-01', valeur: 200000, duree: 40, cumulDebut: 20000 },
    { id: 'l', designation: 'Lave-linge', poste: 'autres', miseEnService: '2020-01-01', valeur: 650, duree: 3, cumulDebut: 650, sortie: '2026-03-01' },
    { id: 'm', designation: 'Canapé', poste: 'autres', miseEnService: '2026-06-01', valeur: 1200, duree: 5, cumulDebut: 0 },
  ];
  d.journal = [
    ...Array.from({ length: 12 }, (_, i) => ({ id: 'q' + i, date: `2026-${String(i + 1).padStart(2, '0')}-05`, categorie: 'loyers', montant: 1000 })),
    { id: 'a', date: '2026-06-01', categorie: 'achat_amortissable', montant: 1200 },
    { id: 'p', date: '2026-03-01', categorie: 'copro', montant: 900 },
  ];
  for (let m = 0; m < 12; m++) d.emprunt.mois[m] = { capital: 400, interets: 150, assurance: 12 };
  d.emprunt.crdBanque = 95200;
  d.foyer.rembN1 = 4900;
  Object.assign(d.cloture, { dispo: 3500, clients: 1000, fournisseurs: 0, pca: 0, cca: 60, creances: 0, depot: 1000 });
  return d;
}
const nombre = (t) => (t === '' ? 0 : Number(String(t).replace(/[\s  ]/g, '').replace(',', '.').replace('−', '-')));

test('chaque case chiffrée des 2033-A, B, C et D du PDF = la liasse à recopier', () => {
  const d = dossier();
  const resultat = calculer(d);
  const html = F.rendre({ dossier: d, resultat });
  const pdf = {};
  for (const m of html.matchAll(/data-case="([^"]+)">([^<]*)</g)) {
    if (/^2033-/.test(m[1])) assert.ok(!(m[1] in pdf) || pdf[m[1]] === m[2], `case ${m[1]} présente deux fois avec des valeurs différentes`);
    pdf[m[1]] = m[2];
  }
  let n = 0;
  for (const l of resultat.liasse) {
    if (!/^2033-[ABCD]$/.test(l.form) || !/^\d{3}$/.test(l.case) || typeof l.valeur !== 'number') continue;
    const k = `${l.form}:${l.case}`;
    if (l.valeur !== 0) assert.ok(k in pdf, `case ${k} (${l.label}) absente du PDF`);
    if (k in pdf) { assert.equal(nombre(pdf[k]), l.valeur, `${k} ${l.label}`); n++; }
  }
  assert.ok(n >= 40, `${n} cases comparées`);
  assert.equal(nombre(pdf['net:actif']), resultat.valeurs.actif);
  assert.equal(resultat.valeurs.ecart, 0);
});
