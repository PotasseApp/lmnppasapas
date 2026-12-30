// Lit le tableau d'un PDF (tableau d'amortissement de la banque) et le rend en texte, colonnes séparées par des tabulations.
// La lecture des pages (lirePages, rangeesDe) sert aussi au relevé de compte : js/pdf-releve.js.
// Tout se passe dans ce navigateur : le lecteur PDF (pdf.js de Mozilla, lib/pdfjs) est servi avec l'appli, chargé seulement ici.
// Rien n'est compris ni calculé à ce stade : js/emprunt-collage.js vérifie ensuite les montants, comme pour un collage.
import { trouverDate } from './emprunt-collage.js';

export const PDF_MAX_OCTETS = 15 * 1024 * 1024, PDF_MAX_PAGES = 80;
const DELAI = 45000;
const NOMBRE = /^[-–−(]?\s*\d[\d\s\u00a0\u202f.]*(?:,\d{1,2}|\.\d{1,2})?\s*\)?\s*(?:€|EUR)?$/i, TIRET = /^[-–—]$/;
const CENTIMES = /[.,]\d{2}\s*(?:€|EUR)?$/i, TOTAL = /total|cumul|report/i;
const propre = (s) => String(s).replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
// Une date ou un montant est court : un texte plus long n'est pas examiné (temps de lecture borné, même pour un PDF piégé).
const COURT = 80;
const estDate = (s) => { if (s.length > COURT) return false; const d = trouverDate(s); return !!d && !/[\p{L}\d]/u.test(d.reste); };
const estNombre = (s) => s.length <= COURT && NOMBRE.test(s) && !estDate(s);

/** Morceaux de texte { s, x, l, y, h } d'une page → rangées, de haut en bas, faites de mots placés de gauche à droite. */
export function rangeesDe(morceaux) {
  const mots = [];
  for (const m of morceaux) {
    const n = m.s.length || 1;   // un morceau peut contenir toute une ligne : chaque mot est replacé au prorata
    for (const x of m.s.matchAll(/\S+/g)) mots.push({ s: x[0], x: m.x + (m.l * x.index) / n, f: m.x + (m.l * (x.index + x[0].length)) / n, y: m.y, h: m.h || 8 });
  }
  mots.sort((a, b) => a.y - b.y || a.x - b.x);
  const R = [];
  for (const m of mots) {
    const r = R.at(-1);
    if (r && Math.abs(m.y - r.y) <= Math.min(m.h, r.h) * 0.5) r.mots.push(m); else R.push({ y: m.y, h: m.h, mots: [m] });
  }
  for (const r of R) {
    r.mots.sort((a, b) => a.x - b.x);
    r.cellules = [];
    for (const m of r.mots) {
      const c = r.cellules.at(-1), ecart = c ? m.x - c.f : 0;
      // Un montant fini (centimes) ou une date ne se prolonge pas ; sinon, un petit espace reste dans la même case (« 1 234,56 »).
      const coupe = !c || ecart > m.h * 0.75 || estDate(m.s) || TIRET.test(m.s) || TIRET.test(c.s) || ((CENTIMES.test(c.s.slice(-20)) || estDate(c.s)) && /^[-–(]?\d/.test(m.s));
      if (coupe) r.cellules.push({ s: m.s, x: m.x, f: m.f }); else { c.s += (ecart > m.h * 0.08 ? ' ' : '') + m.s; c.f = m.f; }
    }
    for (const c of r.cellules) { c.s = propre(c.s); c.date = estDate(c.s); c.nombre = !c.date && estNombre(c.s); }
  }
  return R;
}

/** Tableau par colonnes, d'après la position des dates et des montants ; null si les colonnes ne se séparent pas nettement. */
function parColonnes(pages) {
  const toutes = pages.flat(), nb = (r) => r.cellules.filter((c) => c.nombre).length;
  const datees = toutes.filter((r) => r.cellules.some((c) => c.date) && nb(r) >= 2);
  const reference = datees.length >= 2 ? datees : toutes.filter((r) => /^\d{1,3}$/.test(r.cellules[0]?.s) && nb(r) >= 3);
  if (reference.length < 2) return null;
  const cols = [];
  for (const c of reference.flatMap((r) => r.cellules.filter((x) => x.date || x.nombre || TIRET.test(x.s))).sort((a, b) => a.x - b.x)) {
    const k = cols.at(-1);
    if (k && c.x < k.f) k.f = Math.max(k.f, c.f); else cols.push({ x: c.x, f: c.f });
  }
  if (cols.length < 3) return null;
  const milieu = (i) => (cols[i].f + cols[i + 1].x) / 2;
  const colonne = (a, b) => { const m = (a + b) / 2; let i = 0; while (i < cols.length - 1 && m > milieu(i)) i++; return i; };
  const out = [];
  let conflit = false, entete = false;
  for (const R of pages) R.forEach((r, i) => {
    const utiles = r.cellules.filter((c) => c.date || c.nombre || TIRET.test(c.s)), total = TOTAL.test(r.cellules.map((c) => c.s).join(' '));
    const garde = reference.includes(r) || (total && nb(r) >= 1) || (r.cellules.some((c) => c.date) && r.cellules.every((c) => c.date || c.nombre));
    if (!garde) return;
    if (!entete) {   // titres : les lignes juste au-dessus de la première échéance, mot par mot dans leur colonne
      entete = true;
      const titres = cols.map(() => '');
      let j = i - 1;
      while (j >= 0 && i - j <= 5 && !R[j].mots.some((m) => CENTIMES.test(m.s)) && R[j + 1].y - R[j].y < r.h * 4) j--;
      for (const t of R.slice(j + 1, i)) for (const m of t.mots) { const k = colonne(m.x, m.f); titres[k] = `${titres[k]} ${m.s}`.trim(); }
      if (titres.some(Boolean)) out.push(titres.join('\t'));
    }
    const cases = cols.map(() => '');
    for (const c of utiles) { const k = colonne(c.x, c.f); if (cases[k]) conflit = true; cases[k] = c.s; }
    if (total) { const k = cases.findIndex((x) => !x); const mot = propre(r.cellules.filter((c) => !c.nombre && !c.date).map((c) => c.s).join(' ')); if (k >= 0) cases[k] = mot; else conflit = true; }
    out.push(cases.join('\t'));
  });
  return conflit ? null : out.join('\n');
}

/** Ligne à ligne, à partir des titres du tableau : l'en-tête du courrier (montant et taux du prêt, « édité le ») n'est pas une échéance. */
function ligneALigne(pages) {
  const L = pages.flat().map((r) => r.cellules.map((c) => c.s).join(' '));
  const echeance = (t) => !!t && !!trouverDate(t) && (t.match(/\d[.,]\d{2}(?!\d)/g) || []).length >= 2;
  let i = L.findIndex((t, k) => echeance(t) && echeance(L[k + 1]));
  if (i < 0) return L.join('\n');
  for (let k = 0; k < 4 && i > 0 && !/\d[.,]\d{2}(?!\d)/.test(L[i - 1]); k++) i--;
  return L.slice(i).join('\n');
}

/** Deux lectures possibles des mêmes pages : par colonnes, et ligne à ligne. L'analyse garde celle qui tombe juste. */
export function lecturesPossibles(pages) {
  const P = pages.map(rangeesDe);
  return [parColonnes(P), ligneALigne(P)].filter(Boolean);
}

let lecteur = null;
/** Le lecteur de PDF, chargé à la première demande (tableau du prêt, relevés, aperçu d'un justificatif). */
export async function chargerLecteur() {
  if (!lecteur) {
    const base = new URL('../lib/pdfjs/', import.meta.url).href;
    lecteur = await import('../lib/pdfjs/pdf.min.js').catch(() => { throw new Error('Le lecteur de PDF n\'a pas pu se charger. Connectez-vous à Internet le temps de recharger la page, ou copiez-collez le tableau.'); });
    lecteur.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.js`;
  }
  return lecteur;
}

const CONSEILS = {
  pages: 'gardez seulement le tableau d\'amortissement.',
  scan: 'Demandez à votre banque le tableau en PDF, en Excel ou en CSV, ou saisissez les 12 mois à la main.',
  autrement: 'copiez-collez le tableau',
};

/** Fichier PDF (octets) → lectures possibles du tableau de prêt. */
export async function lirePdf(octets) { return lecturesPossibles(await lirePages(octets)); }

/** Fichier PDF (octets) → morceaux de texte de chaque page. Lève une erreur dont le message est à montrer tel quel. */
export async function lirePages(octets, conseils = CONSEILS) {
  if (octets.length > PDF_MAX_OCTETS) throw new Error('Ce PDF est trop lourd (plus de 15 Mo).');
  const L = await chargerLecteur();
  // Seul le texte est lu : ni affichage, ni police installée, ni script, ni ressource extérieure.
  const tache = L.getDocument({ data: octets, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
  let minuterie = 0;
  const lecture = (async () => {
    const doc = await tache.promise;
    if (doc.numPages > PDF_MAX_PAGES) throw new Error(`Ce PDF a ${doc.numPages} pages (${PDF_MAX_PAGES} au plus) : ${conseils.pages}`);
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n), vue = page.getViewport({ scale: 1 }), { items } = await page.getTextContent();
      pages.push(items.filter((i) => i.str && i.str.trim()).map((i) => { const t = L.Util.transform(vue.transform, i.transform); return { s: i.str, x: t[4], y: t[5], l: i.width, h: Math.hypot(t[2], t[3]), droit: Math.abs(t[1]) < Math.abs(t[0]) * 0.1 && t[0] > 0 }; }).filter((i) => i.droit));
    }
    if (!pages.some((p) => p.length)) throw new Error('Ce PDF ne contient pas de texte : c\'est sans doute un scan ou une photo. ' + conseils.scan);
    return pages;
  })();
  try {
    return await Promise.race([lecture, new Promise((_, non) => { minuterie = setTimeout(() => non(new Error(`Ce PDF est trop long à lire : ${conseils.autrement}.`)), DELAI); })]);
  } catch (e) {
    if (e?.name === 'PasswordException') throw new Error(`Ce PDF est protégé par un mot de passe : ouvrez-le, puis ${conseils.autrement}.`, { cause: e });
    if (e?.name === 'InvalidPDFException') throw new Error('Ce PDF est abîmé ou incomplet. Téléchargez-le de nouveau depuis votre banque.', { cause: e });
    throw e;
  } finally {
    clearTimeout(minuterie);
    lecture.catch(() => {});
    tache.destroy().catch(() => {});
  }
}
