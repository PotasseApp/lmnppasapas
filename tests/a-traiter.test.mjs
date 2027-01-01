// « Justificatifs à traiter » : rapprochement fichier ↔ ligne du journal (js/a-traiter.js). Exemples inventés.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lireNom, lireTexte, lireDates, lireMontants, mots, proposer, verifierChoix, doublons, nomComparable,
  sousDossierNecessaire, fichierSysteme, messageChoixDossier, messageAccesRefuse, NOM_A_TRAITER, NOM_MODE_EMPLOI,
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

test('Montant sans nom lisible, trouvé dans le texte du PDF', () => {
  const r = un(PDF('facture_F2025A000118.pdf'), dossier(), ['PLOMBERIE DUPONT Facture du 02/03/2025 Total TTC 120,00 €']);
  assert.equal(r.choix, 'l1'); assert.equal(r.statut, 'sur'); assert.match(r.note, /PDF/);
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
  assert.match(r.note, /choisissez la ligne vous-même/);
});

test('Ligne qui a déjà un justificatif : jamais proposée d’office', () => {
  const r = un(PDF('2025-07-01 Serrurier 80,00.pdf'));
  assert.equal(r.choix, null); assert.equal(r.statut, 'aucun');
  assert.ok(r.candidats.some((c) => c.id === 'l7' && c.deja), 'montrée dans la liste, marquée');
  assert.match(r.note, /déjà un justificatif/);
});

test('Deux fichiers pour la même ligne : le meilleur la garde, l’autre doit choisir', () => {
  const [a, b] = proposer([PDF('plombier.pdf'), PDF('2025-03-04 Plombier 120,00.pdf')], dossier());
  assert.equal(b.choix, 'l1'); assert.equal(b.statut, 'sur');
  assert.notEqual(a.choix, 'l1');
  assert.equal(a.coche, false);
});

test('Doublons : même nom (à la copie près) et même taille', () => {
  const r = proposer([PDF('Plombier 120,00.pdf', 500), PDF('Plombier 120,00 (1).pdf', 500), PDF('Plombier 120,00 - Copie.pdf', 500), PDF('Plombier 120,00 (2).pdf', 999)], dossier());
  assert.deepEqual(r.map((x) => x.statut), ['verifier', 'doublon', 'doublon', 'aucun'].map((s, i) => (i === 0 ? r[0].statut : s)));
  assert.equal(r[1].doublonDe, 0); assert.equal(r[2].doublonDe, 0);
  assert.notEqual(r[3].statut, 'doublon', 'taille différente : pas un doublon');
  assert.equal(r[1].coche, false); assert.match(r[1].note, /même document/);
  assert.equal(nomComparable('Copie de Facture (3).PDF'), 'facture');
  assert.deepEqual(doublons([PDF('a.pdf', 1), PDF('A.pdf', 1), PDF('b.pdf', 1)]), [-1, 0, -1]);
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
  assert.equal(new Set(r.filter((x) => x.choix).map((x) => x.choix)).size, r.filter((x) => x.choix).length, 'jamais deux fois la même ligne');
  assert.equal(r[5].choix, 'x5');
});

test('Vérification des choix avant de rattacher', () => {
  assert.deepEqual(verifierChoix([{ i: 0, id: 'l1', coche: true }, { i: 1, id: 'l2', coche: false }, { i: 2, id: '', coche: true }]), { aFaire: [{ i: 0, id: 'l1' }], conflits: [] });
  assert.deepEqual(verifierChoix([{ i: 0, id: 'l1', coche: true }, { i: 3, id: 'l1', coche: true }]).conflits, [[0, 3, 'l1']]);
});

// ---------------------------------------------------------------- dossier de travail et messages

test('Dossier de travail : tel quel ou avec un sous-dossier « LMNP pas à pas »', () => {
  assert.equal(sousDossierNecessaire('LMNP pas à pas', [{ nom: 'a.pdf' }]), false);
  assert.equal(sousDossierNecessaire('Mes justificatifs', [{ nom: 'a.pdf' }]), false);
  assert.equal(sousDossierNecessaire('Nouveau dossier', []), false, 'vide');
  assert.equal(sousDossierNecessaire('Nouveau dossier', [{ nom: 'desktop.ini' }, { nom: '.DS_Store' }]), false, 'seulement des fichiers cachés');
  assert.equal(sousDossierNecessaire('Mes pièces', [{ nom: '2025', dossier: true }]), false, 'dossier d’une ancienne version');
  assert.equal(sousDossierNecessaire('Papiers', [{ nom: NOM_A_TRAITER, dossier: true }]), false);
  assert.equal(sousDossierNecessaire('Papiers', [{ nom: 'impots.pdf' }, { nom: 'Banque', dossier: true }]), true);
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

test('Opera : pas de dossier de justificatifs (le choix y échoue), on choisit les fichiers comme dans Firefox', async () => {
  const { estOpera, apiDossierDisponible } = await import('../js/justificatifs.js');
  const avant = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), w = globalThis.window;
  const essai = (ua, brands) => { Object.defineProperty(globalThis, 'navigator', { value: { userAgent: ua, userAgentData: brands && { brands, mobile: false } }, configurable: true }); return estOpera(); };
  try {
    assert.equal(essai('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0'), true);
    assert.equal(essai('x', [{ brand: 'Opera GX', version: '116' }, { brand: 'Chromium', version: '131' }]), true);
    assert.equal(essai('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'), false);
    assert.equal(essai('Mozilla/5.0 … Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0', [{ brand: 'Microsoft Edge', version: '131' }]), false);
    globalThis.window = { showDirectoryPicker() {} }; globalThis.indexedDB ??= {};
    essai('… Chrome/131 Safari/537.36 OPR/116.0.0.0'); assert.equal(apiDossierDisponible(), false);
    essai('… Chrome/131 Safari/537.36'); assert.equal(apiDossierDisponible(), true);
  } finally { if (avant) Object.defineProperty(globalThis, 'navigator', avant); else delete globalThis.navigator; globalThis.window = w; }
});
