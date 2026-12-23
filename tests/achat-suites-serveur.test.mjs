// Après l'achat : lien qui expire, facture et avoir, message aux acheteurs. Mêmes conditions que licence-serveur.test.mjs.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reference } from '../js/licence.js';

const DIR = fileURLToPath(new URL('../serveur/licence', import.meta.url));
const php = spawnSync('php', ['-r', 'echo PHP_VERSION_ID >= 80100 && extension_loaded("openssl") && extension_loaded("mbstring") ? "ok" : "non";']);
const dispo = String(php.stdout) === 'ok';
if (!dispo && process.env.CI) throw new Error('PHP est nécessaire en intégration continue');
const o = { skip: dispo ? false : 'PHP absent' };

const T = fs.mkdtempSync(path.join(os.tmpdir(), 'suites-'));
const PORT = 20000 + ((process.pid + 7919) % 20000), SITE = `http://127.0.0.1:${PORT}`;
const SECRET = crypto.randomBytes(32).toString('hex');
const D = path.join(T, 'donnees'), AN = new Date().getFullYear();
const FACTURE = { prefixe: 'LMNP-', vendeur: ['Vendeur (essai)', '1 rue du Test', '72000 Le Mans', 'SIREN 000 000 000'], tva: 20, mentions: [] };
const base = { mode: 'essai', prestataire: 'simule', prestataire_reglages: [], produits: { declaration: { nom: 'Déclaration', centimes: 3900, annees: [2024, 2025, 2026] }, quittances: { nom: 'Option Quittances', centimes: 1200 } }, site: SITE, appli: 'https://exemple.fr/app.html', cgv: 'https://exemple.fr/cgv', vendeur: 'Vendeur d\'essai', expediteur: 'licence@exemple.fr', expediteur_nom: 'Essai', alerte: 'alerte@exemple.fr', donnees: D, cle_privee: path.join(D, 'cle.pem'), secret: SECRET, mails_dans_un_dossier: true, facture: FACTURE };
const ecrire = (nom, x = {}) => { const f = path.join(T, nom); fs.writeFileSync(f, `<?php return json_decode(${JSON.stringify(JSON.stringify({ ...base, ...x })).replace(/\$/g, '\\$')}, true);`); return f; };
const CONFIG = ecrire('config.php');
const cli = (script, args = [], config = CONFIG) => spawnSync('php', [path.join(DIR, script), ...args], { env: { ...process.env, LMNP_LICENCE_CONFIG: config }, encoding: 'utf8' });
const lire = (n) => JSON.parse(fs.readFileSync(path.join(D, n), 'utf8'));
const modifier = (n, f) => { const l = lire(n); f(l); fs.writeFileSync(path.join(D, n), JSON.stringify(l)); };
const factures = () => lire('factures.json');
const mails = (a) => { const d = path.join(D, 'mails'); return fs.readdirSync(d).sort().map((f) => fs.readFileSync(path.join(d, f), 'utf8')).filter((x) => x.startsWith(`À : ${a}\n`)); };
const sansLimites = () => fs.rmSync(path.join(D, 'limites.json'), { force: true });
const get = async (u) => { const r = await fetch(SITE + u, { redirect: 'manual' }); return { status: r.status, h: r.headers, t: await r.text() }; };
const post = async (u, x, h = { Origin: SITE }) => { const r = await fetch(SITE + u, { method: 'POST', redirect: 'manual', headers: h, body: new URLSearchParams(x) }); return { status: r.status, h: r.headers, t: await r.text() }; };
const signe = (id, page) => crypto.createHmac('sha256', SECRET).update(`${page}|${id}`).digest('hex').slice(0, 40);
const lien = (id, page = 'facture') => `/${page}.php?c=${id}&s=${signe(id, page)}`;
const ilYA = (h) => new Date(Date.now() - h * 3600e3).toISOString();
let n = 0;
/** Un achat payé, jusqu'au code. */
async function acheter(mail, produits = 'declaration', annee = 2026) {
  sansLimites();
  const total = produits.split(',').reduce((s, k) => s + { declaration: 3900, quittances: 1200 }[k], 0);
  const r = await post('/payer.php', { r: await reference(String(12345678900000 + ++n), annee), a: annee, p: produits, t: total, mail, cgv: 'on', accord: 'on' });
  assert.equal(r.status, 303, r.t);
  const p = new URL(r.h.get('location')).searchParams.get('p');
  const id = Object.entries(lire('commandes.json')).find(([, c]) => c.paiement === p)[0];
  await post('/simulateur.php', { p, choix: 'payer' });
  assert.match((await get(lien(id, 'retour'))).t, /LMNP1\./);
  return id;
}
const demander = (id, x = {}) => post('/facture.php', { c: id, s: signe(id, 'facture'), nom: 'Camille Exemple', adresse: '12 rue des Essais\r\n72000 Le Mans', etape: 'confirmer', ...x });
const pdf = (no) => { const b = fs.readFileSync(path.join(D, 'factures', no + '.pdf')); return new TextDecoder('windows-1252').decode(b); };
const imprime = (no) => [...pdf(no).matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)].map((m) => m[1].replace(/\\(.)/g, '$1'));

let serveur;
before(async () => {
  if (!dispo) return;
  assert.equal(cli('cles.php').status, 0);
  serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', DIR], { env: { ...process.env, LMNP_LICENCE_CONFIG: CONFIG, PHP_CLI_SERVER_WORKERS: '6' }, stdio: 'ignore', detached: true });
  for (let i = 0; i < 50; i++) { try { await get('/perdu.php'); return; } catch { await new Promise((s) => setTimeout(s, 100)); } }
  throw new Error('serveur PHP non démarré');
});
after(() => { if (serveur) try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ } fs.rmSync(T, { recursive: true, force: true }); });

test('lien de retour : 24 heures, puis plus aucune donnée ; ouvert plus longtemps si le mail n’est pas parti', o, async () => {
  const id = await acheter('lien@exemple.fr'), u = lien(id, 'retour'), c = lire('commandes.json')[id];
  assert.match((await get(u)).t, /pendant 24 heures/);
  modifier('commandes.json', (l) => { l[id].paye_le = ilYA(23.9); });
  assert.equal((await get(u)).status, 200);
  modifier('commandes.json', (l) => { l[id].paye_le = ilYA(24.1); });
  let r = await get(u);
  assert.equal(r.status, 410);
  for (const x of ['LMNP1', 'lien@exemple.fr', c.reference, c.reference.match(/.{4}/g).join('-'), c.numero]) assert.ok(!r.t.includes(x), x);
  assert.match(r.t, /perdu\.php/); assert.match(r.t, /toujours valable/);
  modifier('commandes.json', (l) => { l[id].mail_le = null; l[id].mail_res = ilYA(0); });
  assert.match((await get(u)).t, /LMNP1\./, 'mail pas parti : la page reste le seul endroit où lire le code');
  modifier('commandes.json', (l) => { l[id].paye_le = ilYA(24 * 31); });
  assert.equal((await get(u)).status, 410);
  // Un lien signé pour une page n'ouvre pas l'autre.
  assert.equal((await get(`/facture.php?c=${id}&s=${signe(id, 'retour')}`)).status, 404);
  assert.equal((await get(`/retour.php?c=${id}&s=${signe(id, 'facture')}`)).status, 404);
});

test('facture : lien du mail, relecture, PDF, envoi à la seule adresse de l’achat, une seule fois', o, async () => {
  const id = await acheter('facture@exemple.fr', 'declaration,quittances');
  assert.ok(mails('facture@exemple.fr')[0].includes(`Demander une facture :\n${SITE}${lien(id)}`), 'lien dans le mail');
  let r = await get(lien(id));
  assert.match(r.t, /Demander une facture/); assert.ok(!r.t.includes('facture@exemple.fr'), 'l’adresse mail n’est pas montrée');
  assert.match(r.h.get('content-security-policy'), /default-src 'none'/);
  assert.match((await demander(id, { etape: 'relire' })).t, /Relisez votre facture.*Camille Exemple<\/strong><br>12 rue des Essais<br>72000 Le Mans/s);
  assert.ok(!fs.existsSync(path.join(D, 'factures.json')), 'rien n’est fait avant la confirmation');
  const rs = await Promise.all(Array.from({ length: 6 }, () => demander(id)));
  assert.ok(rs.every((x) => x.status === 200));
  const no = `ESSAI-LMNP-${AN}-0001`;
  assert.deepEqual(Object.keys(factures()), [no], 'six clics, une facture');
  const recus = mails('facture@exemple.fr').filter((x) => x.includes('Sujet : Votre facture'));
  assert.equal(recus.length, 1);
  const t = imprime(no);
  for (const x of ['Facture', `Numéro : ${no}`, 'DOCUMENT D\'ESSAI, SANS VALEUR', 'Camille Exemple', '72000 Le Mans', 'Vendeur (essai)', 'LMNP pas à pas : Déclaration 2026', '32,50 €', '10,00 €', 'Total HT', '42,50 €', '8,50 €', '51,00 €']) assert.ok(t.includes(x), x);
  assert.ok(t.some((x) => /Payée par carte le .* Reste à payer : 0,00 €/.test(x)));
  assert.equal(fs.statSync(path.join(D, 'factures', no + '.pdf')).mode & 0o777, 0o600);
  // Le PDF disparu est refait à l'identique ; le renvoi est limité.
  const avant = pdf(no); fs.rmSync(path.join(D, 'factures', no + '.pdf'));
  r = await post('/facture.php', { c: id, s: signe(id, 'facture'), renvoyer: 1 }); assert.match(r.t, /vient de repartir/);
  assert.equal(pdf(no), avant);
  assert.match((await post('/facture.php', { c: id, s: signe(id, 'facture'), renvoyer: 1 })).t, /moins d(&#039;|')une heure/);
  assert.match((await demander(id, { nom: 'Quelqu’un d’autre' })).t, /déjà faite/);
  assert.equal(Object.keys(factures()).length, 1);
});

test('facture : entrées hostiles, champs manquants, autres sites et commandes sans facture possible', o, async () => {
  const id = await acheter('hostile@exemple.fr');
  assert.equal((await get(`/facture.php?c=${id}&s=${'0'.repeat(40)}`)).status, 404);
  assert.equal((await post('/facture.php', { c: id, s: signe(id, 'facture') }, { Origin: 'https://ailleurs.fr' })).status, 403);
  const avant = Object.keys(factures()).length;
  for (const [x, re] of [[{ nom: '' }, /Indiquez votre nom/], [{ adresse: 'une ligne' }, /2 à 5 lignes/], [{ adresse: 'a\nb\nc\nd\ne\nf' }, /2 à 5 lignes/], [{ nom: '王小明' }, /ne peut pas être imprimé/], [{ adresse: 'a\n' + 'x'.repeat(101) }, /trop longue/]]) assert.match((await demander(id, x)).t, re);
  const r = await demander(id, { nom: '<script>x</script>', etape: 'relire' });
  assert.ok(!r.t.includes('<script>')); assert.ok(r.t.includes('&lt;script&gt;'));
  assert.equal(Object.keys(factures()).length, avant);
  // Parenthèses, antislash, accents du voisinage : le PDF reste un PDF, avec le bon texte.
  await demander(id, { nom: 'Łukasz (SCI) \\ Œuvre', adresse: ') Tj ET\n72000 Le Mans' });
  const no = Object.keys(factures()).at(-1), t = imprime(no);
  assert.ok(t.includes('Lukasz (SCI) \\ Œuvre') && t.includes(') Tj ET'), t.join('|'));
  assert.match(pdf(no), /startxref\n\d+\n%%EOF\n$/);
  // Code offert, commande pas payée.
  assert.equal(cli('offrir.php', [await reference('99999999900001', 2026), '2026', 'offert@exemple.fr', 'testeur']).status, 0);
  const off = Object.entries(lire('commandes.json')).find(([, c]) => c.offert)[0];
  assert.match((await get(lien(off))).t, /rien à facturer/);
  assert.ok(!mails('offert@exemple.fr')[0].includes('facture.php'));
});

test('remboursement : avoir pour la part rendue, puis pour le reste ; numéros continus', o, async () => {
  const id = await acheter('avoir@exemple.fr', 'declaration,quittances');
  await demander(id);
  const f = Object.keys(factures()).at(-1), suivant = (k) => f.replace(/\d+$/, (x) => String(+x + k).padStart(4, '0'));
  let r = cli('annuler.php', [id, 'quittances']); assert.equal(r.status, 0, r.stderr);
  assert.equal(factures()[suivant(1)].type, 'avoir'); assert.deepEqual(factures()[suivant(1)].lignes, { quittances: 1200 });
  assert.ok(imprime(suivant(1)).includes('-12,00 €') && imprime(suivant(1)).includes('Avoir'));
  assert.match(mails('avoir@exemple.fr').find((x) => x.includes('Sujet : Votre avoir')), /une partie de la facture/);
  assert.match((await get(lien(id))).t, /déjà faite/);
  cli('rattrapage.php');
  assert.equal(Object.keys(factures()).at(-1), suivant(1), 'la tâche planifiée ne refait pas d’avoir');
  assert.equal(cli('annuler.php', [id]).status, 0);
  assert.deepEqual(factures()[suivant(2)].lignes, { declaration: 3900 });
  assert.match((await get(lien(id))).t, /remboursée en entier/);
  const csv = cli('factures.php', ['--liste', String(AN)]).stdout;
  assert.match(csv, new RegExp(`"${f}";"facture".*"42,50";"8,50";"51,00"`)); assert.match(csv, new RegExp(`"${suivant(2)}";"avoir".*"-32,50";"-6,50";"-39,00"`));
  const nos = Object.keys(factures()).map((x) => +x.match(/\d+$/)[0]); assert.deepEqual(nos, nos.map((_, i) => i + 1), 'aucun trou');
});

test('facture mal remplie : annulée par un avoir, redemandée avec le même lien ; pas de formule dans le tableau', o, async () => {
  const id = await acheter('erreur@exemple.fr');
  await demander(id, { nom: '=1+1' });
  const f = Object.keys(factures()).at(-1);
  assert.match(cli('factures.php', ['--liste']).stdout, /"'=1\+1"/);
  const r = cli('factures.php', ['--annuler', f]); assert.equal(r.status, 0, r.stderr); assert.ok(r.stdout.includes(lien(id)));
  assert.equal(cli('factures.php', ['--annuler', f]).status, 1, 'une seule fois');
  assert.match((await get(lien(id))).t, /Nom et prénom/);
  await demander(id, { nom: 'Camille Juste' });
  assert.equal(Object.values(factures()).at(-1).nom, 'Camille Juste');
  assert.equal(lire('commandes.json')[id].etat, 'paye', 'le code reste valable');
});

test('factures : disparues ou abîmées, le service s’arrête ; ancienne copie remise, aucun numéro en double', o, async () => {
  const f = path.join(D, 'factures.json'), id = await acheter('disparu@exemple.fr'), avant = fs.readFileSync(f, 'utf8');
  assert.ok(fs.readdirSync(path.join(D, 'copies')).some((x) => x.startsWith('factures-')));
  for (const x of [null, '', '{"a":']) {
    if (x === null) fs.rmSync(f); else fs.writeFileSync(f, x);
    assert.equal((await demander(id)).status, 503); assert.equal(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null, x);
  }
  const l = JSON.parse(avant), dernier = Object.keys(l).at(-1); delete l[dernier];
  fs.writeFileSync(f, JSON.stringify(l));
  await demander(id);
  assert.ok(+Object.keys(factures()).at(-1).match(/\d+$/)[0] > +dernier.match(/\d+$/)[0]);
});

test('facture faite par le vendeur : demande transmise une fois, adresse absente du journal, rappel de l’avoir', o, async () => {
  const id = await acheter('coop@exemple.fr'), c = lire('commandes.json')[id];
  fs.writeFileSync(CONFIG, fs.readFileSync(ecrire('manuel.php', { facture: [] })));
  try {
    const port = PORT + 1, s = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', DIR], { env: { ...process.env, LMNP_LICENCE_CONFIG: ecrire('manuel.php', { facture: [], site: `http://127.0.0.1:${port}` }) }, stdio: ['ignore', 'ignore', 'pipe'] });
    let journal = ''; s.stderr.on('data', (b) => { journal += b; });
    const envoyer = () => fetch(`http://127.0.0.1:${port}/facture.php`, { method: 'POST', headers: { Origin: `http://127.0.0.1:${port}` }, body: new URLSearchParams({ c: id, s: signe(id, 'facture'), nom: 'Camille Coop', adresse: '3 rue Secrète\n72000 Le Mans', etape: 'confirmer' }) });
    try {
      let r; for (let i = 0; i < 50 && !r; i++) try { r = await envoyer(); } catch { await new Promise((x) => setTimeout(x, 100)); }
      assert.match(await r.text(), /demande est transmise/); await envoyer();
    } finally { s.kill(); }
    const v = mails('alerte@exemple.fr').filter((x) => x.includes('Camille Coop'));
    assert.equal(v.length, 1); for (const x of ['3 rue Secrète', 'coop@exemple.fr', c.numero, '39 € TTC']) assert.ok(v[0].includes(x), x);
    assert.match(journal, /Facture demandée/); assert.doesNotMatch(journal, /Camille|Secr/);
    assert.equal(cli('annuler.php', [id], path.join(T, 'manuel.php')).status, 0);
    assert.ok(mails('alerte@exemple.fr').some((x) => x.includes(c.numero) && /faites aussi un avoir/.test(x)));
  } finally { ecrire('config.php'); }
});

test('réglages de facture incomplets : refusés', o, () => {
  for (const [f, re] of [[{ ...FACTURE, prefixe: '../x' }, /prefixe/], [{ ...FACTURE, vendeur: ['x'] }, /vendeur/], [{ ...FACTURE, tva: 5 }, /tva/], [{ ...FACTURE, tva: 0 }, /mention_tva/], ['oui', /tableau/]]) {
    const r = cli('factures.php', ['--liste'], ecrire('mauvais.php', { facture: f })); assert.equal(r.status, 1); assert.match(r.stderr, re);
  }
});

test('message aux acheteurs : essai obligatoire, nombre exact, une seule fois chacun, reprise', o, async () => {
  const D2 = path.join(T, 'message'), c2 = ecrire('message.php', { donnees: D2, cle_privee: path.join(D2, 'cle.pem') });
  fs.mkdirSync(D2);
  const v = (mail, annee, produits, x = {}) => ({ etat: 'paye', reference: 'x', annee, produits, mail, code: 'LMNP1.x', mail_le: 'x', cree_le: ilYA(1), ...x });
  fs.writeFileSync(path.join(D2, 'commandes.json'), JSON.stringify(Object.fromEntries([
    v('un@exemple.fr', 2026, ['declaration']), v('UN@exemple.fr', 2026, ['quittances']), v('deux@exemple.fr', 2026, ['declaration']), v('ancien@exemple.fr', 2025, ['declaration']),
    v('rembourse@exemple.fr', 2026, ['declaration'], { etat: 'rembourse' }), v('attente@exemple.fr', 2026, ['declaration'], { etat: 'attente', code: null }), v('partiel@exemple.fr', 2026, ['declaration', 'quittances'], { rembourses: ['declaration'] }),
  ].map((x, i) => [String(i).repeat(32), x]))));
  const m = path.join(T, 'm.txt'), envoyer = (...a) => cli('prevenir.php', [m, ...a], c2);
  const recus = () => { try { return fs.readdirSync(path.join(D2, 'mails')).map((f) => fs.readFileSync(path.join(D2, 'mails', f), 'utf8')); } catch { return []; } };
  const f = ['--annee', '2026', '--produit', 'declaration'];
  for (const modele of fs.readdirSync(path.join(DIR, 'modeles'))) { fs.copyFileSync(path.join(DIR, 'modeles', modele), m); const r = envoyer('--essai', 'moi@exemple.fr'); assert.equal(r.status, 1); assert.match(r.stderr, /à compléter/); }
  for (const x of ['', 'Sujet seul', 'Sujet\n\n[x](http://pas-chiffre.fr)', Buffer.from('Sujet\n\n\xe9t\xe9', 'latin1')]) { fs.writeFileSync(m, x); assert.equal(envoyer('--essai', 'moi@exemple.fr').status, 1); }
  fs.writeFileSync(m, 'Votre déclaration 2026\n\nBonjour,\n\n- un\n- deux\n\n[Ouvrir](https://exemple.fr/app.html)\n');
  assert.match(envoyer('--envoyer', '2', ...f).stderr, /pas encore été essayé/);
  let r = envoyer('--essai', 'moi@exemple.fr', ...f);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /2 acheteur\(s\) de Déclaration pour 2026/); assert.match(r.stdout, /--envoyer 2 --annee 2026 --produit declaration/);
  assert.equal(recus().length, 1);
  assert.match(envoyer('--envoyer', '3', ...f).stderr, /2 acheteur/); assert.match(envoyer('--envoyer', '4').stderr, /pas encore été essayé/, 'autres réglages, autre essai');
  assert.equal(recus().length, 1);
  // Envoi interrompu après le premier : la reprise envoie seulement le second.
  assert.equal(envoyer('--envoyer', '2', ...f).status, 0);
  const j = JSON.parse(fs.readFileSync(path.join(D2, 'messages.json'))), k = Object.keys(j)[0];
  assert.doesNotMatch(JSON.stringify(j), /@/, 'aucune adresse lisible dans le journal');
  delete j[k].faits[Object.keys(j[k].faits)[1]]; fs.writeFileSync(path.join(D2, 'messages.json'), JSON.stringify(j));
  r = envoyer('--envoyer', '2', ...f); assert.match(r.stdout, /Envoyés : 1\. Déjà faits avant : 1\./);
  const a = recus().filter((x) => !x.includes('moi@exemple.fr')).map((x) => x.split('\n')[0]).sort();
  assert.deepEqual(a, ['À : deux@exemple.fr', 'À : deux@exemple.fr', 'À : un@exemple.fr']);
  assert.ok(recus().every((x) => x.includes('ce n\'est pas une publicité') && x.split('\n').filter((l) => l.startsWith('À : ')).length === 1));
  // Messagerie en panne : rien n'est noté comme envoyé, la commande le dit.
  const panne = ecrire('panne.php', { donnees: D2, cle_privee: path.join(D2, 'cle.pem'), mails_dans_un_dossier: false, smtp: { hote: '127.0.0.1', port: 1, utilisateur: 'x', mot_de_passe: 'x', sans_chiffrement: true } });
  j[k].faits = {}; fs.writeFileSync(path.join(D2, 'messages.json'), JSON.stringify(j));
  r = cli('prevenir.php', [m, '--envoyer', '2', ...f], panne); assert.equal(r.status, 1); assert.match(r.stdout, /Envoyés : 0\..*Restent à envoyer : 2/);
});

test('pages et outils : seuls les fichiers prévus sont ouverts au public', o, async () => {
  const ouverts = fs.readFileSync(path.join(DIR, '.htaccess'), 'utf8').match(/FilesMatch "\^\(([^)]+)\)/)[1].split('|');
  assert.deepEqual(ouverts, ['payer', 'retour', 'facture', 'notification', 'perdu', 'renoncer', 'admin', 'simulateur']);
  for (const x of ['facturation', 'factures', 'prevenir', 'messagerie', 'acces-admin', 'admin-creer']) assert.equal((await get(`/${x}.php`)).status, 404, x);
});
