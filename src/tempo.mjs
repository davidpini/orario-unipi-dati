const FUSO = 'Europe/Rome';
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });
const fmtOra = new Intl.DateTimeFormat('en-GB', { timeZone: FUSO, hour: '2-digit', hourCycle: 'h23' });

/** Giorno di Roma ("2026-11-24") di un istante. */
export const giornoDi = (istante) => fmt.format(new Date(istante));

export function aggiungiGiorni(giorno, n) {
  const d = new Date(`${giorno}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Mezzanotte di Roma di quel giorno, come istante UTC. */
export function inizioGiorno(giorno) {
  for (const ore of [1, 2]) {
    const d = new Date(Date.parse(`${giorno}T00:00:00Z`) - ore * 3600e3);
    if (giornoDi(d) === giorno && fmtOra.format(d) === '00') return d;
  }
  throw new Error(`Giorno non valido: ${giorno}`);
}

export const giornoSettimana = (giorno) => new Date(`${giorno}T12:00:00Z`).getUTCDay();
export const lunediDi = (giorno) => aggiungiGiorni(giorno, -((giornoSettimana(giorno) + 6) % 7));

function pasqua(anno) {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), g2 = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anno}-${String(mese).padStart(2, '0')}-${String(g2).padStart(2, '0')}`;
}

// Feste nazionali, più San Ranieri (17 giugno), patrono di Pisa.
const FISSI = ['01-01', '01-06', '04-25', '05-01', '06-02', '06-17', '08-15', '10-04', '11-01', '12-08', '12-25', '12-26'];

export function festivo(giorno) {
  return giornoSettimana(giorno) === 0
    || FISSI.includes(giorno.slice(5))
    || giorno === aggiungiGiorni(pasqua(Number(giorno.slice(0, 4))), 1);
}
