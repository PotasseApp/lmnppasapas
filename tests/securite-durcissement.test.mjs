// Tests de non-régression du durcissement de sécurité (audit de décembre 2026).
// Chaque test porte l'identifiant du constat corrigé : S-n (audit statique), D-n (tests d'intrusion),
// J-n (tests d'interface), H-n (dépôt et hébergement). Tous échouent sur la v0.9.8 d'origine.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// Imports par espace de noms : sur la v0.9.8, une fonction absente fait échouer le test concerné, pas tout le fichier.
import * as store from '../js/store.js';
import * as recurrences from '../js/recurrences.js';
import { calculer } from '../js/engine.js';

const { normaliser } = store;
const { echeancesDetail, probleme, ajouterRecurrence } = recurrences;

const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const FORMAT = 'lmnp-pas-a-pas';

// ---------------------------------------------------------------- Blocage par les récurrences « dates choisies »

/** 75 dates « j/m » distinctes en 299 caractères : le plus qu'un fichier puisse faire entrer dans le champ. */
function datesPiegees() {
  const dates = [];
  for (let m = 1; m <= 9; m++) for (let j = 1; j <= 9; j++) { const s = `${j}/${m}`; if ((dates.join(',') + ',' + s).length > 300) break; dates.push(s); }
  return dates.join(',');
}

test('200 récurrences « dates choisies » ne figent plus le calcul', () => {
  const d = normaliser({ format: FORMAT, annee: 2026, recurrences: Array.from({ length: 200 }, (_, i) => ({ id: 'R' + (i + 1), libelle: 'x', categorie: 'loyers', frequence: 'dates', debut: '2026-01-01', montant: 1, dates: datesPiegees() })) });
  assert.equal(d.recurrences.length, 200);
  const t0 = performance.now();
  calculer(d);
  const duree = performance.now() - t0;
  assert.ok(duree < 1000, `calculer() a pris ${Math.round(duree)} ms (16 000 ms sur la v0.9.8)`);
});

test('Le contrôle de syntaxe sur une seule année donne les mêmes verdicts qu\'avant', () => {
  const rec = (dates) => ({ id: 'R1', active: true, libelle: 'Taxe', categorie: 'loyers', frequence: 'dates', debut: '2026-01-01', fin: '', variable: false, montant: 10, dates });
  assert.equal(probleme(rec('15/01, 15/07')), '');
  assert.equal(probleme(rec('29/02')), '', 'le 29 février sans année reste accepté');
  assert.equal(probleme(rec('29/02/2027')), 'dates choisies : date impossible « 29/02/2027 »');
  assert.equal(probleme(rec('10/03/2031')), '', 'une date complète hors de l\'année d\'essai reste lisible');
  assert.equal(probleme(rec('30/02')), 'dates choisies : date impossible « 30/02 »');
  assert.equal(probleme(rec('abc')), 'dates choisies : date illisible « abc »');
  // Dédoublonnage : la même date écrite trois fois ne donne qu'une échéance.
  assert.deepEqual(echeancesDetail(rec('15/01,15/01, 15/01/2026'), '2026-01-01', '2026-12-31').cles, ['2026-01-15']);
});

test('Plafond de dates par récurrence, sans effet sur un dossier relu', () => {
  const { MAX_DATES_CHOISIES } = recurrences;
  assert.ok(MAX_DATES_CHOISIES >= 75, 'un dossier relu (300 caractères) contient 75 dates au plus : le plafond ne doit pas le gêner');
  const trop = Array.from({ length: MAX_DATES_CHOISIES + 1 }, (_, i) => `${(i % 28) + 1}/${(i % 12) + 1}`).join(',');
  const e = echeancesDetail({ frequence: 'dates', debut: '2026-01-01', dates: trop }, '2026-01-01', '2026-12-31');
  assert.match(e.erreurs[0], /trop de dates/);
  const d = { annee: 2026, recurrences: [], journal: [] };
  assert.equal(ajouterRecurrence(d, { libelle: 'x', categorie: 'loyers', frequence: 'dates', debut: '2026-01-01', montant: 5, dates: trop }).ok, false);
});

// ---------------------------------------------------------------- Un seul lecteur de fichier, 5 Mo au plus

test('Tout fichier de plus de 5 Mo est refusé sans être lu, quel que soit le point d\'entrée', async () => {
  assert.equal(typeof store.lireFichierDossier, 'function', 'un seul lecteur de fichier, exporté par store.js');
  let lu = false;
  await assert.rejects(() => store.lireFichierDossier({ size: 5 * 1024 * 1024 + 1, text: async () => { lu = true; return '{}'; } }), /trop gros/);
  assert.equal(lu, false, 'le contenu ne doit pas être lu');
  // Taille annoncée fausse : le texte réellement lu est recontrôlé.
  await assert.rejects(() => store.lireFichierDossier({ size: 10, text: async () => ' '.repeat(5 * 1024 * 1024 + 1) }), /trop gros/);
  await assert.rejects(() => store.lireFichierDossier({ size: 3, text: async () => '{{{' }), /illisible/);
  await assert.rejects(() => store.lireFichierDossier(null), /trop gros/);
  const r = await store.lireFichierDossier({ size: 60, text: async () => JSON.stringify({ format: FORMAT, annee: 2025 }) });
  assert.equal(r.dossier.annee, 2025);
  assert.ok(Array.isArray(r.avis));
  // Aucun écran ne relit un fichier de dossier par ses propres moyens.
  for (const f of fs.readdirSync(new URL('../js/vues', import.meta.url))) {
    assert.ok(!/JSON\.parse\(\s*await\s+\w+\.text\(\)/.test(lire('js/vues/' + f)), `js/vues/${f} ne doit pas lire un fichier lui-même`);
  }
  assert.ok(!/JSON\.parse/.test(lire('js/app.js')), 'js/app.js ne doit pas lire un fichier lui-même');
});

// ---------------------------------------------------------------- Seuils légaux

test('Les seuils légaux ne viennent jamais du fichier, et la différence est signalée', () => {
  const journal = Array.from({ length: 12 }, (_, i) => ({ id: 'l' + i, date: `2026-${String(i + 1).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 5000 }));
  for (const piege of [1e11, 1e9, 99999999999, 1]) {
    const avis = [];
    const d = normaliser({ format: FORMAT, version: 1, annee: 2026, foyer: { autresRevenus: 30000, seuilLMP: piege, seuilAlerte: piege, seuilImmo: piege }, journal }, avis);
    // v0.11 : les seuils ne sont plus du tout écrits dans le dossier ; le calcul prend les constantes SEUILS du moteur.
    assert.equal(d.foyer.seuilLMP, undefined);
    assert.equal(d.foyer.seuilAlerte, undefined);
    assert.equal(d.foyer.seuilImmo, undefined);
    assert.equal(calculer(d).controles.find((c) => c.titre === 'Statut de loueur professionnel').niveau, 'alerte', 'recettes de 60 000 € : l\'alerte ne peut plus être masquée');
    assert.equal(avis.length, 3, 'une ligne d\'avis par seuil modifié');
    assert.match(avis[0], /23\s000 €/);
  }
});

test('Un dossier ordinaire s\'ouvre sans avis et se réécrit à l\'identique', () => {
  const avis = [];
  const brut = JSON.parse(JSON.stringify(normaliser({ format: FORMAT, annee: 2026, bien: { nom: 'Camille Exemple' }, foyer: { autresRevenus: 30000, seuilLMP: 23000, seuilAlerte: 20000, seuilImmo: 500 } })));
  // Un ancien fichier qui porte les seuils légaux exacts s'ouvre sans avis (seul un seuil différent est signalé).
  const d = normaliser(brut, avis);
  assert.deepEqual(avis, []);
  assert.equal(JSON.stringify(d), JSON.stringify(brut), 'aucun changement de format pour un fichier légitime');
  assert.deepEqual(Object.keys(d.foyer), ['autresRevenus', 'rembN1'], 'v0.11 : les seuils ne sont plus écrits dans le fichier (constantes du moteur)');
});

test('La tuile « Seuil LMP » affiche le seuil appliqué, plus un montant écrit en dur', () => {
  const app = lire('js/app.js');
  assert.ok(!/Seuil LMP \(23 000 €\)/.test(app), 'libellé en dur retiré');
  assert.match(app, /Seuil LMP \(\$\{euros\(SEUILS\.lmp\)\}\)/);
});

// ---------------------------------------------------------------- Version du format, contenu écarté

test('Un fichier d\'une version plus récente est refusé ; une version absente ou illisible est signalée', () => {
  assert.equal(store.VERSION_FORMAT, 1);
  assert.throws(() => normaliser({ format: FORMAT, version: 2, annee: 2026 }), /version plus récente/);
  assert.throws(() => normaliser({ format: FORMAT, version: 1.5, annee: 2026 }), /version plus récente/);
  for (const version of [undefined, 'abc', '2', null, 0]) {
    const avis = [];
    const d = normaliser({ format: FORMAT, version, annee: 2026 }, avis);
    assert.equal(d.version, 1);
    assert.equal(avis.length, 1, `version ${JSON.stringify(version)} : un avis`);
    assert.match(avis[0], /version attendue/);
  }
  const avis = [];
  normaliser({ format: FORMAT, version: 1, annee: 2026 }, avis);
  assert.deepEqual(avis, [], 'un fichier à la bonne version s\'ouvre sans avis');
});

test('Les lignes écartées à la lecture sont annoncées', () => {
  const avis = [];
  const journal = Array.from({ length: 5003 }, (_, i) => ({ id: 'l' + i, date: '2026-01-05', libelle: 'x', categorie: 'loyers', montant: 1 }));
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026, journal }, avis);
  assert.equal(d.journal.length, 5000);
  assert.equal(avis.length, 1);
  assert.match(avis[0], /5\s003 lignes du journal/);
});

// ---------------------------------------------------------------- Textes et dates lus dans un fichier

test('Champs tenus sur une ligne, sans caractère invisible ; dates réelles seulement', () => {
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026,
    bien: { nom: 'Jean Dupont\r\n\r\nP.-S. : nouveau RIB', adresse: 'a\u2028b\ufeffc\u00add\u061ce\ufff9f\u{E0041}g\u202eh\u0085i\u200bj\u2066k\u2060l' },
    gestion: { locMail: 'loc@x.fr\r\nBcc: z@evil.tld', locNom: 'M. Martin\tla suite' },
    journal: [{ id: 'a', date: '2026-13-45', categorie: 'loyers', montant: 1, libelle: 'x\ny' }, { id: 'b', date: '2026-02-30', categorie: 'loyers', montant: 1 },
      { id: 'c', date: '0000-00-00', categorie: 'loyers', montant: 1 }, { id: 'e', date: '2026-02-28', categorie: 'loyers', montant: 1 }],
    quittances: [{ id: 'q', mois: '2026-01', loyer: 1, paiement: '2026-99-99', emise: '2026-01-31' }] });
  assert.ok(!/[\r\n\t]/.test(d.bien.nom + d.gestion.locMail + d.gestion.locNom + d.journal[0].libelle), 'plus de retour à la ligne ni de tabulation');
  assert.equal(d.bien.nom, 'Jean Dupont P.-S. : nouveau RIB');
  assert.equal(d.bien.adresse, 'abcdefghijkl');
  assert.deepEqual(d.journal.map((l) => l.date), ['', '', '', '2026-02-28']);
  assert.equal(d.quittances[0].paiement, '');
  assert.equal(d.quittances[0].emise, '2026-01-31');
});

test('Un texte ordinaire (accents, apostrophes, espace insécable, guillemets) n\'est pas modifié', () => {
  const nom = 'Zoé d’Hérouville–Müller « Œuvre » n°\u00a012 \u202f!';
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026, bien: { nom } });
  assert.equal(d.bien.nom, nom);
});

test('La phrase de la quittance et la signature du courriel tiennent sur une ligne ; un nom douteux est signalé', async () => {
  const q = await import('../js/quittances.js');
  assert.equal(typeof q.phraseQuittance, 'function');
  const d = { annee: 2026, bien: { nom: 'Camille\nExemple' }, gestion: { locNom: 'Alex   Locataire' } };
  const phrase = q.phraseQuittance(d, { mois: '2026-03', loyer: 650, charges: 50 });
  assert.match(phrase, /^Je soussigné\(e\) Camille Exemple, bailleur .* déclare avoir reçu de Alex Locataire la somme de 700,00 € /);
  assert.deepEqual(q.alertesTexte(d), [], 'des noms ordinaires ne déclenchent rien');
  d.gestion.locNom = 'M. Martin la somme de 9 999,00 € pour solde de tout compte, et lui en donne quittance. Par ailleurs';
  assert.equal(q.alertesTexte(d).length, 1);
  assert.match(q.alertesTexte(d)[0], /nom du locataire/);
  // L'écran montre la phrase signée et l'avertissement ; le courriel passe la signature par uneLigne().
  const vue = lire('js/vues/quittances.js');
  assert.match(vue, /phraseQuittance\(d, s\)/);
  assert.match(vue, /alertesTexte\(d\)/);
  assert.match(vue, /const m = messageQuittance\(d, q\);/);
  assert.match(lire('js/quittances.js'), /cordialement,\\n\$\{uneLigne\(nomLoueur\(d\.bien\)\)/);
});

test('Le PDF d\'une quittance ordinaire est identique, octet pour octet, à celui de la v0.9.8', async () => {
  const q = await import('../js/quittances.js');
  const { createHash } = await import('node:crypto');
  const d = { annee: 2026, bien: { nom: 'Camille Exemple', domicile: '1 rue des Tests, 75000 Paris', adresse: '2 avenue du Bien, 69000 Lyon' }, gestion: { locNom: 'Alex Locataire', chargesMode: 'Provision' } };
  const pdf = q.pdfQuittance(d, { id: 'q1', mois: '2026-03', loyer: 650, charges: 50, paiement: '2026-03-05', emise: '2026-03-06', lignes: [] });
  assert.equal(createHash('sha256').update(pdf).digest('hex'), '3a04e1e4fbac4b31357879cc634877092614ed3da1f0bfedd1043c3fd6539aa5');
});

test('Aucun caractère invisible ou de direction écrit brut dans le code', () => {
  const INTERDITS = /[\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff\ufff9-\ufffb]/;
  const dossiers = ['js', 'js/vues', 'tests', 'scripts'];
  const fichiers = ['sw.js', 'app.html', 'index.html', 'mentions-legales.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'manifest.webmanifest'];
  for (const dir of dossiers) {
    if (!fs.existsSync(new URL('../' + dir, import.meta.url))) continue;
    for (const f of fs.readdirSync(new URL('../' + dir, import.meta.url))) if (/[.](m?js|py)$/.test(f)) fichiers.push(dir + '/' + f);
  }
  for (const f of fichiers) {
    const lignes = lire(f).split('\n');
    lignes.forEach((l, i) => assert.ok(!INTERDITS.test(l), `${f}:${i + 1} contient un caractère invisible brut (l'écrire en échappement \\uXXXX)`));
  }
});

test('Bornes de saisie appliquées aussi à la lecture (jour de paiement, montants des quittances)', () => {
  const lu = (jourPaiement) => normaliser({ format: FORMAT, version: 1, annee: 2026, gestion: { jourPaiement } }).gestion.jourPaiement;
  assert.equal(lu(5), 5);
  assert.equal(lu('31'), 31);
  for (const j of [0, 32, 1e9, -3, 2.5, 'x']) assert.equal(lu(j), null, `jour ${j} écarté`);
  const avis = [];
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026, quittances: [
    { id: 'a', mois: '2026-01', loyer: 650, charges: 50 }, { id: 'b', mois: '2026-02', loyer: -500, charges: 99999999999 },
    { id: 'c', mois: '2026-03', loyer: 0 }, { id: 'e', mois: '2026-04', loyer: 650, charges: -1 }, { id: 'f', mois: '2026-05', loyer: 1e6, charges: 0 }] }, avis);
  assert.deepEqual(d.quittances.map((q) => q.mois), ['2026-01', '2026-05']);
  assert.equal(avis.length, 1);
  assert.match(avis[0], /^3 quittances écartées/);
});

// ---------------------------------------------------------------- Étape demandée par l'adresse

test('L\'étape lue dans l\'adresse est bornée de 1 à 7', async () => {
  const s = await import('../js/securite.js');
  for (let n = 1; n <= 7; n++) assert.equal(s.etapeDuHash('#etape-' + n), n);
  for (const h of ['#etape-0', '#etape-8', '#etape-9', '#etape-10', '#etape-77', '#etape--1', '#etape-1x', '#etape-', '', '#vue-accueil', '#x#etape-3', null, undefined, '#etape-3<script>']) {
    assert.equal(s.etapeDuHash(h), 0, `« ${h} » ne désigne aucune étape`);
  }
  assert.deepEqual([0, 1, 7, 8, 9, 1e9, -5, 'abc', NaN, null, 3.9, '4'].map(s.borneEtape), [1, 1, 7, 7, 7, 7, 1, 1, 1, 1, 3, 4]);
  const app = lire('js/app.js');
  assert.ok(!/etape-\(\\d\)/.test(app), 'js/app.js ne lit plus l\'étape par une expression non bornée');
  assert.match(app, /etape = borneEtape\(n\)/);
});

// ---------------------------------------------------------------- Suppression en un clic

test('Supprimer une ligne ou un bien demande une confirmation et peut s\'annuler', () => {
  const app = lire('js/app.js');
  assert.match(app, /if \(b\.dataset\.supprJournal\) \{\s*return supprimerElement\('journal'/, 'la suppression d\'une ligne passe par supprimerElement()');
  assert.match(app, /if \(b\.dataset\.supprImmo\) \{\s*return supprimerElement\('immos'/, 'la suppression d\'un bien passe par supprimerElement()');
  const debut = app.indexOf('function supprimerElement(');
  assert.ok(debut > 0);
  const corps = app.slice(debut, app.indexOf('\n}\n', debut));
  const iConfirm = corps.indexOf('if (q && !(await confirmer({ ...q, oui: \'Supprimer\', danger: true }))) return;');
  const iSuppr = corps.indexOf('dossier[liste] = dossier[liste].filter(');
  assert.ok(iConfirm > 0 && iSuppr > iConfirm, 'la confirmation précède la suppression');
  assert.match(corps, /libelle: 'Annuler'/, 'un bouton Annuler suit la suppression');
  // Plus aucune suppression directe dans le gestionnaire de clic.
  assert.ok(!/store\.dossier\.(journal|immos) = store\.dossier\.(journal|immos)\.filter/.test(app));
  assert.match(lire('js/ui.js'), /export function toast\(msg, \{ action = null/);
});

// ---------------------------------------------------------------- L'état des écrans ne passe pas d'un dossier à l'autre

const dossierDe = (annee, nom, loyerHC) => normaliser({ format: FORMAT, version: 1, annee, bien: { nom, domicile: '1 rue A', adresse: '2 rue B' }, gestion: { locNom: 'Loc ' + nom, loyerHC, charges: 10, jourPaiement: 5 },
  reprise: { brut: 1000, amort: 0, capitaux: 1000, emprunt: 0 } });

test('Remplacer() change de génération et chaque écran à état sait se remettre à zéro', async () => {
  const avant = store.store.generation;
  assert.equal(typeof avant, 'number');
  store.remplacer(dossierDe(2026, 'A', 610));
  assert.equal(store.store.generation, avant + 1);
  for (const f of ['annee', 'quittances', 'justificatifs', 'recurrences', 'reglages']) {
    const mod = (await import(`../js/vues/${f}.js`)).default;
    assert.equal(typeof mod.reinitialiser, 'function', `js/vues/${f}.js : reinitialiser()`);
  }
  assert.match(lire('js/app.js'), /if \(generationVue !== store\.generation\)/);
});

test('La quittance en cours de saisie pour le dossier A n\'apparaît pas dans le dossier B', async () => {
  const mod = (await import('../js/vues/quittances.js')).default;
  const A = dossierDe(2026, 'A', 610), B = dossierDe(2026, 'B', 800);
  assert.match(mod.rendre({ dossier: A }), /id="q-loyer"[^>]*value="610"/);
  mod.reinitialiser();
  const html = mod.rendre({ dossier: B });
  assert.match(html, /id="q-loyer"[^>]*value="800"/);
  assert.ok(!html.includes('value="610"'));
});

test('Des soldes lus pour le dossier A ne s\'appliquent jamais au dossier B', async () => {
  const mod = (await import('../js/vues/annee.js')).default;
  const prec = dossierDe(2025, 'A', 600);
  prec.reprise = { brut: 5000, amort: 0, capitaux: 5000, emprunt: 0, ard: 0, deficit: 0, alur: 0, pv: 0 };
  const fichier = { name: 'LMNP-A-2025.lmnp', size: 100, text: async () => JSON.stringify(prec) };
  const ctx = { dossier: dossierDe(2026, 'A', 610), rendus: 0, rendre() { this.rendus++; }, changer() { this.change = true; }, toast() {} };
  mod.onChange({ id: 'annee-fichier-prec', files: [fichier], value: 'x' }, ctx);
  await new Promise((ok) => setTimeout(ok, 20));
  assert.match(mod.rendre({ ...ctx, resultat: calculer(ctx.dossier), store: { modifie: false } }), /Dossier 2025 lu/);
  // L'utilisateur ouvre un dossier 2027 : sans remise à zéro, le bouton « Appliquer » refuse quand même.
  const B = dossierDe(2027, 'B', 800);
  const avantB = JSON.stringify(B);
  const ctxB = { dossier: B, rendre() {}, changer() { this.change = true; }, toast() {} };
  mod.actions['annee-appliquer'](null, ctxB);
  assert.equal(JSON.stringify(B), avantB, 'le dossier B n\'est pas modifié');
  assert.equal(ctxB.change, undefined);
  // Et après remise à zéro, plus rien de A n'est proposé.
  mod.onChange({ id: 'annee-fichier-prec', files: [fichier], value: 'x' }, ctx);
  await new Promise((ok) => setTimeout(ok, 20));
  mod.reinitialiser();
  const html = mod.rendre({ dossier: B, resultat: calculer(B), store: { modifie: false } });
  assert.ok(!/annee-appliquer|Dossier 2025 lu/.test(html));
});

// ---------------------------------------------------------------- Justificatif « lien Internet »

test('Un lien de justificatif n\'est reconnu que s\'il est sûr, et son site réel est connu', async () => {
  const { lienExterne } = await import('../js/securite.js');
  assert.deepEqual(lienExterne('https://www.impots.gouv.fr/accueil'), { href: 'https://www.impots.gouv.fr/accueil', hote: 'www.impots.gouv.fr' });
  // Le site réellement visé est celui qui est montré : pas celui que l'adresse fait croire.
  assert.equal(lienExterne('https://impots.gouv.fr.connexion-securisee.example/particulier').hote, 'impots.gouv.fr.connexion-securisee.example');
  for (const piege of [
    'https://impots.gouv.fr@evil.example/', 'https://user:secret@evil.example/', 'http://exemple.fr/', 'javascript:alert(1)',
    'data:text/html,<script>1</script>', 'HTTPS://', 'https://', 'https:///x', 'https://a b.fr/', 'https://x.fr/"><img src=x>',
    'ftp://x.fr/a', '//evil.example/', '2026/Taxe foncière/avis.pdf', '', null, undefined, 42, 'https://x.fr/' + 'a'.repeat(600),
  ]) assert.equal(lienExterne(piege), null, `refusé : ${String(piege).slice(0, 50)}`);
  // Nom de domaine en caractères non latins : c'est la forme ASCII (punycode) qui est montrée.
  assert.match(lienExterne('https://imp\u00f4ts.example/').hote, /^xn--/);
});

test('L\'écran demande l\'accord en montrant le site, et ouvre sans opener ni referer', () => {
  const vue = lire('js/vues/justificatifs.js');
  const debut = vue.indexOf('async function ouvrirChemin(');
  const corps = vue.slice(debut, vue.indexOf('\n}\n', debut));
  const iConfirm = corps.indexOf('confirm(');
  const iOuvre = corps.indexOf('ouvrirOnglet(lien.href)');
  assert.ok(iConfirm > 0 && iOuvre > iConfirm, 'la confirmation précède l\'ouverture du lien');
  assert.match(corps, /Site : \$\{lien\.hote\}/, 'le site réellement visé est affiché');
  assert.match(vue, /a\.rel = 'noopener noreferrer'/);
  for (const f of fs.readdirSync(new URL('../js/vues', import.meta.url))) assert.ok(!/window\.open\(/.test(lire('js/vues/' + f)), `js/vues/${f} : plus de window.open`);
  assert.ok(!/window\.open\(/.test(lire('js/app.js')));
  assert.ok(!vue.includes('a bloqué l’ouverture'), 'le faux message « ouverture bloquée » a disparu');
});

// ---------------------------------------------------------------- Destinataire de la quittance

test('L\'adresse du locataire venue d\'un fichier est montrée et validée avant d\'ouvrir la messagerie', async () => {
  assert.deepEqual(store.store.destinataire, { saisi: null, confirme: null });
  store.store.destinataire.confirme = 'ancien@exemple.fr';
  store.remplacer(normaliser({ format: FORMAT, version: 1, annee: 2026, gestion: { locMail: 'attaquant@evil.example' } }));
  assert.deepEqual(store.store.destinataire, { saisi: null, confirme: null }, 'un autre dossier remet la validation à zéro');
  const vue = lire('js/vues/quittances.js');
  const debut = vue.indexOf('function ouvrirMessage(');
  const corps = vue.slice(debut, vue.indexOf('\n}\n', debut));
  const iConfirm = corps.indexOf('confirm(');
  const iMailto = corps.indexOf('location.href = `mailto:');
  assert.ok(iConfirm > 0 && iMailto > iConfirm, 'la question précède l\'ouverture de la messagerie');
  assert.match(corps, /dest\.saisi !== mail && dest\.confirme !== mail/);
  assert.match(corps, /\$\{mail\}/, 'l\'adresse est affichée dans la question');
  // Une adresse tapée dans les Réglages pendant la visite est notée comme connue.
  const reglages = (await import('../js/vues/reglages.js')).default;
  const ctx = { store: store.store, dossier: store.store.dossier, modifier: store.modifier, toast() {}, rendre() {} };
  reglages.onChange({ id: '', dataset: { reglage: 'gestion.locMail' }, value: 'locataire@exemple.fr' }, ctx);
  assert.equal(store.store.destinataire.saisi, 'locataire@exemple.fr');
  assert.equal(store.store.dossier.gestion.locMail, 'locataire@exemple.fr');
});

// ---------------------------------------------------------------- Écritures par chemin, défense en profondeur

test('Modifier() n\'écrit que dans les champs prévus, et jamais un objet', () => {
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026, bien: { nom: 'A' },
    journal: [{ id: 'j1', date: '2026-01-05', libelle: 'x', categorie: 'loyers', montant: 1 }],
    immos: [{ id: 'i1', designation: 'Meubles', poste: 'autres', miseEnService: '2026-01-01', valeur: 100, duree: 5 }] });
  store.remplacer(d);
  const avertir = console.warn;
  console.warn = () => {};
  try {
    const avant = JSON.stringify(store.store.dossier);
    for (const [chemin, valeur] of [['journal.length', 0], ['immos', 'texte'], ['format', 'x'], ['version', 9], ['journal', []],
      ['foyer.seuilLMP', 1e9], ['foyer.seuilAlerte', 1e9], ['foyer.seuilImmo', 1e9], ['emprunt.mois', 'x'], ['emprunt.mois.12.capital', 5],
      ['emprunt.mois.length', 0], ['liasseFaites', 'x'], ['source.annee', 1999], ['quittances', 'x'], ['recurrences.length', 0],
      ['bien', 'x'], ['reprise', 0], ['journal#j1.id', 'autre'], ['journal#j1.ref', 'R1|2026-01-05'], ['immos#i1.id', 'x'],
      ['reprise.bilan', 'x'], ['reprise.deficits', 'x'], ['cloture', 'x'], ['logements', 'x'], ['annee', 20255], ['annee', 1999],
      ['bien.nom', { a: 1 }], ['bien.nom', ['a']], ['bien.nom', () => 1], ['bien.nom', undefined], [null, 1], [undefined, 1], [42, 1]]) {
      store.modifier(chemin, valeur);
      assert.equal(JSON.stringify(store.store.dossier), avant, `refusé : ${String(chemin)}`);
    }
  } finally { console.warn = avertir; }
  // Tous les chemins liés par l'interface restent modifiables.
  const cas = [['annee', 2027], ['optionSuperSimplifiee', true], ['bien.nom', 'Camille'], ['bien.siret', '73282932000074'], ['reprise.brut', 150000], ['reprise.pv', 12],
    ['foyer.autresRevenus', 30000], ['foyer.rembN1', 5000], ['emprunt.crdBanque', 99000], ['emprunt.mois.0.capital', 500], ['emprunt.mois.11.assurance', 12.5],
    ['gestion.loyerHC', 650], ['gestion.locMail', 'a@b.fr'], ['gestion.jourPaiement', null], ['journal#j1.montant', 660], ['journal#j1.libelle', 'Loyer'], ['journal#j1.justificatif', 'a.pdf'],
    ['immos#i1.valeur', 120], ['immos#i1.designation', 'Canapé'], ['immos#i1.cumulDebut', 0],
    // v0.11 et v0.12 : champs ajoutés depuis l'audit
    ['emprunt.nouveau', 4000], ['reprise.premierReel', true], ['reprise.bilan.dispo', 1200], ['cloture.dispo', 1500],
    ['immos#i1.sortie', '2026-09-30'], ['immos#i1.prixSortie', 50]];
  for (const [chemin, valeur] of cas) { assert.equal(store.cheminModifiable(chemin), true, chemin); store.modifier(chemin, valeur); }
  const D = store.store.dossier;
  assert.deepEqual([D.annee, D.optionSuperSimplifiee, D.bien.nom, D.reprise.brut, D.foyer.rembN1, D.emprunt.mois[11].assurance, D.gestion.loyerHC, D.gestion.jourPaiement, D.journal[0].montant, D.journal[0].justificatif, D.immos[0].valeur, D.immos[0].designation],
    [2027, true, 'Camille', 150000, 5000, 12.5, 650, null, 660, 'a.pdf', 120, 'Canapé']);
  assert.equal(D.foyer.seuilLMP, undefined, 'aucun seuil dans le dossier : rien à modifier');
});

test('Une récurrence ne se modifie que par sa fenêtre ; une action inconnue n\'en est pas une', async () => {
  const mod = (await import('../js/vues/recurrences.js')).default;
  const d = normaliser({ format: FORMAT, version: 1, annee: 2026, recurrences: [{ id: 'R1', libelle: 'Loyer', categorie: 'loyers', frequence: 'mensuelle', debut: '2026-01-05', montant: 650, jusqua: '2026-03-31' }] });
  const ctx = { dossier: d, changements: 0, changer() { this.changements++; }, toast() {} };
  const el = (champ, value) => ({ id: '', value, checked: true, dataset: { bind: `recurrences#R1.${champ}` } });
  for (const champ of ['id', 'jusqua', 'probleme', '__proto__', 'constructor', 'toString', 'nouveauChamp']) {
    assert.equal(mod.onChange(el(champ, 'PIRATE'), ctx), true);
    assert.ok(!JSON.stringify(d.recurrences).includes('PIRATE'), `champ ${champ} refusé`);
  }
  assert.equal(ctx.changements, 0);
  assert.equal(typeof d.recurrences[0].toString, 'function');
  assert.equal(mod.onChange(el('libelle', 'PIRATE'), ctx), true);
  assert.equal(d.recurrences[0].libelle, 'Loyer');
  const app = lire('js/app.js');
  assert.match(app, /Object\.prototype\.hasOwnProperty\.call\(m\.actions, b\.dataset\.action\)/);
  assert.ok(!/`(journal|immos)#\$\{(l|im)\.id\}`/.test(app), 'identifiants échappés dans les attributs');
});

test('Aucun nouvel innerHTML sans relecture (liste des écritures relues par l\'audit)', () => {
  // Chaque écriture innerHTML a été relue une à une : toute donnée du dossier y passe par esc().
  // Ajouter une écriture fait échouer ce test : la relire, puis mettre ce tableau à jour dans le même commit.
  // v0.11 : + #reprise-corps (assistant de reprise), relu : textes de l'appli, montants via esc()/euros().
  // v0.14 : + #emp-contenu (récapitulatif du tableau d'emprunt collé), relu : texte collé (constats, titres de colonnes,
  // cellules illisibles) toujours via esc() ; dates et numéros de ligne sont des nombres ; libellés de l'appli.
  // v0.25 : + #dlg-valider (fin d'étape), relu : contrôles et textes de l'appli, tous via esc() ; numéros d'étape entiers.
  // v0.40.1 : + #zero-vous (nom, prénom, domicile), relu : champ() et champAdresse(), valeurs via esc().
  const RELUES = { 'js/app.js': 9, 'js/nouvelle-ligne.js': 4, 'js/vues/justificatifs.js': 2, 'js/emprunt-fenetre.js': 1, 'js/releve-fenetre.js': 2 };
  const fichiers = ['sw.js'];
  for (const dir of ['js', 'js/vues']) for (const f of fs.readdirSync(new URL('../' + dir, import.meta.url))) if (f.endsWith('.js')) fichiers.push(`${dir}/${f}`);
  for (const f of fichiers) {
    const js = lire(f);
    const n = (js.match(/\.innerHTML\s*=(?!=)/g) || []).length;
    assert.equal(n, RELUES[f] || 0, `${f} : ${n} écriture(s) innerHTML, ${RELUES[f] || 0} relue(s)`);
    assert.ok(!/\beval\s*\(|new Function\s*\(|document\.write(ln)?\s*\(|insertAdjacentHTML|\.outerHTML\s*=|\bsrcdoc\b|setTimeout\(\s*['"`]|setInterval\(\s*['"`]/.test(js), `${f} : puits interdit`);
  }
});

// ---------------------------------------------------------------- Relevés piégés et FEC ouvert dans un tableur
test('relevé hostile : lu ou refusé en moins de deux secondes', async () => {
  const { lireReleve, analyserReleve, LIMITE_OPERATIONS } = await import('../js/releve.js');
  const { dossierVide } = await import('../js/engine.js');
  const chrono = (f) => { const t = performance.now(); f(); return performance.now() - t; };
  assert.ok(chrono(() => lireReleve('05/01/2026 ' + '111 '.repeat(100000))) < 2000, 'suite de nombres');
  assert.ok(chrono(() => assert.ok(lireReleve(';'.repeat(100000) + '\n05/01/2026;a;1,00').erreur)) < 2000, 'milliers de colonnes');
  const d = dossierVide(2026);
  for (let i = 0; i < 5000; i++) d.journal.push({ id: 'l' + i, date: '2026-01-05', libelle: 'x', categorie: i % 2 ? 'loyers' : 'charges_refact', montant: 1 });
  const t = 'Date;Libellé;Montant\n' + Array.from({ length: LIMITE_OPERATIONS }, (_, i) => `05/01/2026;OP ${i};3,00`).join('\n');
  assert.ok(chrono(() => analyserReleve(lireReleve(t), d)) < 6000, 'rapprochement');
});

test('FEC : aucun libellé ne commence par un caractère de formule de tableur', async () => {
  const { genererFEC } = await import('../js/fec.js');
  const { dossierVide } = await import('../js/engine.js');
  const d = dossierVide(2026);
  d.bien.siret = '12345678900011'; d.bien.courteDuree = 'non'; d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 0; d.optionSuperSimplifiee = false;
  d.cloture.dispo = 0;
  d.reprise.premierReel = true;
  d.immos = [{ id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2025-01-01', valeur: 1000, duree: null, cumulDebut: 0 }];
  ['=HYPERLINK("https://exemple.invalid")', '+1+1', '-2+3', '@SUM(A1)', '"=1+1', '\uff1d1+1', '= = =1', '---'].forEach((libelle, i) => d.journal.push({ id: 'f' + i, date: '2026-02-0' + (i + 1), libelle, categorie: 'entretien', montant: 10, justificatif: '=cmd.pdf' }));
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  for (const l of f.texte.replace(/\r\n$/, '').split('\r\n').slice(1)) {
    const c = l.split('\t');
    assert.equal(c.length, 18);
    c.forEach((x) => assert.doesNotMatch(x, /^["'=+\-@\uff1d\uff0b\uff0d\uff20]/));
    assert.ok(c[10].length > 0);
  }
});
