// Collage du tableau d'amortissement (étape 4) : chaque cas de figure doit être lu juste, ou signalé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyserCollage, propositions, trouverDate, roleEntete } from '../js/emprunt-collage.js';
import { dossierVide } from '../js/engine.js';

const c2 = (x) => Math.round(x * 100) / 100;
const fr = (n) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n).replace(/ /g, ' ');
const pad = (n) => String(n).padStart(2, '0');

/** Prêt fictif : échéances mensuelles le 5, assurance constante. */
function pret({ capital = 150000, taux = 0.018, mois = 180, debut = { a: 2024, m: 2 }, assurance = 18.75, pas = 1 } = {}) {
  const i = taux / 12 * pas, n = mois / pas;
  const ech = c2(capital * i / (1 - (1 + i) ** -n));
  let crd = capital;
  const out = [];
  for (let k = 0; k < n; k++) {
    const int = c2(crd * i);
    let cap = c2(ech - int);
    if (k === n - 1) cap = c2(crd);
    crd = c2(crd - cap);
    const m0 = debut.m - 1 + k * pas;
    out.push({ rang: k + 1, a: debut.a + Math.floor(m0 / 12), m: (m0 % 12) + 1, capital: cap, interets: int, assurance, echeance: c2(cap + int + assurance), crd });
  }
  return out;
}
const sommeAnnee = (rows, a, k) => c2(rows.filter((r) => r.a === a).reduce((s, r) => s + r[k], 0));
const crdAu1erJanvier = (rows, a) => { const av = rows.filter((r) => r.a < a); return av.length ? av.at(-1).crd : rows[0].crd + rows[0].capital; };

const tabulaire = (rows, { entetes = true } = {}) => [
  ...(entetes ? ['N°\tDate d\'échéance\tÉchéance\tCapital amorti\tIntérêts\tAssurance\tCapital restant dû'] : []),
  ...rows.map((r) => `${r.rang}\t05/${pad(r.m)}/${r.a}\t${fr(r.echeance)} €\t${fr(r.capital)} €\t${fr(r.interets)} €\t${fr(r.assurance)} €\t${fr(r.crd)} €`),
].join('\n');

const niveaux = (r, n) => r.constats.filter((c) => c.niveau === n).map((c) => c.texte);
const verifierAnnee = (r, rows, a) => {
  assert.equal(r.ok, true, JSON.stringify(niveaux(r, 'erreur')));
  for (const k of ['capital', 'interets', 'assurance']) assert.equal(c2(r.mois.reduce((s, m) => s + m[k], 0)), sommeAnnee(rows, a, k), k);
  rows.filter((x) => x.a === a).forEach((x) => assert.equal(r.mois[x.m - 1].capital, x.capital));
};

const ROWS = pret();

const jma = (t) => { const d = trouverDate(t).date; return { j: d.j, m: d.m, a: d.a }; };

test('dates : formats français, années sur 2 chiffres, mois en lettres', () => {
  assert.deepEqual(jma('05/01/2026'), { j: 5, m: 1, a: 2026 });
  assert.deepEqual(jma('05.01.26'), { j: 5, m: 1, a: 2026 });
  assert.deepEqual(jma('2026-01-05'), { j: 5, m: 1, a: 2026 });
  assert.deepEqual(jma('janv. 2026'), { j: null, m: 1, a: 2026 });
  assert.deepEqual(jma('5 février 2026'), { j: 5, m: 2, a: 2026 });
  assert.deepEqual(jma('déc-26'), { j: null, m: 12, a: 2026 });
  assert.equal(trouverDate('1 234,56'), null);
  assert.equal(trouverDate('1.234,56'), null);
});

test('en-têtes : capital restant dû n’est pas le capital remboursé, date d’échéance est une date', () => {
  assert.equal(roleEntete('Capital restant dû'), 'crd');
  assert.equal(roleEntete('Capital amorti'), 'capital');
  assert.equal(roleEntete("Date d'échéance"), 'date');
  assert.equal(roleEntete('Échéance'), 'echeance');
  assert.equal(roleEntete('Assurance ADI'), 'assurance');
  assert.equal(roleEntete('Taux'), 'ignorer');
});

test('copie d’un tableur (tabulations, en-têtes) : année lue juste, CRD 31/12 et case 195', () => {
  const r = analyserCollage(tabulaire(ROWS), { annee: 2026, crdAttendu: crdAu1erJanvier(ROWS, 2026) });
  verifierAnnee(r, ROWS, 2026);
  assert.equal(r.sourceRoles, 'entetes');
  assert.equal(r.crdFin, ROWS.filter((x) => x.a === 2026).at(-1).crd);
  assert.equal(r.rembN1, sommeAnnee(ROWS, 2027, 'capital'));
  assert.equal(niveaux(r, 'avertissement').length, 0, niveaux(r, 'avertissement').join(' / '));
  assert.ok(niveaux(r, 'ok').some((t) => /comme à l’étape 2/.test(t)));
});

test('sans en-têtes, colonnes dans le désordre : reconnues par le calcul', () => {
  const t = ROWS.map((r) => `${pad(r.m)}/${r.a}\t${fr(r.crd)}\t${fr(r.interets)}\t${fr(r.assurance)}\t${fr(r.capital)}\t${fr(r.echeance)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.sourceRoles, 'calcul');
  assert.deepEqual(r.roles, ['crd', 'interets', 'assurance', 'capital', 'echeance']);
  verifierAnnee(r, ROWS, 2026);
});

test('sans capital restant dû ni en-têtes : capital (qui monte) et intérêts (qui baissent) reconnus', () => {
  const t = ROWS.map((r) => `05/${pad(r.m)}/${r.a}\t${fr(r.interets)}\t${fr(r.capital)}\t${fr(r.assurance)}\t${fr(r.echeance)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.deepEqual(r.roles, ['interets', 'capital', 'assurance', 'echeance']);
  verifierAnnee(r, ROWS, 2026);
  assert.equal(r.crdFin, null);
  assert.ok(niveaux(r, 'info').some((t2) => /Pas de colonne « capital restant dû »/.test(t2)));
});

test('copie d’un PDF, colonnes séparées par des espaces, montants « 1 234,56 € » et rang en tête', () => {
  const t = ['Tableau d\'amortissement édité le 15/12/2026', 'N° Date Échéance Capital amorti Intérêts Assurance Capital restant dû',
    ...ROWS.map((r) => `${r.rang} 05/${pad(r.m)}/${r.a} ${fr(r.echeance)} € ${fr(r.capital)} € ${fr(r.interets)} € ${fr(r.assurance)} € ${fr(r.crd)} €`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.equal(r.mode, 'espaces');
  assert.equal(r.sourceRoles, 'entetes');
  assert.equal(r.rembN1, sommeAnnee(ROWS, 2027, 'capital'));
});

test('copie d’un PDF, une valeur par ligne : regroupée par date', () => {
  const t = ['Date', 'Échéance', 'Capital', 'Intérêts', 'Assurance', 'Capital restant dû',
    ...ROWS.flatMap((r) => [String(r.rang), `05/${pad(r.m)}/${r.a}`, fr(r.echeance), fr(r.capital), fr(r.interets), fr(r.assurance), fr(r.crd)])].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.mode, 'une-par-ligne');
  verifierAnnee(r, ROWS, 2026);
  assert.equal(r.crdFin, ROWS.filter((x) => x.a === 2026).at(-1).crd);
});

test('CSV (point-virgule) avec mois en lettres et années sur 2 chiffres', () => {
  const M = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const t = ['Mois;Capital;Intérêts;Assurance;Mensualité;Restant dû', ...ROWS.map((r) => `${M[r.m - 1]} ${String(r.a).slice(2)};${fr(r.capital)};${fr(r.interets)};${fr(r.assurance)};${fr(r.echeance)};${fr(r.crd)}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
});

test('tableau à l’envers (le plus récent en haut) : remis dans l’ordre, signalé', () => {
  const t = tabulaire(ROWS.slice().reverse());
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.ok(niveaux(r, 'info').some((x) => /ordre inverse/.test(x)));
});

test('dates mois/jour (tableur américain) : lues comme telles, avec un avertissement', () => {
  const rows = pret({ debut: { a: 2026, m: 1 }, mois: 24 });
  const t = ['Date\tCapital\tInterest\tInsurance\tPayment\tBalance', ...rows.map((r) => `${r.m}/25/${r.a}\t${r.capital}\t${r.interets}\t${r.assurance}\t${r.echeance}\t${r.crd}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, rows, 2026);
  assert.ok(niveaux(r, 'avertissement').some((x) => /mois\/jour/.test(x)));
});

test('sans dates : le mois de la première ligne est demandé, puis utilisé', () => {
  const rows = pret({ debut: { a: 2026, m: 3 }, mois: 60 });
  const t = rows.map((r) => `${fr(r.capital)}\t${fr(r.interets)}\t${fr(r.assurance)}\t${fr(r.echeance)}\t${fr(r.crd)}`).join('\n');
  const r1 = analyserCollage(t, { annee: 2026 });
  assert.equal(r1.ok, false);
  assert.equal(r1.besoinDebut, true);
  const r2 = analyserCollage(t, { annee: 2026, debut: { a: 2026, m: 3 } });
  verifierAnnee(r2, rows, 2026);
  assert.equal(r2.mois[0].capital, 0);
  assert.ok(niveaux(r2, 'info').some((x) => /Première échéance en mars/.test(x)));
});

test('ligne collée deux fois : erreur, rien n’est écrit', () => {
  const rows = ROWS.slice();
  rows.splice(30, 0, rows[30]);
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(niveaux(r, 'erreur').some((x) => /deux fois/.test(x)));
  assert.deepEqual(propositions(r, dossierVide(2026)), []);
});

test('ligne manquante en cours d’année : CRD rompu et mois vide signalés', () => {
  const rows = ROWS.filter((r) => !(r.a === 2026 && r.m === 6));
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  assert.ok(niveaux(r, 'avertissement').some((x) => /juin/.test(x)));
  assert.ok(niveaux(r, 'avertissement').some((x) => /ne baisse pas/.test(x)));
});

test('tableau coupé avant décembre de l’année suivante : case 195 non remplie, dit', () => {
  const rows = ROWS.filter((r) => r.a < 2027 || (r.a === 2027 && r.m <= 5));
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  assert.equal(r.ok, true);
  assert.equal(r.rembN1, null);
  assert.ok(niveaux(r, 'avertissement').some((x) => /case 195/.test(x)));
  assert.ok(!propositions(r, dossierVide(2026)).some((p) => p.chemin === 'foyer.rembN1'));
});

test('tableau arrêté en cours d’année : dit, pas de remplissage partiel silencieux', () => {
  const rows = ROWS.filter((r) => r.a < 2026 || (r.a === 2026 && r.m <= 8));
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  assert.ok(niveaux(r, 'avertissement').some((x) => /s’arrête en août/.test(x)));
});

test('prêt qui se termine en cours d’année : dit, rien à rembourser l’an prochain', () => {
  const rows = pret({ debut: { a: 2024, m: 7 }, mois: 27 });
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  verifierAnnee(r, rows, 2026);
  assert.equal(r.crdFin, 0);
  assert.equal(r.rembN1, 0);
  assert.ok(niveaux(r, 'info').some((x) => /prêt est remboursé/.test(x)));
});

test('échéances trimestrielles : reconnues, pas d’avertissement de mois manquants', () => {
  const rows = pret({ pas: 3, debut: { a: 2025, m: 3 } });
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  verifierAnnee(r, rows, 2026);
  assert.ok(niveaux(r, 'info').some((x) => /trimestrielles/.test(x)));
  assert.equal(niveaux(r, 'avertissement').length, 0, niveaux(r, 'avertissement').join(' / '));
  assert.equal(r.rembN1, sommeAnnee(rows, 2027, 'capital'));
});

test('remboursement anticipé (deux lignes le même mois) : additionné et signalé', () => {
  const rows = ROWS.slice();
  const k = rows.findIndex((r) => r.a === 2026 && r.m === 4);
  rows.splice(k + 1, 0, { ...rows[k], rang: 0, capital: 10000, interets: 0, assurance: 0, echeance: 10000, crd: c2(rows[k].crd - 10000) });
  for (let j = k + 2; j < rows.length; j++) rows[j] = { ...rows[j], crd: c2(rows[j].crd - 10000) };
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  assert.equal(r.mois[3].capital, c2(rows[k].capital + 10000));
  assert.ok(niveaux(r, 'avertissement').some((x) => /même mois \(avril\)/.test(x)));
});

test('montant illisible ou négatif en cours d’année : erreur qui cite la ligne', () => {
  const t = tabulaire(ROWS).split('\n');
  const k = t.findIndex((l) => l.includes('05/03/2026'));
  t[k] = t[k].replace(/\t[^\t]*\t([^\t]*)\t/, '\t12O,45 €\t$1\t');
  const r = analyserCollage(t.join('\n'), { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(niveaux(r, 'erreur').some((x) => x.includes(`ligne ${k + 1}`)), niveaux(r, 'erreur').join(' / '));
  const t2 = tabulaire(ROWS).split('\n');
  t2[k] = t2[k].replace(/\t([\d ,]+) €\t([\d ,]+) €\t/, '\t$1 €\t-$2 €\t');
  const r2 = analyserCollage(t2.join('\n'), { annee: 2026 });
  assert.equal(r2.ok, false);
  assert.ok(niveaux(r2, 'erreur').some((x) => /négatif/.test(x)));
});

test('PDF avec une case vide sur une ligne de l’année : erreur, la ligne n’est pas devinée', () => {
  const t = ROWS.map((r) => `05/${pad(r.m)}/${r.a} ${fr(r.echeance)} ${fr(r.capital)} ${fr(r.interets)} ${r.a === 2026 && r.m === 9 ? '' : fr(r.assurance)} ${fr(r.crd)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(niveaux(r, 'erreur').some((x) => /nombre de montants différent/.test(x)));
});

test('capital restant dû au 1er janvier différent de l’étape 2 : avertissement chiffré', () => {
  const r = analyserCollage(tabulaire(ROWS), { annee: 2026, crdAttendu: 100000 });
  assert.ok(niveaux(r, 'avertissement').some((x) => /L’appli attend 100 000,00 €/.test(x.replace(/[\u202f\u00a0]/g, ' '))));
});

test('ligne de total : comparée à la somme des lignes', () => {
  const tot = c2(ROWS.reduce((s, r) => s + r.capital, 0));
  const ok = analyserCollage(tabulaire(ROWS) + `\nTotal\t\t\t${fr(tot)} €\t\t\t`, { annee: 2026 });
  assert.ok(niveaux(ok, 'ok').some((x) => /ligne de total/.test(x)));
  const ko = analyserCollage(tabulaire(ROWS.slice(1)) + `\nTotal\t\t\t${fr(tot)} €\t\t\t`, { annee: 2026 });
  assert.ok(niveaux(ko, 'avertissement').some((x) => /total/.test(x)));
});

test('aucune échéance dans l’année, texte vide, image, texte trop long : erreur claire', () => {
  assert.match(niveaux(analyserCollage(tabulaire(ROWS.filter((r) => r.a !== 2026)), { annee: 2026 }), 'erreur')[0], /Aucune échéance en 2026/);
  assert.match(niveaux(analyserCollage('', { annee: 2026 }), 'erreur')[0], /Rien/);
  assert.match(niveaux(analyserCollage('Tableau d’amortissement\nvoir pièce jointe', { annee: 2026 }), 'erreur')[0], /image/);
  assert.match(niveaux(analyserCollage('x'.repeat(100001), { annee: 2026 }), 'erreur')[0], /trop long/);
});

test('choix des colonnes par l’utilisateur : prioritaire, et deux fois le même rôle refusé', () => {
  const t = ROWS.map((r) => `05/${pad(r.m)}/${r.a}\t${fr(r.capital)}\t${fr(r.interets)}\t${fr(r.assurance)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026, roles: ['capital', 'interets', 'assurance'] });
  verifierAnnee(r, ROWS, 2026);
  const r2 = analyserCollage(t, { annee: 2026, roles: ['capital', 'capital', 'interets'] });
  assert.equal(r2.ok, false);
});

test('propositions : remplacer met chaque mois, ajouter additionne (deuxième prêt)', () => {
  const d = dossierVide(2026);
  const r = analyserCollage(tabulaire(ROWS), { annee: 2026 });
  const p = propositions(r, d, 'remplacer');
  for (const x of p) {
    const [, , i, k] = x.chemin.split('.');
    if (x.chemin.startsWith('emprunt.mois')) d.emprunt.mois[+i][k] = x.apres;
  }
  assert.equal(c2(d.emprunt.mois.reduce((s, m) => s + m.interets, 0)), sommeAnnee(ROWS, 2026, 'interets'));
  const p2 = propositions(r, d, 'ajouter');
  const jan = p2.find((x) => x.chemin === 'emprunt.mois.0.capital');
  assert.equal(jan.apres, c2(2 * ROWS.find((x) => x.a === 2026 && x.m === 1).capital));
  assert.ok(p.some((x) => x.chemin === 'emprunt.crdBanque') && p.some((x) => x.chemin === 'foyer.rembN1'));
});

test('texte hostile : rendu tel quel dans les constats, jamais interprété', () => {
  const t = tabulaire(ROWS).replace('05/03/2026\t', '05/03/2026\t<img src=x onerror=alert(1)>');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(typeof r.constats[0].texte === 'string');
});

// ---- Cas relevés par la relecture indépendante (16/12/2026) : chacun doit être juste, ou dit.
const sansCRD = (rows) => ['Date\tÉchéance\tCapital\tIntérêts\tAssurance', ...rows.map((r) => `05/${pad(r.m)}/${r.a}\t${fr(r.echeance)}\t${fr(r.capital)}\t${fr(r.interets)}\t${fr(r.assurance)}`)].join('\n');
const avert = (r, re) => niveaux(r, 'avertissement').some((x) => re.test(x));
const erreur = (r, re) => niveaux(r, 'erreur').some((x) => re.test(x));

test('C1 : une échéance manquante l’an prochain (sans colonne CRD) : case 195 non remplie, dit', () => {
  const r = analyserCollage(sansCRD(ROWS.filter((x) => !(x.a === 2027 && x.m === 6))), { annee: 2026 });
  assert.equal(r.rembN1, null);
  assert.ok(avert(r, /manquante.*juin 2027.*case 195/));
});

test('C2 : tableau qui commence en février alors que l’étape 2 a un emprunt au 1er janvier : dit', () => {
  const r = analyserCollage(sansCRD(ROWS.filter((x) => x.a > 2026 || (x.a === 2026 && x.m >= 2))), { annee: 2026, crdAttendu: 133011.63, crdRepris: 133011.63 });
  assert.ok(avert(r, /commence en février 2026.*emprunt en cours/));
});

test('C3 : colonne « Intérêts + assurance » : refusée (deux cases différentes de la liasse)', () => {
  const t = ['Date\tCapital\tIntérêts + assurance\tCapital restant dû', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.capital)}\t${fr(x.interets + x.assurance)}\t${fr(x.crd)}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(erreur(r, /regroupe intérêts et assurance/));
});

test('C4 : titres décalés d’une case : réalignés sur la colonne des dates', () => {
  const t = ['\tDate\tCapital\tIntérêts\tAssurance', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.capital)}\t${fr(x.interets)}\t${fr(x.assurance)}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.ok(avert(r, /Ni « échéance » ni « capital restant dû »/));
});

test('C4 : titres PDF dans un autre ordre que les colonnes (capital et intérêts inversés) : bloqué', () => {
  const t = ['Date Intérêts Capital Assurance', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a} ${fr(x.capital)} ${fr(x.interets)} ${fr(x.assurance)}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(erreur(r, /inversées/));
});

test('C5 : PDF où l’assurance « 20 » se colle aux intérêts (« 20 199,52 ») : bloqué par la vraisemblance', () => {
  const rows = ROWS.filter((x) => x.a >= 2025 && x.a <= 2027);
  const t = rows.map((x) => `05/${pad(x.m)}/${x.a} ${fr(x.capital)} 20 ${fr(x.interets)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026, crdAttendu: crdAu1erJanvier(ROWS, 2026), roles: ['capital', 'interets'] });
  assert.equal(r.ok, false);
  assert.ok(erreur(r, /invraisemblables/));
});

test('C6 : colonne de taux sans « % » ni titre : prise pour l’assurance, mais signalée', () => {
  const t = ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.capital)}\t${fr(x.interets)}\t1,80\t${fr(x.crd)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  assert.ok(avert(r, /ressemble à une assurance/));
});

test('H1 : « Report d’échéance » en commentaire d’une ligne datée : la ligne compte', () => {
  const t = tabulaire(ROWS).split('\n').map((l) => (l.includes('05/06/2026') ? l + '\tReport d’échéance' : l)).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
});

test('H2 : une seule date fautive (05/13/2026) : erreur sur cette ligne, le reste n’est pas relu à l’américaine', () => {
  const t = tabulaire(ROWS).replace('05/03/2026', '05/13/2026');
  const r = analyserCollage(t, { annee: 2026 });
  assert.equal(r.ok, false);
  assert.ok(erreur(r, /mois supérieur à 12/));
});

test('H2 : export américain, échéance le 5 de chaque mois : lu mois/jour, signalé', () => {
  const t = ['Date\tCapital\tInterest\tInsurance\tPayment\tBalance', ...ROWS.map((x) => `${pad(x.m)}/05/${x.a}\t${x.capital}\t${x.interets}\t${x.assurance}\t${x.echeance}\t${x.crd}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.ok(avert(r, /mois\/jour/));
});

test('H3 : remplacer sans capital au 31/12 ni case 195 lisibles : les anciennes valeurs sont vidées', () => {
  const d = dossierVide(2026);
  d.emprunt.crdBanque = 99999; d.foyer.rembN1 = 8888;
  const r = analyserCollage(sansCRD(ROWS.filter((x) => x.a <= 2026)), { annee: 2026 });
  const p = propositions(r, d, 'remplacer');
  assert.deepEqual(p.filter((x) => !x.chemin.startsWith('emprunt.mois')).map((x) => [x.chemin, x.apres]), [['emprunt.crdBanque', null], ['foyer.rembN1', null]]);
});

test('H4 : tableau très large : refusé tout de suite, sans bloquer le navigateur', () => {
  const t = Array.from({ length: 300 }, (_, i) => `05/${pad((i % 12) + 1)}/${2020 + Math.floor(i / 12)}\t` + Array.from({ length: 28 }, (_, k) => fr(100 + i + k)).join('\t')).join('\n');
  const t0 = Date.now();
  const r = analyserCollage(t, { annee: 2026 });
  assert.ok(Date.now() - t0 < 2000);
  assert.ok(erreur(r, /colonnes de nombres/));
});

test('M1/M2 : résumé du prêt au-dessus et pieds de page « Page 2/5 » : ignorés, dits', () => {
  const lignesPdf = ROWS.map((x) => `${x.rang} 05/${pad(x.m)}/${x.a} ${fr(x.echeance)} ${fr(x.capital)} ${fr(x.interets)} ${fr(x.assurance)} ${fr(x.crd)}`);
  for (let k = 40; k < lignesPdf.length; k += 41) lignesPdf.splice(k, 0, 'Édité le 15/12/2026 – Page 2/5', 'N° Date Échéance Capital amorti Intérêts Assurance Capital restant dû');
  const t = ['Montant emprunté : 150 000,00 € Taux : 1,80 % Durée : 180 mois', 'N° Date Échéance Capital amorti Intérêts Assurance Capital restant dû', ...lignesPdf].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
});

test('M4 : « - » pour zéro dans une copie de PDF (différé partiel) : lu comme zéro', () => {
  const rows = ROWS.map((x) => (x.a === 2026 && x.m <= 3 ? { ...x } : x));
  const t = rows.map((x) => `05/${pad(x.m)}/${x.a} ${fr(x.echeance)} ${fr(x.capital)} ${fr(x.interets)} ${x.a === 2025 ? '-' : fr(x.assurance)} ${fr(x.crd)}`).join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
});

test('M5 : rang avant une date en lettres (« 33 sept. 2026 ») : le rang n’est pas pris pour le jour', () => {
  assert.deepEqual(jma('33 sept. 2026'), { j: null, m: 9, a: 2026 });
});

test('M7 : capital restant dû « avant échéance » : reconnu, 31/12 calculé après la dernière échéance', () => {
  const t = ['Date\tCapital\tIntérêts\tAssurance\tCapital dû avant échéance', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.capital)}\t${fr(x.interets)}\t${fr(x.assurance)}\t${fr(c2(x.crd + x.capital))}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.equal(r.crdFin, ROWS.filter((x) => x.a === 2026).at(-1).crd);
});

test('M8 : CSV à virgules (point décimal) et dates 2026/01/05', () => {
  const t = ['Date,Capital,Interets,Assurance,Restant du', ...ROWS.map((x) => `${x.a}/${pad(x.m)}/05,${x.capital.toFixed(2)},${x.interets.toFixed(2)},${x.assurance.toFixed(2)},${x.crd.toFixed(2)}`)].join('\n');
  verifierAnnee(analyserCollage(t, { annee: 2026 }), ROWS, 2026);
});

test('M10 : colonne de frais : dite, avec le total à saisir ailleurs', () => {
  const t = ['Date\tÉchéance\tCapital\tIntérêts\tAssurance\tFrais\tCapital restant dû', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.echeance + 2)}\t${fr(x.capital)}\t${fr(x.interets)}\t${fr(x.assurance)}\t2,00\t${fr(x.crd)}`)].join('\n');
  const r = analyserCollage(t, { annee: 2026 });
  verifierAnnee(r, ROWS, 2026);
  assert.ok(avert(r, /Frais compris.*24,00/));
});

test('L1 : prêt à échéance annuelle : pas de fausse alerte de mois manquants', () => {
  const rows = pret({ pas: 12, debut: { a: 2024, m: 6 }, mois: 120 });
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  verifierAnnee(r, rows, 2026);
  assert.equal(niveaux(r, 'avertissement').length, 0, niveaux(r, 'avertissement').join(' / '));
  assert.equal(r.rembN1, sommeAnnee(rows, 2027, 'capital'));
});

test('fin du prêt en cours d’année avec assurance fixe : pas de fausse invraisemblance', () => {
  const rows = pret({ debut: { a: 2016, m: 12 }, mois: 120 });
  const r = analyserCollage(tabulaire(rows), { annee: 2026 });
  verifierAnnee(r, rows, 2026);
});

// ---- Deuxième relecture
test('N1 : remboursement anticipé sur une ligne PDF à part (« 20/06/2026 Remboursement anticipé 10 000,00 € ») : jamais ignoré', () => {
  const k = ROWS.findIndex((x) => x.a === 2026 && x.m === 6);
  const l = ['Date Échéance Capital Intérêts Assurance', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a} ${fr(x.echeance)} ${fr(x.capital)} ${fr(x.interets)} ${fr(x.assurance)}`)];
  l.splice(k + 2, 0, '20/06/2026 Remboursement anticipé partiel 10 000,00 €');
  assert.equal(analyserCollage(l.join('\n'), { annee: 2026 }).ok, false);
});

test('N3 : ligne « Cumul au 31/12/2026 » datée : pas une échéance', () => {
  const t = tabulaire(ROWS).split('\n');
  const k = t.findIndex((x) => x.includes('05/12/2026'));
  const cum = (k2) => fr(ROWS.filter((x) => x.a === 2026).reduce((s, x) => s + x[k2], 0));
  t.splice(k + 1, 0, `\tCumul au 31/12/2026\t\t${cum('capital')} €\t${cum('interets')} €\t${cum('assurance')} €\t`);
  verifierAnnee(analyserCollage(t.join('\n'), { annee: 2026 }), ROWS, 2026);
});

test('F1 : assurance fixe en fin de prêt : pas de fausse invraisemblance', () => {
  const rows = pret({ debut: { a: 2016, m: 4 }, mois: 120, assurance: 45 });
  verifierAnnee(analyserCollage(tabulaire(rows), { annee: 2026 }), rows, 2026);
});

test('F2 : colonne de rang titrée « Période » : les titres ne sont pas décalés', () => {
  const t = ['Période\tDate\tÉchéance\tCapital\tIntérêts\tAssurance\tCapital restant dû', ...ROWS.map((x) => `${x.rang}\t05/${pad(x.m)}/${x.a}\t${fr(x.echeance)}\t${fr(x.capital)}\t${fr(x.interets)}\t${fr(x.assurance)}\t${fr(x.crd)}`)].join('\n');
  verifierAnnee(analyserCollage(t, { annee: 2026 }), ROWS, 2026);
});

test('F3 : titres PDF « Date échéance » et « Capital restant dû après échéance » : lus d’après les titres', () => {
  for (const h of ['N° Date échéance Échéance Capital Intérêts Assurance Capital restant dû', 'N° Date Échéance Capital Intérêts Assurance Capital restant dû après échéance']) {
    const t = [h, ...ROWS.map((x) => `${x.rang} 05/${pad(x.m)}/${x.a} ${fr(x.echeance)} ${fr(x.capital)} ${fr(x.interets)} ${fr(x.assurance)} ${fr(x.crd)}`)].join('\n');
    const r = analyserCollage(t, { annee: 2026 });
    verifierAnnee(r, ROWS, 2026);
    assert.equal(r.sourceRoles, 'entetes', h);
    assert.equal(niveaux(r, 'avertissement').length, 0, niveaux(r, 'avertissement').join(' / '));
  }
});

test('F5 : colonne titrée « Intérêts + assurance » renommée « Intérêts » par l’utilisateur : toujours refusée', () => {
  const t = ['Date\tCapital\tIntérêts + assurance\tCapital restant dû', ...ROWS.map((x) => `05/${pad(x.m)}/${x.a}\t${fr(x.capital)}\t${fr(x.interets + x.assurance)}\t${fr(x.crd)}`)].join('\n');
  assert.equal(analyserCollage(t, { annee: 2026, roles: ['capital', 'interets', 'crd'] }).ok, false);
});
