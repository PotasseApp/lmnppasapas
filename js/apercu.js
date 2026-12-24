// Aperçu d'un justificatif dans une fenêtre de l'appli : photo ou PDF, dessiné ici, sans quitter l'écran en cours.
// Tout est dessiné sur des toiles (canvas) : le fichier n'est jamais chargé comme une page ou une image du site,
// et la règle de sécurité de l'appli (CSP : seulement ses propres fichiers) reste entière. Rien n'est envoyé.
import { chargerLecteur, PDF_MAX_OCTETS } from './pdf-tableau.js';

const PAGES_MAX = 20, COTE_MAX = 4096;
const $ = (id) => document.getElementById(id);
let numero = 0, tache = null, onglet = null, pret = false;

function vider() {
  numero++;   // arrête un dessin en cours
  tache?.destroy().catch(() => {});
  tache = null; onglet = null;
  $('ap-pages').replaceChildren();
}
function preparer() {
  if (pret) return;
  pret = true;
  const dlg = $('dlg-apercu');
  dlg.addEventListener('close', vider);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('ap-onglet').addEventListener('click', () => { const f = onglet; dlg.close(); f?.(); });
}
function toile(l, h, libelle) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h));
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', libelle);
  return c;
}
/** Netteté : largeur de la zone × densité de l'écran, sans dépasser COTE_MAX sur un côté. */
function echellePour(l, h) {
  const voulue = Math.max(280, $('ap-pages').clientWidth - 32) * Math.min(2, window.devicePixelRatio || 1) / l;
  return Math.min(voulue, COTE_MAX / l, COTE_MAX / h);
}
async function dessinerImage(blob, nom, actuel) {
  const im = await createImageBitmap(blob);
  if (!actuel()) return im.close();
  const e = Math.min(1, echellePour(im.width, im.height)), c = toile(im.width * e, im.height * e, nom);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  im.close();
  $('ap-pages').append(c);
}
async function dessinerPdf(blob, actuel) {
  if (blob.size > PDF_MAX_OCTETS) throw new Error('Ce PDF est trop lourd pour l\'aperçu.');
  const L = await chargerLecteur(), data = new Uint8Array(await blob.arrayBuffer());
  if (!actuel()) return;
  // Ni script, ni formulaire actif, ni police installée, ni ressource extérieure : les pages sont seulement dessinées.
  tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
  const doc = await tache.promise;
  const n = Math.min(doc.numPages, PAGES_MAX);
  for (let i = 1; i <= n; i++) {
    const page = await doc.getPage(i), un = page.getViewport({ scale: 1 }), vue = page.getViewport({ scale: echellePour(un.width, un.height) });
    if (!actuel()) return;
    const c = toile(vue.width, vue.height, `Page ${i} sur ${doc.numPages}`);
    await page.render({ canvas: c, viewport: vue }).promise;
    if (!actuel()) return;
    $('ap-pages').append(c);
    $('ap-info').textContent = n > 1 ? `${i} page${i > 1 ? 's' : ''} sur ${doc.numPages}` : '';
  }
  if (n > 1) $('ap-info').textContent = `${n} pages`;
  if (doc.numPages > n) $('ap-info').textContent = `Les ${n} premières pages sur ${doc.numPages}. Pour tout voir, ouvrez-le dans un onglet.`;
}
/** nom : titre de la fenêtre. blob : son type a déjà été reconnu à son contenu. dansOnglet() : l'autre façon de l'ouvrir. */
export async function montrerApercu(nom, blob, dansOnglet) {
  preparer();
  vider();
  const moi = numero, actuel = () => moi === numero;
  onglet = dansOnglet;
  $('t-apercu').textContent = nom;
  $('ap-info').textContent = 'Ouverture…';
  if (!$('dlg-apercu').open) $('dlg-apercu').showModal();
  $('ap-pages').scrollTop = 0;
  $('ap-pages').focus();
  try {
    if (blob.type === 'application/pdf') await dessinerPdf(blob, actuel);
    else { await dessinerImage(blob, nom, actuel); if (actuel()) $('ap-info').textContent = ''; }
  } catch (e) {
    if (!actuel()) return;
    $('ap-info').textContent = (e?.name === 'PasswordException' ? 'Ce PDF est protégé par un mot de passe.' : 'L\'aperçu n\'a pas pu s\'afficher.') + ' Vous pouvez l\'ouvrir dans un onglet.';
  }
}
