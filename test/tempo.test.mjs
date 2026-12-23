import test from 'node:test';
import assert from 'node:assert/strict';
import { aggiungiGiorni, festivo, giornoDi, inizioGiorno, lunediDi } from '../src/tempo.mjs';

test('la mezzanotte di Roma segue l\'ora solare e quella legale', () => {
  assert.equal(inizioGiorno('2026-11-24').toISOString(), '2026-11-23T23:00:00.000Z');
  assert.equal(inizioGiorno('2026-07-01').toISOString(), '2026-06-30T22:00:00.000Z');
  assert.equal(inizioGiorno('2027-03-28').toISOString(), '2027-03-27T23:00:00.000Z');
  assert.equal(inizioGiorno('2027-03-29').toISOString(), '2027-03-28T22:00:00.000Z');
});
test('giorni e settimane', () => {
  assert.equal(giornoDi('2026-11-23T23:30:00Z'), '2026-11-24');
  assert.equal(aggiungiGiorni('2026-12-31', 1), '2027-01-01');
  assert.equal(lunediDi('2026-11-29'), '2026-11-23');
  assert.equal(lunediDi('2026-11-23'), '2026-11-23');
});
test('festivi, Pasquetta e patrono compresi', () => {
  for (const g of ['2026-12-25', '2027-03-29', '2027-06-17', '2026-11-29']) assert.ok(festivo(g), g);
  assert.ok(!festivo('2026-11-24'));
});
