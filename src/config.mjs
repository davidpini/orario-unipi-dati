export const BASE = 'https://unipi.prod.up.cineca.it/api';
export const CLIENTE = '628de8b9b63679f193b87046';
// Questo calendario non ha filtri: restituisce gli impegni di tutto l'ateneo.
export const CALENDARIO_ATENEO = '6376397c87bf5b1a52208ca6';
export const INCLUDI_DOCENTI = true;
export const SOGLIA_SPARITE = 0.2;
export const MINIMO_PER_SOGLIA = 20;
export const ATTESA_SECONDO_CONTROLLO = 180_000;
export const PAUSA_TRA_RICHIESTE = 1_000;
export const GIORNI = { ora: 14, notte: 42, semestre: 140 };
export const GIORNI_DA_CONSERVARE = 7;
export const GIORNI_CORSO_INATTIVO = 400;

export const POLI = [
  { id: 'benedettine', nome: 'Benedettine', calendario: '63247fadac73c806bfa2e09a' },
  { id: 'boileau-curini', nome: 'Boileau e Curini', calendario: '6501c860675557007eb417c0' },
  { id: 'carmignani', nome: 'Carmignani', calendario: '63247758e3772a0690e3b9f3' },
  { id: 'economia', nome: 'Economia', calendario: '6501c7315640d3007d1012b9' },
  { id: 'fibonacci', nome: 'Fibonacci', calendario: '63223a029f080a0aab032afc' },
  { id: 'guidotti', nome: 'Guidotti', calendario: '64ff310b0c7dac007d24cdc3' },
  { id: 'ingegneria-a', nome: 'Ingegneria, Polo A', calendario: '6501cd77675557007eb41821' },
  { id: 'ingegneria-b', nome: 'Ingegneria, Polo B', calendario: '6501cd457673860078e02a48' },
  { id: 'ingegneria-c', nome: 'Ingegneria, Polo C', calendario: '6501c97d7baed20078e4d819' },
  { id: 'nobili', nome: 'Nobili', calendario: '64ff316f3f77cd0078076002' },
  { id: 'piagge', nome: 'Piagge', calendario: '631e682b617f10007c563735' },
  { id: 'porta-nuova', nome: 'Porta Nuova', calendario: '63247c2237746802ea1c1cae' },
  { id: 'ricci', nome: 'Ricci', calendario: '64ff2e89dd600900782c3cc3' },
  { id: 'san-rossore', nome: 'San Rossore', calendario: '63247d5f75616d04046a0779' },
  { id: 'sapienza', nome: 'Sapienza', calendario: '63247af9ac73c806bfa2def2' },
  { id: 'vitale', nome: 'Vitale', calendario: '6501cdd3fb98af007db6d618' },
];
