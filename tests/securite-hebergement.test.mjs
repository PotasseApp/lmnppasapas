// Tests de non-régression : politique de sécurité du contenu, encadrement, hébergement, publication,
// version, intégration continue et documentation.
// Ce sont des contrôles statiques : ils relisent les fichiers du dépôt. Ce qui dépend du navigateur ou du serveur
// est vérifié par tests/navigateur_injection.py (harnais Playwright) et par la procédure de mise en ligne.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const existe = (f) => fs.existsSync(new URL('../' + f, import.meta.url));
const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const PAGES = ['app.html', 'index.html', 'mentions-legales.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'contact.html'];

/** « default-src 'self'; img-src 'self' » → Map { 'default-src' → ['\'self\''], … } */
function directives(csp) {
  const m = new Map();
  for (const morceau of String(csp).split(';')) {
    const [nom, ...sources] = morceau.trim().split(/\s+/);
    if (nom) { assert.ok(!m.has(nom), `directive en double : ${nom}`); m.set(nom, sources); }
  }
  return m;
}
const cspMeta = (html) => (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/) || [])[1] || '';
/** Sources d'une directive de chargement, avec repli sur default-src comme le fait le navigateur. */
const effectif = (d, nom) => d.get(nom) || (nom === 'worker-src' ? d.get('script-src') : null) || d.get('default-src') || [];
const CHARGEMENT = ['script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'worker-src', 'manifest-src', 'object-src', 'frame-src', 'media-src'];

// ---------------------------------------------------------------- Politique de sécurité du contenu (balise meta)

test('Chaque page porte une politique stricte, resserrée par rapport à la v0.9.8', () => {
  for (const f of PAGES) {
    const html = lire(f);
    const csp = cspMeta(html);
    assert.ok(csp, `${f} : politique absente`);
    const d = directives(csp);
    assert.deepEqual(d.get('default-src'), ["'self'"], `${f} : default-src`);
    assert.deepEqual(d.get('object-src'), ["'none'"], `${f} : object-src`);
    assert.deepEqual(d.get('base-uri'), ["'none'"], `${f} : base-uri 'none' (aucune balise <base> n'est utilisée)`);
    assert.deepEqual(d.get('form-action'), ["'none'"], `${f} : form-action`);
    // Seule la page d'accueil fait des requêtes, toutes vers notre propre domaine : l'inscription (js/site.js) et les scènes du chemin (js/chemin.js, img/accueil/).
    assert.deepEqual(d.get('connect-src'), ['index.html', 'contact.html'].includes(f) ? ["'self'"] : ["'none'"], `${f} : connect-src (seules l'inscription et la page « Nous écrire » écrivent vers notre domaine)`);
    assert.deepEqual(d.get('img-src'), ["'self'"], `${f} : img-src sans « data: » (aucune image data: n'est utilisée)`);
    for (const [nom, sources] of d) for (const s of sources) {
      assert.ok(s === "'self'" || s === "'none'", `${f} : ${nom} ${s} — seules 'self' et 'none' sont admises (ni unsafe-*, ni *, ni data:, ni blob:, ni adresse externe)`);
    }
    // frame-ancestors, sandbox et report-uri sont ignorés dans une balise meta (et signalés en console) : ils vont dans l'en-tête.
    for (const interdit of ['frame-ancestors', 'sandbox', 'report-uri', 'report-to']) assert.ok(!d.has(interdit), `${f} : ${interdit} n'a pas d'effet dans une balise meta`);
    // La balise précède toute ressource chargée par la page.
    const iCsp = html.indexOf('http-equiv="Content-Security-Policy"');
    for (const balise of ['<script', '<link rel="stylesheet"', '<link rel="preload"', '<link rel="manifest"']) {
      const i = html.indexOf(balise);
      if (i >= 0) assert.ok(i > iCsp, `${f} : ${balise} avant la politique`);
    }
  }
  assert.deepEqual(directives(cspMeta(lire('mentions-legales.html'))).get('script-src'), ["'none'"], 'mentions légales : aucun script');
  for (const p of ['conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html']) {
    assert.deepEqual(directives(cspMeta(lire(p))).get('script-src'), ["'none'"], `${p} : aucun script`);
    assert.deepEqual(directives(cspMeta(lire(p))).get('connect-src'), ["'none'"], `${p} : aucune connexion`);
  }
  for (const nom of ['worker-src', 'manifest-src', 'script-src']) assert.deepEqual(directives(cspMeta(lire('app.html'))).get(nom), ["'self'"], `app.html : ${nom}`);
});

test('Aucune page ne contient de script, de style ni de gestionnaire en ligne, ni de ressource externe', () => {
  const pages = [...PAGES, ...(existe('deploiement/404.html') ? ['deploiement/404.html'] : [])];
  for (const f of pages) {
    const html = lire(f);
    const sansMeta = html.replace(/<meta[^>]+>/g, '');
    assert.ok(!/\sstyle\s*=/i.test(sansMeta), `${f} : attribut style= (refusé par style-src 'self')`);
    assert.ok(!/<style[\s>]/i.test(html), `${f} : bloc <style>`);
    assert.ok(!/\son[a-z]+\s*=/i.test(sansMeta), `${f} : gestionnaire on…= en ligne`);
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      assert.match(m[1], /\ssrc="[^"]+"/, `${f} : script sans src`);
      assert.equal(m[2].trim(), '', `${f} : script en ligne`);
    }
    // Seule exception : dans la FAQ, un lien (jamais une ressource) vers la page officielle qui sert de source.
    const officiel = /<a href="https:\/\/www\.(?:impots|service-public)\.gouv\.fr\/[A-Za-z0-9/-]+" rel="noopener noreferrer">/g;
    const sansSources = f === 'faq.html' ? html.replace(officiel, '<a>') : html;
    assert.ok(!/(src|href|action)\s*=\s*["']?\s*(https?:)?\/\//i.test(sansSources), `${f} : ressource ou lien externe`);
    assert.ok(!/javascript:/i.test(html), `${f} : adresse javascript:`);
  }
});

// ---------------------------------------------------------------- Encadrement (clickjacking), côté navigateur

test('L\'appli reste masquée et ne démarre pas dans le cadre d\'une autre page', () => {
  const html = lire('app.html');
  assert.match(html, /<html lang="fr" class="cadre-inconnu">/, 'app.html : masquée par défaut');
  const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]);
  assert.match(scripts[0], /src="js\/anti-cadrage\.js/, 'anti-cadrage.js est le premier script');
  assert.ok(!/type="module"|defer|async/.test(scripts[0]), 'script classique, bloquant : exécuté avant l\'affichage');
  assert.match(lire('css/app.css'), /html\.cadre-inconnu body \{ display: none !important; \}/);
  const garde = lire('js/anti-cadrage.js');
  assert.match(garde, /window\.self !== window\.top/);
  assert.match(garde, /classList\.remove\('cadre-inconnu'\)/);
  // js/app.js refuse de démarrer avant d'avoir rendu ou branché quoi que ce soit.
  const app = lire('js/app.js');
  const iGarde = app.indexOf('if (encadree) throw new Error(');
  assert.ok(iGarde > 0, 'js/app.js : refus de démarrer dans un cadre');
  for (const apres of ['addEventListener(', 'innerHTML', 'function rendre(']) assert.ok(app.indexOf(apres) > iGarde, `le refus précède ${apres}`);
  // Sans JavaScript : le message reste lisible, sans style en ligne.
  assert.match(html, /<noscript><link rel="stylesheet" href="css\/sans-script\.css/);
  assert.match(lire('css/sans-script.css'), /html\.cadre-inconnu body \{ display: block !important; \}/);
  // La page d'accueil se masque aussi si elle est encadrée.
  assert.match(lire('index.html'), /<script src="js\/anti-cadrage\.js/);
  assert.match(lire('css/site.css'), /html\.cadre-inconnu body \{ display: none !important; \}/);
});

// ---------------------------------------------------------------- Une seule source pour le numéro de version

test('Le numéro de version est le même partout (source : package.json) et il est affiché', async () => {
  const { ecarts, versionSource } = await import('../scripts/version.mjs');
  assert.deepEqual(ecarts(), [], 'lancer « node scripts/version.mjs <version> » pour réaligner');
  const v = versionSource();
  assert.match(v, /^\d+\.\d+\.\d+/);
  assert.ok(lire('sw.js').includes(`const VERSION_APPLI = '${v}';`));
  assert.ok(lire('app.html').includes(`<span class="version-appli">v${v}</span>`), 'la version est affichée dans le pied de page de l\'appli');
  assert.ok(lire('README.md').includes(`## État : v${v}`));
  for (const f of PAGES) for (const m of lire(f).matchAll(/\?v=([0-9A-Za-z.-]+)/g)) assert.equal(m[1], v, `${f} : ?v=${m[1]}`);
});

// ---------------------------------------------------------------- En-têtes du serveur (modèle de .htaccess)

const HTACCESS = 'deploiement/htaccess.modele';
/** Valeur d'un en-tête posé par « Header always set Nom "valeur" » (lignes commentées ignorées). */
function enTete(htaccess, nom) {
  const m = htaccess.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n').match(new RegExp(`Header always set ${nom} "([^"]*)"`));
  return m ? m[1] : null;
}

test('Le .htaccess pose tous les en-têtes de sécurité, par mod_headers', () => {
  const h = lire(HTACCESS);
  const csp = directives(enTete(h, 'Content-Security-Policy'));
  assert.deepEqual(csp.get('frame-ancestors'), ["'none'"], 'frame-ancestors \'none\' : aucune page ne peut encadrer l\'appli');
  assert.deepEqual(csp.get('object-src'), ["'none'"]);
  assert.deepEqual(csp.get('base-uri'), ["'none'"]);
  assert.deepEqual(csp.get('form-action'), ["'none'"]);
  for (const [nom, sources] of csp) for (const s of sources) assert.ok(s === "'self'" || s === "'none'", `en-tête : ${nom} ${s}`);
  assert.equal(enTete(h, 'X-Frame-Options'), 'DENY');
  assert.equal(enTete(h, 'X-Content-Type-Options'), 'nosniff');
  assert.equal(enTete(h, 'Referrer-Policy'), 'no-referrer');
  assert.equal(enTete(h, 'Cross-Origin-Opener-Policy'), 'same-origin');
  assert.equal(enTete(h, 'Cross-Origin-Resource-Policy'), 'same-origin');
  const pp = enTete(h, 'Permissions-Policy');
  for (const f of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) assert.ok(pp.includes(`${f}=()`), `Permissions-Policy : ${f}=()`);
  // HSTS : Infomaniak le pose déjà d'office. La ligne existe, commentée, avec le contrôle à faire avant de l'activer.
  assert.equal(enTete(h, 'Strict-Transport-Security'), null, 'HSTS non actif par défaut (risque de doublon avec celui d\'Infomaniak)');
  assert.match(h, /^\s*# Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"/m);
  assert.match(h, /max-age=16000000; includeSubDomains/, 'la valeur posée d\'office par Infomaniak est rappelée');
  assert.match(h, /grep -ci '\^strict-transport-security'/, 'le contrôle « une seule ligne » est écrit à côté');
});

test('L\'en-tête et les balises meta sont cohérents (une ressource doit satisfaire les deux)', () => {
  const entete = directives(enTete(lire(HTACCESS), 'Content-Security-Policy'));
  const pages = [...PAGES, 'deploiement/404.html'];
  for (const f of pages) {
    const meta = directives(cspMeta(lire(f)));
    for (const nom of CHARGEMENT) {
      // Tout ce qu'une page s'autorise par sa balise doit aussi être permis par l'en-tête, sinon la page casse en ligne.
      for (const s of effectif(meta, nom)) if (s !== "'none'") assert.ok(effectif(entete, nom).includes(s), `${f} : ${nom} ${s} permis par la balise mais refusé par l'en-tête`);
    }
    for (const nom of ['base-uri', 'form-action', 'object-src']) assert.deepEqual(meta.get(nom), entete.get(nom), `${f} : ${nom} identique dans la balise et l'en-tête`);
  }
  // L'en-tête vaut aussi pour sw.js : le service worker recharge les fichiers de l'appli par fetch().
  assert.deepEqual(entete.get('connect-src'), ["'self'"], 'connect-src \'self\' dans l\'en-tête, sinon le service worker ne peut rien mettre en cache');
});

test('Chaque directive du .htaccess est protégée par <IfModule>, HTTPS forcé, cache adapté à une PWA', () => {
  const h = lire(HTACCESS);
  // Directives dépendant d'un module : toujours dans un bloc <IfModule> (un module absent ne doit pas donner d'erreur 500).
  const MODULES = { Header: 'mod_headers.c', RewriteEngine: 'mod_rewrite.c', RewriteRule: 'mod_rewrite.c', RewriteCond: 'mod_rewrite.c', AddType: 'mod_mime.c', AddCharset: 'mod_mime.c', ForceType: 'mod_mime.c', AddOutputFilterByType: 'mod_filter.c', Options: 'mod_autoindex.c' };
  const pile = [];
  for (const brute of h.split('\n')) {
    const l = brute.trim();
    if (!l || l.startsWith('#')) continue;
    assert.ok(!/\s#/.test(l.replace(/"[^"]*"/g, '')), `commentaire en fin de directive (refusé par Apache) : ${l}`);
    let m;
    if ((m = l.match(/^<IfModule (\S+)>$/))) { pile.push(m[1]); continue; }
    if (l === '</IfModule>') { pile.pop(); continue; }
    if (/^<\/?(Files|FilesMatch)\b/.test(l)) continue;
    const mot = l.split(/\s+/)[0];
    if (MODULES[mot]) assert.ok(pile.includes(MODULES[mot]), `« ${l.slice(0, 50)} » hors de <IfModule ${MODULES[mot]}>`);
    else assert.ok(['AddDefaultCharset', 'ErrorDocument'].includes(mot), `directive inattendue hors module : ${l.slice(0, 60)}`);
  }
  assert.equal(pile.length, 0, 'blocs <IfModule> équilibrés');
  assert.match(h, /^\s*Options -Indexes$/m);
  assert.match(h, /RewriteCond %\{HTTPS\} !=on\n\s*RewriteCond %\{HTTP:X-Forwarded-Proto\} !=https\n\s*RewriteRule \^ https:\/\/__DOMAINE__%\{REQUEST_URI\} \[R=301,L\]/, 'redirection HTTP → HTTPS vers un domaine fixe');
  assert.ok(!/https:\/\/%\{HTTP_HOST\}/.test(h), 'jamais de redirection vers le nom d\'hôte fourni par le visiteur');
  assert.match(h, /AddType application\/manifest\+json \.webmanifest/);
  assert.match(h, /AddType font\/woff2 \.woff2/);
  // Fichiers cachés et fichiers hors publication.
  assert.match(h, /RewriteRule \(\^\|\/\)\\\.\(\?!well-known\(\/\|\$\)\) - \[R=404,L\]/, 'fichiers cachés refusés, sauf /.well-known/');
  for (const x of ['tests', 'outils', 'scripts', 'bat', 'ps1', 'md', 'lmnp', 'phtml']) assert.match(h, new RegExp(`[(|]${x}[|)]`), `règle de blocage : ${x}`);
  // Cache : rien de long, sauf les polices (immutable) et les icônes (une semaine).
  const sansCommentaire = h.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  assert.match(sansCommentaire, /Header always set Cache-Control "no-cache"\n/, 'par défaut : toujours revalider');
  const longs = [...sansCommentaire.matchAll(/<FilesMatch "([^"]+)">\s*Header always set Cache-Control "([^"]+)"/g)].filter((m) => /max-age=[1-9]/.test(m[2])).map((m) => m[1]);
  assert.deepEqual(longs, ['\\.woff2$', '\\.(png|svg|ico|webp)$'], 'seuls les polices et les icônes ont un cache long');
  const court = sansCommentaire.match(/<FilesMatch "\^\(([^"]+)\)\$">\s*Header always set Cache-Control "no-cache, max-age=0"/);
  for (const f of ['sw\\.js', 'app\\.html', 'index\\.html', 'manifest\\.webmanifest']) assert.ok(court && court[1].includes(f), `jamais de cache long pour ${f}`);
});

// ---------------------------------------------------------------- Publication par liste blanche

test('La publication ne contient que les fichiers du site, avec leurs empreintes', async () => {
  const { publier } = await import('../scripts/publier.mjs');
  const os = await import('node:os');
  const path = await import('node:path');
  const crypto = await import('node:crypto');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lmnp-publication-'));
  try {
    const sortie = path.join(tmp, 'dist');
    const r = publier({ sortie });
    const chemins = r.fichiers.map((f) => f.chemin);
    // Rien de ce qui sert au développement.
    for (const c of chemins) {
      assert.ok(!/^(tests|outils|scripts|deploiement|\.github|\.git)\//.test(c), `dossier de développement publié : ${c}`);
      assert.ok(!/\.(bat|ps1|py|md|mjs|lmnp|yml|json)$/.test(c), `fichier de développement publié : ${c}`);
      assert.ok(!/^(package\.json|README\.md|SECURITY\.md|LICENSE|\.gitignore|eslint\.config\.mjs)$/.test(c), `fichier du dépôt publié : ${c}`);
    }
    // Tout ce dont le site a besoin.
    for (const c of ['index.html', 'app.html', 'mentions-legales.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'sw.js', 'manifest.webmanifest', '404.html', 'robots.txt', 'js/app.js', 'js/engine.js', 'js/vues/index.js', 'css/app.css',
      'fonts/outfit-latin-700-normal.woff2', 'fonts/OFL-Outfit.txt', 'icons/icone-192.png', 'icons/icone-masquable-512.png']) assert.ok(chemins.includes(c), `absent de la publication : ${c}`);
    // Copie exacte, et empreintes vérifiables.
    const sommes = fs.readFileSync(path.join(sortie, 'SHA256SUMS'), 'utf8').trim().split('\n').map((l) => l.split('  '));
    assert.equal(sommes.length, chemins.length);
    for (const [empreinte, chemin] of sommes) {
      const octets = fs.readFileSync(path.join(sortie, chemin));
      assert.equal(crypto.createHash('sha256').update(octets).digest('hex'), empreinte, chemin);
      const source = { '404.html': 'deploiement/404.html', 'robots.txt': 'deploiement/robots.txt' }[chemin] || chemin;
      assert.ok(octets.equals(fs.readFileSync(new URL('../' + source, import.meta.url))), `${chemin} : copie exacte de ${source}`);
    }
    // Sans domaine : pas de .htaccess, et c'est dit. security.txt non complété : pas publié, et c'est dit.
    assert.ok(!chemins.includes('.htaccess'));
    assert.ok(r.avertissements.some((a) => /--domaine/.test(a)));
    if (/A-COMPLETER/.test(lire('.well-known/security.txt'))) {
      assert.ok(!chemins.includes('.well-known/security.txt'), 'un security.txt non complété n\'est pas publié');
      assert.ok(r.avertissements.some((a) => /security\.txt/.test(a)));
      assert.throws(() => publier({ sortie, domaine: 'exemple.fr', strict: true }), /Publication incomplète/);
    }
    // Avec le domaine : .htaccess complet, sans marqueur restant.
    const avec = publier({ sortie, domaine: 'exemple.fr' });
    const htaccess = fs.readFileSync(path.join(sortie, '.htaccess'), 'utf8');
    assert.ok(avec.fichiers.some((f) => f.chemin === '.htaccess'));
    assert.ok(!htaccess.includes('__DOMAINE__') && htaccess.includes('https://exemple.fr%{REQUEST_URI}'));
    for (const mauvais of ['https://exemple.fr', 'www.exemple.fr/', 'EXEMPLE.FR', 'exemple', 'a b.fr', '../x.fr', 'exemple.fr%{X}']) assert.throws(() => publier({ sortie, domaine: mauvais }), /Domaine/);
    // Le dossier de sortie ne peut pas être le dépôt lui-même.
    assert.throws(() => publier({ sortie: new URL('..', import.meta.url).pathname }), /refusé/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  assert.match(lire('.gitignore'), /^dist\/$/m, 'dist/ n\'est pas enregistré dans le dépôt');
});

// ---------------------------------------------------------------- Security.txt (RFC 9116)

test('Security.txt existe, au bon endroit, sans adresse inventée', () => {
  const s = lire('.well-known/security.txt');
  const champs = s.split('\n').filter((l) => l && !l.startsWith('#'));
  assert.equal(champs.filter((l) => l.startsWith('Contact:')).length, 1);
  assert.equal(champs.filter((l) => l.startsWith('Expires:')).length, 1, 'Expires une seule fois (RFC 9116)');
  assert.ok(champs.some((l) => l.startsWith('Preferred-Languages:')));
  // Tant que le propriétaire n'a pas fourni l'adresse, le fichier dit clairement ce qui manque.
  if (/A-COMPLETER/.test(s)) assert.match(s, /À COMPLÉTER/);
  else { assert.match(s, /^Contact: (mailto:|https:\/\/)\S+$/m); assert.ok(Number.isFinite(Date.parse(s.match(/^Expires: (\S+)$/m)[1]))); }
});

// ---------------------------------------------------------------- Serveur local et lanceur Windows

test('Toute commande de serveur local documentée n\'écoute que l\'ordinateur lui-même', () => {
  let n = 0;
  for (const f of ['README.md', 'package.json', 'SECURITY.md', 'tests/navigateur_injection.py']) {
    for (const m of lire(f).matchAll(/python3? -m http\.server[^\n"`)]*/g)) { n++; assert.match(m[0], /--bind 127\.0\.0\.1/, `${f} : ${m[0]}`); }
  }
  assert.ok(n >= 2, 'la commande est bien documentée (README et package.json)');
  assert.match(lire('README.md'), /Ne rangez jamais vos fichiers `\.lmnp`/);
});

test('Le lanceur Windows n\'ouvre pas le navigateur sur le serveur d\'un autre programme', () => {
  const bat = fs.readFileSync(new URL('../Lancer LMNP pas a pas.bat', import.meta.url));
  const texteBat = bat.toString('latin1');
  assert.match(texteBat, /^"%SystemRoot%\\System32\\WindowsPowerShell\\v1\.0\\powershell\.exe" -NoProfile /m, 'PowerShell appelé par son chemin complet');
  assert.ok(!/^powershell /m.test(texteBat), 'plus d\'appel à « powershell » résolu par le dossier courant');
  assert.ok(texteBat.split('\n').slice(0, -1).every((l) => l.endsWith('\r')), '.bat : fins de ligne CRLF');
  assert.ok(bat.every((o) => o < 0x80), '.bat : ASCII seulement');
  const brut = fs.readFileSync(new URL('../outils/serveur.ps1', import.meta.url));
  assert.deepEqual([...brut.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'serveur.ps1 : UTF-8 avec BOM (sinon Windows PowerShell lit mal les accents)');
  const ps1 = brut.toString('utf8');
  assert.ok(ps1.split('\n').slice(0, -1).every((l) => l.endsWith('\r')), 'serveur.ps1 : fins de ligne CRLF');
  // Port occupé : le navigateur ne s'ouvre que si la réponse porte la signature de ce lanceur.
  const debut = ps1.indexOf('try { $ecoute.Start() } catch {');
  const bloc = ps1.slice(debut, ps1.indexOf("Read-Host 'Appuyez sur Entrée pour fermer'; exit 1", debut));
  assert.match(bloc, /\$notre = \(\[string\]\$essai\.Headers\['X-LMNP-Lanceur'\] -eq \$signature\)/);
  assert.equal((bloc.match(/Start-Process/g) || []).length, 1);
  assert.ok(bloc.indexOf('if ($notre) {') < bloc.indexOf('Start-Process') && bloc.indexOf('Start-Process') < bloc.indexOf('} else {'), 'Start-Process seulement dans la branche « c\'est bien notre serveur »');
  assert.match(ps1, /\$rep\.Headers\.Add\('X-LMNP-Lanceur', \$signature\)/);
  // Même politique que l'hébergement, et exclusions calculées sur le chemin normalisé.
  const csp = (ps1.match(/'Content-Security-Policy', "([^"]+)"/) || [])[1];
  assert.equal(csp, enTete(lire(HTACCESS), 'Content-Security-Policy'), 'outils/serveur.ps1 et le .htaccess envoient la même politique');
  assert.match(ps1, /\$relatif -notmatch '\^\(outils\|tests\|scripts\|deploiement\|dist\)\[\\\\\/\]'/);
  assert.match(lire('.gitattributes'), /^\*\.bat -text$/m);
});

// ---------------------------------------------------------------- Intégration continue et déploiement

const usesDe = (yml) => [...yml.matchAll(/^\s*(?:- )?uses:\s*(\S+)(.*)$/gm)].map((m) => ({ action: m[1], suite: m[2] }));

test('Le fichier de tests de l\'intégration continue a des droits minimaux et des actions épinglées', () => {
  const yml = lire('.github/workflows/tests.yml');
  assert.match(yml, /^permissions:\n {2}contents: read\n/m, 'jeton en lecture seule');
  assert.ok(!/pull_request_target|write-all|contents: write|id-token: write/.test(yml), 'ni pull_request_target ni droit d\'écriture');
  for (const u of usesDe(yml)) {
    assert.ok(/@[0-9a-f]{40}$/.test(u.action) || /# TODO: épingler par SHA \(non vérifié\)/.test(u.suite), `action non épinglée par l'empreinte de son commit : ${u.action}`);
    if (/@[0-9a-f]{40}$/.test(u.action)) assert.match(u.suite, /# v\d+\.\d+\.\d+/, `${u.action} : étiquette correspondante en commentaire`);
  }
  assert.ok(usesDe(yml).length >= 5);
  assert.match(yml, /node --test tests\/\*\.test\.mjs/);
  assert.match(yml, /npm ci --ignore-scripts/);
  assert.match(yml, /npx eslint \./);
  assert.match(yml, /gitleaks\/gitleaks-action@/);
  const secrets = [...yml.matchAll(/secrets\.([A-Z_]+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(secrets)], ['GITHUB_TOKEN'], 'aucun secret de déploiement dans le fichier de tests');
});

test('L\'exemple de déploiement Infomaniak est manuel, protégé par un environnement, sans secret en clair', () => {
  const nom = '.github/workflows/deploiement-infomaniak.yml.exemple';
  const yml = lire(nom);
  const actif = yml.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  assert.ok(!existe('.github/workflows/deploiement-infomaniak.yml'), 'l\'exemple n\'est pas actif tant que les réglages ne sont pas créés');
  assert.match(actif, /^on:\n {2}workflow_dispatch:/m, 'déclenchement manuel seulement');
  assert.ok(!/^\s+(push|pull_request|pull_request_target|schedule):/m.test(actif), 'aucun déclenchement automatique');
  assert.match(actif, /^permissions:\n {2}contents: read\n/m);
  for (const u of usesDe(actif)) assert.ok(/@[0-9a-f]{40}$/.test(u.action) || /# TODO: épingler par SHA \(non vérifié\)/.test(u.suite), `action non épinglée : ${u.action}`);
  // Les secrets n'apparaissent que dans le job protégé par l'environnement.
  const [construire, deployer] = actif.split(/^ {2}deployer:$/m);
  assert.ok(deployer, 'job « deployer »');
  assert.ok(!/secrets\./.test(construire), 'le job qui exécute le code du dépôt ne voit aucun secret');
  assert.match(deployer, /environment: \$\{\{ inputs\.cible \}\}/);
  assert.match(deployer, /StrictHostKeyChecking=yes/);
  assert.ok(!/StrictHostKeyChecking=no/.test(actif));
  assert.match(construire, /node scripts\/publier\.mjs --domaine="\$DOMAINE" --strict --sortie=_site/, 'seul le dossier de publication est envoyé');
  assert.match(deployer, /rsync [^\n]*--checksum/);
  assert.ok(!/\bftp:\/\//.test(actif), 'pas de FTP dans la partie active');
  assert.match(yml, /ed25519/);
  assert.match(yml, /VARIANTE DÉCONSEILLÉE — hébergement Starter/);
  assert.match(yml, /ftp:ssl-force true/, 'la variante Starter impose le chiffrement ou échoue');
  // Aucune valeur d'identifiant écrite en dur.
  assert.ok(!/BEGIN [A-Z ]*PRIVATE KEY|@[a-z0-9.-]+\.ftp\.infomaniak\.com/.test(yml));
});

test('Aucune dépendance d\'exécution ; les outils de développement sont figés', () => {
  const pkg = JSON.parse(lire('package.json'));
  assert.equal(pkg.dependencies, undefined, 'l\'appli n\'a aucune dépendance d\'exécution');
  assert.equal(pkg.scripts.postinstall, undefined);
  for (const [nom, version] of Object.entries(pkg.devDependencies || {})) assert.match(version, /^\d+\.\d+\.\d+$/, `${nom} : version exacte, sans ^ ni ~`);
  assert.ok(pkg.devDependencies['eslint-plugin-no-unsanitized']);
  const verrou = JSON.parse(lire('package-lock.json'));
  for (const [nom, version] of Object.entries(pkg.devDependencies)) {
    const p = verrou.packages[`node_modules/${nom}`];
    assert.equal(p.version, version, `package-lock.json : ${nom}`);
    assert.match(p.integrity, /^sha512-/);
    assert.equal(p.dev, true, `${nom} : dépendance de développement`);
  }
  assert.ok(Object.values(verrou.packages).every((p) => p.dev === true || p === verrou.packages['']), 'tout l\'arbre est en développement seulement');
  // Aucun fichier de l'appli n'importe un paquet : seulement des chemins relatifs.
  for (const dir of ['js', 'js/vues', 'js/millesimes']) for (const f of fs.readdirSync(new URL('../' + dir, import.meta.url))) {
    if (!f.endsWith('.js')) continue;
    for (const m of lire(`${dir}/${f}`).matchAll(/(?:^|\n)\s*import\s[^'"\n]*?['"]([^'"]+)['"]/g)) assert.match(m[1], /^\.\.?\//, `${dir}/${f} importe « ${m[1]} »`);
  }
  assert.match(lire('eslint.config.mjs'), /'no-unsanitized\/property': 'error'/);
});

test('Aucun secret ni fichier de dossier dans les fichiers du dépôt', () => {
  const MOTIFS = [
    ['clé privée', new RegExp('-----BEGIN [A-Z ]*PRIVATE ' + 'KEY-----')],
    ['jeton GitHub', new RegExp('\\b(ghp|gho|ghs|ghu)_[A-Za-z0-9]{36}\\b|\\bgithub_' + 'pat_[A-Za-z0-9_]{20,}')],
    ['clé AWS', new RegExp('\\bAKIA' + '[0-9A-Z]{16}\\b')],
    ['clé de paiement', new RegExp('\\b(sk|rk)_live_' + '[A-Za-z0-9]{16,}')],
    ['mot de passe en dur', /(mot_?de_?passe|password|passwd)\s*[:=]\s*['"][^'"$<{\s][^'"]{5,}['"]/i],
  ];
  const visites = [];
  const visiter = (dir) => {
    for (const e of fs.readdirSync(new URL('../' + dir, import.meta.url), { withFileTypes: true })) {
      const chemin = (dir ? dir + '/' : '') + e.name;
      if (e.isDirectory()) { if (!['.git', 'node_modules', 'dist'].includes(e.name)) visiter(chemin); continue; }
      assert.ok(!/\.(lmnp|pem|key|p12|pfx|env)$/i.test(e.name) && e.name !== '.env' && !/^id_(rsa|ed25519)/.test(e.name), `fichier sensible dans le dépôt : ${chemin}`);
      if (!/\.(js|mjs|json|html|css|md|yml|exemple|txt|ps1|bat|py|modele|webmanifest|svg)$/.test(e.name) || e.name === 'package-lock.json') continue;
      visites.push(chemin);
      const texte = lire(chemin);
      for (const [nom, re] of MOTIFS) assert.ok(!re.test(texte), `${chemin} : ${nom}`);
    }
  };
  visiter('');
  assert.ok(visites.length > 60);
});

test('Inscription (v0.10) : le modèle .htaccess laisse passer ses 4 pages, son dossier a sa propre politique, le dépôt ne l\'efface pas', () => {
  const ht = lire('deploiement/htaccess.modele');
  const iExc = ht.indexOf('RewriteRule ^inscription/(inscription|confirmer|desinscrire|contact)\\.php$ - [L]');
  const iPhp = ht.indexOf('RewriteRule \\.(php\\d?|phtml|phar|cgi|pl)$ - [R=404,L,NC]');
  assert.ok(iExc > 0 && iPhp > iExc, 'exception de l\'inscription placée avant le refus des .php');
  const ins = lire('serveur/inscription/.htaccess');
  assert.match(ins, /Content-Security-Policy "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"/);
  assert.match(ins, /Require all denied/);
  assert.match(lire('.github/workflows/deploiement-infomaniak.yml.exemple'), /--delete-after --exclude=\/inscription\//);
});

test('référencement : avec le domaine, adresse canonique, plan du site, robots.txt et données structurées sûres', async () => {
  const { publier } = await import('../scripts/publier.mjs');
  const os = await import('node:os');
  const { join } = await import('node:path');
  const sortie = fs.mkdtempSync(join(os.tmpdir(), 'lmnp-seo-'));
  const r = publier({ sortie, domaine: 'exemple.fr' });
  const chemins = r.fichiers.map((f) => f.chemin);
  assert.ok(chemins.includes('sitemap.xml') && chemins.includes('icons/partage-1200x630.png'));
  const index = fs.readFileSync(join(sortie, 'index.html'), 'utf8');
  assert.ok(index.includes('<link rel="canonical" href="https://exemple.fr/">'));
  assert.ok(index.includes('<meta property="og:image" content="https://exemple.fr/icons/partage-1200x630.png">'));
  // Un seul script en ligne : le bloc de données JSON-LD, jamais exécuté, sans « < » qui fermerait la balise.
  const enLigne = [...index.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(enLigne.length, 1);
  assert.match(enLigne[0][1], /type="application\/ld\+json"/);
  assert.ok(!enLigne[0][2].includes('<'));
  const ld = JSON.parse(enLigne[0][2]);
  assert.ok(ld['@graph'].some((x) => x['@type'] === 'WebApplication' && ['39.00', '45.00'].includes(x.offers.price) && (x.offers.price === '45.00' || x.offers.priceValidUntil === '2027-03-31')));
  assert.ok(!JSON.stringify(ld).includes('__DOMAINE__'));
  const robots = fs.readFileSync(join(sortie, 'robots.txt'), 'utf8');
  assert.match(robots, /^Sitemap: https:\/\/exemple\.fr\/sitemap\.xml$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(!/^Disallow:/m.test(robots));
  const plan = fs.readFileSync(join(sortie, 'sitemap.xml'), 'utf8');
  assert.ok(plan.includes('<loc>https://exemple.fr/</loc>') && !/<loc>[^<]*app\.html/.test(plan));
  // L'appli n'apparaît pas dans les résultats ; la vitrine, oui.
  assert.match(lire('app.html'), /<meta name="robots" content="noindex">/);
  // Le dépôt est un site d'essai, caché aux moteurs ; sur le vrai domaine, chaque page du plan est visible, avec son adresse unique.
  const { PAGES_PUBLIQUES, pageIndexable } = await import('../scripts/publier.mjs');
  assert.deepEqual([...plan.matchAll(/<loc>https:\/\/exemple\.fr\/([^<]*)<\/loc>/g)].map((m) => m[1] || 'index.html'), PAGES_PUBLIQUES);
  for (const p of PAGES_PUBLIQUES) {
    assert.match(lire(p), /<meta name="robots" content="noindex"><!-- lmnp:essai/, p);
    const h = fs.readFileSync(join(sortie, p), 'utf8');
    assert.ok(!/name="robots"|lmnp:essai/.test(h), `${p} : visible`);
    assert.equal([...h.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1]).join(), `https://exemple.fr/${p === 'index.html' ? '' : p}`);
    assert.match(h, /<title>[^<]{20,}<\/title>/); assert.match(h, /<meta name="description" content="[^"]{60,}"/);
  }
  assert.throws(() => pageIndexable('<head></head>', 'x.html', 'exemple.fr'), /marqueur/);
  // robots.txt : chaque ligne est vide, un commentaire ou une directive (une ligne mal coupée y est restée jusqu'à la v0.24).
  for (const l of robots.split('\n')) assert.match(l, /^$|^#|^User-agent: (\*|[A-Za-z-]+)$|^Allow: \/$|^Sitemap: https:\S+$/, l);
  fs.rmSync(sortie, { recursive: true, force: true });
});

test('publication : refuse de vider un dossier qu\'elle n\'a pas produit', async () => {
  const { publier } = await import('../scripts/publier.mjs');
  const os = await import('node:os');
  const { join } = await import('node:path');
  const sortie = fs.mkdtempSync(join(os.tmpdir(), 'lmnp-autre-'));
  fs.writeFileSync(join(sortie, 'photo.txt'), 'à garder');
  assert.throws(() => publier({ sortie }), /non vide/);
  assert.equal(fs.readFileSync(join(sortie, 'photo.txt'), 'utf8'), 'à garder');
  fs.rmSync(sortie, { recursive: true });
});

test('« Renoncer au contrat ici » : sur chaque page du site dès que la vente est ouverte, nulle part avant', async () => {
  const { publier } = await import('../scripts/publier.mjs');
  const os = await import('node:os'), path = await import('node:path'), fsm = await import('node:fs');
  const d = fsm.mkdtempSync(path.join(os.tmpdir(), 'renoncer-'));
  try {
    const pages = ['index.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'mentions-legales.html'];
    publier({ sortie: path.join(d, 'a') });
    publier({ sortie: path.join(d, 'b'), essai: 'B' + 'A'.repeat(86), licence: 'https://licence-essai.exemple.fr' });
    for (const p of pages) {
      assert.ok(!fsm.readFileSync(path.join(d, 'a', p), 'utf8').includes('/renoncer.php'), p);
      assert.ok(fsm.readFileSync(path.join(d, 'b', p), 'utf8').includes('href="https://licence-essai.exemple.fr/renoncer.php"'), p);
    }
  } finally { fsm.rmSync(d, { recursive: true, force: true }); }
});

test('FAQ : chaque question a sa réponse, et les données structurées reprennent le texte affiché', async () => {
  const { publier, questionsStructurees } = await import('../scripts/publier.mjs');
  const os = await import('node:os'), path = await import('node:path'), fsm = await import('node:fs');
  const page = lire('faq.html'), d = fsm.mkdtempSync(path.join(os.tmpdir(), 'faq-'));
  try {
    assert.equal(questionsStructurees(page).mainEntity.length, (page.match(/<h3 /g) || []).length);
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'deux ancres du même nom');
    publier({ sortie: path.join(d, 'a'), domaine: 'exemple-lmnp.fr' });
    const publiee = fsm.readFileSync(path.join(d, 'a', 'faq.html'), 'utf8');
    assert.match(publiee, /<link rel="canonical" href="https:\/\/exemple-lmnp\.fr\/faq\.html">/);
    const ld = JSON.parse(publiee.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(ld['@type'], 'FAQPage');
    assert.ok(!publiee.includes('noindex'));
    assert.ok(!page.includes('application/ld+json'));
    // La FAQ est en bas de chaque page, avec les mentions légales.
    for (const p of PAGES) if (p !== 'faq.html') assert.match(lire(p).slice(lire(p).lastIndexOf('<footer')), /<a href="faq\.html">FAQ<\/a>/, p);
  } finally { fsm.rmSync(d, { recursive: true, force: true }); }
});
