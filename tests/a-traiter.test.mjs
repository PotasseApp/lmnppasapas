// « Justificatifs à traiter » : rapprochement fichier ↔ ligne du journal (js/a-traiter.js). Exemples inventés.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lireNom, lireTexte, lireDates, mots, proposer, doublons, nomComparable, MAX_CANDIDATS,
  fichierSysteme, messageChoixDossier, messageAccesRefuse, NOM_MODE_EMPLOI,
} from '../js/a-traiter.js';

const PDF = (name, size = 1000) => ({ name, size, type: 'application/pdf' });
const JPG = (name, size = 2000) => ({ name, size, type: 'image/jpeg' });
const dossier = () => ({
  annee: 2025,
  recurrences: [],
  journal: [
    { id: 'l1', date: '2025-03-04', libelle: 'Plombier', categorie: 'entretien', montant: 120 },
    { id: 'l2', date: '2025-05-04', libelle: 'Assurance PNO', categorie: 'pno', montant: 90.5 },
    { id: 'l3', date: '2025-01-05', libelle: 'Loyer janvier', categorie: 'loyers', montant: 650 },
    { id: 'l4', date: '2025-02-05', libelle: 'Loyer février', categorie: 'loyers', montant: 650 },
    { id: 'l5', date: '2025-10-02', libelle: 'Taxe foncière', categorie: 'taxe_fonciere', montant: 1234.56 },
    { id: 'l6', date: '2025-06-10', libelle: 'Électricité EDF', categorie: 'entretien', montant: 45.2 },
    { id: 'l7', date: '2025-07-01', libelle: 'Serrurier', categorie: 'entretien', montant: 80, justificatif: '2025/Entretien/serrurier.pdf' },
    { id: 'l8', date: '2024-12-20', libelle: 'Plombier', categorie: 'entretien', montant: 120 },
  ],
});
const un = (f, d = dossier(), textes = []) => proposer([f], d, textes)[0];

// ---------------------------------------------------------------- lecture du nom

test('Montants lus dans un nom de fichier', () => {
  assert.deepEqual(lireNom('Plombier 120,50.pdf').montants.surs, [12050]);
  assert.deepEqual(lireNom('Plombier 120.50.pdf').montants.surs, [12050]);
  assert.deepEqual(lireNom('plombier 120€.pdf').montants.surs, [12000]);
  assert.deepEqual(lireNom('plombier 120 EUR.pdf').montants.surs, [12000]);
  assert.deepEqual(lireNom('plombier 120e.pdf').montants.surs, [12000]);
  assert.ok(lireNom('taxe 1 234,56.pdf').montants.surs.includes(123456));
  assert.ok(lireNom('taxe 1.234,56.pdf').montants.surs.includes(123456));
  assert.deepEqual(lireNom('facture 120.pdf').montants, { surs: [], faibles: [12000] }, 'entier seul : lecture faible');
  assert.deepEqual(lireNom('facture 2025.pdf').montants, { surs: [], faibles: [] }, 'une année n’est pas un montant');
  assert.deepEqual(lireNom('Plombier.pdf').montants, { surs: [], faibles: [] });
});

test('Dates lues dans un nom, sans les confondre avec un montant', () => {
  assert.deepEqual(lireNom('2025-03-04 Plombier.pdf').dates.jours, ['2025-03-04']);
  assert.deepEqual(lireNom('IMG_20250304_101010.jpg').dates.jours, ['2025-03-04']);
  assert.deepEqual(lireNom('facture 04-03-2025.pdf').dates.jours, ['2025-03-04']);
  const n = lireNom('facture 04.03.2025.pdf');
  assert.deepEqual(n.dates.jours, ['2025-03-04']); assert.deepEqual(n.montants.surs, [], '« 04.03 » d’une date n’est pas 4,03 €');
  assert.deepEqual(lireNom('4 mars 2025.pdf').dates.jours, ['2025-03-04']);
  assert.deepEqual(lireNom('quittance mars 2025.pdf').dates.mois, ['2025-03']);
  assert.deepEqual(lireNom('quittance février.pdf', 2025).dates.mois, ['2025-02'], 'mois sans année : année de l’exercice');
  assert.deepEqual(lireNom('2025-13-40.pdf').dates.jours, [], 'date impossible');
  assert.deepEqual(lireNom('30-02-2025.pdf').dates.jours, [], '30 février');
  assert.deepEqual(lireDates('mardi decor', 2025).mois, [], '« mar » et « dec » seuls ne sont pas des mois');
});

test('Mots : accents, pluriels, mots vides', () => {
  assert.deepEqual(mots('Facture Électricité EDF'), ['electricite', 'edf']);
  assert.deepEqual(mots('Taxes foncières'), ['taxe', 'fonciere']);
  assert.deepEqual(mots('scan img pdf de la'), []);
  assert.deepEqual(lireNom('Facture_PLOMBIER-Dupont.PDF').mots, ['plombier', 'dupont']);
});

test('Noms bizarres : rien ne casse', () => {
  for (const n of ['', '.pdf', '...', '💡🧾.pdf', 'a'.repeat(5000) + '.pdf', '../../etc/passwd', 'con.pdf', '\u0000\u0007.pdf', '1'.repeat(300), '9'.repeat(40) + ',99.pdf', null, undefined]) {
    const r = lireNom(n, 2025);
    assert.ok(Array.isArray(r.mots) && Array.isArray(r.montants.surs) && Array.isArray(r.dates.jours), String(n).slice(0, 20));
  }
  const t0 = performance.now();
  lireTexte('12,34 '.repeat(20000) + '01/02/2025 '.repeat(5000), 2025);
  lireNom('1 '.repeat(100) + ',00.pdf');
  assert.ok(performance.now() - t0 < 1500, 'lecture bornée dans le temps');
});

test('Texte d’un PDF : montants, dates et mots', () => {
  const t = lireTexte('PLOMBERIE DUPONT\nFacture n° 2025-118 du 02/03/2025\nTotal HT 100,00 €  TVA 20,00 €  Total TTC 120,00 €', 2025);
  assert.ok(t.montants.surs.includes(12000) && t.montants.surs.includes(10000));
  assert.ok(t.dates.jours.includes('2025-03-02'));
  assert.ok(t.mots.includes('plomberie'));
});

// ---------------------------------------------------------------- propositions

test('Nom complet (date, libellé, montant) : proposé et coché, mais rien n’est rattaché sans clic', () => {
  const r = un(PDF('2025-03-04 Plombier 120,00.pdf'));
  assert.equal(r.statut, 'sur'); assert.equal(r.choix, 'l1'); assert.equal(r.coche, true);
  assert.match(r.note, /même montant/); assert.match(r.note, /même date/);
  const d = dossier(); proposer([PDF('2025-03-04 Plombier 120,00.pdf')], d);
  assert.ok(!d.journal.find((l) => l.id === 'l1').justificatif, 'proposer ne touche pas au dossier');
});

test('Montant et mois : sûr ; montant seul : à vérifier ; montant avec accents et mot', () => {
  assert.equal(un(PDF('EDF juin 2025 45,20.pdf')).statut, 'sur');
  assert.equal(un(PDF('electricite 45,20 €.pdf')).choix, 'l6');
  const r = un(PDF('45,20.pdf'));
  assert.equal(r.choix, 'l6'); assert.equal(r.statut, 'verifier'); assert.equal(r.coche, false);
});

test('Montant sans nom lisible, trouvé dans le texte du document', () => {
  const r = un(PDF('facture_F2025A000118.pdf'), dossier(), ['PLOMBERIE DUPONT Facture du 02/03/2025 Total TTC 120,00 €']);
  assert.equal(r.choix, 'l1'); assert.equal(r.statut, 'sur'); assert.match(r.note, /document/);
});

test('Date seule (photo du téléphone) ou mot seul : proposé, jamais coché', () => {
  const a = un(JPG('IMG_20250504_101010.jpg'));
  assert.equal(a.choix, 'l2'); assert.equal(a.statut, 'verifier'); assert.equal(a.coche, false);
  const b = un(PDF('plombier.pdf'));
  assert.equal(b.choix, 'l1', 'la ligne de 2024 n’est pas de l’exercice'); assert.equal(b.coche, false);
});

test('Plusieurs lignes aussi ressemblantes : l’appli ne choisit pas', () => {
  const r = un(PDF('loyer 650,00.pdf'));
  assert.equal(r.statut, 'aucun'); assert.equal(r.choix, null); assert.equal(r.coche, false);
  assert.match(r.note, /2 lignes ressemblent autant/);
  assert.deepEqual(r.candidats.slice(0, 2).map((c) => c.id).sort(), ['l3', 'l4'], 'les deux sont proposées dans la liste');
  const f = un(PDF('quittance loyer février 2025 650,00.pdf'));
  assert.equal(f.choix, 'l4'); assert.equal(f.statut, 'sur', 'le mois départage');
});

test('Aucune ligne ne ressemble', () => {
  const r = un(PDF('scan 12.pdf'));
  assert.equal(r.statut, 'aucun'); assert.equal(r.choix, null); assert.deepEqual(r.candidats, []);
  assert.match(r.note, /Aucune ligne ne ressemble/);
  assert.match(un(PDF('plombier 999,00.pdf')).note, /Aucune ligne de 999,00/, 'montant que le journal n’a pas : la ligne reste à ajouter');
});

test('Ligne qui a déjà un justificatif : une ligne libre qui convient passe devant ; sinon elle est proposée, jamais cochée', () => {
  const r = un(PDF('2025-07-01 Serrurier 80,00.pdf'));
  assert.equal(r.choix, 'l7'); assert.equal(r.statut, 'verifier'); assert.equal(r.coche, false);
  assert.ok(r.candidats.some((c) => c.id === 'l7' && c.deja && c.pieces === 1), 'marquée dans la liste');
  assert.match(r.note, /Cette ligne a déjà 1 justificatif : celui-ci s’ajouterait\./);
  const d = dossier(); d.journal.find((l) => l.id === 'l7').autresPieces = ['2025/Entretien/preuve.pdf'];
  assert.match(un(PDF('2025-07-01 Serrurier 80,00.pdf'), d).note, /déjà 2 justificatifs/);
  d.journal.push({ id: 'l7b', date: '2025-07-02', libelle: 'Serrurier', categorie: 'entretien', montant: 80 });
  const b = un(PDF('2025-07-01 Serrurier 80,00.pdf'), d);
  assert.equal(b.choix, 'l7b'); assert.equal(b.coche, false, 'deux lignes se ressemblent : à vérifier');
});

test('Plusieurs fichiers pour la même ligne : chacun la reçoit, sans conflit ; deux « sûrs » deviennent « à vérifier »', () => {
  const [a, b] = proposer([PDF('plombier.pdf'), PDF('2025-03-04 Plombier 120,00.pdf')], dossier());
  assert.equal(b.choix, 'l1'); assert.equal(b.statut, 'sur');
  assert.equal(a.choix, 'l1'); assert.equal(a.statut, 'verifier'); assert.equal(a.coche, false);
  const [x, y] = proposer([PDF('2025-03-04 Plombier 120,00.pdf', 1), PDF('Plombier virement 04-03-2025 120,00.pdf', 2)], dossier());
  for (const r of [x, y]) { assert.equal(r.choix, 'l1'); assert.equal(r.statut, 'verifier'); assert.equal(r.coche, false); }
  assert.match(x.note, /« Plombier virement 04-03-2025 120,00\.pdf » correspond à la même ligne/);
});

test('Les textes ne parlent ni de remplacer, ni d’un bouton qui n’existe plus ; 8 lignes au plus par fichier', () => {
  const d = dossier();
  for (let i = 0; i < 20; i++) d.journal.push({ id: `p${i}`, date: '2025-03-04', libelle: 'Plombier', categorie: 'entretien', montant: 120, justificatif: i % 2 ? 'x.pdf' : '' });
  const r = proposer([PDF('plombier 120,00.pdf', 1), PDF('plombier.pdf', 2), PDF('2025-07-01 Serrurier 80,00.pdf', 3), PDF('rien.pdf', 4), PDF('plombier 999,00.pdf', 5), PDF('plombier 120,00 (1).pdf', 1)], d);
  for (const x of r) { assert.doesNotMatch(x.note, /remplac|Rattacher|cochez/i); assert.ok(x.note); assert.ok(x.candidats.length <= MAX_CANDIDATS); }
  assert.equal(r[0].candidats.length, 8);
});

test('Doublons : même nom (à la copie près) et même taille, ou même contenu', () => {
  const r = proposer([PDF('Plombier 120,00.pdf', 500), PDF('Plombier 120,00 (1).pdf', 500), PDF('Plombier 120,00 - Copie.pdf', 500), PDF('Plombier 120,00 (2).pdf', 999)], dossier());
  assert.deepEqual(r.map((x) => x.statut), ['verifier', 'doublon', 'doublon', 'verifier'], 'taille différente : pas un doublon');
  assert.equal(r[1].doublonDe, 0); assert.equal(r[2].doublonDe, 0); assert.equal(r[3].doublonDe, -1);
  assert.equal(r[1].coche, false); assert.equal(r[1].choix, null); assert.match(r[1].note, /copie de « Plombier 120,00\.pdf »/);
  assert.deepEqual(r[1].candidats.map((c) => c.id), r[0].candidats.map((c) => c.id), 'un doublon garde ses lignes ressemblantes : la personne peut le rattacher quand même');
  assert.equal(nomComparable('Copie de Facture (3).PDF'), 'facture');
  assert.deepEqual(doublons([PDF('a.pdf', 1), PDF('A.pdf', 1), PDF('b.pdf', 1)]), [-1, 0, -1]);
  // Sous-dossiers : deux « facture.pdf » de même taille au texte différent sont deux documents ; un même contenu sous deux noms, un seul.
  assert.deepEqual(doublons([PDF('facture.pdf', 1), PDF('facture.pdf', 1)], ['EDF 12,00 €', 'Engie 13,00 €']), [-1, -1]);
  assert.deepEqual(doublons([PDF('EDF mars.pdf', 1), PDF('telechargement.pdf', 1)], ['EDF 12,00 €', 'EDF 12,00 €']), [-1, 0]);
});

test('Fichiers refusés : ni PDF ni image, vide, trop gros, SVG', () => {
  const r = proposer([{ name: 'note.txt', size: 3, type: 'text/plain' }, PDF('vide.pdf', 0), PDF('gros.pdf', 11 * 1024 * 1024), { name: 'logo.svg', size: 10, type: 'image/svg+xml' }], dossier());
  assert.deepEqual(r.map((x) => x.statut), ['ignore', 'ignore', 'ignore', 'ignore']);
  assert.ok(r.every((x) => x.note && !x.coche && !x.choix));
});

test('Journal vide, fichiers nombreux', () => {
  assert.equal(un(PDF('Plombier 120,00.pdf'), { annee: 2025, journal: [] }).statut, 'aucun');
  const d = dossier();
  for (let i = 0; i < 600; i++) d.journal.push({ id: 'x' + i, date: `2025-${String((i % 12) + 1).padStart(2, '0')}-10`, libelle: 'Achat ' + i, categorie: 'entretien', montant: 10 + i });
  const fichiers = Array.from({ length: 200 }, (_, i) => PDF(`Achat ${i} ${10 + i},00.pdf`));
  const t0 = performance.now();
  const r = proposer(fichiers, d);
  assert.ok(performance.now() - t0 < 4000, 'rapide');
  assert.equal(r[5].choix, 'x5');
});

// ---------------------------------------------------------------- dossier de travail et messages

test('Fichiers du système : laissés de côté', () => {
  assert.ok(fichierSysteme(NOM_MODE_EMPLOI) && fichierSysteme('.DS_Store') && fichierSysteme('Thumbs.db') && fichierSysteme('~$lettre.docx') && fichierSysteme('a.pdf.crdownload'));
  assert.ok(!fichierSysteme('facture.pdf'));
});

test('Messages : refus d’un dossier système et accès refusé disent quoi faire', () => {
  const m = messageChoixDossier({ name: 'AbortError' });
  assert.match(m, /Documents/); assert.match(m, /Nouveau dossier/); assert.match(m, /Téléchargements/);
  assert.match(messageChoixDossier({ name: 'SecurityError' }), /clic/);
  assert.match(messageChoixDossier(new TypeError('boum')), /boum/);
  const a = messageAccesRefuse('LMNP pas à pas');
  assert.match(a, /« LMNP pas à pas »/); assert.match(a, /cadenas/);
});
