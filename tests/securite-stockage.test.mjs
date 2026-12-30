// Tests de non-régression du durcissement du stockage local.
// Le navigateur est simulé AVANT le chargement de js/store.js : localStorage, sessionStorage, IndexedDB, window.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function faireMagasin() {
  const m = new Map();
  const journal = [];
  return {
    journal,
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { journal.push(['set', k, String(v)]); m.set(k, String(v)); },
    removeItem: (k) => { journal.push(['del', k]); m.delete(k); },
    cles: () => [...m.keys()],
  };
}
globalThis.localStorage = faireMagasin();
globalThis.sessionStorage = faireMagasin();
const ecouteurs = {};
globalThis.window = { addEventListener: (type, fn) => { (ecouteurs[type] = ecouteurs[type] || []).push(fn); } };
globalThis.indexedDB = {
  supprimees: [],
  open() { const req = {}; queueMicrotask(() => req.onerror && req.onerror()); return req; },            // base inaccessible : le cas le plus défavorable
  deleteDatabase(nom) { this.supprimees.push(nom); const req = {}; queueMicrotask(() => req.onsuccess && req.onsuccess()); return req; },
};

const store = await import('../js/store.js');
const justificatifs = await import('../js/justificatifs.js');
const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const P = 'lmnp-pas-a-pas:';
const BROUILLON = P + 'brouillon';

test('Toutes les clés écrites par l\'appli portent son préfixe', () => {
  assert.equal(store.PREFIXE_STOCKAGE, P);
  store.store.dossier.bien.nom = 'Camille Exemple';
  store.changer();
  assert.equal(localStorage.getItem(BROUILLON), null, 'sans choix de la personne, rien n\'est gardé');
  assert.equal(store.copieNavigateur(), false);
  // Copie laissée par une version précédente, sans choix enregistré : gardée, pour ne perdre le travail de personne.
  localStorage.setItem(BROUILLON, '{}');
  assert.equal(store.copieNavigateur(), true);
  store.effacerBrouillon();
  store.choisirCopieNavigateur(true);
  store.changer();
  assert.ok(localStorage.getItem(BROUILLON).includes('Camille Exemple'), 'copie de travail écrite, une fois choisie');
  store.noterEffacement();
  for (const k of [...localStorage.cles(), ...sessionStorage.cles()]) assert.ok(k.startsWith(P), `clé hors préfixe : ${k}`);
  assert.equal(store.effacementRecent(), true);
  assert.equal(store.effacementRecent(), false, 'le signal d\'effacement ne sert qu\'une fois');
  // Aucun autre module n'écrit dans le stockage du navigateur.
  for (const dir of ['js', 'js/vues']) for (const f of fs.readdirSync(new URL('../' + dir, import.meta.url))) {
    if (!f.endsWith('.js') || (dir === 'js' && f === 'store.js')) continue;
    // Exception (v0.10) : la page d'accueil (js/site.js, hors de l'appli) confie le prénom et le nom à l'appli par
    // sessionStorage, sous UNE clé préfixée que js/store.js relit puis efface (lireInscription).
    if (dir === 'js' && f === 'site.js') {
      const js = lire('js/site.js');
      assert.deepEqual([...js.matchAll(/sessionStorage\.(\w+)/g)].map((m) => m[1]), ['setItem'], 'site.js : une seule écriture, aucune lecture');
      assert.ok(!/localStorage/.test(js), 'site.js : pas de localStorage');
      assert.match(js, /const CLE_ACCUEIL = 'lmnp-pas-a-pas:inscription';/, 'site.js : clé préfixée');
      continue;
    }
    // Exception (v0.30) : la page « Nous écrire » (hors de l'appli) relit puis efface le prénom et le mail confiés par store.js.
    if (dir === 'js' && f === 'contact.js') {
      const js = lire('js/contact.js');
      assert.deepEqual([...js.matchAll(/(?:local|session)Storage\.(\w+)\((\w+)/g)].map((m) => m[1] + ' ' + m[2]), ['getItem CLE_CONTACT', 'removeItem CLE_CONTACT'], 'contact.js : lit sa seule clé, puis l\'efface');
      assert.match(js, /const CLE_CONTACT = 'lmnp-pas-a-pas:contact';/);
      continue;
    }
    assert.ok(!/\b(localStorage|sessionStorage)\b/.test(lire(`${dir}/${f}`)), `${dir}/${f} ne doit pas toucher au stockage : passer par js/store.js`);
  }
});

test('« Effacer de ce navigateur » retire toutes les clés de l\'appli, et seulement elles', () => {
  assert.equal(typeof store.effacerStockage, 'function');
  localStorage.setItem(BROUILLON, '{"format":"lmnp-pas-a-pas"}');
  localStorage.setItem(P + 'copie-navigateur', 'non');
  localStorage.setItem(P + 'cle-future', 'x');
  localStorage.setItem('autre-appli:reglage', 'à garder');
  sessionStorage.setItem(P + 'efface', '1');
  sessionStorage.setItem('autre-appli:session', 'à garder');
  assert.ok(store.effacerStockage() >= 4, 'au moins les 4 clés posées ici (plus l\'état de la copie de travail');
  assert.deepEqual(localStorage.cles(), ['autre-appli:reglage']);
  assert.deepEqual(sessionStorage.cles(), ['autre-appli:session']);
  assert.equal(store.copieNavigateur(), false, 'après effacement, retour au réglage de départ : rien n\'est gardé');
});

test('La poignée du dossier des justificatifs et sa base IndexedDB sont effacées', async () => {
  assert.equal(typeof justificatifs.oublierTout, 'function');
  indexedDB.supprimees.length = 0;
  assert.equal(await justificatifs.oublierTout(), true);
  assert.deepEqual(indexedDB.supprimees, ['lmnp-pas-a-pas']);
  const app = lire('js/app.js');
  const debut = app.indexOf('async function effacerNavigateur(');
  assert.ok(debut > 0, 'js/app.js : effacerNavigateur()');
  const corps = app.slice(debut, app.indexOf('\n}\n', debut));
  for (const appel of ['effacerStockage()', 'await oublierTout()', 'location.reload()']) assert.ok(corps.includes(appel), `effacerNavigateur() appelle ${appel}`);
  assert.ok(corps.indexOf('confirm(msg)') < corps.indexOf('effacerStockage()'), 'rien n\'est effacé avant la confirmation');
  assert.match(app, /\$\('#btn-confid-effacer'\)\.addEventListener\('click', async \(\) => \{[^}]*effacerNavigateur\(\)/);
});

test('Un second onglet est détecté à son ouverture et quand il écrit', () => {
  assert.equal(typeof store.surveillerOnglets, 'function');
  localStorage.journal.length = 0;
  store.surveillerOnglets();
  assert.equal((ecouteurs.storage || []).length, 1, 'un écouteur « storage » est posé');
  // Signal de présence : écrit puis retiré aussitôt, sans donnée du dossier.
  const [ecrit, retire] = localStorage.journal;
  assert.equal(ecrit[1], P + 'onglet');
  assert.match(ecrit[2], /^bonjour:[a-z0-9]+:\d+$/);
  assert.deepEqual(retire, ['del', P + 'onglet']);
  assert.equal(localStorage.getItem(P + 'onglet'), null);

  let notifications = 0;
  store.abonner(() => { notifications++; });
  assert.equal(store.store.autreOnglet, null);
  // Un autre onglet s'ouvre : celui-ci le sait, et lui répond.
  localStorage.journal.length = 0;
  ecouteurs.storage[0]({ storageArea: localStorage, key: P + 'onglet', newValue: 'bonjour:abc:1' });
  assert.equal(store.store.autreOnglet, 'ouvert');
  assert.match(localStorage.journal[0][2], /^present:/);
  // Il modifie la copie de travail.
  ecouteurs.storage[0]({ storageArea: localStorage, key: BROUILLON, newValue: '{}' });
  assert.equal(store.store.autreOnglet, 'modifie');
  // Il l'efface.
  ecouteurs.storage[0]({ storageArea: localStorage, key: BROUILLON, newValue: null });
  assert.equal(store.store.autreOnglet, 'efface');
  assert.ok(notifications >= 3, 'l\'écran est prévenu à chaque fois');
  // Un événement venu d'un autre stockage, ou d'une clé étrangère, est ignoré.
  store.oublierAutreOnglet();
  ecouteurs.storage[0]({ storageArea: sessionStorage, key: BROUILLON, newValue: '{}' });
  ecouteurs.storage[0]({ storageArea: localStorage, key: 'autre-appli:x', newValue: '1' });
  assert.equal(store.store.autreOnglet, null);
  // L'écran affiche un bandeau pour chacun des trois cas.
  const app = lire('js/app.js');
  for (const cas of ['modifie', 'efface', 'ouvert']) assert.ok(app.includes(`store.autreOnglet === '${cas}'`), `bandeau pour « ${cas} »`);
});

test('Mode « ne rien garder dans ce navigateur »', () => {
  store.choisirCopieNavigateur(true);
  store.changer();
  assert.ok(localStorage.getItem(BROUILLON));
  store.choisirCopieNavigateur(false);
  assert.equal(localStorage.getItem(BROUILLON), null, 'la copie de travail est effacée dès l\'activation');
  store.store.dossier.bien.adresse = '2 avenue du Bien';
  store.changer();
  store.remplacer(store.store.dossier);
  assert.equal(localStorage.getItem(BROUILLON), null, 'plus rien n\'est écrit ensuite');
  assert.deepEqual(localStorage.cles().filter((k) => k.startsWith(P)), [P + 'copie-navigateur'], 'seule la préférence elle-même reste');
  // Dans ce mode, le dossier des justificatifs n'est pas mémorisé non plus ; l'accès déjà mémorisé est effacé.
  assert.match(lire('js/vues/justificatifs.js'), /if \(copieNavigateur\(\)\) \{ try \{ await memoriserDossier\(h\); \}/);
  const app = lire('js/app.js');
  assert.match(app, /async function reglerCopie\(garder\)[\s\S]{0,400}await oublierTout\(\)/);
  // L'avertissement « ordinateur partagé » et le mode sont à portée de clic.
  const html = lire('app.html');
  for (const id of ['btn-confid', 'btn-menu-confid', 'dlg-confid', 'btn-confid-mode', 'btn-confid-effacer', 'etat-copie']) assert.ok(html.includes(`id="${id}"`), `app.html : #${id}`);
  assert.match(html, /copie de travail de votre dossier, non chiffrée/);
  assert.match(html, /Sur un ordinateur partagé ou prêté/);
  store.choisirCopieNavigateur(true);
});

test('Après rechargement, « modifié » et le nom du fichier sont retrouvés ; « ne rien garder » les efface', async () => {
  store.remplacer(store.normaliser({ format: 'lmnp-pas-a-pas', annee: 2026 }), { nomFichier: 'Mon dossier 2026.lmnp' });
  store.store.dossier.bien.nom = 'Camille Exemple';
  store.changer();
  const etat = JSON.parse(localStorage.getItem(P + 'etat'));
  assert.deepEqual(etat, { modifie: true, nomFichier: 'Mon dossier 2026.lmnp' });
  store.choisirCopieNavigateur(false);
  assert.equal(localStorage.getItem(P + 'etat'), null);
  store.choisirCopieNavigateur(true);
});
