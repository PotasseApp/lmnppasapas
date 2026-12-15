// Service worker : met l'appli en cache pour qu'elle marche hors ligne.
// Il ne voit jamais les données du dossier, qui restent dans la page et dans le fichier de l'utilisateur.
const VERSION = 'lmnp-pas-a-pas-v0.12.1';
const FICHIERS = [
  './',
  './index.html',
  './app.html',
  './mentions-legales.html',
  './css/site.css',
  './js/site.js',
  './js/simulateur.js',
  './js/pdf.js',
  './js/quittances.js',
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
  './fonts/atkinson-hyperlegible-latin-400-normal.woff2',
  './fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  './fonts/outfit-latin-500-normal.woff2',
  './fonts/outfit-latin-700-normal.woff2',
  './icons/icone-192.png',
  './icons/icone-512.png',
  './icons/icone.svg',
  './js/annee.js',
  './js/deficits.js',
  './js/logements.js',
  './js/app.js',
  './js/categories.js',
  './js/engine.js',
  './js/justificatifs.js',
  './js/nouvelle-ligne.js',
  './js/recurrences.js',
  './js/store.js',
  './js/ui.js',
  './js/vues/accueil.js',
  './js/vues/annee.js',
  './js/vues/categories.js',
  './js/vues/formulaires.js',
  './js/vues/index.js',
  './js/vues/justificatifs.js',
  './js/vues/recurrences.js',
  './js/vues/reglages.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // cache: 'no-cache' : le navigateur redemande toujours au serveur si le fichier a changé (pas de vieille copie servie)
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok && r.type === 'basic') { const copie = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copie)); }
      return r;
    })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./app.html')))
  );
});
