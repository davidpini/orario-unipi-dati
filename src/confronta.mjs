import { giornoDi, lunediDi } from './tempo.mjs';
import { SOGLIA_SPARITE, MINIMO_PER_SOGLIA } from './config.mjs';

const nomiAule = (l) => l.aule.map((a) => a.nome).sort().join(', ');
const sintesi = (l) => ({ inizio: l.inizio, fine: l.fine, aule: l.aule.map((a) => a.nome) });

/** Differenze tra due versioni degli stessi giorni, solo per le lezioni future. */
export function confronta(prima, dopo, adesso) {
  const perId = new Map(dopo.map((l) => [l.id, l]));
  const perPosto = new Map(dopo.map((l) => [`${l.evento}|${l.inizio}`, l]));
  const cambi = [];
  for (const v of prima) {
    if (!v.corsi.length || Date.parse(v.inizio) <= adesso) continue;
    // Una lezione cancellata e ricreata alla stessa ora ha un nuovo ID ma è la stessa lezione.
    const n = perId.get(v.id) ?? perPosto.get(`${v.evento}|${v.inizio}`);
    const base = { id: v.id, evento: v.evento, nome: v.nome, prima: sintesi(v) };
    if (!n) cambi.push({ ...base, tipo: 'tolta', dopo: null });
    else if (n.inizio !== v.inizio || n.fine !== v.fine) cambi.push({ ...base, tipo: 'orario', dopo: sintesi(n) });
    else if (nomiAule(n) !== nomiAule(v)) cambi.push({ ...base, tipo: 'aula', dopo: sintesi(n) });
  }
  return cambi;
}

/** Lancia un errore se in una settimana spariscono troppe lezioni: è quasi certamente un guasto. */
export function controllaSoglia(prima, cambi, adesso) {
  const conta = (istanti) => istanti.reduce((m, i) => {
    const s = lunediDi(giornoDi(i));
    return m.set(s, (m.get(s) ?? 0) + 1);
  }, new Map());
  const future = conta(prima.filter((l) => l.corsi.length && Date.parse(l.inizio) > adesso).map((l) => l.inizio));
  const tolte = conta(cambi.filter((c) => c.tipo === 'tolta').map((c) => c.prima.inizio));
  for (const [settimana, n] of tolte) {
    const totale = future.get(settimana) ?? 0;
    if (totale >= MINIMO_PER_SOGLIA && n / totale > SOGLIA_SPARITE) {
      throw new Error(`Settimana ${settimana}: sparite ${n} lezioni su ${totale}. Non pubblico.`);
    }
  }
}
