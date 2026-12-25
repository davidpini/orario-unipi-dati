import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function leggi(file, altrimenti) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return altrimenti;
    throw e;
  }
}
export async function scrivi(file, dati) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(dati));
}
export async function scriviTesto(file, testo) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, testo);
}
