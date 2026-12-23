import { appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { leggi } from './file.mjs';

const MINUTO = 60e3, ORA = 60 * MINUTO;

/**
 * GitHub può ritardare o saltare le esecuzioni programmate: a ogni avvio si decide cosa manca
 * guardando l'età dei dati, non l'orario previsto.
 */
export function scegliModo(stato, adesso) {
  const eta = (istante) => (istante ? adesso - Date.parse(istante) : Infinity);
  if (eta(stato?.completi?.semestre) >= 7 * 24 * ORA) return 'semestre';
  if (eta(stato?.completi?.notte) >= 23 * ORA) return 'notte';
  return eta(stato?.aggiornato) >= 50 * MINUTO ? 'ora' : 'niente';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const modo = scegliModo(await leggi(join(process.argv[2] ?? 'uscita', 'stato.json'), null), Date.now());
  console.log(`Da fare: ${modo}`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `modo=${modo}\n`);
}
