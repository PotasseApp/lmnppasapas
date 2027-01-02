// Aperçu d'un justificatif : photo ou PDF, dessiné ici, sans quitter l'écran en cours.
// Deux endroits : la fenêtre « Aperçu » (montrerApercu) et la moitié gauche de « Rattacher des justificatifs » (visionneuse).
// Tout est dessiné sur des toiles (canvas) : le fichier n'est jamais chargé comme une page ou une image du site,
// et la règle de sécurité de l'appli (CSP : seulement ses propres fichiers) reste entière. Rien n'est envoyé.
import { chargerLecteur, PDF_MAX_OCTETS } from './pdf-tableau.js';

const PAGES_MAX = 20, COTE_MAX = 4096;
const $ = (id) => document.getElementById(id);

function toile(l, h, libelle) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h));
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', libelle);
  return c;
}

/**
 * Dessine des fichiers dans une zone, l'un après l'autre. dire(texte) : où écrire « 3 pages », « protégé »…
 * Renvoie { montrer(nom, blob), vider() } ; un nouveau fichier arrête le dessin du précédent.
 */
export function visionneuse(zone, dire, autrement = 'Vous pouvez l\'ouvrir dans un onglet.') {
  let numero = 0, tache = null;
  const vider = () => {
    numero++;   // arrête un dessin en cours
    tache?.destroy().catch(() => {});
    tache = null;
    zone.replaceChildren();
  };
  /** Netteté : largeur de la zone × densité de l'écran, sans dépasser COTE_MAX sur un côté. */
  const echellePour = (l, h) => Math.min(Math.max(280, zone.clientWidth - 32) * Math.min(2, window.devicePixelRatio || 1) / l, COTE_MAX / l, COTE_MAX / h);
  async function image(blob, nom, actuel) {
    const im = await createImageBitmap(blob);
    if (!actuel()) return im.close();
    const e = Math.min(1, echellePour(im.width, im.height)), c = toile(im.width * e, im.height * e, nom);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    im.close();
    zone.append(c);
    dire('');
  }
  async function pdf(blob, actuel) {
    if (blob.size > PDF_MAX_OCTETS) throw new Error('Ce PDF est trop lourd pour l\'aperçu.');
    const L = await chargerLecteur(), data = new Uint8Array(await blob.arrayBuffer());
    if (!actuel()) return;
    // Ni script, ni formulaire actif, ni police installée, ni ressource extérieure : les pages sont seulement dessinées.
    const moi = tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, wasmUrl: new URL('../lib/pdfjs/', import.meta.url).href, isImageDecoderSupported: false, enableXfa: false, verbosity: 0 });
    const doc = await moi.promise;
    const n = Math.min(doc.numPages, PAGES_MAX);
    for (let i = 1; i <= n; i++) {
      const page = await doc.getPage(i), un = page.getViewport({ scale: 1 }), vue = page.getViewport({ scale: echellePour(un.width, un.height) });
      if (!actuel()) return;
      const c = toile(vue.width, vue.height, `Page ${i} sur ${doc.numPages}`);
      await page.render({ canvas: c, viewport: vue }).promise;
      if (!actuel()) return;
      zone.append(c);
      dire(n > 1 ? `${i} page${i > 1 ? 's' : ''} sur ${doc.numPages}` : '');
    }
    if (n > 1) dire(`${n} pages`);
    if (doc.numPages > n) dire(`Les ${n} premières pages sur ${doc.numPages}. Pour tout voir, ouvrez-le dans un onglet.`);
  }
  return {
    vider,
    /** blob : son type a déjà été reconnu à son contenu (typeOuvrableSur). Ne lève jamais d'erreur. */
    async montrer(nom, blob) {
      vider();
      const moi = numero, actuel = () => moi === numero;
      dire('Ouverture…');
      zone.scrollTop = 0;
      try {
        if (blob.type === 'application/pdf') await pdf(blob, actuel);
        else await image(blob, nom, actuel);
      } catch (e) {
        if (actuel()) dire(`${e?.name === 'PasswordException' ? 'Ce PDF est protégé par un mot de passe.' : 'L\'aperçu n\'a pas pu s\'afficher.'} ${autrement}`);
      }
    },
  };
}

// ---------------------------------------------------------------- la fenêtre « Aperçu »
let onglet = null, retirer = null, vue = null;
function preparer() {
  if (vue) return;
  const dlg = $('dlg-apercu');
  vue = visionneuse($('ap-pages'), (t) => { $('ap-info').textContent = t; });
  dlg.addEventListener('close', () => { vue.vider(); onglet = retirer = null; });
  $('ap-onglet').addEventListener('click', () => { const f = onglet; dlg.close(); f?.(); });
  $('ap-retirer').addEventListener('click', () => { const f = retirer; dlg.close(); f?.(); });
}
/** nom : titre de la fenêtre. blob : son type a déjà été reconnu à son contenu. dansOnglet() : l'autre façon de l'ouvrir. enlever() : depuis une ligne, l'en retirer. */
export async function montrerApercu(nom, blob, dansOnglet, enlever = null) {
  preparer();
  onglet = dansOnglet; retirer = enlever;
  $('ap-retirer').hidden = !enlever;
  $('t-apercu').textContent = nom;
  if (!$('dlg-apercu').open) $('dlg-apercu').showModal();
  $('ap-pages').focus();
  await vue.montrer(nom, blob);
}
