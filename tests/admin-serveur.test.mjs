// Interface admin du service de licence : accès, session, formulaires, et chaque action.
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

const T = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-')), D = path.join(T, 'donnees');
const PORT = 20000 + ((process.pid + 13007) % 20000), SITE = `http://127.0.0.1:${PORT}`, SECRET = crypto.randomBytes(32).toString('hex');
const PASSE = 'essai ' + crypto.randomBytes(9).toString('hex');
const base = { mode: 'essai', prestataire: 'simule', prestataire_reglages: [], produits: { declaration: { nom: 'Déclaration', centimes: 3900, annees: [2025, 2026] }, quittances: { nom: 'Option Quittances', centimes: 1200 } }, site: SITE, appli: 'https://exemple.fr/app.html', cgv: 'https://exemple.fr/cgv', vendeur: 'V', expediteur: 'licence@exemple.fr', expediteur_nom: 'Essai', alerte: 'alerte@exemple.fr', donnees: D, cle_privee: path.join(D, 'cle.pem'), secret: SECRET, mails_dans_un_dossier: true, facture: { prefixe: 'LMNP-', vendeur: ['V', 'R', 'S'], tva: 20 } };
const CONFIG = path.join(T, 'config.php');
fs.writeFileSync(CONFIG, `<?php return json_decode(${JSON.stringify(JSON.stringify(base)).replace(/\$/g, '\\$')}, true);`);
const env = { ...process.env, LMNP_LICENCE_CONFIG: CONFIG };
const cli = (s, a = [], input = '') => spawnSync('php', [path.join(DIR, s), ...a], { env, encoding: 'utf8', input });
const lire = (n) => JSON.parse(fs.readFileSync(path.join(D, n), 'utf8'));
const modifier = (n, f) => { const l = lire(n); f(l); fs.writeFileSync(path.join(D, n), JSON.stringify(l)); };
const mails = (a) => { const d = path.join(D, 'mails'); return (fs.existsSync(d) ? fs.readdirSync(d).sort() : []).map((f) => fs.readFileSync(path.join(d, f), 'utf8')).filter((x) => x.startsWith(`À : ${a}\n`)); };
const sansLimites = () => fs.rmSync(path.join(D, 'limites.json'), { force: true });

let serveur, secret, biscuit = '', jeton = '';
const totp = (d = 0) => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + d)); const h = crypto.createHmac('sha1', secret).update(b).digest(), i = h[19] & 15; return String((h.readUInt32BE(i) & 0x7fffffff) % 1e6).padStart(6, '0'); };
/** Un code neuf : le serveur oublie le dernier utilisé, au lieu d'attendre 30 secondes. */
const code = () => { modifier('admin.json', (a) => { a.dernier_pas = 0; }); return totp(); };
const lireRep = async (r) => { const t = await r.text(); const j = t.match(/name="f" value="([a-f0-9]{64})"/); if (j) jeton = j[1]; return { status: r.status, h: r.headers, t }; };
const get = async (u, c = biscuit) => lireRep(await fetch(SITE + '/admin.php' + u, { redirect: 'manual', headers: c ? { Cookie: c } : {} }));
const post = async (x, { c = biscuit, origine = SITE } = {}) => lireRep(await fetch(SITE + '/admin.php', { method: 'POST', redirect: 'manual', headers: { Origin: origine, ...(c ? { Cookie: c } : {}) }, body: new URLSearchParams(x) }));
const agir = (action, x = {}) => post({ action, f: jeton, ...x });
async function entrer() {
  sansLimites();
  const r = await post({ passe: PASSE, code: code() }, { c: '' });
  assert.equal(r.status, 303, r.t);
  biscuit = r.h.get('set-cookie').split(';')[0];
  assert.equal((await get('?v=jour')).status, 200);
  return r;
}
let n = 0;
async function acheter(mail, produits = 'declaration') {
  sansLimites();
  const t = produits.split(',').reduce((s, k) => s + { declaration: 3900, quittances: 1200 }[k], 0);
  const r = await fetch(SITE + '/payer.php', { method: 'POST', redirect: 'manual', headers: { Origin: SITE }, body: new URLSearchParams({ r: await reference(String(22345678900000 + ++n), 2026), a: 2026, p: produits, t, mail, cgv: 'on', accord: 'on' }) });
  const p = new URL(r.headers.get('location')).searchParams.get('p'), id = Object.entries(lire('commandes.json')).find(([, c]) => c.paiement === p)[0];
  const q = await fetch(SITE + '/simulateur.php', { method: 'POST', redirect: 'manual', headers: { Origin: SITE }, body: new URLSearchParams({ p, choix: 'payer' }) });
  await (await fetch(q.headers.get('location'))).text();
  return id;
}

before(async () => {
  if (!dispo) return;
  assert.equal(cli('cles.php').status, 0);
  serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', DIR], { env: { ...env, PHP_CLI_SERVER_WORKERS: '6' }, stdio: 'ignore', detached: true });
  for (let i = 0; i < 50; i++) { try { await fetch(SITE + '/perdu.php'); return; } catch { await new Promise((s) => setTimeout(s, 100)); } }
  throw new Error('serveur PHP non démarré');
});
after(() => { if (serveur) try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ } fs.rmSync(T, { recursive: true, force: true }); });

test('accès : inexistant avant sa création, mot de passe solide, clé du téléphone affichée une fois', o, async () => {
  assert.equal((await get('')).status, 404);
  assert.equal(cli('admin-creer.php', [], 'court\ncourt\n').status, 1);
  assert.equal(cli('admin-creer.php', [], 'aaaaaaaaaaaaaaaaaaaa\naaaaaaaaaaaaaaaaaaaa\n').status, 1);
  assert.equal(cli('admin-creer.php', [], `${PASSE}\n${PASSE}x\n`).status, 1);
  assert.ok(!fs.existsSync(path.join(D, 'admin.json')));
  const r = cli('admin-creer.php', [], `${PASSE}\n${PASSE}\n`); assert.equal(r.status, 0, r.stderr);
  const b32 = r.stdout.replace(/\s/g, ''); assert.match(b32, /^[A-Z2-7]{32}$/);
  secret = Buffer.from([...b32].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('').match(/.{8}/g).map((x) => parseInt(x, 2)));
  assert.equal(secret.toString('hex'), lire('admin.json').totp, 'la clé affichée est la bonne');
  assert.equal(fs.statSync(path.join(D, 'admin.json')).mode & 0o777, 0o600);
  assert.ok(!fs.readFileSync(path.join(D, 'admin.json'), 'utf8').includes(PASSE));
  // Valeurs de la norme RFC 6238 (6 derniers chiffres).
  const v = spawnSync('php', ['-r', `$_SERVER['SCRIPT_FILENAME']='x'; require '${DIR}/acces-admin.php'; foreach ([59, 1111111109, 1234567890, 20000000000] as $t) echo totp('12345678901234567890', intdiv($t, 30)), ' ';`], { encoding: 'utf8' });
  assert.equal(v.stdout.trim(), '287082 081804 005924 353130');
});

test('connexion : deux secrets exigés, code à usage unique, limite d’essais, vendeur prévenu', o, async () => {
  let r = await get('?v=ventes', ''); assert.match(r.t, /Mot de passe/); assert.doesNotMatch(r.t, /Déconnecter|Chercher/);
  for (const x of [{ passe: PASSE, code: '000000' === totp() ? '111111' : '000000' }, { passe: 'faux', code: totp() }, { passe: PASSE, code: '' }, { passe: '', code: totp() }]) { r = await post(x, { c: '' }); assert.equal(r.status, 401); assert.equal(r.h.get('set-cookie'), null); }
  assert.match(r.t, /Mot de passe ou code incorrect/);
  r = await post({ passe: PASSE, code: totp() }, { c: '', origine: 'https://ailleurs.fr' }); assert.equal(r.status, 403);
  r = await entrer();
  for (const x of [/HttpOnly/i, /SameSite=Strict/i, /path=\//i]) assert.match(r.h.get('set-cookie'), x);
  assert.ok(!JSON.stringify(lire('admin.json')).includes(biscuit.split('=')[1]), 'le jeton n’est pas gardé en clair');
  assert.equal(mails('alerte@exemple.fr').filter((x) => x.includes('Sujet : Connexion')).length, 1);
  assert.equal((await post({ passe: PASSE, code: totp() }, { c: '' })).status, 401, 'le même code ne sert pas deux fois');
  sansLimites();
  let der; for (let i = 0; i < 11; i++) der = await post({ passe: 'faux', code: '123456' }, { c: '' });
  assert.equal(der.status, 429);
  assert.equal((await post({ passe: PASSE, code: code() }, { c: '' })).status, 429, 'bloqué même avec les bons secrets');
  assert.ok(mails('alerte@exemple.fr').some((x) => /connexions ratées/.test(x)));
  sansLimites();
});

test('session : fermée après 20 minutes sans rien faire, après 4 heures, par la déconnexion, par une autre connexion', o, async () => {
  const s = (x) => modifier('admin.json', (a) => Object.assign(a.session, x)), t = Math.floor(Date.now() / 1000);
  for (const x of [{ vu: t - 1201 }, { debut: t - 14401 }]) { await entrer(); s(x); assert.match((await get('?v=ventes')).t, /session est terminée/); }
  await entrer(); const ancien = biscuit; await entrer();
  assert.match((await get('?v=ventes', ancien)).t, /session est terminée/); assert.match((await get('?v=ventes')).t, /Chercher une vente/);
  assert.match((await get('?v=ventes', 'admin-essai=' + 'a'.repeat(64))).t, /session est terminée/);
  await agir('sortir'); assert.match((await get('?v=ventes')).t, /Mot de passe/);
  assert.equal(cli('admin-creer.php', [], `${PASSE}\n${PASSE}\n`).status, 0);
  secret = Buffer.from(lire('admin.json').totp, 'hex'); await entrer();
});

test('formulaires : jeton de session et origine exigés, code du téléphone pour ce qui ne se défait pas', o, async () => {
  const id = await acheter('forme@exemple.fr'), avant = fs.readFileSync(path.join(D, 'commandes.json'), 'utf8');
  await get('?v=vente&id=' + id);
  const x = { id, 'p[]': 'declaration', rendu: 'on' };
  assert.equal((await post({ action: 'rembourser', f: '0'.repeat(64), code: code(), ...x })).status, 403);
  assert.equal((await post({ action: 'rembourser', f: jeton, code: code(), ...x }, { origine: 'https://ailleurs.fr' })).status, 403);
  assert.match((await post({ action: 'rembourser', f: jeton, code: code(), ...x }, { c: '' })).t, /session est terminée/);
  assert.match((await agir('rembourser', { ...x, code: '000000' === totp() ? '111111' : '000000' })).t, /Rien n(&#039;|')a changé/);
  assert.match((await agir('rembourser', { id, 'p[]': 'declaration', code: code() })).t, /Remboursez d(&#039;|')abord/);
  for (const a of ['offrir', 'envoyer', 'avoir', 'adresse']) assert.match((await agir(a, { id })).t, /Code à 6 chiffres incorrect/);
  assert.equal(fs.readFileSync(path.join(D, 'commandes.json'), 'utf8'), avant);
  assert.equal((await fetch(`${SITE}/admin.php?action=rembourser&id=${id}&rendu=on`, { headers: { Cookie: biscuit } })).status, 200);
  assert.equal(fs.readFileSync(path.join(D, 'commandes.json'), 'utf8'), avant, 'rien ne se fait par une simple adresse');
});

test('pages : en-têtes, aucun script, aucun code LMNP, tout est échappé', o, async () => {
  const id = await acheter('pages@exemple.fr', 'declaration,quittances');
  modifier('commandes.json', (l) => { l['c'.repeat(32)] = { ...l[id], numero: '<b>x', mail: '"><script>alert(1)</script>@exemple.fr', offert: '<img src=x>' }; });
  modifier('alertes.json', (l) => { l.x = { le: new Date().toISOString(), texte: '<script>x</script>', mail_le: 'x' }; });
  for (const u of ['', '?v=ventes', `?v=vente&id=${id}`, `?v=vente&id=${'c'.repeat(32)}`, '?v=factures', '?v=retractations', '?v=message', '?v=message&modele=erreur', '?v=outils', '?v=ventes&q=%22%3E%3Cscript%3E', '?v[]=1&id[]=2', '?v=pdf&no=../../cle']) {
    const r = await get(u);
    assert.doesNotMatch(r.t, /<script|<img|LMNP1\.|Fatal|Warning/, u);
    assert.match(r.h.get('content-security-policy'), /default-src 'none'.*frame-ancestors 'none'/, u);
    assert.equal(r.h.get('cache-control'), 'no-store'); assert.equal(r.h.get('referrer-policy'), 'no-referrer');
  }
  modifier('commandes.json', (l) => { delete l['c'.repeat(32)]; });
});

test('ventes : recherche, totaux, tableau pour la comptabilité', o, async () => {
  const id = await acheter('chiffres@exemple.fr', 'declaration,quittances'), c = lire('commandes.json')[id];
  for (const q of ['chiffres@', c.numero, c.numero.toLowerCase(), c.reference.match(/.{4}/g).join('-'), c.paiement]) assert.match((await get('?v=ventes&q=' + encodeURIComponent(q))).t, /1 résultat/, q);
  const csv = await get(`?v=ventes&csv=1&an=${new Date().getFullYear()}`);
  assert.match(csv.h.get('content-disposition'), /attachment/);
  assert.match(csv.t, new RegExp(`"${c.numero}";.*"51,00";"0,00";"51,00";"42,50";"8,50"`)); assert.doesNotMatch(csv.t, /@exemple/, 'pas d’adresse mail dans le tableau');
});

test('actions : remboursement, adresse corrigée, renvoi, code offert, facture annulée', o, async () => {
  const id = await acheter('actions@exemple.fr', 'declaration,quittances'), ancien = lire('commandes.json')[id].code;
  const s = crypto.createHmac('sha256', SECRET).update(`facture|${id}`).digest('hex').slice(0, 40);
  await (await fetch(SITE + '/facture.php', { method: 'POST', headers: { Origin: SITE }, body: new URLSearchParams({ c: id, s, nom: 'Camille Exemple', adresse: '1 rue\n72000 Le Mans', etape: 'confirmer' }) })).text();
  const f = Object.keys(lire('factures.json')).at(-1);
  const pdf = await fetch(`${SITE}/admin.php?v=pdf&no=${f}`, { headers: { Cookie: biscuit } }); assert.equal(pdf.headers.get('content-type'), 'application/pdf'); assert.match(await pdf.text(), /^%PDF/);
  assert.doesNotMatch(await (await fetch(`${SITE}/admin.php?v=pdf&no=${f}`)).text(), /^%PDF/);
  let r = await agir('rembourser', { id, 'p[]': 'quittances', rendu: 'on', code: code() }); assert.equal(r.status, 303, r.t);
  let c = lire('commandes.json')[id]; assert.deepEqual(c.rembourses, ['quittances']); assert.notEqual(c.code, ancien); assert.equal(c.annules.length, 1);
  assert.equal(Object.values(lire('factures.json')).at(-1).type, 'avoir');
  assert.match((await get(`?v=vente&id=${id}`)).t, /dont 12 € remboursés/);
  r = await agir('adresse', { id, mail: 'bonne@exemple.fr', code: code() }); assert.match(r.h.get('location'), /ok=adresse/); assert.ok(mails('bonne@exemple.fr')[0].includes(c.code));
  sansLimites(); assert.match((await agir('renvoyer', { id })).h.get('location'), /ok=renvoye/); assert.match((await agir('renvoyer', { id })).h.get('location'), /ok=deja/);
  r = await agir('avoir', { no: f, code: code() }); assert.match(r.h.get('location'), /ok=avoir/);
  assert.match((await agir('avoir', { no: f, code: code() })).t, /déjà annulée/);
  assert.match((await agir('offrir', { ref: 'faux', annee: 2026, mail: 'x@exemple.fr', motif: 'm', 'p[]': 'declaration', code: code() })).t, /Code non créé/);
  r = await agir('offrir', { ref: await reference('99999999900001', 2026), annee: 2026, mail: 'offert@exemple.fr', motif: 'testeur', 'p[]': 'declaration', code: code() }); assert.match(r.h.get('location'), /ok=offert/); assert.match(mails('offert@exemple.fr')[0], /LMNP1\./);
  const j = JSON.stringify(lire('admin-journal.json')); assert.match(j, /Remboursement noté/); assert.doesNotMatch(j, /@|Camille|LMNP1/, 'journal sans donnée personnelle');
});

test('à faire : tâche planifiée arrêtée, alertes, rétractations ; réglées, elles disparaissent', o, async () => {
  fs.rmSync(path.join(D, 'dernier-passage'), { force: true });
  assert.match((await get('')).t, /tâche planifiée est arrêtée/);
  cli('rattrapage.php'); assert.doesNotMatch((await get('')).t, /tâche planifiée est arrêtée/);
  await (await fetch(SITE + '/renoncer.php', { method: 'POST', headers: { Origin: SITE }, body: new URLSearchParams({ nom: 'Alex Exemple', mail: 'forme@exemple.fr', ref: '', p: 'declaration', etape: 'confirmer' }) })).text();
  assert.match((await get('')).t, /Rétractation à traiter/); assert.match((await get('?v=retractations')).t, /Demande dans le délai/);
  const no = Object.keys(lire('retractations.json'))[0]; await agir('traitee', { id: no }); assert.doesNotMatch((await get('')).t, /Rétractation à traiter/);
  for (let i = 0; i < 50; i++) { const k = (await get('')).t.match(/name="action" value="regle"><input type="hidden" name="id" value="([a-f0-9]{64})"/); if (!k) break; await agir('regle', { id: k[1] }); }
  assert.match((await get('')).t, /Rien à faire/);
});

test('message : essai, nombre vérifié, envoi par la tâche planifiée, une fois chacun', o, async () => {
  const x = { sujet: 'Votre déclaration', texte: 'Bonjour,\r\n\r\nUn texte.', annee: '', produit: 'declaration', a: 'moi@exemple.fr' };
  assert.match((await agir('essayer', { ...x, texte: 'Bonjour [NOM]' })).t, /Passage à compléter/); assert.equal(mails('moi@exemple.fr').length, 0);
  let r = await agir('essayer', x); const m = r.h.get('location').match(/m=([a-f0-9]{64})/)[1]; assert.equal(mails('moi@exemple.fr').length, 1);
  const p = await get('?v=message&m=' + m), nb = p.t.match(/name="nombre" value="(\d+)"/)[1]; assert.ok(+nb >= 3);
  assert.match((await agir('envoyer', { id: m, nombre: +nb + 1, code: code() })).t, /Rien n(&#039;|')est parti/);
  cli('rattrapage.php'); assert.ok(!mails('forme@exemple.fr').some((y) => y.includes('Sujet : Votre déclaration\n')), 'un essai seul ne part jamais aux acheteurs');
  r = await agir('envoyer', { id: m, nombre: nb, code: code() }); assert.match(r.h.get('location'), /ok=envoi/);
  await agir('arreter', { id: m }); cli('rattrapage.php'); assert.equal(lire('messages.json')[m].etat, 'arrete'); assert.deepEqual(Object.keys(lire('messages.json')[m].faits), []);
  r = await agir('envoyer', { id: m, nombre: nb, code: code() }); assert.equal(r.status, 303);
  cli('rattrapage.php'); cli('rattrapage.php');
  assert.equal(lire('messages.json')[m].etat, 'fini'); assert.equal(mails('forme@exemple.fr').filter((y) => y.includes('Sujet : Votre déclaration\n')).length, 1);
});
