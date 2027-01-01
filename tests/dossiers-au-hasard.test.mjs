// Dossiers tirés au hasard, suivis sur plusieurs années : l'appli est comparée à un calcul refait à part, le plus simplement
// possible (au centime, sans les cases de la liasse). Même tirage à chaque fois : une erreur se rejoue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { construireAnneeSuivante, controleOuverture } from '../js/annee.js';
import { CATEGORIES } from '../js/categories.js';
import { normaliser } from '../js/store.js';
import { genererFEC, controleFEC } from '../js/fec.js';

const tirage = (graine) => { let g = graine; return (n) => { g = (g * 1103515245 + 12345) % 2147483648; return (g / 2147483648) * n; }; };
const cent = (x) => Math.round(x * 100) / 100;
const AFFERENTES = ['energie', 'internet', 'copro', 'travaux_copro', 'pno', 'assurance_pret', 'entretien', 'petit_equipement', 'honoraires', 'frais_pret', 'autres_charges', 'taxe_fonciere', 'autres_impots'];
const HORS_LIMITE = ['compta', 'banque', 'cfe'], NON_DEDUITES = ['alur', 'non_deductible'];

function remplir(d, h, niveau, propre) {
  const a = d.annee, date = () => `${a}-${String(1 + Math.floor(h(12))).padStart(2, '0')}-${String(1 + Math.floor(h(28))).padStart(2, '0')}`;
  d.journal = []; let n = 0;
  const ligne = (categorie, montant, dt = date()) => d.journal.push({ id: 'l' + n++, date: dt, libelle: categorie, categorie, montant: cent(montant), justificatif: 'x' });
  const loyer = 250 + h(1400);
  for (let m = 1; m <= 12; m++) if (h(10) > 1) ligne('loyers', loyer, `${a}-${String(m).padStart(2, '0')}-05`);
  ligne('charges_refact', h(900)); if (h(4) < 1) ligne('autres_produits', h(600));
  for (const c of [...AFFERENTES, ...HORS_LIMITE, ...NON_DEDUITES]) if (h(3) < 1.6) ligne(c, h(niveau));
  if (h(5) < 1) ligne('entretien', -h(100));   // avoir
  // Hors de l'année, ou sans effet sur le résultat : ne doit rien changer (l'appli le signale, et refuse alors le fichier des écritures)
  if (!propre) { ligne('depot_garantie', loyer); ligne('loyers', 99999, `${a - 1}-12-31`); }
  d.cloture.dispo = cent(h(4000));
  d.emprunt.mois.forEach((x) => Object.assign(x, d.reprise.emprunt > 3000 ? { capital: cent(h(200)), interets: cent(h(250)), assurance: cent(h(25)) } : { capital: null, interets: null, assurance: null }));
  d.emprunt.crdBanque = null; d.foyer.autresRevenus = 60000; d.foyer.rembN1 = 1000;
}
function calculAPart(d, ardAvant) {
  const t = (L) => d.journal.filter((l) => l.date.startsWith(String(d.annee)) && L.includes(l.categorie)).reduce((s, l) => s + l.montant, 0);
  const e = (k) => d.emprunt.mois.reduce((s, m) => s + (m[k] || 0), 0);
  const loyers = t(['loyers', 'charges_refact', 'indemn_impayes']), afferentes = t(AFFERENTES) + e('assurance') + e('interets');
  let dotation = 0;
  for (const i of d.immos) {
    if (i.poste === 'terrains') continue;
    const [A, M, J] = i.miseEnService.split('-').map(Number), jours = A === d.annee ? (12 - M) * 30 + (30 - Math.min(J, 30)) + 1 : 360;
    dotation += Math.max(0, Math.min(i.valeur - (i.cumulDebut || 0), (i.valeur / i.duree) * jours / 360));
  }
  const limite = loyers - afferentes, deduite = Math.min(dotation, Math.max(0, limite));
  const avant = loyers + t(['autres_produits']) - afferentes - t(HORS_LIMITE) - deduite;
  return { loyers, dotation, deduite, miseDeCote: dotation - deduite, limite, avant, ardAvant };
}

test('300 dossiers suivis sur 6 ans : résultat, amortissements, déficits et bilan justes', () => {
  let annees = 0, benefices = 0, deficits = 0, reports = 0, ecritures = 0;
  for (let g = 1; g <= 300; g++) {
    const h = tirage(g * 7919), bati = 60000 + h(250000), terrain = 10000 + h(50000), meubles = 2000 + h(9000), pret = h(3) < 2 ? cent(h(180000)) : 0;
    let d = dossierVide(2026);
    d.bien.nom = 'EXEMPLE'; d.bien.siret = '12345678900011'; d.optionSuperSimplifiee = false;   // fictif
    d.immos = [
      { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: cent(terrain), duree: 0, cumulDebut: 0 },
      { id: 'b', designation: 'Logement', poste: 'constructions', miseEnService: '2024-01-01', valeur: cent(bati), duree: 20 + Math.floor(h(30)), cumulDebut: cent(bati / 25) },
      { id: 'm', designation: 'Meubles', poste: 'autres', miseEnService: '2024-01-01', valeur: cent(meubles), duree: 5 + Math.floor(h(5)), cumulDebut: cent(meubles / 5) },
    ];
    const brut = d.immos.reduce((s, i) => s + Math.round(i.valeur), 0), amort = Math.round(d.immos[1].cumulDebut) + Math.round(d.immos[2].cumulDebut);
    Object.assign(d.reprise, { brut, amort, emprunt: pret, capitaux: brut - amort - Math.round(pret), ard: Math.round(h(8000)), alur: 0, pv: 0, deficits: [{ annee: 2025, montant: Math.round(h(3000)) }] });
    for (let an = 0; an < 6; an++) {
      const ici = `graine ${g}, ${d.annee}`;
      remplir(d, h, g % 3 === 0 ? 2500 : 500, g % 2 === 0);
      if (h(3) < 1) { const v = cent(600 + h(3000)); const dt = `${d.annee}-${String(1 + Math.floor(h(12))).padStart(2, '0')}-10`; d.immos.push({ id: 'x' + an, designation: 'Achat', poste: 'autres', miseEnService: dt, valeur: v, duree: 7, cumulDebut: 0 }); d.journal.push({ id: 'ach' + an, date: dt, libelle: 'Achat', categorie: 'achat_amortissable', montant: v, justificatif: 'x' }); }
      const r = calculer(d), v = r.valeurs, x = calculAPart(d, v.ard_fin), pres = (a, b, quoi, tol = 6) => assert.ok(Math.abs(a - b) <= tol, `${ici} : ${quoi} ${a} au lieu de ${b}`);
      pres(v.p218, x.loyers, 'loyers', 1); pres(v.c254, x.dotation, 'dotation', 3); pres(v.dot_ded, x.deduite, 'amortissement déduit'); pres(v.r318, x.miseDeCote, 'amortissement mis de côté');
      // Résultat fiscal : avant report, puis le stock d'amortissements ne sert que sur un bénéfice
      pres(v.rf + v.ard_use, x.avant, 'résultat fiscal');
      assert.ok(v.ard_use === 0 || v.rf >= 0, `${ici} : le report d'amortissements crée un déficit`);
      assert.equal(v.ard_fin, Math.round(d.reprise.ard) + v.r318 - v.ard_use, ici);
      assert.ok(v.def_imp <= Math.max(0, v.rf) && v.def_imp <= v.deficit_dispo, `${ici} : déficit imputé`);
      if (v.rf > 0) assert.equal(v.def_imp, Math.min(v.rf, v.deficit_dispo), `${ici} : le déficit utilisable doit servir`);
      assert.equal(v.ecart, 0, `${ici} : bilan`); assert.equal(v.ecart_ouv, 0, `${ici} : ouverture`);
      // Tout ce que l'appli écrit : ni calcul raté, ni valeur oubliée
      const ecrit = JSON.stringify([r.controles, r.liasse]); assert.ok(!/NaN|undefined|Infinity|\[object/.test(ecrit), `${ici} : ${ecrit.match(/.{40}(NaN|undefined|Infinity|\[object).{20}/)}`);
      // Fichier des écritures : ses soldes redonnent le bilan et le résultat de la liasse
      const f = genererFEC(d); if (!f.erreurs.length) ecritures++;
      if (!f.erreurs.length) assert.deepEqual(controleFEC(f.soldes, v, { nImmos: d.immos.length }), [], `${ici} : écritures`);
      annees++; if (v.rf > 0) benefices++; if (v.rf < 0) deficits++; if (v.ard_use > 0) reports++;
      // Année suivante : l'ouverture reprend la clôture
      const cloture = v; d = normaliser(construireAnneeSuivante(d, { resultat: r }));
      assert.equal(Math.round(d.reprise.ard), cloture.ard_fin, `${ici} : stock transmis`); assert.equal(d.reprise.deficits.reduce((s, l) => s + l.montant, 0), cloture.def_fin, `${ici} : déficits transmis`);
      const suite = calculer(d).valeurs; assert.equal(suite.brut_deb, cloture.brut_fin, `${ici} : biens transmis`); assert.equal(suite.amo_deb, cloture.amo_fin, `${ici} : amortissements transmis`); assert.equal(suite.emp_ouv, cloture.emp_fin, `${ici} : prêt transmis`);
    }
  }
  assert.ok(annees === 1800 && benefices > 200 && deficits > 200 && reports > 50 && ecritures > 500, `variété : ${annees} ${benefices} ${deficits} ${reports} ${ecritures}`);
});

test('chaque catégorie est rangée comme le calcul refait à part', () => {
  const connues = new Set([...AFFERENTES, ...HORS_LIMITE, ...NON_DEDUITES, 'loyers', 'charges_refact', 'indemn_impayes', 'autres_produits', 'alur_utilise', 'achat_amortissable', 'depot_garantie']);
  assert.deepEqual(CATEGORIES.map((c) => c.id).filter((c) => !connues.has(c)), []);
});
