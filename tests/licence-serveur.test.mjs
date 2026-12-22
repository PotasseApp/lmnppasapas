// Serveur de licence, du paiement simulé au code accepté par l'appli. Demande PHP 8.1 ou plus récent (présent sur
// les machines de GitHub) ; sans PHP, ces tests sont sautés sur un poste, mais échouent en intégration continue.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reference, verifierCode } from '../js/licence.js';

const DIR = fileURLToPath(new URL('../serveur/licence', import.meta.url));
const php = spawnSync('php', ['-r', 'echo PHP_VERSION_ID >= 80100 && extension_loaded("openssl") && extension_loaded("mbstring") ? "ok" : "non";']);
const dispo = String(php.stdout) === 'ok';
if (!dispo && process.env.CI) throw new Error('PHP est nécessaire en intégration continue');
const o = { skip: dispo ? false : 'PHP absent' };

const T = fs.mkdtempSync(path.join(os.tmpdir(), 'licence-'));
const PORT = 20000 + (process.pid % 20000), SITE = `http://127.0.0.1:${PORT}`;
const SECRET = crypto.randomBytes(32).toString('hex');
const S1 = '12345678900011';
let serveur, cle;

function reglages(nom, x = {}) {
  const c = { mode: 'essai', prestataire: 'simule', prestataire_reglages: [], produits: { declaration: { nom: 'Déclaration', centimes: 3900, detail: 'd' }, quittances: { nom: 'Option Quittances', centimes: 1200, detail: 'q' } }, site: SITE, appli: 'https://exemple.fr/app.html', cgv: 'https://exemple.fr/cgv', vendeur: 'Vendeur d\'essai', expediteur: 'licence@exemple.fr', expediteur_nom: 'Essai', alerte: 'alerte@exemple.fr', donnees: path.join(T, 'donnees'), cle_privee: path.join(T, 'donnees', 'cle.pem'), secret: SECRET, mails_dans_un_dossier: true, ...x };
  const f = path.join(T, nom);
  fs.writeFileSync(f, `<?php return json_decode(${JSON.stringify(JSON.stringify(c)).replace(/\$/g, '\\$')}, true);`);
  return f;
}
const CONFIG = reglages('config.php');
const cli = (script, args = [], config = CONFIG) => spawnSync('php', [path.join(DIR, script), ...args], { env: { ...process.env, LMNP_LICENCE_CONFIG: config }, encoding: 'utf8' });
const commandes = () => JSON.parse(fs.readFileSync(path.join(T, 'donnees/commandes.json'), 'utf8'));
const mails = () => { try { return fs.readdirSync(path.join(T, 'donnees/mails')).map((f) => fs.readFileSync(path.join(T, 'donnees/mails', f), 'utf8')); } catch { return []; } };
const sansLimites = () => fs.rmSync(path.join(T, 'donnees/limites.json'), { force: true });
const get = (u) => fetch(u.startsWith('http') ? u : SITE + u, { redirect: 'manual' });
const post = (u, champs, h = { Origin: SITE }) => fetch(u.startsWith('http') ? u : SITE + u, { method: 'POST', redirect: 'manual', headers: h, body: new URLSearchParams(champs) });
const tot = (p) => p.split(',').reduce((s, k) => s + { declaration: 3900, quittances: 1200 }[k], 0);
const commander = async (mail, annee = 2026, siret = S1, produits = 'declaration') => {
  sansLimites();
  const r = await post('/payer.php', { r: await reference(siret, annee), a: annee, p: produits, t: tot(produits), mail, cgv: 'on', accord: 'on' });
  assert.equal(r.status, 303, await r.text());
  const payer = r.headers.get('location'), p = new URL(payer).searchParams.get('p');
  const id = Object.entries(commandes()).find(([, c]) => c.paiement === p)[0];
  return { payer, p, id };
};
const notifier = (p, { t = Math.floor(Date.now() / 1000), corps = JSON.stringify({ paiement: p }), sig } = {}) => {
  const secret = crypto.createHmac('sha256', SECRET).update('notification-simulee').digest('hex');
  return fetch(SITE + '/notification.php', { method: 'POST', body: corps, headers: { 'X-Signature': sig ?? `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.${corps}`).digest('hex')}` } });
};
const etatPaiement = (p, x) => { const f = path.join(T, 'donnees/paiements-simules.json'); const l = JSON.parse(fs.readFileSync(f)); Object.assign(l[p], x); fs.writeFileSync(f, JSON.stringify(l)); };
const vente = () => ({ ouverte: true, mode: 'e', produits: { declaration: { nom: 'D', prix: 39 }, quittances: { nom: 'Q', prix: 12 } }, adresse: SITE, cles: [cle] });

before(async () => {
  if (!dispo) return;
  const r = cli('cles.php');
  assert.equal(r.status, 0, r.stderr);
  cle = r.stdout.trim();
  serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', DIR], { env: { ...process.env, LMNP_LICENCE_CONFIG: CONFIG, PHP_CLI_SERVER_WORKERS: '6' }, stdio: 'ignore', detached: true });
  for (let i = 0; i < 50; i++) { try { await get('/perdu.php'); return; } catch { await new Promise((s) => setTimeout(s, 100)); } }
  throw new Error('serveur PHP non démarré');
});
after(() => { if (serveur) try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ } fs.rmSync(T, { recursive: true, force: true }); });

test('achat complet : page, paiement accepté, code affiché, envoyé par mail et accepté par l’appli', o, async () => {
  const ref = await reference(S1, 2026);
  const page = await (await get(`/payer.php?r=${ref}&a=2026&p[]=declaration&total=1`)).text();
  assert.match(page, new RegExp(ref.match(/.{4}/g).join('-')));
  assert.match(page, /39 €/);
  const { payer, id } = await commander('acheteur@exemple.fr');
  assert.equal(commandes()[id].code, null);
  const retour = (await post(payer, { choix: 'payer' })).headers.get('location');
  const html = await (await get(retour)).text();
  const code = html.match(/LMNP1\.[\w-]+\.[\w-]+/)[0];
  assert.equal((await verifierCode(code, { siret: S1, annee: 2026, vente: vente() })).ok, true);
  assert.match((await verifierCode(code, { siret: S1, annee: 2026, vente: { ...vente(), mode: 'p' } })).raison, /essai/, 'un code d’essai ne débloque pas la version publique');
  assert.match(html, /aussi envoyé à <strong>acheteur@exemple.fr/);
  const m = mails().filter((x) => x.includes('acheteur@exemple.fr'));
  assert.equal(m.length, 1);
  assert.ok(m[0].includes(code));
  assert.match(m[0], /reconnu perdre votre droit de rétractation dès sa fourniture/);
  await get(retour);
  assert.equal(commandes()[id].code, code, 'recharger la page ne refait pas de code');
  assert.equal(mails().filter((x) => x.includes('acheteur@exemple.fr')).length, 1);
});

test('la page de retour sans paiement, ou avec un paiement refusé, ne donne aucun code', o, async () => {
  const { payer, id } = await commander('sans-payer@exemple.fr');
  const s = crypto.createHmac('sha256', SECRET).update('retour|' + id).digest('hex').slice(0, 40);
  let html = await (await get(`/retour.php?c=${id}&s=${s}`)).text();
  assert.doesNotMatch(html, /LMNP1/);
  assert.match(html, /en cours de confirmation/);
  assert.equal((await get(`/retour.php?c=${id}&s=${'0'.repeat(40)}`)).status, 404);
  await post(payer, { choix: 'refuser' });
  html = await (await get(`/retour.php?c=${id}&s=${s}`)).text();
  assert.match(html, /n&#039;a pas abouti|n'a pas abouti/);
  assert.equal(commandes()[id].code, null);
});

test('onglet fermé après le paiement : la notification suffit, et dix notifications donnent un seul code et un seul mail', o, async () => {
  const { p, id } = await commander('ferme@exemple.fr');
  etatPaiement(p, { etat: 'paye' });
  const r = await Promise.all(Array.from({ length: 10 }, () => notifier(p)));
  assert.deepEqual([...new Set(r.map((x) => x.status))], [204]);
  assert.match(commandes()[id].code, /^LMNP1/);
  assert.equal(mails().filter((x) => x.includes('ferme@exemple.fr')).length, 1);
});

test('notifications fausses, trop vieilles ou trompeuses : aucun code', o, async () => {
  const { p, id } = await commander('faux@exemple.fr');
  assert.equal((await notifier(p, { sig: 't=1,v1=00' })).status, 400);
  assert.equal((await notifier(p, { sig: `t=${Math.floor(Date.now() / 1000)},v1=${'0'.repeat(64)}` })).status, 400);
  etatPaiement(p, { etat: 'paye' });
  assert.equal((await notifier(p, { t: Math.floor(Date.now() / 1000) - 120 })).status, 400);
  assert.equal((await get('/notification.php')).status, 405);
  assert.equal(commandes()[id].code, null);
  // Signature valable mais paiement non encaissé, montant ou devise différents, paiement d'une autre commande.
  for (const x of [{ etat: 'attente' }, { etat: 'paye', centimes: 100 }, { etat: 'paye', centimes: 3900, devise: 'USD' }, { etat: 'paye', devise: 'EUR', commande: 'f'.repeat(32) }]) {
    etatPaiement(p, x);
    assert.equal((await notifier(p)).status, 204);
    assert.equal(commandes()[id].code, null, JSON.stringify(x));
  }
  assert.ok(mails().some((x) => x.includes('alerte@exemple.fr') && x.includes(id)), 'le vendeur est prévenu');
});

test('notification perdue : la tâche planifiée délivre le code', o, async () => {
  const { p, id } = await commander('rattrapage@exemple.fr');
  etatPaiement(p, { etat: 'paye' });
  const r = cli('rattrapage.php');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /servies : 1/);
  assert.match(commandes()[id].code, /^LMNP1/);
});

test('déjà payée avec la même adresse : pas de second paiement ; remboursée : plus de renvoi', o, async () => {
  const { p, id } = await commander('double@exemple.fr', 2025);
  etatPaiement(p, { etat: 'paye' });
  await notifier(p);
  const avant = Object.keys(commandes()).length;
  const r = await post('/payer.php', { r: await reference(S1, 2025), a: 2025, p: 'declaration', t: 3900, mail: 'Double@exemple.fr', cgv: 'on', accord: 'on' });
  assert.equal(r.status, 200);
  assert.match(await r.text(), /déjà payé/);
  assert.equal(Object.keys(commandes()).length, avant);
  etatPaiement(p, { etat: 'rembourse' });
  await notifier(p);
  assert.equal(commandes()[id].etat, 'rembourse');
  sansLimites();
  const n = mails().length;
  await post('/perdu.php', { mail: 'double@exemple.fr' });
  cli('rattrapage.php');
  assert.equal(mails().length, n);
});

test('code perdu : même réponse pour une adresse inconnue, renvoi à la seule adresse du paiement, une fois par heure', o, async () => {
  sansLimites();
  const n = () => mails().filter((x) => x.startsWith('À : acheteur@exemple.fr')).length;
  const avant = n(), total = mails().length;
  const a = await post('/perdu.php', { mail: 'inconnu@exemple.fr' }), b = await post('/perdu.php', { mail: 'ACHETEUR@exemple.fr' });
  assert.equal(a.status, b.status);
  assert.equal(await a.text(), await b.text());
  await post('/perdu.php', { mail: 'acheteur@exemple.fr' });
  assert.equal(n(), avant, 'sans PHP-FPM, la recherche est laissée à la tâche planifiée : la durée ne renseigne pas');
  assert.equal(cli('rattrapage.php').status, 0);
  assert.equal(n(), avant + 1);
  assert.equal(cli('rattrapage.php').status, 0);
  assert.equal(mails().length, total + 1);
  const r = [];
  for (let i = 0; i < 6; i++) r.push((await post('/perdu.php', { mail: `x${i}@exemple.fr` })).status);
  assert.ok(r.includes(429));
});

test('entrées hostiles : refusées ou échappées, en-têtes de sécurité partout', o, async () => {
  sansLimites();
  const ref = await reference(S1, 2026);
  const xss = '"><script>alert(1)</script>';
  for (const u of [`/payer.php?r=${encodeURIComponent(xss)}&a=2026`, `/payer.php?r[]=x&a[]=1`, `/payer.php?r=${ref}&a=2026&mail=${encodeURIComponent(xss)}`, `/retour.php?c[]=1&s[]=2`, `/simulateur.php?p=${encodeURIComponent(xss)}`, '/perdu.php']) {
    const r = await get(u), h = await r.text();
    assert.doesNotMatch(h, /<script/i, u);
    assert.doesNotMatch(h, /Warning|Fatal|Stack trace/, u);
    assert.match(r.headers.get('content-security-policy') || '', /default-src 'none'.*frame-ancestors 'none'/, u);
    assert.equal(r.headers.get('cache-control'), 'no-store', u);
  }
  const champs = { r: ref, a: 2026, p: 'declaration', t: 3900, cgv: 'on', accord: 'on' };
  const n = Object.keys(commandes()).length;
  for (const mail of ['a@exemple.fr\r\nBcc: b@exemple.fr', 'a@exemple.fr,b@exemple.fr', xss, '']) {
    const r = await post('/payer.php', { ...champs, mail });
    assert.equal(r.status, 200);
    assert.doesNotMatch(await r.text(), /<script/i);
  }
  assert.equal((await post('/payer.php', { ...champs, mail: 'a@exemple.fr' }, { Origin: 'https://ailleurs.example' })).status, 403);
  assert.equal((await post('/perdu.php', { mail: 'a@exemple.fr' }, { Origin: 'null', 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  const sansAccord = await post('/payer.php', { r: ref, a: 2026, p: 'declaration', t: 3900, mail: 'a@exemple.fr', cgv: 'on' });
  assert.match(await sansAccord.text(), /deux cases/);
  assert.equal(Object.keys(commandes()).length, n);
  for (const f of ['lib.php', 'cles.php', 'offrir.php', 'rattrapage.php', 'reemettre.php', 'prestataires/simule.php']) { const r = await get('/' + f); assert.notEqual(r.status, 200, f); assert.doesNotMatch(await r.text(), /LMNP1|PRIVATE/); }
});

test('fichier des commandes abîmé, vidé ou disparu : le service s’arrête et n’efface rien', o, async () => {
  const f = path.join(T, 'donnees/commandes.json'), avant = fs.readFileSync(f);
  assert.ok(fs.readdirSync(path.join(T, 'donnees/copies')).some((x) => /^commandes-\d{4}-\d\d-\d\d\.json$/.test(x)), 'copie du jour');
  try {
    for (const abime of ['{"abc": ', '', null]) {
      if (abime === null) fs.rmSync(f); else fs.writeFileSync(f, abime);
      sansLimites();
      assert.equal((await post('/payer.php', { r: await reference(S1, 2026), a: 2026, p: 'declaration', t: 3900, mail: 'x@exemple.fr', cgv: 'on', accord: 'on' })).status, 503, JSON.stringify(abime));
      assert.equal(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null, abime);
    }
  } finally { fs.writeFileSync(f, avant); }
});

test('jamais deux paiements pour un acheteur : double clic, notification en retard', o, async () => {
  sansLimites();
  const champs = { r: await reference(S1, 2024), a: 2024, p: 'declaration', t: 3900, mail: 'clic@exemple.fr', cgv: 'on', accord: 'on' };
  const miennes = () => Object.values(commandes()).filter((c) => /^clic/i.test(c.mail));
  const r = await Promise.all([1, 2, 3].map(() => post('/payer.php', champs)));
  assert.deepEqual([...new Set(r.map((x) => x.status))], [303]);
  assert.equal(new Set(r.map((x) => x.headers.get('location'))).size, 1, 'les trois clics mènent au même paiement');
  assert.equal(miennes().length, 1);
  etatPaiement(miennes()[0].paiement, { etat: 'paye' });   // payé, mais la notification n'est pas arrivée
  const x = await post('/payer.php', { ...champs, mail: 'CLIC@exemple.fr' });
  assert.match(await x.text(), /déjà payé/);
  assert.equal(miennes().length, 1);
  assert.match(miennes()[0].code, /^LMNP1/);
  // Même déclaration payée avec une autre adresse : on ne peut pas le savoir avant, le vendeur est prévenu.
  const { p, id } = await commander('autre@exemple.fr', 2024);
  etatPaiement(p, { etat: 'paye' });
  await notifier(p);
  assert.ok(mails().some((m) => m.includes('payé deux fois') && m.includes(id)));
});

test('options : choix, total, code qui les porte, achat d’une option plus tard, pas de double paiement', o, async () => {
  sansLimites();
  const ref = await reference(S1, 2019);
  const choix = await (await get(`/payer.php?r=${ref}&a=2019&p=declaration`)).text();
  assert.match(choix, /value="declaration" checked/);
  assert.match(choix, /value="quittances"></);
  assert.match(choix, /12 €/);
  assert.match(await (await get(`/payer.php?r=${ref}&a=2019&total=1`)).text(), /Cochez au moins une ligne/);
  const recap = await (await get(`/payer.php?r=${ref}&a=2019&p[]=quittances&p[]=declaration&p[]=pirate&total=1`)).text();
  assert.match(recap, /Total : 51 €/);
  assert.match(recap, /name="p" value="declaration,quittances"/);
  // Le prix vient du serveur, jamais du formulaire.
  const champs = { r: ref, a: 2019, p: 'quittances', t: 1200, mail: 'opt@exemple.fr', cgv: 'on', accord: 'on' };
  const miennes = () => Object.values(commandes()).filter((c) => c.mail === 'opt@exemple.fr');
  await post('/payer.php', { ...champs, centimes: 1, total: 1, prix: 0 });
  assert.equal(miennes()[0].centimes, 1200);
  etatPaiement(miennes()[0].paiement, { etat: 'paye' });
  await notifier(miennes()[0].paiement);
  const lu = async (c) => (await verifierCode(c.code, { siret: S1, annee: 2019, vente: vente() })).produits;
  assert.deepEqual(await lu(miennes()[0]), ['quittances'], 'l’option seule n’ouvre pas la déclaration');
  // Les deux redemandés : l'option déjà payée est retirée, le nouveau total est montré avant de payer.
  const r = await post('/payer.php', { ...champs, p: 'declaration,quittances', t: 5100 });
  assert.equal(r.status, 200);
  const h = await r.text();
  assert.match(h, /Déjà payé avec cette adresse, donc retiré : Option Quittances/);
  assert.match(h, /Total : 39 €/);
  assert.match(h, /name="p" value="declaration"/);
  assert.equal(miennes().length, 1);
  assert.equal((await post('/payer.php', { ...champs, p: 'declaration', t: 3900 })).status, 303);
  const d = miennes().find((c) => !c.code);
  etatPaiement(d.paiement, { etat: 'paye' });
  await notifier(d.paiement);
  assert.deepEqual(await lu(miennes().find((c) => c.produits.includes('declaration'))), ['declaration']);
  assert.match(await (await post('/payer.php', { ...champs, p: 'declaration,quittances', t: 5100 })).text(), /déjà payé/);
  assert.ok(!mails().some((m) => m.includes('payé deux fois') && miennes().some((c) => m.includes(c.reference))), 'deux produits différents : pas d’alerte de doublon');
  // Montant de l'option payé pour une déclaration : refusé.
  const x = await commander('ruse@exemple.fr', 2019, S1, 'declaration');
  etatPaiement(x.p, { etat: 'paye', centimes: 1200 });
  await notifier(x.p);
  assert.equal(commandes()[x.id].code, null);
});

test('le total débité est celui affiché ; deux paniers, option retirée et montant inexact : l’acheteur est prévenu', o, async () => {
  sansLimites();
  const f = path.join(T, 'donnees/commandes.json');
  const r = await reference(S1, 2018), base = { r, a: 2018, cgv: 'on', accord: 'on' };
  const de = (mail) => Object.values(commandes()).filter((c) => c.mail === mail);
  // Page ouverte à 39 €, prix différent sur le serveur (ou total absent) : rien n'est créé, le nouveau total est montré.
  for (const t of ['4900', '', '39,00', ' 3900']) {
    const x = await post('/payer.php', { ...base, p: 'declaration', t, mail: 'prix@exemple.fr' }), h = await x.text();
    assert.equal(x.status, 200, t); assert.match(h, /Le total a changé/); assert.match(h, /name="t" value="3900"/);
  }
  assert.equal(de('prix@exemple.fr').length, 0);
  // Paiement commencé à un ancien prix : jamais repris sous le nouveau.
  const a = await commander('ancien@exemple.fr', 2018);
  { const l = commandes(); l[a.id].centimes = 4900; fs.writeFileSync(f, JSON.stringify(l)); }
  const averti = await (await post('/payer.php', { ...base, p: 'declaration', t: 3900, mail: 'ancien@exemple.fr' })).text();
  assert.match(averti, /déjà ouvert un paiement de 49 €/); assert.match(averti, /name="autre" value="1"/);
  // Deux paniers avec un produit commun : prévenu une fois, puis libre de continuer.
  await commander('panier@exemple.fr', 2018);
  const deux = { ...base, p: 'declaration,quittances', t: 5100, mail: 'panier@exemple.fr' };
  assert.match(await (await post('/payer.php', deux)).text(), /Ne payez pas les deux/);
  assert.equal(de('panier@exemple.fr').length, 1);
  assert.equal((await post('/payer.php', { ...deux, autre: 1 })).status, 303);
  // Produit absent du catalogue : dit à l'écran, jamais remplacé en silence.
  assert.match(await (await get(`/payer.php?r=${r}&a=2018&p=disparu`)).text(), /pas en vente pour le moment/);
  const disparu = await post('/payer.php', { ...base, p: 'disparu', t: 3900, mail: 'disparu@exemple.fr' });
  assert.equal(disparu.status, 200); assert.match(await disparu.text(), /pas en vente pour le moment/);
  assert.equal(de('disparu@exemple.fr').length, 0);
  // Montant reçu inexact : aucune invitation à repayer.
  sansLimites();
  const l = await commander('verif@exemple.fr', 2018);
  etatPaiement(l.p, { etat: 'paye', centimes: 1200 });
  const lien = JSON.parse(fs.readFileSync(path.join(T, 'donnees/paiements-simules.json')))[l.p].retour;
  assert.match(await (await get(lien)).text(), /Ne payez pas de nouveau/);
  const encore = await post('/payer.php', { ...base, p: 'declaration', t: 3900, mail: 'verif@exemple.fr' });
  assert.match(await encore.text(), /Ne payez pas de nouveau/);
  assert.equal(de('verif@exemple.fr').length, 1);
  assert.equal((await post('/payer.php', { ...base, p: 'quittances', t: 1200, mail: 'verif@exemple.fr' })).status, 303, 'un autre produit reste achetable');
  assert.equal(cli('offrir.php', [r, '2018', 'verif@exemple.fr', 'montant vérifié', 'declaration']).status, 0);
  assert.match(await (await get(lien)).text(), /Votre code est prêt/, 'réglé par le vendeur : la page de retour le dit');
});

test('payé sans code : jamais en silence', o, async () => {
  const f = path.join(T, 'donnees/commandes.json');
  const vieillir = (id, jours) => { const l = commandes(); l[id].cree_le = new Date(Date.now() - jours * 864e5).toISOString(); fs.writeFileSync(f, JSON.stringify(l)); };
  const inconnu = await commander('inconnu-paye@exemple.fr', 2023);
  { const l = commandes(); delete l[inconnu.id]; fs.writeFileSync(f, JSON.stringify(l)); }
  await notifier(inconnu.p);
  assert.ok(!mails().some((m) => m.includes('sans commande correspondante')), 'pas encore payé : pas de fausse alerte');
  etatPaiement(inconnu.p, { etat: 'paye' });
  assert.equal((await notifier(inconnu.p)).status, 204);
  assert.ok(mails().some((m) => m.includes('sans commande correspondante')));
  // Payée tard, notification perdue : relue chaque jour, et une dernière fois avant d'effacer.
  for (const [mail, jours] of [['tard@exemple.fr', 10], ['dernier@exemple.fr', 31]]) {
    const { p, id } = await commander(mail, 2023);
    etatPaiement(p, { etat: 'paye' });
    vieillir(id, jours);
    cli('rattrapage.php');
    assert.match(commandes()[id].code, /^LMNP1/, mail);
  }
  // Montant inattendu : la commande reste, même vieille.
  const louche = await commander('louche@exemple.fr', 2022);
  etatPaiement(louche.p, { etat: 'paye', centimes: 100 });
  await notifier(louche.p);
  vieillir(louche.id, 40);
  cli('rattrapage.php');
  assert.equal(commandes()[louche.id].etat, 'a_verifier');
  const abandon = await commander('abandon@exemple.fr', 2022);
  vieillir(abandon.id, 31);
  cli('rattrapage.php');
  assert.equal(commandes()[abandon.id], undefined, 'jamais payée : effacée au bout de 30 jours');
});

test('refusé puis payé, session expirée, création interrompue, fichiers d’appoint vides', o, async () => {
  const f = path.join(T, 'donnees/commandes.json');
  const payer = async (mail, annee) => { sansLimites(); return post('/payer.php', { r: await reference(S1, annee), a: annee, p: 'declaration', t: 3900, mail, cgv: 'on', accord: 'on' }); };
  // Refusé, puis réussi chez le prestataire : « Réessayer » ne refait pas payer.
  const a = await commander('refus@exemple.fr', 2020);
  etatPaiement(a.p, { etat: 'refuse' }); await notifier(a.p);
  etatPaiement(a.p, { etat: 'paye' });
  assert.match(await (await payer('refus@exemple.fr', 2020)).text(), /déjà payé/);
  // Paiement que le prestataire ne connaît plus : un nouveau est possible.
  const b = await commander('expire@exemple.fr', 2020);
  { const g = path.join(T, 'donnees/paiements-simules.json'), l = JSON.parse(fs.readFileSync(g)); delete l[b.p]; fs.writeFileSync(g, JSON.stringify(l)); }
  assert.equal((await payer('expire@exemple.fr', 2020)).status, 303);
  assert.equal(Object.values(commandes()).filter((c) => c.mail === 'expire@exemple.fr').length, 2);
  // Création interrompue (réservation sans adresse de paiement) : reprise au bout d'une minute.
  const c = await commander('coupe@exemple.fr', 2020);
  { const l = commandes(); Object.assign(l[c.id], { url: null, paiement: null, cree_le: new Date(Date.now() - 90e3).toISOString() }); fs.writeFileSync(f, JSON.stringify(l)); }
  assert.equal((await payer('coupe@exemple.fr', 2020)).status, 303);
  assert.equal(commandes()[c.id], undefined);
  for (const nom of ['renvois.json', 'alertes.json', 'limites.json']) {
    fs.writeFileSync(path.join(T, 'donnees', nom), '');
    assert.equal((await post('/perdu.php', { mail: 'vide@exemple.fr' })).status, 200, nom);
    assert.equal(cli('rattrapage.php').status, 0, nom);
  }
});

test('sans clé utilisable, rien n’est vendu', o, async () => {
  const f = path.join(T, 'donnees/cle.pem');
  fs.renameSync(f, f + '.x');
  try {
    sansLimites();
    const n = Object.keys(commandes()).length;
    assert.equal((await post('/payer.php', { r: await reference(S1, 2021), a: 2021, p: 'declaration', t: 3900, mail: 'cle@exemple.fr', cgv: 'on', accord: 'on' })).status, 503);
    assert.equal(Object.keys(commandes()).length, n);
  } finally { fs.renameSync(f + '.x', f); }
});

test('production : réglages dangereux ou incomplets refusés', o, () => {
  const prod = { mode: 'production', prestataire: 'reel', site: 'https://licence.exemple.fr', prestataire_reglages: { page_paiement: 'https://payer.exemple.fr/' } };
  // Une tâche planifiée part souvent du dossier personnel, qui contient à la fois le site et les données.
  for (const cwd of [T, '/']) { const r = spawnSync('php', [path.join(DIR, 'rattrapage.php')], { cwd, env: { ...process.env, LMNP_LICENCE_CONFIG: reglages('prod.php', { ...prod, donnees: path.join(T, 'prod-vide') }) }, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); }
  for (const [x, re] of [
    [{ ...prod, prestataire: 'simule' }, /simulé/], [{ ...prod, site: 'http://licence.exemple.fr' }, /https/], [{ ...prod, cgv: '' }, /cgv/], [{ ...prod, prestataire_reglages: [] }, /page_paiement/],
    [{ ...prod, vendeur: '' }, /vendeur/], [{ ...prod, cle_privee: path.join(DIR, 'cle.pem') }, /en dehors/], [{ secret: 'court' }, /secret/], [{ produits: { declaration: { nom: 'x', centimes: 0 } } }, /produits/], [{ produits: {} }, /produits/], [{ produits: { 'A<b>': { nom: 'x', centimes: 500 } } }, /produits/],
  ]) { const r = cli('cles.php', [], reglages('mauvais.php', x)); assert.equal(r.status, 1); assert.match(r.stderr, re); }
  assert.equal(fs.existsSync(path.join(DIR, 'cle.pem')), false);
});

test('code offert, et changement de clé après une fuite', o, async () => {
  const ref = await reference(S1, 2026);
  assert.equal(cli('offrir.php', [ref, '2026', 'pas-une-adresse', 'motif']).status, 1);
  const r = cli('offrir.php', [ref, '2026', 'testeur@exemple.fr', 'testeur']);
  assert.equal(cli('offrir.php', [ref, '2026', 'testeur@exemple.fr', 'testeur', 'inconnu']).status, 1);
  const deux = cli('offrir.php', [ref, '2026', 'testeur2@exemple.fr', 'testeur', 'quittances,declaration']);
  assert.deepEqual((await verifierCode(deux.stdout.trim(), { siret: S1, annee: 2026, vente: vente() })).produits, ['declaration', 'quittances']);
  assert.equal((await verifierCode(r.stdout.trim(), { siret: S1, annee: 2026, vente: vente() })).ok, true, r.stderr);
  assert.equal(cli('cles.php').stdout.trim(), cle, 'relancer cles.php n’écrase jamais la clé');
  fs.renameSync(path.join(T, 'donnees/cle.pem'), path.join(T, 'ancienne.pem'));
  const nouvelle = cli('cles.php').stdout.trim();
  assert.notEqual(nouvelle, cle);
  assert.equal(cli('reemettre.php').status, 1);
  assert.equal(cli('reemettre.php', ['--envoyer']).status, 0);
  const c = Object.values(commandes()).find((x) => x.offert && x.mail === 'testeur@exemple.fr');
  assert.equal((await verifierCode(c.code, { siret: S1, annee: 2026, vente: { ...vente(), cles: [nouvelle] } })).ok, true);
  assert.equal((await verifierCode(r.stdout.trim(), { siret: S1, annee: 2026, vente: { ...vente(), cles: [nouvelle] } })).ok, false);
});

test('mêmes règles de référence dans l’appli et sur le serveur', o, async () => {
  const refs = [];
  for (let i = 0; i < 200; i++) refs.push(await reference(String(10000000000000 + i * 7919), 2026));
  const r = spawnSync('php', ['-r', `require '${DIR}/lib.php'; foreach (json_decode(stream_get_contents(STDIN), true) as $x) echo lire_reference($x) === $x && lire_reference(strtolower(afficher_reference($x))) === $x ? '1' : '0';`], { input: JSON.stringify(refs), encoding: 'utf8', env: { ...process.env, LMNP_LICENCE_CONFIG: CONFIG } });
  assert.equal(r.stdout, '1'.repeat(200), r.stderr);
});
