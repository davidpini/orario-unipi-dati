const fmtAggiornato = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const SPARITO = ', non più in orario';

const proteggi = (t) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const istante = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d+/, '');

/** Spezza a 75 byte (RFC 5545), senza tagliare una lettera a metà. */
function piega(riga) {
  const parti = [];
  let attuale = '';
  let limite = 75;
  for (const c of riga) {
    if (Buffer.byteLength(attuale + c) > limite) {
      parti.push(attuale);
      attuale = '';
      limite = 74; // la riga che continua comincia con uno spazio
    }
    attuale += c;
  }
  parti.push(attuale);
  return parti.join('\r\n ');
}

function aggiornatoIl(aggiornato) {
  const p = Object.fromEntries(fmtAggiornato.formatToParts(new Date(aggiornato)).map((x) => [x.type, x.value]));
  return `${p.day} ${p.month} alle ${Number(p.hour)}:${p.minute}`;
}

function calendario(nome, descrizione, eventi) {
  const righe = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Orario Unipi//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${proteggi(nome)}`, `X-WR-CALDESC:${proteggi(descrizione)}`, 'X-WR-TIMEZONE:Europe/Rome',
    // Chiede al calendario di riscaricarlo ogni ora; Google fa comunque di testa sua.
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H',
    ...eventi.flat(), 'END:VCALENDAR',
  ];
  return `${righe.map(piega).join('\r\n')}\r\n`;
}

/** Il calendario di una materia di un file di corso, per l'abbonamento webcal. */
export function calendarioMateria(file, materia, aggiornato) {
  const nome = materia.gruppo ? `${materia.nome} (${materia.gruppo})` : materia.nome;
  const nota = `Orario non ufficiale, aggiornato il ${aggiornatoIl(aggiornato)}. Per i cambi apri Orario Unipi.`;
  const eventi = file.lezioni.filter((l) => l.materie.includes(materia.id)).map((l) => [
    'BEGIN:VEVENT',
    // La stessa lezione può stare nei calendari di più materie: l'UID è per calendario.
    `UID:${l.id}-${materia.id}@orario-unipi`,
    `DTSTAMP:${istante(aggiornato)}`,
    `DTSTART:${istante(l.inizio)}`,
    `DTEND:${istante(l.fine)}`,
    `SUMMARY:${proteggi(l.tipo && l.tipo !== 'Lezione' ? `${materia.nome} (${l.tipo})` : materia.nome)}`,
    ...(l.aule.length ? [`LOCATION:${proteggi(l.aule.join(', '))}`] : []),
    `DESCRIPTION:${proteggi([...(l.docenti.length ? [`Docenti: ${l.docenti.join(', ')}`, ''] : []), nota].join('\n'))}`,
    'END:VEVENT',
  ]);
  return calendario(nome, nota, eventi);
}

/**
 * Il calendario di una materia che non c'è più: vuoto, perché chi ci è abbonato
 * non continui a vedere le vecchie lezioni come se fossero ancora in orario.
 */
export function calendarioSparito(nome, aggiornato) {
  const base = nome.endsWith(SPARITO) ? nome.slice(0, -SPARITO.length) : nome;
  return calendario(
    `${base}${SPARITO}`,
    `Questa materia non è più nell'orario pubblicato (controllato il ${aggiornatoIl(aggiornato)}). Puoi togliere questo calendario.`,
    [],
  );
}

/** Il nome scritto in un calendario, o null. */
export function nomeCalendario(ics) {
  const riga = ics.replace(/\r\n[ \t]/g, '').match(/^X-WR-CALNAME:(.*)$/m)?.[1];
  return riga == null ? null : riga.replace(/\\([\\;,n])/g, (_, c) => (c === 'n' ? '\n' : c));
}
