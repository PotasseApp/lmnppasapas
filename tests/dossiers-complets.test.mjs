// Trois dossiers fictifs complets, sur deux années, dont chaque montant attendu a été calculé À LA MAIN (pas par l'appli) :
// première année au réel après le micro-BIC, année déficitaire, deux logements dont un acheté en cours d'année.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { construireAnneeSuivante, controleOuverture } from '../js/annee.js';
import { detailParLogement } from '../js/logements.js';
import { genererFEC } from '../js/fec.js';

const p2 = (n) => String(n).padStart(2, '0');
let n = 0;
const ligne = (date, categorie, montant, logement) => ({ id: 'x' + n++, date, libelle: categorie, categorie, montant, justificatif: 'x', remarque: '', ...(logement ? { logement } : {}) });
const mois = (d, an, de, loyer, pret, logement) => { for (let m = de; m <= 12; m++) { d.journal.push(ligne(`${an}-${p2(m)}-05`, 'loyers', loyer, logement)); if (pret) d.emprunt.mois[m - 1] = { ...pret }; } };
function base(an) {
  const d = dossierVide(an);
  Object.assign(d.bien, { nom: 'EXEMPLE', prenom: 'Camille', siret: '12345678900011', courteDuree: 'non' });
  d.optionSuperSimplifiee = false; d.foyer.autresRevenus = 30000; d.foyer.rembN1 = 3000; d.cloture.dispo = 0; d.saisieFinie = true;
  return d;
}
/** Ancien micro-BIC : logement (40 ans) et meubles (5 ans) loués depuis le 01/01/2024, prêt de 60 000 € restant. */
function premiere() {
  const d = base(2026);
  d.reprise.premierReel = true; d.reprise.emprunt = 60000;
  d.immos = [
    { id: 't', designation: 'Terrain', poste: 'terrains', miseEnService: '2024-01-01', valeur: 20000, duree: null, cumulDebut: 0 },
    { id: 'c', designation: 'Logement', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 40, cumulDebut: 5000 },   // 2 ans × 2 500
    { id: 'm', designation: 'Meubles', poste: 'autres', miseEnService: '2024-01-01', valeur: 5000, duree: 5, cumulDebut: 2000 },              // 2 ans × 1 000
  ];
  mois(d, 2026, 1, 600, { capital: 250, interets: 100, assurance: 20 });
  d.journal.push(ligne('2026-02-01', 'pno', 150), ligne('2026-04-01', 'copro', 900), ligne('2026-10-15', 'taxe_fonciere', 700));
  return d;
}
function verifier(d, attendu) {
  const r = calculer(d), v = r.valeurs;
  for (const [k, x] of Object.entries(attendu)) assert.equal(v[k], x, `${k} : ${v[k]} au lieu de ${x}`);
  assert.deepEqual(r.controles.filter((c) => c.niveau === 'alerte').map((c) => c.titre + ' ' + c.detail), []);
  const bilan = (re) => r.liasse.filter((l) => l.form === '2033-A' && re.test(l.label)).map((l) => l.valeur);
  const [actif] = bilan(/^Total général.*(net|actif)/i).slice(-1), [passif] = bilan(/^Total général.*passif|^Total général \(passif/i);
  if (actif !== undefined && passif !== undefined) assert.equal(actif, passif, 'bilan équilibré');
  const f = genererFEC(d);
  assert.equal(f.ok, true, f.erreurs.join(' / '));
  const tot = (k) => f.ecritures.flatMap((e) => e.lignes || [e]).reduce((s, l) => s + Math.round(Number(l[k]) || 0), 0);
  assert.equal(tot('debit'), tot('credit'), 'FEC équilibré');
  const s = construireAnneeSuivante(d, { resultat: r });
  assert.equal(controleOuverture(s), 0, 'le bilan du 31 décembre devient celui du 1er janvier');
  return { r, s };
}

test('première année au réel après le micro-BIC', () => {
  // 7 200 de loyers − 1 290 (150 + 900 + 240 d'assurance du prêt) − 700 − 3 500 d'amortissement − 1 200 d'intérêts = 510
  const { r, s } = verifier(premiere(), { p218: 7200, c242: 1290, c244: 700, c254: 3500, c294: 1200, r310: 510, r318: 0, rf: 510, crdCalcule: 57000 });
  assert.deepEqual(s.immos.map((i) => i.cumulDebut), [0, 7500, 3000]);
  assert.equal(s.reprise.emprunt, 57000);
  assert.ok(!r.controles.some((c) => /cumul/i.test(c.detail) && c.niveau !== 'ok'));
});

test('année déficitaire, puis bénéfice : amortissements gardés, déficit reporté', () => {
  const d = premiere(); d.journal.push(ligne('2026-06-01', 'entretien', 9000));
  // Hors amortissement : 7 200 − 10 290 − 700 − 1 200 = −4 990. Aucun amortissement déductible (39 C) : 3 500 mis de côté.
  const { s } = verifier(d, { c242: 10290, r310: -8490, r318: 3500, rf: -4990, ard_fin: 3500 });
  assert.deepEqual([s.reprise.deficits, s.reprise.ard], [[{ annee: 2026, montant: 4990 }], 3500]);
  mois(s, 2027, 1, 600, { capital: 250, interets: 100, assurance: 20 });
  s.journal.push(ligne('2027-02-01', 'pno', 150), ligne('2027-04-01', 'copro', 900), ligne('2027-10-15', 'taxe_fonciere', 700));
  Object.assign(s.foyer, { autresRevenus: 30000, rembN1: 3000 }); s.cloture.dispo = 0; s.optionSuperSimplifiee = false; s.emprunt.crdBanque = 54000;
  // 510 après amortissement de l'année. Choix de l'appli : le déficit (perdu après 10 ans) sert avant les amortissements
  // mis de côté. 4 990 − 510 = 4 480 ; les 3 500 attendent. À revoir si le budget 2027 donne une date limite à ce stock.
  verifier(s, { r310: 510, ard_use: 0, ard_fin: 3500, rf: 510, def_imp: 510, def_fin: 4480 });
});

test('deux logements, le second acheté et loué au 1er juillet avec un nouveau prêt', () => {
  const d = base(2026);
  d.logements = [{ id: 'A', adresse: '1 rue de l\'Exemple' }, { id: 'B', adresse: '2 rue de l\'Exemple' }]; d.bien.adresse = d.logements[0].adresse;
  d.reprise = { ...d.reprise, premierReel: false, brut: 120000, amort: 5000, capitaux: 115000 };
  const im = (id, poste, date, valeur, duree, cumulDebut, logement) => ({ id, designation: id, poste, miseEnService: date, valeur, duree, cumulDebut, logement });
  d.immos = [im('tA', 'terrains', '2024-01-01', 20000, null, 0, 'A'), im('cA', 'constructions', '2024-01-01', 100000, 40, 5000, 'A'), im('tB', 'terrains', '2026-07-01', 15000, null, 0, 'B'), im('cB', 'constructions', '2026-07-01', 90000, 30, 0, 'B')];
  mois(d, 2026, 1, 600, null, 'A'); mois(d, 2026, 7, 800, { capital: 400, interets: 250, assurance: 20 }, 'B');
  for (let m = 0; m < 6; m++) d.emprunt.mois[m] = { capital: 0, interets: 0, assurance: 0 };
  d.emprunt.nouveau = 100000;
  d.journal.push(ligne('2026-07-01', 'achat_amortissable', 105000, 'B'), ligne('2026-04-01', 'copro', 900, 'A'), ligne('2026-09-01', 'copro', 400, 'B'), ligne('2026-10-15', 'taxe_fonciere', 700, 'A'));
  // Amortissement : 2 500 (A) + 90 000 / 30 / 2 = 1 500 (B). 12 000 − 1 420 − 700 − 4 000 − 1 500 = 4 380
  const { r } = verifier(d, { p218: 12000, c242: 1420, c244: 700, c254: 4000, c294: 1500, r310: 4380, rf: 4380, acq: 105000, crdCalcule: 97600 });
  const det = detailParLogement(d, r);
  assert.deepEqual(det.map((x) => [x.recettes, x.depenses, x.dotations, x.solde]), [[7200, 1600, 2500, 3100], [4800, 400, 1500, 2900]]);
  assert.equal(det[0].solde + det[1].solde, 4380 + 1500 + 120, 'les deux soldes redonnent la liasse, avant le prêt commun');
});
