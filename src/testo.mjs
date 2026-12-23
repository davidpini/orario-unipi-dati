const PICCOLE = new Set(['di', 'e', 'ed', 'a', 'al', 'in', 'la', 'il', 'le', 'lo', 'gli', 'da', 'o', 'l', 'd', 'su', 'of', 'to', 'and', 'for', 'the']);
const ROMANI = /^(I|II|III|IV|VI|VII|VIII|IX)$/;

/** "ANALISI MATEMATICA II" -> "Analisi matematica II". I testi già in minuscolo restano come sono. */
export function leggibile(testo) {
  const t = (testo ?? '').replace(/\s+/g, ' ').trim();
  if (!t || t !== t.toUpperCase()) return t;
  const conAccenti = t.replace(/([AEIOU])['’](?=[\s,;:.)]|$)/g, (_, v) => ({ A: 'À', E: 'È', I: 'Ì', O: 'Ò', U: 'Ù' }[v]));
  const parole = conAccenti.split(' ').map((p, i, tutte) => p.replace(/[\p{L}]+/gu, (x) => {
    if (ROMANI.test(x)) return x;
    if (p.length === 1 && i === tutte.length - 1) return x;
    if (x.length <= 2 && !PICCOLE.has(x.toLowerCase())) return x;
    return x.toLowerCase();
  }));
  const s = parole.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Nome del corso senza la coda "(abilitante alla professione sanitaria di ...)". */
export const nomeCorso = (testo) => leggibile((testo ?? '').replace(/\s*\(abilitante.*$/i, ''));

/** Nomi dei gruppi: "CORSO A" -> "Corso A", "A-K" resta "A-K". */
export function gruppoLeggibile(testo) {
  const t = (testo ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  if (t !== t.toUpperCase()) return t;
  const s = t.replace(/\p{L}{3,}/gu, (x) => x.toLowerCase());
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const slug = (testo) => (testo ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const nomePersona = (testo) => (testo ?? '').trim().toLowerCase()
  .replace(/(^|[\s'’-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
