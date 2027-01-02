// Service worker : met l'appli en cache pour qu'elle marche hors ligne.
// Il ne voit jamais les données du dossier, qui restent dans la page et dans le fichier de l'utilisateur.
//
// Règles de sécurité :
//  - il ne touche qu'à SES caches (préfixe ci-dessous) : le stockage de cache est commun à toute l'origine ;
//  - il ne met en cache que les fichiers de la liste FICHIERS, sous leur adresse sans « ?… » ;
//  - hors ligne, seule une navigation retombe sur app.html ; un script ou une image absents échouent franchement.
const PREFIXE = 'lmnp-pas-a-pas-';
const VERSION_APPLI = '0.45.0';   // écrit par scripts/version.mjs (source : package.json)
const VERSION = PREFIXE + 'v' + VERSION_APPLI;
const FICHIERS = [
  './',
  './index.html',
  './app.html',
  './mentions-legales.html',
  './conditions.html',
  './confidentialite.html',
  './securite.html',
  './en-savoir-plus.html',
  './faq.html',
  './contact.html',
  './js/contact.js',
  './css/site.css',
  './css/accueil.css',
  './js/chemin.js',
  './img/accueil/chemin.webp',
  './img/aide/case-super-simplifiee.webp',
  './img/aide/exemple-2033-a.webp',
  './img/accueil/chemin-large.webp',
  './img/accueil/pion.webp',
  './img/accueil/fixe-1.webp',
  './img/accueil/fixe-2.webp',
  './img/accueil/fixe-3.webp',
  './img/accueil/fixe-4.webp',
  './img/accueil/fixe-5.webp',
  './img/accueil/fixe-6.webp',
  './img/accueil/fixe-7.webp',
  './js/site.js',
  './js/prix.js',
  './js/simulateur.js',
  './js/pdf.js',
  './js/quittances.js',
  './js/a-traiter.js',
  './js/a-traiter-fenetre.js',
  './js/loyers.js',
  './js/filtres.js',
  './js/vues/quittances.js',
  './css/m-quittances.css',
  './manifest.webmanifest',
  './css/app.css',
  './css/m-accueil.css',
  './css/m-annee.css',
  './css/m-categories.css',
  './css/m-formulaires.css',
  './css/m-justificatifs.css',
  './css/m-recurrences.css',
  './css/m-reglages.css',
  './css/sans-script.css',
  './fonts/outfit-latin-400-normal.woff2',
  './fonts/outfit-latin-500-normal.woff2',
  './fonts/outfit-latin-700-normal.woff2',
  './icons/icone-192.png',
  './icons/icone-512.png',
  './icons/icone-masquable-512.png',
  './icons/icone.svg',
  './js/annee.js',
  './js/etapes.js',
  './js/cibles.js',
  './js/biens.js',
  './js/adresse.js',
  './js/aides-bilan.js',
  './js/figure-formulaires.js',
  './js/emprunt-collage.js',
  './js/emprunt-fenetre.js',
  './js/pdf-tableau.js',
  './js/pdf-releve.js',
  './js/pense-bete.js',
  './js/fichier-banque.js',
  './js/confirmer.js',
  './js/tableur.js',
  './js/habitudes.js',
  './js/categories-perso.js',
  './js/apercu.js',
  './js/dossier-justificatifs.js',
  './js/categorie-fenetre.js',
  './js/pieces.js',
  './js/vues/journal.js',
  './js/fec.js',
  './js/chiffre.js',
  './js/licence.js',
  './js/licence-cles.js',
  './js/mots.js',
  './js/depot.js',
  './js/releve.js',
  './js/repartition.js',
  './js/releve-csv.js',
  './js/releve-fenetre.js',
  './js/repartir-fenetre.js',
  './js/deficits.js',
  './js/logements.js',
  './js/anti-cadrage.js',
  './js/app.js',
  './js/categories.js',
  './js/engine.js',
  './js/millesimes/index.js',
  './js/millesimes/2026.js',
  './js/justificatifs.js',
  './js/lecture-pdf.js',
  './js/lecture-image.js',
  './js/image-ocr.js',
  './js/ocr-ouvrier.js',
  './js/nouvelle-ligne.js',
  './js/salutation.js',
  './js/typo.js',
  './js/recurrences.js',
  './js/securite.js',
  './js/store.js',
  './js/ui.js',
  './js/vues/accueil.js',
  './js/vues/annee.js',
  './js/vues/categories.js',
  './js/vues/formulaires.js',
  './js/vues/index.js',
  './js/vues/justificatifs.js',
  './js/vues/pense-bete.js',
  './js/vues/recurrences.js',
  './js/vues/reglages.js',
];
// Adresses (sans « ?… ») des fichiers de l'appli : les seules que ce service worker met en cache.
// Lecteur de PDF (2 Mo) : gardé seulement après sa première utilisation, il sert aux prêts, aux relevés et à l'aperçu des justificatifs.
// Lecteur de photos (lib/ocr, 3,7 Mo) : pareil, gardé à la première photo lue ; un seul des deux moteurs est chargé, selon l'ordinateur.
const A_LA_DEMANDE = ['./lib/pdfjs/pdf.min.js', './lib/pdfjs/pdf.worker.min.js', './lib/pdfjs/jbig2_nowasm_fallback.js', './lib/pdfjs/openjpeg_nowasm_fallback.js', './lib/ocr/fra-best-int.bin', './lib/ocr/tesseract-core-simd-lstm.js', './lib/ocr/tesseract-core-simd-lstm.wasm', './lib/ocr/tesseract-core-lstm.js', './lib/ocr/tesseract-core-lstm.wasm'];
const CONNUS = new Set([...FICHIERS, ...A_LA_DEMANDE].map((f) => new URL(f, self.location).pathname));
const cleDe = (url) => url.origin + url.pathname;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Seulement les anciens caches de CETTE appli : jamais ceux d'une autre appli servie à la même adresse.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIXE) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('.mp4')) return;   // vidéo : lue par morceaux, directement par le navigateur, jamais en cache
  const connu = CONNUS.has(url.pathname);
  const duCache = (cle) => caches.open(VERSION).then((c) => c.match(cle, { ignoreSearch: true }));
  e.respondWith(
    // cache: 'no-cache' : le navigateur redemande toujours au serveur si le fichier a changé (pas de vieille copie servie)
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (connu && r.ok && r.type === 'basic') { const copie = r.clone(); e.waitUntil(caches.open(VERSION).then((c) => c.put(cleDe(url), copie)).catch(() => {})); }
      return r;
    })
      .catch(() => duCache(cleDe(url)).then((r) => r || (e.request.mode === 'navigate' ? duCache(new URL('./app.html', self.location).href) : undefined)).then((r) => r || Response.error()))
  );
});
