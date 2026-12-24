import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decouper } from '../js/chemin.js';
import { listeBlanche } from '../scripts/publier.mjs';

const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url));
const tampon = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);

test('Accueil : chaque scène se découpe en images WebP, et a son image fixe', async () => {
  const js = lire('js/chemin.js').toString();
  const scenes = JSON.parse((js.match(/const SCENES = (\[.*\]);/) || [])[1].replaceAll('Infinity', '0'));
  assert.equal(scenes.length, 7);
  for (let n = 1; n <= 7; n++) {
    const images = decouper(tampon(lire(`img/accueil/scene-${n}.bin`)));
    assert.ok(images.length > scenes[n - 1][0], `scène ${n} : image d'arrivée présente`);
    assert.ok(images.length >= scenes[n - 1][0] + scenes[n - 1][1], `scène ${n} : images du clin d'œil présentes`);
    for (const im of images) assert.match(Buffer.from(await im.slice(0, 12).arrayBuffer()).toString('latin1'), /^RIFF[^]{4}WEBP$/);
    const fixe = lire(`img/accueil/fixe-${n}.webp`);
    assert.ok(fixe.equals(Buffer.from(await images[scenes[n - 1][0]].arrayBuffer())), `scène ${n} : l'image fixe est l'image d'arrivée`);
  }
});

test('Accueil : un fichier de scène abîmé est refusé, jamais lu de travers', () => {
  const bon = lire('img/accueil/scene-1.bin');
  assert.throws(() => decouper(tampon(bon.subarray(0, bon.length - 1))));
  assert.throws(() => decouper(tampon(Buffer.concat([bon, Buffer.from([0])]))));
  assert.throws(() => decouper(tampon(Buffer.from('<!doctype html><title>404</title>'))));
  const faux = Buffer.from(bon); faux.write('XXXX', 4 + 4 * faux.readUInt32LE(0)); assert.throws(() => decouper(tampon(faux)), /illisible/);
  assert.throws(() => decouper(new ArrayBuffer(0)));
  assert.throws(() => decouper(new ArrayBuffer(3 * 1024 * 1024)));
});

test('Accueil : sept étapes, un seul formulaire, les liens utiles sans script', () => {
  const html = lire('index.html').toString();
  assert.equal([...html.matchAll(/class="a-halte /g)].length, 7);
  assert.equal([...html.matchAll(/class="a-palier /g)].length, 7);
  assert.equal([...html.matchAll(/<form [^>]*id="form-acces"/g)].length, 1);
  assert.equal([...html.matchAll(/<h1/g)].length, 1);
  const page = html.replace(/<dialog[\s\S]*?<\/dialog>/g, ''), resultat = html.match(/<dialog[^>]*id="dlg-resultat"[\s\S]*?<\/dialog>/)[0];
  assert.equal([...page.matchAll(/data-acces/g)].length, 1, 'un seul bouton « Créer mon accès » sur la page : le flottant, dès l\'arrivée');
  assert.equal([...html.matchAll(/data-acces/g)].length, 2, 'et un seul autre, dans la fenêtre du résultat de la simulation');
  assert.match(resultat, /data-acces hidden/, 'caché tant que le réel ne convient pas');
  assert.match(html, /<a class="a-btn a-fort a-flottant"/);
  for (const m of html.matchAll(/<a [^>]*data-acces[^>]*>/g)) assert.match(m[0], /href="#form-acces"/);
  const css = lire('css/accueil.css').toString();
  assert.match(css, /prefers-reduced-motion: reduce/);
  for (const m of html.matchAll(/\b(a-(?:e|p)\d|a-m\d\d)\b/g)) assert.ok(css.includes(`.${m[1]} {`), `position de ${m[1]}`);
});

test('Accueil : un seul seuil (1180 px) dans le CSS, le dessin et le script, sans trou entre les deux', () => {
  const css = lire('css/accueil.css').toString(), html = lire('index.html').toString(), js = lire('js/chemin.js').toString();
  assert.match(css, /@media \(min-width: 1180px\) \{/);
  assert.match(css, /@media \(max-width: 1179\.98px\) \{/);
  assert.ok(!/max-width: 1179px/.test(css));
  assert.match(html, /<source media="\(min-width: 1180px\)" srcset="img\/accueil\/chemin-large\.webp"/);
  assert.match(js, /matchMedia\('\(min-width: 1180px\)'\)/);
});

test('Accueil : chaque texte d\'étape est à la hauteur de son palier, dans les deux dessins', () => {
  const js = lire('js/chemin.js').toString(), css = lire('css/accueil.css').toString();
  const tab = (nom) => JSON.parse(js.match(new RegExp(`const ${nom} = (\\[[\\s\\S]*?\\n\\]);`))[1].replace(/,\s*\]$/, ']').replace(/\],\s*\n\s*\]/g, ']]'));
  for (const nom of ['MARCHES', 'MARCHES_LARGES']) {
    const m = tab(nom);
    assert.equal(m.length, 25);
    const paliers = m.filter((x) => x.length === 3);
    assert.deepEqual(paliers.map((x) => x[2]), [1, 2, 3, 4, 5, 6, 7]);
    paliers.forEach((x, i) => assert.match(css, new RegExp(`\\.a-e${i + 1} \\{ top: ${(x[1] * 100).toFixed(2).replace(/\.?0+$/, '')}`), `${nom} : étape ${i + 1}`));
  }
});

test('Accueil : les scènes animées ne vont jamais dans le cache hors ligne, leurs images fixes si', () => {
  const sw = lire('sw.js').toString();
  assert.ok(!/\.bin'/.test(sw), 'aucun .bin dans sw.js');
  for (let n = 1; n <= 7; n++) assert.ok(sw.includes(`'./img/accueil/fixe-${n}.webp'`), `fixe-${n}.webp en cache`);
  const js = lire('js/chemin.js').toString();
  for (const m of js.matchAll(/(?:fetch\(|\.src = )`([^`]+)`/g)) assert.match(m[1], /^img\/accueil\//, 'le script ne demande que des fichiers du site');
});

test('Accueil : le script accepte toutes les vraies scènes (aucune ne bascule sur son image fixe)', () => {
  const js = lire('js/chemin.js').toString();
  const scenes = JSON.parse(js.match(/const SCENES = (\[.*\]);/)[1].replaceAll('Infinity', '0'));
  const min = js.match(/images\.length < (Math\.max\(s\.arrivee \+ 1, s\.arrivee \+ s\.clin\))/);
  assert.ok(min, 'contrôle du nombre d\'images introuvable');
  scenes.forEach(([a, g], i) => {
    const n = decouper(tampon(lire(`img/accueil/scene-${i + 1}.bin`))).length;
    assert.ok(n >= Math.max(a + 1, a + g), `scène ${i + 1} : ${n} images pour ${Math.max(a + 1, a + g)} attendues`);
  });
});

test('chemin : le texte d\'une étape paraît une marche avant, la phrase en gras attend la scène', () => {
  const js = fs.readFileSync(new URL('../js/chemin.js', import.meta.url), 'utf8'), css = fs.readFileSync(new URL('../css/accueil.css', import.meta.url), 'utf8');
  const avance = Number(js.match(/const AVANCE = ([\d.]+);/)[1]);
  assert.ok(avance >= 1 && avance < 1.5, 'une marche, pas deux');
  assert.match(js, /toggle\('la', position >= PALIERS\[j\] - AVANCE\)/);
  assert.match(js, /toggle\('arrive', position >= PALIERS\[j\] - 0\.35\)/);
  assert.match(css, /\.a-halte\.la > :not\(\.a-clin\), \.a-anime \.a-halte\.arrive > \.a-clin \{ opacity: 1;/);
  assert.match(css, /\.a-anime \.a-halte > \.a-video \{ visibility: hidden;/, 'un lien vidéo pas encore affiché ne reçoit ni clic ni clavier');
});

test('première page : l\'étape 1 prend la place du titre quand on descend ; sans script, le titre reste', () => {
  const js = lire('js/chemin.js').toString(), css = lire('css/accueil.css').toString();
  assert.match(js, /classList\.toggle\('parti', LARGE\.matches && scrollY > seuil\)/);
  assert.match(css, /\.a-intro\.parti \{ opacity: 0; visibility: hidden;/);
  assert.match(css, /html:not\(\.a-anime\) \.a-e1 \{ display: none; \}/);
  assert.ok(!/\.a-(intro|flottant)[^{]*\{[^}]*animation:/.test(css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/, '')), 'aucune entrée animée hors de « no-preference »');
});

test('vidéos de l\'accueil : trois vidéos, deux formats publiés, jamais dans le cache hors ligne, rien de téléchargé avant le clic', () => {
  const html = lire('index.html').toString(), js = lire('js/site.js').toString(), sw = lire('sw.js').toString();
  assert.match(html, /<video id="video-site" controls playsinline preload="none"><track kind="captions" srclang="fr" label="Français" src="video\/presentation\.vtt\?v=[\d.]+"><\/video>/);
  assert.match(html, /<h2 id="t-video">.*<small>\(voix(?: |&nbsp;): elevenlabs\.io\)<\/small><\/h2>/);   // voix de l'offre gratuite : ElevenLabs doit être cité dans le titre
  assert.ok(!/video\/[^']*\.mp4'/.test(sw), 'aucune vidéo dans sw.js');
  assert.match(sw, /endsWith\('\.mp4'\)\) return;/);
  assert.match(js, /video\.src = `\$\{fichier\}\.mp4\$\{version\}`/);   // adresse différente à chaque version
  const liens = (cl) => [...html.matchAll(new RegExp(`<a${cl} data-video="([^"]+)"`, 'g'))].map((m) => m[1]);
  assert.deepEqual(liens(''), ['presentation', 'reel', 'faux-pas'], 'fenêtre des vidéos');
  assert.deepEqual(liens(' class="a-video"'), ['presentation', 'reel', 'faux-pas'], 'le long du chemin');
  assert.deepEqual([1, 3, 6].map((n) => new RegExp(`a-e${n}">(?:(?!</div>).)*class="a-video" data-video="([^"]+)"`).exec(html)?.[1]), ['presentation', 'reel', 'faux-pas'], 'étapes 1, 3 et 6');
  const publies = listeBlanche();
  for (const nom of ['presentation', 'reel', 'faux-pas']) {
    assert.match(html, new RegExp(`data-video="${nom}" href="video/${nom}-large\\.mp4\\?v=[\\d.]+"`));   // sans script, le lien ouvre la vidéo
    assert.match(lire(`video/${nom}.vtt`).toString(), /^WEBVTT\n/);
    assert.ok(publies.includes(`video/${nom}.vtt`), `${nom} : sous-titres publiés`);
    for (const f of ['large', 'vertical']) {
      const v = lire(`video/${nom}-${f}.mp4`);
      assert.equal(v.subarray(4, 8).toString('latin1'), 'ftyp', `${nom} ${f} : fichier MP4`);
      assert.ok(v.length < 12e6, `${nom} ${f} : moins de 12 Mo`);
      assert.ok(v.indexOf('moov') < v.indexOf('mdat'), `${nom} ${f} : lecture possible avant la fin du téléchargement`);
      lire(`video/${nom}-${f}.webp`);
      assert.ok(publies.includes(`video/${nom}-${f}.mp4`) && publies.includes(`video/${nom}-${f}.webp`), `${nom} ${f} : publié`);
    }
  }
});
