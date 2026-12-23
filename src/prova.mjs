// Verifica che da questa macchina CINECA risponda. Non scrive nulla.
import { impegniDelGiorno } from './cineca.mjs';
import { riduci } from './riduci.mjs';

const giorno = process.argv[2] ?? '2026-11-24';
const t = Date.now();
const x = await impegniDelGiorno(giorno);
console.log(`${giorno}: ${x.length} impegni in ${Date.now() - t} ms, esempio:`, riduci(x[0], { docenti: false }));
if (x.length < 100) throw new Error('Troppo pochi impegni per un giorno di lezione');
