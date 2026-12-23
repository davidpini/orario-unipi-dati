import test from 'node:test';
import assert from 'node:assert/strict';
import { scegliModo } from '../src/scegli.mjs';

const ORA = Date.parse('2027-03-03T10:07:00Z');
const fa = (minuti) => new Date(ORA - minuti * 60e3).toISOString();
const stato = (agg, notte = 60, semestre = 60) => ({ aggiornato: fa(agg), completi: { notte: fa(notte), semestre: fa(semestre) } });

test('dati recenti: non si fa nulla', () => assert.equal(scegliModo(stato(20), ORA), 'niente'));
test('dopo 50 minuti si aggiorna', () => {
  assert.equal(scegliModo(stato(49), ORA), 'niente');
  assert.equal(scegliModo(stato(50), ORA), 'ora');
});
test('una notte saltata si recupera di giorno, anche con dati recenti', () => {
  assert.equal(scegliModo(stato(20, 23 * 60), ORA), 'notte');
});
test('il semestre si rifà ogni settimana', () => {
  assert.equal(scegliModo(stato(20, 60, 7 * 24 * 60), ORA), 'semestre');
});
test('senza stato, o con uno stato vecchio formato, si rifà tutto', () => {
  assert.equal(scegliModo(null, ORA), 'semestre');
  assert.equal(scegliModo({ aggiornato: fa(5) }, ORA), 'semestre');
});
