#!/usr/bin/env node
// Construit le dossier de publication dist/ : UNIQUEMENT les fichiers du site, d'après une liste blanche.
// Rien n'est copié « par dossier entier » : ni tests/, ni outils/, ni scripts/, ni le lanceur .bat, ni package.json,
// ni README.md, ni SECURITY.md, ni aucun fichier de configuration ne peut partir en ligne par erreur.
// Ce n'est pas une étape de compilation : les fichiers sont copiés tels quels, octet pour octet.
//
//   node scripts/publier.mjs --domaine=lmnp-pas-a-pas.fr     publication complète (avec .htaccess pour Infomaniak)
//   node scripts/publier.mjs                                 sans .htaccess (aperçu local, autre hébergeur)
//   node scripts/publier.mjs --domaine=… --strict            échoue si un élément manque (pour le déploiement)
//   node scripts/publier.mjs --essai=CLE_PUBLIQUE --licence=https://…   version d'essai du paiement (codes d'essai seulement)
//   node scripts/publier.mjs --sortie=/chemin/vers/dossier   autre dossier de sortie (par défaut : dist/)
//
// Produit dist/SHA256SUMS (une empreinte par fichier publié, vérifiable par « sha256sum -c SHA256SUMS »).
// Node 18 ou plus récent, aucune dépendance.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { VENTE } from '../js/licence-cles.js';
import { enLancement, prixDuJour } from '../js/prix.js';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Fichiers publiés en plus de ceux que cite le service worker (qui sont, par construction, tous ceux de l'appli). */
export const EN_PLUS = [
  'sw.js',
  'icons/icone-masquable-512.png',          // cité par manifest.webmanifest
  'fonts/OFL-Outfit.txt',                   // licence de la police : à publier avec elle (SIL OFL)
  'icons/partage-1200x630.png',             // image d'aperçu de partage (og:image), citée par index.html une fois le domaine connu
  // Lecteur de PDF de Mozilla (js/pdf-tableau.js, étape 4) et sa licence : publiés, mis en cache à la première utilisation.
  'lib/pdfjs/pdf.min.js', 'lib/pdfjs/pdf.worker.min.js', 'lib/pdfjs/LICENSE.txt',
  // Images des scanners de bureau (JBIG2, fax, JPEG 2000) : décodeurs de pdf.js, sans WebAssembly, chargés seulement par un PDF qui en contient.
  'lib/pdfjs/jbig2_nowasm_fallback.js', 'lib/pdfjs/openjpeg_nowasm_fallback.js', 'lib/pdfjs/LICENSE-IMAGES.txt',
  // Lecteur de photos (Tesseract, js/lecture-image.js) et ses licences : publiés, mis en cache à la première photo lue.
  ...['fra-best-int.bin', 'tesseract-core-simd-lstm.js', 'tesseract-core-simd-lstm.wasm', 'tesseract-core-lstm.js', 'tesseract-core-lstm.wasm', 'LICENSE.txt', 'LICENCES-TIERCES.txt'].map((f) => `lib/ocr/${f}`),
  // Scènes animées de l'accueil (js/chemin.js) : publiées, jamais mises en cache hors ligne (3,4 Mo) ; leurs images fixes, elles, sont dans sw.js.
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => `img/accueil/scene-${n}.bin`),
  // Vidéos de l'accueil (js/site.js) : publiées, jamais mises en cache hors ligne (une quarantaine de Mo).
  ...['presentation', 'reel', 'faux-pas'].flatMap((v) => [`video/${v}.vtt`, ...['large', 'vertical'].flatMap((f) => [`video/${v}-${f}.mp4`, `video/${v}-${f}.webp`])]),
];
/** Fichiers propres à l'hébergement : [source dans le dépôt, adresse publiée]. */
export const HEBERGEMENT = [
  ['deploiement/404.html', '404.html'],
  ['deploiement/robots.txt', 'robots.txt'],
];
/** Ce qui ne doit JAMAIS se trouver dans la publication, quelle que soit la liste (ceinture et bretelles). */
const INTERDITS = /(^|\/)(tests|outils|scripts|deploiement|node_modules|\.git|\.github)(\/|$)|\.(bat|cmd|ps1|sh|py|md|lmnp|map|log|pid|lock|bak|orig|yml|yaml|modele)$|(^|\/)(package(-lock)?\.json|LICENSE|eslint\.config\.mjs)$/i;
const EXTENSIONS = /\.(html|css|js|webmanifest|woff2|png|webp|bin|wasm|mp4|vtt|svg|txt|xml)$/;

/** Les fichiers cités par sw.js (liste FICHIERS) : la source de vérité de « ce dont l'appli a besoin ». */
export function fichiersDuServiceWorker(racine = RACINE) {
  const sw = fs.readFileSync(path.join(racine, 'sw.js'), 'utf8');
  const bloc = (sw.match(/const FICHIERS = \[([\s\S]*?)\];/) || [])[1];
  if (!bloc) throw new Error('sw.js : liste FICHIERS introuvable.');
  return [...bloc.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
}

export function listeBlanche(racine = RACINE) {
  return [...new Set([...fichiersDuServiceWorker(racine), ...EN_PLUS])].sort();
}

/**
 * Accueil publié sur son domaine : remplace le marqueur « lmnp:domaine » par l'adresse canonique, og:url, og:image et
 * les données structurées (JSON-LD). Le JSON-LD est un bloc de données, jamais exécuté : la CSP script-src 'self'
 * ne le bloque pas, et « < » y est échappé pour qu'aucun texte ne puisse fermer la balise.
 */
export function avecReferencement(html, domaine, racine = RACINE) {
  const marqueur = /<!-- lmnp:domaine[^>]*-->/;
  if (!marqueur.test(html)) throw new Error('index.html : marqueur « lmnp:domaine » introuvable.');
  const base = `https://${domaine}/`;
  const ld = JSON.parse(fs.readFileSync(path.join(racine, 'deploiement/jsonld.modele.json'), 'utf8').replaceAll('__DOMAINE__', domaine));
  // Prix lu dans js/licence-cles.js, jamais recopié à la main.
  const D = VENTE.produits.declaration, offre = ld['@graph'].find((x) => x.offers).offers;
  offre.price = prixDuJour(D).toFixed(2);
  if (enLancement(D)) offre.priceValidUntil = D.lancement.jusquau;
  const json = JSON.stringify(ld).replace(/</g, '\\u003c');
  const bloc = [
    `<link rel="canonical" href="${base}">`,
    `<meta property="og:url" content="${base}">`,
    `<meta property="og:image" content="${base}icons/partage-1200x630.png">`,
    `<script type="application/ld+json">${json}</script>`,
  ].join('\n');
  return html.replace(marqueur, () => bloc);
}

/** Pages à faire apparaître dans les moteurs de recherche (les mêmes que dans le plan du site). */
export const PAGES_PUBLIQUES = ['index.html', 'en-savoir-plus.html', 'faq.html', 'securite.html', 'mentions-legales.html', 'conditions.html', 'confidentialite.html'];
/** Adresse unique et aperçu de partage d'une page intérieure, repris de son titre et de sa description. */
function enTetePage(html, page, domaine) {
  const titre = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
  const resume = (html.match(/<meta name="description" content="([^"]+)"/) || [])[1];
  if (!titre || !resume) throw new Error(`${page} : titre ou description introuvable.`);
  const adresse = `https://${domaine}/${page}`;
  return [
    `<link rel="canonical" href="${adresse}">`,
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="LMNP pas à pas">',
    '<meta property="og:locale" content="fr_FR">',
    `<meta property="og:url" content="${adresse}">`,
    `<meta property="og:title" content="${titre.replace(/"/g, '&quot;')}">`,
    `<meta property="og:description" content="${resume}">`,
    `<meta property="og:image" content="https://${domaine}/icons/partage-1200x630.png">`,
    ...(page === 'faq.html' ? [`<script type="application/ld+json">${JSON.stringify(questionsStructurees(html)).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n') + '\n';
}

/** Données structurées de la FAQ, tirées du texte affiché : elles ne peuvent pas dire autre chose que la page. */
export function questionsStructurees(html) {
  const texte = (h) => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const questions = [...html.matchAll(/<h3 id="[^"]+">([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|<\/div>)/g)].map(([, q, r]) => ({
    '@type': 'Question', name: texte(q),
    acceptedAnswer: { '@type': 'Answer', text: [...r.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => texte(m[1])).join(' ') },
  }));
  if (!questions.length || questions.some((q) => !q.name || !q.acceptedAnswer.text)) throw new Error('faq.html : question sans réponse lisible.');
  return { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'fr-FR', mainEntity: questions };
}

/**
 * Sur son vrai domaine, la page redevient visible des moteurs (le dépôt, lui, est un site d'essai : « noindex »), et
 * annonce son adresse unique. L'accueil a déjà la sienne (avecReferencement).
 */
export function pageIndexable(html, page, domaine) {
  const essai = /<meta name="robots" content="noindex"><!-- lmnp:essai[^>]*-->\n/;
  if (!essai.test(html)) throw new Error(`${page} : marqueur « lmnp:essai » introuvable.`);
  const sorti = html.replace(essai, () => (page === 'index.html' ? '' : enTetePage(html, page, domaine)));
  if (/name="robots"/.test(sorti)) throw new Error(`${page} : une balise « robots » cacherait la page aux moteurs de recherche.`);
  return sorti;
}

const sha256 = (octets) => crypto.createHash('sha256').update(octets).digest('hex');

/** Références locales d'une page ou d'un module (href, src, import) : chacune doit être publiée. */
function references(fichier, texte) {
  const refs = [];
  const dossier = path.posix.dirname(fichier);
  const ajouter = (r) => { const propre = r.split(/[?#]/)[0]; if (propre && !/^([a-z]+:|\/\/|#)/i.test(r)) refs.push(path.posix.normalize(r.startsWith('/') ? propre.slice(1) : path.posix.join(dossier, propre))); };
  if (fichier.endsWith('.html')) for (const m of texte.matchAll(/\s(?:href|src)="([^"]+)"/g)) ajouter(m[1]);
  if (fichier.endsWith('.js')) for (const m of texte.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"\n]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g)) ajouter(m[1] || m[2]);
  if (fichier.endsWith('.css')) for (const m of texte.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) ajouter(m[1]);
  if (fichier.endsWith('.webmanifest')) { const j = JSON.parse(texte); for (const i of j.icons || []) ajouter(i.src); for (const k of ['start_url', 'scope']) if (j[k]) ajouter(j[k]); }
  return refs.filter((r) => r !== '.' && r !== './');
}

/**
 * Construit la publication. Renvoie { fichiers: [{ chemin, octets, sha256 }], avertissements: [...], sortie }.
 * Lève une erreur (rien d'utilisable n'est laissé dans le dossier de sortie) si la liste est incohérente.
 */
export function publier({ racine = RACINE, sortie = path.join(racine, 'dist'), domaine = '', strict = false, essai = '', licence = '' } = {}) {
  const avertissements = [];
  if (essai || licence) {
    if (/(^|\.)lmnp-?pas-?a-?pas\.fr$/.test(domaine) && !/(^|[.-])essai[.-]/.test(domaine)) throw new Error('--essai : version d\'essai refusée sur le domaine public. Utilisez un site d\'essai (par exemple essai.lmnp-pas-a-pas.fr).');
    if (!/^[A-Za-z0-9_-]{87}$/.test(essai)) throw new Error('--essai : clé publique illisible (87 caractères, affichés par « php cles.php » sur le serveur d\'essai).');
    if (!/^https:\/\/[a-z0-9.-]+$|^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(licence)) throw new Error('--licence : adresse du serveur d\'essai illisible (https://…, sans « / » final).');
  }
  sortie = path.resolve(sortie);
  if (sortie === racine || racine.startsWith(sortie + path.sep) || sortie === path.parse(sortie).root) throw new Error(`Dossier de sortie refusé : ${sortie}`);
  if (domaine && !/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(domaine)) throw new Error(`Domaine « ${domaine} » illisible : attendu le domaine nu, en minuscules, sans « https:// » ni « www. » (exemple : lmnp-pas-a-pas.fr).`);

  const aCopier = new Map();   // adresse publiée → octets
  const prendre = (source, cible = source) => {
    if (INTERDITS.test(cible) || !EXTENSIONS.test(cible)) throw new Error(`Fichier refusé par la publication : ${cible}`);
    const abs = path.join(racine, source);
    const st = fs.lstatSync(abs);
    if (!st.isFile()) throw new Error(`${source} n'est pas un fichier ordinaire (lien ou dossier refusé).`);
    aCopier.set(cible, fs.readFileSync(abs));
  };
  for (const f of listeBlanche(racine)) prendre(f);
  for (const [source, cible] of HEBERGEMENT) prendre(source, cible);

  // Version d'essai : la vente est ouverte avec la clé d'essai. Elle refuse les codes vendus, et la version publique
  // refuse les siens : les deux lettres « m » d'un code ne se mélangent pas.
  if (essai) {
    aCopier.set('js/licence-cles.js', Buffer.from(`export const VENTE = Object.freeze(${JSON.stringify({ ouverte: true, mode: 'e', produits: VENTE.produits, adresse: licence, cles: [essai] })});\n`));
    avertissements.push("VERSION D'ESSAI du paiement : à déposer sur un site d'essai protégé par un mot de passe, jamais sur le site public.");
  }

  // « Renoncer au contrat ici » en bas de chaque page du site, dès que la vente est ouverte (code de la consommation, L221-21).
  const adresseVente = essai ? licence : (VENTE.ouverte ? VENTE.adresse : '');
  for (const p of ['index.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'mentions-legales.html']) {
    const t = aCopier.get(p).toString('utf8');
    if (t.split('<!-- lmnp:renoncer -->').length !== 2) throw new Error(`${p} : marqueur « lmnp:renoncer » introuvable.`);
    if (adresseVente) aCopier.set(p, Buffer.from(t.replace('<!-- lmnp:renoncer -->', () => ` · <a href="${adresseVente}/renoncer.php" rel="noopener noreferrer">Renoncer au contrat ici</a>`)));
  }

  // security.txt : publié seulement une fois complété (RFC 9116 : Contact et Expires obligatoires).
  const sec = fs.readFileSync(path.join(racine, '.well-known/security.txt'), 'utf8');
  if (/A-COMPLETER/.test(sec)) avertissements.push('.well-known/security.txt contient encore « A-COMPLETER » : il n\'est PAS publié. Complétez Contact et Expires.');
  else {
    const expire = Date.parse((sec.match(/^Expires:\s*(\S+)/m) || [])[1] || '');
    if (!/^Contact:\s*(mailto:|https:\/\/)\S+/m.test(sec) || !Number.isFinite(expire)) throw new Error('.well-known/security.txt : champ Contact (mailto: ou https:) ou Expires (date RFC 3339) illisible.');
    if (expire < Date.now()) throw new Error('.well-known/security.txt : la date Expires est dépassée.');
    aCopier.set('.well-known/security.txt', Buffer.from(sec));
  }

  if (!enLancement(VENTE.produits.declaration)) for (const [c, o] of aCopier) if (c.endsWith('.html') && /offre de lancement/i.test(o.toString('utf8'))) avertissements.push(`${c} parle encore de l'offre de lancement, qui est terminée : à retirer.`);

  // Mentions légales : la publication signale ce qui reste à compléter (elle n'y touche pas).
  const mentions = aCopier.get('mentions-legales.html').toString('utf8');
  const trous = (mentions.match(/class="a-completer"/g) || []).length;
  if (trous) avertissements.push(`mentions-legales.html contient encore ${trous} champ(s) à compléter (éditeur, adresse, contact, directeur de la publication).`);
  for (const p of ['conditions.html', 'confidentialite.html']) {
    const n = (aCopier.get(p).toString('utf8').match(/class="a-completer"/g) || []).length;
    if (n) avertissements.push(`${p} contient encore ${n} champ(s) à compléter : à finir et à faire relire avant d'ouvrir la vente.`);
  }
  const pageSecurite = aCopier.get('securite.html');
  if (pageSecurite && /class="a-completer"/.test(pageSecurite.toString('utf8'))) avertissements.push('securite.html : adresse de signalement à compléter (la même que dans .well-known/security.txt).');
  if (/GitHub Pages/.test(mentions)) avertissements.push('mentions-legales.html désigne encore GitHub Pages comme hébergeur : à mettre à jour à la bascule vers Infomaniak.');

  // .htaccess : seulement si le domaine est donné (il fixe la redirection vers https://domaine).
  if (domaine) {
    const modele = fs.readFileSync(path.join(racine, 'deploiement/htaccess.modele'), 'utf8');
    const htaccess = modele.replaceAll('__DOMAINE__', domaine);
    if (htaccess.includes('__DOMAINE__') || !modele.includes('__DOMAINE__')) throw new Error('deploiement/htaccess.modele : remplacement du domaine incomplet.');
    aCopier.set('.htaccess', Buffer.from(htaccess));
    // Référencement : robots.txt (ligne Sitemap), plan du site, adresse canonique, aperçus de partage et données
    // structurées de l'accueil. Les adresses absolues ont besoin du domaine : sans lui, rien n'est ajouté.
    const robots = aCopier.get('robots.txt').toString('utf8').replaceAll('__DOMAINE__', domaine);
    aCopier.set('robots.txt', Buffer.from(robots));
    aCopier.set('sitemap.xml', Buffer.from(fs.readFileSync(path.join(racine, 'deploiement/sitemap.modele.xml'), 'utf8').replaceAll('__DOMAINE__', domaine)));
    aCopier.set('index.html', Buffer.from(avecReferencement(aCopier.get('index.html').toString('utf8'), domaine, racine)));
    if (!essai) for (const p of PAGES_PUBLIQUES) aCopier.set(p, Buffer.from(pageIndexable(aCopier.get(p).toString('utf8'), p, domaine)));
    for (const [c, o] of aCopier) if (/\.(html|xml|txt)$/.test(c) && o.toString('utf8').includes('__DOMAINE__')) throw new Error(`${c} : __DOMAINE__ non remplacé.`);
  } else avertissements.push('Pas de --domaine : dist/ ne contient PAS de .htaccess (ni redirection HTTPS, ni en-têtes de sécurité), ni plan du site, ni adresse canonique. Ne pas déposer tel quel chez Infomaniak.');

  // Cohérence : tout ce qu'une page, un module, une feuille de style ou le manifeste réclame est publié.
  for (const [chemin, octets] of aCopier) {
    if (!/\.(html|js|css|webmanifest)$/.test(chemin)) continue;
    for (const r of references(chemin, octets.toString('utf8'))) {
      if (r === 'app.html' || aCopier.has(r)) continue;
      throw new Error(`${chemin} réclame « ${r} », qui n'est pas dans la publication : ajoutez-le à la liste FICHIERS de sw.js.`);
    }
  }
  // Inversement : aucun fichier de l'appli oublié dans les dossiers publiés (un module jamais cité serait absent hors ligne).
  for (const dossier of ['js', 'js/vues', 'css']) for (const f of fs.readdirSync(path.join(racine, dossier))) {
    if (/\.(js|css)$/.test(f) && !aCopier.has(`${dossier}/${f}`)) throw new Error(`${dossier}/${f} existe mais n'est pas publié : ajoutez-le à la liste FICHIERS de sw.js (ou supprimez-le).`);
  }
  if (strict && avertissements.length) throw new Error('Publication incomplète (--strict) :\n  ' + avertissements.join('\n  '));

  // Écriture : dossier vidé, puis fichiers copiés tels quels.
  // Seulement un dossier absent, vide, ou produit par ce script : jamais un dossier de l'utilisateur donné par erreur.
  if (fs.existsSync(sortie) && fs.readdirSync(sortie).length && !fs.existsSync(path.join(sortie, 'SHA256SUMS'))) throw new Error(`Dossier de sortie non vide et non produit par ce script : ${sortie}`);
  fs.rmSync(sortie, { recursive: true, force: true });
  const fichiers = [];
  for (const chemin of [...aCopier.keys()].sort()) {
    const cible = path.join(sortie, chemin);
    fs.mkdirSync(path.dirname(cible), { recursive: true });
    fs.writeFileSync(cible, aCopier.get(chemin));
    fichiers.push({ chemin, octets: aCopier.get(chemin).length, sha256: sha256(aCopier.get(chemin)) });
  }
  fs.writeFileSync(path.join(sortie, 'SHA256SUMS'), fichiers.map((f) => `${f.sha256}  ${f.chemin}\n`).join(''));
  return { fichiers, avertissements, sortie };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (nom) => (process.argv.find((a) => a.startsWith(`--${nom}=`)) || '').split('=').slice(1).join('=');
  try {
    const r = publier({ domaine: arg('domaine'), strict: process.argv.includes('--strict'), essai: arg('essai'), licence: arg('licence'), ...(arg('sortie') ? { sortie: arg('sortie') } : {}) });
    const total = r.fichiers.reduce((n, f) => n + f.octets, 0);
    const version = JSON.parse(fs.readFileSync(path.join(RACINE, 'package.json'), 'utf8')).version;
    console.log(`Publication v${version} : ${r.fichiers.length} fichiers, ${(total / 1024).toFixed(0)} Ko, dans ${path.relative(process.cwd(), r.sortie) || '.'}/ (+ SHA256SUMS).`);
    for (const a of r.avertissements) console.warn('ATTENTION — ' + a);
  } catch (e) { console.error('Publication refusée : ' + e.message); process.exit(1); }
}
