import test from 'node:test';
import assert from 'node:assert/strict';
import { riduci } from '../src/riduci.mjs';
import { unisciCatalogo } from '../src/catalogo.mjs';
import { costruisciCatalogo, costruisciCorsi, costruisciPolo, costruisciRicerca } from '../src/costruisci.mjs';
import { analisiC, esame, laboratorio, terzoAnno } from './dati/campione.mjs';

test('riduce un impegno reale', () => {
  const l = riduci(analisiC);
  assert.equal(l.nome, 'Analisi matematica');
  assert.deepEqual(l.aule, [{ id: '62bef847e0ac3f03bb4d6628', nome: 'Fib D3' }]);
  assert.deepEqual(l.docenti, ['Mario Rossi']);
  assert.deepEqual(l.corsi, [{ corso: 'informatica-l', nome: 'Informatica', tipo: 'Laurea', anno: 1, materia: 'Analisi matematica', codice: '724AA', percorso: null, gruppo: 'Corso C' }]);
  assert.deepEqual(riduci(analisiC, { docenti: false }).docenti, []);
});
test('un esame senza corso occupa l\'aula ma non entra negli orari', () => {
  assert.deepEqual(riduci(esame).corsi, []);
});
test('un impegno senza date è un errore, non un buco silenzioso', () => {
  assert.throws(() => riduci({ id: 'x' }), /campi obbligatori/);
});
test('una lezione condivisa compare in tutti gli anni', () => {
  const c = costruisciCorsi([laboratorio, analisiC].map((x) => riduci(x)));
  assert.deepEqual(Object.keys(c).sort(), ['informatica-l-1', 'informatica-l-2']);
  assert.equal(c['informatica-l-1'].lezioni.length, 2);
  assert.equal(c['informatica-l-2'].lezioni.length, 1);
});
test('una lezione senza anno non va persa: finisce tra le materie senza anno del corso', () => {
  const d = analisiC.evento.dettagliDidattici[0];
  const senza = { ...analisiC, evento: { dettagliDidattici: [{ ...d, annoCorso: undefined }] } };
  const c = costruisciCorsi([senza, laboratorio].map((x) => riduci(x)));
  assert.equal(c['informatica-l-0'].lezioni.length, 1);
  const [voce] = costruisciCatalogo(c, []).corsi;
  assert.equal(voce.senzaAnno, true);
  assert.deepEqual(voce.anni.map((a) => a.anno), [1, 2]);
});
test('vecchio e nuovo ordinamento diventano un corso solo, con i gruppi per anno', () => {
  const cat = costruisciCatalogo(costruisciCorsi([laboratorio, analisiC, terzoAnno].map((x) => riduci(x))), []);
  assert.equal(cat.corsi.length, 1);
  assert.deepEqual(cat.corsi[0].anni.map((a) => a.anno), [1, 2, 3]);
  assert.deepEqual(cat.corsi[0].anni[0].gruppi, ['Corso C']);
  assert.deepEqual(cat.corsi[0].anni[2].gruppi, []);
});
test('un corso senza lezioni pubblicate resta in elenco, poi scade', () => {
  const con = (x) => costruisciCatalogo(costruisciCorsi(x.map((y) => riduci(y))), []);
  const prima = unisciCatalogo(null, con([laboratorio, analisiC, terzoAnno]), '2026-11-24');
  const dopo = unisciCatalogo(prima, con([laboratorio]), '2027-01-10');
  assert.deepEqual(dopo.corsi[0].anni.map((a) => [a.anno, a.attivo, a.visto]), [[1, true, '2027-01-10'], [2, true, '2027-01-10'], [3, false, '2026-11-24']]);
  const vuoto = unisciCatalogo(prima, con([]), '2027-01-10');
  assert.equal(vuoto.corsi[0].anni[0].attivo, false);
  assert.deepEqual(vuoto.corsi[0].anni[0].gruppi, ['Corso C']);
  assert.deepEqual(unisciCatalogo(prima, con([]), '2028-02-01').corsi, []);
});
const polo = { id: 'p', aule: [{ id: '62bef846e0ac3f03bb4d65d9', nome: 'Fib D1', posti: 137 }, { id: 'altra', nome: 'Fib A', posti: 217 }] };
test('anche gli esami occupano le aule e le fasce contigue si uniscono', () => {
  const seguito = { ...esame, id: 'dopo', dataInizio: esame.dataFine, dataFine: '2026-11-24T11:00:00.000Z' };
  const f = costruisciPolo(polo, '2026-11-24', [seguito, esame].map((x) => riduci(x)));
  assert.equal(f.chiuso, false);
  assert.deepEqual(f.aule[0].occupata, [['2026-11-24T08:00:00.000Z', '2026-11-24T11:00:00.000Z']]);
  assert.deepEqual(f.aule[1].occupata, []);
});
test('a Natale e nei giorni senza impegni il polo risulta chiuso', () => {
  assert.equal(costruisciPolo(polo, '2026-12-25', [riduci(esame)]).chiuso, true);
  assert.equal(costruisciPolo(polo, '2026-12-28', []).chiuso, true);
});
test('la ricerca sa in quali file cercare materie, docenti e aule', () => {
  const corsi = costruisciCorsi([laboratorio, analisiC, terzoAnno].map((x) => riduci(x)));
  const i = costruisciRicerca(corsi);
  const analisi = corsi['informatica-l-1'].materie.find((m) => m.nome === 'Analisi matematica');
  assert.ok(i.materie.some((m) => m.file === 'informatica-l-1' && m.id === analisi.id && m.nome === 'Analisi matematica' && m.gruppo === 'Corso C'));
  assert.equal(i.materie.length, Object.values(corsi).flatMap((f) => f.materie).length);
  assert.deepEqual(i.docenti.find((d) => d.nome === 'Mario Rossi').file, ['informatica-l-1', 'informatica-l-3']);
  assert.deepEqual(i.aule.find((a) => a.nome === 'Fib D3').file, ['informatica-l-1', 'informatica-l-3']);
  assert.deepEqual(i.docenti.map((d) => d.nome), [...i.docenti.map((d) => d.nome)].sort((a, b) => a.localeCompare(b, 'it')));
});
