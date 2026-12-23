# Fase 1: i dati

**Obiettivo:** pubblicare ogni ora l'orario UniPi in file JSON leggeri, senza mai pubblicare dati sbagliati.

**Architettura:** `aggiorna.mjs` scarica un giorno alla volta dal calendario di ateneo, riduce gli impegni, confronta con la versione precedente e scrive i file solo se tutto è andato bene. I file stanno nel ramo `dati`, servito da GitHub Pages.

**Tecnologia:** Node 22 senza dipendenze, test con `node --test`. (Nel progetto era previsto Dart; Node è già sulle macchine di GitHub e non richiede installazioni.)

## Vincoli

- Aggiornamento orario dalle 6 alle 22: settimana corrente e successiva. Il resto di notte.
- Una lezione è "tolta" solo se manca anche a un secondo controllo.
- Se spariscono più del 20% delle lezioni future di una settimana, non si pubblica nulla.
- Orari in UTC nei file; i giorni sono quelli di Roma.
- Docenti inclusi, disattivabili in `config.mjs`.

## Attività

- [x] 1. `tempo.mjs`: giorni e settimane nel fuso di Roma, festivi. Test: ora legale, Pasquetta, San Ranieri.
- [x] 2. `riduci.mjs`: da impegno CINECA a lezione. Test sulla risposta reale in `test/dati`.
- [x] 3. `confronta.mjs`: tolte, cambi aula e orario, soglia del 20%.
- [x] 4. `costruisci.mjs`: catalogo, file per corso, file per polo e giorno.
- [x] 5. `aggiorna.mjs`: sequenza completa con secondo controllo. Test con un CINECA finto.
- [x] 6. Flussi GitHub, verificati al primo avvio (23 dicembre 2026).
- [x] 7. Prima esecuzione vera: 18.479 impegni; Informatica 1° anno del 3 marzo identica al sito (9 lezioni su 9).
- [x] 8. Catalogo che conserva i corsi senza lezioni pubblicate, con recupero dal primo semestre.

## Casi da non sbagliare

1. Natale: CINECA non segnala la chiusura, le aule non devono risultare libere.
2. Risposta vuota o parziale di CINECA: restano i file precedenti.
3. Lezione cancellata e ricreata con un altro ID alla stessa ora: non è "tolta".
4. Stesso corso con due codici (nuovo e vecchio ordinamento): nell'elenco è uno solo.
5. Lezione condivisa da più corsi: compare in tutti.
