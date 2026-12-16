// Plusieurs logements : une seule activité, une seule liasse ; rattachement des lignes et des biens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, dossierVide } from '../js/engine.js';
import { normaliser, store, modifier, remplacer } from '../js/store.js';
import { detailParLogement, nonAttribues } from '../js/logements.js';
import { creerLoyersAnnee } from '../js/loyers.js';
import { construireAnneeSuivante } from '../js/annee.js';

let n = 0; const uid = () => 'u' + (++n);

function deux() {
  const d = dossierVide(2026);
  d.bien.courteDuree = 'non';
  d.logements = [{ id: 'A', adresse: '12 rue des Lilas, Lyon' }, { id: 'B', adresse: '4 place Bellecour, Lyon' }];
  d.bien.adresse = d.logements[0].adresse;
  creerLoyersAnnee(d, { hc: 600, uid, logement: 'A' });
  creerLoyersAnnee(d, { hc: 800, uid, logement: 'B' });
  d.journal.push({ id: 'p', date: '2026-04-02', libelle: 'Plombier', categorie: 'entretien', montant: 300, justificatif: '', remarque: '', logement: 'B' });
  d.immos = [
    { id: 'ma', designation: 'Meubles A', poste: 'autres', miseEnService: '2026-01-01', valeur: 3000, duree: 5, cumulDebut: 0, logement: 'A' },
    { id: 'mb', designation: 'Meubles B', poste: 'autres', miseEnService: '2026-01-01', valeur: 5000, duree: 5, cumulDebut: 0, logement: 'B' },
  ];
  d.journal.push({ id: 'aa', date: '2026-01-01', categorie: 'achat_amortissable', montant: 8000, logement: 'A' });
  d.cloture.dispo = 0;
  return d;
}

test('une seule liasse qui additionne les deux logements, détail par logement juste', () => {
  const d = deux();
  const r = calculer(d);
  assert.equal(r.valeurs.p218, 12 * 600 + 12 * 800);
  assert.equal(r.valeurs.c254, 600 + 1000);
  const det = Object.fromEntries(detailParLogement(d, r).map((x) => [x.id, x]));
  assert.deepEqual([det.A.recettes, det.A.depenses, det.A.dotations], [7200, 0, 600]);
  assert.deepEqual([det.B.recettes, det.B.depenses, det.B.dotations], [9600, 300, 1000]);
  assert.equal(det[''], undefined);
  assert.match(r.liasse.find((l) => l.label === 'Adresses des locations').valeur, /Lilas.*Bellecour/);
  assert.equal(r.valeurs.moisLoyer, 12);
});

test('loyers de l’année : un mois déjà saisi pour un logement n’empêche pas celui de l’autre', () => {
  const d = deux();
  assert.equal(d.journal.filter((l) => l.categorie === 'loyers').length, 24);
  assert.equal(creerLoyersAnnee(d, { hc: 800, uid, logement: 'B' }), 0);
});

test('lignes non attribuées : signalées (à vérifier), la liasse ne change pas', () => {
  const d = deux();
  const avant = calculer(d).valeurs.r310;
  d.journal.find((l) => l.id === 'p').logement = '';
  assert.deepEqual(nonAttribues(d), { lignes: 1, biens: 0 });
  const r = calculer(d);
  assert.equal(r.valeurs.r310, avant);
  assert.equal(r.controles.find((c) => c.titre === 'Logement de chaque ligne').niveau, 'verifier');
});

test('ancien dossier sans logements : un logement créé à l’adresse du bien ; identifiants inconnus refusés', () => {
  const v = dossierVide(2026); delete v.logements; v.bien.adresse = '1 rue X';
  v.journal = [{ id: 'j', date: '2026-01-05', categorie: 'loyers', montant: 500, logement: 'inconnu' }];
  const d = normaliser(JSON.parse(JSON.stringify(v)));
  assert.equal(d.logements.length, 1);
  assert.equal(d.logements[0].adresse, '1 rue X');
  assert.equal(d.journal[0].logement, '');
  const p = normaliser({ ...JSON.parse(JSON.stringify(deux())), logements: [{ id: '__proto__', adresse: '<img src=x onerror=alert(1)>' }] });
  assert.notEqual(p.logements[0].id, '__proto__');
  assert.equal(({}).adresse, undefined);
});

test('modifier : le logement d’une ligne ne peut viser qu’un logement existant', () => {
  remplacer(deux());
  const id = store.dossier.journal[0].id;
  delete store.dossier.journal[0].logement; // ligne créée par un autre module, sans ce champ
  modifier(`journal#${id}.logement`, 'B');
  assert.equal(store.dossier.journal[0].logement, 'B');
  modifier(`journal#${id}.logement`, 'Z');
  assert.equal(store.dossier.journal[0].logement, 'B');
  modifier(`journal#${id}.autreChose`, 'x');
  assert.equal(store.dossier.journal[0].autreChose, undefined);
  modifier('logements#A.adresse', '7 rue Neuve');
  assert.equal(store.dossier.bien.adresse, '7 rue Neuve');
});

test('année suivante : logements et rattachement des biens conservés', () => {
  const n1 = construireAnneeSuivante(deux());
  assert.deepEqual(n1.logements.map((l) => l.id), ['A', 'B']);
  assert.deepEqual(n1.immos.map((i) => i.logement), ['A', 'B']);
  assert.equal(calculer(n1).valeurs.ecart_ouv, 0);
});

test('adresse : Réglages (bien.adresse) et étape 1 (logement 1) restent la même', () => {
  remplacer(deux());
  modifier('bien.adresse', '12 rue Neuve');
  assert.equal(store.dossier.logements[0].adresse, '12 rue Neuve');
  modifier(`logements#${store.dossier.logements[0].id}.adresse`, '3 place Haute');
  assert.equal(store.dossier.bien.adresse, '3 place Haute');
});
