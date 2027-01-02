// Lire les justificatifs sans erreur : jeu de faux documents (tests/justificatifs-inventes.mjs), documents au hasard, vrais PDF fabriqués
// (tests/pdf/justificatifs.py). La règle mesurée ici : aucune proposition cochée d'avance qui soit fausse. Données inventées.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { proposer, indices, lireNom, lireTexte, lireMontants, doublons } from '../js/a-traiter.js';
import { texteDepuisItems, lirePdf, pagesALire } from '../js/lecture-pdf.js';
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
  const pieges = ['1 ', '111 ', '1 234 567 890 ', '12,34 ', '1.', '1,', '01/02/2025 ', '4 mars ', 'mars ', 'total ', 'total ht ', 'net a b c ', 'facture a b c d ', 'facture a b c d du ', 'date limite a b ', 'prelevement du 01/01/2026 ', 'frais de ', 'fait a aaaa bbbb ', 'a', '0', '9', '€', '- ', '(', ' ', '\n', '1\n', 'ttc\n', '100 € ', '1€', 'fr76 1234 ', '06 12 ', 'n° ', '20260304', '2026-', 'du 01/02/2026 au 01/03/2026 ', 'tva 20 % ', 'e\u0301', '\u0001'];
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
