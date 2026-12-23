// Règles fiscales par année (js/millesimes) : tables gelées, choix de la table selon l'année du dossier,
// contrôle « à vérifier » pour une année sans table, aucune règle lue d'un fichier .lmnp. Données fictives.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { regles, TABLES } from '../js/millesimes/index.js';
import { calculer, dossierVide, etatDossier, SEUILS, POSTES_BILAN } from '../js/engine.js';
import { normaliser } from '../js/store.js';
import { DUREE_REPORT } from '../js/deficits.js';
import { POSTE_2033B, CATEGORIES } from '../js/categories.js';

const TITRE = "Règles fiscales de l'année";

/** Toutes les valeurs « objet » d'une table, à toute profondeur. */
function objets(o, chemin = 'table', out = []) {
  if (o && typeof o === 'object') { out.push([chemin, o]); for (const [k, v] of Object.entries(o)) objets(v, `${chemin}.${k}`, out); }
  return out;
}
/** Feuilles (valeurs non objet) d'une table : [chemin, valeur]. */
function feuilles(o, chemin = '', out = []) {
  for (const [k, v] of Object.entries(o)) {
    const c = chemin ? `${chemin}.${k}` : k;
    if (v && typeof v === 'object') feuilles(v, c, out); else out.push([c, v]);
  }
  return out;
}

function dossier(annee) {
  const d = dossierVide(annee);
  d.bien.courteDuree = 'non';
  d.optionSuperSimplifiee = true;
  d.foyer.autresRevenus = 30000;
  d.cloture.dispo = 0;
  for (let m = 1; m <= 12; m++) d.journal.push({ id: 'l' + m, date: `${annee}-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: 'q' });
  d.journal.push({ id: 'tf', date: `${annee}-10-01`, libelle: 'TF', categorie: 'taxe_fonciere', montant: 800, justificatif: 'x' });
  d.journal.push({ id: 'cfe', date: `${annee}-11-15`, libelle: 'CFE', categorie: 'cfe', montant: 200, justificatif: 'x' });
  d.journal.push({ id: 'pno', date: `${annee}-01-15`, libelle: 'PNO', categorie: 'pno', montant: 120, justificatif: 'x' });
  d.immos = [{ id: 'm', designation: 'Mobilier', poste: 'autres', miseEnService: `${annee}-01-01`, valeur: 3000, duree: 5, cumulDebut: 0 },
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: `${annee - 1}-01-01`, valeur: 15000, duree: null, cumulDebut: 0 },
    { id: 'b', designation: 'Logement', poste: 'constructions', miseEnService: `${annee - 1}-01-01`, valeur: 60000, duree: 40, cumulDebut: 1500 }];
  d.reprise.premierReel = true;
  d.emprunt.aucun = true;
  d.saisieFinie = true;
  d.journal.push({ id: 'ach', date: `${annee}-01-01`, libelle: 'Mobilier', categorie: 'achat_amortissable', montant: 3000, justificatif: 'x' });
  return d;
}

// ---------------------------------------------------------------- tables gelées

test('millésimes : chaque table est gelée en profondeur, rien ne peut la modifier pendant l\'exécution', () => {
  assert.ok(Object.isFrozen(TABLES));
  for (const t of TABLES) for (const [chemin, o] of objets(t)) assert.ok(Object.isFrozen(o), `${chemin} n'est pas gelé`);
  const r = regles(2026);
  for (const [chemin, o] of objets(r)) assert.ok(Object.isFrozen(o), `${chemin} n'est pas gelé`);
  // Les modules sont en mode strict : toute écriture lève une erreur.
  assert.throws(() => { r.seuils.lmp = 1; }, TypeError);
  assert.throws(() => { r.cases['2033-B'].productionServices = '999'; }, TypeError);
  assert.throws(() => { r.cases['2033-C'].immobilisations.terrains[0] = '999'; }, TypeError);
  assert.throws(() => { r.codes2042.deficitsAnterieurs.push('5GK'); }, TypeError);
  assert.throws(() => { r.approximatif = true; }, TypeError);
  assert.throws(() => { SEUILS.immo = 1e9; }, TypeError);
  assert.throws(() => { TABLES.push({}); }, TypeError);
  assert.equal(regles(2026).seuils.lmp, 23000);
  assert.equal(regles(2027).seuils.lmp, 23000);
});

test('millésimes : SEUILS (ancien nom) reste le jeu de seuils 2026, et POSTES_BILAN garde ses cases', () => {
  assert.equal(SEUILS, regles(2026).seuils);
  assert.deepEqual({ ...SEUILS }, { lmp: 23000, alerte: 20000, immo: 500, cotisations: 23000, bilanFacultatif: 66000, reelNormal: 286000, tableau2033E: 152500 });
  assert.deepEqual(POSTES_BILAN.map((p) => p.c), ['068', '072', '084', '092', '156', '166', '175', '174']);
});

// ---------------------------------------------------------------- choix de la table

test('millésimes : regles(2026) est la table 2026 exacte', () => {
  const r = regles(2026);
  assert.equal(r.millesime, 2026);
  assert.equal(r.anneeDemandee, 2026);
  assert.equal(r.approximatif, false);
  assert.equal(regles(2026), r, 'même objet à chaque appel');
  assert.equal(r.cases['2033-B'].productionServices, '218');
  assert.equal(r.codes2042.benefice, '5NA');
});

test('millésimes : une année sans table après la dernière → dernière table, marquée approximative', () => {
  const r = regles(2027);
  assert.equal(r.millesime, 2026);
  assert.equal(r.anneeDemandee, 2027);
  assert.equal(r.approximatif, true);
  assert.equal(r.seuils, regles(2026).seuils, 'mêmes règles, pas une copie modifiable');
  assert.equal(regles(2031).approximatif, true);
  // Année illisible : dernière table, marquée.
  for (const x of [undefined, null, NaN, '2026', 2026.5]) assert.equal(regles(x).approximatif, true, String(x));
});

test('millésimes : une année antérieure à la première table garde la première, sans marque (comportement d\'avant)', () => {
  for (const a of [2020, 2024, 2025]) {
    const r = regles(a);
    assert.equal(r.millesime, TABLES[0].millesime);
    assert.equal(r.approximatif, false);
  }
});

// ---------------------------------------------------------------- contrôle de l'étape 6

test('millésimes : dossier 2027 (sans table) → contrôle « à vérifier » à l\'étape 6 ; 2026 et 2025 → aucun', () => {
  const r27 = calculer(dossier(2027));
  const c = r27.controles.filter((x) => x.titre === TITRE);
  assert.equal(c.length, 1);
  assert.equal(c[0].niveau, 'verifier');
  assert.equal(c[0].etape, 6);
  assert.match(c[0].detail, /^Règles de 2026 utilisées pour 2027 : à vérifier\./);
  assert.equal(etatDossier(r27.controles), 'a_revoir');
  for (const a of [2026, 2025]) {
    const r = calculer(dossier(a));
    assert.ok(!r.controles.some((x) => x.titre === TITRE), String(a));
    assert.equal(etatDossier(r.controles), 'pret', `${a} : dossier complet, prêt`);
  }
  // Le contrôle ne change rien d'autre : mêmes cases, mêmes valeurs qu'avec les règles 2026.
  const r26 = calculer(dossier(2027));
  assert.deepEqual(r26.liasse.map((l) => [l.form, l.case]), calculer(dossier(2026)).liasse.map((l) => [l.form, l.case]));
});

// ---------------------------------------------------------------- un fichier ne change pas les règles

test('millésimes : un fichier .lmnp ne peut ni changer ni remplacer les règles de l\'année', () => {
  const avant = JSON.stringify(regles(2026));
  const brut = JSON.parse(JSON.stringify(dossier(2026)));
  brut.foyer = { ...brut.foyer, seuilLMP: 1e11, seuilAlerte: 1e11, seuilImmo: 1e11 };
  Object.assign(brut, { regles: { seuils: { lmp: 1 } }, millesime: 1999, seuils: { lmp: 1 }, cases: { '2033-B': { productionServices: '999' } }, codes2042: { benefice: '5ZZ' } });
  // Tentative de pollution de prototype par le JSON lu.
  const piege = JSON.parse(JSON.stringify(brut).replace(/^\{/, '{"__proto__":{"seuils":{"lmp":1},"approximatif":true,"millesime":1},'));
  for (const fichier of [brut, piege]) {
    const avis = [];
    const d = normaliser(fichier, avis);
    for (const k of ['regles', 'millesime', 'seuils', 'cases', 'codes2042']) assert.equal(Object.hasOwn(d, k), false, `${k} ne passe pas`);
    assert.equal(d.foyer.seuilLMP, undefined);
    assert.equal(avis.filter((a) => /l'appli applique la valeur légale/.test(a)).length, 3, 'les seuils du fichier sont signalés, pas appliqués');
    assert.ok(avis.some((a) => /valeur légale, 23\s000\s€/.test(a)), 'valeur légale annoncée');
    const r = calculer(d);
    assert.equal(r.liasse.find((l) => l.label === 'Production vendue — services').case, '218');
    assert.ok(r.liasse.some((l) => l.case === '5NA'));
    assert.ok(!r.controles.some((x) => x.titre === TITRE));
  }
  assert.equal(({}).seuils, undefined, 'aucune pollution du prototype');
  assert.equal(JSON.stringify(regles(2026)), avant, 'règles inchangées');
  // Un fichier d'une autre année reçoit les règles de SON année, calculées par le code.
  assert.equal(regles(normaliser({ format: 'lmnp-pas-a-pas', version: 1, annee: 2027 }).annee).approximatif, true);
});

// ---------------------------------------------------------------- cohérence de chaque table (à relire pour un nouveau millésime)

test('millésimes : chaque table a la même forme que la dernière et des valeurs plausibles', () => {
  const ref = feuilles(TABLES[TABLES.length - 1]).map(([c]) => c).sort();
  for (const t of TABLES) {
    assert.deepEqual(feuilles(t).map(([c]) => c).sort(), ref, `table ${t.millesime} : mêmes clés que la dernière`);
    assert.ok(Number.isInteger(t.millesime) && t.millesime >= 2000 && t.millesime <= 2100);
    for (const [k, v] of Object.entries(t.seuils)) assert.ok(Number.isFinite(v) && v > 0, `seuil ${k}`);
    // Le texte des messages dit le même montant que le seuil appliqué.
    for (const [k, txt] of Object.entries(t.seuilsTexte)) assert.equal(Number(txt.replace(/[^\d]/g, '')), t.seuils[k], `seuilsTexte.${k}`);
    // Une case par année de report des déficits (art. 156 I-1° ter : 10 ans).
    assert.equal(t.codes2042.deficitsAnterieurs.length, DUREE_REPORT);
    for (const c of Object.values(t.codes2042).flat()) assert.match(c, /^[0-9][A-Z]{2}$/);
    // Numéros de cases : trois chiffres, sans doublon dans un même formulaire.
    for (const f of ['2033-A', '2033-B', '2033-C']) {
      const codes = feuilles(t.cases[f]).map(([, v]) => v);
      for (const c of codes) assert.match(c, /^\d{3}$/, `${t.millesime} ${f} : ${c}`);
      assert.equal(new Set(codes).size, codes.length, `${t.millesime} ${f} : case en double`);
    }
    for (const lignes of [t.cases['2033-C'].immobilisations, t.cases['2033-C'].amortissements]) for (const l of Object.values(lignes)) assert.equal(l.length, 4);
    for (const l of Object.values(t.cases['2033-A'].actif)) assert.equal(l.length, 2);
    // Chaque regroupement de catégories (ligne du 2033-B) a sa case.
    for (const c of CATEGORIES) if (c.ligne !== null) assert.match(t.cases['2033-B'][POSTE_2033B[c.ligne]], /^\d{3}$/, c.id);
  }
});

test('millésimes : chaque table est publiée (service worker) et n\'importe rien', () => {
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of fs.readdirSync(new URL('../js/millesimes', import.meta.url))) {
    assert.ok(sw.includes(`'./js/millesimes/${f}'`), `sw.js : ${f}`);
    if (/^\d{4}\.js$/.test(f)) {
      const src = fs.readFileSync(new URL(`../js/millesimes/${f}`, import.meta.url), 'utf8');
      assert.ok(!/\bimport\b/.test(src.replace(/\/\/.*$/gm, '')), `${f} : une table est une donnée, sans import`);
      assert.ok(TABLES.some((t) => `${t.millesime}.js` === f), `${f} : absent de TABLES (js/millesimes/index.js)`);
    }
  }
});
