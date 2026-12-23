// Ordre des sept étapes : le même partout (menu, tableau de bord, accueil, vidéos, README), et des renvois qui mènent au bon écran.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aUnEmprunt, calculer, dossierVide, empruntFait } from '../js/engine.js';
import { etapeFaite, estValidee, manques, rappels, valider } from '../js/etapes.js';
import { normaliser } from '../js/store.js';
import { construireAnneeSuivante } from '../js/annee.js';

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

test('étapes : chaque numéro ouvre son écran ; seules les vidéos prêtes sont montrées', () => {
  assert.match(app, /const VUES = \[null, vueBien, vueReprise, vueImmos, vueEmprunt, vueJournal, vueControles, vueLiasse\];/);
  assert.ok(!/Bientôt/.test(html + app), 'plus de vidéo annoncée mais absente');
});

test('étapes : le menu utilise la règle « étape faite » du tableau de bord, pas une copie', () => {
  assert.match(app, /import \{[^}]*etapeFaite as regleEtape[^}]*\} from '\.\/etapes\.js'/);
  assert.match(accueil, /export \{[^}]*etapeFaite[^}]*\} from '\.\.\/etapes\.js'/);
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
  assert.match(lire('js/depot.js'), /À l'étape 3 « Revenus et charges »/, 'étape du site impots.gouv.fr, pas la nôtre');
  assert.equal([...lire('tests/navigateur_injection.py').matchAll(/#etape-5'\)/g)].length, 2, 'le contrôle de sécurité ouvre bien le journal');
});

const calc = (d) => calculer(d);
const confirmer = (n, d) => valider(n, d, calc(d));
const faites = (d) => [1, 2, 3, 4, 5, 6].filter((n) => etapeFaite(n, d, calc(d)));

test('étapes : le nom seul ne termine pas l\'étape 1, et l\'appli ne valide jamais à la place de la personne', () => {
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'EXEMPLE Camille', prenom: 'Camille' });
  assert.equal(manques(1, d, calc(d)).length, 3, 'SIRET, adresse, type de location');
  assert.equal(confirmer(1, d), false, 'refusé tant qu\'il manque l\'indispensable');
  assert.deepEqual([d.validees, faites(d)], [[], []]);
  Object.assign(d.bien, { siret: '12345678900011', courteDuree: 'non' }); d.logements[0].adresse = '1 rue de l\'Exemple';
  assert.deepEqual(manques(1, d, calc(d)), []);
  assert.deepEqual(faites(d), [], 'tout est rempli, mais rien n\'est confirmé');
  assert.deepEqual(rappels(1, d, calc(d)).slice(0, 2).map((x) => x.titre), ['Adresse de votre domicile', 'Service des impôts des entreprises'], 'ce qui est vide est montré');
  assert.equal(confirmer(1, d), true);
  assert.deepEqual(faites(d), [1]);
  d.bien.siret = '';
  assert.deepEqual(faites(d), [], 'un champ vidé après coup rouvre l\'étape');
  d.bien.siret = '12345678900011'; d.logements.push({ id: 'B', adresse: '' });
  assert.match(manques(1, d, calc(d)).join(), /logement 2/, 'chaque logement a son adresse');
  valider(1, d, calc(d), false);
  assert.deepEqual(d.validees, [], '« Ce n\'est pas fini »');
});

test('étapes 2 à 5 : l\'indispensable, puis la confirmation', () => {
  const vieux = { ...bien, miseEnService: '2024-01-01', cumulDebut: 480 };
  const d = dossierVide(2026);
  for (const n of [1, 2, 3, 4, 5]) assert.ok(manques(n, d, calc(d)).length && !confirmer(n, d), `dossier vide, étape ${n}`);
  d.immos = [vieux];
  assert.ok(!faites(d).includes(3)); assert.ok(confirmer(3, d) && faites(d).includes(3) && !faites(d).includes(5));
  const j = dossierVide(2026); j.journal = [ligne({ categorie: 'loyers' })];
  assert.match(rappels(5, j, calc(j)).map((x) => x.titre).join(), /Loyers des 12 mois.*Taxe foncière.*CFE/, 'les oublis fréquents sont rappelés avant de confirmer');
  assert.ok(!faites(j).includes(5), 'un seul loyer ne suffit pas');
  assert.ok(confirmer(5, j) && j.saisieFinie === true && faites(j).includes(5) && !faites(j).includes(3));
  const p = dossierVide(2026);
  assert.ok(!confirmer(2, p), 'question sans réponse');
  p.reprise.premierReel = false;
  assert.ok(!confirmer(2, p), 'liasse annoncée, pas recopiée');
  p.reprise.premierReel = true;
  assert.ok(confirmer(2, p), 'première année : rien n\'oblige à saisir un solde');
  assert.ok(!confirmer(4, p)); p.emprunt.aucun = true; assert.ok(confirmer(4, p));
  assert.deepEqual(faites(p), [2, 4]);
});

test('étapes : la confirmation reste dans le fichier, se nettoie à la lecture et repart à zéro l\'année suivante', () => {
  const d = dossierVide(2026); d.reprise.premierReel = true; confirmer(2, d);
  const relire = (x) => normaliser(JSON.parse(JSON.stringify(x)));
  assert.deepEqual(relire(d).validees, [2]);
  assert.deepEqual(relire({ ...d, validees: [2, '3', 9, -1, { a: 1 }, 2] }).validees, [2]);
  assert.deepEqual([relire({ ...d, validees: 'toutes' }).validees, relire({ ...d, relus: { length: 5 } }).relus], [[], []]);
  assert.equal(relire({ ...d, relus: Array(5000).fill('x'.repeat(5000)) }).relus.length, 1);
  const s = construireAnneeSuivante(d);
  assert.deepEqual([s.validees, s.relus, s.saisieFinie], [[], [], false]);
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

test('nom et prénom : deux cases, « NOM Prénom » sur les documents ; un ancien dossier se range tout seul', async () => {
  const { nomSeul, nomLoueur } = await import('../js/mots.js');
  const { normaliser } = await import('../js/store.js');
  const { manques } = await import('../js/etapes.js');
  assert.equal(nomLoueur({ nom: 'EXEMPLE', prenom: 'Zoé' }), 'EXEMPLE Zoé');
  for (const nom of ['EXEMPLE Zoé', 'Zoé EXEMPLE', 'EXEMPLE Zoe']) assert.equal(nomLoueur({ nom, prenom: 'Zoé' }), 'EXEMPLE Zoé', nom);
  assert.equal(nomSeul('DE LA RUE Jean Marc', 'Jean Marc'), 'DE LA RUE');
  assert.equal(nomSeul('Martin', 'Martin'), 'Martin', 'nom et prénom identiques : rien n\'est perdu');
  assert.equal(nomSeul('Zoélie', 'Zoé'), 'Zoélie');
  assert.equal(nomLoueur({ nom: 'EXEMPLE Zoé', prenom: '' }), 'EXEMPLE Zoé');
  assert.equal(nomLoueur(undefined), '');
  const d = normaliser({ format: 'lmnp-pas-a-pas', version: 1, annee: 2026, bien: { nom: 'EXEMPLE Zoé', prenom: 'Zoé' } });
  assert.deepEqual([d.bien.nom, d.bien.prenom], ['EXEMPLE', 'Zoé']);
  const m = (bien) => { Object.assign(d.bien, bien); return manques(1, d, calculer(d)).join(); };
  assert.match(m({ nom: 'EXEMPLE', prenom: '' }), /Votre prénom/);
  assert.doesNotMatch(m({ nom: 'EXEMPLE Zoé', prenom: '' }), /Votre prénom/);
});

test('tout ce que disent les vérifications des étapes 1 à 5 se retrouve dans la fenêtre de fin d\'étape', async () => {
  const { dossierVide } = await import('../js/engine.js');
  const { pointsManquants, rappels, TITRE_SAISIE } = await import('../js/etapes.js');
  const plein = dossierVide(2026);
  Object.assign(plein.bien, { nom: 'EXEMPLE', prenom: 'Zoé', siret: '12345678900011', courteDuree: 'oui' });
  plein.logements[0].adresse = '1 rue de l\'Exemple'; plein.reprise.premierReel = true; plein.emprunt.aucun = true;
  plein.immos = [{ id: 'a', designation: 'Murs', poste: 'constructions', miseEnService: '2026-01-01', valeur: 90000, duree: 200, cumulDebut: 0 }];
  plein.journal = [{ id: 'l', date: '2025-01-05', libelle: 'Hors année', categorie: 'loyers', montant: 500 }];
  let vus = 0;
  for (const d of [dossierVide(2026), plein]) for (const n of [1, 2, 3, 4, 5]) {
    const r = calculer(d), m = pointsManquants(n, d, r), dit = [...m.map((x) => x.texte), ...rappels(n, d, r).map((x) => x.titre)].join('\n');
    for (const c of r.controles.filter((x) => x.etape === n && x.niveau !== 'ok' && x.titre !== TITRE_SAISIE)) {
      if (c.niveau === 'alerte' && m.length && (n === 2 || n === 3)) continue;   // étape encore vide : l'alerte n'en est que la conséquence
      vus++; assert.ok(dit.includes(c.titre), `étape ${n} : ${c.titre}`);
    }
  }
  assert.ok(vus > 8, String(vus));
});

test('typographie : l\'espace devant « ? », « : », « € »… ne se coupe pas, dans l\'appli et sur les pages du site', async () => {
  const { typo } = await import('../js/typo.js');
  assert.equal(typo('Quoi ? Oui : « 5 € » !'), 'Quoi\u00a0? Oui\u00a0: «\u00a05\u00a0€\u00a0»\u00a0!');
  assert.equal(typo('a?b:c 12:30'), 'a?b:c 12:30');
  assert.match(app, /^typographie\(\);$/m);
  for (const f of ['index', 'faq', 'en-savoir-plus', 'securite', 'confidentialite', 'mentions-legales', 'contact']) {
    const texte = lire(f + '.html').toString().replace(/<!--[^]*?-->|<(script|style|title|textarea|option)\b[^]*?<\/\1>|<[^>]+>/g, '\n');
    assert.deepEqual(texte.match(/.{0,20} [?!;:»€%]/g), null, f);
  }
});
