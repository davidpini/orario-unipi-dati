import test from 'node:test';
import assert from 'node:assert/strict';
import { POLI } from '../src/config.mjs';

// CINECA ha le coordinate solo del Fibonacci: per gli altri poli valgono quelle scritte qui.
test('ogni polo ha una posizione dentro Pisa', () => {
  for (const p of POLI) {
    const [lat, lng] = p.posizione ?? [];
    assert.ok(lat > 43.70 && lat < 43.73 && lng > 10.38 && lng < 10.42, `${p.id}: ${p.posizione}`);
  }
});
