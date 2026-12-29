// Une seule case 156 : la caution du locataire n'est jamais demandée, et se retire toute seule quand elle est rendue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide, separerCaution, pretADemander, aUnEmprunt, empruntFait } from '../js/engine.js';
import { soldesCloture, construireAnneeSuivante } from '../js/annee.js';
import { genererFEC } from '../js/fec.js';
import { aideBien, AIDE_POSTE } from '../js/aides-bilan.js';
import { POSTES_BILAN } from '../js/engine.js';

const dossier = (c156, change = () => {}) => {
  const d = dossierVide(2026);
  Object.assign(d.bien, { nom: 'EXEMPLE', prenom: 'Camille', siret: '12345678900011', domicile: '1 rue A', sie: 'SIE', courteDuree: 'non' });
  d.logements[0].adresse = '2 rue B'; d.optionSuperSimplifiee = false; d.foyer.autresRevenus = 40000; d.foyer.rembN1 = 6000;
  Object.assign(d.reprise, { premierReel: false, brut: 200000, amort: 10000, emprunt: c156, capitaux: 190000 - c156 });
  d.immos = [{ id: 'a', designation: 'Murs', poste: 'constructions', valeur: 200000, duree: 40, miseEnService: '2024-01-01', cumulDebut: 10000, sortie: '', prixSortie: null }];
  d.emprunt.mois.forEach((m) => Object.assign(m, { capital: 500, interets: 100, assurance: 10 })); d.emprunt.crdBanque = 94000;
  d.cloture.dispo = 0;
  for (let i = 1; i <= 12; i++) d.journal.push({ id: 'l' + i, date: `2026-${String(i).padStart(2, '0')}-05`, libelle: 'Loyer', categorie: 'loyers', montant: 900, justificatif: '', remarque: '' });
  change(d);
  return d;
};
const caution = (d, montant, date = '2026-09-01') => d.journal.push({ id: 'dg' + d.journal.length, date, libelle: 'Caution', categorie: 'depot_garantie', montant, justificatif: '', remarque: '' });
const cas = (r, c) => r.liasse.find((l) => l.form === '2033-A' && l.case === c)?.valeur;
const point = (r, titre) => r.controles.find((c) => c.titre === titre);
const juste = (d) => {
  const r = calculer(d);
  assert.equal(r.valeurs.ecart, 0, 'bilan équilibré');
  assert.ok(r.valeurs.ouv_ok, 'ouverture équilibrée');
  assert.equal(r.valeurs.rf, calculer(dossier(100000)).valeurs.rf, 'aucun effet sur le résultat');
  return r;
};

test('case 156 recopiée telle quelle : bilan juste, simple point à vérifier, dossier non bloqué', () => {
  const r = juste(dossier(100700));
  assert.equal(cas(r, '156'), 94700);
  assert.equal(point(r, 'Capital restant dû').niveau, 'verifier');
  assert.match(point(r, 'Capital restant dû').detail, /700 € de plus que votre banque.*caution/s);
  const s = juste(dossier(100000));   // le cas le plus courant : rien ne s'affiche
  assert.equal(point(s, 'Capital restant dû').niveau, 'ok');
  assert.equal(point(s, 'Caution du locataire'), undefined);
});

test('un écart trop grand, ou dans l\'autre sens, ou des mois manquants : l\'alerte reste', () => {
  assert.equal(point(calculer(dossier(110000)), 'Capital restant dû').niveau, 'alerte');
  assert.equal(point(calculer(dossier(99300)), 'Capital restant dû').niveau, 'alerte');
  assert.equal(point(calculer(dossier(100000, (d) => { d.emprunt.mois[4].capital = null; })), 'Capital restant dû').niveau, 'alerte');
});

test('caution rendue et comptée dans la case 156 : retirée toute seule', () => {
  const d = dossier(100700, (x) => caution(x, -700)), avant = JSON.stringify(d), r = juste(d);
  assert.equal(cas(r, '156'), 94000);
  assert.equal(r.valeurs.caution.etat, 'deduite');
  assert.equal(point(r, 'Capital restant dû').niveau, 'ok');
  assert.equal(JSON.stringify(d), avant, 'le dossier n\'est pas modifié');
  // exactement comme si prêt et caution avaient été saisis à part
  const a = calculer(dossier(100000, (x) => { x.reprise.bilan.depot = 700; x.reprise.capitaux = 89300; caution(x, -700); x.cloture.depot = 0; }));
  assert.deepEqual(r.liasse.map((l) => [l.form, l.case, l.valeur]), a.liasse.map((l) => [l.form, l.case, l.valeur]));
});

test('caution rendue, mais absente de la liasse : rien n\'est retiré du prêt', () => {
  const r = juste(dossier(100000, (d) => caution(d, -700)));
  assert.equal(cas(r, '156'), 94000);
  assert.equal(r.valeurs.caution.etat, 'absente');
  assert.equal(point(r, 'Caution du locataire').niveau, 'ok');
});

test('caution rendue sans le montant de la banque, ou mois manquant : alerte, rien n\'est deviné', () => {
  for (const f of [(d) => { d.emprunt.crdBanque = null; }, (d) => { d.emprunt.mois[3].capital = null; }]) {
    const r = calculer(dossier(100700, (d) => { caution(d, -700); f(d); }));
    assert.equal(r.valeurs.caution.etat, 'a_confirmer');
    assert.equal(point(r, 'Caution rendue').niveau, 'alerte');
  }
});

test('changement de locataire, retenue pour réparations, centimes', () => {
  assert.equal(cas(juste(dossier(100700, (d) => { caution(d, -700, '2026-06-30'); caution(d, 750, '2026-07-01'); })), '156'), 94750);
  assert.equal(cas(juste(dossier(100700, (d) => { caution(d, 750, '2026-06-30'); caution(d, -700, '2026-07-01'); })), '156'), 94750);
  const r = juste(dossier(100700, (d) => caution(d, -500)));   // 200 € gardés
  assert.equal(cas(r, '156'), 94200);
  assert.match(point(r, 'Capital restant dû').detail, /200 €.*réparations/s);
  assert.equal(cas(juste(dossier(100651, (d) => caution(d, -650.5))), '156'), 94000);
  assert.equal(cas(juste(dossier(100000, (d) => caution(d, 700))), '156'), 94700);   // reçue dans l'année
});

test('pas de prêt : la case 156 est la caution ; un gros montant reste un prêt', () => {
  const sans = (c156, f = () => {}) => dossier(c156, (d) => { d.emprunt.mois.forEach((m) => Object.assign(m, { capital: null, interets: null, assurance: null })); d.emprunt.crdBanque = null; d.emprunt.aucun = null; f(d); });
  assert.ok(pretADemander(sans(700)));
  assert.ok(!pretADemander(sans(100000)));
  const d = sans(700, (x) => { x.emprunt.aucun = true; }), r = calculer(d);
  assert.equal(cas(r, '156'), 700); assert.equal(r.valeurs.ecart, 0);
  assert.ok(!aUnEmprunt(d) && empruntFait(d));
  assert.equal(point(r, 'Prêt').niveau, 'verifier');
  caution(d, -700);
  assert.equal(cas(calculer(d), '156'), 0);
  assert.ok(aUnEmprunt(sans(100000, (x) => { x.emprunt.aucun = true; })));
});

test('année suivante et FEC : mêmes soldes que la liasse', () => {
  for (const [c156, f] of [[100700, () => {}], [100700, (d) => caution(d, -700)], [100000, (d) => caution(d, 700)], [100700, (d) => { caution(d, -700, '2026-06-30'); caution(d, 750, '2026-07-01'); }]]) {
    const d = dossier(c156, f), r = calculer(d), s = soldesCloture(d, r).reprise;
    assert.equal(Math.round(s.emprunt + s.bilan.depot), cas(r, '156'));
    const n1 = calculer(construireAnneeSuivante(d));
    assert.ok(n1.valeurs.ouv_ok); assert.equal(n1.valeurs.ecart_ouv, 0);
    const fec = genererFEC(d);
    assert.deepEqual(fec.erreurs, []);
    assert.equal(Math.round(-(fec.soldes['164000'] || 0) / 100 - (fec.soldes['165000'] || 0) / 100), cas(r, '156'));
  }
});

test('caution au 31 décembre saisie à la main (ancien dossier) : respectée', () => {
  const d = dossier(100000, (x) => { x.reprise.bilan.depot = 700; x.reprise.capitaux = 89300; x.cloture.depot = 700; });
  assert.equal(separerCaution(d).etat, 'manuelle');
  assert.equal(cas(calculer(d), '156'), 94700);
});

test('chaque ligne du bilan et chaque bien a son explication', () => {
  for (const p of POSTES_BILAN) assert.ok(AIDE_POSTE[p.cle]?.length > 40, p.cle);
  const x = (designation, poste = 'constructions') => aideBien({ designation, poste });
  assert.match(x('Aménagements intérieurs'), /cloisons, sols, peintures/);
  assert.match(x('Gros œuvre'), /fondations/); assert.match(x('gros oeuvre'), /fondations/);
  assert.match(x('Toiture'), /tuiles/); assert.match(x('Étanchéité'), /façades/); assert.match(x('Installation électrique'), /tableau, câbles/);
  assert.match(x('Terrain', 'terrains'), /ne s'amortit jamais/); assert.match(x('Mobilier (inventaire)', 'autres'), /Inventaire/);
  assert.ok(x('').length && x(null).length && x('Chose inconnue').length);
});

test('un euro d\'arrondi entre le tableau d\'amortissement et la liasse ne bloque plus ; une vraie erreur, si', () => {
  for (const e of [-1, 1]) {
    const d = dossier(100000, (x) => { x.immos[0].cumulDebut = 10000 + e; }), r = calculer(d);
    assert.equal(r.valeurs.ecart, 0, 'bilan de clôture équilibré');
    assert.equal(point(r, 'Reprise : amortissements cumulés').niveau, 'ok');
    assert.match(point(r, 'Reprise : amortissements cumulés').detail, /1 €, dû aux arrondis/);
    assert.equal(r.controles.filter((c) => c.niveau === 'alerte').length, 0);
    assert.equal(r.valeurs.rf, calculer(dossier(100000)).valeurs.rf);
    assert.equal(calculer(construireAnneeSuivante(d)).valeurs.ecart_ouv, 0);
    assert.deepEqual(genererFEC(d).erreurs, []);
    // en plus de l'euro que la liasse peut avoir dans son propre bilan
    d.reprise.capitaux += e; assert.equal(calculer(d).valeurs.ecart, 0);
    assert.equal(calculer(dossier(100000, (x) => { x.immos[0].valeur = 200000 + e; })).valeurs.ecart, 0);
  }
  const faux = calculer(dossier(100000, (x) => { x.immos[0].cumulDebut = 10002; }));
  assert.equal(point(faux, 'Reprise : amortissements cumulés').niveau, 'alerte');
  // sept biens arrondis un par un : jusqu'à 3 €, jamais plus
  const sept = (cumul) => dossier(100000, (x) => { x.immos = Array.from({ length: 7 }, (_, i) => ({ ...x.immos[0], id: 'i' + i, valeur: i ? 20000 : 80000, cumulDebut: i ? 1000 : cumul })); });
  assert.equal(calculer(sept(4003)).valeurs.ecart, 0);
  assert.equal(point(calculer(sept(4003)), 'Reprise : amortissements cumulés').niveau, 'ok');
  assert.equal(point(calculer(sept(4004)), 'Reprise : amortissements cumulés').niveau, 'alerte');
});

test('relecture indépendante : cas de caution qui étaient faux ou bloqués', () => {
  const nb = (d) => { const r = calculer(d); assert.equal(r.valeurs.ecart, 0); return r; };
  // 1. reçue puis rendue, l'ancienne absente de la case 156 : jamais en silence ; le même jour, le départ d'abord
  const r1 = nb(dossier(100000, (d) => { caution(d, 750, '2026-06-30'); caution(d, -700, '2026-07-01'); }));
  assert.equal(point(r1, 'Caution reçue puis rendue').niveau, 'verifier');
  const r1b = nb(dossier(100000, (d) => { caution(d, 750, '2026-07-01'); caution(d, -700, '2026-07-01'); }));
  assert.equal(cas(r1b, '156'), 94750); assert.equal(point(r1b, 'Caution reçue puis rendue'), undefined);
  // 2. l'écart reste « à vérifier » même avec une caution reçue
  for (const f of [(d) => { caution(d, 750, '2026-06-30'); caution(d, -700, '2026-07-01'); }, (d) => caution(d, 600)]) {
    const d = dossier(100700, f), r = nb(d);
    assert.equal(point(r, 'Capital restant dû').niveau, 'verifier'); assert.equal(point(r, 'Caution reçue puis rendue'), undefined); assert.deepEqual(genererFEC(d).erreurs, []);
  }
  // 3. prêt fini dans l'année, ou nouveau prêt, avec une caution en case 156 : pas de zéros à taper
  const vide = { capital: null, interets: null, assurance: null };
  const fini = (f = () => {}) => dossier(3700, (d) => { d.emprunt.mois.forEach((m, i) => { if (i > 5) Object.assign(m, vide); }); d.emprunt.crdBanque = 0; d.foyer.rembN1 = 0; f(d); });
  assert.equal(point(nb(fini()), 'Capital restant dû').niveau, 'verifier');
  assert.equal(cas(nb(fini((d) => caution(d, -700))), '156'), 0);
  const neuf = nb(dossier(700, (d) => { d.emprunt.nouveau = 100000; d.emprunt.mois.forEach((m, i) => { if (i < 3) Object.assign(m, vide); }); d.emprunt.crdBanque = 95500; }));
  assert.equal(point(neuf, 'Capital restant dû').niveau, 'verifier'); assert.equal(cas(neuf, '156'), 96200);
  // 4. caution tapée à la main ET dans la case 156 : alerte
  assert.equal(point(nb(dossier(100700, (d) => { caution(d, -700); d.cloture.depot = 0; })), 'Caution au 31 décembre').niveau, 'alerte');
  // 5. ni prêt ni caution connus : on mène à la question du prêt ; 6. rendue plus que la case 156
  const sans = (f) => dossier(700, (d) => { d.emprunt.mois.forEach((m) => Object.assign(m, vide)); d.emprunt.crdBanque = null; f(d); });
  assert.equal(point(calculer(sans((d) => { d.emprunt.aucun = null; caution(d, -700); })), 'Caution ou prêt').niveau, 'alerte');
  assert.match(point(nb(sans((d) => { d.emprunt.aucun = true; caution(d, -1500); })), 'Caution du locataire').detail, /1.500 €.*700 €/s);
  // 7. plusieurs logements : à vérifier ; 8. centimes d'un prêt soldé
  assert.equal(point(nb(dossier(100700, (d) => { d.logements.push({ id: 'L2', adresse: '3 rue C' }); caution(d, -700); })), 'Caution du locataire').niveau, 'verifier');
  assert.equal(point(nb(dossier(3000, (d) => { d.emprunt.mois.forEach((m, i) => Object.assign(m, i > 5 ? vide : { capital: 500.05 })); d.emprunt.crdBanque = 0; d.foyer.rembN1 = 0; })), 'Capital restant dû').niveau, 'ok');
});

test('contre-vérification : tolérances trop larges resserrées', () => {
  const vide = { capital: null, interets: null, assurance: null }, sauf = (d, garder) => d.emprunt.mois.forEach((m, i) => { if (!garder(i)) Object.assign(m, vide); });
  // Échéances oubliées : jamais « toutes renseignées »
  const r1 = calculer(dossier(4000, (d) => { sauf(d, (i) => i < 6); d.emprunt.crdBanque = 0; d.foyer.rembN1 = 0; }));
  assert.equal(point(r1, 'Échéances de l\'emprunt').niveau, 'verifier'); assert.match(point(r1, 'Capital restant dû').detail, /aucune échéance/);
  const r2 = calculer(dossier(4000, (d) => { d.emprunt.nouveau = 100000; sauf(d, (i) => i > 2); d.emprunt.crdBanque = 98000; }));
  assert.equal(point(r2, 'Échéances de l\'emprunt').niveau, 'verifier');
  assert.equal(point(calculer(dossier(100000)), 'Échéances de l\'emprunt').niveau, 'ok');
  // Centimes d'un prêt soldé : la case 156 ne devient jamais négative
  const r3 = calculer(dossier(3000, (d) => { sauf(d, (i) => i < 6); d.emprunt.mois.forEach((m, i) => { if (i < 6) m.capital = 500.1; }); d.emprunt.crdBanque = null; d.foyer.rembN1 = 0; }));
  assert.equal(cas(r3, '156'), 0); assert.equal(r3.valeurs.ecart, 0);
  // Caution au 31 décembre tapée à la main
  assert.equal(point(calculer(dossier(100700, (d) => { d.cloture.depot = 700; d.emprunt.crdBanque = null; })), 'Caution au 31 décembre').niveau, 'verifier');
  assert.equal(point(calculer(dossier(700, (d) => { sauf(d, () => false); d.emprunt.crdBanque = null; d.emprunt.aucun = true; d.cloture.depot = 700; })), 'Caution au 31 décembre').niveau, 'alerte');
  // Rendue plus que ce qui était au bilan ; ordre reçue puis rendue sans effet : rien à signaler
  const apart = (f) => dossier(100000, (d) => { d.reprise.bilan.depot = 700; d.reprise.capitaux = 89300; f(d); });
  assert.match(point(calculer(apart((d) => caution(d, -1500))), 'Caution du locataire').detail, /1.500 €.*700 €/s);
  assert.equal(point(calculer(apart((d) => { caution(d, 750, '2026-06-30'); caution(d, -700, '2026-07-01'); })), 'Caution reçue puis rendue'), undefined);
  // Plusieurs logements : on ne tranche pas en silence
  assert.equal(point(calculer(apart((d) => { d.logements.push({ id: 'L2', adresse: '3 rue C' }); caution(d, -700); })), 'Caution du locataire').niveau, 'verifier');
});
