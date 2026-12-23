// Code de déblocage : référence du dossier, vérification hors ligne, verrouillage de la liasse.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reference, lireReference, afficherReference, nettoyerCode, lireCodes, MAX_CODES, verifierCode, venteActive, estPayant, adressePaiement, LONGUEUR_MAX_CODE } from '../js/licence.js';
import { prixDuJour, phraseLancement, dateLongue } from '../js/prix.js';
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
const vente = { ouverte: true, mode: 'p', produits: { declaration: { nom: 'Déclaration', prix: 39 }, quittances: { nom: 'Option Quittances', prix: 12 } }, adresse: 'https://licence.exemple.fr', cles: [K.publique] };
const bon = async (x = {}) => ({ v: 1, m: 'p', a: 2026, e: await reference(S1, 2026), p: ['declaration'], d: '2027-02-15', i: 'a1b2c3', ...x });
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

test('mail entier collé : tous les codes sont lus, une seule fois chacun', () => {
  const c = (x) => `LMNP1.${x.repeat(40)}.${x.repeat(86)}`;
  assert.deepEqual(lireCodes(`Bonjour,\n\nVoici votre code LMNP 2026 : Déclaration :\n\n${c('a')}\n\nVoici votre code LMNP 2026 : Option Quittances :\n\n${c('b')}\n\n${c('a')}\nMerci`), [c('a'), c('b')]);
  assert.deepEqual(lireCodes('bonjour'), ['bonjour']);
  assert.equal(lireCodes(null)[0], '');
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
  const id = JSON.parse(Buffer.from(ancien.split('.')[1], 'base64url')).i;
  if (id) assert.match((await verif(ancien, { vente: { ...vente, annules: [id] } })).raison, /annulé/);
  // Signé par nous mais inutilisable ici (autre année, produit retiré de la vente) : reconnu, donc gardé dans le dossier.
  assert.equal((await verif(ancien, { vente: { ...vente, produits: { autre: { nom: 'x', prix: 1 } } } })).authentique, true);
  assert.equal((await verif(ancien, { annee: 2025 })).authentique, true);
  assert.notEqual((await verif(ancien, { vente: { ...vente, cles: [AUTRE.publique] } })).authentique, true);
});

test('réglage incomplet : la vente reste fermée et personne n’est bloqué', () => {
  assert.equal(venteActive(vente), true);
  for (const x of [{ ouverte: false }, { cles: [] }, { cles: null }, { cles: ['abc'] }, { cles: [K.publique, ''] }, { mode: 'x' }, { produits: null }, { produits: {} }, { produits: { declaration: { nom: 'x', prix: 0 } } }, { adresse: '' }, { adresse: 'http://licence.exemple.fr' }, { adresse: 'javascript:alert(1)' }]) assert.equal(venteActive({ ...vente, ...x }), false);
  assert.equal(adressePaiement(vente, 'A&B', 2026), 'https://licence.exemple.fr/payer.php?r=A%26B&a=2026&p=declaration');
  assert.match(adressePaiement(vente, 'A', 2026, 'quittances'), /&p=quittances$/);
});

test('version publiée : clés de production seulement, réglage complet si la vente est ouverte', () => {
  assert.equal(VENTE.mode, 'p', 'la version du dépôt ne doit jamais accepter les codes d’essai');
  if (VENTE.ouverte) assert.equal(venteActive(VENTE), true, 'vente ouverte mais réglage incomplet');
  assert.doesNotMatch(lire('js/licence-cles.js'), /PRIVATE KEY/);
});

test('liste des codes annulés : identifiants seulement, jamais une donnée d’acheteur', async () => {
  const { VENTE } = await import('../js/licence-cles.js');
  assert.ok(Array.isArray(VENTE.annules) && VENTE.annules.every((x) => /^[a-f0-9]{12}$/.test(x)));
});

test('un code ouvre ce qu’il porte, rien de plus ; un produit hors catalogue est gratuit', async () => {
  assert.deepEqual((await verif(await signer(K, await bon()))).produits, ['declaration']);
  assert.deepEqual((await verif(await signer(K, await bon({ p: ['quittances', 'declaration', 'inconnu', 3, '__proto__', 'toString'] })))).produits, ['quittances', 'declaration']);
  for (const p of [undefined, null, [], 'declaration', ['inconnu'], ['constructor'], {}]) assert.equal((await verif(await signer(K, await bon({ p })))).ok, false, JSON.stringify(p));
  assert.equal(estPayant(vente, 'quittances'), true);
  assert.equal(estPayant(vente, 'autre'), false);
  assert.equal(estPayant(vente, 'toString'), false);
  assert.equal(estPayant({ ...vente, produits: { declaration: vente.produits.declaration } }, 'quittances'), false);
  assert.equal(estPayant({ ...vente, ouverte: false }, 'declaration'), false);
});

test('mêmes produits, mêmes prix et même offre de lancement dans l’appli et dans les réglages du serveur', () => {
  const php = lire('serveur/licence/config.exemple.php');
  const serveur = Object.fromEntries([...php.matchAll(/^ {8}'([a-z]+)'\s+=> \['nom' => '([^']+)', 'centimes' => (\d+)(?:, 'lancement' => \['centimes' => (\d+), 'jusquau' => '([\d-]+)'\])?(?:, 'annees' => (\[[\d, ]+\]))?/gm)]
    .map((m) => [m[1], { nom: m[2], prix: Number(m[3]) / 100, ...(m[4] ? { lancement: { prix: Number(m[4]) / 100, jusquau: m[5] } } : {}), ...(m[6] ? { annees: JSON.parse(m[6]) } : {}) }]));
  assert.deepEqual(serveur, JSON.parse(JSON.stringify(VENTE.produits)));
});

test('offre de lancement : jusqu’au soir de la date, heure de Paris, puis le prix normal', () => {
  const P = { nom: 'D', prix: 45, lancement: { prix: 39, jusquau: '2027-03-31' } };
  assert.equal(prixDuJour(P, new Date('2027-03-31T21:59:59Z')), 39);   // 23 h 59 à Paris
  assert.equal(prixDuJour(P, new Date('2027-03-31T22:00:00Z')), 45);   // minuit
  assert.equal(phraseLancement(P, new Date('2027-01-01T12:00:00Z')), "Offre de lancement jusqu'au 31 mars 2027, puis 45 €.");
  assert.equal(phraseLancement(P, new Date('2027-04-01T12:00:00Z')), '');
  assert.equal(prixDuJour({ nom: 'D', prix: 45 }), 45);
  // Réglage illisible : jamais un prix inventé, et la vente ne s'ouvre pas.
  for (const lancement of [{}, { prix: 39 }, { prix: 50, jusquau: '2027-03-31' }, { prix: 0, jusquau: '2027-03-31' }, { prix: 39, jusquau: '31/03/2027' }, null]) {
    assert.equal(prixDuJour({ ...P, lancement }, new Date('2027-01-01T12:00:00Z')), 45, JSON.stringify(lancement));
    assert.equal(venteActive({ ...vente, produits: { declaration: { ...P, lancement } } }), false, JSON.stringify(lancement));
  }
  assert.equal(venteActive({ ...vente, produits: { declaration: P } }), true);
});

test('les pages du site citent les prix et la date de js/licence-cles.js, sans prix barré', () => {
  const D = VENTE.produits.declaration, fin = dateLongue(D.lancement.jusquau);
  for (const f of ['index.html', 'faq.html', 'en-savoir-plus.html', 'conditions.html']) {
    const t = lire(f).replace(/&nbsp;/g, ' ');
    for (const x of [`${D.prix} €`, `${D.lancement.prix} €`, fin]) assert.ok(t.includes(x), `${f} : ${x}`);
    assert.ok(!/<(s|del|strike)\b|12 €|option quittances/i.test(t), f);
  }
  assert.match(lire('index.html').replace(/&nbsp;/g, ' '), new RegExp(`data-apres="${D.prix} €">${D.lancement.prix} €<`));
});

test('dossier : les codes sont gardés dans le fichier, nettoyés à la lecture, retirés l’année suivante', async () => {
  const { dossierVide } = await import('../js/engine.js');
  const { normaliser, cheminModifiable } = await import('../js/store.js');
  const { construireAnneeSuivante } = await import('../js/annee.js');
  const d = dossierVide(2026);
  assert.deepEqual(d.licences, []);
  const a = await signer(K, await bon()), b = await signer(K, await bon({ p: ['quittances'] }));
  const relu = (licences) => normaliser({ ...JSON.parse(JSON.stringify(d)), licences }).licences;
  assert.deepEqual(relu([a, b, a]), [a, b]);
  for (const x of [null, 1, {}, a, ['LMNP1.<b>'], ['LMNP1.' + 'a'.repeat(700)], ['autre', 3, null, {}]]) assert.deepEqual(relu(x), []);
  assert.equal(relu(Array.from({ length: 50 }, (_, i) => 'LMNP1.a' + i)).length, MAX_CODES);
  d.licences = [a];
  assert.deepEqual(construireAnneeSuivante(d).licences, []);
  for (const c of ['licences', 'licences.0', 'licences.length']) assert.equal(cheminModifiable(c), false);
});

test('écran Quittances : sans l’option, aucun accès ; avec elle, tout s’ouvre', async () => {
  const Q = (await import('../js/vues/quittances.js')).default;
  const { dossierVide } = await import('../js/engine.js');
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'EXEMPLE', domicile: 'a', adresse: 'b' });
  d.gestion.locNom = 'Alex';
  d.journal = [{ id: 'a', date: '2026-01-05', libelle: 'Loyer', categorie: 'loyers', montant: 650 }];
  d.quittances = [{ id: 'q', mois: '2026-02', loyer: 650, charges: 0, paiement: '2026-02-05', emise: '2026-02-05', lignes: [] }];
  const vue = (quittances) => { Q.reinitialiser(); return Q.rendre({ dossier: d, store: { destinataire: {} }, acces: { quittances }, blocDeblocage: (p) => `<!-- bloc ${p} -->` }); };
  const ferme = vue(false), ouvert = vue(true);
  assert.match(ferme, /bloc quittances/);
  // La carte « Locataire et bail » reste : elle sert aussi aux loyers, pas seulement aux quittances.
  assert.match(ferme, /id="carte-bail"/);
  assert.doesNotMatch(ferme.replace(/<details[^]*<\/details>/, ''), /form-quittance|data-action=|EXEMPLE|Alex|650/, 'ni bouton, ni donnée');
  assert.match(ferme, /1 quittance déjà validée reste dans votre dossier/);
  // Un bouton resté à l'écran, ou un formulaire envoyé par script, ne fait rien de plus que réafficher la page.
  const avant = JSON.stringify(d);
  let rendus = 0;
  const ctx = { dossier: d, store: { destinataire: {} }, acces: { quittances: false }, rendre: () => { rendus++; }, changer: () => assert.fail('rien à changer'), toast: () => assert.fail('rien à dire') };
  for (const f of Object.values(Q.actions)) await f({ dataset: { q: 'q', mois: '2026-01' } }, ctx);
  assert.equal(Q.onSubmit({ id: 'form-quittance' }, ctx), true);
  assert.equal(rendus, Object.keys(Q.actions).length + 1);
  assert.equal(JSON.stringify(d), avant);
  assert.doesNotMatch(ouvert, /bloc quittances/);
  assert.match(ouvert, /q-recu/);
  assert.match(ouvert, /data-action="q-envoyer"/);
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
