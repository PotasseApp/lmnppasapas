// Lire les justificatifs sans erreur : jeu de faux documents (tests/justificatifs-inventes.mjs), documents au hasard, vrais PDF fabriqués
// (tests/pdf/justificatifs.py). La règle mesurée ici : aucune proposition cochée d'avance qui soit fausse. Données inventées.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { proposer, indices, lireNom, lireTexte, lireMontants, doublons, MARQUE_IMAGE } from '../js/a-traiter.js';
import { texteDepuisItems, lirePdf, pagesALire, pageImage, avecAjouts } from '../js/lecture-pdf.js';
import { CAS, mesurer, dossierInvente } from './justificatifs-inventes.mjs';
import { fabriquer } from './justificatifs-au-hasard.mjs';

// ---------------------------------------------------------------- mesures

test('Jeu de faux documents : aucune proposition « sûre » fausse, et les évidentes sont reconnues', () => {
  const r = mesurer(proposer);
  assert.deepEqual(r.fauxSurs, [], 'une proposition cochée fausse est le pire cas');
  assert.deepEqual(r.surManques, [], 'documents clairs qui doivent être cochés');
  assert.ok(r.total >= 200 && r.bonnes / r.total >= 0.93, `${r.bonnes} bonnes propositions sur ${r.total}\n${r.ratees.join('\n')}`);
});

test('Documents au hasard (lignes manquantes, mêmes montants, factures de l’an passé) : aucune proposition « sûre » fausse', () => {
  let docs = 0, surs = 0, avecLigne = 0;
  const faux = [];
  for (let g = 1; g <= 150; g++) {
    const d = fabriquer(g);
    d.docs.forEach((x, k) => {
      const [p] = proposer([{ name: x.nom, size: 1000 + k, type: '' }], d.dossier, [x.texte]);
      docs++; if (x.vrai) avecLigne++;
      if (p.coche) { surs++; if (p.choix !== x.vrai) faux.push(`${g} ${x.nom} : ${p.note}`); }
    });
  }
  assert.deepEqual(faux, []);
  assert.ok(docs > 3000 && surs / avecLigne > 0.6, `${surs} sûrs pour ${avecLigne} documents qui ont leur ligne`);
});

test('La note dit ce qui manque, en clair', () => {
  const d = dossierInvente(), note = (nom) => { const c = CAS.find((x) => x[0] === nom); return proposer([{ name: c[0], size: 1, type: '' }], d, [c[1]])[0].note; };
  assert.match(note('plomberie.pdf'), /devis, pas une facture/);
  assert.match(note('edf 2025.pdf'), /daté de 2025/);
  assert.match(note('engie_avoir.pdf'), /avoir ou un remboursement/);
  assert.match(note('peinture.pdf'), /« montant hors taxes ».*528,00/s);
  assert.match(note('releve bancaire.pdf'), /énumère plusieurs/);
  assert.match(note('IMG_20260411_143255.jpg'), /montant n’a pas été trouvé dans le fichier.*photo/s);
  assert.match(note('EDF.pdf'), /Aucune ligne de 71,30/);
  assert.match(note('quittance_mars.pdf'), /2 lignes du journal figurent dans ce document/);
});

// ---------------------------------------------------------------- montants et dates

test('Écritures d’un même montant, dans un nom et dans un texte', () => {
  for (const x of ['1234,56', '1 234,56', '1\u00a0234,56', '1\u202f234,56', '1.234,56', '1,234.56', '1234.56 EUR', 'EUR 1234.56', '1234€56', '1 234,56€']) {
    assert.equal(lireNom(`facture EDF du 04-03-2026 ${x}.pdf`, 2026).montants.surs.join(), '123456', x);
    assert.equal(lireTexte(`Facture du 04/03/2026\nTotal TTC ${x}`, 2026).aPayer?.c, 123456, x);
    assert.equal(lireTexte(`Net à payer ........ ${x}`, 2026).aPayer?.c, 123456, x);
  }
  assert.deepEqual(lireNom('Plombier 120,5.pdf').montants, { surs: [], faibles: [12050] });
  assert.deepEqual(lireNom('facture 12 345,00.pdf').montants.surs, [], 'n° 12 et 345 €, ou 12 345 € : aucune lecture n’est sûre');
  assert.deepEqual(lireNom('EDF 45,20 mars 2026.pdf', 2026).montants.surs, [4520], '« 20 mars » ne mange pas les centimes');
});

test('Ce qui n’est pas un montant : taux, kWh, téléphone, IBAN, SIRET, numéros, heures', () => {
  for (const x of ['TVA 20,00 %', 'TVA 5.50%', 'Conso 412,00 kWh', 'Tél 01.20.50.03.04', 'Tél : 01 20 50 03 04', 'IBAN FR76 3000 4000 0312 3456 7890 143', 'SIRET 123 456 789 00012', 'le 04.03.2026', 'version 1.2.34', '0,1952 €/kWh', '75120 EXEMPLE']) {
    assert.deepEqual(lireTexte(x, 2026).montants.surs, [], x);
  }
  for (const x of ['n°120.pdf', 'FA120.pdf', 'facture n° 120,50-A.pdf', 'IMG_1250.jpg', 'scan0120.pdf', 'appt 120.pdf', '3e étage.pdf']) assert.deepEqual(lireNom(x, 2026).montants.surs, [], x);
  assert.deepEqual(lireMontants('tva 20,00 % 24,10 €', false).surs, [2410]);
});

test('Dates : deux chiffres pour l’année, numéros, photos et captures', () => {
  const j = (n) => lireNom(n, 2026).dates;
  assert.deepEqual(j('EDF 04-03-26.pdf').jours, ['2026-03-04']);
  assert.deepEqual(j('26-03-04 EDF.pdf'), { jours: ['2026-03-04'], mois: [], annees: [], douteux: [] }, 'année d’abord : 4 mars 2026, pas 26 mars 2004');
  assert.equal(j('25-03-26 EDF.pdf').douteux.length, 2, '25 mars 2026 ou 26 mars 2025 : aucune n’est sûre');
  assert.deepEqual(j('FA-20260304.pdf').douteux, ['2026-03-04'], 'un numéro de facture');
  assert.deepEqual(j('FA2026-0312.pdf').jours, [], 'un numéro de facture');
  assert.deepEqual(j('Capture d’écran 2026-03-04 à 10.11.12.png'), { jours: ['2026-03-04'], mois: [], annees: [], douteux: ['2026-03-04'] }, 'l’heure n’est pas une date');
  assert.deepEqual(j('Relevé MARS 2026.pdf').mois, ['2026-03']);
  assert.deepEqual(j('Taxe foncière 2025.pdf').annees, [2025]);
  assert.deepEqual(j('août 2026'.normalize('NFD') + '.pdf').mois, ['2026-08'], 'accents décomposés (Mac)');
});

test('Le montant à payer se reconnaît aux mots voisins', () => {
  const a = (t) => lireTexte(t, 2026).aPayer?.c ?? null;
  assert.equal(a('Total HT   TVA   Total TTC\n100,00   20,00   120,00'), 12000, 'titres au-dessus des montants');
  assert.equal(a('Net à payer\n120,00 €'), 12000);
  assert.equal(a('Total TTC 120,00 €\nAcompte 30,00 €\nReste à payer 90,00 €'), 9000);
  assert.equal(a('Total TTC 120,00 €\nPayé 120,00 €\nReste à payer 0,00 €'), 12000);
  assert.equal(a('Total HT 120,00 €'), null, 'hors taxes seulement');
  assert.equal(a('Total HT 120,00 €\nTVA non applicable, art. 293 B du CGI'), 12000);
  assert.equal(a('TOTAL 100,00 20,00 120,00'), null, 'on ne sait pas lequel');
  assert.equal(a('Total TTC 50,00 €\nTotal TTC 70,00 €'), null, 'deux factures dans le même fichier');
  assert.equal(a('Total 100,00 €\nTVA 20,00 €\n120,00 €'), null, 'un montant plus grand que le « total »');
  assert.equal(a('Indemnité forfaitaire pour frais de recouvrement : 40,00 €'), null);
  assert.equal(a('SARL au capital de 7 500 €'), null);
});

// ---------------------------------------------------------------- nouvelle ligne

test('indices : de quoi préremplir une ligne, sûr seulement sans ambiguïté', () => {
  const t = CAS.find((c) => c[0] === 'facture_edf_fevrier.pdf')[1];
  const r = indices('facture_edf_fevrier.pdf', t, 2026);
  assert.deepEqual(r.montants[0], { valeur: 89.2, quoi: 'montant prélevé', sur: true });
  assert.deepEqual(r.dates[0], { iso: '2026-02-20', quoi: 'date de prélèvement', sur: true });
  assert.equal(r.libelle, 'Facture edf');
  assert.ok(r.montants.length <= 6 && r.montants.filter((m) => m.sur).length === 1);
  const n = indices('2026-03-04 Plombier 120,50€.pdf', null, 2026);
  assert.deepEqual(n, { montants: [{ valeur: 120.5, quoi: 'dans le nom', sur: true }], dates: [{ iso: '2026-03-04', quoi: 'dans le nom', sur: true }], libelle: 'Plombier' });
  const ac = indices('chauffe-eau.pdf', CAS.find((c) => c[0] === 'chauffe-eau solde.pdf')[1], 2026);
  assert.deepEqual(ac.montants.slice(0, 2).map((m) => [m.valeur, m.sur]), [[900, false], [1200, false]], 'acompte : 900 ou 1 200 €, à la personne de dire');
  assert.ok(indices('plombier 120,50.pdf', 'Plomberie\nTotal TTC 99,00 €', 2026).montants.every((m) => !m.sur), 'le nom et le fichier se contredisent');
  assert.ok(indices('devis.pdf', 'DEVIS du 04/03/2026\nTotal TTC 99,00 €', 2026).montants.every((m) => !m.sur));
  assert.deepEqual(indices('a.pdf', 'Loi du 06/07/1989, décret du 12/03/2012. Facture du 04/03/2026', 2026).dates.map((d) => d.iso), ['2026-03-04'], 'calendrier plausible');
  assert.deepEqual(indices('', null, 2026), { montants: [], dates: [], libelle: '' });
  assert.deepEqual(indices(null, undefined), { montants: [], dates: [], libelle: '' });
});

test('indices : libellé lisible, ou rien', () => {
  const l = (n) => indices(n, null, 2026).libelle;
  for (const n of ['scan0001.pdf', 'IMG_20260304_101112.jpg', 'Capture d’écran 2026-03-04 à 10.11.12.png', 'WhatsApp Image 2026-08-19 at 10.11.12.jpeg', 'facture.pdf', 'F2026A0004587.pdf', '2026-03-04.pdf', '120,50 €.pdf', 'document (2).pdf', 'Facture n° 900.pdf', '💡.pdf']) assert.equal(l(n), '', n);
  assert.equal(l('2026_03_04_plombier_120.50.pdf'), 'Plombier');
  assert.equal(l('appel_fonds_T2.pdf'), 'Appel fonds T2');
  assert.equal(l('Électricien tableau 1 250,00 05-11-2026.pdf'.normalize('NFD')), 'Électricien tableau');
  assert.equal(l('quittance_loyer_2025-04_600,00 - Copie (2).pdf'), 'Quittance loyer');
  const long = l(`Facture ${'réparation de la fuite '.repeat(8)}.pdf`);
  assert.ok(long.length <= 60 && long.length > 40 && !/\s$/.test(long), long);
});

// ---------------------------------------------------------------- erreurs vues sur de vrais documents (reproductions inventées : ni vrai nom, ni vrai montant)

/** Ce que les indices marquent comme sûr : [montant en euros ou null, date ou null]. */
const surs = (texte, annee = 2026) => { const r = indices('document.pdf', texte, annee); return [r.montants.find((m) => m.sur)?.valeur ?? null, r.dates.find((d) => d.sur)?.iso ?? null]; };

test('Vrais documents : le bon montant et la bonne date, malgré la mise en page', () => {
  const cas = {
    'étiquette coupée en deux lignes, prix dans le nom de l’offre': ['date de facture : 14/08/26\nvotre offre   total du montant prélevé\nau 24.08.2026   17,49 €\nSérie Exemple 17,49€ 150 Go 5G   prochaine facture vers le 10.09.2026\nabonnement période du 11.08.2026 au 10.09.2026   17,49 €', 17.49, '2026-08-24'],
    'TVA « payée sur les encaissements »': ['Facture n°562 du 02 Juillet 2026\nDate limite de paiement le 05 Juillet 2026   31.99 € TTC\nTotal facture   26.66   5.33   31.99\nTVA 20% payée sur les encaissements   5.33\nSomme à payer   31.99 € TTC\nPrélèvement à partir du :   05 Juillet 2026', 31.99, '2026-07-05'],
    'ligature de Word (« facturaƟon »)': ['Date de facturaƟon :   01/12/2026\nÉchéance :   31/12/2026\nTotal: 410,00 €\nTVA(20%): 82,00 €\nTotal TTC: 492,00 €', 492, '2026-12-01'],
    'euro lu « e » (LaTeX), ville et date': ['Ma société   Facture n : 2026-09\nPar ici   Exemple-Ville, le 26 septembre 2026\nMontant dû   3 840 e\nJournées facturées du 01/08/2026 au\n31/08/2026\nPrestation   450,00 e   4   1 800 e\nForfait   100,00 e\nMontant dû   3 840 e\nindemnité de 40 e', 3840, '2026-09-26'],
    'indemnité de 40 € coupée par une autre colonne': ['Date : 31/12/2026\nIndemnité forfaitaire pour frais de recouvrement en cas de retard de\npaiement : 40 €\nNET A PAYER   118,00 EUR', 118, '2026-12-31'],
    'facture associée, livraison': ['FACTURE N° :   F26027\nDate :   31/12/2026\nDATE DE FACTURE ASSOCIÉE : 30/11/2026\nA livrer le   30/12/2026\nTotal TTC 64,20 €', 64.2, '2026-12-31'],
    'titres au-dessus, un montant et une date': ['Date d\'émission : 22/06/2026\nMONTANT À RÉGLER   DATE LIMITE DE PAIEMENT\n176,42 €   15/07/2026\nTotal HT   164,30   TVA   12,12', 176.42, '2026-06-22'],
    'titre de deux étiquettes, montant seul dessous': ['Votre facture d\'électricité du 12/03/2026\nMontant de votre facture TTC\n93,40 €\nCe montant sera débité le 27/03/2026\nConsommation 412 kWh   70,00   13,58   83,58', 93.4, '2026-03-27'],
    'prix au mètre cube': ['Facture du 05/03/2026\nLe prix moyen de votre consommation s\'élève à : 4,53 € / m3\nMontant TTC à payer 61,20 €', 61.2, '2026-03-05'],
    'date du lieu, avec le jour de la semaine': ['MÉMOIRE D\'HONORAIRES N° 64\nÉtabli à Exemple, le lundi 5 octobre 2026\nTotal TTC 357,00 €\nau plus tard le mercredi 4 novembre 2026', 357, '2026-10-05'],
    '« paiement avant le » n’est pas un paiement': ['Date d\'émission   15 oct. 2026\nTotal   273.48 EUR\nPaiement par virement avant le 30 oct. 2026', 273.48, '2026-10-15'],
    'facture et livraison sur la même étiquette': ['Payé\nDate de la facture/Date de la livraison 17.08.2026\nTotal à payer 449,00 €\nDate de la commande 16.08.2026', 449, '2026-08-17'],
    'courriel « devis@ », montant hors taxes sans centimes': ['devis@menuiserie.example\nFacture N° 2026-0457\nDate : 14/10/2026\nMontant HT : 1250\nTVA : 237.5\nMontant TTC : 1487.5', 1487.5, '2026-10-14'],
    'date d’opération': ['Date d\'émission : 14/11/2026 • Page 1/1\nDate d\'opération : 12/11/2026 • Échéance : 14/12/2026\nNET À PAYER TTC   1 790,00 €', 1790, '2026-11-14'],
    'ticket : jour de la semaine, heure, bon d’achat': ['Au Panier Exemple\nLundi 20/04/2026\nOeufs   3,95 A\nA PAYER EUR   5,83\nCarte   5,83\n2,00 EUR de remise\nValable jusqu\'au 31/01/2027', 5.83, '2026-04-20'],
    'titre anglais, dates où le mois vient en premier': ['Invoice date : 07/08/2026\nPeriod 07/18/2026\nTotal (net of tax)   8.89\nTotal tax 12.5%   1.11\nTotal (inc. tax)   10.00 €', 10, '2026-07-08'],
  };
  for (const [nom, [texte, montant, date]] of Object.entries(cas)) assert.deepEqual(surs(texte), [montant, date], nom);
});

test('Vrais documents : rien de sûr quand le document ne le dit pas', () => {
  const montant = (t) => surs(t)[0], date = (t) => surs(t)[1];
  // Une autre monnaie, annoncée à côté du montant, dans le titre, ou une fois pour toutes.
  for (const t of ['Total à régler (DH TTC) :   930,50\nFacture du 26/04/2026', 'Devise : MAD\nTotal TTC   18 662,11', 'Prix TTC en DH:   103.74', 'TOTAL AMOUNT DUE   $4.11', 'Montant TTC : 2 034,00 MAD\nindemnité 40 €', 'MONTANT DÛ (CAD)\n4 259,82 $']) assert.equal(montant(t), null, t);
  assert.equal(montant('Avoir AV-2026-0005\nDate de facture   16/11/2026\nTotal TTC   233,47 €'), null, 'un avoir écrit en titre');
  assert.equal(montant('Solde de votre facture précédente   25,99 €\nTotal de votre facture TTC   26,99 €\nTotal à payer   52,98 €'), null, 'ancien solde compris');
  assert.equal(lireTexte('Solde de votre facture précédente   25,99 €\nTotal de votre facture TTC   26,99 €\nTotal à payer   52,98 €').aPayer.c, 5298);
  assert.equal(lireTexte('Facture TTC (voir au verso)   587,32 €\nTotal des mensualités déjà facturées   -540,00 €\nMontant total à payer (TTC)   47,32 €').aPayer.c, 4732);
  assert.deepEqual(surs('En cas de trop-perçu, les remboursements <25€ sont reportés.\nTotal TTC   31,99 €'), [31.99, null], 'une phrase sur les remboursements');
  // Un scan passé à la reconnaissance de caractères : « 15,90 » lu « 16,90 ». Sûr seulement si une autre ligne le confirme.
  const scan = (t) => MARQUE_IMAGE + t;
  assert.equal(montant(scan('03/05/2026\nTotal HT: 14.45 €\nTOTAL TTC €: 16.90\nTVA à 10.00 : 1.45')), null);
  assert.equal(montant(scan('03/05/2026\nTotal HT: 14.45 €\nTOTAL TTC €: 15.90\nTVA : 1.45')), 15.9, 'hors taxes + TVA');
  assert.equal(montant(scan('TOTAL   12€00\nRèglement en Carte Bleue   12€00')), 12, 'écrit deux fois');
  assert.equal(montant('TOTAL TTC €: 16.90'), 16.9, 'un vrai PDF n’a pas ce défaut');
  assert.equal(date(scan('Le 04/05/2026 à 11:55\nTOTAL 12,00')), null);
  const [p] = proposer([{ name: 'ticket.pdf', size: 1, type: '' }], { annee: 2026, journal: [{ id: 'a', date: '2026-05-03', libelle: 'Brasserie exemple', categorie: 'entretien', montant: 16.9 }] }, [scan('Brasserie Exemple\nFacture du 03/05/2026\nTOTAL TTC €: 16.90')]);
  assert.equal(p.coche, false); assert.match(p.note, /scan : vérifiez le montant/);
  // Dates.
  assert.equal(date('Date d\'établissement : 27/08/2026\nAu plus tard le 15/10/2026\nPour payer par internet, vous avez jusqu\'au 20/10/2026 : prélèvement le 26/10/2026'), '2026-08-27', 'un prélèvement possible n’est pas un prélèvement');
  assert.equal(date('Invoice date : 08/01/2026\nDue date : 08/01/2026\nTotal (inc. tax)   5.63 €'), null, 'le 8 janvier, ou le 1er août ?');
  assert.equal(date('07/05/2026 14:35   Ma facture\nLieu : 03/02/2026\nTotal TTC 12,00 €\n\nPage 2'), null, 'la date d’impression d’une page web');
  assert.equal(date('Avoir sur facture n° F26-231 du 02/09/2026\nDate : 13/10/2026\nTotal TTC 20,00 €'), '2026-10-13');
  assert.deepEqual(surs('12/02/2026\nA livrer le   27/04/2026\nCommentaire   28/04/2026'), [null, null]);
});

test('Vrais documents : facture qui annonce le calendrier de l’année suivante', () => {
  const facture = 'SERVICE DES EAUX EXEMPLE\nVotre facture du 5 mars 2026\nMontant prélevé le 20 mars 2026 : 55,43 €\nTotal facture   260,43\nMensualités déjà prélevées   -205,00\nMontant à prélever   55,43\nCes sommes seront déduites de votre prochaine facture, prélevées le   03/04/2026   42,50 €\n04/05/2026   42,50 €\n03/06/2026   42,50 €\n03/07/2026   42,50 €\nTotal   170,00 €';
  const l = lireTexte(facture, 2026);
  assert.equal(l.liste, false); assert.equal(l.aPayer.c, 5543);
  assert.equal(surs(facture)[1], '2026-03-20');
  const journal = [['a', '2026-03-20', 55.43], ['b', '2026-04-03', 42.5], ['c', '2026-06-03', 42.5]].map(([id, date, montant]) => ({ id, date, montant, libelle: 'Eau', categorie: 'energie' }));
  assert.equal(proposer([{ name: 'a.pdf', size: 1, type: '' }], { annee: 2026, journal }, [facture])[0].choix, 'a');
  // La même somme, payée en plusieurs fois : là, c'est bien un échéancier.
  assert.equal(lireTexte('Facture du 05/01/2026\nTotal à payer   170,00 €\n03/04/2026   42,50 €\n04/05/2026   42,50 €\n03/06/2026   42,50 €\n03/07/2026   42,50 €', 2026).liste, true);
  // Une période facturée, en deux colonnes, n'est pas une échéance.
  assert.equal(lireTexte('Facture du 04/06/2026\nAbonnement   01/06/2026   03/07/2026   15,16 €\nFrais   04/06/2026   05/06/2026   36,00 €\nTotal TTC   51,16 €', 2026).liste, false);
});

test('Le mois du nom du fichier ne l’emporte pas sur la date écrite dans le fichier', () => {
  const journal = [['avant', '2026-09-07'], ['bonne', '2026-10-08']].map(([id, date]) => ({ id, date, libelle: 'Prestation exemple', categorie: 'honoraires', montant: 384 }));
  const [p] = proposer([{ name: '2026-09_facture.pdf', size: 1, type: '' }], { annee: 2026, journal }, ['Prestation exemple\nFacture du 26/09/2026\nNet à payer 384,00 €']);
  assert.equal(p.choix, 'bonne');
});

// ---------------------------------------------------------------- texte d'un PDF, ligne par ligne

const item = (str, x, y, o = {}) => ({ str, transform: [10, 0, 0, 10, x, y], width: o.l ?? str.length * 5, height: 10, hasEOL: false, ...o });

test('texteDepuisItems : les lignes se reforment d’après les positions', () => {
  assert.equal(texteDepuisItems([[item('Total TTC', 40, 700), item('Total HT', 40, 715), item('120,50 €', 500, 700.4), item('100,42 €', 500, 715)]]), 'Total HT   100,42 €\nTotal TTC   120,50 €');
  const lettres = (t, x, pas) => [...t].map((c, i) => item(c, x + i * pas, 700, { l: 5 }));
  assert.equal(texteDepuisItems([lettres('120,50', 40, 5.4)]), '120,50', 'lettre par lettre, écart minuscule');
  assert.equal(texteDepuisItems([lettres('TOTAL120,50', 40, 7.5)]), 'TOTAL120,50', 'lettres écartées : collées quand même');
  assert.equal(texteDepuisItems([[...lettres('TOTAL', 40, 7.5), ...lettres('120,50', 86, 7.5)]]), 'TOTAL 120,50', 'mais l’espace entre deux mots reste');
  assert.equal(texteDepuisItems([[item('Net', 40, 700), item('à', 58, 700), item('payer', 66, 700)]]), 'Net à payer');
  assert.equal(texteDepuisItems([[item('120,50', 40, 700), item('120,50', 40.3, 700)]]), '120,50', 'faux gras : dessiné deux fois');
  assert.equal(texteDepuisItems([[item('120€', 40, 700, { transform: [20, 0, 0, 20, 40, 700], l: 40 }), item('50', 80, 708)]]), '120€50', 'centimes en l’air');
  assert.equal(texteDepuisItems([[item('un', 1, 1)], [], [item('deux', 1, 1)]]), 'un\n\ndeux');
  const tourne = [item('Total', 0, 0, { transform: [0, 10, -10, 0, 100, 40] }), item('12,00', 0, 0, { transform: [0, 10, -10, 0, 100, 90] })];
  assert.equal(texteDepuisItems([tourne]), 'Total   12,00', 'page tournée');
});

test('texteDepuisItems : entrées bizarres, rien ne casse', () => {
  assert.equal(texteDepuisItems([]), ''); assert.equal(texteDepuisItems(null), ''); assert.equal(texteDepuisItems([null, [null, {}, { str: 'a' }, { str: 'b', transform: [NaN, 0, 0, 1, 0, 0] }]]), 'a');
  const t0 = performance.now();
  texteDepuisItems([Array.from({ length: 30000 }, (_, i) => item('12', (i % 90) * 6, Math.floor(i / 90)))]);
  assert.ok(performance.now() - t0 < 3000, 'page piégée : temps borné');
});

test('texteDepuisItems : une quantité et un prix voisins restent deux nombres', () => {
  const l = (s, x, w) => item(s, x, 700, { l: w });
  assert.equal(texteDepuisItems([[l('4', 400, 5.5), l('486,00 EUR', 414.5, 52)]]), '4   486,00 EUR', 'pas 4 486,00');
  assert.equal(texteDepuisItems([[l('4', 400, 5.5), l('486,00', 408.3, 30)]]), '4 486,00', 'un seul nombre, dessiné en deux fois');
  assert.equal(texteDepuisItems([[l('3', 100, 6), l('490,00', 112, 36)]]), '3 490,00', 'police à pas fixe : l’espace est aussi large qu’un chiffre');
});

test('pageImage : un scan est reconnu à son image pleine page, sans la décoder', () => {
  const o = (s) => new TextEncoder().encode(s), A4 = [0, 0, 595, 842], image = (l, h) => `7 0 obj <</Type /XObject /Subtype /Image /Width ${l} /Height ${h} /Filter /DCTDecode>> stream ... endstream`;
  assert.equal(pageImage(o(image(2480, 3508)), A4), true); assert.equal(pageImage(o(image(1240, 1754)), A4), true);
  assert.equal(pageImage(o(image(3508, 2480)), A4), true, 'couchée');
  assert.equal(pageImage(o(image(600, 200)), A4), false, 'un logo'); assert.equal(pageImage(o(image(595, 842)), A4), false, 'un fond de page léger');
  assert.equal(pageImage(o('<</Subtype /Image'), A4), false); assert.equal(pageImage(new Uint8Array(0), A4), false);
  const t0 = performance.now(); pageImage(o('/Subtype /Image '.repeat(600000)), A4); assert.ok(performance.now() - t0 < 1500, 'fichier piégé : temps borné');
});

test('avecAjouts : ce qui est écrit par-dessus la page remplace ce qui est caché dessous', () => {
  const ligne = item('Fait le 10 janvier 2026', 100, 300), t = (notes) => texteDepuisItems([avecAjouts([ligne], notes)]);
  assert.equal(t([]), 'Fait le 10 janvier 2026'); assert.equal(t(null), 'Fait le 10 janvier 2026');
  assert.match(t([{ subtype: 'Ink', rect: [154, 296, 191, 312] }]), /^Fait le 10 ~+ 2026$/, 'un mot barré ou recouvert au stylo n’est plus lu');
  assert.deepEqual(indices('a.pdf', `Quittance\n${t([{ subtype: 'Ink', rect: [154, 296, 191, 312] }])}`, 2026).dates, []);
  assert.equal(t([{ subtype: 'Widget', fieldType: 'Tx', fieldValue: '620,00', rect: [300, 297, 360, 311] }]), 'Fait le 10 janvier 2026   620,00', 'case d’un formulaire rempli');
  assert.equal(t([{ subtype: 'Link', rect: [0, 0, 600, 800] }, { subtype: 'Widget', fieldType: 'Btn', fieldValue: 'Oui', rect: [0, 297, 50, 311] }]), 'Fait le 10 janvier 2026');
});

const fichier = (nom) => new File([fs.readFileSync(new URL(`./pdf/${nom}.pdf`, import.meta.url))], `${nom}.pdf`, { type: 'application/pdf' });

test('lirePdf : vrais PDF fabriqués, du fichier à la proposition', async () => {
  const col = await lirePdf(fichier('justif-colonnes'));
  assert.equal(col.etat, 'ok'); assert.equal(col.pages, 1);
  assert.match(col.texte, /^Total TTC +120,50 €$/m, 'montant dessiné lettre par lettre'); assert.match(col.texte, /^Net à payer +120,50 €$/m); assert.match(col.texte, /120€50/);
  const d = dossierInvente();
  assert.deepEqual((({ statut, choix }) => ({ statut, choix }))(proposer([fichier('justif-colonnes')], d, [col.texte])[0]), { statut: 'sur', choix: 'plombier' });
  const sept = await lirePdf(fichier('justif-sept-pages'));
  assert.equal(sept.pages, 7); assert.match(sept.texte, /^Montant TTC +29,99 €$/m, 'le total de la dernière page est lu'); assert.doesNotMatch(sept.texte, /page 5/);
  assert.equal(proposer([fichier('justif-sept-pages')], d, [sept.texte])[0].choix, 'box5');
  assert.match((await lirePdf(fichier('justif-tourne'))).texte, /^NET À PAYER +143,57 €$/m);
  assert.deepEqual(pagesALire(3), [1, 2, 3]); assert.deepEqual(pagesALire(12), [1, 2, 3, 4, 11, 12]); assert.deepEqual(pagesALire(5), [1, 2, 3, 4, 5]);
});

test('lirePdf : dit pourquoi un fichier n’est pas lu, sans jamais lever d’erreur', async () => {
  const etat = async (f, o) => (await lirePdf(f, o)).etat;
  assert.deepEqual(await lirePdf(fichier('scan')), { texte: '', etat: 'sans_texte', pages: 1 });
  assert.equal(await etat(fichier('motdepasse')), 'protege');
  assert.equal(await etat(new File(['%PDF-1.7\nrien'], 'a.pdf')), 'abime');
  assert.equal(await etat(new File(['<html>facture</html>'], 'facture.pdf', { type: 'application/pdf' })), 'pas_pdf', 'une page web renommée');
  assert.equal(await etat(new File([], 'vide.pdf')), 'pas_pdf');
  const colonnes = fs.readFileSync(new URL('./pdf/justif-colonnes.pdf', import.meta.url));
  assert.equal(await etat(new File(['x'.repeat(200), colonnes], 'sans-extension')), 'ok', 'l’extension ne compte pas, la signature oui');
  assert.equal(await etat(new File([colonnes, new Uint8Array(11 * 1024 * 1024)], 'gros.pdf')), 'trop_long');
  assert.equal(await etat({ name: 'lent.pdf', size: 10, slice: () => ({ arrayBuffer: () => new Promise(() => {}) }) }, { delai: 30 }), 'trop_long');
  assert.equal(await etat({ name: 'parti.pdf', size: 10, slice: () => { throw new Error('fichier déplacé'); } }), 'abime');
  assert.equal(await etat(null), 'abime');
});

// ---------------------------------------------------------------- temps de lecture

test('Textes piégés de 30 000 caractères : lecture linéaire, moins de 200 ms', () => {
  const pieges = ['1 ', '111 ', '1 234 567 890 ', '12,34 ', '1.', '1,', '01/02/2025 ', '4 mars ', 'mars ', 'total ', 'total ht ', 'net a b c ', 'facture a b c d ', 'facture a b c d du ', 'date limite a b ', 'prelevement du 01/01/2026 ', 'frais de ', 'fait a aaaa bbbb ', 'a', '0', '9', '€', '- ', '(', ' ', '\n', '1\n', 'ttc\n', '100 € ', '1€', 'fr76 1234 ', '06 12 ', 'n° ', '20260304', '2026-', 'du 01/02/2026 au 01/03/2026 ', 'tva 20 % ', 'e\u0301', '\u0001', 'avoir ', 'facture avoir ', 'solde a b c ', 'mensualites a b ', 'le ', 'ttc : 1 ', 'ttc : 1\n', '12,50 e ', '01/02/2025 10:30 ', '01/02/2025 10:30\n', '01/02/2026   12,00 €\n', 'a   ', "a'", 'avoir sur a b ', 'usd 1,00 ', 'august 3, 2026 ', '\u2063'];
  lireTexte(pieges.join(' ').repeat(20), 2026);   // mise en route
  for (const p of pieges) {
    const t = p.repeat(Math.ceil(30000 / p.length)).slice(0, 30000);
    let mieux = Infinity;
    for (let k = 0; k < 3 && mieux >= 200; k++) { const t0 = performance.now(); lireTexte(t, 2026); lireNom(t, 2026); indices(t.slice(0, 400), t, 2026); mieux = Math.min(mieux, performance.now() - t0); }
    assert.ok(mieux < 200, `${JSON.stringify(p)} : ${Math.round(mieux)} ms`);
  }
});

test('Gros lot : 200 fichiers avec leur texte, 600 lignes', () => {
  const d = dossierInvente();
  for (let i = 0; i < 560; i++) d.journal.push({ id: `x${i}`, date: `2026-${String((i % 12) + 1).padStart(2, '0')}-10`, libelle: `Dépense ${i}`, categorie: 'entretien', montant: 2000 + i });
  const f = Array.from({ length: 200 }, (_, i) => ({ name: CAS[i % CAS.length][0], size: 1000 + i, type: '' })), t = f.map((_, i) => CAS[i % CAS.length][1]), t0 = performance.now();
  assert.equal(proposer(f, d, t).length, 200);
  assert.ok(performance.now() - t0 < 5000, 'rapide');
  assert.equal(doublons(f, t).length, 200);
});
