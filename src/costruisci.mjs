import { slug } from './testo.mjs';
import { festivo } from './tempo.mjs';

const ordina = (a) => [...a].sort((x, y) => x.localeCompare(y, 'it', { numeric: true }));
const perInizio = (a, b) => a.inizio.localeCompare(b.inizio) || a.id.localeCompare(b.id);

/** File per corso e anno: { "informatica-l-1": {...} } */
export function costruisciCorsi(lezioni, cambi = []) {
  const file = new Map();
  for (const l of lezioni) {
    for (const d of l.corsi) {
      const chiave = `${d.corso}-${d.anno}`;
      if (!file.has(chiave)) file.set(chiave, { corso: d.corso, nome: d.nome, tipo: d.tipo, anno: d.anno, materie: new Map(), lezioni: new Map() });
      const f = file.get(chiave);
      const id = slug(`${d.codice ?? ''} ${d.materia} ${d.gruppo ?? ''}`);
      if (!f.materie.has(id)) f.materie.set(id, { id, nome: d.materia, gruppo: d.gruppo, percorsi: new Set(), comune: false, eventi: new Set() });
      const m = f.materie.get(id);
      if (d.percorso) m.percorsi.add(d.percorso); else m.comune = true;
      if (l.evento) m.eventi.add(l.evento);
      if (!f.lezioni.has(l.id)) {
        f.lezioni.set(l.id, { id: l.id, materie: [], inizio: l.inizio, fine: l.fine, tipo: l.tipo, aule: l.aule.map((a) => a.nome), docenti: l.docenti });
      }
      const voce = f.lezioni.get(l.id);
      if (!voce.materie.includes(id)) voce.materie.push(id);
    }
  }
  const esito = {};
  for (const [chiave, f] of file) {
    const eventi = new Set([...f.materie.values()].flatMap((m) => [...m.eventi]));
    esito[chiave] = {
      corso: f.corso, nome: f.nome, tipo: f.tipo, anno: f.anno,
      materie: [...f.materie.values()]
        // Se una materia vale per tutti, i curricula non servono a filtrarla.
        .map((m) => ({ id: m.id, nome: m.nome, gruppo: m.gruppo, percorsi: m.comune ? [] : ordina(m.percorsi), eventi: [...m.eventi].sort() }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'it') || (a.gruppo ?? '').localeCompare(b.gruppo ?? '', 'it')),
      lezioni: [...f.lezioni.values()].sort(perInizio),
      cambi: cambi.filter((c) => eventi.has(c.evento)),
    };
  }
  return esito;
}

/** Per la ricerca dell'app: in quali file di corso compaiono materie, docenti e aule. */
export function costruisciRicerca(corsi) {
  const materie = [];
  const docenti = new Map();
  const aule = new Map();
  const aggiungi = (mappa, nome, file) => (mappa.get(nome) ?? mappa.set(nome, new Set()).get(nome)).add(file);
  for (const [file, f] of Object.entries(corsi)) {
    for (const m of f.materie) materie.push({ file, id: m.id, nome: m.nome, gruppo: m.gruppo });
    for (const l of f.lezioni) {
      for (const d of l.docenti) aggiungi(docenti, d, file);
      for (const a of l.aule) aggiungi(aule, a, file);
    }
  }
  const perNome = (a, b) => a.nome.localeCompare(b.nome, 'it', { numeric: true });
  const elenco = (mappa) => [...mappa].map(([nome, file]) => ({ nome, file: ordina(file) })).sort(perNome);
  return { materie: materie.sort((a, b) => perNome(a, b) || a.file.localeCompare(b.file)), docenti: elenco(docenti), aule: elenco(aule) };
}

export function costruisciCatalogo(corsi, poli) {
  const elenco = new Map();
  for (const f of Object.values(corsi)) {
    if (!elenco.has(f.corso)) elenco.set(f.corso, { id: f.corso, nome: f.nome, tipo: f.tipo, senzaAnno: false, anni: [] });
    if (f.anno === 0) { elenco.get(f.corso).senzaAnno = true; continue; }
    elenco.get(f.corso).anni.push({
      anno: f.anno,
      percorsi: ordina(new Set(f.materie.flatMap((m) => m.percorsi))),
      gruppi: ordina(new Set(f.materie.map((m) => m.gruppo).filter(Boolean))),
    });
  }
  for (const c of elenco.values()) c.anni.sort((a, b) => a.anno - b.anno);
  return {
    corsi: [...elenco.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'it') || a.tipo.localeCompare(b.tipo, 'it')),
    poli: poli.map(({ aule, ...p }) => ({ ...p, aule: aule.length })),
  };
}

/** Aule di un polo in un giorno, con le fasce occupate unite. */
export function costruisciPolo(polo, giorno, impegni) {
  const occupate = new Map(polo.aule.map((a) => [a.id, []]));
  for (const l of impegni) for (const a of l.aule) occupate.get(a.id)?.push([l.inizio, l.fine]);
  const unisci = (fasce) => fasce.sort((a, b) => a[0].localeCompare(b[0])).reduce((o, [i, f]) => {
    const u = o.at(-1);
    if (u && i <= u[1]) { if (f > u[1]) u[1] = f; } else o.push([i, f]);
    return o;
  }, []);
  return {
    polo: polo.id, giorno,
    // CINECA non segnala le chiusure: senza impegni in tutto l'ateneo le aule non vanno date per libere.
    chiuso: festivo(giorno) || impegni.length === 0,
    aule: polo.aule.map((a) => ({ id: a.id, nome: a.nome, posti: a.posti, occupata: unisci(occupate.get(a.id)) })),
  };
}
