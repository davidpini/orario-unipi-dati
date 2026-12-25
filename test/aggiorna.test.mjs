import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { aggiorna } from '../src/aggiorna.mjs';
import { storico } from '../src/storico.mjs';
import { analisiC } from './dati/campione.mjs';

const ADESSO = Date.parse('2026-11-23T05:00:00Z');
const lezione = (n, extra = {}) => ({ ...analisiC, id: `l${n}`, eventoId: `e${n}`, dataInizio: '2026-11-24T10:00:00.000Z', dataFine: '2026-11-24T12:00:00.000Z', ...extra });
const trenta = () => Array.from({ length: 30 }, (_, n) => lezione(n));
const D3 = analisiC.aule[0];
const finto = (perGiorno) => {
  const chiamate = [];
  return { chiamate, impegniDelGiorno: async (g) => { chiamate.push(g); return perGiorno(g, chiamate.filter((x) => x === g).length); },
    poli: async () => [{ id: 'fibonacci', nome: 'Fibonacci', indirizzo: '', posizione: null, aule: [{ id: D3.id, nome: 'Fib D3', posti: 182 }] }] };
};
const martedi = (lista) => (g, n) => (g === '2026-11-24' ? (typeof lista === 'function' ? lista(n) : lista) : []);
const leggi = async (d, f) => JSON.parse(await readFile(join(d, f), 'utf8'));
const cartella = () => mkdtemp(join(tmpdir(), 'orario-'));
const esegui = (d, cineca, extra = {}) => aggiorna({ cartella: d, cineca, adesso: ADESSO, attesa: 0, registro: () => {}, ...extra });

test('prima esecuzione: scrive tutto e non segnala cambi', async () => {
  const d = await cartella();
  const c = finto(martedi(trenta()));
  const r = await esegui(d, c);
  assert.deepEqual(r.cambi, []);
  assert.equal(c.chiamate.length, 12); // due settimane senza domeniche
  assert.equal((await leggi(d, 'corsi/informatica-l-1.json')).lezioni.length, 30);
  assert.equal((await leggi(d, 'poli/fibonacci/2026-11-24.json')).aule[0].occupata.length, 1);
  assert.equal((await leggi(d, 'stato.json')).aggiornato, new Date(ADESSO).toISOString());
  assert.deepEqual((await leggi(d, 'ricerca.json')).aule, [{ nome: 'Fib D3', file: ['informatica-l-1'] }]);
});
test('lezione tolta: confermata solo dal secondo controllo', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  const falso = await esegui(d, finto(martedi((n) => (n === 1 ? trenta().slice(1) : trenta()))));
  assert.deepEqual(falso.cambi, []);
  const vero = await esegui(d, finto(martedi(trenta().slice(1))));
  assert.deepEqual(vero.cambi.map((c) => [c.id, c.tipo]), [['l0', 'tolta']]);
});
test('lo stato ricorda gli ultimi aggiornamenti completi', async () => {
  const d = await cartella();
  const c = finto((g) => (g === '2026-11-24' ? trenta() : []));
  await esegui(d, c, { modo: 'semestre' });
  await esegui(d, c, { adesso: ADESSO + 3600e3 });
  const primo = new Date(ADESSO).toISOString();
  assert.deepEqual((await leggi(d, 'stato.json')).completi, { notte: primo, semestre: primo });
  await esegui(d, c, { modo: 'notte', adesso: ADESSO + 7200e3 });
  assert.deepEqual((await leggi(d, 'stato.json')).completi, { notte: new Date(ADESSO + 7200e3).toISOString(), semestre: primo });
});
test('cambio di aula e di giorno', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  const aula = { ...D3, id: 'x', descrizione: 'Fib C1' };
  const spostata = lezione(1, { dataInizio: '2026-11-26T10:00:00.000Z', dataFine: '2026-11-26T12:00:00.000Z' });
  const r = await esegui(d, finto((g) => ({ '2026-11-24': [lezione(0, { aule: [aula] }), ...trenta().slice(2)], '2026-11-26': [spostata] }[g] ?? [])));
  assert.deepEqual(r.cambi.map((c) => [c.id, c.tipo]), [['l0', 'aula'], ['l1', 'orario']]);
  assert.deepEqual(r.cambi[0].dopo.aule, ['Fib C1']);
});
test('lezione ricreata con un altro ID alla stessa ora: nessun cambio', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  const r = await esegui(d, finto(martedi([lezione(0, { id: 'nuovo' }), ...trenta().slice(1)])));
  assert.deepEqual(r.cambi, []);
});
test('risposta vuota o quasi: errore e file precedenti intatti', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  const prima = await readFile(join(d, 'stato.json'), 'utf8');
  await assert.rejects(esegui(d, finto(() => []), { adesso: ADESSO + 1000 }), /Non pubblico/);
  await assert.rejects(esegui(d, finto(martedi(trenta().slice(10))), { adesso: ADESSO + 1000 }), /Non pubblico/);
  assert.equal(await readFile(join(d, 'stato.json'), 'utf8'), prima);
});
test('storico: aggiunge i corsi al catalogo, visti l\'ultimo giorno con lezioni, senza toccare gli orari', async () => {
  const d = await cartella();
  await esegui(d, finto(() => []));
  await storico({ cartella: d, da: '2026-10-05', a: '2026-10-11', adesso: ADESSO, registro: () => {},
    cineca: finto((g) => (g === '2026-10-06' ? [lezione(1, { dataInizio: '2026-10-06T10:00:00.000Z', dataFine: '2026-10-06T12:00:00.000Z' })] : [])) });
  const [c] = (await leggi(d, 'catalogo.json')).corsi;
  assert.deepEqual([c.id, c.anni[0].attivo, c.anni[0].visto], ['informatica-l', false, '2026-10-06']);
  assert.deepEqual((await leggi(d, 'corsi/informatica-l-1.json')).lezioni, []);
  await esegui(d, finto(() => []));
  assert.equal((await leggi(d, 'catalogo.json')).corsi.length, 1);
});
test('una lezione tolta che ricompare non è più segnalata', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  await esegui(d, finto(martedi(trenta().slice(1))));
  assert.equal((await leggi(d, 'cambi.json')).length, 1);
  await esegui(d, finto(martedi(trenta())));
  assert.equal((await leggi(d, 'cambi.json')).length, 0);
});
test('la lezione tolta resta visibile nel file del corso', async () => {
  const d = await cartella();
  const gemella = lezione(99, { eventoId: 'e0', dataInizio: '2026-11-25T10:00:00.000Z', dataFine: '2026-11-25T12:00:00.000Z' });
  const con = (m) => (g) => ({ '2026-11-24': m, '2026-11-25': [gemella] }[g] ?? []);
  await esegui(d, finto(con(trenta())));
  await esegui(d, finto(con(trenta().slice(1))));
  const f = await leggi(d, 'corsi/informatica-l-1.json');
  assert.deepEqual(f.cambi.map((c) => c.nome), ['Analisi matematica']);
});
test('un calendario per materia; se la materia sparisce resta vuoto e lo dice', async () => {
  const d = await cartella();
  await esegui(d, finto(martedi(trenta())));
  const [m] = (await leggi(d, 'corsi/informatica-l-1.json')).materie;
  const percorso = join(d, 'calendari', 'informatica-l-1', `${m.id}.ics`);
  const ics = await readFile(percorso, 'utf8');
  assert.equal(ics.split('BEGIN:VEVENT').length - 1, 30);
  assert.match(ics, /X-WR-CALNAME:Analisi matematica \(Corso C\)/);

  await esegui(d, finto(() => []), { modo: 'ora', adesso: ADESSO + 9 * 86400e3 });
  const vuoto = await readFile(percorso, 'utf8');
  assert.equal(vuoto.split('BEGIN:VEVENT').length - 1, 0);
  assert.match(vuoto, /X-WR-CALNAME:Analisi matematica \(Corso C\)\\, non più in orario/);
});
