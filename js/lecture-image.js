// Lit le texte d'une photo de facture, ou d'un PDF scanné (reconnaissance de caractères : Tesseract, lib/ocr).
// Tout se passe dans ce navigateur, même sans Internet après la première fois ; rien n'est envoyé. Chargé seulement à la première photo.
// Une lecture de photo se trompe parfois d'un chiffre sans que rien ne le montre : ce qu'elle dit n'est jamais « sûr », au mieux « à vérifier ».
// Préparation de l'image et remise en ordre des mots : js/image-ocr.js. Le fil à part : js/ocr-ouvrier.js.
import { chargerLecteur } from './pdf-tableau.js';
import { texteDepuisItems } from './lecture-pdf.js';
import { TAILLE_MAX } from './justificatifs.js';
import { enGris, itemsDeLignes, decoller, montantsRelus, bilan } from './image-ocr.js';

export const DELAI_IMAGE = 60000, COTE = 2600;   // COTE : au-delà, la lecture est plus lente et pas meilleure (mesuré)
export const CONFIANCE_MIN = 60, MOTS_MIN = 5;
const MAX_POINTS = 120e6;                        // une photo de téléphone fait 12 à 50 millions de points

/** Nature d'un fichier d'après ses premiers octets : 'jpeg', 'png', 'gif', 'webp', 'bmp', 'heic', 'avif', 'tiff', 'pdf' ou ''. */
export function natureImage(o) {
  const a = (i, t) => [...t].every((c, k) => o[i + k] === c.charCodeAt(0));
  if (o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) return 'jpeg';
  if (o[0] === 0x89 && a(1, 'PNG')) return 'png';
  if (a(0, 'GIF8')) return 'gif';
  if (a(0, 'RIFF') && a(8, 'WEBP')) return 'webp';
  if (a(0, 'BM')) return 'bmp';
  if (a(0, '%PDF')) return 'pdf';
  if (a(0, 'II*\0') || a(0, 'MM\0*')) return 'tiff';
  if (a(4, 'ftyp')) return a(8, 'avif') || a(8, 'avis') ? 'avif' : /^(hei|hev|mif|msf)/.test(String.fromCharCode(...o.slice(8, 11))) ? 'heic' : '';
  return '';
}

/** Pages d'un PDF scanné à lire : les trois premières et la dernière. */
export const pagesAVoir = (n) => [...new Set([1, 2, 3, n])].filter((p) => p >= 1 && p <= n);

// ---------------------------------------------------------------- l'ouvrier : un seul, réutilisé ; une image à la fois

let ouvrier = null, numero = 0, file = Promise.resolve(), generation = 0;
const attentes = new Map();
const rompre = (erreur) => { const L = [...attentes.values()]; attentes.clear(); for (const a of L) a.non(erreur); };

function lancer() {
  if (ouvrier) return ouvrier;
  const w = ouvrier = new Worker(new URL('./ocr-ouvrier.js', import.meta.url));
  w.onmessage = ({ data }) => {
    const a = attentes.get(data.id);
    if (!a) return;
    if (!data.fini) return a.dire(data.part);
    attentes.delete(data.id);
    if (data.erreur) { if (ouvrier === w) fermer(); a.non(new Error(data.erreur)); } else a.oui(data);
  };
  w.onerror = (e) => { e.preventDefault?.(); if (ouvrier === w) { fermer(); rompre(new Error('ouvrier')); } };
  return w;
}
function fermer() { ouvrier?.terminate(); ouvrier = null; }

/** Libère la mémoire du lecteur (200 Mo et plus) et abandonne les lectures en cours ou en attente. À appeler quand la fenêtre se ferme. */
export function arreterOcr() { generation++; fermer(); rompre(new Error('arrêt')); }

const lireGris = ({ g, l, h }, dire) => new Promise((oui, non) => { const id = ++numero; attentes.set(id, { oui, non, dire }); lancer().postMessage({ id, g: g.buffer, l, h }, [g.buffer]); });

// ---------------------------------------------------------------- lecture

function toile(l, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h));
  return c;
}
/** Toile → gris, et la toile est vidée tout de suite (Safari garde longtemps la mémoire des toiles). */
function pixels(c, x) {
  const im = enGris(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
  c.width = c.height = 0;
  return im;
}

/** Lignes lues, page par page → résultat. */
function conclure(pages) {
  const L = pages.flatMap((p) => p.lignes), { mots, confiance } = bilan(L);
  if (mots < MOTS_MIN || confiance < CONFIANCE_MIN) return { texte: '', confiance, etat: 'illisible', relus: [] };
  return { texte: decoller(texteDepuisItems(pages.map((p) => itemsDeLignes(p.lignes, p.l, p.h)))), confiance, etat: 'ok', relus: montantsRelus(L) };
}

/** Une lecture à la fois, dans l'ordre demandé, avec un délai qui court à partir de son tour. faire(controle) → résultat. */
function aSonTour(faire, { delai = DELAI_IMAGE, signal } = {}) {
  const moi = generation, rien = (etat, plus = {}) => ({ texte: '', confiance: 0, etat, relus: [], ...plus });
  const arrete = () => moi !== generation || !!signal?.aborted;
  const tour = file.then(async () => {
    if (arrete()) return rien('panne', { arrete: true });
    let minuterie = 0, surArret = null;
    const ctl = { fini: false, arrete: () => ctl.fini || arrete(), rien };
    const limite = new Promise((ok) => {
      minuterie = setTimeout(() => ok(rien('trop_long')), delai);
      surArret = () => ok(rien('panne', { arrete: true }));
      signal?.addEventListener('abort', surArret, { once: true });
    });
    const r = await Promise.race([Promise.resolve().then(() => faire(ctl)).catch(() => rien('panne', arrete() ? { arrete: true } : {})), limite]);
    ctl.fini = true;
    clearTimeout(minuterie);
    signal?.removeEventListener('abort', surArret);
    // Une lecture abandonnée en route occupe encore le fil : il est fermé, le suivant repart à neuf.
    if (attentes.size) { fermer(); rompre(new Error('abandon')); }
    return r;
  });
  file = tour.then(() => {}, () => {});
  return tour;
}

const suivre = (avancer) => (part) => { try { avancer?.(Math.min(1, Math.max(0, part))); } catch { /* l'affichage ne doit pas arrêter la lecture */ } };

/**
 * Lit une photo. Ne lève jamais d'erreur. Renvoie { texte, confiance, etat, relus }.
 * texte : ligne par ligne, comme lirePdf ('' sauf si etat vaut 'ok') ; confiance : de 0 à 100 ;
 * relus : montants en centimes lus deux fois à l'identique et nettement ; un montant qui n'y est pas est à regarder de plus près.
 * etat : 'ok' ; 'illisible' (trop flou, trop sombre, ou pas un document) ; 'pas_lisible_ici' (photo HEIC dans Chrome ou Firefox) ;
 * 'trop_long' ; 'panne' (lecteur impossible à charger : pas d'Internet la première fois, navigateur trop ancien ; arrete: true si on l'a arrêté).
 * options : delai (ms), avancer(part de 0 à 1), signal (AbortSignal).
 */
export function lireImage(blob, { delai, avancer, signal } = {}) {
  const dire = suivre(avancer);
  return aSonTour(async (ctl) => {
    const nature = natureImage(new Uint8Array(await blob.slice(0, 16).arrayBuffer()));
    if (!nature || nature === 'pdf') return ctl.rien('illisible');
    if (blob.size > TAILLE_MAX) return ctl.rien('trop_long');
    let im;
    // La photo est remise dans le sens que dit l'appareil (EXIF).
    try { im = await createImageBitmap(blob, { imageOrientation: 'from-image' }); } catch { return ctl.rien(['heic', 'avif', 'tiff'].includes(nature) ? 'pas_lisible_ici' : 'illisible'); }
    if (ctl.arrete() || im.width * im.height > MAX_POINTS) { im.close(); return ctl.rien('trop_long'); }
    const e = Math.min(1, COTE / Math.max(im.width, im.height)), c = toile(im.width * e, im.height * e), x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);   // image à fond transparent : sur du blanc
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, c.width, c.height);
    im.close();
    return conclure([await lireGris(pixels(c, x), dire)]);
  }, { delai, signal });
}

/** Lit un PDF scanné : ses pages sont dessinées (trois premières et la dernière), puis lues comme des photos. Même retour que lireImage. */
export function lirePdfScanne(blob, { delai = DELAI_IMAGE * 2, avancer, signal } = {}) {
  const dire = suivre(avancer);
  return aSonTour(async (ctl) => {
    if (blob.size > TAILLE_MAX) return ctl.rien('trop_long');
    const L = await chargerLecteur();
    // Comme l'aperçu (js/apercu.js) : ni script, ni formulaire actif, ni police installée, ni ressource extérieure.
    // wasmUrl : où prendre les décodeurs des scanners de bureau (JBIG2, fax, JPEG 2000), sinon la page reste blanche ; ceux choisis sont en JavaScript.
    // isImageDecoderSupported: false : sans cela, la première photo d'un PDF reste blanche dans Safari (constaté dans WebKit 26.6).
    const tache = L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, wasmUrl: new URL('../lib/pdfjs/', import.meta.url).href, isImageDecoderSupported: false, enableXfa: false, verbosity: 0 });
    try {
      const doc = await tache.promise.catch(() => null);
      if (!doc) return ctl.rien('illisible');
      const N = pagesAVoir(doc.numPages), lues = [];
      for (const [i, n] of N.entries()) {
        const page = await doc.getPage(n), un = page.getViewport({ scale: 1 }), viewport = page.getViewport({ scale: COTE * 0.9 / Math.max(un.width, un.height) });
        if (ctl.arrete()) return ctl.rien('trop_long');
        const c = toile(viewport.width, viewport.height), x = c.getContext('2d', { willReadFrequently: true });
        await page.render({ canvas: c, viewport }).promise;
        if (ctl.arrete()) return ctl.rien('trop_long');
        lues.push(await lireGris(pixels(c, x), (part) => dire((i + part) / N.length)));
      }
      return conclure(lues);
    } finally { tache.destroy().catch(() => {}); }
  }, { delai, signal });
}
