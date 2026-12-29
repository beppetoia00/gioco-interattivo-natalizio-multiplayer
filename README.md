# Giallo di Mezzanotte

Party game investigativo di Natale e Capodanno, da 2 a 10 giocatori.
Il **tabellone 3D** va sulla TV, i **telefoni** fanno da telecomando: si entra inquadrando un QR, senza installare nulla.

## Come si avvia una serata

1. Sul computer collegato alla TV apri l'indirizzo del gioco e scegli **Apri il tabellone sulla TV** (tasto `F` per lo schermo intero, clic per attivare l'audio).
2. Ognuno inquadra il **QR** con il telefono, scrive il nome e sceglie il personaggio.
3. Il primo che entra è il **capo investigatore** 👑: sceglie il caso e avvia la partita dal telefono.

## Come si gioca

In ogni caso c'è una soluzione segreta di tre carte: **chi** è stato, **con cosa** e **dove**.
Tutte le altre carte sono distribuite ai giocatori (quelle avanzate sono scoperte sulla TV): se hai una carta in mano, non fa parte della soluzione.

Al tuo turno, dal telefono:
1. **Lanci due dadi** e avanzi nei corridoi, una casella per punto: nelle stanze si entra dalle porte, e se i passi non bastano ti fermi in corridoio e riparti al turno dopo.
2. Fai un'**ipotesi** sulla stanza in cui sei: un sospettato e un oggetto.
3. Gli altri devono **smentirti** mostrandoti in segreto una carta dell'ipotesi, se ce l'hanno.
4. Quando pensi di sapere tutto, lanci l'**accusa finale**. Se è giusta vinci, se è sbagliata scatta la penalità.

Nei corridoi ci sono le **Caselle Brindisi** 🥂: chi ci si ferma gira una **Carta Brindisi** a sorpresa. Può andare bene (indizio per tutti, soffiata privata, volo in slitta, spiata sotto il vischio, secondo lancio di dadi) o malissimo (scivolone fino al punto di partenza, trenino che ti trascina in una stanza a caso, turno saltato, una tua carta mostrata a tutti, scambio di carte).
L'orologio parte dalle 23:00: a **mezzanotte** tutti fanno un'ultima accusa segreta e vince chi indovina.

## I tre livelli

| | Facile | Medio | Difficile |
|---|---|---|---|
| Caso | Il Panettone Scomparso | Lo Spumante Sabotato | Il Furto della Mezzanotte |
| Ambientazione | Baita in montagna | Villa del veglione | Polo Nord S.p.A. |
| Sospettati / oggetti / stanze | 6 / 6 / 6 | 8 / 8 / 8 | 10 / 9 / 9 |
| Chi smentisce | tutti quelli che possono | solo il primo che può | solo il primo che può |
| Indizi gratis | uno a ogni giro | uno ogni due giri | nessuno |
| Taccuino | si compila da solo | si compila da solo | a mano |
| Accusa sbagliata | salti 1 turno | salti 2 turni | sei fuori |
| Extra | — | doppia ipotesi | passaggi segreti, scambio di carte |

Se i giocatori sono più dei sospettati previsti, tutti i personaggi scelti diventano sospettati.

## Comandi sulla TV

`F` schermo intero · `M` muto · `Spazio` salta l'introduzione · `S` salta il turno di chi si è allontanato · `1` `2` `3` scegli il caso · `Invio` avvia · `N` nuova partita

Se un telefono si blocca o si ricarica la pagina, basta riaprire il link: si rientra nello stesso posto.
Se qualcuno non risponde, dopo un po' il gioco va avanti da solo.

## Grafiche personalizzate

Il gioco funziona anche senza immagini. Per aggiungere le tue, segui `BRIEF-GRAFICHE.md`:
metti i file in `public/assets/` con i nomi indicati e compaiono da soli (personaggi, oggetti, pavimenti delle stanze, sfondi, logo).

## Personalizzare testi e personaggi

Tutto è in `public/shared/content.js`: nomi, battute, oggetti, stanze, storie dei tre casi e regole di ogni livello.
I testi sono volutamente sboccati e cattivi (serata tra amici): se giocate con bambini o parenti permalosi, ammorbiditeli lì.

## Mettere il gioco online (GitHub + Vercel)

Il progetto è pronto per Vercel: le pagine stanno in `public/`, le due funzioni in `api/` e le impostazioni in `vercel.json`.

1. Collega il repository GitHub a un progetto Vercel (nessun framework: è già tutto indicato in `vercel.json`).
2. Nella scheda **Storage** del progetto crea uno store **Blob privato** e collegalo al progetto: serve a ricordare le stanze tra una richiesta e l'altra.
3. Rifai il deploy. Da quel momento ogni push su `main` aggiorna il gioco.

Senza lo store Blob il gioco parte lo stesso ma tiene le stanze in memoria: su Vercel non è affidabile, usalo solo per provare.

TV e telefoni non tengono una connessione sempre aperta: chiedono lo stato circa una volta al secondo, quindi tra un tocco sul telefono e la reazione sulla TV può passare fino a un secondo.

## Avvio sul proprio computer

```bash
npm install
```

```bash
npm start
```

Poi apri `http://localhost:7860`. I telefoni devono poter raggiungere quel computer (stessa rete Wi-Fi, usando l'indirizzo IP del computer al posto di `localhost`).

## Prove automatiche

- `npm run sim`: centinaia di partite simulate con dei bot, per controllare regole e durata.
- `npm run test:online`: una TV e dei telefoni finti giocano una partita intera passando dalle API vere. Con `BASE=https://indirizzo-del-gioco` prova la versione online.
- `npm run test:shots`: apre TV e telefoni in un browser automatico e salva le schermate (serve Playwright).

## Com'è fatto

- `public/shared/content.js`: tutti i testi e le regole dei livelli.
- `server/engine.js`: le regole del gioco. `server/rooms.js`: stanze, giocatori e timer. `server/store.js`: dove si salvano le stanze (memoria in locale, Blob su Vercel).
- `api/rpc.js` e `api/qr.js`: le funzioni Vercel. `server/index.js`: lo stesso gioco come server locale.
- `public/tv.*`: il tabellone 3D. `public/play.*`: il telecomando sul telefono.
