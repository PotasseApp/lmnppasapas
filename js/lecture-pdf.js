// Lit le texte d'un justificatif en PDF (facture, avis, quittance), ligne par ligne, comme on le voit sur la page.
// Tout se passe dans ce navigateur (pdf.js de Mozilla, lib/pdfjs, chargé seulement ici) ; rien n'est envoyé.
// Ce que le texte veut dire (montant à payer, date, libellé) : js/a-traiter.js. Ici, on ne fait que le remettre en ordre.
import { chargerLecteur } from './pdf-tableau.js';
import { TAILLE_MAX } from './justificatifs.js';
import { MARQUE_IMAGE } from './a-traiter.js';

export const DELAI_LECTURE = 8000;
const PAGES_DEBUT = 4, PAGES_FIN = 2;      // le total est souvent sur la dernière page
const MAX_ITEMS = 8000;                    // par page : une facture en a quelques centaines

// ---------------------------------------------------------------- remise en ordre du texte (partie pure)

const mediane = (L) => L.slice().sort((a, b) => a - b)[Math.floor(L.length / 2)];

/** Items pdf.js d'une page → morceaux { s, u (début, le long de la ligne), f (fin), v (hauteur sur la page), h (corps), angle }. */
function morceaux(items) {
  const M = [];
  for (const i of items || []) {
    if (M.length >= MAX_ITEMS) break;
    const s = typeof i?.str === 'string' ? i.str.replace(/[\t\r\n]+/g, ' ') : '';
    if (!s.trim()) continue;   // les espaces de pdf.js ne sont pas crus : c'est l'écart entre deux morceaux qui compte
    const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = Array.isArray(i.transform) ? i.transform : [];
    const n = Math.hypot(a, b) || 1, h = Math.hypot(c, d) || i.height || 8, L = i.width > 0 ? i.width : 0;
    const u = (e * a + f * b) / n, v = (f * a - e * b) / n;   // page tournée : on suit le sens de l'écriture
    if (![u, v, h].every(Number.isFinite)) continue;
    const debut = s.length - s.trimStart().length, fin = s.length - s.trimEnd().length, parLettre = L / s.length;
    M.push({ s: s.trim(), u: u + debut * parLettre, f: u + L - fin * parLettre, v, h, angle: Math.round((Math.atan2(b, a) * 180) / Math.PI) });
  }
  return M;
}

/** Retire les morceaux dessinés deux fois au même endroit (faux gras) : « 120,50120,50 » n'est pas un montant. */
function sansDoubles(M) {
  const vus = new Map();
  return M.filter((m) => {
    const L = vus.get(m.s) || vus.set(m.s, []).get(m.s);
    for (let k = L.length - 1; k >= 0 && k >= L.length - 40; k--) if (Math.abs(L[k].u - m.u) < m.h * 0.15 && Math.abs(L[k].v - m.v) < m.h * 0.15) return false;
    L.push(m);
    return true;
  });
}

/** Centimes écrits en petit, en l'air, collés au montant (« 120€⁵⁰ ») : remis sur la ligne du montant. */
function redresserCentimes(M) {
  const petits = M.filter((m) => /^[€.,]?\d{2}(?: ?€)?$|^€$/.test(m.s));
  for (const p of petits.slice(0, 400)) {
    const voisin = M.find((m) => m !== p && m.h > p.h * 1.15 && /[\d€.,]$/.test(m.s) && p.v > m.v && p.v - m.v < m.h * 0.8 && p.u - m.f > -m.h * 0.15 && p.u - m.f < m.h * 0.35);
    if (voisin) { p.v = voisin.v; p.h = voisin.h; }
  }
}

/** Une ligne de morceaux, de gauche à droite → texte. Écart minuscule : collé ; écart de mot : un espace ; écart de colonne : trois espaces.
 * Entre deux nombres, un écart plus large qu'un espace sépare déjà deux colonnes : « 4 » (quantité) et « 486,00 » (prix) ne font pas « 4 486,00 ». */
function texteLigne(L) {
  L.sort((a, b) => a.u - b.u);
  const ecarts = [], lettres = L.filter((m) => m.s.length === 1).length;
  for (let k = 1; k < L.length; k++) ecarts.push(L[k].u - L[k - 1].f);
  // Ligne dessinée lettre par lettre, lettres écartées (« T O T A L ») : l'espace entre deux mots est nettement plus grand que l'écart courant.
  const serres = ecarts.filter((x) => x < L[0].h * 0.9);
  const espacee = L.length >= 5 && lettres >= L.length * 0.7 && serres.length ? Math.max(0, mediane(serres)) : 0;
  let t = L[0].s;
  for (let k = 1; k < L.length; k++) {
    const h = Math.max(L[k].h, L[k - 1].h), e = ecarts[k - 1];
    const chiffre = Math.max((L[k].f - L[k].u) / L[k].s.length, (L[k - 1].f - L[k - 1].u) / L[k - 1].s.length);   // largeur d'un signe (police à pas fixe : l'espace aussi)
    const nombres = !espacee && e > h * 0.42 && e > chiffre * 1.3 && /\d$/.test(L[k - 1].s) && /^\d/.test(L[k].s);
    t += (nombres || e > h * 1.2 + espacee ? '   ' : e > h * 0.15 + espacee * 1.1 ? ' ' : '') + L[k].s;
  }
  return t;
}

/** Morceaux de même sens → lignes, de haut en bas. */
function lignes(M) {
  M.sort((a, b) => b.v - a.v || a.u - b.u);
  const R = [];
  for (const m of M) {
    const r = R.at(-1);
    if (r && Math.abs(r.v - m.v) <= Math.min(m.h, r.h) * 0.5) r.L.push(m); else R.push({ v: m.v, h: m.h, L: [m] });
  }
  return R.map((r) => texteLigne(r.L));
}

/**
 * Texte d'un PDF, ligne par ligne, d'après la position des morceaux et non leur ordre dans le fichier.
 * pages : une liste d'items pdf.js ({ str, transform, width, height, hasEOL }) par page. Fonction pure.
 * « Total TTC » à gauche et « 120,50 € » à droite, à la même hauteur : une seule ligne, même dessinés à deux moments différents.
 */
export function texteDepuisItems(pages) {
  return (pages || []).map((items) => {
    const M = sansDoubles(morceaux(items));
    redresserCentimes(M);
    const sens = new Map();   // textes tournés (filigrane, mention dans la marge) : lus à part, après le sens principal
    for (const m of M) (sens.get(m.angle) || sens.set(m.angle, []).get(m.angle)).push(m);
    return [...sens.values()].sort((a, b) => b.length - a.length).flatMap(lignes).join('\n');
  }).filter(Boolean).join('\n\n');
}

// ---------------------------------------------------------------- lecture du fichier

/** Le fichier commence-t-il comme un PDF ? (« %PDF- » dans les 1024 premiers octets ; l'extension ne prouve rien) */
async function signaturePdf(f) {
  const o = new Uint8Array(await f.slice(0, 1024).arrayBuffer());
  for (let i = 0; i + 4 < o.length; i++) if (o[i] === 0x25 && o[i + 1] === 0x50 && o[i + 2] === 0x44 && o[i + 3] === 0x46 && o[i + 4] === 0x2d) return true;
  return false;
}

/** Y a-t-il du vrai texte ? Pas dans un scan (rien, ou le nom de l'appli de scan), ni avec une police sans correspondance (signes illisibles). */
function lisible(texte) {
  const t = texte.replace(/(?:num[ée]ris|scann)[ée]+ (?:avec|par) [\w ]{1,40}|scanned (?:with|by) [\w ]{1,40}/gi, ' ');
  const utiles = (t.match(/[\p{L}\p{N}]/gu) || []).length, signes = (t.match(/\S/g) || []).length;
  const illisibles = (t.match(/[\u0000-\u0008\u000e-\u001f\ue000-\uf8ff\ufffd]/g) || []).length;
  return utiles >= 12 && utiles >= signes * 0.4 && illisibles <= signes * 0.2;
}

/**
 * La première page est-elle une image (un scan) qui la couvre en entier ? Son texte vient alors d'une reconnaissance de caractères, qui lit parfois un
 * chiffre pour un autre. Les images sont décrites en clair dans le fichier : rien n'est décodé. page : [x0, y0, x1, y1] en points.
 */
export function pageImage(octets, page) {
  const t = new TextDecoder('latin1').decode(octets), L = Math.abs(page[2] - page[0]), H = Math.abs(page[3] - page[1]);
  let n = 0;
  for (const m of t.matchAll(/\/Subtype\s{0,3}\/Image\b/g)) {
    if (++n > 500) break;
    const debut = Math.max(0, m.index - 600, t.lastIndexOf(' obj', m.index)), fin = t.indexOf('stream', m.index), d = t.slice(debut, Math.min(fin < 0 ? t.length : fin, m.index + 600));
    const l = Number(/\/Width\s{1,3}(\d{1,6})/.exec(d)?.[1]), h = Number(/\/Height\s{1,3}(\d{1,6})/.exec(d)?.[1]);
    for (const [a, b] of [[L, H], [H, L]]) { const x = (l / a) * 72, y = (h / b) * 72; if (x >= 96 && x <= 1300 && Math.abs(x / y - 1) < 0.03) return true; }
  }
  return false;
}

/**
 * Ce qui a été écrit PAR-DESSUS la page après coup : cases d'un formulaire, texte ou trait ajouté avec un lecteur de PDF. Le texte d'origine caché dessous
 * n'est plus celui qu'on voit : il est retiré, et le texte ajouté le remplace. items : getTextContent ; notes : getAnnotations. Fonction pure.
 */
export function avecAjouts(items, notes) {
  const N = (notes || []).filter((a) => Array.isArray(a?.rect) && /^(?:FreeText|Ink|Redact|Widget)$/.test(a.subtype)).slice(0, 300);
  const ajout = (a) => String(typeof a.fieldValue === 'string' && a.fieldType !== 'Btn' ? a.fieldValue : a.subtype === 'FreeText' ? (a.textContent || []).join(' ') || a.contentsObj?.str || '' : '').replace(/\s+/g, ' ').trim();
  const caches = N.filter((a) => a.subtype !== 'Widget');
  const gardes = !caches.length ? items : items.map((i) => {
    const [a, b, , , x, y] = i.transform || [];
    if (!i.str || !(i.width > 0) || !(a > 0) || b) return i;
    const pas = i.width / i.str.length;
    let s = i.str;
    for (const { rect: [x0, y0, x1, y1] } of caches) if (y + i.height * 0.3 > y0 && y + i.height * 0.3 < y1 && x < x1 && x + i.width > x0) s = [...s].map((c, k) => (x + (k + 0.5) * pas > x0 && x + (k + 0.5) * pas < x1 ? '~' : c)).join('');
    return s === i.str ? i : { ...i, str: s };
  });
  return gardes.concat(N.map((a) => ({ a, s: ajout(a) })).filter((o) => o.s).map(({ a: { rect: [x0, y0, x1, y1] }, s }) => ({ str: s, transform: [10, 0, 0, 10, x0 + 1, y1 - y0 > 24 ? y1 - 12 : y0 + 3], width: Math.min(x1 - x0, s.length * 5), height: 10 })));
}

/** Numéros des pages lues : les 4 premières et les 2 dernières. */
export const pagesALire = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i + 1).filter((p) => p <= PAGES_DEBUT || p > n - PAGES_FIN);

/**
 * Lit un fichier PDF. Ne lève jamais d'erreur. Renvoie { texte, etat, pages } ; pages = nombre de pages du document (0 si inconnu) ;
 * texte = '' sauf si etat vaut 'ok' ; il commence par MARQUE_IMAGE s'il vient d'un scan (voir pageImage) : un chiffre peut y être faux.
 * etat : 'ok' ; 'sans_texte' (scan, photo ou texte illisible) ; 'protege' (mot de passe) ; 'abime' ; 'trop_long' (délai dépassé,
 * fichier trop gros, ou lecteur de PDF impossible à charger) ; 'pas_pdf' (le contenu n'est pas celui d'un PDF).
 */
export async function lirePdf(fichier, { delai = DELAI_LECTURE } = {}) {
  let tache = null, minuterie = 0, fini = false, nb = 0, image = false;
  const rendre = (etat, texte = '') => ({ texte, etat, pages: nb });
  const lecture = (async () => {
    if (!(await signaturePdf(fichier))) return rendre('pas_pdf');
    if (fichier.size > TAILLE_MAX) return rendre('trop_long');
    let L;
    try { L = await chargerLecteur(); } catch { return rendre('trop_long'); }
    const data = new Uint8Array(await fichier.arrayBuffer()), copie = data.slice();   // pdf.js garde « data » pour lui
    if (fini) return rendre('trop_long');
    // Seul le texte est lu : ni affichage, ni police installée, ni script, ni ressource extérieure.
    tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
    const doc = await tache.promise, pages = [];
    nb = doc.numPages;
    for (const n of pagesALire(nb)) {
      if (fini) return rendre('trop_long');
      const page = await doc.getPage(n);
      if (n === 1) image = pageImage(copie, page.view);
      pages.push(avecAjouts((await page.getTextContent()).items, await page.getAnnotations().catch(() => [])));
    }
    const texte = texteDepuisItems(pages);
    return lisible(texte) ? rendre('ok', (image ? MARQUE_IMAGE : '') + texte) : rendre('sans_texte');
  })().catch((e) => rendre(e?.name === 'PasswordException' ? 'protege' : 'abime'));
  try {
    return await Promise.race([lecture, new Promise((ok) => { minuterie = setTimeout(() => ok(rendre('trop_long')), delai); })]);
  } finally {
    fini = true;
    clearTimeout(minuterie);
    tache?.destroy().catch(() => {});
  }
}
