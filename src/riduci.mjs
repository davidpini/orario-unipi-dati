import { INCLUDI_DOCENTI } from './config.mjs';
import { leggibile, nomeCorso, gruppoLeggibile, slug, nomePersona } from './testo.mjs';

/** Dall'impegno completo di CINECA (circa 25 KB) ai soli campi che servono. */
export function riduci(x, { docenti = INCLUDI_DOCENTI } = {}) {
  if (!x?.id || !x.dataInizio || !x.dataFine) throw new Error(`Impegno senza campi obbligatori: ${x?.id ?? '?'}`);
  const corsi = (x.evento?.dettagliDidattici ?? [])
    .filter((d) => d.corso?.codice)
    .map((d) => {
      const nome = nomeCorso(d.corso.descrizione);
      const tipo = d.corso.tipoCorso?.codice ?? '';
      const comune = d.percorso?.flagComune === true || /^comune$/i.test(d.percorso?.descrizione ?? '') || !d.percorso;
      return {
        corso: slug(`${nome} ${tipo}`),
        nome,
        tipo: leggibile(d.corso.tipoCorso?.descrizione ?? ''),
        anno: Number.isInteger(d.annoCorso) ? d.annoCorso : 0, // 0 = materia senza anno
        materia: leggibile(d.nome),
        codice: d.codiceAF ?? null,
        percorso: comune ? null : leggibile(d.percorso.descrizione),
        gruppo: gruppoLeggibile(d.partizione?.descrizione),
      };
    });
  return {
    id: x.id,
    evento: x.eventoId ?? x.evento?._id ?? null,
    nome: leggibile(x.nome ?? x.evento?.nome) || 'Impegno',
    inizio: new Date(x.dataInizio).toISOString(),
    fine: new Date(x.dataFine).toISOString(),
    tipo: leggibile(x.tipoAttivita?.descrizione ?? ''),
    aule: (x.aule ?? []).map((a) => ({ id: a.id, nome: a.descrizione ?? a.codice })),
    docenti: docenti ? (x.docenti ?? []).map((d) => nomePersona(`${d.nome ?? ''} ${d.cognome ?? ''}`)) : [],
    corsi,
  };
}
