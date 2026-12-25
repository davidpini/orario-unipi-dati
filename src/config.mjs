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
  { id: 'benedettine', nome: 'Benedettine', calendario: '63247fadac73c806bfa2e09a', posizione: [43.71362, 10.39393] },
  { id: 'boileau-curini', nome: 'Boileau e Curini', calendario: '6501c860675557007eb417c0', posizione: [43.71997, 10.39716] },
  { id: 'carmignani', nome: 'Carmignani', calendario: '63247758e3772a0690e3b9f3', posizione: [43.72011, 10.40114] },
  { id: 'economia', nome: 'Economia', calendario: '6501c7315640d3007d1012b9', posizione: [43.71117, 10.41043] },
  { id: 'fibonacci', nome: 'Fibonacci', calendario: '63223a029f080a0aab032afc', posizione: [43.72085, 10.40814] },
  { id: 'guidotti', nome: 'Guidotti', calendario: '64ff310b0c7dac007d24cdc3', posizione: [43.7171, 10.39307] },
  { id: 'ingegneria-a', nome: 'Ingegneria, Polo A', calendario: '6501cd77675557007eb41821', posizione: [43.72125, 10.38994] },
  { id: 'ingegneria-b', nome: 'Ingegneria, Polo B', calendario: '6501cd457673860078e02a48', posizione: [43.72219, 10.38913] },
  { id: 'ingegneria-c', nome: 'Ingegneria, Polo C', calendario: '6501c97d7baed20078e4d819', posizione: [43.72166, 10.3891] },
  { id: 'nobili', nome: 'Nobili', calendario: '64ff316f3f77cd0078076002', posizione: [43.7181, 10.3967] },
  { id: 'piagge', nome: 'Piagge', calendario: '631e682b617f10007c563735', posizione: [43.71055, 10.41202] },
  { id: 'porta-nuova', nome: 'Porta Nuova', calendario: '63247c2237746802ea1c1cae', posizione: [43.7259, 10.3915] },
  { id: 'ricci', nome: 'Ricci', calendario: '64ff2e89dd600900782c3cc3', posizione: [43.71768, 10.39695] },
  { id: 'san-rossore', nome: 'San Rossore', calendario: '63247d5f75616d04046a0779', posizione: [43.71767, 10.39262] },
  { id: 'sapienza', nome: 'Sapienza', calendario: '63247af9ac73c806bfa2def2', posizione: [43.71734, 10.39963] },
  { id: 'vitale', nome: 'Vitale', calendario: '6501cdd3fb98af007db6d618', posizione: [43.72075, 10.38948] },
];
