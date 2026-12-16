// Tests de non-régression du service worker (S-14, H-1) : sw.js est exécuté dans un faux environnement
// de service worker (caches, fetch, événements), sans navigateur.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const BASE = 'https://exemple.test/appli/';
const source = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

/** Charge sw.js avec des caches donnés ({ nom: { adresse: texte } }) et un réseau simulé. */
function charger({ cachesInitiaux = {}, reseau = async () => { throw new TypeError('hors ligne'); } } = {}) {
  const magasins = new Map(Object.entries(cachesInitiaux).map(([nom, contenu]) => [nom, new Map(Object.entries(contenu))]));
  const sansRequete = (u) => { const x = new URL(u, BASE); return x.origin + x.pathname; };
  const adresse = (r) => (typeof r === 'string' ? new URL(r, BASE).href : r.url);
  const cacheDe = (nom) => {
    if (!magasins.has(nom)) magasins.set(nom, new Map());
    const m = magasins.get(nom);
    return {
      addAll: async (reqs) => { for (const r of reqs) m.set(adresse(r), 'précache'); },
      put: async (r, rep) => { m.set(adresse(r), await rep.text()); },
      match: async (r, { ignoreSearch = false } = {}) => {
        const u = adresse(r);
        for (const [k, v] of m) if (k === u || (ignoreSearch && sansRequete(k) === sansRequete(u))) return new Response(v, { headers: { 'x-cache': nom } });
        return undefined;
      },
    };
  };
  const ecouteurs = {};
  const caches = {
    open: async (nom) => cacheDe(nom),
    keys: async () => [...magasins.keys()],
    delete: async (nom) => magasins.delete(nom),
    match: async (r, o) => { for (const nom of magasins.keys()) { const x = await cacheDe(nom).match(r, o); if (x) return x; } return undefined; },
  };
  class Requete extends Request { constructor(u, init) { super(typeof u === 'string' ? new URL(u, BASE).href : u, init); } }
  const self = { location: new URL('sw.js', BASE), addEventListener: (t, f) => { ecouteurs[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(source, { self, caches, fetch: (req, init) => reseau(req, init), location: self.location, URL, Request: Requete, Response, Promise, Set });
  const attendre = async (type, evenement = {}) => { const attentes = []; ecouteurs[type]({ ...evenement, waitUntil: (p) => attentes.push(p) }); await Promise.all(attentes); };
  /** Simule une requête de page. Renvoie la réponse du service worker, ou null s'il laisse faire le navigateur. */
  const demander = async (chemin, { mode = 'no-cors', method = 'GET' } = {}) => {
    let reponse = null; const attentes = [];
    const request = { url: new URL(chemin, BASE).href, method, mode };
    ecouteurs.fetch({ request, respondWith: (p) => { reponse = p; }, waitUntil: (p) => attentes.push(p) });
    const r = reponse ? await reponse : null;
    await Promise.all(attentes);
    return r;
  };
  return { magasins, attendre, demander };
}
const enLigne = async (req) => { const r = new Response('réseau:' + new URL(req.url).pathname); Object.defineProperty(r, 'type', { value: 'basic' }); return r; };
const NOM = (source.match(/const PREFIXE = '([^']+)'/) || [])[1] + 'v' + (source.match(/const VERSION_APPLI = '([^']+)'/) || [])[1];

test('S-14 / H-1 : à l\'activation, seuls les anciens caches de l\'appli sont supprimés', async () => {
  const sw = charger({ cachesInitiaux: { 'lmnp-pas-a-pas-v0.9.7': {}, 'cd2026-v23': { 'https://exemple.test/cd/x': 'autre appli' }, 'autre-cache': {}, [NOM]: {} } });
  await sw.attendre('activate');
  assert.deepEqual([...sw.magasins.keys()].sort(), ['autre-cache', 'cd2026-v23', NOM].sort(), 'le cache d\'une autre appli de la même origine est conservé');
});

test('S-14 : hors ligne, seule une navigation retombe sur app.html', async () => {
  const sw = charger({ cachesInitiaux: { [NOM]: { [BASE + 'app.html']: 'APPLI', [BASE + 'js/app.js']: 'SCRIPT' }, 'cd2026-v23': { [BASE + 'js/inconnu.js']: 'PIÈGE D\'UNE AUTRE APPLI' } } });
  assert.equal(await (await sw.demander('js/app.js?v=0.9.8')).text(), 'SCRIPT', 'fichier connu servi depuis le cache, quelle que soit la requête');
  const absent = await sw.demander('js/inconnu.js');
  assert.equal(absent.type, 'error', 'un script absent échoue franchement : ni app.html, ni le cache d\'une autre appli');
  assert.equal(await (await sw.demander('une-page-inconnue', { mode: 'navigate' })).text(), 'APPLI');
  assert.equal(await (await sw.demander('app.html#etape-3', { mode: 'navigate' })).text(), 'APPLI');
});

test('S-14 : en ligne, seuls les fichiers de l\'appli entrent dans le cache, sans variante « ?… »', async () => {
  const sw = charger({ reseau: enLigne });
  for (const chemin of ['app.html', 'app.html?x=1', 'app.html?x=2', 'js/app.js?v=0.9.8', 'tests/engine.test.mjs', 'package.json', 'LMNP-Exemple-2026.lmnp', 'n-importe-quoi?' + 'a'.repeat(50)]) {
    assert.match(await (await sw.demander(chemin)).text(), /^réseau:/);
  }
  assert.deepEqual([...sw.magasins.get(NOM).keys()].sort(), [BASE + 'app.html', BASE + 'js/app.js']);
});

test('S-14 : requêtes hors origine ou autres que GET laissées au navigateur ; liste des fichiers exacte', async () => {
  const sw = charger({ reseau: enLigne });
  assert.equal(await sw.demander('https://ailleurs.example/x.js'), null);
  assert.equal(await sw.demander('app.html', { method: 'POST' }), null);
  const liste = [...source.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter((f) => f && f !== 'app.html' || f === 'app.html');
  for (const f of liste) if (f) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), `sw.js cite un fichier absent : ${f}`);
  for (const dir of ['js', 'js/vues', 'js/millesimes', 'css']) for (const f of fs.readdirSync(new URL('../' + dir, import.meta.url))) {
    if (/\.(js|css)$/.test(f)) assert.ok(liste.includes(`${dir}/${f}`), `fichier absent du cache hors ligne : ${dir}/${f}`);
  }
  assert.ok(!/caches\.match\(/.test(source), 'plus de recherche dans tous les caches de l\'origine');
});
