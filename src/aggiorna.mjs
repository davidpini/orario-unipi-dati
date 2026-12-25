import { readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as cinecaVero from './cineca.mjs';
import { calendarioMateria, calendarioSparito, nomeCalendario } from './calendario.mjs';
import { corsiInattivi, unisciCatalogo } from './catalogo.mjs';
import { ATTESA_SECONDO_CONTROLLO, GIORNI, GIORNI_DA_CONSERVARE } from './config.mjs';
import { confronta, controllaSoglia } from './confronta.mjs';
import { costruisciCatalogo, costruisciCorsi, costruisciPolo, costruisciRicerca } from './costruisci.mjs';
import { leggi, scrivi, scriviTesto } from './file.mjs';
import { riduci } from './riduci.mjs';
import { aggiungiGiorni, giornoDi, giornoSettimana } from './tempo.mjs';

/** Aggiorna i file in `cartella`. Scrive solo alla fine: se qualcosa fallisce, restano quelli di prima. */
export async function aggiorna({ cartella, modo = 'ora', adesso = Date.now(), cineca = cinecaVero, attesa = ATTESA_SECONDO_CONTROLLO, registro = console.log }) {
  if (!GIORNI[modo]) throw new Error(`Modo sconosciuto: ${modo}`);
  const oggi = giornoDi(adesso);
  const archivio = join(cartella, 'archivio');

  // Situazione precedente
  const giorni = new Map();
  for (const f of await readdir(archivio).catch(() => [])) giorni.set(f.replace('.json', ''), await leggi(join(archivio, f)));

  const scarica = async (g) => {
    const visti = new Map((await cineca.impegniDelGiorno(g)).map((x) => [x.id, riduci(x)]));
    // Un impegno a cavallo della mezzanotte appartiene al giorno in cui comincia.
    return [...visti.values()].filter((l) => giornoDi(l.inizio) === g).sort((a, b) => a.inizio.localeCompare(b.inizio) || a.id.localeCompare(b.id));
  };

  const daFare = Array.from({ length: GIORNI[modo] }, (_, n) => aggiungiGiorni(oggi, n)).filter((g) => giornoSettimana(g) !== 0);
  const nuovi = new Map();
  for (const g of daFare) nuovi.set(g, await scarica(g));
  registro(`Scaricati ${daFare.length} giorni, ${[...nuovi.values()].flat().length} impegni`);
  if (modo !== 'ora' && ![...nuovi.values()].flat().length) throw new Error('CINECA non ha restituito nessun impegno');

  // Confronto, con secondo controllo sulle lezioni sparite
  const prima = daFare.flatMap((g) => giorni.get(g) ?? []);
  const differenze = () => confronta(prima, daFare.flatMap((g) => nuovi.get(g)), adesso);
  let cambi = differenze();
  controllaSoglia(prima, cambi, adesso);
  const sospetti = new Set(cambi.filter((c) => c.tipo === 'tolta').map((c) => giornoDi(c.prima.inizio)));
  if (sospetti.size) {
    registro(`Ricontrollo ${sospetti.size} giorni`);
    await cinecaVero.attendi(attesa);
    for (const g of sospetti) nuovi.set(g, await scarica(g));
    cambi = differenze();
    controllaSoglia(prima, cambi, adesso);
  }
  registro(`Cambi: ${cambi.length}`);

  for (const [g, l] of nuovi) giorni.set(g, l);
  const limite = aggiungiGiorni(oggi, -GIORNI_DA_CONSERVARE);
  for (const g of giorni.keys()) if (g < limite) giorni.delete(g);

  const visto = new Date(adesso).toISOString();
  const precedenti = (await leggi(join(cartella, 'cambi.json'), [])).filter((c) => giornoDi(c.prima.inizio) >= oggi);
  // Vale l'ultimo cambio di ogni lezione; se una lezione tolta ricompare, l'avviso decade.
  const presenti = new Set([...giorni.values()].flat().map((l) => l.id));
  const ultimi = new Map([...precedenti, ...cambi.map((c) => ({ ...c, visto }))].map((c) => [c.id, c]));
  const tuttiCambi = [...ultimi.values()].filter((c) => c.tipo !== 'tolta' || !presenti.has(c.id));

  const salvati = await leggi(join(cartella, 'poli.json'), null);
  const poli = modo === 'ora' && salvati ? salvati : await cineca.poli();
  const corsi = costruisciCorsi([...giorni.entries()].sort().flatMap(([, l]) => l), tuttiCambi);

  const catalogo = unisciCatalogo(await leggi(join(cartella, 'catalogo.json'), null), costruisciCatalogo(corsi, poli), oggi);

  const completi = { ...(await leggi(join(cartella, 'stato.json'), null))?.completi };
  if (modo !== 'ora') completi.notte = visto;
  if (modo === 'semestre') completi.semestre = visto;

  // I calendari di prima, perché chi è abbonato a una materia sparita lo venga a sapere.
  const calendari = new Map();
  for (const f of await readdir(join(cartella, 'calendari'), { recursive: true }).catch(() => [])) {
    if (f.endsWith('.ics')) calendari.set(f, nomeCalendario(await readFile(join(cartella, 'calendari', f), 'utf8')));
  }

  // Scrittura
  for (const d of ['archivio', 'corsi', 'poli', 'calendari']) await rm(join(cartella, d), { recursive: true, force: true });
  for (const [g, l] of giorni) await scrivi(join(archivio, `${g}.json`), l);
  for (const [k, f] of [...corsiInattivi(catalogo), ...Object.entries(corsi)]) await scrivi(join(cartella, 'corsi', `${k}.json`), f);
  for (const p of poli) for (const [g, l] of giorni) {
    if (g >= oggi && g < aggiungiGiorni(oggi, GIORNI.ora)) await scrivi(join(cartella, 'poli', p.id, `${g}.json`), costruisciPolo(p, g, l));
  }
  for (const [k, f] of Object.entries(corsi)) for (const m of f.materie) {
    const percorso = join(k, `${m.id}.ics`);
    calendari.delete(percorso);
    await scriviTesto(join(cartella, 'calendari', percorso), calendarioMateria(f, m, visto));
  }
  for (const [percorso, nome] of calendari) {
    if (nome) await scriviTesto(join(cartella, 'calendari', percorso), calendarioSparito(nome, visto));
  }
  await scrivi(join(cartella, 'poli.json'), poli);
  await scrivi(join(cartella, 'catalogo.json'), catalogo);
  await scrivi(join(cartella, 'ricerca.json'), costruisciRicerca(corsi));
  await scrivi(join(cartella, 'cambi.json'), tuttiCambi);
  await scrivi(join(cartella, 'stato.json'), { versione: 1, aggiornato: visto, completi, fino: [...giorni.keys()].sort().at(-1) });
  return { cambi, corsi: Object.keys(corsi).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [modo = 'ora', cartella = 'uscita'] = process.argv.slice(2);
  const esito = await aggiorna({ modo, cartella });
  console.log(`Fatto: ${esito.corsi} file di corso, ${esito.cambi.length} cambi`);
}
