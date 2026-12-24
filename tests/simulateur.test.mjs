import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simuler, BAREME } from '../js/simulateur.js';

test('micro-BIC plus avantageux quand les charges sont faibles', () => {
  const r = simuler({ type: 'longue', recettes: 9600, charges: 500, interets: 0, prix: 0, meubles: 0, autresRevenus: 30000, tmi: 0.3 });
  assert.equal(r.baseMicro, 4800);
  assert.equal(r.verdict, 'micro');
});

test('réel plus avantageux avec emprunt et amortissement', () => {
  const r = simuler({ type: 'longue', recettes: 9600, charges: 2400, interets: 1500, prix: 200000, meubles: 5000, autresRevenus: 30000, tmi: 0.3 });
  // amortissement : 200000 × 0,85 / 30 + 5000 / 7 = 5667 + 714 = 6381 ; avant amortissement 5700 → base réelle 0
  assert.equal(r.amortAnnuel, 6381);
  assert.equal(r.baseReel, 0);
  assert.equal(r.amortReporte, 681);
  assert.equal(r.verdict, 'reel');
  assert.equal(r.impotMicro, Math.round(4800 * (0.3 + BAREME.prelevementsSociaux)));
});

test('réel obligatoire au-dessus du plafond (meublé de tourisme non classé)', () => {
  const r = simuler({ type: 'nonclasse', recettes: 16000, charges: 0, interets: 0, prix: 0, meubles: 0, autresRevenus: 40000, tmi: 0.11 });
  assert.equal(r.microPossible, false);
  assert.equal(r.verdict, 'plafond');
});

test('alerte LMP au-delà de 23 000 € et des autres revenus', () => {
  const r = simuler({ type: 'longue', recettes: 30000, charges: 0, interets: 0, prix: 0, meubles: 0, autresRevenus: 20000, tmi: 0.3 });
  assert.equal(r.verdict, 'lmp');
});

test('saisies absurdes neutralisées', () => {
  const r = simuler({ type: '__proto__', recettes: -5, charges: NaN, interets: Infinity, prix: 1e30, meubles: 'x', autresRevenus: undefined, tmi: 9 });
  assert.equal(r.recettes, 0);
  assert.equal(r.tmi, 0.3);
  assert.ok(Number.isFinite(r.amortAnnuel));
});

test('seuil du micro-BIC des revenus 2026 : 83 600 €, 15 000 € en meublé de tourisme non classé', () => {
  const e = { charges: 0, interets: 0, prix: 0, meubles: 0, autresRevenus: 200000, tmi: 0.3 };
  assert.equal(simuler({ ...e, type: 'longue', recettes: 80000 }).microPossible, true);
  assert.equal(simuler({ ...e, type: 'longue', recettes: 83601 }).verdict, 'plafond');
  assert.equal(simuler({ ...e, type: 'nonclasse', recettes: 15001 }).verdict, 'plafond');
});

test('courte durée au-delà de 23 000 € : cotisations sociales, même sans être loueur professionnel', () => {
  const e = { charges: 6000, interets: 0, prix: 400000, meubles: 0, autresRevenus: 90000, tmi: 0.3 };
  assert.equal(simuler({ ...e, type: 'classe', recettes: 23001 }).verdict, 'cotisations');
  assert.equal(simuler({ ...e, type: 'nonclasse', recettes: 30000 }).verdict, 'cotisations');
  assert.equal(simuler({ ...e, type: 'classe', recettes: 23000 }).verdict, 'reel');
  assert.equal(simuler({ ...e, type: 'longue', recettes: 30000 }).verdict, 'reel');
  assert.equal(simuler({ ...e, type: 'classe', recettes: 95000 }).verdict, 'lmp');
});

test('un gain de quelques euros ne fait pas conseiller le réel ; abattement du micro d\'au moins 305 €', () => {
  const r = simuler({ type: 'longue', recettes: 9600, charges: 4900, interets: 0, prix: 0, meubles: 0, autresRevenus: 30000, tmi: 0.3 });
  assert.equal(r.ecart, 49);
  assert.equal(r.verdict, 'proche');
  assert.equal(simuler({ type: 'longue', recettes: 500, tmi: 0.3 }).baseMicro, 195);
  assert.equal(simuler({ type: 'longue', recettes: 200, tmi: 0.3 }).baseMicro, 0);
});

test('budget 2027 : effet de la limite votée (2,5 % et 10 000 € ; tourisme 1,5 % et 5 000 €)', () => {
  const e = { recettes: 20000, charges: 2000, interets: 0, prix: 200000, meubles: 0, autresRevenus: 90000, tmi: 0.3 };
  // bâti 170 000 ; limite 4 250 → base 13 750 au lieu de 12 333
  assert.equal(simuler({ ...e, type: 'longue' }).ecart2027, Math.round((10000 - 13750) * 0.486));
  // tourisme : 170 000 × 1,5 % = 2 550 → base 15 450
  assert.equal(simuler({ ...e, type: 'classe' }).ecart2027, Math.round((10000 - 15450) * 0.486));
});

test('4 000 simulations au hasard : jamais un conseil contraire aux chiffres', () => {
  let g = 42; const h = (n) => { g = (g * 1103515245 + 12345) % 2147483648; return (g / 2147483648) * n; };
  const vus = new Set();
  for (let i = 0; i < 4000; i++) {
    const e = { type: ['longue', 'classe', 'nonclasse'][Math.floor(h(3))], recettes: h(i % 4 ? 22000 : 120000), charges: h(9000), interets: h(6000), prix: h(400000), meubles: h(20000), autresRevenus: h(90000), tmi: [0, 0.11, 0.3, 0.41, 0.45][Math.floor(h(5))] };
    const r = simuler(e); vus.add(r.verdict);
    for (const [k, v] of Object.entries(r)) if (typeof v === 'number') assert.ok(Number.isFinite(v) && (v >= 0 || k.startsWith('ecart')), `${k} ${v} ${JSON.stringify(e)}`);
    assert.ok(r.baseReel <= Math.ceil(e.recettes) && r.baseMicro <= Math.ceil(e.recettes));
    assert.ok(r.ecart2027 <= r.ecart, 'la limite ne peut pas améliorer le réel');
    assert.ok(Math.abs(r.amortUtilise + r.amortReporte - r.amortAnnuel) <= 1);
    assert.ok(!(r.deficit > 0 && r.baseReel > 0));
    if (r.verdict === 'reel') assert.ok(r.impotReel < r.impotMicro && r.microPossible);
    if (r.verdict === 'micro') assert.ok(r.impotMicro <= r.impotReel && r.microPossible);
    if (r.verdict === 'plafond') assert.ok(!r.microPossible);
  }
  assert.deepEqual([...vus].sort(), ['cotisations', 'lmp', 'micro', 'plafond', 'proche', 'reel']);
});
