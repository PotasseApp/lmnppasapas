// Dossiers inventés dont chaque case attendue a été calculée À PART (programmes Python écrits d'après les règles fiscales,
// par des relecteurs qui n'avaient pas lu le moteur), figée avant de lancer l'appli. Du studio payé comptant aux quatre
// logements avec cinq prêts, déficits anciens, amortissements différés, rebuts et loyers à cheval sur deux années.
// Et les erreurs qui passaient sans un mot jusqu'à la v0.24 : chacune doit maintenant être dite.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calculer, dossierVide } from '../js/engine.js';
import { changementsOuverture, construireAnneeSuivante, controleOuverture, soldesCloture } from '../js/annee.js';
import { genererFEC } from '../js/fec.js';
import { moisACreer } from '../js/loyers.js';
import { normaliser } from '../js/store.js';
import { analyserCollage } from '../js/emprunt-collage.js';
import { CAT } from '../js/categories.js';
import F from '../js/vues/formulaires.js';

const lire = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const cases = (r) => {
  const o = { 'Suivi 39 C|differe_fin': r.valeurs.ard_fin, 'deficits|fin': r.valeurs.def_fin };
  for (const l of r.liasse) if (l.case && typeof l.valeur === 'number') o[`${l.form}|${l.case}`] ??= l.valeur;
  return o;
};

for (const { nom, titre, dossier, attendu } of lire('./cas-independants.json')) test(`calcul indépendant : ${nom} — ${titre}`, () => {
  const r = calculer(dossier), o = cases(r);
  for (const [k, x] of Object.entries(attendu)) assert.equal(o[k] ?? 0, x, `${k}`);
  assert.equal(r.valeurs.actif, r.valeurs.passif, 'bilan équilibré');
  assert.deepEqual(cases(calculer(normaliser(JSON.parse(JSON.stringify(dossier))))), o, 'même résultat après enregistrement');
  assert.equal(controleOuverture(construireAnneeSuivante(dossier, { resultat: r })), 0, 'ouverture de l\'année suivante');
});

test('tableaux de prêt collés : trois présentations, 12 mois justes, intérêts et assurance jamais inversés', () => {
  for (const c of lire('./collages-pret.json')) {
    const a = c.attendu, r = analyserCollage(c.texte, { annee: 2026, crdAttendu: a.crdDebut, crdRepris: a.crdDebut });
    assert.ok(r.ok, c.nom);
    r.mois.forEach((m, i) => assert.deepEqual([m.capital, m.interets, m.assurance], [a.mois[i].capital, a.mois[i].interets, a.mois[i].assurance], `${c.nom}, mois ${i + 1}`));
    assert.deepEqual([r.crdFin, r.rembN1], [a.crdFin, a.rembN1]);
    assert.ok(!r.constats.some((x) => /ligne manque peut-être/.test(x.texte)), 'les totaux de chaque année sont justes : rien à signaler');
  }
});

const loyer = (m, x = {}) => ({ id: 'l' + m + (x.logement || ''), date: `2026-${String(m).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 700, justificatif: 'x', remarque: '', ...x });
const bien = (x) => ({ id: 'c', designation: 'Appartement', poste: 'constructions', miseEnService: '2024-01-01', valeur: 100000, duree: 40, cumulDebut: 5000, ...x });
const terrain = (x) => bien({ id: 't', designation: 'Terrain', poste: 'terrains', valeur: 20000, duree: null, cumulDebut: 0, ...x });
function sain() {
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'EXEMPLE', siret: '12345678900011', courteDuree: 'non' });
  Object.assign(d.reprise, { premierReel: false, brut: 120000, amort: 5000, capitaux: 115000 });
  d.immos = [terrain(), bien()]; for (let m = 1; m <= 12; m++) d.journal.push(loyer(m));
  Object.assign(d, { optionSuperSimplifiee: false, saisieFinie: true }); d.emprunt.aucun = true; d.foyer.autresRevenus = 30000; d.cloture.dispo = 0;
  return d;
}
const c = (d, titre) => calculer(d).controles.find((x) => x.titre === titre && x.niveau !== 'ok');
const niveau = (d, titre) => c(d, titre)?.niveau;
const avec = (f) => { const d = sain(); f(d); return d; };

test('dossier sain : aucune alerte, et les anciens faux avertissements ont disparu', () => {
  const r = calculer(sain());
  assert.deepEqual(r.controles.filter((x) => x.niveau === 'alerte'), []);
  for (const t of ["Apport de l'exploitant", 'Montants négatifs', 'Loyers des 12 mois', 'Part du terrain', 'Cumul d\'amortissement inhabituel']) assert.equal(c(sain(), t), undefined, t);
  assert.equal(niveau(avec((d) => d.journal.push({ ...loyer(6), id: 'dg', categorie: 'depot_garantie', montant: -700 })), 'Montants négatifs'), undefined, 'dépôt rendu');
  const poche = avec((d) => d.journal.push({ ...loyer(6), id: 'tr', categorie: 'entretien', montant: 20000 }));
  assert.equal(niveau(poche, "Apport de l'exploitant"), undefined, 'sans compte dédié, compléter de sa poche est normal');
  poche.cloture.dispo = 500;
  assert.equal(niveau(poche, "Apport de l'exploitant"), 'verifier');
});

test('silences corrigés : statut, régime, tableau 2033-E', () => {
  const T = 'Statut de loueur professionnel';
  const demi = avec((d) => { d.reprise = { ...dossierVide(2026).reprise, premierReel: true }; d.bien.debutActivite = '2026-07-01'; d.immos = [terrain({ miseEnService: '2026-07-01' }), bien({ miseEnService: '2026-07-01', cumulDebut: 0 })]; d.journal = [7, 8, 9, 10, 11, 12].map((m) => loyer(m, { montant: 2300 })); d.journal.push({ ...loyer(7), id: 'a', categorie: 'achat_amortissable', montant: 120000 }); d.foyer.autresRevenus = 10000; });
  // BOI-BIC-CHAMP-40-10 § 170 : × 365 / jours depuis l'achat (184 du 1er juillet au 31 décembre).
  assert.equal(calculer(demi).valeurs.recettes12, Math.round(13800 * 365 / 184 * 100) / 100);
  assert.equal(niveau(demi, T), 'alerte', '13 800 € depuis un achat au 1er juillet : 27 375 € sur 12 mois');
  assert.match(F.rendre({ dossier: demi, resultat: calculer(demi) }), /LMP — à vérifier/);
  demi.foyer.autresRevenus = 40000; assert.equal(niveau(demi, T), 'verifier');
  assert.equal(niveau(demi, 'Loyers des 12 mois'), undefined, 'compté depuis le début de la location');
  const possede = JSON.parse(JSON.stringify(demi)); possede.foyer.autresRevenus = 10000; possede.immos.forEach((i) => { i.dejaPossede = true; }); possede.journal = possede.journal.filter((l) => l.categorie === 'loyers');
  assert.equal(calculer(possede).valeurs.recettes12, 13800, 'logement déjà possédé, loué pour la première fois : pas de correction');
  assert.deepEqual(calculer(possede).controles.filter((x) => x.niveau === 'alerte'), [], 'ni statut, ni achat réclamé au journal');
  // L'exemple du § 170 : 20 400 € d'un logement ancien, 10 000 € d'un logement acheté le 15 juillet (170 jours) : 41 871 €.
  const bofip = avec((d) => { d.logements = [{ id: 'A', adresse: 'A' }, { id: 'B', adresse: 'B' }]; for (const x of [...d.immos, ...d.journal]) x.logement = 'A'; d.journal.forEach((l) => { l.montant = 1700; });
    d.immos.push(terrain({ id: 't2', logement: 'B', miseEnService: '2026-07-15' }), bien({ id: 'c2', logement: 'B', miseEnService: '2026-07-15', cumulDebut: 0 }));
    for (const m of [9, 10, 11, 12]) d.journal.push(loyer(m, { logement: 'B', montant: 2500 })); });
  assert.equal(Math.round(calculer(bofip).valeurs.recettes12), 41871);
  // Acte signé avant la mise en location : c'est la date d'achat qui compte.
  bofip.journal.push({ ...loyer(3), id: 'achat', categorie: 'achat_amortissable', montant: 120000, date: '2026-03-01', logement: 'B' });
  assert.equal(Math.round(calculer(bofip).valeurs.recettes12), Math.round(20400 + 10000 * 365 / 306));
  // Gros travaux dans un logement ancien : pas un achat.
  assert.equal(calculer(avec((d) => d.immos.push(bien({ id: 'tr', designation: 'Cuisine', miseEnService: '2026-06-01', cumulDebut: 0, valeur: 9000 })))).valeurs.recettes12, 8400);
  const gros = (m) => avec((d) => { d.foyer.autresRevenus = 900000; d.journal.forEach((l) => { l.montant = m; }); });
  assert.equal(niveau(gros(14000), 'Tableau 2033-E'), 'alerte');
  assert.equal(calculer(gros(14000)).liasse.find((l) => l.form === '2033-E').valeur, 'À remplir');
  assert.equal(niveau(gros(25000), 'Régime réel normal'), 'alerte');
  assert.equal(niveau(gros(12000), 'Tableau 2033-E'), undefined);
});

test('silences corrigés : biens', () => {
  const reel = avec((d) => { d.reprise = { ...dossierVide(2026).reprise, premierReel: true }; });
  assert.equal(niveau(reel, 'Biens amortis'), undefined);
  reel.immos[1].cumulDebut = 100;
  assert.match(c(reel, 'Biens amortis').detail, /100,00 €, alors que .* 5000,00 €/, 'cumul faux mais pas vide');
  reel.immos[1].cumulDebut = 5000; reel.reprise.ard = 3000;
  assert.equal(niveau(reel, 'Reports de la période avant le réel'), 'verifier');
  assert.equal(niveau(avec((d) => { d.immos[0].cumulDebut = 500; }), 'Biens amortis'), 'alerte', 'terrain avec un cumul');
  assert.equal(niveau(avec((d) => { d.immos[1].cumulDebut = 2000; d.reprise.amort = 2000; d.reprise.capitaux = 118000; }), "Cumul d'amortissement inhabituel"), 'verifier');
  assert.equal(niveau(avec((d) => { d.immos[0].valeur = 100; }), 'Part du terrain'), 'verifier');
  assert.equal(niveau(avec((d) => { d.immos[1].duree = 400; }), 'Durée très longue'), 'verifier');
  assert.equal(niveau(avec((d) => { d.bien.debutActivite = '2024-03-01'; }), 'Amortissement avant la location'), 'verifier');
  assert.match(c(avec((d) => { d.immos[1].sortie = '2023-01-01'; }), 'Biens amortis').detail, /antérieure à la mise en service/);
  const deux = avec((d) => { d.logements = [{ id: 'A', adresse: '1 rue A' }, { id: 'B', adresse: '2 rue B' }]; for (const x of [...d.immos, ...d.journal]) x.logement = 'A'; for (let m = 1; m <= 9; m++) d.journal.push(loyer(m, { logement: 'B' })); });
  assert.match(c(deux, 'Logement absent des biens').detail, /2 rue B/);
  assert.match(c(deux, 'Loyers des 12 mois').detail, /« 2 rue B » : 9 mois sur 12/, 'un logement vide n\'est plus caché par l\'autre');
  deux.immos.push(bien({ id: 'c2', logement: 'B' }));
  assert.match(c(deux, 'Part du terrain').detail, /2 rue B/);
});

test('silences corrigés : journal, prêt et bilan', () => {
  assert.equal(niveau(avec((d) => d.journal.forEach((l) => { l.montant = -700; })), 'Total négatif'), 'alerte');
  const f = { ...loyer(6), categorie: 'entretien', libelle: 'Plombier', montant: 164 };
  assert.equal(niveau(avec((d) => d.journal.push({ ...f, id: 'f1' }, { ...f, id: 'f2' })), 'Dépense en double ?'), 'verifier');
  assert.equal(niveau(avec((d) => d.journal.push({ ...f, id: 'f1' })), 'Dépense en double ?'), undefined);
  for (const [k, t] of [['fournisseurs', /Fournisseurs.*au 1er janvier/], ['pca', /avance.*au 1er janvier/], ['cca', /avance.*au 1er janvier/]]) {
    const d = avec((x) => { x.reprise.bilan[k] = 800; x.reprise.capitaux += k === 'cca' ? 800 : -800; });
    const dit = () => calculer(d).controles.some((x) => t.test(x.titre) && x.niveau === 'verifier');
    assert.ok(dit(), k); d.cloture[k] = 0; assert.ok(!dit(), k);
  }
  const dg = avec((d) => { d.reprise.bilan.depot = 700; d.reprise.capitaux -= 700; d.journal.push({ ...loyer(6), id: 'dg', categorie: 'depot_garantie', montant: -700 }); d.cloture.depot = 700; });
  assert.equal(niveau(dg, 'Dépôt de garantie au 31 décembre'), 'verifier'); dg.cloture.depot = 0; assert.equal(niveau(dg, 'Dépôt de garantie au 31 décembre'), undefined);
  const p = avec((d) => { d.emprunt.aucun = null; d.reprise.emprunt = 6000.4; d.reprise.capitaux -= 6000; d.emprunt.mois.forEach((m, i) => { if (i < 8) Object.assign(m, { capital: 750.05, interets: 5, assurance: 1 }); }); d.foyer.rembN1 = 0; d.emprunt.crdBanque = 0; });
  assert.equal(niveau(p, "Échéances de l'emprunt"), undefined, 'prêt soldé en août');
  p.foyer.rembN1 = 5000; assert.equal(niveau(p, "Capital à rembourser l'an prochain"), 'alerte');
});

test('arrondis : une seule fois par case ; la dotation n\'est jamais négative ; l\'annexe s\'additionne', () => {
  const d = avec((x) => { x.journal[0].montant = 700.4; x.cloture.clients = 640.4; });
  const r = calculer(d);
  assert.equal(r.valeurs.p218, 9041, '8 400,40 + 640,40 = 9 040,80');
  assert.match(F.rendre({ dossier: d, resultat: r }), /perçus d(?:'|&#39;)avance : variation/);
  const e = avec((x) => { x.reprise.emprunt = 0; x.emprunt.aucun = null; x.emprunt.nouveau = 1000.35; x.emprunt.mois[11].capital = 0; x.foyer.rembN1 = 100.84; });
  assert.equal(calculer(e).valeurs.dette_lt, 900, '1 000,35 − 100,84 = 899,51');
});

test('amortissements de l\'immeuble déduits : jamais plus que ce qui a été amorti, même quand le stock vient des meubles', () => {
  let d = avec((x) => { x.reprise = { ...dossierVide(2026).reprise, premierReel: true }; x.immos = [terrain({ miseEnService: '2026-01-01' }), bien({ miseEnService: '2026-01-01', cumulDebut: 0, valeur: 40000 }), bien({ id: 'm', designation: 'Meubles', poste: 'autres', miseEnService: '2026-01-01', cumulDebut: 0, valeur: 10000, duree: 2 })]; x.journal = [loyer(1)]; x.journal.push({ ...loyer(1), id: 'a', categorie: 'achat_amortissable', montant: 70000 }); });
  for (let an = 2026; an < 2031; an++) {
    const r = calculer(d);
    if (r.valeurs.ard_fin === 0) assert.ok(Math.abs(r.valeurs.pv_fin - r.valeurs.poste.constructions.amoFin) <= 2, `${an} : ${r.valeurs.pv_fin} pour ${r.valeurs.poste.constructions.amoFin}`);
    assert.ok(r.valeurs.pv_fin <= r.valeurs.poste.constructions.amoFin + 1);
    if (an === 2030) assert.equal(r.valeurs.ard_fin, 0, 'le stock est entièrement utilisé');
    d = construireAnneeSuivante(d, { resultat: r });
    d.journal = Array.from({ length: 12 }, (_, i) => ({ ...loyer(i + 1), date: `${an + 1}-${String(i + 1).padStart(2, '0')}-05` }));
  }
});

test('logement acheté avant, mis en location cette année : une seule consigne, aucun faux achat, FEC équilibré', () => {
  const d = avec((x) => { x.reprise = { ...dossierVide(2026).reprise, premierReel: true }; x.bien.debutActivite = '2026-04-01'; x.immos = [terrain({ miseEnService: '2020-01-01' }), bien({ miseEnService: '2020-01-01', cumulDebut: 0 })]; x.journal = x.journal.filter((l) => l.date >= '2026-04'); });
  assert.equal(niveau(d, 'Biens amortis'), undefined, 'on ne demande pas un amortissement d\'avant la location');
  assert.match(c(d, 'Amortissement avant la location').detail, /Déjà à vous avant/);
  for (const i of d.immos) Object.assign(i, { miseEnService: '2026-04-01' });
  assert.equal(niveau(d, 'Achats amortissables reportés'), 'alerte');
  for (const i of d.immos) i.dejaPossede = true;
  const r = calculer(d);
  assert.deepEqual(r.controles.filter((x) => x.niveau === 'alerte'), []);
  assert.equal(r.valeurs.c254, 1875, '100 000 / 40 × 9 / 12');
  assert.equal(r.valeurs.actif, r.valeurs.passif);
  const f = genererFEC(d); assert.ok(f.ok, (f.erreurs || []).join());
  assert.ok(f.ecritures.some((e) => /^Apport/.test(e.lib || e.libelle || JSON.stringify(e)) || /Apport : Appartement/.test(JSON.stringify(e))));
  assert.equal(normaliser(JSON.parse(JSON.stringify(d))).immos[0].dejaPossede, true);
  assert.equal(normaliser({ ...JSON.parse(JSON.stringify(d)), immos: [{ ...d.immos[0], dejaPossede: 'oui' }] }).immos[0].dejaPossede, undefined);
});

test('loyers en une fois : les mois se comptent pour chaque logement', () => {
  const d = avec((x) => { x.logements = [{ id: 'A', adresse: 'A' }, { id: 'B', adresse: 'B' }]; x.journal.forEach((l) => { l.logement = 'A'; }); });
  assert.deepEqual([moisACreer(d, 1, 'A'), moisACreer(d, 1, 'B'), moisACreer(d, 6, 'B')], [0, 12, 7]);
});

test('mise à jour des soldes : la part de l\'immeuble manquante est proposée', () => {
  const d = avec((x) => { x.journal = [loyer(1)]; }), s = soldesCloture(d), n = construireAnneeSuivante(d);
  assert.deepEqual(changementsOuverture(n, s), []);
  n.reprise.ardImm = null;
  assert.match(changementsOuverture(n, s).map((x) => x.label).join(), /Part de l'immeuble/);
});

test('frais du prêt : dans la limite d\'amortissement (charges supportées pour acquérir le revenu locatif)', () => {
  assert.equal(CAT.frais_pret.plafond39C, true);
  const d = avec((x) => { x.journal = [loyer(1, { montant: 2000 }), { ...loyer(1), id: 'fp', categorie: 'frais_pret', montant: 900 }]; });
  assert.deepEqual([calculer(d).valeurs.plaf, calculer(d).valeurs.rf], [1100, 0]);
});
