import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarioMateria, calendarioSparito, nomeCalendario } from '../src/calendario.mjs';

const AGGIORNATO = '2027-03-03T07:10:00.000Z';
const materia = { id: '724aa-analisi-matematica-corso-b', nome: 'Analisi matematica', gruppo: 'Corso B', percorsi: [], eventi: ['e1'] };
const file = {
  corso: 'informatica-l', nome: 'Informatica', tipo: 'Laurea', anno: 1,
  materie: [materia, { id: 'altra', nome: 'Algebra lineare', gruppo: null, percorsi: [], eventi: [] }],
  lezioni: [
    { id: 'l1', materie: [materia.id], inizio: '2027-03-03T08:00:00.000Z', fine: '2027-03-03T10:00:00.000Z', tipo: 'Lezione', aule: ['Fib D2'], docenti: ['Mario Rossi', 'Anna Bianchi'] },
    { id: 'l2', materie: [materia.id, 'altra'], inizio: '2027-03-04T13:00:00.000Z', fine: '2027-03-04T15:00:00.000Z', tipo: 'Laboratorio', aule: [], docenti: [] },
    { id: 'l3', materie: ['altra'], inizio: '2027-03-05T08:00:00.000Z', fine: '2027-03-05T10:00:00.000Z', tipo: 'Lezione', aule: ['Fib A'], docenti: [] },
  ],
  cambi: [],
};
const righe = (ics) => ics.replace(/\r\n[ \t]/g, '').split('\r\n');
const eventi = (ics) => ics.split('BEGIN:VEVENT').slice(1).map((e) => righe(`BEGIN:VEVENT${e}`));

test('un calendario per materia, con le sole sue lezioni', () => {
  const ics = calendarioMateria(file, materia, AGGIORNATO);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  const r = righe(ics);
  assert.ok(r.includes('X-WR-CALNAME:Analisi matematica (Corso B)'));
  assert.ok(r.includes('REFRESH-INTERVAL;VALUE=DURATION:PT1H'));
  assert.ok(r.includes('X-PUBLISHED-TTL:PT1H'));
  const [primo, secondo, ...altri] = eventi(ics);
  assert.equal(altri.length, 0);
  assert.ok(primo.includes('UID:l1-724aa-analisi-matematica-corso-b@orario-unipi'));
  assert.ok(primo.includes('DTSTART:20270303T080000Z'));
  assert.ok(primo.includes('DTEND:20270303T100000Z'));
  assert.ok(primo.includes('DTSTAMP:20270303T071000Z'));
  assert.ok(primo.includes('SUMMARY:Analisi matematica'));
  assert.ok(primo.includes('LOCATION:Fib D2'));
  assert.ok(primo.includes('DESCRIPTION:Docenti: Mario Rossi\\, Anna Bianchi\\n\\nOrario non ufficiale\\, aggiornato il 3 marzo alle 8:10. Per i cambi apri Orario Unipi.'));
  // Il tipo si scrive solo se non è una lezione; senza aule niente luogo.
  assert.ok(secondo.includes('SUMMARY:Analisi matematica (Laboratorio)'));
  assert.ok(!secondo.some((x) => x.startsWith('LOCATION')));
  assert.ok(secondo.includes('DESCRIPTION:Orario non ufficiale\\, aggiornato il 3 marzo alle 8:10. Per i cambi apri Orario Unipi.'));
});

test('le righe lunghe si spezzano a 75 byte senza rompere le lettere accentate', () => {
  const lunga = { ...materia, nome: 'Attività formative è più lunghe '.repeat(5).trim() };
  const ics = calendarioMateria({ ...file, materie: [lunga], lezioni: [{ ...file.lezioni[0], materie: [lunga.id] }] }, lunga, AGGIORNATO);
  for (const r of ics.split('\r\n')) assert.ok(Buffer.byteLength(r) <= 75, r);
  assert.ok(righe(ics).includes(`X-WR-CALNAME:${lunga.nome} (Corso B)`));
});

test('i caratteri speciali si proteggono', () => {
  const strana = { ...materia, nome: 'Fisica; parte 1, 2\\3', gruppo: null };
  const ics = calendarioMateria({ ...file, materie: [strana], lezioni: [] }, strana, AGGIORNATO);
  assert.ok(righe(ics).includes('X-WR-CALNAME:Fisica\\; parte 1\\, 2\\\\3'));
});

test('il nome del calendario si rilegge dal file', () => {
  assert.equal(nomeCalendario(calendarioMateria(file, materia, AGGIORNATO)), 'Analisi matematica (Corso B)');
  assert.equal(nomeCalendario('niente'), null);
});

test('una materia sparita: calendario vuoto che lo dice', () => {
  const ics = calendarioSparito('Analisi matematica (Corso B)', AGGIORNATO);
  const r = righe(ics);
  assert.ok(r.includes('X-WR-CALNAME:Analisi matematica (Corso B)\\, non più in orario'));
  assert.ok(r.some((x) => x.startsWith('X-WR-CALDESC:Questa materia non è più nell\'orario pubblicato')));
  assert.equal(eventi(ics).length, 0);
  // Rigenerato, non si allunga il nome.
  assert.equal(nomeCalendario(calendarioSparito(nomeCalendario(ics), AGGIORNATO)), 'Analisi matematica (Corso B), non più in orario');
});
