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
  assert.equal(r.verdict, 'reel-oblige');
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
  assert.equal(simuler({ ...e, type: 'longue', recettes: 83601 }).verdict, 'reel-oblige');
  assert.equal(simuler({ ...e, type: 'nonclasse', recettes: 15001 }).verdict, 'reel-oblige');
});
