// Risposte reali di CINECA del 24 novembre 2026, ridotte ai campi usati. Docenti inventati.
const corso = (codice, descrizione, tipo) => ({ codice, descrizione, tipoCorso: { codice: tipo, descrizione: tipo === 'L' ? 'Laurea' : 'Laurea Magistrale' } });
const comune = { codice: 'PDS0', descrizione: 'comune', flagComune: true };
const INF = corso('INFR-L', 'INFORMATICA', 'L');

export const laboratorio = {
  id: '6a47677d80487c001490f42a', eventoId: '69f027c2ee8212002de496bc', nome: 'LABORATORIO DI PROGRAMMAZIONE PARALLELA',
  dataInizio: '2026-11-24T08:00:00.000Z', dataFine: '2026-11-24T10:00:00.000Z', stato: 'P',
  tipoAttivita: { codice: 'LAB', descrizione: 'Laboratorio' },
  aule: [{ id: '62bef846e0ac3f03bb4d65e7', codice: 'FIB H-LAB', descrizione: 'Fib H-Lab' }],
  docenti: [{ nome: 'ADA', cognome: "DELL'ESEMPIO" }],
  evento: { _id: '69f027c2ee8212002de496bc', dettagliDidattici: [
    { annoCorso: 1, codiceAF: '0070A', nome: 'LABORATORIO DI PROGRAMMAZIONE PARALLELA', corso: INF, percorso: comune, partizione: null },
    { annoCorso: 2, codiceAF: '0070A', nome: 'LABORATORIO DI PROGRAMMAZIONE PARALLELA', corso: INF, percorso: comune, partizione: null },
  ] },
};
export const analisiC = {
  id: '6a476afd36bc520014d88340', eventoId: '69f027beee8212002de496a2', nome: 'ANALISI MATEMATICA',
  dataInizio: '2026-11-24T10:00:00.000Z', dataFine: '2026-11-24T12:00:00.000Z', stato: 'P',
  tipoAttivita: { codice: 'LEZ', descrizione: 'Lezione' },
  aule: [{ id: '62bef847e0ac3f03bb4d6628', codice: 'FIB D3', descrizione: 'Fib D3' }],
  docenti: [{ nome: 'MARIO', cognome: 'ROSSI' }],
  evento: { _id: '69f027beee8212002de496a2', dettagliDidattici: [
    { annoCorso: 1, codiceAF: '724AA', nome: 'ANALISI MATEMATICA', corso: INF, percorso: comune, partizione: { codice: 'GENERICO 2\\C', descrizione: 'CORSO C' } },
  ] },
};
export const esame = {
  id: '6ae8427cdc156400147c6260', eventoId: '6ae8427adc156400147c625f', nome: 'Esame farmacologia SMO',
  dataInizio: '2026-11-24T08:00:00.000Z', dataFine: '2026-11-24T10:00:00.000Z', stato: 'P',
  tipoAttivita: { codice: 'VAR', descrizione: 'Varie' },
  aule: [{ id: '62bef846e0ac3f03bb4d65d9', codice: 'FIB D1', descrizione: 'Fib D1' }],
  docenti: [], evento: { dettagliDidattici: [{ corso: {}, nome: 'Esame farmacologia SMO' }] },
};
/** Terzo anno con il codice del vecchio ordinamento. */
export const terzoAnno = {
  ...analisiC, id: 'terzo', eventoId: 'ev-terzo', nome: 'RETI',
  evento: { dettagliDidattici: [{ annoCorso: 3, codiceAF: '999AA', nome: 'RETI', corso: corso('INF-L', 'INFORMATICA', 'L'), percorso: comune, partizione: null }] },
};
