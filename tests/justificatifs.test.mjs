// Tests de la partie pure des justificatifs (nom de fichier, rangement, propagation « pour la période »).
// Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { dossierVide } from '../js/engine.js';
import {
  SANS_JUSTIF, TAILLE_MAX, nettoyerNom, extension, nomFichier, cheminJustificatif, nomLibre,
  verifierFichier, refCoherente, recurrencesPeriode, appliquerJustificatif, lignesSansJustificatif, decouperChemin,
} from '../js/justificatifs.js';

test('nom du fichier : date et libellé, extension d’origine en minuscules', () => {
  const l = { date: '2026-10-02', libelle: 'Taxe foncière 2026', categorie: 'taxe_fonciere' };
  assert.equal(nomFichier(l, 'scan_0001.PDF'), '2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026.pdf');
  assert.equal(nomFichier(l, 'scan.pdf', '', 2), '2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026 (+2).pdf');
  assert.equal(nomFichier(l, 'photo', 'image/jpeg'), '2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026.jpg');
});

test('nom du fichier : caractères interdits retirés, longueur limitée, libellé manquant', () => {
  assert.equal(nettoyerNom('Facture n°12/2026 : "plombier" <urgent>?'), 'Facture n°12-2026 - -plombier- -urgent--');
  assert.equal(nettoyerNom('  ..secret.  '), 'secret');
  assert.ok(nettoyerNom('x'.repeat(300)).length <= 100);
  assert.equal(nomFichier({ date: '', libelle: '' }, 'Avis CFE.pdf', '', 0, 2026), '2026-01-01 Divers - Avis CFE.pdf');
  assert.equal(nomFichier({ date: '2026-01-05', libelle: '' }, 'sans-extension'), '2026-01-05 Divers - sans-extension.pdf');
  assert.equal(extension('archive.tar.GZ'), '.gz');
});

test('rangement : année / catégorie de la première ligne / nom', () => {
  const l = { date: '2026-10-02', libelle: 'Taxe foncière 2026', categorie: 'taxe_fonciere' };
  assert.deepEqual(cheminJustificatif(2026, l, 'avis.pdf'), {
    dossiers: ['2026', 'Taxe foncière (TEOM comprise)'],
    nom: '2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026.pdf',
    chemin: '2026/Taxe foncière (TEOM comprise)/2026-10-02 Taxe foncière (TEOM comprise) - Taxe foncière 2026.pdf',
  });
  // « Achat amortissable (meuble de plus de 500 €, travaux) » : pas de caractère interdit, gardé tel quel
  assert.equal(cheminJustificatif(2026, { categorie: 'achat_amortissable', date: '2026-07-01', libelle: 'Canapé' }, 'f.pdf').dossiers[1], 'Achat amortissable (meuble de plus de 500 €, travaux)');
  assert.equal(cheminJustificatif(2026, { categorie: '', date: '2026-07-01', libelle: 'X' }, 'f.pdf').dossiers[1], 'Sans catégorie');
  assert.deepEqual(decouperChemin('2026/../Cat/./a.pdf'), ['2026', 'Cat', 'a.pdf']);
});

test('nom déjà pris : numéro ajouté avant l’extension', () => {
  const pris = new Set(['a.pdf', 'a (2).pdf']);
  assert.equal(nomLibre('a.pdf', (n) => pris.has(n)), 'a (3).pdf');
  assert.equal(nomLibre('b.pdf', (n) => pris.has(n)), 'b.pdf');
});

test('fichier : PDF ou image, 10 Mo au maximum', () => {
  assert.equal(verifierFichier({ name: 'a.pdf', type: 'application/pdf', size: 1000 }), null);
  assert.equal(verifierFichier({ name: 'a.jpg', type: 'image/jpeg', size: TAILLE_MAX }), null);
  assert.match(verifierFichier({ name: 'a.pdf', type: 'application/pdf', size: TAILLE_MAX + 1 }), /10 Mo/);
  assert.match(verifierFichier({ name: 'a.docx', type: 'application/vnd.openxmlformats', size: 10 }), /ni un PDF ni une image/);
  assert.ok(verifierFichier(null));
});

function dossierRecurrences() {
  const d = dossierVide(2026);
  d.recurrences = [
    { id: 'R1', active: true, libelle: 'Assurance PNO', categorie: 'pno', frequence: 'mensuelle', justif: 'periode', lien: '' },
    { id: 'R2', active: true, libelle: 'Loyer', categorie: 'loyers', frequence: 'mensuelle', justif: 'aucun', lien: '' },
  ];
  for (let m = 1; m <= 4; m++) {
    const mm = String(m).padStart(2, '0');
    d.journal.push({ id: 'p' + m, date: `2026-${mm}-10`, libelle: 'PNO', categorie: 'pno', montant: 12, justificatif: '', ref: `R1|2026-${mm}-10` });
    d.journal.push({ id: 'l' + m, date: `2026-${mm}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 650, justificatif: SANS_JUSTIF, ref: `R2|2026-${mm}-05` });
  }
  d.journal.find((l) => l.id === 'p3').justificatif = 'autre.pdf'; // déjà justifiée : pas écrasée
  d.journal.push({ id: 'x', date: '2026-05-02', libelle: 'Plombier', categorie: 'entretien', montant: 90, justificatif: '' });
  return d;
}

test('refCoherente : même récurrence, même catégorie, même mois que l’échéance', () => {
  const d = dossierRecurrences();
  const rec = d.recurrences[0];
  const l = { ...d.journal[0] };
  assert.equal(refCoherente(l, rec), true);
  assert.equal(refCoherente({ ...l, date: '2026-01-31' }, rec), true);
  assert.equal(refCoherente({ ...l, date: '2026-02-01' }, rec), false);
  assert.equal(refCoherente({ ...l, categorie: 'entretien' }, rec), false);
  assert.equal(refCoherente({ ...l, ref: '' }, rec), false);
  assert.equal(refCoherente(l, d.recurrences[1]), false);
});

test('justificatif pour la période : rattaché à toutes les échéances sans justificatif, lien mémorisé', () => {
  const d = dossierRecurrences();
  const chemin = '2026/Assurance propriétaire non occupant/2026-01-10 PNO.pdf';
  const r = appliquerJustificatif(d, ['p1'], chemin);
  assert.deepEqual(r, { lignes: 1, faites: ['p1'], pleines: [], propagees: 2, recurrences: ['Assurance PNO'] });
  assert.equal(d.recurrences[0].lien, chemin);
  const j = (id) => d.journal.find((l) => l.id === id).justificatif;
  assert.equal(j('p1'), chemin);
  assert.equal(j('p2'), chemin);
  assert.equal(j('p3'), 'autre.pdf');
  assert.equal(j('p4'), chemin);
  assert.equal(j('l1'), SANS_JUSTIF); // autre récurrence : inchangée
  assert.equal(j('x'), '');
});

test('justificatif pour la période : remplace aussi la mention « Sans justificatif (récurrence) »', () => {
  const d = dossierRecurrences();
  d.recurrences[1].justif = 'periode';
  const r = appliquerJustificatif(d, ['l2'], 'bail.pdf');
  assert.equal(r.propagees, 3);
  assert.ok(d.journal.filter((l) => l.ref?.startsWith('R2|')).every((l) => l.justificatif === 'bail.pdf'));
});

test('pas de propagation : option décochée, récurrence « par échéance », ou ligne modifiée à la main', () => {
  let d = dossierRecurrences();
  assert.equal(appliquerJustificatif(d, ['p1'], 'f.pdf', { periode: false }).propagees, 0);
  assert.equal(d.recurrences[0].lien, '');
  d = dossierRecurrences();
  d.recurrences[0].justif = 'echeance';
  assert.equal(appliquerJustificatif(d, ['p1'], 'f.pdf').propagees, 0);
  d = dossierRecurrences();
  d.journal.find((l) => l.id === 'p1').date = '2026-03-28'; // ligne déplacée : plus cohérente avec son échéance
  assert.deepEqual(recurrencesPeriode(d, ['p1']), []);
  assert.equal(appliquerJustificatif(d, ['p1'], 'f.pdf').propagees, 0);
});

test('plusieurs lignes cochées et liste des lignes sans justificatif', () => {
  const d = dossierRecurrences();
  d.journal.push({ id: 'h', date: '2025-12-31', libelle: 'Hors exercice', categorie: 'entretien', montant: 1, justificatif: '' });
  assert.deepEqual(lignesSansJustificatif(d).map((l) => l.id), ['p1', 'p2', 'p4', 'x']);
  appliquerJustificatif(d, ['x', 'p4'], 'facture.pdf');
  assert.equal(d.journal.find((l) => l.id === 'x').justificatif, 'facture.pdf');
  assert.deepEqual(lignesSansJustificatif(d).map((l) => l.id), []);
});
