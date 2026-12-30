// Mot de passe facultatif du fichier .lmnp : illisible sans lui, refus net s'il est faux, aucune copie en clair.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const M = new Map();
globalThis.localStorage = { getItem: (k) => (M.has(k) ? M.get(k) : null), setItem: (k, v) => M.set(k, String(v)), removeItem: (k) => M.delete(k), key: (i) => [...M.keys()][i], get length() { return M.size; } };
const C = await import('../js/chiffre.js');
const S = await import('../js/store.js');
const { dossierVide } = await import('../js/engine.js');
const MDP = 'le chat dort dehors', fichier = (t) => ({ size: t.length, name: 'essai.lmnp', text: async () => t });
const secret = () => { const d = dossierVide(2026); d.bien.nom = 'EXEMPLE Camille'; d.bien.siret = '12345678900011'; return d; };
const repondre = (...r) => { const vus = []; S.surMotDePasse(async (e) => { vus.push(e); return r.length ? r.shift() : null; }); return vus; };

test('protégé : rien de lisible dans le fichier, et il se rouvre à l\'identique', async () => {
  const d = secret(); S.remplacer(d); await S.proteger(MDP);
  const t = await S.texteFichier();
  for (const x of ['EXEMPLE', 'Camille', '12345678900011', 'journal', MDP]) assert.ok(!t.includes(x), x);
  repondre(MDP);
  const r = await S.lireFichierDossier(fichier(t));
  assert.equal(r.dossier.bien.nom, 'EXEMPLE Camille');
  assert.ok(r.protege.cle && r.protege.cle.extractable === false, 'clé non exportable');
  assert.notEqual(await S.texteFichier(), t, 'un vecteur neuf à chaque enregistrement');
});

test('mauvais mot de passe : redemandé avec un message ; renoncer n\'ouvre rien et ne change pas le dossier affiché', async () => {
  S.remplacer(secret()); await S.proteger(MDP);
  const t = await S.texteFichier(), avant = S.store.dossier;
  let vus = repondre('faux mot de passe', MDP);
  await S.lireFichierDossier(fichier(t));
  assert.deepEqual([vus[0], /n'ouvre pas/.test(vus[1])], ['', true]);
  repondre(null);
  await assert.rejects(() => S.ouvrirDepuisFichier(fichier(t)), /annulée/);
  assert.equal(S.store.dossier, avant);
});

test('fichier modifié, abîmé ou piégé : refusé, sans calcul démesuré', async () => {
  const coffre = await C.creerCoffre(MDP), o = JSON.parse(await C.chiffrer('{"a":1}', coffre));
  assert.equal((await C.dechiffrer(o, MDP)).texte, '{"a":1}');
  const change = (x) => ({ ...o, ...x }), autre = (b) => (b[5] === 'A' ? b.slice(0, 5) + 'B' + b.slice(6) : b.slice(0, 5) + 'A' + b.slice(6));
  await assert.rejects(() => C.dechiffrer(change({ donnees: autre(o.donnees) }), MDP), C.MotDePasseRefuse);
  await assert.rejects(() => C.dechiffrer(change({ vecteur: autre(o.vecteur) }), MDP), C.MotDePasseRefuse);
  await assert.rejects(() => C.dechiffrer(change({ tours: o.tours + 1 }), MDP), C.MotDePasseRefuse, 'en-tête signé');
  for (const x of [{ tours: 1 }, { tours: 1e12 }, { tours: '600000' }, { sel: 'AA==' }, { sel: null }, { vecteur: '<b>' }, { donnees: {} }, { version: 0 }]) await assert.rejects(() => C.dechiffrer(change(x), MDP), /abîmé/, JSON.stringify(x));
  await assert.rejects(() => C.dechiffrer(change({ version: 2 }), MDP), /plus récente/);
});

test('un dossier protégé ne laisse aucune copie en clair dans le navigateur', async () => {
  const lisible = () => [...M.values()].join().includes('EXEMPLE');
  S.choisirCopieNavigateur(true);
  S.remplacer(secret());
  assert.ok(lisible(), 'sans mot de passe : la copie de travail choisie');
  await S.proteger(MDP);
  assert.ok(!lisible() && !S.copieNavigateur());
  S.modifier('bien.prenom', 'Zoé'); S.ecrireCopie();
  assert.equal([...M.keys()].filter((k) => /brouillon|etat/.test(k)).length, 0);
  const t = await S.texteFichier();
  S.remplacer(dossierVide(2026));
  assert.ok(!S.estProtege(), 'un autre dossier ne reprend pas le mot de passe');
  repondre(MDP); await S.ouvrirDepuisFichier(fichier(t));
  assert.ok(S.estProtege() && !lisible() && S.store.modifie === false);
  await S.proteger(null);
  assert.ok((await S.texteFichier()).includes('Zoé') && S.copieNavigateur(), 'mot de passe retiré : fichier lisible, copie de nouveau permise');
});

test('choix du mot de passe : longueur, confirmation, évidences', () => {
  assert.match(C.critiquer('court', 'court'), /10 caractères/);
  assert.match(C.critiquer('aaaaaaaaaaaa', 'aaaaaaaaaaaa'), /deviner/);
  assert.match(C.critiquer(MDP, MDP + ' '), /pas les mêmes/);
  assert.equal(C.critiquer(MDP, MDP), '');
});

test('accents : le même mot de passe tapé sur Mac ou sur Windows ouvre le fichier', async () => {
  const o = JSON.parse(await C.chiffrer('x', await C.creerCoffre('été à la plage'.normalize('NFD'))));
  assert.equal((await C.dechiffrer(o, 'été à la plage'.normalize('NFC'))).texte, 'x');
});

test('année suivante : le nouveau fichier garde le mot de passe du dossier ouvert', () => {
  const s = fs.readFileSync(new URL('../js/vues/annee.js', import.meta.url), 'utf8');
  assert.ok(!/JSON\.stringify/.test(s), 'pas d\'écriture en clair hors de texteFichier()');
  assert.equal((s.match(/await texteFichier\(dossier\)/g) || []).length, 2);
});

test('Nom d\'une copie téléchargée : jour et heure, une seule fois', () => {
  const q = new Date(2026, 11, 30, 20, 5);
  for (const n of ['LMNP-A-2026.lmnp', 'LMNP-A-2026 (2).lmnp', 'LMNP-A-2026 2026-12-29 09h30.lmnp', 'LMNP-A-2026 2026-12-29 09h30 (1).lmnp', 'LMNP-A-2026']) assert.equal(S.nomCopie(n, q), 'LMNP-A-2026 2026-12-30 20h05.lmnp', n);
});
