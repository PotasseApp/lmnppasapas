// Service d'inscription : mail envoyé par la boîte du domaine, panne sans perte, données effacées à temps. Demande PHP.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('../serveur/inscription', import.meta.url));
const dispo = String(spawnSync('php', ['-r', 'echo PHP_VERSION_ID >= 80100 && extension_loaded("mbstring") ? "ok" : "non";']).stdout) === 'ok';
if (!dispo && process.env.CI) throw new Error('PHP est nécessaire en intégration continue');
const o = { skip: dispo ? false : 'PHP absent' };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'inscription-')), PORT = 41000 + (process.pid % 9000), SITE = `http://127.0.0.1:${PORT}`;
const PASSE = crypto.randomBytes(9).toString('hex'), D = path.join(T, 'donnees');
let serveur, boite, refuser = false;
const recus = [];
const config = (x = {}) => {
  const c = { expediteur: 'bonjour@exemple.fr', expediteur_nom: 'Essai', site: SITE, donnees: D, secret: crypto.randomBytes(32).toString('hex'), origines: [SITE], max_par_heure_ip: 50, delai_mail_h: 24, essai_local: true, smtp: { hote: '127.0.0.1', port: boite.address().port, utilisateur: 'bonjour@exemple.fr', mot_de_passe: PASSE }, ...x };
  const f = path.join(T, crypto.randomUUID() + '.php');
  fs.writeFileSync(f, `<?php return json_decode(${JSON.stringify(JSON.stringify(c)).replace(/\$/g, '\\$')}, true);`);
  return f;
};
const inscrits = () => Object.values(JSON.parse(fs.readFileSync(path.join(D, 'inscrits.json'), 'utf8')));
const inscrire = (x = {}) => fetch(SITE + '/inscription.php', { method: 'POST', headers: { Origin: SITE }, body: new URLSearchParams({ prenom: 'Zoé', nom: 'Exemple', mail: 'zoe@exemple.fr', cgu: '1', lettre: '1', site: '', duree: '5000', ...x }) });

before(async () => {
  if (!dispo) return;
  boite = net.createServer((s) => {
    let data = false, corps = '', n = 0;
    s.write('220 pret\r\n'); s.on('error', () => {});
    s.on('data', (b) => {
      if (data) { corps += b; if (corps.endsWith('\r\n.\r\n')) { data = false; recus.push(corps); s.write('250 ok\r\n'); } return; }
      for (const l of String(b).split('\r\n').filter(Boolean)) {
        if (l === 'AUTH LOGIN') { n = 1; s.write('334 x\r\n'); } else if (n === 1) { n = 2; s.write('334 x\r\n'); } else if (n === 2) { n = 0; s.write(refuser ? '535 non\r\n' : '235 ok\r\n'); }
        else if (l === 'DATA') { data = true; s.write('354 go\r\n'); } else if (l === 'QUIT') s.end(); else s.write('250 ok\r\n');
      }
    });
  });
  await new Promise((r) => boite.listen(0, '127.0.0.1', r));
  serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', DIR], { env: { ...process.env, LMNP_INSCRIPTION_CONFIG: config() }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await fetch(SITE + '/confirmer.php'); return; } catch { await new Promise((s) => setTimeout(s, 100)); } }
  throw new Error('serveur PHP non démarré');
});
after(() => { serveur?.kill(); boite?.close(); fs.rmSync(T, { recursive: true, force: true }); });

test('messagerie en panne : rien n’est perdu, un nouvel essai part tout de suite ; puis un seul mail par jour', o, async () => {
  refuser = true;
  assert.equal((await inscrire()).status, 200);
  assert.deepEqual([recus.length, inscrits()[0].dernier_mail], [0, null]);
  refuser = false;
  await inscrire(); await inscrire();
  assert.equal(recus.length, 1);
  const [tete, corps] = recus[0].split('\r\n\r\n'), texte = Buffer.from(corps, 'base64').toString();
  assert.match(tete, /^To: zoe@exemple\.fr$/m); assert.match(tete, /^List-Unsubscribe-Post: /m);
  assert.match(texte, /Bonjour Zoé/); assert.match(texte, /confirmer\.php\?i=[a-f0-9]{32}&s=[a-f0-9]{40}/);
  assert.ok(!recus[0].includes(PASSE));
});

test('lettre d’info : demandée, puis confirmée par un clic', o, async () => {
  assert.equal(inscrits()[0].lettre, 'a_confirmer'); assert.ok(inscrits()[0].lettre_demandee);
  const lien = Buffer.from(recus[0].split('\r\n\r\n')[1], 'base64').toString().match(/confirmer\.php\?i=(\w+)&s=(\w+)/);
  await fetch(SITE + '/' + lien[0]); assert.equal(inscrits()[0].lettre, 'a_confirmer', 'ouvrir le lien ne suffit pas');
  await fetch(SITE + '/confirmer.php', { method: 'POST', body: new URLSearchParams({ i: lien[1], s: lien[2] }) });
  assert.equal(inscrits()[0].lettre, 'oui'); assert.equal(inscrits()[0].lettre_demandee, undefined);
});

test('nettoyage : 30 jours pour confirmer, 3 ans de lettre, 2 ans d’accès', o, () => {
  const il = (j) => new Date(Date.now() - j * 864e5).toISOString(), r = (j, x) => ({ id: 'x', mail: 'm', prenom: 'p', nom: 'n', cree: il(j), cgu: il(j), dernier_mail: il(j), lettre: 'non', ...x });
  fs.writeFileSync(path.join(D, 'inscrits.json'), JSON.stringify({ recent: r(10), ancien: r(740), demande: r(40, { lettre: 'a_confirmer', lettre_demandee: il(31) }), demandeNeuve: r(400, { lettre: 'a_confirmer', lettre_demandee: il(5), cgu: il(5) }), lecteur: r(1000, { lettre: 'oui', lettre_confirmee: il(1000) }), endormi: r(1200, { lettre: 'oui', lettre_confirmee: il(1200) }), abime: { mail: 'm' } }));
  fs.writeFileSync(path.join(D, 'limites.json'), JSON.stringify({ a: [1] }));
  const q = spawnSync('php', [path.join(DIR, 'nettoyer.php')], { env: { ...process.env, LMNP_INSCRIPTION_CONFIG: config() }, encoding: 'utf8' });
  assert.equal(q.status, 0, q.stderr);
  const l = JSON.parse(fs.readFileSync(path.join(D, 'inscrits.json')));
  assert.deepEqual(Object.fromEntries(Object.entries(l).map(([k, x]) => [k, x.lettre])), { recent: 'non', demande: 'non', demandeNeuve: 'a_confirmer', lecteur: 'oui' });
  assert.match(fs.readFileSync(path.join(D, 'limites.json'), 'utf8'), /^(\[\]|\{\})$/);
});

test('réglages incomplets : le service refuse de tourner', o, () => {
  for (const x of [{ smtp: null }, { smtp: { hote: 'h', port: 465, utilisateur: 'u', mot_de_passe: 'A_' + 'REMPLACER' } }, { expediteur: 'x' }, { secret: 'court' }]) {
    const q = spawnSync('php', [path.join(DIR, 'nettoyer.php')], { env: { ...process.env, LMNP_INSCRIPTION_CONFIG: config(x) }, encoding: 'utf8' });
    assert.doesNotMatch(q.stdout, /Accès effacés/, JSON.stringify(x));
  }
  assert.ok(!/[^_]mail\(\$/.test(['lib.php', 'inscription.php', 'envoyer-lettre.php'].map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('').replaceAll('envoyer_mail(', '')), 'la fonction mail() n’est plus utilisée');
});
