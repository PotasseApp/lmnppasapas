#!/usr/bin/env node
// Fabrique serveur/licence/conditions.pdf à partir de conditions.html : c'est le document joint au mail de confirmation.
// À relancer après chaque changement des conditions (un test compare les deux).   node scripts/conditions-pdf.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chainePdf, couper, largeur } from '../js/pdf.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const G = 56, L = 595 - 2 * G, HAUT = 60, BAS = 780;

const texte = (h) => h.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).join('\n').replace(/\n+/g, '\n').trim();

/** Les blocs de la page, dans l'ordre : [genre, texte, dans un encadré]. */
export function blocs(html) {
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<!--[\s\S]*?-->/g, '');
  const out = [];
  let encadre = false, numero = 0;
  for (const m of main.matchAll(/<div class="s-encadre">|<\/div>|<ol>|<ul>|<(h1|h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    if (m[0].startsWith('<div')) encadre = true;
    else if (m[0] === '</div>') encadre = false;
    else if (m[0] === '<ol>') numero = 1;
    else if (m[0] === '<ul>') numero = 0;
    else {
      if (/href="\.\/"|href="#utilisation"/.test(m[2])) continue;   // navigation de la page
      const t = m[1] === 'p' ? m[2].replace(/<br\s*\/?>\s*/g, '<br>').replace(/([^>])\n\s*/g, '$1 ') : m[2].replace(/\n\s*/g, ' ');
      out.push([m[1], (m[1] === 'li' ? (numero ? `${numero++}. ` : '• ') : '') + texte(t), encadre]);
    }
  }
  return out;
}

export function conditionsPdf(html) {
  const pages = [''];
  let y = HAUT;
  const place = (h) => { if (y + h > BAS) { pages.push(''); y = HAUT; } };
  const STYLES = { h1: [18, true, 0, 12], h2: [14, true, 14, 6], h3: [11.5, true, 9, 4], p: [10, false, 0, 6], li: [10, false, 0, 3] };
  for (const [genre, t, encadre] of blocs(html)) {
    const [taille, gras, avant, apres] = STYLES[genre], x = G + (genre === 'li' ? 10 : 0) + (encadre ? 12 : 0), pas = taille * 1.38;
    const lignes = t.split('\n').flatMap((l) => couper(l, taille * (gras ? 1.06 : 1), 595 - G - x - (encadre ? 12 : 0)));
    if (t === 'Formulaire de rétractation' && y > HAUT) { pages.push(''); y = HAUT; }   // page à part, à renvoyer telle quelle
    if (y > HAUT) y += avant;
    place(pas * Math.min(lignes.length, 2) + (gras ? 40 : 0));   // un titre ne reste pas seul en bas de page
    for (const l of lignes) {
      place(pas);
      y += pas;
      if (encadre) pages[pages.length - 1] += `1.2 w ${G} ${(842 - y - 5).toFixed(2)} m ${G} ${(842 - y + pas).toFixed(2)} l S\n`;
      pages[pages.length - 1] += `BT /${gras ? 'F2' : 'F1'} ${taille} Tf ${x.toFixed(2)} ${(842 - y).toFixed(2)} Td ${chainePdf(l)} Tj ET\n`;
    }
    y += apres;
  }
  const n = pages.length;
  pages.forEach((_, i) => { const p = `LMNP pas à pas - Conditions - page ${i + 1} sur ${n}`; pages[i] += `BT /F1 8 Tf ${(595 - G - largeur(p, 8)).toFixed(2)} 30 Td ${chainePdf(p)} Tj ET\n`; });
  const objets = ['<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>', `<< /Type /Pages /Kids [${pages.map((_, i) => `${6 + 2 * i} 0 R`).join(' ')}] /Count ${n} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Title ${chainePdf("Conditions d'utilisation et de vente")} /Producer (LMNP pas a pas) >>`];
  for (const [i, f] of pages.entries()) objets.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + 2 * i} 0 R >>`, `<< /Length ${f.length} >>\nstream\n${f}endstream`);
  let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const pos = objets.map((o, i) => { const d = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return d; });
  const xref = s.length;
  s += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${pos.map((d) => String(d).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objets.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(s, 'latin1');
}
export const champsACompleter = (html) => (html.match(/class="a-completer"/g) || []).length;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = fs.readFileSync(path.join(RACINE, 'conditions.html'), 'utf8'), pdf = conditionsPdf(html), trous = champsACompleter(html);
  fs.writeFileSync(path.join(RACINE, 'serveur/licence/conditions.pdf'), pdf);
  fs.writeFileSync(path.join(RACINE, 'serveur/licence/conditions.json'), JSON.stringify({ a_completer: trous }) + '\n');
  console.log(`conditions.pdf : ${pdf.length} octets${trous ? `, ${trous} champ(s) à compléter : le service refusera de passer en production.` : '.'}`);
}
