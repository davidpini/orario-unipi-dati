import test from 'node:test';
import assert from 'node:assert/strict';
import { gruppoLeggibile, leggibile, nomeCorso, nomePersona, slug } from '../src/testo.mjs';

test('titoli leggibili', () => {
  assert.equal(leggibile('ANALISI MATEMATICA II'), 'Analisi matematica II');
  assert.equal(leggibile("FONDAMENTI DELL'INFORMATICA"), "Fondamenti dell'informatica");
  assert.equal(leggibile("STORIA DELL'UNIVERSITÀ"), "Storia dell'università");
  assert.equal(leggibile('AI - Artificial Intelligence'), 'AI - Artificial Intelligence');
  assert.equal(leggibile("CHIMICA PER L'INDUSTRIA E L'AMBIENTE"), "Chimica per l'industria e l'ambiente");
  assert.equal(leggibile("CITTA' E COMUNITA'"), 'Città e comunità');
  assert.equal(leggibile('ALGEBRA A'), 'Algebra A');
  assert.equal(nomeCorso('DIETISTICA (ABILITANTE ALLA PROFESSIONE SANITARIA DI DIETISTA)'), 'Dietistica');
  assert.equal(leggibile(undefined), '');
});
test('gruppi', () => {
  assert.equal(gruppoLeggibile('CORSO A'), 'Corso A');
  assert.equal(gruppoLeggibile('A-K'), 'A-K');
  assert.equal(gruppoLeggibile('PISA '), 'Pisa');
  assert.equal(gruppoLeggibile('Matricole pari'), 'Matricole pari');
  assert.equal(gruppoLeggibile(null), null);
});
test('persone e slug', () => {
  assert.equal(nomePersona("ADA DELL'ESEMPIO"), "Ada Dell'Esempio");
  assert.equal(slug("Scienze dell'antichità L"), 'scienze-dell-antichita-l');
});
