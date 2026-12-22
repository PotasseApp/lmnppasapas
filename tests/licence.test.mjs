// Code de déblocage : référence du dossier, vérification hors ligne, verrouillage de la liasse.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reference, lireReference, afficherReference, nettoyerCode, verifierCode, venteActive, adressePaiement, LONGUEUR_MAX_CODE } from '../js/licence.js';
import { VENTE } from '../js/licence-cles.js';

const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const S1 = '12345678900011', S2 = '12345678900029';
const b64 = (o) => Buffer.from(o).toString('base64url');
const paire = async () => {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { prive: k.privateKey, publique: b64(await crypto.subtle.exportKey('raw', k.publicKey)) };
};
const signer = async (k, contenu, prefixe = 'LMNP1') => {
  const m = `${prefixe}.${b64(typeof contenu === 'string' ? contenu : JSON.stringify(contenu))}`;
  return `${m}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.prive, new TextEncoder().encode(m)))}`;
};
const K = await paire(), AUTRE = await paire();
const vente = { ouverte: true, mode: 'p', prix: 39, adresse: 'https://licence.exemple.fr', cles: [K.publique] };
const bon = async (x = {}) => ({ v: 1, m: 'p', a: 2026, e: await reference(S1, 2026), d: '2027-02-15', i: 'a1b2c3' , ...x });
const verif = (code, o = {}) => verifierCode(code, { siret: S1, annee: 2026, vente, ...o });

test('référence : stable, propre au SIRET et à l’année, espaces du SIRET ignorés', async () => {
  const r = await reference(S1, 2026);
  assert.match(r, /^[0-9A-HJKMNP-TV-Z]{16}$/);
  assert.equal(await reference('123 456 789 00011', 2026), r);
  assert.notEqual(await reference(S2, 2026), r);
  assert.notEqual(await reference(S1, 2027), r);
  for (const [s, a] of [['', 2026], ['123', 2026], [S1, 'x'], [S1, 1999], [null, null]]) assert.equal(await reference(s, a), '');
});

test('référence : une lettre fausse ou deux lettres voisines inversées sont vues', async () => {
  const r = await reference(S1, 2026);
  assert.equal(lireReference(afficherReference(r).toLowerCase()), r);
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  for (let i = 0; i < 16; i++) {
    for (const c of A) if (c !== r[i]) assert.equal(lireReference(r.slice(0, i) + c + r.slice(i + 1)), '', `lettre ${i}`);
    if (i < 15 && r[i] !== r[i + 1]) assert.equal(lireReference(r.slice(0, i) + r[i + 1] + r[i] + r.slice(i + 2)), '', `inversion ${i}`);
  }
  for (const x of ['', null, 'ABC', r + 'A', '<b>']) assert.equal(lireReference(x), '');
});

test('code valable : accepté, même recopié avec des retours à la ligne et des espaces', async () => {
  const c = await signer(K, await bon());
  assert.equal((await verif(c)).ok, true);
  assert.equal((await verif(` ${c.slice(0, 60)}\r\n${c.slice(60)} \n`)).ok, true);
  for (const x of [`Votre code : ${c}`, `${c}.`, `« ${c} »\n\nMerci`, `<${c}>`]) assert.equal((await verif(x)).ok, true, x.slice(0, 20));
});

test('codes refusés, chacun avec sa raison', async () => {
  const c = await signer(K, await bon());
  const cas = [
    ['', /Collez/], ['bonjour', /incomplet/], [c.slice(0, -1), /incomplet/],
    [await signer(AUTRE, await bon()), /pas reconnu/],
    [await signer(K, await bon({ a: 2025 })), /déclaration 2025/],
    [await signer(K, await bon({ e: await reference(S2, 2026) })), /autre SIRET/],
    [await signer(K, await bon({ m: 'e' })), /essai/],
    [await signer(K, await bon({ v: 2 })), /version plus récente/],
    [await signer(K, 'pas du JSON du tout, vraiment'), /version plus récente/],
    [await signer(K, await bon(), 'LMNP2'), /incomplet/],
  ];
  for (const [code, re] of cas) { const v = await verif(code); assert.equal(v.ok, false); assert.match(v.raison, re); }
  assert.match((await verif(c, { siret: '' })).raison, /SIRET à l'étape 1/);
  assert.match((await verif(c, { siret: S2 })).raison, /autre SIRET/);
  assert.match((await verif(c, { annee: 2027 })).raison, /2026/);
});

test('code dont un caractère du contenu ou de la signature est changé : jamais accepté', async () => {
  const c = await signer(K, await bon());
  for (let i = 6; i < c.length - 1; i += 3) {   // dernier caractère à part : ses bits de remplissage ne comptent pas
    if (c[i] === '.') continue;
    const x = c.slice(0, i) + (c[i] === 'A' ? 'B' : 'A') + c.slice(i + 1);
    assert.equal((await verif(x)).ok, false, `caractère ${i}`);
  }
});

test('contenus hostiles signés ou non : pas de plantage, texte seulement', async () => {
  for (const x of ['null', '[]', '1', '"x"', '{"v":1}', '{"v":1,"m":"p","a":"<img src=x onerror=alert(1)>","e":{}}', '{"__proto__":{"v":1,"m":"p","a":2026}}']) {
    const v = await verif(await signer(K, x.padEnd(20)));
    assert.equal(v.ok, false);
    assert.doesNotMatch(v.raison, /</);
  }
  assert.equal(nettoyerCode('x'.repeat(1e6)).length, LONGUEUR_MAX_CODE);
  assert.equal((await verif({}, {})).ok, false);
});

test('clé remplacée : l’ancienne n’est plus acceptée, deux clés peuvent se chevaucher', async () => {
  const ancien = await signer(K, await bon());
  assert.equal((await verif(ancien, { vente: { ...vente, cles: [AUTRE.publique] } })).ok, false);
  assert.equal((await verif(ancien, { vente: { ...vente, cles: [AUTRE.publique, K.publique] } })).ok, true);
  assert.equal((await verif(ancien, { vente: { ...vente, cles: ['', 'xx', '!!'] } })).ok, false);
});

test('réglage incomplet : la vente reste fermée et personne n’est bloqué', () => {
  assert.equal(venteActive(vente), true);
  for (const x of [{ ouverte: false }, { cles: [] }, { cles: null }, { cles: ['abc'] }, { cles: [K.publique, ''] }, { mode: 'x' }, { adresse: '' }, { adresse: 'http://licence.exemple.fr' }, { adresse: 'javascript:alert(1)' }]) assert.equal(venteActive({ ...vente, ...x }), false);
  assert.equal(adressePaiement(vente, 'A&B', 2026), 'https://licence.exemple.fr/payer.php?r=A%26B&a=2026');
});

test('version publiée : clés de production seulement, réglage complet si la vente est ouverte', () => {
  assert.equal(VENTE.mode, 'p', 'la version du dépôt ne doit jamais accepter les codes d’essai');
  if (VENTE.ouverte) assert.equal(venteActive(VENTE), true, 'vente ouverte mais réglage incomplet');
  assert.doesNotMatch(lire('js/licence-cles.js'), /PRIVATE KEY/);
});

test('dossier : le code est gardé dans le fichier, nettoyé à la lecture, retiré l’année suivante', async () => {
  const { dossierVide } = await import('../js/engine.js');
  const { normaliser, cheminModifiable } = await import('../js/store.js');
  const { construireAnneeSuivante } = await import('../js/annee.js');
  const d = dossierVide(2026);
  assert.equal(d.licence, '');
  d.licence = await signer(K, await bon());
  assert.equal(normaliser(JSON.parse(JSON.stringify(d))).licence, d.licence);
  for (const x of [null, 1, {}, ['LMNP1.a'], 'LMNP1.<b>', 'LMNP1.' + 'a'.repeat(700), 'autre']) assert.equal(normaliser({ ...JSON.parse(JSON.stringify(d)), licence: x }).licence, '');
  assert.equal(construireAnneeSuivante(d).licence, '');
  assert.equal(cheminModifiable('licence'), false);
});

test('aperçu : aucun montant caché ne reste dans la page, sauf le formulaire donné en exemple', async () => {
  const F = (await import('../js/vues/formulaires.js')).default;
  const { guideDepot } = await import('../js/depot.js');
  const { calculer, dossierVide } = await import('../js/engine.js');
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'EXEMPLE', siret: S1, courteDuree: 'non' });
  d.journal = [{ id: 'a', date: '2026-03-01', libelle: 'Loyers', categorie: 'loyers', montant: 17431 }, { id: 'b', date: '2026-03-02', libelle: 'Assurance', categorie: 'pno', montant: 1213 }];
  const resultat = calculer(d);
  const html = F.rendre({ dossier: d, resultat, acces: { ouvert: false }, blocDeblocage: () => '<!-- bloc -->' });
  const visibles = [...html.matchAll(/data-case="([^"]+)">([^<]*)</g)].filter((m) => m[2] !== '•••').map((m) => m[1]);
  assert.ok(visibles.length > 0 && visibles.every((c) => c.startsWith('2033-C:')), visibles.join());
  assert.doesNotMatch(html, /17[\s\u202f\u00a0]?431|1[\s\u202f\u00a0]?213|16[\s\u202f\u00a0]?218/);
  assert.match(html, /APERÇU/);
  assert.doesNotMatch(html, /formulairesToutImprimer/);
  assert.doesNotMatch(guideDepot(d, resultat, { masque: true }), /16[\s\u202f\u00a0]?218/);
  assert.match(guideDepot(d, resultat), /16[\s\u202f\u00a0]218/);
  const sansNumero = (h) => h.replace(/aide-titre-\d+/g, 'aide-titre');
  const ouvert = F.rendre({ dossier: d, resultat, acces: { ouvert: true } });
  assert.equal(sansNumero(ouvert), sansNumero(F.rendre({ dossier: d, resultat })), 'vente fermée ou code valable : rien ne change');
  assert.match(ouvert, /17[\s\u202f\u00a0]431/);
});

test('version d’essai : clé d’essai et codes d’essai seulement ; la publication normale garde la vente du dépôt', async () => {
  const { publier } = await import('../scripts/publier.mjs');
  const os = await import('node:os'), path = await import('node:path');
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'publier-'));
  try {
    publier({ sortie: path.join(T, 'normale') });
    assert.equal(fs.readFileSync(path.join(T, 'normale/js/licence-cles.js'), 'utf8'), lire('js/licence-cles.js'));
    const r = publier({ sortie: path.join(T, 'essai'), essai: K.publique, licence: 'https://essai.exemple.fr' });
    assert.ok(r.avertissements.some((a) => /VERSION D'ESSAI/.test(a)));
    const v = (await import(path.join(T, 'essai/js/licence-cles.js'))).VENTE;
    assert.equal(venteActive(v), true);
    assert.equal(v.mode, 'e');
    for (const x of [{ essai: 'x', licence: 'https://a.fr' }, { essai: K.publique, licence: '' }, { essai: K.publique, licence: "https://a.fr'});alert(1)//" }, { licence: 'https://a.fr' }, { essai: K.publique, licence: 'https://a.fr', domaine: 'lmnp-pas-a-pas.fr' }]) assert.throws(() => publier({ sortie: path.join(T, 'non'), ...x }));
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
});
