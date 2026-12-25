# orario-unipi-dati

Orario delle lezioni e occupazione delle aule dell'Università di Pisa in file JSON leggeri, per l'app Orario Unipi.
Progetto non ufficiale: i dati vengono dai calendari pubblici di University Planner (CINECA).

## File pubblicati (ramo `dati`)

| File | Contenuto |
|---|---|
| `stato.json` | Ora dell'ultimo aggiornamento riuscito e degli ultimi completi |
| `catalogo.json` | Corsi con anni, curricula e gruppi; poli. `attivo: false` indica un corso senza lezioni pubblicate al momento |
| `corsi/<corso>-<anno>.json` | Materie, lezioni e cambi. L'anno `0` raccoglie le materie senza anno |
| `ricerca.json` | Per la ricerca nell'app: materie con il loro file, docenti e aule con i file in cui compaiono |
| `poli/<polo>/<giorno>.json` | Aule, posti e fasce occupate per 14 giorni. `chiuso` indica festivi e giorni senza impegni |
| `calendari/<corso>-<anno>/<materia>.ics` | Le lezioni di una materia, per abbonarsi dal calendario del telefono. Se la materia sparisce dall'orario il file resta, vuoto, e lo dice nel nome |
| `archivio/<giorno>.json` | Dati di base usati per riconoscere i cambi |
| `privacy.html` | Informativa sulla privacy dell'app, da `pagine/` |

Le date sono in UTC, i giorni sono quelli di Roma.

## Aggiornamento

GitHub avvia il controllo tre volte all'ora, ma può saltarne qualcuna. Ogni volta `src/scegli.mjs` guarda l'età dei dati:
sotto i 50 minuti non fa nulla, altrimenti aggiorna due settimane; ogni giorno sei settimane, ogni sette giorni il semestre.

## Uso

    npm test                           # test
    npm run prova                      # verifica che CINECA risponda
    node src/aggiorna.mjs ora uscita   # ora | notte | semestre
    node src/storico.mjs 2026-10-12 2026-10-17 uscita   # recupera i corsi di un periodo passato

Se CINECA risponde male, lo script si ferma e i file pubblicati restano quelli di prima.
