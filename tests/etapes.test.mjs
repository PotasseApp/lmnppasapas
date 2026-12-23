// Ordre des sept étapes : le même partout (menu, tableau de bord, accueil, vidéos, README), et des renvois qui mènent au bon écran.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aUnEmprunt, calculer, dossierVide, empruntFait } from '../js/engine.js';
import { etapeFaite } from '../js/vues/accueil.js';

const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const TITRES = ['Votre bien', "Reprise de l'an dernier", 'Biens amortis', "L'emprunt", 'Recettes et dépenses', 'Vérifications', 'Liasse à recopier'];
const app = lire('js/app.js'), accueil = lire('js/vues/accueil.js'), html = lire('index.html'), css = lire('css/accueil.css');

test('étapes : même ordre dans le menu, le tableau de bord, l\'accueil et le README', () => {
  const menu = [...app.matchAll(/\{ n: (\d), titre: (?:'([^']+)'|"([^"]+)")/g)].map((m) => [Number(m[1]), m[2] || m[3]]);
  assert.deepEqual(menu, TITRES.map((t, i) => [i + 1, t]));
  const bord = [...accueil.slice(0, accueil.indexOf('];')).matchAll(/\[(\d), (?:'([^']+)'|"([^"]+)")\]/g)].map((m) => [Number(m[1]), m[2] || m[3]]);
  assert.deepEqual(bord, menu);
  const chemin = [...html.matchAll(/a-e(\d)"><small>Étape (\d)<\/small><h2>([^<]+)</g)].map((m) => { assert.equal(m[1], m[2]); return [Number(m[1]), m[3]]; });
  assert.deepEqual(chemin, menu);
  const readme = [...lire('README.md').matchAll(/^(\d)\. \*\*([^*]+)\*\* :/gm)].slice(0, 7).map((m) => [Number(m[1]), m[2]]);
  assert.deepEqual(readme, menu);
});

test('étapes : chaque numéro ouvre son écran, et les vidéos portent le même nom sur le site et dans l\'appli', () => {
  assert.match(app, /const VUES = \[null, vueBien, vueReprise, vueImmos, vueEmprunt, vueJournal, vueControles, vueLiasse\];/);
  const videos = [...app.match(/const VIDEOS = \{([\s\S]*?)\};/)[1].matchAll(/(\d): (?:'([^']+)'|"([^"]+)")/g)].map((m) => `Étape ${m[1]} : ${m[2] || m[3]}`);
  const site = [...html.matchAll(/<strong>(Étape \d : [^<]+)<\/strong>/g)].map((m) => m[1]);
  assert.equal(videos.length, 7);
  assert.deepEqual(site, videos);
});

test('étapes : le menu utilise la règle « étape faite » du tableau de bord, pas une copie', () => {
  assert.match(app, /import \{[^}]*etapeFaite as regleEtape[^}]*\} from '\.\/vues\/accueil\.js'/);
  assert.match(app, /const etapeFaite = \(n, r\) => regleEtape\(n, store\.dossier, r\);/);
});

test('étapes : le canapé illustre les biens amortis, les pièces illustrent les recettes, avec ou sans script', () => {
  const dessins = [...html.matchAll(/class="a-palier a-p(\d)" data-dessin="(\d)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(dessins, [[1, 1], [2, 2], [3, 5], [4, 4], [5, 3], [6, 6], [7, 7]]);   // dessin 5 : canapé ; dessin 3 : pièces et factures
  for (const [e, n] of dessins) assert.ok(css.includes(`.a-p${e} { background: url('../img/accueil/fixe-${n}.webp')`), `image fixe de l'étape ${e}`);
});

test('étapes : assistants et messages mènent au bon écran', () => {
  assert.match(app, /dlg\.close\(\);\s*allerA\(3\);\s*toast\(`Liasse \$\{store\.dossier\.annee - 1\} reprise\. Relisez vos biens/, 'fin de la reprise → biens');
  assert.match(app, /'zero-fin'\) \{ \$\('#dlg-zero'\)\.close\(\); allerA\(2\); \}/, 'fin de l\'assistant de première année → étape 2');
  assert.match(lire('js/nouvelle-ligne.js'), /'Ouvrir l\\'étape 3', fn: \(\) => ctx\.aller\(3\)/);
  assert.match(app, /const journal = etape === 5, biens = etape === 3;/, 'colonne de droite du journal');
  assert.match(lire('js/depot.js'), /À l'étape 3 « Revenus et charges »/, 'étape du site impots.gouv.fr, pas la nôtre');
  assert.equal([...lire('tests/navigateur_injection.py').matchAll(/#etape-5'\)/g)].length, 2, 'le contrôle de sécurité ouvre bien le journal');
});

test('étapes : ce que remplit chaque écran coche la bonne étape', () => {
  const faites = (d) => [1, 2, 3, 4, 5, 6].filter((n) => etapeFaite(n, d, calculer(d)));
  const vieux = { ...bien, miseEnService: '2024-01-01', cumulDebut: 480 };
  const d = dossierVide(2026);
  assert.deepEqual(faites(d), []);
  d.immos = [vieux];
  assert.ok(faites(d).includes(3) && !faites(d).includes(5), 'un bien coche l\'étape 3');
  const j = dossierVide(2026); j.journal = [ligne({ categorie: 'loyers' })];
  assert.ok(!faites(j).includes(5), 'un seul loyer ne suffit pas');
  j.saisieFinie = true;
  assert.ok(faites(j).includes(5) && !faites(j).includes(3), 'un loyer coche l\'étape 5');
  const p = dossierVide(2026);
  assert.ok(!faites(p).includes(2), 'question sans réponse');
  p.reprise.premierReel = false;
  assert.ok(!faites(p).includes(2), 'liasse annoncée, pas recopiée');
  p.reprise.premierReel = true;
  assert.ok(faites(p).includes(2), 'première année : rien n\'oblige à saisir un solde, on passe aux biens');
});

test('étapes : aucun texte ne renvoie au mauvais numéro', () => {
  const fichiers = ['app.html', ...fs.readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f), ...fs.readdirSync(new URL('../js/vues/', import.meta.url)).map((f) => 'js/vues/' + f)];
  const noms = { 'biens amortis': 3, "l.emprunt": 4, 'recettes et dépenses': 5 };
  for (const f of fichiers) {
    const s = lire(f).replaceAll("\\'", "'");
    for (const [nom, n] of Object.entries(noms)) {
      for (const m of s.matchAll(new RegExp(`[ée]tape (\\d)(?:</strong>)?(?: ·|,| :)? ?(?:« ?)?${nom}`, 'gi'))) assert.equal(Number(m[1]), n, `${f} : « ${m[0]} »`);
    }
    for (const m of s.matchAll(/data-etape="(\d)"[^>]*>(?:Aller à l.étape (\d)|Voir le journal)/g)) assert.equal(m[1], m[2] || '5', `${f} : ${m[0]}`);
  }
});

const ligne = (x) => ({ id: 'l' + Math.random(), date: '2026-03-10', libelle: 'x', categorie: 'achat_amortissable', montant: 1200, justificatif: 'x', remarque: '', ...x });
const bien = { id: 'b1', designation: 'Canapé', poste: 'autres', miseEnService: '2026-03-10', valeur: 1200, duree: 5, cumulDebut: 0 };
const controle = (d, titre) => calculer(d).controles.find((c) => c.titre === titre);

test('contrôles : ceux du journal mènent à l\'étape 5, ceux des biens à l\'étape 3', () => {
  const d = dossierVide(2026);
  for (const t of ['Lignes sans catégorie', 'Lignes sans date valable', "Dates hors de l'année", 'Montants illisibles', 'Montants négatifs', 'Justificatifs', 'Loyers des 12 mois', 'Taxe foncière', 'CFE', 'Montants à compléter', 'Assurance propriétaire non occupant', 'Fonds travaux ALUR']) assert.equal(controle(d, t).etape, 5, t);
  assert.equal(controle(d, 'Biens amortis').etape, 3);
  assert.equal(controle(d, 'Achats amortissables reportés').etape, 3);
});

test('achat amortissable : l\'alerte renvoie là où il manque quelque chose', () => {
  const T = 'Achats amortissables reportés';
  const a = dossierVide(2026); a.immos = [bien];
  assert.deepEqual([controle(a, T).niveau, controle(a, T).etape], ['alerte', 5], 'bien ajouté, achat pas encore noté');
  const b = dossierVide(2026); b.journal = [ligne()];
  assert.deepEqual([controle(b, T).niveau, controle(b, T).etape], ['alerte', 3], 'achat noté, bien manquant');
  const c = dossierVide(2026); c.immos = [bien]; c.journal = [ligne()];
  assert.deepEqual([controle(c, T).niveau, controle(c, T).etape], ['ok', 3]);
});

test('étape 4 : cochée dès que le tableau est rempli, sans attendre le journal ; jamais sautée si on n\'a rien dit', () => {
  const d = dossierVide(2026);
  assert.equal(aUnEmprunt(d), false);
  assert.equal(empruntFait(d), false, 'sans emprunt saisi, l\'étape reste proposée');
  d.journal = [ligne({ categorie: 'loyers' })];
  assert.equal(empruntFait(d), false, 'le journal ne coche pas l\'étape à la place de l\'utilisateur');
  d.emprunt.aucun = true;
  assert.equal(empruntFait(d), true, '« Non, pas de prêt »');
  d.reprise.emprunt = 50000;
  assert.equal(empruntFait(d), false);
  d.journal = [];
  d.emprunt.mois.forEach((m, i) => { m.capital = i < 11 ? 100 : null; });
  assert.equal(empruntFait(d), false, '11 mois sur 12');
  d.emprunt.mois[11].capital = 0;
  assert.equal(empruntFait(d), true);
  const n = dossierVide(2026); n.emprunt.nouveau = 80000;
  assert.equal(empruntFait(n), false);
  n.emprunt.mois[8].capital = 210;
  assert.equal(empruntFait(n), false, 'octobre à décembre manquent');
  for (const i of [9, 10, 11]) n.emprunt.mois[i].capital = 210;
  assert.equal(empruntFait(n), true, 'prêt débloqué en cours d\'année : les mois d\'avant restent vides');
});

test('étape 4 : différé, première échéance l\'an prochain, prêt soldé, dossier de l\'année suivante', () => {
  const differe = dossierVide(2026); differe.emprunt.nouveau = 80000;
  for (const i of [9, 10, 11]) differe.emprunt.mois[i].interets = 200;
  assert.equal(empruntFait(differe), true, 'intérêts seuls');
  const decembre = dossierVide(2026); decembre.emprunt.nouveau = 80000;
  assert.equal(empruntFait(decembre), false);
  decembre.emprunt.crdBanque = 80000;
  assert.equal(empruntFait(decembre), true, 'pas encore d\'échéance : le capital au 31/12 suffit');
  const solde = dossierVide(2026); solde.reprise.emprunt = 600;
  for (let i = 0; i < 6; i++) solde.emprunt.mois[i].capital = 100;
  assert.equal(empruntFait(solde), true, 'soldé en juin');
  solde.emprunt.mois[2].capital = null;
  assert.equal(empruntFait(solde), false, 'mars oublié');
  const suite = dossierVide(2026); suite.source = { annee: 2025, date: '2026-01-02' };
  assert.equal(empruntFait(suite), true, 'dossier N+1 sans prêt');
});

test('intérêts saisis sans prêt déclaré : dit, et l\'étape 4 n\'est pas cochée', () => {
  const d = dossierVide(2026); d.journal = [ligne({ categorie: 'loyers' })];
  const T = 'Intérêts sans emprunt déclaré';
  assert.equal(controle(d, T), undefined);
  d.emprunt.mois.forEach((m) => { m.interets = 100; });
  assert.deepEqual([controle(d, T).niveau, controle(d, T).etape, empruntFait(d)], ['verifier', 4, false]);
  d.reprise.emprunt = 50000; d.emprunt.mois.forEach((m) => { m.capital = 0; });
  assert.deepEqual([controle(d, T), empruntFait(d)], [undefined, true]);
});
