// Prépare une photo ou un scan pour la lecture : lumière égalisée, ombre et bord de table effacés, page remise droite. Calculs purs, sans page ni réseau.
// Une image est { g: Uint8Array (gris, 0 noir à 255 blanc), l (largeur), h (hauteur) }. Puis remet en ordre ce que Tesseract a lu. Utilisé par js/ocr-ouvrier.js et js/lecture-image.js.

/** Pixels d'une toile (RVBA) → gris. */
export function enGris(rvba, l, h) {
  const g = new Uint8Array(l * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (rvba[j] * 77 + rvba[j + 1] * 150 + rvba[j + 2] * 29) >> 8;
  return { g, l, h };
}

/** Image réduite d'un facteur entier, par moyenne. */
export function reduire({ g, l, h }, n) {
  if (n <= 1) return { g, l, h };
  const L = Math.floor(l / n), H = Math.floor(h / n), r = new Uint8Array(L * H), n2 = n * n;
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    let s = 0;
    for (let b = y * n; b < (y + 1) * n; b++) for (let a = x * n, k = b * l + a; a < (x + 1) * n; a++, k++) s += g[k];
    r[y * L + x] = s / n2;
  }
  return { g: r, l: L, h: H };
}

/** Sur les lignes puis les colonnes : le plus clair (sens 1), le plus sombre (sens -1) ou la moyenne (sens 0) à r points à la ronde. */
function filtre({ g, l, h }, r, sens) {
  let src = Float32Array.from(g), dst = new Float32Array(l * h);
  for (const [n, m, pn, pm] of [[l, h, 1, l], [h, l, l, 1]]) {
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - r), b = Math.min(n - 1, i + r), o = j * pm;
      let v = sens ? src[o + a * pn] : 0;
      for (let k = a; k <= b; k++) { const x = src[o + k * pn]; if (!sens) v += x; else if (sens > 0 ? x > v : x < v) v = x; }
      dst[o + i * pn] = sens ? v : v / (b - a + 1);
    }
    [src, dst] = [dst, src];
  }
  return { g: src, l, h };
}

/**
 * Lumière égalisée : chaque point est comparé à la clarté du papier autour de lui. Une ombre ou une photo sombre redevient du noir sur blanc.
 * Le papier : le plus clair alentour, puis le plus sombre de ce plus clair (l'encre disparaît, le bord net d'une ombre reste à sa place).
 */
export function egaliser(im) {
  const n = Math.max(1, Math.round(Math.max(im.l, im.h) / 420)), p = reduire(im, n), r = Math.max(2, Math.round(Math.max(p.l, p.h) / 70));
  const fond = filtre(filtre(filtre(p, r, 1), r, -1), 2, 0).g, { g, l, h } = im, s = new Uint8Array(l * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(p.h - 1.001, Math.max(0, (y + 0.5) / n - 0.5)), y0 = Math.floor(fy), v = fy - y0, a = y0 * p.l, b = Math.min(p.h - 1, y0 + 1) * p.l;
    for (let x = 0; x < l; x++) {
      const fx = Math.min(p.l - 1.001, Math.max(0, (x + 0.5) / n - 0.5)), x0 = Math.floor(fx), u = fx - x0, x1 = Math.min(p.l - 1, x0 + 1);
      const f = (fond[a + x0] * (1 - u) + fond[a + x1] * u) * (1 - v) + (fond[b + x0] * (1 - u) + fond[b + x1] * u) * v;
      const q = (g[y * l + x] * 262) / Math.max(f, 12);   // 262 : le papier, un peu granuleux, devient tout blanc
      s[y * l + x] = q > 255 ? 255 : q;
    }
  }
  return { g: s, l, h };
}

/** Grain de la photo : écart moyen entre voisins, sur le papier seulement. */
export function grain({ g, l, h }) {
  let s = 0, n = 0;
  for (let y = 1; y < h - 1; y += 3) for (let k = y * l + 1; k < (y + 1) * l - 1; k += 3) { if (g[k] < 205 || g[k] === 255 && g[k + 1] === 255 && g[k - 1] === 255) { if (g[k] >= 205) n++; continue; } if (g[k + 1] < 190 || g[k - 1] < 190) continue; s += Math.abs(2 * g[k] - g[k - 1] - g[k + 1]); n++; }
  return n ? s / n : 0;
}

/** Léger flou (1-2-1 dans les deux sens) : efface le grain sans manger les lettres. */
export function adoucir({ g, l, h }) {
  const t = new Uint8Array(l * h), r = new Uint8Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0, k = y * l; x < l; x++, k++) t[k] = (g[x ? k - 1 : k] + 2 * g[k] + g[x < l - 1 ? k + 1 : k] + 2) >> 2;
  for (let y = 0; y < h; y++) for (let x = 0, k = y * l; x < l; x++, k++) r[k] = (t[y ? k - l : k] + 2 * t[k] + t[y < h - 1 ? k + l : k] + 2) >> 2;
  return { g: r, l, h };
}

/** Encre pâle (ticket thermique, photo délavée) : le gris des lettres est ramené vers le noir. */
export function renforcer(im) {
  const N = new Uint32Array(256);
  for (const x of im.g) N[x]++;
  let encre = 0, n = 0;
  for (let k = 0; k < 215; k++) n += N[k];
  if (n < im.g.length * 0.0005) return im;
  for (let s = 0; encre < 215 && s < n * 0.25; encre++) s += N[encre];   // le quart le plus foncé de ce qui n'est pas du papier
  if (encre < 110) return im;
  const f = 190 / (255 - encre), T = Uint8Array.from({ length: 256 }, (_, x) => Math.max(0, 255 - (255 - x) * f));
  return { ...im, g: im.g.map((x) => T[x]) };
}

/** Enveloppe convexe de points [x, y] triés par x puis y. */
function enveloppe(P) {
  const moitie = (L) => { const R = []; for (const p of L) { while (R.length > 1 && (R.at(-1)[0] - R.at(-2)[0]) * (p[1] - R.at(-2)[1]) <= (R.at(-1)[1] - R.at(-2)[1]) * (p[0] - R.at(-2)[0])) R.pop(); R.push(p); } return R; };
  return [moitie(P), moitie(P.slice().reverse())];
}

/**
 * Efface ce qui entoure la feuille (bois d'une table, nappe) : sur l'image égalisée, la feuille est la plus grande plage unie et blanche.
 * Sans plage nette (moins de 12 % de l'image), ou si la feuille remplit déjà l'image, rien n'est effacé.
 */
export function isolerFeuille(im) {
  const n = Math.max(2, Math.round(Math.max(im.l, im.h) / 330)), p = reduire(im, n), { l, h } = p, blanc = new Uint8Array(l * h), vu = new Uint8Array(l * h), pile = new Int32Array(l * h);
  // Blanc du papier : la clarté la plus courante, un peu moins haute quand la photo a du grain.
  const N = new Uint32Array(256);
  for (const x of p.g) N[x]++;
  let papier = 255;
  for (let k = 254; k > 170; k--) if (N[k] + N[k - 1] + N[k + 1] > N[papier] + N[papier - 1] + (N[papier + 1] || 0)) papier = k;
  for (let k = 0; k < blanc.length; k++) blanc[k] = p.g[k] >= Math.min(238, papier - 10) ? 1 : 0;
  // Un point n'est gardé que si ses voisins sont blancs aussi : les veines du bois ne relient plus rien.
  const coeur = new Uint8Array(l * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < l - 1; x++) { const k = y * l + x; coeur[k] = blanc[k] & blanc[k - 1] & blanc[k + 1] & blanc[k - l] & blanc[k + l]; }
  const plages = [];
  for (let k0 = 0; k0 < coeur.length; k0++) {
    if (!coeur[k0] || vu[k0]) continue;
    const C = [];
    let m = 0;
    pile[m++] = k0; vu[k0] = 1;
    while (m) { const k = pile[--m]; C.push(k); for (const q of [k - 1, k + 1, k - l, k + l]) if (coeur[q] && !vu[q]) { vu[q] = 1; pile[m++] = q; } }
    if (C.length > l * h * 0.01) plages.push(C);
  }
  // Un pli ou une ombre coupe la feuille en plusieurs plages : on garde la plus grande et celles qui comptent à côté d'elle.
  const grande = Math.max(0, ...plages.map((C) => C.length)), mieux = plages.filter((C) => C.length >= grande * 0.12).flat();
  if (mieux.length < l * h * 0.12) return im;
  const G = new Int32Array(h).fill(l), D = new Int32Array(h).fill(-1);
  for (const k of mieux) { const x = k % l, y = (k - x) / l; if (x < G[y]) G[y] = x; if (x > D[y]) D[y] = x; }
  const P = [];
  for (let y = 0; y < h; y++) if (D[y] >= 0) P.push([y, G[y]], [y, D[y]]);
  const bord = (L) => { const R = new Float32Array(h).fill(-1); for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]].sort((u, v) => u[0] - v[0]); for (let y = a[0]; y <= b[0]; y++) R[y] = a[0] === b[0] ? a[1] : a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); } return R; };
  const [A, B] = enveloppe(P).map(bord), r = new Uint8Array(im.l * im.h).fill(255);
  for (let y = 0; y < im.h; y++) {
    const j = Math.min(h - 1, Math.floor(y / n));
    if (D[j] < 0) continue;
    const g = Math.max(0, Math.ceil(Math.min(A[j], B[j])) * n), d = Math.min(im.l, Math.floor(Math.max(A[j], B[j]) + 1) * n);
    r.set(im.g.subarray(y * im.l + g, y * im.l + d), y * im.l + g);
  }
  return { g: r, l: im.l, h: im.h };
}

/** Quart de tour : n × 90 degrés dans le sens des aiguilles d'une montre. */
export function quartDeTour(im, n) {
  n = ((n % 4) + 4) % 4;
  if (!n) return im;
  const { g, l, h } = im, L = n === 2 ? l : h, H = n === 2 ? h : l, r = new Uint8Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0, k = y * l; x < l; x++, k++) {
    const X = n === 1 ? h - 1 - y : n === 2 ? l - 1 - x : y, Y = n === 1 ? x : n === 2 ? h - 1 - y : l - 1 - x;
    r[Y * L + X] = g[k];
  }
  return { g: r, l: L, h: H };
}

/** Rotation de quelques degrés autour du centre (positif : sens des aiguilles d'une montre) ; ce qui entre est blanc. */
export function tourner(im, degres) {
  if (!degres) return im;
  const { g, l, h } = im, a = (degres * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), cx = l / 2, cy = h / 2, r = new Uint8Array(l * h).fill(255);
  for (let y = 0; y < h; y++) {
    let X = (0 - cx) * c + (y - cy) * s + cx, Y = -(0 - cx) * s + (y - cy) * c + cy;
    for (let x = 0; x < l; x++, X += c, Y -= s) {
      const x0 = Math.floor(X), y0 = Math.floor(Y);
      if (x0 < 0 || y0 < 0 || x0 >= l - 1 || y0 >= h - 1) continue;
      const u = X - x0, v = Y - y0, k = y0 * l + x0;
      r[y * l + x] = (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + l] * (1 - u) + g[k + l + 1] * u) * v;
    }
  }
  return { g: r, l, h };
}

/** Taches d'encre de la taille d'une lettre, d'après l'image réduite : [{ x0, x1, y0, y1 }]. Ni filet, ni bord de table, ni grain. */
export function lettres({ g, l, h }, seuil = 190, max = 6000) {
  const vu = new Uint8Array(l * h), pile = new Int32Array(l * h), R = [];
  for (let k0 = 0; k0 < g.length && R.length < max; k0++) {
    if (vu[k0] || g[k0] >= seuil) continue;
    let n = 0, x0 = l, x1 = 0, y0 = h, y1 = 0, aire = 0;
    pile[n++] = k0; vu[k0] = 1;
    while (n) {
      const k = pile[--n], x = k % l, y = (k - x) / l;
      aire++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(l - 1, x + 1); a++) { const q = b * l + a; if (!vu[q] && g[q] < seuil) { vu[q] = 1; pile[n++] = q; } }
    }
    const L = x1 - x0 + 1, H = y1 - y0 + 1;
    const grand = Math.max(L, H), petit = Math.min(L, H);
    if (aire >= 6 && grand >= 4 && petit <= 60 && (grand <= petit * 12 && grand <= 60 || petit >= 5 && grand <= 260)) R.push({ x0, x1, y0, y1 });
  }
  return R;
}

/** Netteté des lignes si l'on tourne les taches de « degres » : forte quand leurs bords (haut ou bas) tombent sur les mêmes rangées. */
function alignement(T, degres, debout) {
  const a = (degres * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  let mieux = 0;
  for (const bas of [true, false]) {
    const N = new Map();
    for (const t of T) {
      const x = debout ? (bas ? t.x1 : t.x0) : (t.x0 + t.x1) / 2, y = debout ? (t.y0 + t.y1) / 2 : (bas ? t.y1 : t.y0), v = Math.round(debout ? x * c - y * s : x * s + y * c);
      N.set(v, (N.get(v) || 0) + 1);
    }
    let e = 0;
    for (const [v, n] of N) { const d = n + (N.get(v + 1) || 0) / 2 + (N.get(v - 1) || 0) / 2; e += d * d; }
    if (e > mieux) mieux = e;
  }
  return mieux;
}

/**
 * Sens de l'écriture : { debout (texte écrit le long de la hauteur : photo prise de travers), degres (à rattraper, de -12 à 12), corps (hauteur courante d'une tache) }.
 * Ne dit pas si la page a la tête en bas : seule la lecture le dit.
 */
export function sensDuTexte(T) {
  if (T.length < 12) return { debout: false, degres: 0, corps: 0, net: 0 };
  const chercher = (debout) => {
    let m = { e: -1, d: 0 };
    const essayer = (d) => { const e = alignement(T, d, debout); if (e > m.e) m = { e, d }; };
    for (let d = -12; d <= 12; d += 0.5) essayer(d);
    const c = m.d;
    for (let d = c - 0.4; d < c + 0.45; d += 0.1) essayer(d);
    return m;
  };
  const droit = chercher(false), cote = chercher(true), debout = cote.e > droit.e * 1.5, m = debout ? cote : droit;
  const H = T.map((t) => (debout ? t.x1 - t.x0 : t.y1 - t.y0) + 1).sort((a, b) => a - b);
  return { debout, degres: Math.round(m.d * 10) / 10, corps: H[Math.floor(H.length / 2)], net: cote.e / droit.e };
}

/** Agrandit une image dont les lettres sont trop petites (interpolation douce). */
export function agrandir({ g, l, h }, f) {
  const L = Math.round(l * f), H = Math.round(h * f), r = new Uint8Array(L * H);
  for (let y = 0; y < H; y++) {
    const fy = Math.min(h - 1, Math.max(0, (y + 0.5) / f - 0.5)), y0 = Math.floor(fy), v = fy - y0, a = y0 * l, b = Math.min(h - 1, y0 + 1) * l;
    for (let x = 0; x < L; x++) {
      const fx = Math.min(l - 1, Math.max(0, (x + 0.5) / f - 0.5)), x0 = Math.floor(fx), u = fx - x0, x1 = Math.min(l - 1, x0 + 1);
      r[y * L + x] = (g[a + x0] * (1 - u) + g[a + x1] * u) * (1 - v) + (g[b + x0] * (1 - u) + g[b + x1] * u) * v + 0.5;
    }
  }
  return { g: r, l: L, h: H };
}

/** Photo ou scan (gris) → { im, debout, degres, corps } : page isolée, éclairée, remise droite, lettres assez grandes. La tête peut encore être en bas. */
export function preparer(brut) {
  let im = egaliser(brut);
  const bruit = grain(im);
  if (bruit > 4) im = egaliser(bruit > 6 ? adoucir(adoucir(brut)) : adoucir(brut));
  im = renforcer(isolerFeuille(im));
  const n = Math.max(1, Math.round(Math.max(im.l, im.h) / 1300)), s = sensDuTexte(lettres(reduire(im, n))), corps = s.corps * n;
  if (s.debout) im = quartDeTour(im, 1);
  if (Math.abs(s.degres) >= 0.3) im = tourner(im, s.degres);
  return { im, debout: s.debout, degres: s.degres, corps };
}

// ---------------------------------------------------------------- mots lus → texte en lignes

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const boite = (t) => (/bbox (-?\d+) (-?\d+) (-?\d+) (-?\d+)/.exec(t) || []).slice(1).map(Number);

/** hOCR de Tesseract → lignes { x0, x1, pente, base (hauteur de la ligne d'écriture à x0), h, mots: [{ s, x0, x1, c (confiance, 0 à 100) }] }.
 * Une ligne écrite à la verticale (mention dans la marge, ou page prise de travers) est laissée de côté : lirePage essaie alors un autre sens. */
export function lignesDeHocr(hocr) {
  const R = [];
  for (const bloc of String(hocr).split(/<span class='ocr_(?:line|header|caption|textfloat)'/).slice(1)) {
    const titre = bloc.slice(0, bloc.indexOf('>')), [x0, , x1, y1] = boite(titre), b = /baseline (-?[\d.]+) (-?[\d.]+)/.exec(titre), corps = Number((/x_size ([\d.]+)/.exec(titre) || [])[1]) || 0, mots = [];
    let debout = 0;
    for (const m of bloc.matchAll(/<span class='ocrx_word'[^>]*?title='([^']*)'[^>]*>(.*?)<\/span>/g)) {
      const [a, b1, d, b2] = boite(m[1]), s = m[2].replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ENTITES[e]).trim();
      if (s.length > 2) debout += b2 - b1 > d - a ? s.length : -s.length;
      if (s && d > a) mots.push({ s, x0: a, x1: d, c: Number((/x_wconf (\d+)/.exec(m[1]) || [])[1]) || 0 });
    }
    if (mots.length && debout <= 0 && !/textangle/.test(titre)) R.push({ x0, x1, pente: b ? Number(b[1]) : 0, base: y1 + (b ? Number(b[2]) : 0), h: corps * 0.75 || 20, mots });
  }
  return R;
}

/**
 * Remet à plat une page vue de biais ou bombée : la pente des lignes longues dit comment la page penche à chaque endroit (pente = a + b·x + c·y + d·x²).
 * Renvoie pour chaque ligne sa hauteur « v », la même pour un libellé à gauche et son montant à droite.
 */
export function mettreAPlat(L, largeur, hauteur) {
  const X = (x) => x / largeur - 0.5, Y = (y) => y / hauteur - 0.5;
  const P = L.filter((g) => g.x1 - g.x0 > g.h * 5 && Math.abs(g.pente) < 0.2).map((g) => ({ x: X((g.x0 + g.x1) / 2), y: Y(g.base), s: g.pente, w: g.x1 - g.x0 }));
  const N = P.length >= 10 ? 4 : 3, V = (p) => [1, p.x, p.y, p.x * p.x].slice(0, N), dit = (p) => V(p).reduce((a, v, i) => a + v * K[i], 0);
  let K = [0, 0, 0, 0];
  for (let tour = 0; P.length >= 6 && tour < 5; tour++) {   // moindres carrés, en oubliant peu à peu les lignes qui ne suivent pas les autres
    const A = Array.from({ length: N }, (_, i) => Array.from({ length: N + 1 }, (_, j) => (i === j ? (i ? largeur * 0.02 : 1e-9) : 0)));
    for (const p of P) { const v = V(p), w = tour ? p.w / (1 + (Math.abs(p.s - dit(p)) / 0.004) ** 2) : p.w; for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) A[i][j] += w * v[i] * v[j]; A[i][N] += w * v[i] * p.s; } }
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= N; j++) A[k][j] -= f * A[i][j]; }
    K = [0, 0, 0, 0].map((_, i) => (i < N ? A[i][N] / A[i][i] : 0));
  }
  return L.map((g) => { const m = (g.x0 + g.x1) / 2, y = g.base + g.pente * (m - g.x0), x = X(m); return y - largeur * (K[0] * x + (K[1] * x * x) / 2 + K[2] * Y(y) * x + (K[3] * x ** 3) / 3); });
}

/** Lignes lues → « items » comme ceux de pdf.js, à donner à texteDepuisItems (js/lecture-pdf.js) : même remise en ordre que pour un PDF. */
export function itemsDeLignes(L, largeur, hauteur) {
  const V = mettreAPlat(L, largeur, hauteur);
  return L.flatMap((g, i) => g.mots.map((m) => ({ str: m.s, width: m.x1 - m.x0, transform: [g.h, 0, 0, g.h, m.x0, -V[i]] })));
}

// ---------------------------------------------------------------- deux lectures de la même page

const signes = (s) => s.replace(/[\s.…_]+$/, '').replace(/[\s€£]/g, '').replace(/[.,·]/g, ',').toLowerCase();
const MONTANT_BIEN_ECRIT = /^-?(?:\d{1,3}(?: ?\d{3})*|\d+)[.,]\d{2} ?€?$|^\d{2}[/.-]\d{2}[/.-](?:20)?\d{2}$/;
const confianceDe = (M) => M.reduce((a, m) => a + m.c * m.s.length, 0) / (M.reduce((a, m) => a + m.s.length, 0) || 1);

/**
 * Réunit deux lectures de la même page, faites avec deux mises en page différentes : là où elles disent la même chose, le mot est « relu » ;
 * là où elles diffèrent, la plus sûre l'emporte et rien n'est « relu » ; ce qu'une seule a vu est gardé si c'est assez net.
 */
export function fusionner(A, B) {
  const pris = new Set(), R = A.map((g) => ({ ...g, mots: [] })), baseEn = (g, x) => g.base + g.pente * (x - g.x0);
  A.forEach((g, i) => {
    // Mots de B sur la même ligne d'écriture, qui recouvrent un mot de A ; puis paquets de mots qui se recouvrent (« 1474 53€ » et « 1474,53€ »).
    const face = B.flatMap((q) => (q.x1 < g.x0 || q.x0 > g.x1 ? [] : q.mots.filter((m) => Math.abs(baseEn(q, (m.x0 + m.x1) / 2) - baseEn(g, (m.x0 + m.x1) / 2)) < Math.min(g.h, q.h) * 0.6)));
    const T = [...g.mots.map((m) => ({ m, a: true })), ...face.map((m) => ({ m, a: false }))].sort((u, v) => u.m.x0 - v.m.x0), paquets = [];
    for (const t of T) {
      const p = paquets.at(-1), marge = Math.min(t.m.x1 - t.m.x0, g.h) * 0.25;
      if (p && t.m.x0 < p.fin - marge) { p.L.push(t); p.fin = Math.max(p.fin, t.m.x1); } else paquets.push({ L: [t], fin: t.m.x1 });
    }
    for (const { L } of paquets) {
      const a = L.filter((t) => t.a).map((t) => t.m), b = L.filter((t) => !t.a).map((t) => t.m).filter((m) => !pris.has(m));
      if (!a.length) continue;   // vu par B seulement : repris plus bas, avec le reste de sa ligne
      for (const m of b) pris.add(m);
      const sa = a.map((m) => m.s).join(' '), sb = b.map((m) => m.s).join(' ');
      if (!b.length) R[i].mots.push(...a);
      else if (signes(sa) === signes(sb)) { const M = b.length < a.length ? b : a; R[i].mots.push(...M.map((m) => ({ ...m, c: Math.max(confianceDe(a), confianceDe(b)), relu: true }))); }
      else { const note = (M, s) => confianceDe(M) + (MONTANT_BIEN_ECRIT.test(s) ? 15 : 0); R[i].mots.push(...(note(b, sb) > note(a, sa) + 3 ? b : a)); }
    }
  });
  for (const q of B) {
    const M = q.mots.filter((m) => !pris.has(m) && (m.s.match(/[\p{L}\d]/gu) || []).length * 2 > m.s.length), nets = M.filter((m) => /[\p{L}\d]{2}/u.test(m.s));
    if (nets.length && confianceDe(nets) >= 60) R.push({ ...q, mots: M });
  }
  return R.filter((g) => g.mots.length).map((g) => ({ ...g, mots: g.mots.sort((a, b) => a.x0 - b.x0), x0: Math.min(...g.mots.map((m) => m.x0)), x1: Math.max(...g.mots.map((m) => m.x1)), base: baseEn(g, Math.min(...g.mots.map((m) => m.x0))) }));
}

/** Mots collés par la lecture (« Sommeà payer », « Facturedu 21/10 », « payerTTC », « 1058,00€ ») : l'espace est remis, rien d'autre n'est changé. */
export const decoller = (t) => t
  .replace(/(?<![\p{L}])(somme|montant|net|reste|solde|total|facture|date|prélèvement|prélevé|payé|payer|limite|loyer|cotisation|mois|avis)(à|du|de|le|au|TTC|HT|N°|n°|d['’])(?![\p{Ll}])/giu, '$1 $2')
  .replace(/(?<![\p{L}])(du|le|au)(?=\d{1,2}[/.-]\d{2}[/.-]\d{2,4})/giu, '$1 ');

/** Montants (en centimes) lus deux fois à l'identique, avec une confiance d'au moins « seuil » : les seuls chiffres auxquels se fier un peu. */
export function montantsRelus(L, seuil = 80) {
  const R = new Set();
  for (const { mots } of L) for (let i = 0; i < mots.length; i++) {
    let s = '';
    for (let k = i; k < Math.min(mots.length, i + 4) && mots[k].relu && mots[k].c >= seuil; k++) {   // « 1 234,56 € » : jusqu'à quatre mots
      s += mots[k].s;
      const n = s.replace(/€|EUR$/g, '');
      if (/^\d{1,7}[.,]\d{2}$/.test(n)) R.add(Number(n.replace(/[.,]/, '')));
    }
  }
  return [...R];
}

/** Confiance moyenne (0 à 100) des vrais mots, et leur nombre. */
export function bilan(L) {
  const M = L.flatMap((g) => g.mots).filter((m) => /[\p{L}\d]{2}/u.test(m.s));
  return { mots: M.length, confiance: M.length ? Math.round(confianceDe(M)) : 0 };
}

/**
 * Lit une page : préparation, première lecture, autre sens si elle ne donne rien, puis relecture avec une autre mise en page.
 * lire(im, mode) → lignes (Tesseract, voir js/ocr-ouvrier.js) ; dire(part) : avancement, de 0 à 1. Renvoie { lignes, l, h }.
 */
export function lirePage(brut, lire, dire = () => {}, maintenant = () => performance.now()) {
  const p = preparer(brut), debut = maintenant();
  const f = p.corps && p.corps < 16 ? Math.min(3, 24 / p.corps, 4200 / Math.max(p.im.l, p.im.h)) : 1;   // lettres d'une vingtaine de points : là où Tesseract lit le mieux
  let im = f > 1.05 ? agrandir(p.im, f) : p.im;
  const depart = im;
  dire(0.15);
  const points = (L) => { const b = bilan(L); return b.mots * b.confiance; }, bon = (L) => { const b = bilan(L); return b.mots >= 8 && b.confiance >= 70; };
  let lignes = lire(im, 3);
  // Tête en bas, ou sens mal deviné : seule la lecture le dit. Une page pleine de grain est longue à lire : on n'insiste pas.
  for (const n of [2, 1, 3]) {
    if (bon(lignes) || maintenant() - debut > 12000) break;
    const autre = quartDeTour(depart, n), L = lire(autre, 3);
    if (points(L) > points(lignes)) { lignes = L; im = autre; if (bon(L)) break; }
  }
  dire(0.6);
  const b = bilan(lignes);
  if (b.mots >= 5 && b.confiance >= 55 && maintenant() - debut < 15000) lignes = fusionner(lignes, lire(im, 6));
  dire(1);
  return { lignes, l: im.l, h: im.h };
}
