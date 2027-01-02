// Ouvrier (« worker ») de la lecture des photos : Tesseract (lib/ocr), dans un fil à part pour ne pas figer l'écran. Lancé par js/lecture-image.js.
// Il ne reçoit qu'une image en gris et ne rend que des mots. Il ne charge que des fichiers de ce site (lib/ocr, js/image-ocr.js) ; il n'envoie rien.
// Script classique, pas un module : le moteur se charge par importScripts. Seul fichier du site autorisé à exécuter du WebAssembly (voir SECURITY.md).
const BASE = new URL('../lib/ocr/', self.location.href).href;
// Module minuscule qui contient une instruction SIMD : s'il n'est pas valide, le moteur sans SIMD (plus lent) prend le relais.
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
let pret = null;

async function octets(nom) {
  const r = await fetch(BASE + nom, { credentials: 'same-origin' });
  if (!r.ok) throw new Error(`${nom} : ${r.status}`);
  return r;
}

async function demarrer() {
  const nom = WebAssembly.validate(SIMD) ? 'tesseract-core-simd-lstm' : 'tesseract-core-lstm';
  const [outils, wasm, donnees] = await Promise.all([
    import('./image-ocr.js'),
    octets(`${nom}.wasm`).then((r) => r.arrayBuffer()),
    octets('fra-best-int.bin').then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
  ]);
  importScripts(`${BASE}${nom}.js`);
  const M = await self.TesseractCore({ wasmBinary: wasm, print() {}, printErr() {}, TesseractProgress() {} });
  M.FS.writeFile('fra.traineddata', new Uint8Array(donnees));
  const api = new M.TessBaseAPI();
  if (api.Init(null, 'fra', 1)) throw new Error('données illisibles');
  const entete = new TextEncoder();
  // mode : 3 (Tesseract découpe la page en blocs) ou 6 (un seul bloc, rangée par rangée).
  const lire = ({ g, l, h }, mode) => {
    const e = entete.encode(`P5\n${l} ${h}\n255\n`), o = new Uint8Array(e.length + g.length);
    o.set(e); o.set(g, e.length);
    M.FS.writeFile('/input', o);
    api.SetVariable('tessedit_pageseg_mode', String(mode));
    if (api.SetImageFile(1, 0) === 1) throw new Error('image refusée');
    api.SetSourceResolution(200);
    api.Recognize(null);
    const L = outils.lignesDeHocr(api.GetHOCRText(0));
    api.Clear();
    M.FS.writeFile('/input', new Uint8Array(0));
    return L;
  };
  return (image, dire) => outils.lirePage(image, lire, dire);
}

self.onmessage = async ({ data: { id, g, l, h } }) => {
  try {
    pret ||= demarrer();
    const lire = await pret;
    self.postMessage({ id, part: 0.05 });
    self.postMessage({ id, fini: true, ...lire({ g: new Uint8Array(g), l, h }, (part) => self.postMessage({ id, part })) });
  } catch (e) { pret = null; self.postMessage({ id, fini: true, erreur: String(e?.message || e) }); }
};
