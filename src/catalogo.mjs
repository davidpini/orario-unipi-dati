import { GIORNI_CORSO_INATTIVO } from './config.mjs';
import { aggiungiGiorni } from './tempo.mjs';

/**
 * Tiene in elenco i corsi già visti anche quando non hanno lezioni pubblicate, per esempio tra un semestre e l'altro.
 * `attivo` dice se ci sono lezioni, `visto` l'ultimo giorno in cui c'erano.
 */
export function unisciCatalogo(precedente, nuovo, giorno) {
  const corsi = new Map();
  for (const c of nuovo.corsi) corsi.set(c.id, { ...c, anni: c.anni.map((a) => ({ ...a, attivo: true, visto: giorno })) });
  const limite = aggiungiGiorni(giorno, -GIORNI_CORSO_INATTIVO);
  for (const c of precedente?.corsi ?? []) {
    const attuale = corsi.get(c.id);
    const anni = c.anni
      .filter((a) => !attuale?.anni.some((b) => b.anno === a.anno) && (a.visto ?? giorno) >= limite)
      .map((a) => ({ ...a, attivo: false, visto: a.visto ?? giorno }));
    if (attuale) attuale.anni = [...attuale.anni, ...anni].sort((a, b) => a.anno - b.anno);
    else if (anni.length) corsi.set(c.id, { ...c, senzaAnno: false, anni });
  }
  return { ...nuovo, corsi: [...corsi.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'it') || a.tipo.localeCompare(b.tipo, 'it')) };
}

/** File vuoti per gli anni senza lezioni, così l'app trova sempre il suo file. */
export const corsiInattivi = (catalogo) => catalogo.corsi.flatMap((c) => c.anni.filter((a) => !a.attivo)
  .map((a) => [`${c.id}-${a.anno}`, { corso: c.id, nome: c.nome, tipo: c.tipo, anno: a.anno, materie: [], lezioni: [], cambi: [] }]));
