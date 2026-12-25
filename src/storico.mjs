import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as cinecaVero from './cineca.mjs';
import { corsiInattivi, unisciCatalogo } from './catalogo.mjs';
import { costruisciCatalogo, costruisciCorsi } from './costruisci.mjs';
import { leggi, scrivi } from './file.mjs';
import { riduci } from './riduci.mjs';
import { aggiungiGiorni, giornoDi, giornoSettimana } from './tempo.mjs';

/** Legge un periodo passato e aggiunge al catalogo i corsi che vi compaiono. Non cambia gli orari pubblicati. */
export async function storico({ cartella, da, a, adesso = Date.now(), cineca = cinecaVero, registro = console.log }) {
  if (!/^\d{4}-\d\d-\d\d$/.test(da ?? '') || !/^\d{4}-\d\d-\d\d$/.test(a ?? '') || a < da) throw new Error('Indica un periodo: AAAA-MM-GG AAAA-MM-GG');
  const lezioni = [];
  for (let g = da; g <= a; g = aggiungiGiorni(g, 1)) {
    if (giornoSettimana(g) !== 0) lezioni.push(...(await cineca.impegniDelGiorno(g)).map((x) => riduci(x)));
  }
  const file = join(cartella, 'catalogo.json');
  const attuale = await leggi(file, null);
  if (!attuale) throw new Error('Manca il catalogo: esegui prima un aggiornamento');
  const passato = unisciCatalogo(null, costruisciCatalogo(costruisciCorsi(lezioni), []), a);
  // `visto` è l'ultimo giorno con lezioni, non la fine del periodo letto.
  const ultimo = new Map();
  for (const l of lezioni) for (const d of l.corsi) {
    const k = `${d.corso}-${d.anno}`;
    if (!(ultimo.get(k) >= giornoDi(l.inizio))) ultimo.set(k, giornoDi(l.inizio));
  }

  // I corsi attuali hanno la precedenza; quelli passati entrano come inattivi.
  const attivi = { ...attuale, corsi: attuale.corsi.map((c) => ({ ...c, anni: c.anni.filter((x) => x.attivo) })).filter((c) => c.anni.length || c.senzaAnno) };
  const unito = unisciCatalogo(unisciCatalogo(attuale, passato, a), attivi, giornoDi(adesso));
  for (const c of unito.corsi) for (const x of c.anni) {
    if (!x.attivo) x.visto = ultimo.get(`${c.id}-${x.anno}`) ?? x.visto;
    const v = attuale.corsi.find((k) => k.id === c.id)?.anni.find((k) => k.anno === x.anno);
    if (v && v.visto > x.visto) x.visto = v.visto;
  }
  await scrivi(file, unito);
  for (const [k, f] of corsiInattivi(unito)) await scrivi(join(cartella, 'corsi', `${k}.json`), f);
  registro(`Catalogo: ${attuale.corsi.length} corsi prima, ${unito.corsi.length} dopo`);
  return unito;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [da, a, cartella = 'uscita'] = process.argv.slice(2);
  await storico({ da, a, cartella });
}
