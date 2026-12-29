# Giallo di Mezzanotte — Brief grafiche per ChatGPT

Il gioco funziona già senza nessuna immagine (usa icone ed elementi 3D generati dal codice).
Ogni immagine che aggiungi **sostituisce in automatico** il segnaposto: basta rispettare **nome file e cartella**. Non serve toccare il codice.

## Come usare questo brief

1. Apri una chat nuova in ChatGPT e incolla per primo il **Prompt di stile** qui sotto.
2. Poi incolla un prompt alla volta (una immagine per messaggio: vengono più coerenti).
3. Salva ogni immagine con il **nome file indicato** (vanno bene `.png`, `.jpg`, `.webp`).
4. Mettile nella cartella indicata dentro `public/assets/`, oppure mandamele qui e le inserisco io.

**Ordine consigliato** (se hai poco tempo fermati dove vuoi, il resto resta con i segnaposto):

| Priorità | Cosa | Quante |
|---|---|---|
| 1 | Personaggi | 10 |
| 2 | Logo, retro carta, 3 sfondi | 5 |
| 3 | Stanze del livello che giocherete (sono quelle che si vedono di più sul tabellone) | 6–9 |
| 3b | Oggetti dello stesso livello | 6–9 |
| 4 | Tutto il resto (altri livelli, copertine, carte evento, pavimenti) | ~35 |

---

## Prompt di stile (da incollare per primo)

```
Da ora in poi crea tutte le immagini con lo stesso identico stile, per un gioco da tavolo investigativo a tema Natale e Capodanno intitolato "Giallo di Mezzanotte".

STILE: illustrazione 3D da film d'animazione, look "giocattolo da collezione in vinile / plastilina", forme morbide e arrotondate, proporzioni caricaturali, materiali leggermente lucidi, luce calda da festa con un controluce blu notte, ombre morbide, colori saturi ma eleganti.
PALETTE: blu notte profondo, oro caldo, rosso natalizio, verde abete, bianco neve, con piccoli accenti di luci colorate.
ATMOSFERA: divertente, ironica, festosa, con un pizzico di mistero (è un giallo comico, niente di cupo o violento).
REGOLE: nessun testo, nessuna scritta, nessun logo, nessuna cornice, nessun bordo. Soggetto centrato e ben leggibile anche in piccolo. Mantieni lo stesso stile, la stessa luce e lo stesso livello di dettaglio in tutte le immagini della serie.
Rispondimi solo "ok" e aspetta i prossimi prompt.
```

---

## 1. Personaggi — cartella `public/assets/characters/`

Formato: **quadrato 1024×1024, sfondo trasparente**, busto (dalla vita in su), testa grande, sguardo in camera.
Nel gioco diventano il medaglione sopra la pedina 3D, la carta sospettato e l'avatar sul telefono.

Per le **4 persone reali** allega la foto al messaggio insieme al prompt.

### `pow3r.png` — Pow3r, "Il Pro Player" (allega una sua foto)
```
Usa la foto allegata come riferimento per i tratti del viso e i capelli, e trasformala in una caricatura 3D simpatica e affettuosa nello stile della serie. Personaggio: "Il Pro Player", un gamer competitivo che tratta ogni cosa come una finale mondiale. Busto, testa grande, espressione concentratissima e un po' esaltata, sopracciglio alzato. Cuffie da gaming al collo, felpa sportiva arancione e nera da squadra esport, in una mano un controller stretto come un trofeo, cappellino da festa di Capodanno storto in testa. Sfondo trasparente, formato quadrato.
```

### `lucy.png` — Lucy L3in, "La Streamer" (allega una sua foto)
```
Usa la foto allegata come riferimento per i tratti del viso e i capelli, e trasformala in una caricatura 3D simpatica e affettuosa nello stile della serie. Personaggio: "La Streamer", sempre in diretta anche al cenone. Busto, testa grande, sorriso smagliante mentre saluta una chat invisibile con la mano. Cuffie da streaming con microfono, felpa rosa e viola, un piccolo ring light acceso che le illumina il viso come un'aureola, coriandoli sulle spalle. Sfondo trasparente, formato quadrato.
```

### `beppe.png` — Beppe, "Il Re della Serata" (allega la sua foto)
```
Usa la foto allegata come riferimento per i tratti del viso, e trasformala in una caricatura 3D simpatica e affettuosa nello stile della serie. Personaggio: "Il Re della Serata", quello che conosce tutti e ha sempre un posto in lista. Ragazzo giovane con capelli ricci scuri voluminosi sopra e corti ai lati, piccoli orecchini a cerchio, collanina sottile, polo in maglia color crema senza maniche, braccio destro interamente tatuato con una Medusa dal volto femminile e serpenti (il tatuaggio ben visibile e un po' esagerato). Busto, testa grande, mezzo sorriso sicuro di sé, un calice di spumante alzato per il brindisi, stelle filanti tra i ricci. Sfondo trasparente, formato quadrato.
```

### `enza.png` — Enza, "La Creator" (allega una sua foto)
```
Usa la foto allegata come riferimento per i tratti del viso e i capelli, e trasformala in una caricatura 3D simpatica e affettuosa nello stile della serie. Personaggio: "La Creator", che prima fa la storia e poi mangia. Busto, testa grande, espressione entusiasta da "ciao ragazzi". In una mano uno smartphone su un piccolo treppiede con luce ad anello, nell'altra un pacco regalo mezzo aperto da unboxing, outfit elegante da veglione con dettagli dorati. Sfondo trasparente, formato quadrato.
```

### `nonna.png` — Nonna Assunta, "La Regina del Cenone"
```
Caricatura 3D nello stile della serie: nonna italiana bassa e robusta, capelli grigi raccolti a crocchia, occhiali, grembiule a fiori sopra un vestito viola, sguardo severo ma affettuoso. Tiene un mestolo di legno come uno scettro e un vassoio di lasagne fumanti. Busto, testa grande, sfondo trasparente, formato quadrato.
```

### `franco.png` — Zio Franco, "Il Petardaro"
```
Caricatura 3D nello stile della serie: zio italiano sui cinquant'anni, baffi folti, pochi capelli, maglione rosso natalizio troppo stretto, sorriso furbo. Tiene un mazzo di fuochi d'artificio e petardi sotto il braccio e un accendino nell'altra mano, una guancia un po' annerita dal fumo. Busto, testa grande, sfondo trasparente, formato quadrato.
```

### `dj.png` — DJ Panettone, "Il Vocalist"
```
Caricatura 3D nello stile della serie: DJ vocalist da veglione, occhiali da sole specchiati anche di notte, giacca azzurra glitterata, una cuffia appoggiata su un orecchio, microfono in mano e l'altra mano alzata al cielo. In testa un cappello a forma di panettone. Busto, testa grande, espressione esaltata, sfondo trasparente, formato quadrato.
```

### `sharon.png` — Cugina Sharon, "Tornata da Londra"
```
Caricatura 3D nello stile della serie: ragazza alla moda appena tornata da Londra, cappotto verde acqua oversize, sciarpa tartan, unghie lunghissime, bicchiere di caffè da asporto in una mano, espressione snob e annoiata con un sopracciglio alzato. Un piccolo spillo con un autobus rosso a due piani sul bavero. Busto, testa grande, sfondo trasparente, formato quadrato.
```

### `elfo.png` — Elfo Gennarino, "Il Sindacalista"
```
Caricatura 3D nello stile della serie: elfo di Babbo Natale in sciopero, orecchie a punta, cappello verde con campanellino, gilet verde da lavoro, braccia conserte ed espressione imbronciata e battagliera. Tiene un piccolo cartello di protesta completamente vuoto (senza scritte) e un fischietto al collo. Busto, testa grande, sfondo trasparente, formato quadrato.
```

### `vicino.png` — Rag. Fumagalli, "Il Vicino di Casa"
```
Caricatura 3D nello stile della serie: vicino di casa pignolo sui sessant'anni, vestaglia grigio-azzurra sopra il pigiama, pantofole, occhiali sulla punta del naso, sguardo sospettoso. In una mano un taccuino dove annota tutto, nell'altra un piattino con una fetta di cotechino rubata dal buffet. Busto, testa grande, sfondo trasparente, formato quadrato.
```

---

## 2. Interfaccia — cartella `public/assets/ui/`

### `logo.png` — 1536×1024, sfondo trasparente
```
Logo-titolo per un gioco da tavolo investigativo comico di Natale e Capodanno. Composizione: una grande lente d'ingrandimento dorata dentro cui si vede un orologio che segna la mezzanotte, circondata da fuochi d'artificio, un rametto di vischio, un cappello di Babbo Natale appeso al manico e coriandoli. Stile 3D della serie, lucido e festoso. Lascia libera la fascia bassa dell'immagine (il titolo lo aggiunge il gioco). Nessun testo. Sfondo trasparente, formato orizzontale.
```

### `retro-carta.png` — 1024×1536 (verticale)
```
Retro di una carta da gioco, formato verticale. Fondo blu notte con un motivo elegante e ripetuto di fiocchi di neve, stelline e piccoli punti interrogativi dorati. Al centro un medaglione dorato con una lente d'ingrandimento e un orologio a mezzanotte. Bordo interno sottile oro. Stile della serie, simmetrico, nessun testo.
```

### Sfondi dei tre livelli — 1536×1024 (orizzontale)
Stanno dietro al tabellone 3D: devono essere **panorami ampi, con la parte bassa-centrale poco dettagliata**.

`sfondo-facile.jpg`
```
Panorama notturno di montagna innevata la sera della Vigilia: cielo blu notte pieno di stelle, abeti carichi di neve ai lati, in lontananza una baita di legno con le finestre accese e il fumo dal camino, neve che cade piano. Stile della serie. La parte centrale e bassa dell'immagine deve essere un semplice pendio innevato in penombra, senza dettagli. Nessun testo, formato orizzontale.
```

`sfondo-medio.jpg`
```
Panorama notturno dalla terrazza di una villa elegante la notte di Capodanno: skyline di città in lontananza, fuochi d'artificio dorati e rossi nel cielo blu notte, fili di lucine calde in alto, colonne e siepi illuminate ai lati. Stile della serie. La parte centrale e bassa deve essere un pavimento scuro e lucido in penombra, senza dettagli. Nessun testo, formato orizzontale.
```

`sfondo-difficile.jpg`
```
Panorama notturno del Polo Nord: aurora boreale verde e viola nel cielo, in lontananza la fabbrica di Babbo Natale con ciminiere a strisce bianche e rosse e una grande torre con l'orologio, iceberg e pali a bastoncino di zucchero ai lati. Stile della serie. La parte centrale e bassa deve essere una distesa di ghiaccio in penombra, senza dettagli. Nessun testo, formato orizzontale.
```

### Copertine dei livelli (schermata di scelta) — 1536×1024
`cover-facile.jpg`
```
Scena comica da giallo: un tavolo di legno in una baita di montagna con un vassoio vuoto, briciole e una sola uvetta illuminata da un fascio di luce come una scena del crimine, una lente d'ingrandimento appoggiata accanto, camino acceso sullo sfondo. Stile della serie, nessun testo, formato orizzontale.
```
`cover-medio.jpg`
```
Scena comica da giallo: un secchiello del ghiaccio dorato con una bottiglia di spumante dall'aria sospetta e un'etichetta strappata, calici pronti per il brindisi, coriandoli, sullo sfondo una sala da ballo elegante con una palla da discoteca. Un fascio di luce illumina la bottiglia. Stile della serie, nessun testo, formato orizzontale.
```
`cover-difficile.jpg`
```
Scena comica da giallo: l'interno di una grande torre dell'orologio al Polo Nord, con ingranaggi dorati e al centro un piedistallo vuoto illuminato da un fascio di luce, impronte nella neve che si allontanano, una renna che sbircia da una finestra. Stile della serie, nessun testo, formato orizzontale.
```

### Carte evento — 1024×1024, sfondo trasparente
| File | Prompt (aggiungi: "Oggetto singolo centrato, stile della serie, sfondo trasparente, nessun testo, quadrato") |
|---|---|
| `evento-slitta.png` | Una slitta rossa con razzi turbo accesi e scia di scintille |
| `evento-regalo.png` | Un pacco regalo incartato male con carta di giornale e un fiocco riutilizzato |
| `evento-vischio.png` | Un rametto di vischio con un paio di occhi curiosi che sbirciano da dietro |
| `evento-bis.png` | Un piatto di lenticchie fumanti con due cucchiai incrociati |
| `evento-scambio.png` | Due pacchi regalo che si scambiano di posto con frecce circolari dorate |

---

## 3. Oggetti — cartella `public/assets/objects/`

Formato: **1024×1024, sfondo trasparente**.
A ogni riga aggiungi in fondo: *"Oggetto singolo centrato e leggermente inclinato, stile della serie, come un indizio da collezione, sfondo trasparente, nessun testo, quadrato."*

### Livello Facile — Il Panettone Scomparso
| File | Prompt |
|---|---|
| `slittino.png` | Uno slittino di legno truccato con alettone, strisce da corsa e un piccolo motore a razzo |
| `calza.png` | Una calza della Befana gigantesca e rattoppata, a righe rosse e bianche, deformata come se nascondesse qualcosa di grosso |
| `mestolo.png` | Un grande mestolo di legno sporco di polenta gialla |
| `sciarpa.png` | Una sciarpa di lana lunghissima a righe colorate, arrotolata in mille spire |
| `schiaccianoci.png` | Uno schiaccianoci natalizio a forma di soldatino con l'aria colpevole e qualche briciola sui baffi |
| `thermos.png` | Un thermos d'acciaio da montagna con il tappo-tazza pieno di vin brulé fumante, con stecca di cannella e fetta d'arancia |

### Livello Medio — Lo Spumante Sabotato
| File | Prompt |
|---|---|
| `imbuto.png` | Un imbuto d'oro lucidissimo con qualche goccia di spumante |
| `cavatappi.png` | Un vecchio cavatappi di famiglia con manico in legno intagliato e un tappo di sughero ancora infilzato |
| `tanica.png` | Una tanica di plastica trasparente piena di gazzosa con le bollicine quasi sparite |
| `trombetta.png` | Una trombetta di carta da Capodanno ammaccata e stonata, con striscioline colorate |
| `lenticchie.png` | Un sacchetto di iuta di lenticchie portafortuna con un quadrifoglio e una moneta d'oro |
| `mutande.png` | Un paio di boxer rossi portafortuna di Capodanno piegati con un fiocco dorato |
| `zampone.png` | Uno zampone intero e lucido, impugnato come una clava, su un tagliere |
| `stella.png` | Un rotolo di stelle filanti colorate che si srotola come un lazo |

### Livello Difficile — Il Furto della Mezzanotte
| File | Prompt |
|---|---|
| `campanella.png` | Una campanella d'oro con una spirale ipnotica disegnata sopra e onde che si irradiano |
| `bastoncino.png` | Un bastoncino di zucchero bianco e rosso con la punta affilata come una matita |
| `carbone.png` | Un pezzo di carbone nero lucidissimo appoggiato su un cuscino di velluto rosso, come un gioiello |
| `renna.png` | Una renna giocattolo meccanica con antenna e un telecomando accanto |
| `carta.png` | Un rotolo di carta regalo rossa a pois con il lato adesivo appiccicoso che si attacca a tutto |
| `fiocco.png` | Un nastro regalo rosso annodato a forma di lazo da cowboy |
| `palla.png` | Una palla di vetro con la neve, con dentro una piccola sorpresa misteriosa che brilla |
| `lista.png` | Una pergamena arrotolata con righe cancellate e corrette a penna e un timbro (senza parole leggibili) |
| `cioccolata.png` | Una tazza di cioccolata calda con panna e marshmallow da cui escono vapori a forma di "zzz" |

---

## 4. Stanze del tabellone — cartella `public/assets/rooms/`

Sono le immagini più importanti: ognuna diventa **il pavimento della stanza sul tabellone 3D** (la stanza ha già muri, porte e insegna col nome fatti dal gioco) e anche l'illustrazione della carta "Luogo".

Formato: **1536×1024 orizzontale (3:2)**, sfondo pieno, **vista perfettamente dall'alto**.

Incolla questo prima di iniziare le stanze:

```
Ora facciamo le STANZE del tabellone. Ogni immagine è la pianta di una stanza VISTA PERFETTAMENTE DALL'ALTO (vista zenitale a 90°, come la casella di un gioco da tavolo), formato orizzontale 3:2.
Regole per tutte le stanze:
- si vede solo l'interno: pavimento e arredi visti da sopra, che riempiono tutta l'immagine fino ai bordi. NIENTE muri in prospettiva, niente soffitto, niente cornice, niente bordo bianco;
- arredi e oggetti disposti soprattutto lungo i bordi e negli angoli; la zona centrale-bassa resta pavimento libero (lì si appoggiano le pedine);
- stesso stile 3D "giocattolo" della serie, stessa luce calda, ombre morbide, colori ricchi;
- nessun personaggio, nessuna scritta, nessun testo.
Rispondimi "ok" e aspetta le stanze.
```

Poi una stanza per messaggio: *"Stanza vista dall'alto: …"* seguita dalla descrizione.

### Livello Facile — Baita Fiocco di Neve
| File | Descrizione |
|---|---|
| `cucina.png` | cucina rustica di baita: pavimento in cotto, stufa a legna con un pentolone di polenta, tavolo di legno con un vassoio vuoto pieno di briciole, credenza, mestoli, trecce d'aglio |
| `salotto.png` | salotto con camino acceso su un lato, pavimento in legno, tappeto rosso, divano con plaid scozzese, albero di Natale in un angolo, calze appese, regali |
| `sauna.png` | sauna tutta in legno chiaro: panche lungo i bordi, stufa con pietre calde, secchio e mestolo di legno, asciugamani, un cappello di Babbo Natale dimenticato, vapore leggero |
| `terrazza.png` | terrazza di legno coperta di neve: pupazzo di neve in un angolo, impronte nella neve, slittino, lanterne, ringhiera con lucine colorate |
| `cantina.png` | cantina di montagna: pavimento in pietra, forme di formaggio su scaffali, salami, botti, casse di bottiglie impolverate, una lanterna |
| `legnaia.png` | legnaia: pavimento di terra battuta e trucioli, cataste ordinate di ceppi lungo i bordi, ceppo con l'ascia piantata, carriola, segatura |

### Livello Medio — Villa Bollicine
| File | Descrizione |
|---|---|
| `guardaroba.png` | guardaroba elegante: moquette bordeaux, stand pieni di cappotti e pellicce, cappelli, sciarpe ammucchiate, bancone con i numeretti |
| `ballo.png` | sala da ballo: pavimento a scacchi bianco e nero lucidissimo, riflessi di luci colorate da palla da discoteca, consolle del DJ su un lato, palloncini dorati, coriandoli a terra |
| `vini.png` | cantina dei vini: pavimento in pietra, botti lungo i muri, scaffali di bottiglie, tavolino da degustazione, un secchiello del ghiaccio vuoto e sospetto |
| `tombola.png` | sala della tombola: parquet, tavolone verde con cartelle, numeri e fagioli sparsi, sacchetto dei numeri, sedie spostate, premi impacchettati |
| `cucinav.png` | cucina di villa in pieno caos da cenone: pavimento a piastrelle, isola centrale spostata su un lato con cotechino e lenticchie, pile di piatti, pentole fumanti |
| `garage.png` | garage: pavimento di cemento con macchie d'olio, auto d'epoca coperta da un telo, scatoloni di addobbi, una cassa di fuochi d'artificio, attrezzi |
| `panoramica.png` | terrazza panoramica: pavimento in pietra chiara, balaustra, tavolini con calici, fioriere illuminate, coperte, bagliori colorati dei fuochi d'artificio riflessi a terra |
| `bagno.png` | bagno degli ospiti lussuoso: marmo bianco e oro, vasca con i piedini, lavandino pieno di coriandoli, tappetino, bottiglie nascoste dietro la tenda |

### Livello Difficile — Polo Nord S.p.A.
| File | Descrizione |
|---|---|
| `fabbrica.png` | fabbrica del carbone: pavimento metallico annerito, forni accesi lungo i bordi, nastri trasportatori di carbone, carrelli, mucchi di carbone |
| `officina.png` | officina dei giocattoli: parquet colorato, banchi da lavoro lungo i bordi con trenini, orsetti a metà, barattoli di vernice, nastri e trucioli |
| `stalla.png` | stalla delle renne: paglia a terra, box di legno lungo i bordi, mangiatoie, finimenti con campanelli, secchi di carote |
| `mensa.png` | mensa degli elfi: pavimento a scacchi rosso e bianco, tavoli lunghi e bassi con panche, vassoi di biscotti, distributore di cioccolata calda |
| `torre.png` | interno della torre dell'orologio: pavimento circolare con un grande quadrante disegnato, ingranaggi dorati giganti lungo i bordi, al centro in alto un piedistallo vuoto illuminato |
| `ufficio.png` | ufficio di Babbo Natale: tappeto rosso, scrivania enorme con mappamondo e pile di liste, poltrona rossa, camino, latte e biscotti |
| `pista.png` | pista di decollo della slitta: ghiaccio lucido con strisce e frecce dipinte, luci di segnalazione ai bordi, slitta parcheggiata in un angolo, manica a vento |
| `deposito.png` | deposito regali: pavimento di cemento chiaro, scaffali e pile altissime di pacchi colorati lungo i bordi, carrelli, nastri |
| `lettere.png` | sala delle lettere: parquet coperto di buste, sacchi di posta, tavoli di smistamento, casellari lungo i bordi, timbri e ceralacca |

### Pavimento dei corridoi (facoltativo) — cartella `public/assets/ui/`
Texture quadrata 1024×1024 che si ripete tra una stanza e l'altra.
| File | Prompt |
|---|---|
| `pavimento-facile.jpg` | Texture vista dall'alto, ripetibile senza giunte: assi di legno coperte da un velo di neve fresca con qualche impronta, stile della serie, nessun oggetto, nessun testo, quadrata |
| `pavimento-medio.jpg` | Texture vista dall'alto, ripetibile senza giunte: marmo scuro blu notte con venature dorate e qualche coriandolo, stile della serie, nessun oggetto, nessun testo, quadrata |
| `pavimento-difficile.jpg` | Texture vista dall'alto, ripetibile senza giunte: lastre di ghiaccio azzurro con crepe sottili e brillantini, stile della serie, nessun oggetto, nessun testo, quadrata |

---

## Riepilogo cartelle

```
public/assets/
  characters/   pow3r · lucy · beppe · enza · nonna · franco · dj · sharon · elfo · vicino
  objects/      (23 file, nomi nelle tabelle sopra)
  rooms/        (23 file, nomi nelle tabelle sopra) — i pavimenti delle stanze, visti dall'alto
  ui/           logo · retro-carta · sfondo-* · cover-* · evento-* · pavimento-*
```

Consigli pratici:
- Se un personaggio esce poco somigliante, scrivi a ChatGPT: *"Stesso stile, ma avvicinati di più alla foto: mantieni [capelli / barba / forma del viso]"*.
- Se lo stile cambia tra un'immagine e l'altra, scrivi: *"Rifalla con lo stesso identico stile e la stessa luce della prima immagine di questa chat"*.
- Se lo sfondo non esce trasparente, chiedi: *"Stessa immagine ma con sfondo completamente trasparente, PNG"*.
