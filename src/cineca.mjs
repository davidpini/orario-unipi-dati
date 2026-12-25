import { BASE, CLIENTE, CALENDARIO_ATENEO, POLI, PAUSA_TRA_RICHIESTE } from './config.mjs';
import { aggiungiGiorni, inizioGiorno } from './tempo.mjs';

export const attendi = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(percorso, corpo, tentativi = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(`${BASE}/${percorso}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'orario-unipi-dati (github.com/davidpini/orario-unipi-dati)' },
        body: JSON.stringify({ clienteId: CLIENTE, ...corpo }),
        signal: AbortSignal.timeout(90_000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const dati = await r.json();
      if (!Array.isArray(dati)) throw new Error('risposta inattesa');
      return dati;
    } catch (e) {
      if (i >= tentativi) throw new Error(`${percorso}: ${e.message}`);
      await attendi(5_000 * i);
    }
  }
}

export async function impegniDelGiorno(giorno) {
  await attendi(PAUSA_TRA_RICHIESTE);
  return post('Impegni/getImpegniCalendarioPubblico', {
    linkCalendarioId: CALENDARIO_ATENEO,
    mostraImpegniAnnullati: true, mostraIndisponibilitaTotali: true, pianificazioneTemplate: false,
    dataInizio: inizioGiorno(giorno).toISOString(),
    dataFine: inizioGiorno(aggiungiGiorni(giorno, 1)).toISOString(),
  });
}

export async function poli() {
  const esito = [];
  for (const p of POLI) {
    const chiave = { linkCalendarioId: p.calendario };
    const aule = await post('Aule/getAulePerCalendarioPubblico', { ...chiave, limit: 5000 });
    const edifici = await post('Edifici/getEdificiPerCalendarioPubblico', chiave);
    if (!aule.length) throw new Error(`Polo ${p.nome}: elenco aule vuoto`);
    const geo = edifici.find((e) => e.geo)?.geo;
    esito.push({
      id: p.id, nome: p.nome,
      indirizzo: [edifici[0]?.via, edifici[0]?.numeroCivico].filter(Boolean).join(' '),
      posizione: geo ? [geo.lat, geo.lng] : p.posizione,
      aule: aule.filter((a) => a.abilitato !== false)
        .map((a) => ({ id: a.id, nome: a.descrizione ?? a.codice, posti: a.capienza || null }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'it', { numeric: true })),
    });
    await attendi(PAUSA_TRA_RICHIESTE);
  }
  return esito;
}
