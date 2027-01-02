// Lit le texte d'un justificatif en PDF (facture, avis, quittance), ligne par ligne, comme on le voit sur la page.
// Tout se passe dans ce navigateur (pdf.js de Mozilla, lib/pdfjs, chargé seulement ici) ; rien n'est envoyé.
// Ce que le texte veut dire (montant à payer, date, libellé) : js/a-traiter.js. Ici, on ne fait que le remettre en ordre.
import { chargerLecteur } from './pdf-tableau.js';
import { TAILLE_MAX } from './justificatifs.js';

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

/** Une ligne de morceaux, de gauche à droite → texte. Écart minuscule : collé ; écart de mot : un espace ; écart de colonne : trois espaces. */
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
    t += (e > h * 1.2 + espacee ? '   ' : e > h * 0.15 + espacee * 1.1 ? ' ' : '') + L[k].s;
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

/** Numéros des pages lues : les 4 premières et les 2 dernières. */
export const pagesALire = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i + 1).filter((p) => p <= PAGES_DEBUT || p > n - PAGES_FIN);

/**
 * Lit un fichier PDF. Ne lève jamais d'erreur. Renvoie { texte, etat, pages } ; pages = nombre de pages du document (0 si inconnu) ;
 * texte = '' sauf si etat vaut 'ok'.
 * etat : 'ok' ; 'sans_texte' (scan, photo ou texte illisible) ; 'protege' (mot de passe) ; 'abime' ; 'trop_long' (délai dépassé,
 * fichier trop gros, ou lecteur de PDF impossible à charger) ; 'pas_pdf' (le contenu n'est pas celui d'un PDF).
 */
export async function lirePdf(fichier, { delai = DELAI_LECTURE } = {}) {
  let tache = null, minuterie = 0, fini = false, nb = 0;
  const rendre = (etat, texte = '') => ({ texte, etat, pages: nb });
  const lecture = (async () => {
    if (!(await signaturePdf(fichier))) return rendre('pas_pdf');
    if (fichier.size > TAILLE_MAX) return rendre('trop_long');
    let L;
    try { L = await chargerLecteur(); } catch { return rendre('trop_long'); }
    const data = new Uint8Array(await fichier.arrayBuffer());
    if (fini) return rendre('trop_long');
    // Seul le texte est lu : ni affichage, ni police installée, ni script, ni ressource extérieure.
    tache = L.getDocument({ data, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
    const doc = await tache.promise, pages = [];
    nb = doc.numPages;
    for (const n of pagesALire(nb)) {
      if (fini) return rendre('trop_long');
      pages.push((await (await doc.getPage(n)).getTextContent()).items);
    }
    const texte = texteDepuisItems(pages);
    return lisible(texte) ? rendre('ok', texte) : rendre('sans_texte');
  })().catch((e) => rendre(e?.name === 'PasswordException' ? 'protege' : 'abime'));
  try {
    return await Promise.race([lecture, new Promise((ok) => { minuterie = setTimeout(() => ok(rendre('trop_long')), delai); })]);
  } finally {
    fini = true;
    clearTimeout(minuterie);
    tache?.destroy().catch(() => {});
  }
}
