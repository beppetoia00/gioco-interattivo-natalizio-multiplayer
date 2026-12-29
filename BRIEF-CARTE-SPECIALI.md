# Giallo di Mezzanotte — Brief grafiche delle Carte Brindisi (caselle speciali)

Sul tabellone, lungo i corridoi, ci sono le **Caselle Brindisi 🥂**. Chi ci si ferma sopra gira una **Carta Brindisi**: sulla TV la carta esce dal mazzo, si gira e fa il suo effetto. Alcune ti danno un indizio, altre ti mandano fuori strada.

Servono **7 immagini nuove**. Le 5 carte che hai già fatto (`evento-slitta`, `evento-regalo`, `evento-vischio`, `evento-bis`, `evento-scambio`) restano valide e fanno parte dello stesso mazzo.

Finché non le carichi, il gioco usa una grafica provvisoria disegnata dal codice: appena le metti nella cartella vengono sostituite da sole.

## Come usarlo

1. Usa **la stessa chat di ChatGPT** delle altre grafiche (così lo stile resta identico). Se apri una chat nuova, incolla prima il "Prompt di stile" che trovi in `BRIEF-GRAFICHE.md`.
2. Incolla un prompt alla volta, una immagine per messaggio.
3. Salva ogni immagine con il **nome file indicato** e mettila in `public/assets/ui/` (oppure mandamele qui e le inserisco io).

---

## 1. Le 5 carte nuove — 1024×1024, sfondo trasparente

Stesso formato delle carte evento già fatte: un solo soggetto centrato, senza testo, senza cornice, sfondo trasparente.

### `evento-soffiata.png` — Soffiata del Portinaio *(indizio solo per te)*

```
Carta evento, stesso stile della serie, 1024×1024, sfondo trasparente, nessun testo, nessuna cornice.
Soggetto: una busta da lettera dorata socchiusa da cui spunta un bigliettino piegato, con un grande occhio che sbircia dal buco di una serratura dorata accanto; un rametto di agrifoglio e un fiocco rosso. Aria da segreto sussurrato, piccole scintille dorate.
```

### `evento-figuraccia.png` — Figuraccia al Brindisi *(una tua carta finisce sotto gli occhi di tutti)*

```
Carta evento, stesso stile della serie, 1024×1024, sfondo trasparente, nessun testo, nessuna cornice.
Soggetto: un calice di spumante che si rovescia facendo volare in aria tre carte da gioco con il dorso blu notte e oro, colpite da un cono di luce da riflettore; schizzi di bollicine dorate, coriandoli. Effetto "beccato davanti a tutti", comico.
```

### `evento-ghiaccio.png` — Lastra di Ghiaccio *(torni da dove sei partito)*

```
Carta evento, stesso stile della serie, 1024×1024, sfondo trasparente, nessun testo, nessuna cornice.
Soggetto: una lastra di ghiaccio azzurra e lucidissima con sopra una scarpa elegante che scivola all'indietro lasciando una lunga scia curva, più una grossa freccia dorata che torna indietro a U; fiocchi di neve e stelline di "botta" comiche.
```

### `evento-trenino.png` — Trenino di Capodanno *(vieni trascinato in una stanza a caso)*

```
Carta evento, stesso stile della serie, 1024×1024, sfondo trasparente, nessun testo, nessuna cornice.
Soggetto: un trenino giocattolo rosso e oro lanciato a tutta velocità su un binario che fa una curva impazzita, con stelle filanti, coriandoli e cappellini da festa che volano via dai vagoni, fumo a forma di ricciolo. Senso di caos allegro e di essere trascinati via.
```

### `evento-abbiocco.png` — Abbiocco da Cenone *(salti il prossimo turno)*

```
Carta evento, stesso stile della serie, 1024×1024, sfondo trasparente, nessun testo, nessuna cornice.
Soggetto: una poltrona rossa imbottita con sopra un cuscino che dorme (occhi chiusi, bolla dal naso), una coperta scozzese, un piatto vuoto con una forchetta appoggiato sul bracciolo e tre "Z" stilizzate fatte di luce dorata che salgono in aria. Comico e sonnolento.
```

---

## 2. Il retro del mazzo — `retro-brindisi.png` — 1024×1536 (verticale)

È la faccia che si vede prima che la carta si giri: deve distinguersi a colpo d'occhio dal retro delle carte indizio (che è blu notte).

```
Retro di una carta da gioco, stesso stile della serie, formato verticale 1024×1536, l'illustrazione riempie tutta l'immagine fino ai bordi, nessun testo, nessun bordo bianco.
Fondo rosso natalizio profondo con una trama elegante di bollicine dorate e piccole stelle. Al centro, dentro un medaglione rotondo dorato, due calici di spumante che brindano con uno spruzzo di bollicine e, sopra, un grande punto interrogativo dorato in rilievo decorato con agrifoglio. Agli angoli, nastri verdi e oro. Simmetrico, ricco, leggibile anche in piccolo.
```

---

## 3. La casella speciale sul tabellone — `casella-brindisi.png` — 1024×1024

È la piastrella che segna le Caselle Brindisi nei corridoi. Si vede dall'alto e in piccolo: deve essere semplice e riconoscibile.

```
Piastrella quadrata di un gioco da tavolo VISTA PERFETTAMENTE DALL'ALTO (vista zenitale a 90°), stesso stile della serie, 1024×1024, la piastrella riempie tutta l'immagine fino ai bordi, nessun testo, nessun bordo bianco, nessuna prospettiva.
Piastrella rosso natalizio lucido con una cornice dorata in rilievo lungo i quattro lati. Al centro un grande punto interrogativo dorato in rilievo, con due piccoli calici stilizzati che brindano sotto di lui e qualche bollicina dorata. Luce morbida dall'alto, pochissimi dettagli, forme grandi e contrasto alto.
```

---

## Riepilogo

Tutte nella cartella `public/assets/ui/`:

| File | Cosa | Formato |
|---|---|---|
| `evento-soffiata.png` | Soffiata del Portinaio | 1024×1024 trasparente |
| `evento-figuraccia.png` | Figuraccia al Brindisi | 1024×1024 trasparente |
| `evento-ghiaccio.png` | Lastra di Ghiaccio | 1024×1024 trasparente |
| `evento-trenino.png` | Trenino di Capodanno | 1024×1024 trasparente |
| `evento-abbiocco.png` | Abbiocco da Cenone | 1024×1024 trasparente |
| `retro-brindisi.png` | Retro del mazzo Brindisi | 1024×1536 verticale |
| `casella-brindisi.png` | Casella speciale vista dall'alto | 1024×1024 |
