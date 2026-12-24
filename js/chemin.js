// Page d'accueil : le chemin des sept étapes. Un pion descend les marches quand on fait défiler la page,
// et chaque palier joue une petite scène. Rien n'est indispensable ici : sans ce script, la page affiche
// le chemin, les sept étapes et le formulaire.
//
// Les scènes sont des images calculées à l'avance. Chaque fichier img/accueil/scene-N.bin contient :
// le nombre d'images (4 octets), la taille de chacune (4 octets), puis les images WebP bout à bout.
// Il n'est demandé qu'à l'approche de son palier. Si le visiteur a réduit les animations ou économise
// ses données, ou si le fichier ne se lit pas, le palier affiche son image fixe.

// marches : [horizontal, vertical] en parts du dessin ; un nombre en troisième position = palier d'étape
const MARCHES = [
  [0.3357,  0.1421,  1], [0.4264,  0.1763], [0.5,  0.2076], [0.5736,  0.2389],
  [0.6643,  0.2732,  2], [0.5736,  0.3075], [0.5,  0.3388], [0.4264,  0.3701],
  [0.3357,  0.4043,  3], [0.4264,  0.4386], [0.5,  0.4699], [0.5736,  0.5012],
  [0.6643,  0.5354,  4], [0.5736,  0.5697], [0.5,  0.601], [0.4264,  0.6323],
  [0.3357,  0.6666,  5], [0.4264,  0.7008], [0.5,  0.7321], [0.5736,  0.7634],
  [0.6643,  0.7977,  6], [0.5736,  0.832], [0.5,  0.8633], [0.4264,  0.8946],
  [0.3357,  0.9288,  7],
];
// Ordinateur (dessin chemin-large.webp, même règle de largeur que css/accueil.css) : mêmes hauteurs, paliers écartés.
const MARCHES_LARGES = [
  [0.2696,  0.1421,  1], [0.3848,  0.1763], [0.5,  0.2076], [0.6151,  0.2389],
  [0.7303,  0.2732,  2], [0.6151,  0.3075], [0.5,  0.3388], [0.3848,  0.3701],
  [0.2696,  0.4043,  3], [0.3848,  0.4386], [0.5,  0.4699], [0.6151,  0.5012],
  [0.7303,  0.5354,  4], [0.6151,  0.5697], [0.5,  0.601], [0.3848,  0.6323],
  [0.2696,  0.6666,  5], [0.3848,  0.7008], [0.5,  0.7321], [0.6151,  0.7634],
  [0.7303,  0.7977,  6], [0.6151,  0.832], [0.5,  0.8633], [0.3848,  0.8946],
  [0.2696,  0.9288,  7],
];
const LARGE = typeof matchMedia === 'function' ? matchMedia('(min-width: 1180px)') : { matches: false };
const lesMarches = () => (LARGE.matches ? MARCHES_LARGES : MARCHES);
const PALIERS = MARCHES.map((m, i) => (m[2] ? i : -1)).filter((i) => i >= 0);
// pour chaque dessin (scene-1.bin, scene-2.bin…) : images d'arrivée, images du clin d'œil, attente entre deux clins d'œil (ms)
const SCENES = [[24, 0, Infinity], [28, 18, 1500], [28, 0, Infinity], [34, 14, 1800], [28, 22, 1500], [22, 18, 1700], [34, 24, 0]];
const IMAGES_PAR_SECONDE = 14;
const AVANCE = 1.05;   // le texte d'une étape paraît quand le pion se pose sur la marche d'avant (l'étape 1 : voir premierePage)
const LARGEUR = 551, HAUTEUR = 632;
const POIDS_MAX = 2 * 1024 * 1024, IMAGES_MAX = 100;

/** Découpe un fichier de scène ; lève une erreur si une taille ne colle pas (fichier tronqué ou autre page). */
export function decouper(octets) {
  if (octets.byteLength < 8 || octets.byteLength > POIDS_MAX) throw new Error('scène : taille inattendue');
  const vue = new DataView(octets);
  const n = vue.getUint32(0, true);
  if (n < 1 || n > IMAGES_MAX || 4 + 4 * n > octets.byteLength) throw new Error('scène : nombre d\'images inattendu');
  const images = [];
  let debut = 4 + 4 * n;
  for (let i = 0; i < n; i++) {
    const taille = vue.getUint32(4 + 4 * i, true);
    if (taille < 12 || debut + taille > octets.byteLength) throw new Error('scène : image tronquée');
    const t = new Uint8Array(octets, debut, 12);   // chaque image doit être un WebP : « RIFF » … « WEBP »
    if (String.fromCharCode(t[0], t[1], t[2], t[3], t[8], t[9], t[10], t[11]) !== 'RIFFWEBP') throw new Error('scène : image illisible');
    images.push(new Blob([new Uint8Array(octets, debut, taille)], { type: 'image/webp' }));
    debut += taille;
  }
  if (debut !== octets.byteLength) throw new Error('scène : octets en trop');
  return images;
}

function demarrer(carte) {
  const $ = (s) => document.querySelector(s);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const econome = calme || !!navigator.connection?.saveData;
  const pion = carte.querySelector('.a-pion'), ombre = carte.querySelector('.a-ombre');
  const haltes = [...carte.querySelectorAll('.a-halte')];
  document.documentElement.classList.add('a-anime');   // les textes n'apparaissent un à un que si ce script tourne

  // ---- scènes
  // Le numéro du dessin est écrit dans la page (data-dessin), à côté du texte de l'étape : les deux changent toujours ensemble.
  const scenes = [...carte.querySelectorAll('.a-palier')].map((toile, i) => {
    const lu = Number(toile.dataset.dessin), n = SCENES[lu - 1] ? lu : i + 1, [arrivee, clin, pause] = SCENES[n - 1];
    return { i, n, toile, dessin: toile.getContext('2d'), images: null, affichee: -1, voulue: -1, demandee: false, etat: 'attend', depuis: 0, arrivee, clin, pause };
  });
  function dessiner(s, n) {
    if (!s.images || !s.images[n] || s.voulue === n) return;
    s.voulue = n;
    createImageBitmap(s.images[n]).then((b) => {
      if (s.voulue === n) { s.dessin.clearRect(0, 0, LARGEUR, HAUTEUR); s.dessin.drawImage(b, 0, 0); s.affichee = n; }
      b.close();
    }).catch(() => { console.warn(`Accueil : image ${n} de la scène ${s.i + 1} illisible.`); if (s.images) { s.images = null; imageFixe(s); } });
  }
  function imageFixe(s) {
    const im = new Image();
    im.onload = () => { s.dessin.clearRect(0, 0, LARGEUR, HAUTEUR); s.dessin.drawImage(im, 0, 0); };
    im.onerror = () => console.warn(`Accueil : image fixe de la scène ${s.i + 1} introuvable.`);
    im.src = `img/accueil/fixe-${s.n}.webp`;
  }
  async function charger(s) {
    if (s.demandee) return;
    s.demandee = true;
    if (econome) return imageFixe(s);
    try {
      const rep = await fetch(`img/accueil/scene-${s.n}.bin`, { credentials: 'omit', redirect: 'error' });
      if (!rep.ok) throw new Error('scène : réponse ' + rep.status);
      if (Number(rep.headers.get('content-length')) > POIDS_MAX || /text\/html/i.test(rep.headers.get('content-type') || '')) throw new Error('scène : fichier inattendu');
      const images = decouper(await rep.arrayBuffer());
      if (images.length < Math.max(s.arrivee + 1, s.arrivee + s.clin)) throw new Error('scène : images manquantes');
      s.images = images;
      dessiner(s, 0);
    } catch (e) { console.warn(`Accueil : scène ${s.i + 1} remplacée par son image fixe (${e.message}).`); s.images = null; imageFixe(s); }
  }
  function jouer(s, t, atteint) {
    if (!s.images) return;
    if (s.etat === 'attend') { if (atteint) { s.etat = 'arrive'; s.depuis = t; } return; }
    if (s.i === 0) {   // l'immeuble : les fenêtres s'allument (5 s), restent (6 s), s'éteignent (2 s), puis cela recommence
      const c = ((t - s.depuis) / 1000) % 14;
      return dessiner(s, Math.round(c < 5 ? c / 5 * s.arrivee : c < 11 ? s.arrivee : c < 13 ? s.arrivee * (13 - c) / 2 : 0));
    }
    const k = Math.floor((t - s.depuis) / 1000 * IMAGES_PAR_SECONDE);
    if (s.etat === 'arrive') { if (k < s.arrivee) dessiner(s, k); else { dessiner(s, s.arrivee); s.etat = 'pause'; s.depuis = t; } }
    else if (s.etat === 'pause') { if (t - s.depuis >= s.pause) { s.etat = 'clin'; s.depuis = t; } }
    else if (k < s.clin) dessiner(s, s.arrivee + k);
    else { dessiner(s, s.arrivee); s.etat = 'pause'; s.depuis = t; }
  }

  // ---- première page (ordinateur) : le titre est à côté de l'immeuble ; dès qu'on descend, l'étape 1 prend sa place.
  // Sur un petit écran, le titre ne s'efface qu'une fois lu en entier. Le bouton flottant, lui, se réduit.
  const intro = $('.a-intro'), flottant = $('.a-flottant');
  // Ordinateur, première page : le bouton est sous les arguments, dans l'espace libre. Dès qu'on descend, il rejoint le coin.
  // Seul l'écart avec le coin est calculé ici ; sans script, ou sur téléphone, le bouton reste dans le coin.
  function poserBouton() {
    if (!LARGE.matches || flottant.classList.contains('compact')) return;
    const coin = getComputedStyle(flottant);
    // positions de mise en page, pas à l'écran : le texte arrive en glissant, et la page peut être descendue
    const repere = { left: 0, bottom: 0 }, dernier = intro.querySelector('.s-arguments li:last-child');
    for (let e = dernier; e; e = e.offsetParent) { repere.left += e.offsetLeft; repere.bottom += e.offsetTop; }
    repere.bottom += dernier.offsetHeight;
    const gauche = document.documentElement.clientWidth - parseFloat(coin.right) - flottant.offsetWidth, haut = innerHeight - parseFloat(coin.bottom) - flottant.offsetHeight;
    flottant.style.setProperty('--vers-gauche', `${Math.min(0, Math.round(repere.left - gauche))}px`);
    flottant.style.setProperty('--vers-haut', `${Math.min(0, Math.round(repere.bottom + 40 - haut))}px`);
  }
  poserBouton();
  document.fonts?.ready.then(poserBouton);
  addEventListener('resize', poserBouton);
  function premierePage() {
    const seuil = Math.max(40, intro.offsetTop + intro.offsetHeight - innerHeight + 90);
    const reduit = flottant.classList.contains('compact');
    flottant.classList.toggle('compact', scrollY > (LARGE.matches ? seuil : Math.max(seuil, 160)));
    if (reduit && !flottant.classList.contains('compact')) setTimeout(poserBouton, 400);   // de retour en haut, dans une fenêtre peut-être redimensionnée
    intro.classList.toggle('parti', LARGE.matches && scrollY > seuil);
    return !LARGE.matches || scrollY > seuil;
  }

  // ---- le pion
  let position = 0, avant = 0, joie = 0;
  const derniere = MARCHES.length - 1;
  function image(t) {
    requestAnimationFrame(image);
    const ecart = Math.min(50, t - avant);
    avant = t;
    const r = carte.getBoundingClientRect();
    if (r.bottom < -200 || !r.height) return;   // chemin passé : plus rien à animer
    const y = (innerHeight * 0.6 - r.top) / r.height;
    const M = lesMarches();
    let but = 0;
    M.forEach((m, i) => { if (m[1] <= y) but = i; });
    if (scrollY < 40) but = 0;
    const reste = but - position, pas = ecart / 1000 * Math.max(3.6, Math.abs(reste) * 2.2);
    position = calme || Math.abs(reste) <= pas ? but : position + Math.sign(reste) * pas;
    const i = Math.floor(position), f = position - i, a = M[i], b = M[Math.min(i + 1, derniere)], e = f * f * (3 - 2 * f);
    const px = (a[0] + (b[0] - a[0]) * e) * r.width, py = (a[1] + (b[1] - a[1]) * e) * r.height;
    let saut = Math.sin(Math.PI * f) * r.width * 0.06;
    if (position === derniere && !calme) {
      joie = joie || t;
      if (t - joie > 1500 && t - joie < 4200) saut = Math.abs(Math.sin((t - joie) / 170)) * r.width * 0.035;
    } else joie = 0;
    pion.style.transform = `translate(${px}px,${py - saut}px) translate(-50%,-79%)`;
    ombre.style.transform = `translate(${px + r.width * 0.007}px,${py}px) translate(-50%,-50%) scale(${1 - saut / r.width * 5})`;
    const etape1 = premierePage();
    haltes.forEach((h, j) => {
      if (j === 0) { h.classList.toggle('la', etape1); h.classList.toggle('arrive', etape1); return; }   // au départ : voir premierePage()
      h.classList.toggle('la', position >= PALIERS[j] - AVANCE);        // le texte : une marche avant l'étape
      h.classList.toggle('arrive', position >= PALIERS[j] - 0.35);   // la phrase en gras : avec la scène
    });
    for (const s of scenes) {
      const q = s.toile.getBoundingClientRect();
      if (s.i === 0 || q.top < innerHeight * 1.6) charger(s);
      if (!econome && ((q.top < innerHeight && q.bottom > 0) || s.etat === 'arrive')) jouer(s, t, position >= PALIERS[s.i] - 0.6 && (s.i > 0 || t > 700));
    }
  }
  requestAnimationFrame(image);

  $('#descendre')?.addEventListener('click', (e) => {
    e.preventDefault();
    const r = carte.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + lesMarches()[PALIERS[1]][1] * r.height - innerHeight * 0.58, behavior: calme ? 'auto' : 'smooth' });
  });
}

/** Le formulaire est unique : il vit en bas de la page et passe dans la fenêtre quand on clique sur « Créer mon accès ». */
function fenetreAcces() {
  const dlg = document.getElementById('dlg-acces'), place = document.getElementById('place-acces');
  const form = document.getElementById('form-acces'), flottant = document.querySelector('.a-flottant');
  if (typeof dlg.showModal !== 'function') return;   // les boutons restent des liens vers le formulaire
  let origine = null;
  document.querySelectorAll('[data-acces]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    origine = b;
    place.style.minHeight = place.offsetHeight + 'px';   // la page ne saute pas pendant que le formulaire est dans la fenêtre
    dlg.append(form);
    dlg.showModal();
    document.getElementById('s-prenom').focus();
  }));
  dlg.addEventListener('close', () => { place.append(form); place.style.minHeight = ''; origine?.focus({ preventScroll: true }); });
  document.getElementById('fermer-acces').addEventListener('click', () => dlg.close());
  let appui = null;
  dlg.addEventListener('pointerdown', (e) => { appui = e.target; });
  dlg.addEventListener('click', (e) => { if (e.target === dlg && appui === dlg) dlg.close(); });   // clic sur le fond, pas un texte sélectionné jusqu'au bord
  // Le bouton flottant est toujours là (même sans script), dès l'arrivée, sauf quand le formulaire du bas est à l'écran.
  if (typeof IntersectionObserver !== 'function') return;
  const vus = new Map();
  const oeil = new IntersectionObserver((l) => {
    l.forEach((x) => vus.set(x.target, x.isIntersecting));
    flottant.classList.toggle('cache', [...vus.values()].some(Boolean));
  });
  oeil.observe(document.getElementById('place-acces'));
}

if (typeof document !== 'undefined') {
  fenetreAcces();
  const carte = document.querySelector('.a-carte');
  if (carte) demarrer(carte);
}
