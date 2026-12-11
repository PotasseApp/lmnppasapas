// Générateur PDF minimal, sans dépendance : une page A4, texte en Helvetica (normal / gras), traits.
// Le PDF est fabriqué dans le navigateur : rien n'est envoyé.
// Sécurité : tout texte est converti en WinAnsi et échappé (parenthèses, antislash, octets hors ASCII).

// Caractères hors Latin-1 que l'on sait écrire en WinAnsi.
const WINANSI = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, 'œ': 0x9c, 'Œ': 0x8c, ' ': 0xa0, ' ': 0x20 };

/** Texte → octets WinAnsi (caractère inconnu → « ? »). */
export function winAnsi(texte) {
  const out = [];
  for (const c of String(texte ?? '')) {
    const code = c.codePointAt(0);
    if (WINANSI[c] !== undefined) out.push(WINANSI[c]);
    else if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) out.push(code);
    else if (c === '\t') out.push(0x20);
    else out.push(0x3f);
  }
  return out;
}

/** Chaîne PDF littérale « (…) » à partir d'un texte. */
export function chainePdf(texte) {
  let s = '(';
  for (const b of winAnsi(texte)) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) s += '\\' + String.fromCharCode(b);
    else if (b < 0x20 || b > 0x7e) s += '\\' + b.toString(8).padStart(3, '0');
    else s += String.fromCharCode(b);
  }
  return s + ')';
}

// Chasses Helvetica (en millièmes d'em) pour les caractères courants ; 556 par défaut.
const CHASSE = { ' ': 278, ' ': 278, ',': 278, '.': 278, ':': 278, ';': 278, '-': 333, "'": 191, '(': 333, ')': 333, '/': 278, 'i': 222, 'j': 222, 'l': 222, 'f': 278, 't': 278, 'r': 333, 'I': 278, 'm': 833, 'w': 722, 'M': 833, 'W': 944, '€': 556 };
export const largeur = (texte, taille) => [...String(texte)].reduce((n, c) => n + (CHASSE[c] ?? 556), 0) * taille / 1000;

/** Coupe un texte en lignes d'au plus `max` points de large. */
export function couper(texte, taille, max) {
  const lignes = [];
  let ligne = '';
  for (const mot of String(texte).split(/\s+/).filter(Boolean)) {
    const essai = ligne ? ligne + ' ' + mot : mot;
    if (largeur(essai, taille) > max && ligne) { lignes.push(ligne); ligne = mot; } else ligne = essai;
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

/**
 * Construit le PDF. elements : [{ t: 'texte', x, y, texte, taille, gras, droite }] ou [{ t: 'trait', x1, y1, x2, y2, epaisseur }].
 * y est compté depuis le haut de la page (plus naturel), converti ici.
 */
export function construirePdf(elements, { titre = 'Document' } = {}) {
  const H = 842;
  let flux = '';
  for (const e of elements) {
    if (e.t === 'trait') {
      flux += `${(e.epaisseur ?? 0.8).toFixed(2)} w ${e.x1.toFixed(2)} ${(H - e.y1).toFixed(2)} m ${e.x2.toFixed(2)} ${(H - e.y2).toFixed(2)} l S\n`;
    } else {
      const taille = e.taille ?? 11;
      const x = e.droite ? e.x - largeur(e.texte, taille) : e.x;
      flux += `BT /${e.gras ? 'F2' : 'F1'} ${taille} Tf ${x.toFixed(2)} ${(H - e.y).toFixed(2)} Td ${chainePdf(e.texte)} Tj ET\n`;
    }
  }
  const objets = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    null, // flux de contenu
    `<< /Title ${chainePdf(titre)} /Producer (LMNP pas a pas) >>`,
  ];
  const octets = [];
  const ajouter = (s) => { for (let i = 0; i < s.length; i++) octets.push(s.charCodeAt(i) & 0xff); };
  const decalages = [];
  ajouter('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
  objets.forEach((o, i) => {
    decalages.push(octets.length);
    if (o === null) ajouter(`${i + 1} 0 obj\n<< /Length ${flux.length} >>\nstream\n${flux}endstream\nendobj\n`);
    else ajouter(`${i + 1} 0 obj\n${o}\nendobj\n`);
  });
  const xref = octets.length;
  ajouter(`xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`);
  for (const d of decalages) ajouter(String(d).padStart(10, '0') + ' 00000 n \n');
  ajouter(`trailer\n<< /Size ${objets.length + 1} /Root 1 0 R /Info ${objets.length} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Uint8Array(octets);
}
