// Lecture des fichiers Excel (js/tableur.js). Fichiers inventés, fabriqués par tests/tableur/fichiers.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dateExcel, genreFormat, lireTableur, TABLEUR_LIMITES } from '../js/tableur.js';
import { decoderFichier, lireReleve } from '../js/releve.js';
import { analyserCollage } from '../js/emprunt-collage.js';

const octets = (nom) => new Uint8Array(readFileSync(new URL(`./tableur/${nom}`, import.meta.url)));
const lire = (o) => lireTableur(typeof o === 'string' ? octets(o) : o, decoderFichier);
const enOctets = (s) => new TextEncoder().encode(s);
const ATTENDU = [['2026-01-05', "VIR LOYER JANVIER 'LILAS'", 800], ['2026-01-12', 'PRLV EDF ÉLECTRICITÉ', -45.9], ['2026-02-05', 'VIR LOYER FÉVRIER', 800],
  ['2026-02-20', 'CB LEROY MERLIN LAVAL', -1234.56], ['2026-03-05', 'VIR LOYER MARS', 800], ['2026-12-31', 'PRLV ASSURANCE PNO', -12.3]];

test('Relevé Excel : mêmes opérations en .xlsx et en .xls, écrits par des logiciels différents', async () => {
  for (const nom of ['releve.xlsx', 'releve.xls', 'lo-releve.xlsx', 'lo-releve.xls', 'releve-1904.xlsx']) {
    const F = await lire(nom), r = lireReleve(F[0].texte);
    assert.deepEqual(r.ops.map((o) => [o.date, o.libelle, o.montant]), ATTENDU, nom);
    assert.equal(r.erreur, undefined, nom);
    assert.equal(r.ops[0].n, 6, `${nom} : le numéro de ligne est celui d'Excel`);
    if (nom !== 'releve-1904.xlsx') assert.deepEqual(F.map((f) => f.nom), ['Relevé', 'Notes'], `${nom} : la feuille masquée n'est pas proposée`);
  }
});

test('Relevé Excel : plusieurs feuilles avec des opérations', async () => {
  for (const nom of ['deux-comptes.xlsx', 'deux-comptes.xls']) {
    const F = await lire(nom);
    assert.deepEqual(F.map((f) => [f.nom, lireReleve(f.texte).ops.length]), [['Compte courant', 6], ['Livret A', 1]]);
  }
});

test('Tableau de prêt Excel : lu et vérifié comme un CSV', async () => {
  for (const nom of ['pret.xlsx', 'pret.xls']) {
    const [f] = await lire(nom);
    const a = analyserCollage(f.texte, { annee: 2026, crdAttendu: 93950.5, crdRepris: 93950.5, liasse: true, roles: null, debut: null, mode: 'remplacer' });
    assert.deepEqual(a.roles, ['capital', 'interets', 'assurance', 'echeance', 'crd'], nom);
    assert.equal(a.ok, true, nom);
    assert.equal(a.mois.length, 12, nom);
    assert.deepEqual([a.mois[0].capital, a.mois[0].interets, a.mois[0].assurance], [509, 140.93, 9.5], nom);
    assert.deepEqual(a.constats.filter((c) => c.niveau === 'erreur' || c.niveau === 'avertissement'), [], nom);
  }
});

test('Faux « .xls » : page web et XML d\'Excel 2003', async () => {
  const html = `<html><head><style>td{color:red}</style></head><body><!-- <table> --><table border=1><tr><th>Date<th>Libell&eacute;<th>Montant</tr>
    <tr><td>05/01/2026</td><td>VIR&nbsp;LOYER <b>JANVIER</b></td><td align="right">800,00 &euro;</td></tr><tr><td>12/01/2026<td>PRLV &amp; EDF<td>-1 045,90</table></body></html>`;
  const h = lireReleve((await lire(enOctets(html)))[0].texte);
  assert.deepEqual(h.ops.map((o) => [o.date, o.libelle, o.montant]), [['2026-01-05', 'VIR LOYER JANVIER', 800], ['2026-01-12', 'PRLV & EDF', -1045.9]]);
  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
    <Worksheet ss:Name="Op&#233;rations"><Table><Row ss:Index="3"><Cell><Data ss:Type="String">Date</Data></Cell><Cell><Data ss:Type="String">Libellé</Data></Cell><Cell ss:Index="4"><Data ss:Type="String">Montant</Data></Cell></Row>
    <Row><Cell><Data ss:Type="DateTime">2026-01-05T00:00:00.000</Data></Cell><Cell><Data ss:Type="String">VIR LOYER</Data></Cell><Cell ss:Index="4"><Data ss:Type="Number">800.5</Data></Cell></Row></Table></Worksheet></Workbook>`;
  const [f] = await lire(enOctets(xml)), x = lireReleve(f.texte);
  assert.equal(f.nom, 'Opérations');
  assert.deepEqual(x.ops.map((o) => [o.n, o.date, o.libelle, o.montant]), [[4, '2026-01-05', 'VIR LOYER', 800.5]]);
});

test('Un CSV, un OFX ou un texte ne passent pas par le lecteur Excel', async () => {
  for (const t of ['Date;Libellé;Montant\n05/01/2026;LOYER;800', '<?xml version="1.0"?><?OFX OFXHEADER="200"?><OFX><STMTTRN></STMTTRN></OFX>', '<OFX><BANKMSGSRSV1>', '', '<b>texte</b>']) assert.equal(await lire(enOctets(t)), null, t);
});

test('Fichiers refusés : toujours une phrase claire', async () => {
  await assert.rejects(lire('vide.xls'), /est vide/);
  await assert.rejects(lire(new Uint8Array([9, 4, 6, 0, 0, 0, 16, 0])), /trop ancienne/);
  for (const nom of ['releve.xlsx', 'releve.xls']) {
    const o = octets(nom);
    for (const n of [4, 40, 600, Math.floor(o.length / 2)]) await assert.rejects(lire(o.slice(0, n)), (e) => e.tableur && /abîmé|pas un tableau/.test(e.message), `${nom} coupé à ${n}`);
  }
  // Un .xls coupé n'importe où : refusé, ou lu en entier (seul du remplissage manque). Jamais une partie des opérations.
  const plein = octets('releve.xls'), juste = JSON.stringify(await lire(plein));
  for (let n = 100; n < plein.length; n += 97) { const r = await lire(plein.slice(0, n)).catch((e) => { assert.ok(e.tableur); return null; }); if (r) assert.equal(JSON.stringify(r), juste, `coupé à ${n}`); }
  // Un octet changé dans un .xlsx : refusé, il pourrait changer un montant.
  const o = octets('releve.xlsx'), v = new DataView(o.buffer);
  let d = 0; while (!(v.getUint32(d, true) === 0x04034b50 && new TextDecoder().decode(o.subarray(d + 30, d + 30 + v.getUint16(d + 26, true))) === 'xl/worksheets/sheet1.xml')) d++;
  o[d + 30 + v.getUint16(d + 26, true) + v.getUint16(d + 28, true) + 60] ^= 0x10;
  await assert.rejects(lire(o), /abîmé/);
});

test('Archive piégée : la taille est bornée pendant l\'ouverture', async () => {
  const avant = TABLEUR_LIMITES.decompresse;
  TABLEUR_LIMITES.decompresse = 2000;
  try { await assert.rejects(lire('releve.xlsx'), /trop gros/); } finally { TABLEUR_LIMITES.decompresse = avant; }
});

test('Formats et dates d\'Excel', () => {
  for (const c of ['dd/mm/yyyy', 'yyyy\\-mm\\-dd;@', '[$-40C]d\\ mmmm\\ yyyy;@', 'mmm-yy', 'm/d/yy h:mm', 'yyyy-mm-dd hh:mm:ss.000']) assert.equal(genreFormat(164, c), 'date', c);
  for (const c of ['#,##0.00', '0.00;[Red]-0.00', '#,##0.00\\ "€"', '_-* #,##0.00\\ [$€-40C]_-', '#,##0.00 "d\'euros"']) assert.equal(genreFormat(164, c), 'decimales', c);
  assert.equal(genreFormat(164, 'General'), ''); assert.equal(genreFormat(164, '0%'), 'pourcent'); assert.equal(genreFormat(164, 'hh:mm'), 'heure'); assert.equal(genreFormat(14), 'date'); assert.equal(genreFormat(4), 'decimales');
  assert.equal(dateExcel(1), '1900-01-01'); assert.equal(dateExcel(59), '1900-02-28'); assert.equal(dateExcel(61), '1900-03-01'); assert.equal(dateExcel(46027), '2026-01-05'); assert.equal(dateExcel(46027.75), '2026-01-05');
  assert.equal(dateExcel(44565, true), '2026-01-05'); assert.equal(dateExcel(0.5), null); assert.equal(dateExcel(1e9), null);
});
