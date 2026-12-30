// Relevés PDF : une page INVENTÉE par mise en page de banque (noms, comptes et montants fictifs), lue au centime.
// Titres, formules de solde et positions relevés dans des descriptions et des projets publics, fin décembre 2026 ; aucun vrai
// relevé. Les morceaux de texte sont posés ici comme pdf.js les rend : s (texte), x et y (points), l (largeur), h (hauteur).
import test from 'node:test';
import assert from 'node:assert/strict';
import { lireRelevePages, assemblerReleves } from '../js/pdf-releve.js';

/** Une page : lignes [y, [x, texte], …] ; un x négatif donne le bord DROIT du texte (montants alignés à droite). */
const page = (...lignes) => lignes.flatMap(([y, ...m]) => m.map(([x, s, dy = 0]) => { const l = s.length * 4; return { s, x: x < 0 ? -x - l : x, y: y + dy, l, h: 8 }; }));
const PIED = [[780, [60, 'Banque Exemple SA au capital de 1 000 000,00 euros']], [790, [60, 'Vous pouvez saisir le médiateur dans un délai de 2 mois.']]];
const LOYER = ['2026-03-05', 650], ENERGIE = ['2026-03-12', -45.2], SYNDIC = ['2026-03-20', -1234.56];
const ATTENDU = [LOYER, ENERGIE, SYNDIC];

const BANQUES = {
  'BNP Paribas, montant sur la dernière ligne du libellé, chiffres éclatés': [page(
    [60, [205, 'RELEVE DE COMPTE CHEQUES']], [72, [230, 'du 28 février 2026 au 31 mars 2026']], [90, [30, 'Monnaie du compte : EUR']],
    [120, [31, 'Date'], [74, 'Nature des opérations'], [316, 'Valeur'], [-451, 'Débit'], [-546, 'Crédit']], [135, [74, 'SOLDE CREDITEUR AU 28.02.2026'], [-544, '1 664,32']],
    [150, [31, '05.03'], [74, 'VIR SEPA RECU /DE LOCATAIRE FICTIF'], [320, '05.03']], [160, [74, '/MOTIF LOYER MARS'], [-544, '650,00']],
    [175, [31, '12.03'], [74, 'PRLV SEPA ENERGIE FICTIVE'], [320, '12.03'], [432, '4'], [436, '5'], [440, ','], [444, '20']],
    [190, [31, '20.03'], [74, 'PRLV SEPA SYNDIC FICTIF'], [320, '20.03'], [418, '1'], [423, '.'], [428, '234'], [441, ','], [444, '56']],
    [205, [74, 'TOTAL DES OPERATIONS'], [-452, '1 279,76'], [-544, '650,00']], [220, [74, 'SOLDE CREDITEUR AU 31.03.2026'], [-544, '1 034,56']], [240, [30, 'Montant de votre autorisation de débit en compte : 0,00 Euro.']], ...PIED)],
  'Société Générale, étoile après le montant, solde au milieu, points de fidélité': [page(
    [60, [42, 'Relevé de compte']], [72, [42, 'du 28/02/2026 au 31/03/2026']], [100, [42.5, 'Date'], [88.6, 'Valeur'], [230, 'Nature de l\'opération'], [452.5, 'Débit'], [518.7, 'Crédit']],
    [115, [130, 'SOLDE PRÉCÉDENT AU 28/02/2026'], [-558.3, '1.672,32']], [130, [42.5, '05/03/2026'], [88.6, '05/03/2026'], [140, 'VIR RECU 000001'], [-558.3, '650,00']], [140, [140, 'DE: LOCATAIRE FICTIF']], [150, [140, 'MOTIF: LOYER']],
    [165, [42.5, '12/03/2026'], [88.6, '12/03/2026'], [140, 'PRELEVEMENT ENERGIE FICTIVE'], [-490.3, '45,20']], [172, [135, 't']], [180, [42.5, '15/03/2026'], [88.6, '15/03/2026'], [140, 'COTISATION FICTIVE'], [-494.3, '8,00*']], [195, [140, '*** SOLDE AU 15/03/2026 + 2.269,12 ***']],
    [210, [42.5, '20/03/2026'], [88.6, '20/03/2026'], [140, 'PRLV SYNDIC FICTIF'], [-490.3, '1.234,56']], [230, [130, 'TOTAUX DES MOUVEMENTS'], [-490.3, '1.287,76'], [-558.3, '650,00']], [245, [130, 'NOUVEAU SOLDE AU 31/03/2026'], [-558.3, '+ 1.034,56']], [260, [400, 'suite >>>']],
    [300, [60, 'solde précédent'], [160, 'points acquis'], [260, 'points utilisés'], [360, 'points annulés'], [470, 'nouveau solde']], [312, [60, '1 250'], [160, '12'], [260, '0'], [360, '0'], [470, '1 262']], ...PIED)],
  'Crédit Agricole, titres sur deux lignes, case à cocher, montant en devise dans le libellé': [page(
    [60, [200, 'RELEVE DE COMPTES EN EUROS N° 001']], [75, [200, 'Date d\'arrêté : 31 Mars 2026']], [100, [18.9, 'Date'], [50.1, 'Date']], [109, [18.9, 'opé.'], [50.1, 'valeur'], [79.5, 'Libellé des opérations'], [-459.6, 'Débit'], [-545.1, 'Crédit'], [551, '¨']],
    [125, [79.5, 'Ancien solde créditeur au 28.02.2026'], [-544.2, '1 664,32']], [140, [18.9, '05.03'], [50.1, '05.03'], [79.5, 'Virement Locataire Fictif'], [-544.2, '650,00'], [551, '¨']], [150, [79.5, 'LOCATAIRE FICTIF']],
    [165, [18.9, '12.03'], [50.1, '12.03'], [79.5, 'Carte Energie Fictive 11/03'], [-459.3, '45,20'], [551, '¨']], [175, [79.5, 'Mt initial : 229,89 RON']], [190, [18.9, '20.03'], [50.1, '20.03'], [79.5, '** Prelevement Syndic Fictif'], [-459.3, '1 234,56'], [551, '¨']],
    [205, [79.5, 'Total des opérations'], [-459.3, '1 279,76'], [-544.2, '650,00']], [220, [79.5, 'Nouveau solde créditeur au 31.03.2026'], [-544.2, '1 034,56']], [240, [79.5, 'Le cumul des frais signalés par **, s\'élève à 2,00 EUR']], ...PIED)],
  'LCL, soldes datés, montants à droite du titre, point isolé': [page(
    [60, [200, 'RELEVE DE COMPTE']], [72, [200, 'du 28.02.2026 au 31.03.2026 - N° 7']], [95, [200, 'ECRITURES DE LA PERIODE']], [110, [41.6, 'DATE'], [197.1, 'LIBELLE'], [364.8, 'VALEUR'], [432.8, 'DEBIT'], [504.4, 'CREDIT']],
    [125, [41.6, '28.02'], [74.8, 'ANCIEN SOLDE'], [-558.1, '1 664,32']], [140, [41.6, '05.03'], [74.8, 'VIR SEPA LOCATAIRE FICTIF', 1], [366, '05.03.26'], [-558.1, '650,00']], [150, [80.8, 'LIBELLE:LOYER MARS']],
    [165, [41.6, '12.03'], [74.8, 'PRLV ENERGIE FICTIVE'], [366, '12.03.26'], [-480.2, '45,20'], [495, '.']], [180, [74.8, 'SOLDE INTERMEDIAIRE A FIN MARS'], [-558.1, '2 269,12']], [195, [41.6, '20.03'], [74.8, 'PRLV SYNDIC FICTIF'], [366, '20.03.26'], [-480.2, '1 234,56'], [495, '.']],
    [215, [74.8, 'TOTAUX'], [-480.2, '1 279,76'], [-558.1, '2 314,32']], [230, [41.6, '31.03'], [74.8, 'SOLDE EN EUROS'], [-558.1, '1 034,56']], [800, [280, 'Page 1 / 1']], ...PIED)],
  'BoursoBank, solde de fin un peu décalé': [page(
    [60, [46, 'Extrait de votre compte']], [75, [46, 'Date'], [120, 'N° de RIB'], [300, 'Devise'], [380, 'Période']], [87, [46, '31/03/2026'], [120, '00000 00000 00000000000 00'], [300, 'EUR'], [380, 'du 28/02/2026 au 31/03/2026']], [100, [46, 'MOUVEMENTS EN EUR']],
    [115, [46, 'Date'], [100, 'Libellé'], [380, 'Valeur'], [442, 'Débit'], [506, 'Crédit']], [130, [100, 'SOLDE AU : 28/02/2026'], [-546, '1.664,32']], [145, [46, '05/03/2026'], [100, 'VIR SEPA LOCATAIRE FICTIF'], [380, '05/03/2026'], [-546, '650,00']], [155, [100, 'LOYER MARS']],
    [170, [46, '12/03/2026'], [100, 'PRLV SEPA ENERGIE FICTIVE'], [380, '12/03/2026'], [-479.5, '45,20']], [185, [46, '20/03/2026'], [100, 'PRLV SEPA SYNDIC FICTIF'], [380, '20/03/2026'], [-479.5, '1.234,56']], [215, [300, 'Nouveau solde en EUR :'], [-546, '1.034,56', 4]], [235, [46, 'A réception de cet extrait, vérifiez vos opérations.']], ...PIED)],
  'La Banque Postale, « ¤ », petit signe devant le libellé, sans date de valeur': [page(
    [60, [40, 'Relevé édité le 2 avril 2026']], [80, [40, 'Compte Courant Postal n° 00 000 00 X 000']], [92, [40, 'Découvert autorisé'], [200, '300,00 ¤']], [110, [40, 'Date'], [90, 'Opérations'], [430, 'Débit (¤)'], [505, 'Crédit (¤)']],
    [125, [90, 'Ancien solde au 28/02/2026'], [-540, '1 664,32']], [140, [40, '05/03'], [90, 'VIREMENT DE LOCATAIRE FICTIF'], [-540, '650,00']], [155, [40, '12/03'], [86, '4'], [90, 'PRELEVEMENT DE ENERGIE FICTIVE'], [-465, '45,20']], [165, [90, 'REF : 0000']],
    [180, [40, '20/03'], [90, 'PRELEVEMENT DE SYNDIC FICTIF'], [-465, '1 234,56']], [195, [90, 'Total des opérations'], [-465, '1 279,76'], [-540, '650,00']], [210, [90, 'Nouveau solde au 31/03/2026'], [-540, '1 034,56']], [800, [280, 'Page 1/1']], ...PIED)],
  'Caisse d\'Épargne, solde de fin avec sa valeur en francs': [page(
    [60, [40, 'Relevé de vos comptes au 31/03/2026']], [90, [40, 'Détail des opérations'], [430, 'Débit'], [505, 'Crédit']], [105, [40, 'SOLDE PRECEDENT AU 28/02/26'], [-540, '1 664,32']], [120, [40, '05/03'], [80, 'VIR SEPA LOCATAIRE FICTIF'], [-540, '650,00']], [130, [80, '-Réf. donneur d\'ordre :']],
    [145, [40, '12/03'], [80, 'PRLV ENERGIE FICTIVE'], [-460, '45,20']], [160, [40, '20/03'], [80, 'PRLV SYNDIC FICTIF'], [-460, '1 234,56']], [175, [40, 'NOUVEAU SOLDE CREDITEUR AU 31/03/26 (en francs : 6 786,27)'], [-540, '1 034,56']], ...PIED)],
  'HSBC / CCF, formules « de début de période »': [page(
    [60, [40, 'Votre Relevé de Compte']], [75, [40, 'Période'], [90, '28.02.2026'], [150, '31.03.2026']], [100, [40, 'Date'], [90, 'Détail'], [350, 'Valeur'], [395, 'e'], [430, 'Débit'], [505, 'Crédit']], [115, [90, 'SOLDE DE DEBUT DE PERIODE'], [-535, '1.664,32']],
    [130, [40, '05.03'], [90, 'VIR LOCATAIRE FICTIF'], [350, '05.03'], [-535, '650,00']], [145, [40, '12.03'], [90, 'PRLV ENERGIE FICTIVE'], [350, '12.03'], [-458, '45,20']], [160, [40, '15.03'], [90, 'AGIOS SUR DECOUVERT']], [170, [90, 'FRANCHISE']], [185, [40, '20.03'], [90, 'PRLV SYNDIC FICTIF'], [350, '20.03'], [-458, '1.234,56']],
    [200, [90, 'TOTAL DES MOUVEMENTS'], [-458, '1.279,76'], [-535, '650,00']], [215, [90, 'SOLDE DE FIN DE PERIODE'], [-535, '1.034,56']], ...PIED)],
  'Trade Republic, entrée avant sortie, puis solde': [page(
    [60, [74, 'DATE 01 mars 2026 - 31 mars 2026']], [80, [74, 'SYNTHÈSE DU RELEVÉ DE COMPTE']], [95, [74, 'PRODUIT'], [200, 'SOLDE DÉBUT DE PÉRIODE'], [320, 'ENTRÉE D\'ARGENT'], [400, 'SORTIE D\'ARGENT'], [480, 'SOLDE FIN DE PÉRIODE']], [107, [74, 'Compte courant'], [200, '1 664,32 €'], [320, '650,00 €'], [400, '1 279,76 €'], [480, '1 034,56 €']],
    [130, [74, 'TRANSACTIONS']], [145, [74, 'DATE'], [110, 'TYPE'], [160, 'DESCRIPTION'], [350, 'ENTRÉE D\'ARGENT'], [425, 'SORTIE D\'ARGENT'], [500, 'SOLDE']], [160, [74, '05 mars 2026'], [130, 'Virement'], [180, 'LOCATAIRE FICTIF'], [350, '650,00 €'], [500, '2 314,32 €']],
    [175, [74, '12 mars 2026'], [130, 'Carte'], [180, 'ENERGIE FICTIVE'], [425, '45,20 €'], [500, '2 269,12 €']], [190, [74, '20 mars 2026'], [130, 'Virement'], [180, 'SYNDIC FICTIF'], [425, '1 234,56 €'], [500, '1 034,56 €']], ...PIED)],
  'N26, libellé avant la date, montant signé': [page(
    [60, [44, 'Relevé de compte'], [300, '01.03.2026 au 31.03.2026']], [90, [44.5, 'Description'], [375.5, 'Date de réservation'], [508, 'Montant']], [105, [44.5, 'LOCATAIRE FICTIF'], [375.5, '05.03.2026'], [508, '+650,00€']], [115, [44.5, 'Loyer mars']], [125, [44.5, 'Date de valeur 05.03.2026']],
    [140, [44.5, 'ENERGIE FICTIVE'], [375.5, '12.03.2026'], [508, '-45,20€']], [150, [44.5, 'Mastercard • Énergie']], [165, [44.5, 'SYNDIC FICTIF'], [375.5, '20.03.2026'], [508, '-1.234,56€']], ...PIED),
    page([60, [44, 'Récapitulatif']], [80, [44, 'Solde précédent'], [508, '+1.664,32€']], [95, [44, 'Transactions sortantes'], [508, '-1.279,76€']], [110, [44, 'Transactions entrantes'], [508, '+650,00€']], [125, [44, 'Votre nouveau solde'], [508, '+1.034,56€']])],
  'Revolut en anglais, tableau des opérations annulées à part': [page(
    [60, [43, 'EUR Statement']], [80, [43, 'Balance summary']], [95, [43, 'Product'], [200, 'Opening balance'], [300, 'Money out'], [380, 'Money in'], [470, 'Closing balance']], [107, [43, 'Account (Current Account)'], [200, '€1,664.32'], [300, '€1,279.76'], [380, '€650.00'], [470, '€1,034.56']],
    [130, [43, 'Account transactions from 1 March 2026 to 31 March 2026']], [145, [43, 'Date'], [125, 'Description'], [-377.6, 'Money out'], [-453.9, 'Money in'], [524, 'Balance']], [160, [43, '5 Mar 2026'], [125, 'From LOCATAIRE FICTIF'], [-453.9, '€650.00'], [524, '€2,314.32']],
    [175, [43, '12 Mar 2026'], [125, 'ENERGIE FICTIVE'], [-377.6, '€45.20'], [524, '€2,269.12']], [185, [125, 'Card: 000000******0000']], [200, [43, '20 Mar 2026'], [125, 'To SYNDIC FICTIF'], [-377.6, '€1,234.56'], [524, '€1,034.56']],
    [230, [43, 'Reverted from 1 March 2026 to 31 March 2026']], [245, [43, 'Start date'], [125, 'Description'], [-377.6, 'Money out'], [-453.9, 'Money in']], [260, [43, '13 Mar 2026'], [125, 'MAGASIN'], [-377.6, '€12.00']], ...PIED)],
};
const lire = (P) => assemblerReleves([{ nom: 'x.pdf', lecture: lireRelevePages(P) }], 2026);
for (const [nom, P] of Object.entries(BANQUES)) test(`PDF ${nom} : lu au centime, solde prouvé`, () => {
  const brut = lireRelevePages(P);
  assert.equal(brut.erreur, undefined);
  const lu = lire(P);
  assert.deepEqual(lu.ops.filter((o) => !/COTISATION/.test(o.libelle)).map((o) => [o.date, o.montant]), ATTENDU);
  [/LOCATAIRE FICTIF/i, /ENERGIE FICTIVE/i, /SYNDIC FICTIF/i].forEach((re, i) => assert.match(lu.ops.filter((o) => !/COTISATION/.test(o.libelle))[i].libelle, re));
  assert.doesNotMatch(JSON.stringify(lu.ops), /médiateur|capital de|autorisation|cumul des frais|réception/i);
  assert.equal(brut.comptes[0].preuve, 'juste');
  assert.deepEqual(lu.constats.filter((c) => c.niveau === 'erreur'), []);
});

const dit = (P, re, niveau) => lire(P).constats.some((c) => c.niveau === niveau && re.test(c.texte));
const copie = (nom) => structuredClone(BANQUES[nom]);
test('PDF : une opération effacée ou un montant changé n\'est jamais accepté', () => {
  for (const [nom, P] of Object.entries(BANQUES)) {
    const sans = structuredClone(P).map((p) => { const x = p.find((m) => /ENERGIE FICTIVE/i.test(m.s)); return x ? p.filter((m) => Math.abs(m.y - x.y) > 3) : p; });
    assert.equal(lireRelevePages(sans).comptes?.[0]?.preuve, 'faux', nom);
    const faux = structuredClone(P); const m = faux[0].find((x) => /^[^\d]?45,20/.test(x.s) || /^€45\.20/.test(x.s));
    if (m) { m.s = m.s.replace('45', '46'); assert.equal(lireRelevePages(faux).comptes[0].preuve, 'faux', nom); }
  }
});
test('PDF : soldes après chaque opération, mais ni départ ni fin : à vérifier, jamais « lu en entier »', () => {
  const nom = 'Trade Republic, entrée avant sortie, puis solde';
  assert.ok(dit(BANQUES[nom], /première et la dernière/, 'avertissement')); assert.ok(!dit(BANQUES[nom], /lu en entier/, 'ok'));
});
test('PDF : police mal codée réparée (« DØbit », lettres en zone privée)', () => {
  const b = copie('BoursoBank, solde de fin un peu décalé').map((p) => p.map((m) => ({ ...m, s: m.s.replace(/é/g, '\u00d8').replace(/è/g, '\u0141') })));
  assert.deepEqual(lire(b).ops.map((o) => [o.date, o.montant]), ATTENDU);
  const c = copie('Crédit Agricole, titres sur deux lignes, case à cocher, montant en devise dans le libellé').map((p) => p.map((m) => ({ ...m, s: [...m.s].map((x) => (x === ' ' ? x : String.fromCharCode(x.charCodeAt(0) + 0xe002))).join('') })));
  assert.deepEqual(lire(c).ops.map((o) => [o.date, o.montant]), ATTENDU);
});
test('PDF : deux comptes, et seconde page décalée de 10 points (CIC, Crédit Mutuel)', () => {
  const T = (y, d) => [y, [52 + d, 'Date'], [100 + d, 'Date valeur'], [148 + d, 'Opération'], [409 + d, 'Débit EUROS'], [480 + d, 'Crédit EUROS']], S = (y, d, date, v) => [y, [158 + d, `SOLDE CREDITEUR AU ${date}`], [-(524 + d), v]];
  const P = [page([60, [60, 'RELEVE ET INFORMATIONS BANCAIRES']], [72, [60, '31 mars 2026']], [90, [52, 'C/C EXEMPLE N° 00000000000 en euros']], T(105, 0), S(120, 0, '28/02/2026', '1.664,32'), [135, [52, '05/03/2026'], [100, '05/03/2026'], [148, 'VIR LOCATAIRE FICTIF'], [-524, '650,00']], [160, [400, '<<Suite au verso>>']]),
    page([60, [62, 'C/C EXEMPLE N° 00000000000 en euros']], T(75, 10), [90, [62, '12/03/2026'], [110, '12/03/2026'], [158, 'PRLV ENERGIE FICTIVE'], [-463, '45,20']], [105, [62, '20/03/2026'], [110, '20/03/2026'], [158, 'PRLV SYNDIC FICTIF'], [-463, '1.234,56']], S(120, 10, '31/03/2026', '1.034,56'),
      [150, [62, 'LIVRET BLEU N° 00000000001 en euros']], T(165, 10), S(180, 10, '28/02/2026', '10,00'), [195, [62, '10/03/2026'], [110, '10/03/2026'], [158, 'VIR INTERNE'], [-534, '5,00']], S(210, 10, '31/03/2026', '15,00'), [240, [62, 'TOTAL MENSUEL DES FRAIS DEBITES'], [-534, '3,00']])];
  const L = lireRelevePages(P);
  assert.deepEqual(L.comptes.map((c) => c.preuve), ['juste', 'juste']);
  assert.deepEqual(lire(P).ops.map((o) => [o.date, o.montant]), [...ATTENDU, ['2026-03-10', 5]]);
});

// ---- Contre-vérification du 30/12/2026.
const TITRES = (y) => [y, [40, 'Date'], [90, 'Opérations'], [430, 'Débit'], [505, 'Crédit']], S = (y, t, v) => [y, [90, t], [-540, v]];
test('PDF : deux dates courtes à la suite ne font pas une date de 2001', () => {
  const P = [page([50, [40, 'Période du 01/03/2026 au 31/03/2026']], [80, [40, 'Date opé'], [90, 'Date val.'], [140, 'Libellé'], [430, 'Débit'], [505, 'Crédit']], [95, [40, '01/03'], [90, '01/03'], [140, 'SOLDE PRECEDENT'], [-540, '10,00']], [110, [40, '05/03'], [90, '05/03'], [140, 'LOYER'], [-540, '650,00']], [125, [40, '31/03'], [90, '31/03'], [140, 'NOUVEAU SOLDE'], [-540, '660,00']])];
  const L = lireRelevePages(P); assert.deepEqual([L.debut, L.fin, L.comptes[0].preuve, L.comptes[0].ops[0].date], ['2026-03-01', '2026-03-31', 'juste', '2026-03-05']);
});
test('PDF : l\'année ne vient jamais d\'un libellé « DU … AU … »', () => {
  const L = lireRelevePages([page([50, [40, 'Relevé édité le 3 janvier 2026']], TITRES(80), S(95, 'Ancien solde au 02/12/2025', '100,00'), [110, [40, '15/12'], [90, 'VIR LOYER'], [-540, '650,00']], [125, [40, '30/12'], [90, 'PNO DU 01/01/2026 AU 31/12/2026'], [-465, '50,00']], S(140, 'Nouveau solde au 02/01/2026', '700,00'))]);
  assert.deepEqual(L.comptes[0].ops.map((o) => o.date), ['2025-12-15', '2025-12-30']);
});
test('PDF : un second compte dont rien n\'est lisible est signalé, pas oublié', () => {
  const P = [page(TITRES(80), S(95, 'SOLDE CREDITEUR AU 28/02/2026', '10,00'), [110, [40, '05/03/2026'], [90, 'LOYER'], [-540, '650,00']], S(125, 'SOLDE CREDITEUR AU 31/03/2026', '660,00'), TITRES(160), S(175, 'SOLDE CREDITEUR AU 28/02/2026', '10,00'), [190, [90, 'LOYER DUPONT'], [-540, '700,00']], S(205, 'SOLDE CREDITEUR AU 31/03/2026', '710,00'))];
  assert.deepEqual(lireRelevePages(P).comptes.map((c) => c.preuve), ['juste', 'faux']); assert.ok(dit(P, /pas bon/, 'erreur'));
});
test('PDF : libellé « ANNULE DU », « SOLDE DE CHARGES », « TOTAL ENERGIES » ; détail d\'une carte ; solde de départ au-dessus des titres', () => {
  const L = lireRelevePages([page([60, [40, 'SOLDE CREDITEUR AU 28/02/2026 :'], [250, '100,00']], TITRES(80), [110, [40, '05/03/2026'], [90, 'VIR LOYER'], [-540, '650,00']], [120, [90, 'ANNULE DU 02/03/2026']], [135, [40, '06/03/2026'], [90, 'SOLDE DE CHARGES 2025'], [-465, '50,00']], [150, [40, '07/03/2026'], [90, 'PRLV SEPA'], [-465, '45,20']], [160, [90, 'TOTAL ENERGIES']], S(175, 'SOLDE CREDITEUR AU 31/03/2026', '654,80'),
    [200, [40, 'Date'], [90, 'Commerce'], [250, 'Ville'], [430, 'Montant euros']], [215, [40, '01/03/2026'], [90, 'MAGASIN'], [250, 'LE MANS'], [-465, '12,00']])]);
  assert.equal(L.comptes.length, 1); assert.equal(L.comptes[0].preuve, 'juste'); assert.deepEqual(L.comptes[0].ops.map((o) => o.montant), [65000, -5000, -4520]); assert.match(L.comptes[0].ops[2].libelle, /TOTAL ENERGIES/);
});
