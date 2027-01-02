// Plusieurs justificatifs par ligne (js/pieces.js), et lecture du dossier avec ses sous-dossiers (js/dossier-justificatifs.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ajouterPiece, retirerPiece, fichiersDe, etatPiece, MAX_PIECES, SANS_JUSTIF } from '../js/pieces.js';
import { appliquerJustificatif, copierDansDossier, lireDansDossier, nomLibre, nomsPris } from '../js/justificatifs.js';
import { lireToutLeDossier, cleChemin } from '../js/dossier-justificatifs.js';
import { normaliser } from '../js/store.js';
import { dossierVide } from '../js/engine.js';

const ligne = (x = {}) => ({ id: 'a', date: '2026-03-04', libelle: 'Plombier', categorie: 'entretien', montant: 120, justificatif: '', remarque: '', logement: '', ...x });

test('ajouter, retirer : ordre gardé, pas de doublon, maximum respecté', () => {
  const l = ligne();
  assert.ok(ajouterPiece(l, '2026/a.pdf') && ajouterPiece(l, 'b.pdf') && !ajouterPiece(l, 'b.pdf') && !ajouterPiece(l, ''));
  assert.deepEqual(fichiersDe(l), ['2026/a.pdf', 'b.pdf']);
  assert.ok(retirerPiece(l, '2026/a.pdf') && !retirerPiece(l, 'inconnu'));
  assert.equal(l.justificatif, 'b.pdf'); assert.equal('autresPieces' in l, false);
  retirerPiece(l, 'b.pdf'); assert.equal(etatPiece(l), 'manque');
  for (let i = 0; i < MAX_PIECES + 5; i++) ajouterPiece(l, `${i}.pdf`);
  assert.equal(fichiersDe(l).length, MAX_PIECES);
  const r = ligne({ justificatif: SANS_JUSTIF }); ajouterPiece(r, 'c.pdf'); assert.deepEqual(fichiersDe(r), ['c.pdf']);
});
test('fichier .lmnp : plusieurs justificatifs gardés ; ancien dossier inchangé ; contenu piégé nettoyé', () => {
  const relu = (x) => normaliser(JSON.parse(JSON.stringify({ ...dossierVide(2026), journal: [ligne(x)] }))).journal[0];
  assert.deepEqual(fichiersDe(relu({ justificatif: 'a.pdf', autresPieces: ['b.pdf', 'c.pdf'] })), ['a.pdf', 'b.pdf', 'c.pdf']);
  assert.equal('autresPieces' in relu({ justificatif: 'a.pdf' }), false);
  assert.equal('autresPieces' in relu({ justificatif: '', autresPieces: ['b.pdf'] }), false);
  assert.deepEqual(relu({ justificatif: 'a.pdf', autresPieces: ['a.pdf', { x: 1 }, 'b.pdf', 'b.pdf', null, 12] }).autresPieces, ['b.pdf']);
  assert.equal(relu({ justificatif: 'a.pdf', autresPieces: Array.from({ length: 999 }, (_, i) => `${i}.pdf`) }).autresPieces.length, MAX_PIECES - 1);
});
test('une deuxième pièce s\'ajoute ; celle de la période n\'est pas remplacée', () => {
  const d = { annee: 2026, journal: [1, 2].map((m) => ligne({ id: `l${m}`, date: `2026-0${m}-05`, ref: `R1|2026-0${m}-05` })), recurrences: [{ id: 'R1', categorie: 'entretien', justif: 'periode', lien: '' }] };
  assert.equal(appliquerJustificatif(d, ['l1'], 'echeancier.pdf').propagees, 1);
  appliquerJustificatif(d, ['l1'], 'facture.pdf');
  assert.deepEqual(fichiersDe(d.journal[0]), ['echeancier.pdf', 'facture.pdf']); assert.deepEqual(fichiersDe(d.journal[1]), ['echeancier.pdf']);
  assert.equal(d.recurrences[0].lien, 'echeancier.pdf');
});

// Faux dossier : { nom: contenu }, contenu = objet (sous-dossier), nombre (taille du fichier) ou Error (fichier refusé).
const faux = (arbre, name = 'Racine') => ({
  name, kind: 'directory',
  async* entries() { for (const [n, x] of Object.entries(arbre)) { if (x instanceof Error && x.message === 'dossier') yield [n, { kind: 'directory', entries() { throw x; } }]; else yield [n, typeof x === 'object' && !(x instanceof Error) ? faux(x, n) : { kind: 'file', getFile: async () => { if (x instanceof Error) throw x; return { name: n, size: x, type: '' }; } }]; } },
  async getDirectoryHandle(n) { if (typeof arbre[n] !== 'object') throw new Error('NotFound'); return faux(arbre[n], n); },
  async getFileHandle(n) { if (typeof arbre[n] !== 'number') throw new Error('NotFound'); return { getFile: async () => ({ name: n, size: arbre[n] }) }; },
});
test('tous les sous-dossiers sont lus ; ni les autres années, ni ce qui est déjà rattaché, ni les fichiers du système', async () => {
  const r = await lireToutLeDossier(faux({
    'b.pdf': 10, 'a.jpg': 10, 'dossier.lmnp': 5, '.DS_Store': 1, 'Thumbs.db': 3, 'lettre.docx': 9,
    Travaux: { 'devis 10.pdf': 1, 'devis 2.pdf': 1, Salle: { 'évier.PDF': 4 } }, 2024: { 'vieux.pdf': 1 }, 2026: { Entretien: { 'range.pdf': 1, 'nouveau.pdf': 1 } },
    Photos: { 2024: { 'p.png': 1 } }, __MACOSX: { '._b.pdf': 1 }, '.cache': { 'x.pdf': 1 }, 'vide.pdf': 0, 'gros.pdf': 50 * 1024 * 1024, 'enligne.pdf': new Error('NotReadable'), Bloque: new Error('dossier'),
  }), { deja: ['2026/Entretien/range.pdf'], annee: 2026 });
  assert.deepEqual(r.fichiers.map((x) => x.chemin), ['a.jpg', 'b.pdf', '2026/Entretien/nouveau.pdf', 'Photos/2024/p.png', 'Travaux/devis 2.pdf', 'Travaux/devis 10.pdf', 'Travaux/Salle/évier.PDF']);
  assert.equal(r.rattaches, 1); assert.deepEqual(r.autresAnnees, ['2024']); assert.equal(r.autres, 1);
  assert.deepEqual(r.ecartes.map((x) => x.chemin).sort(), ['Bloque', 'enligne.pdf', 'gros.pdf', 'vide.pdf']);
});
test('accents d\'un Mac et espaces invisibles : reconnu comme déjà rattaché, et retrouvé pour l\'ouvrir', async () => {
  const mac = 'e\u0301te\u0301', racine = faux({ [mac]: { 'facture\u00a0mars\u200b.pdf': 3 } });
  const r = await lireToutLeDossier(racine, { deja: ['été/facture mars.pdf'], annee: 2026 });
  assert.equal(r.fichiers.length, 0); assert.equal(r.rattaches, 1);
  assert.equal(cleChemin(`${mac}//a  b.pdf`), 'été/a b.pdf');
  assert.equal((await lireDansDossier(racine, 'été/facture mars.pdf')).size, 3);
  await assert.rejects(lireDansDossier(racine, 'été/absent.pdf'), /introuvable/);
});
test('le dossier principal illisible remonte l\'erreur', async () => {
  await assert.rejects(lireToutLeDossier({ entries() { throw new Error('parti'); } }, { annee: 2026 }), /parti/);
});

test('ligne pleine : dite à part, les autres reçoivent le fichier ; noms de copies téléchargées jamais en double', () => {
  const pleine = ligne({ id: 'p', justificatif: 'x.pdf', autresPieces: Array.from({ length: MAX_PIECES - 1 }, (_, i) => `${i}.pdf`) }), d = { annee: 2026, journal: [pleine, ligne()], recurrences: [] };
  const r = appliquerJustificatif(d, ['p', 'a'], 'neuf.pdf');
  assert.deepEqual([r.faites, r.pleines, r.lignes], [['a'], ['p'], 1]);
  assert.equal(nomLibre('neuf.pdf', nomsPris(d)), 'neuf (2).pdf');
});
test('en haut du dossier, un fichier du même nom qu\'une copie téléchargée est montré, pas écarté', async () => {
  const r = await lireToutLeDossier(faux({ 'facture.pdf': 3, [`${'x'.repeat(260)}`]: { [`${'y'.repeat(250)}.pdf`]: 2 } }), { deja: ['facture.pdf'], annee: 2026 });
  assert.equal(r.fichiers.length, 1); assert.equal(r.fichiers[0].homonyme, true); assert.match(r.ecartes[0].pourquoi, /trop long/);
});
test('copie interrompue : aucun fichier vide laissé, l\'erreur remonte', async () => {
  const la = new Map(), dir = { getDirectoryHandle: async () => dir, removeEntry: async (n) => la.delete(n),
    getFileHandle: async (n, o) => { if (!la.has(n) && !o?.create) throw new Error('absent'); la.set(n, 0); return { getFile: async () => ({ size: 1 }), createWritable: async () => ({ write: async () => { throw new Error('disque plein'); }, close: async () => {}, abort: async () => {} }) }; } };
  await assert.rejects(copierDansDossier(dir, ['2026'], 'a.pdf', { size: 9 }), /disque plein/);
  assert.equal(la.size, 0);
});
