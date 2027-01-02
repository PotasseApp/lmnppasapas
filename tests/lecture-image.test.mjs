// Lecture des photos et des PDF scannés (js/lecture-image.js, js/image-ocr.js, lib/ocr) : parties pures, fichiers copiés, droits donnés au fil à part.
// La lecture elle-même (Tesseract dans un vrai navigateur) : tests/navigateur_ocr.py. Données inventées.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as I from '../js/image-ocr.js';
import { lireImage, lirePdfScanne, arreterOcr, natureImage, pagesAVoir } from '../js/lecture-image.js';
import { texteDepuisItems } from '../js/lecture-pdf.js';
import { indices } from '../js/a-traiter.js';

const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const octets = (...t) => new Uint8Array(t.flatMap((x) => (typeof x === 'string' ? [...x].map((c) => c.charCodeAt(0)) : [x])));

/** Fausse page : des rangées de petits rectangles (des « lettres »), sur du papier blanc. */
function page(l = 900, h = 1200, { fond = 255, encre = 20, marge = 90 } = {}) {
  const g = new Uint8Array(l * h).fill(fond);
  for (let y = marge; y < h - marge; y += 34) for (let x = marge + (y * 7) % 13, k = y % 5; x < l - marge - (y % 5) * 60; x += 14, k++) if (k % 6) for (let b = y; b < y + 14; b++) g.fill(encre, b * l + x, b * l + x + 8);
  return { g, l, h };
}
const sens = (im) => I.sensDuTexte(I.lettres(im));

test('image : quart de tour, rotation, agrandissement', () => {
  const im = page(300, 400);
  const r = I.quartDeTour(im, 1);
  assert.deepEqual([r.l, r.h], [400, 300]);
  assert.equal(r.g[90 * 400 + (400 - 1 - 90)], im.g[90 * 300 + 90], 'le coin du haut à gauche passe en haut à droite');
  assert.deepEqual(I.quartDeTour(I.quartDeTour(im, 1), 3).g, im.g);
  assert.deepEqual(I.quartDeTour(I.quartDeTour(im, 2), 2).g, im.g);
  assert.equal(I.tourner(im, 0), im);
  const a = I.agrandir(im, 2);
  assert.deepEqual([a.l, a.h], [600, 800]);
});

test('page penchée ou prise de travers : le sens de l’écriture est retrouvé', () => {
  assert.ok(Math.abs(sens(page()).degres) <= 0.2);
  for (const d of [-7, -2.5, 4, 8]) { const s = sens(I.tourner(page(), d)); assert.equal(s.debout, false); assert.ok(Math.abs(s.degres + d) <= 0.3, `${d} → ${s.degres}`); }
  const s = sens(I.quartDeTour(I.tourner(page(), 3), 1));
  assert.equal(s.debout, true);
  assert.deepEqual(I.sensDuTexte([]), { debout: false, degres: 0, corps: 0, net: 0 }, 'page vide : rien à tourner');
});

test('ombre, photo sombre, encre pâle : redevenues du noir sur blanc ; la table autour de la feuille est effacée', () => {
  const im = page(), g = im.g.slice();
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.l; x++) g[y * im.l + x] *= x > 450 ? 0.3 : 0.9;   // ombre à bord net
  const e = I.egaliser({ ...im, g });
  for (const [x, y] of [[40, 40], [860, 40], [440, 590], [462, 20]]) assert.ok(e.g[y * im.l + x] > 235, `papier blanc en ${x},${y}`);
  assert.ok(e.g[(90 + 7) * im.l + 90 + (90 * 7) % 13 + 14 * 31 + 4] < 90, 'encre noire dans l’ombre');
  const p = I.renforcer(page(900, 1200, { encre: 190 }));
  assert.ok(Math.min(...p.g.subarray(90 * 900, 110 * 900)) < 110, 'encre pâle renforcée');
  // Feuille au milieu d'une table à rayures.
  const L = 1200, H = 1500, t = new Uint8Array(L * H);
  for (let y = 0; y < H; y++) t.fill(y % 7 < 3 ? 90 : 170, y * L, (y + 1) * L);
  for (let y = 0; y < 1200; y++) t.set(im.g.subarray(y * 900, (y + 1) * 900), (y + 150) * L + 150);
  const f = I.isolerFeuille({ g: t, l: L, h: H });
  assert.ok([[30, 700], [1180, 700], [600, 40], [600, 1480]].every(([x, y]) => f.g[y * L + x] === 255), 'table effacée');
  assert.equal(f.g[(150 + 97) * L + 150 + 110], im.g[97 * 900 + 110], 'feuille intacte');
});

// ---------------------------------------------------------------- mots lus

const mot = (s, x0, c = 95, l = s.length * 10) => ({ s, x0, x1: x0 + l, c });
const ligne = (base, mots, pente = 0) => ({ x0: mots[0].x0, x1: mots.at(-1).x1, base, pente, h: 20, mots });
const texte = (L, l = 1000, h = 1400) => I.decoller(texteDepuisItems([I.itemsDeLignes(L, l, h)]));

test('hOCR de Tesseract : mots, confiance et ligne d’écriture ; lignes verticales écartées ; rien n’est interprété comme du HTML', () => {
  const h = `<div class='ocr_page'><span class='ocr_line' id='line_1_1' title="bbox 100 200 400 230; baseline 0.01 -5; x_size 30; x_descenders 6"><span class='ocrx_word' id='w1' title='bbox 100 200 200 225; x_wconf 96'>Total</span> <span class='ocrx_word' id='w2' title='bbox 220 200 400 226; x_wconf 71'><strong>A&amp;B&lt;b&gt;</strong></span></span>
   <span class='ocr_line' id='line_1_2' title="bbox 10 300 30 700; baseline 0 0; x_size 20"><span class='ocrx_word' id='w3' title='bbox 10 300 30 700; x_wconf 90'>marge</span></span></div>`;
  const L = I.lignesDeHocr(h);
  assert.equal(L.length, 1);
  assert.deepEqual(L[0].mots.map((m) => [m.s, m.c]), [['Total', 96], ['A&B<b>', 71]]);
  assert.equal(L[0].base, 225);
  assert.deepEqual(I.lignesDeHocr(''), []);
});

test('libellé à gauche et montant à droite sur la même ligne de texte, même si la page penche ou s’ouvre en éventail', () => {
  for (const pente of [() => 0, () => 0.03, (x, y) => 0.03 * (y / 700 - 1), (x) => 0.04 * (x / 500 - 1)]) {
    const L = [], y = (x, y0) => { let v = y0; for (let k = 0; k < x; k += 10) v += pente(k, y0) * 10; return v; };
    for (let k = 0; k < 20; k++) {
      const y0 = 200 + k * 34;
      L.push(ligne(y(50, y0), [mot(`Libellé${k}`, 50), mot('assez', 150), mot('long', 220)], pente(160, y0)), ligne(y(850, y0), [mot(`${k}0,50`, 850), mot('€', 920)], pente(890, y0)));
      if (k % 3 === 0) L.push(ligne(y(480, y0), [mot('à', 480), mot('l’unité', 500), mot('environ', 580)], pente(570, y0)));   // les lignes du milieu disent comment la page se bombe
    }
    assert.deepEqual(texte(L).split('\n').map((t) => t.replace(/ {3}/g, ' | ')), Array.from({ length: 20 }, (_, k) => `Libellé${k} assez long | ${k % 3 ? '' : 'à l’unité environ | '}${k}0,50 €`));
  }
});

test('deux lectures réunies : d’accord, c’est « relu » ; sinon la plus nette l’emporte et rien n’est « relu »', () => {
  const A = [ligne(100, [mot('Total', 50), mot('HT', 110), mot('1', 700), mot('443,30', 720), mot('€', 790)]), ligne(140, [mot('Total', 50), mot('TTC', 110), mot('158763', 700, 60), mot('€', 790)])];
  const B = [ligne(101, [mot('Total', 50), mot('HT', 110), mot('1443,30€', 700, 96, 100)]), ligne(141, [mot('Total', 50), mot('TTC', 110), mot('1587,63', 700, 70), mot('€', 790)]), ligne(180, [mot('Payé', 50), mot('le', 100), mot('04/03/2026', 140)]), ligne(300, [mot('~~', 50, 20), mot('x', 90, 30)])];
  const F = I.fusionner(A, B), t = texte(F);
  assert.match(t, /Total HT {3}1 ?443,30 ?€/);
  assert.match(t, /Total TTC {3}1587,63 €/);
  assert.match(t, /Payé le 04\/03\/2026/, 'vu par la deuxième lecture seulement : gardé');
  assert.ok(!/~/.test(t), 'le grain de la table est écarté');
  assert.deepEqual(I.montantsRelus(F), [144330], 'le montant sur lequel les lectures diffèrent n’est pas « relu »');
  assert.equal(indices('IMG_1234.jpg', t, 2026).montants[0].valeur, 1587.63);
  assert.deepEqual(I.montantsRelus([ligne(0, [{ ...mot('12,50', 0, 70), relu: true }])]), [], 'relu, mais pas net');
  assert.deepEqual(I.montantsRelus([ligne(0, [{ ...mot('1', 0), relu: true }, { ...mot('234,56', 20), relu: true }])]).sort(), [123456, 23456]);
});

test('mots collés par la lecture : l’espace est remis, les chiffres et les vrais mots ne changent pas', () => {
  assert.equal(I.decoller('Sommeà payer   1058,00 €\nFacturedu 21/10/2026\nNet à payerTTC\nle21/10/2026'), 'Somme à payer   1058,00 €\nFacture du 21/10/2026\nNet à payer TTC\nle 21/10/2026');
  for (const t of ['Déjà payé, voilà', 'Totale', 'le total dû', 'Datel', '1 234,56 €', 'Loyers', 'Montant dû']) assert.equal(I.decoller(t), t);
});

test('lirePage : une page tête en bas est retournée, puis relue', () => {
  const im = page(), tours = [], bonne = [ligne(100, 'Facture du plombier Exemple avec plusieurs mots bien lus 120,50'.split(' ').map((s, k) => mot(s, 40 + k * 90)))];
  const r = I.lirePage(I.quartDeTour(im, 2), (x, mode) => { tours.push(mode); return tours.length > 1 ? bonne : [ligne(0, [mot('azjh', 0, 20)])]; }, undefined, () => 0);
  assert.deepEqual(tours, [3, 3, 6]);
  assert.deepEqual(I.montantsRelus(r.lignes), [12050]);
});

// ---------------------------------------------------------------- fichiers, et lecture sans navigateur

test('nature d’un fichier, d’après son contenu', () => {
  for (const [o, n] of [[octets(0xff, 0xd8, 0xff, 0xe0), 'jpeg'], [octets(0x89, 'PNG'), 'png'], [octets('RIFF1234WEBPVP8 '), 'webp'], [octets(0, 0, 0, 24, 'ftypheic'), 'heic'], [octets(0, 0, 0, 24, 'ftypmif1'), 'heic'], [octets(0, 0, 0, 24, 'ftypavif'), 'avif'], [octets(0, 0, 0, 24, 'ftypisom'), ''], [octets('%PDF-1.7'), 'pdf'], [octets('<svg xmlns='), ''], [octets(), '']]) assert.equal(natureImage(o), n);
  assert.deepEqual([1, 2, 3, 4, 9].map(pagesAVoir), [[1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 9]]);
});

test('lireImage ne lève jamais d’erreur, même sans navigateur', async () => {
  const etat = async (...o) => (await lireImage(new Blob([octets(...o)]))).etat;
  assert.equal(await etat('du texte'), 'illisible');
  assert.equal(await etat(0, 0, 0, 24, 'ftypheic', 0, 0, 0, 0), 'pas_lisible_ici');
  assert.equal(await etat(0xff, 0xd8, 0xff), 'illisible');
  assert.equal((await lireImage(null)).etat, 'panne');
  assert.equal((await lirePdfScanne(null)).etat, 'panne');
  const r = lireImage(new Blob([octets('x')]));
  arreterOcr();
  assert.deepEqual(await r, { texte: '', confiance: 0, etat: 'panne', relus: [], arrete: true });
});

test('lib/ocr : copies exactes des versions vérifiées, avec leurs licences', () => {
  const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(new URL(`../lib/ocr/${f}`, import.meta.url))).digest('hex');
  const ATTENDU = {
    'LICENSE.txt': 'c6596eb7be8581c18be736c846fb9173b69eccf6ef94c5135893ec56bd92ba08',
    'fra-best-int.bin': 'd611139672b3752c7097e671e4a1d9209dfd37f2aeb081ef6487fba3351e9255',
    'tesseract-core-lstm.js': '6510efc4e8b45c5465df30679b9911ffe0071cd2ee982fa064e6f5136ef2de85',
    'tesseract-core-lstm.wasm': '66b17df6e20c5329a17ffa9c202a47eaa3e32500b253d4c7f38e7f2bc01457c3',
    'tesseract-core-simd-lstm.js': 'e48e2f02ddae3716c8dd24bf41cd290d4efa96892d689cdc4013c2545d63f469',
    'tesseract-core-simd-lstm.wasm': '34e8d50cac216427d86bf397d610fdd9f49492539bbcdfbfccc4eda20c810bea',
  };
  for (const [f, h] of Object.entries(ATTENDU)) assert.equal(sha(f), h, f);
  assert.deepEqual(fs.readdirSync(new URL('../lib/ocr/', import.meta.url)).sort(), [...Object.keys(ATTENDU), 'LICENCES-TIERCES.txt'].sort());
  assert.match(lire('lib/ocr/LICENSE.txt'), /Apache License/);
  for (const n of ['Leptonica', 'Independent JPEG Group', 'libpng', 'zlib', 'libtiff', 'Apache 2.0']) assert.ok(lire('lib/ocr/LICENCES-TIERCES.txt').includes(n), n);
  for (const f of ['js/ocr-ouvrier.js', 'js/lecture-image.js', 'js/image-ocr.js']) assert.ok(!/https?:|\/\/cdn|blob:/.test(lire(f).replace(/^\s*\/\/.*$/gm, '')), `${f} : aucune adresse extérieure`);
});

test('WebAssembly : permis au seul fil de lecture des photos, qui n’a droit à rien d’autre que ses fichiers', () => {
  const POLITIQUE = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'";
  const h = lire('deploiement/htaccess.modele').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  assert.deepEqual([...h.matchAll(/<Files "([^"]+)">\s*Header always set Content-Security-Policy "([^"]+)"\s*<\/Files>/g)].map((m) => [m[1], m[2]]), [['ocr-ouvrier.js', POLITIQUE]]);
  assert.equal(h.split('wasm-unsafe-eval').length, 2, 'un seul endroit');
  assert.match(h, /AddType application\/wasm \.wasm/);
  const ps1 = lire('outils/serveur.ps1');
  assert.ok(ps1.includes(`-eq 'ocr-ouvrier.js') { $rep.Headers.Set('Content-Security-Policy', "${POLITIQUE}") }`), 'le lanceur Windows envoie la même');
  for (const p of fs.readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html'))) assert.ok(!/unsafe/.test(lire(p)), `${p} : aucun droit en plus`);
});

test('lecteur de photos publié, mais gardé hors ligne seulement après la première photo', async () => {
  const { fichiersDuServiceWorker, EN_PLUS } = await import('../scripts/publier.mjs');
  const debut = fichiersDuServiceWorker(), sw = lire('sw.js'), demande = (sw.match(/const A_LA_DEMANDE = \[(.*?)\];/) || [])[1];
  for (const f of ['js/lecture-image.js', 'js/image-ocr.js', 'js/ocr-ouvrier.js']) assert.ok(debut.includes(f), f);
  for (const f of ['lib/ocr', 'lib/pdfjs']) for (const x of fs.readdirSync(new URL(`../${f}/`, import.meta.url))) {
    assert.ok(EN_PLUS.includes(`${f}/${x}`), `${f}/${x} : publié`);
    assert.ok(!debut.includes(`${f}/${x}`), `${f}/${x} : pas au démarrage`);
    if (!x.endsWith('.txt')) assert.ok(demande.includes(`'./${f}/${x}'`), `${f}/${x} : gardé après sa première utilisation`);
  }
});
