// Tableau de prêt : une échéance qui ne tombe pas juste est décrite (date, montants, écart), et dit si elle compte pour l'année.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyserCollage } from '../js/emprunt-collage.js';

test('Échéance fausse : date, montants et écart ; hors de l\'année = simple information', () => {
  let r = 130837.11;
  const L = ['Date;Échéance;Capital;Intérêts;Capital restant dû'], f = (n) => n.toFixed(2).replace('.', ',');
  const lig = (d, c, i, extra = 0) => { r = Math.round((r - c) * 100) / 100; L.push(`${d};${f(c + i + extra)};${f(c)};${f(i)};${f(r)}`); };
  lig('05/12/2025', 500, 130, 5.6);
  for (let m = 1; m <= 12; m++) { const i = Math.round(r * 0.001 * 100) / 100; lig(`05/${String(m).padStart(2, '0')}/2026`, Math.round((624.4 - i) * 100) / 100, i, m === 6 ? 2 : 0); }
  const a = analyserCollage(L.join('\n'), { annee: 2026, crdAttendu: 130337.11, crdRepris: 130337.11, liasse: true });
  const dans = a.constats.find((c) => c.texte.startsWith('Échéance du 05/06/2026')), hors = a.constats.find((c) => c.texte.startsWith('Échéance du 05/12/2025'));
  assert.equal(dans.niveau, 'avertissement');
  assert.match(dans.texte, /626,40\s€.*624,40\s€.*écart de 2,00\s€/);
  assert.equal(hors.niveau, 'info');
  assert.match(hors.texte, /écart de 5,60\s€.*pas en 2026 : aucun effet sur votre déclaration/);
});

test('titre de colonne montré : sans le nom ni la civilité venus d\'une autre ligne', async () => {
  const { titreLisible } = await import('../js/emprunt-collage.js');
  assert.equal(titreLisible('Madame Montant'), 'Montant');
  assert.equal(titreLisible('DUPONT CLAIRE Capital'), 'Capital');
  assert.equal(titreLisible('Intérêts'), 'Intérêts');
  assert.equal(titreLisible('capital restant dû'), 'Capital restant dû');
  assert.equal(titreLisible('Monsieur Martin'), '');
  assert.equal(titreLisible(''), '');
  assert.equal(titreLisible('Madame Montant de l’échéance hors assurance et frais de dossier compris'), 'Montant de l’échéance hors assurance et…');
});
