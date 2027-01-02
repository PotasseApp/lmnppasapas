// Tableau d'amortissement en PDF : ce que l'appli lit, et ce qu'elle dit quand elle ne peut pas lire.
// Les PDF de tests/pdf sont inventés (prêt fictif de 120 000 € à 3,20 % sur 240 mois, mai 2023).
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { analyserCollage } from '../js/emprunt-collage.js';
import { lecturesPossibles, lirePdf, PDF_MAX_OCTETS } from '../js/pdf-tableau.js';

const lu = (f) => new Uint8Array(fs.readFileSync(new URL(`./pdf/${f}.pdf`, import.meta.url)));
const total = (a, k) => Math.round(a.mois.reduce((t, m) => t + m[k], 0) * 100) / 100;

for (const [f, assurance] of [['quadrille', 222], ['titres-deux-lignes', 222], ['reportlab', 222], ['case-vide', 222], ['totaux-annuels', 0]]) {
  test(`PDF « ${f} » : capital, intérêts et assurance de 2026 au centime`, async () => {
    const a = analyserCollage((await lirePdf(lu(f)))[0], { annee: 2026, crdAttendu: 108070.97, crdRepris: 108070.97 });
    assert.equal(a.ok, true, JSON.stringify(a.constats));
    assert.deepEqual(a.constats.filter((c) => c.niveau === 'avertissement'), []);
    assert.deepEqual([total(a, 'capital'), total(a, 'interets'), total(a, 'assurance'), a.crdFin, a.rembN1], [4742.08, 3389.12, assurance, 103328.89, 4896.07]);
  });
}

test('PDF illisible : la raison est dite en clair', async () => {
  await assert.rejects(lirePdf(lu('scan')), /scan ou une photo/);
  await assert.rejects(lirePdf(lu('motdepasse')), /mot de passe/);
  await assert.rejects(lirePdf(new TextEncoder().encode('%PDF-1.7\nrien')), /abîmé/);
  await assert.rejects(lirePdf(new Uint8Array(PDF_MAX_OCTETS + 1)), /trop lourd/);
});

test('deux montants dans la même colonne : la lecture par colonnes est abandonnée, jamais devinée', () => {
  const L = (y, ...c) => c.map(([s, x]) => ({ s, x, l: s.length * 5, y, h: 9 }));
  const page = [...L(10, ['05/01/2026', 40], ['389,41', 150], ['288,19', 250]), ...L(25, ['05/02/2026', 40], ['390,45', 150], ['287,15', 250]), ...L(40, ['Total', 40], ['779,86', 150], ['1,00', 185], ['575,34', 250])];
  assert.equal(lecturesPossibles([page]).length, 1);
});

test('lecteur PDF : copie exacte de la version vérifiée, avec sa licence', () => {
  const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(new URL(`../lib/pdfjs/${f}`, import.meta.url))).digest('hex');
  assert.equal(sha('pdf.min.js'), '522ad2c83bc8a0010e7f0cc60d0892b77c8d2bf2c9702dc12288311d94270f42');
  assert.equal(sha('pdf.worker.min.js'), 'b4c8353ded0d88d2e2009574a29eb4e0c3ff7e942ecdf51ef5f71566a9667f31');
  assert.equal(sha('jbig2_nowasm_fallback.js'), '70150223396487e1ccfef7eac61fc780074ad7fcc9e843b702a8a3bc23107494');
  assert.equal(sha('openjpeg_nowasm_fallback.js'), '2855f1590e7fd7abbbf204cd13a5c09d30c92fe2c9313fb72b64aa763fe8b4f3');
  assert.match(fs.readFileSync(new URL('../lib/pdfjs/LICENSE.txt', import.meta.url), 'utf8'), /Apache License/);
  assert.deepEqual(fs.readdirSync(new URL('../lib/pdfjs/', import.meta.url)).sort(), ['LICENSE-IMAGES.txt', 'LICENSE.txt', 'jbig2_nowasm_fallback.js', 'openjpeg_nowasm_fallback.js', 'pdf.min.js', 'pdf.worker.min.js']);
});
