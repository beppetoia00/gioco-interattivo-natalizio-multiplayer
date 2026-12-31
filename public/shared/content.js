// ============================================================
//  GIALLO DI MEZZANOTTE — contenuti del gioco
//  Qui puoi cambiare nomi, battute, personaggi, oggetti e luoghi
//  senza toccare il resto del codice.
// ============================================================

// I primi 4 sono le caricature delle persone reali; gli altri sono inventati.
// L'ordine conta: i primi della lista sono sempre tra i sospettati.
export const CHARACTERS = [
  {
    id: 'pow3r', name: 'Pow3r', role: 'Il Pro Player', emoji: '🎮', color: '#ff5a1f',
    tagline: '«Non è colpa mia, è il ping, porca di quella troia. E voi siete scarsi di merda.»',
    bio: 'Tratta la tombola come una finale mondiale e smadonna in tre lingue se esce il numero sbagliato. Cuffie al collo pure al cenone, urla "GG" al brindisi e non vede la luce del sole dal 2016: ha il colorito di una mozzarella scaduta e la vita sociale di un cadavere. Se schiatta in cameretta ve ne accorgete dal ping, e non fregherà un cazzo a nessuno.',
    confession: '«Sì, sono stato io, e l\'ho fatto meglio di come voi coglioni fate qualsiasi cosa nella vostra vita di merda. Clippatela e andate a fare in culo. GG, scarsi del cazzo.»',
  },
  {
    id: 'lucy', name: 'Lucy L3in', role: 'La Streamer', emoji: '🎀', color: '#ff4fa3',
    tagline: '«Benvenuti in live, stronzetti! Mollate il sub o levatevi dal cazzo, morti di fame.»',
    bio: 'Saluta la chat pure dal cesso. Ha sostituito le candele con una ring light, ringrazia per il sub quando le passi il sale e al tuo funerale chiederebbe la password del Wi-Fi per fare la react alla bara. A telecamera spenta ha il carisma di un termosifone rotto e la simpatia di una cartella esattoriale: senza filtri non la riconosce manco sua madre, cazzo.',
    confession: '«Ok chat, sono stata io, porca troia. Ma avete visto che contenuto? Clip, sub e non rompetemi i coglioni, poveracci di merda.»',
  },
  {
    id: 'beppe', name: 'Beppe', role: 'Il Re della Serata', emoji: '🕺', color: '#2ecc71',
    tagline: '«Tranqui, siamo in lista. Forse. Che cazzo ne so, chiedi alla Medusa, coglione.»',
    bio: 'Ricci scolpiti e polo smanicata anche a meno cinque, perché "la manica tatuata deve respirare, cazzo". Conosce per nome tutti i buttafuori d\'Italia ma non saprebbe scrivere "buttafuori" senza correttore, quel somaro. La Medusa sul braccio ha più neuroni di lui e, a differenza sua, almeno una volta ha lasciato qualcuno di sasso. Lui al massimo lascia il conto da pagare, lo stronzo.',
    confession: '«Raga, me l\'ha detto la Medusa sul braccio. Io eseguo e basta: è l\'unica testa pensante che ho addosso, porca puttana. E adesso levatevi dai coglioni, che ho serata.»',
  },
  {
    id: 'enza', name: 'Enza', role: 'La Creator', emoji: '🤳', color: '#f5c518',
    tagline: '«Ferma, rifacciamola che sembravo un cesso a pedali. E tu levati dall\'inquadratura, cazzo.»',
    bio: 'Prima si fa la storia, poi si mangia, e intanto muoiono di freddo il cenone e la voglia di vivere di chi le sta intorno. Fa l\'unboxing di qualsiasi cosa, compresi i regali degli altri e, se serve all\'algoritmo, pure di un\'urna cineraria ancora tiepida. Quaranta take del cazzo per un video di merda che guardano in dodici: otto parenti e quattro per sbaglio.',
    confession: '«Mi serviva per un video, porca puttana. Link in bio per le scuse ufficiali, e mettete like, pezzenti di merda, che l\'engagement fa cagare.»',
  },
  {
    id: 'cristal', name: 'Cristal', role: 'La Cantante', emoji: '🎤', color: '#00c2ff',
    tagline: '«Zitti tutti, cazzo, che sto scaldando la voce. E no, non era una stecca: era jazz, ignoranti di merda.»',
    bio: 'Canta. Sempre, ovunque, soprattutto quando nessuno gliel\'ha chiesto: al cenone attacca un acuto tra il primo e il secondo e i bicchieri chiedono asilo politico. Fa il soundcheck pure per dire "auguri", vuole il riverbero anche al cesso e se non la applaudi ti fissa con quello sguardo da funerale finché non ti senti una merda. Tutta in nero, calice di rosso sempre in mano "per la gola", dice lei. Porta il nome di uno champagne da trecento euro e come lui fa il botto: peccato che lo faccia a ogni ritornello, porca troia.',
    confession: '«Sì, sono stata io. E l\'ho fatto in tonalità, a differenza di voi che stonate pure a respirare, porca troia. Adesso zitti che faccio il bis, e versatemi da bere, pezzenti.»',
  },
  {
    id: 'gabriel', name: 'Gabriel', role: 'Il Musicista', emoji: '🎶', color: '#5b6cff',
    tagline: '«Aspetta, ti faccio sentire una cosa che ho scritto stanotte.» (Sono le stesse quattro note del cazzo dell\'altra volta.)',
    bio: 'Suona. Lo sai perché te lo dice entro quaranta secondi da quando lo conosci, con la faccia annoiata di chi è troppo artista per questa tavolata di merda. Guancia sulla mano, smanicato pure con meno cinque fuori, e a qualsiasi domanda, compreso "mi passi il pane?", risponde "sto lavorando a un progetto". Al veglione sequestra la cassa, mette un suo pezzo e fissa tutti finché qualcuno non dice "bello". Ha un serpente tatuato sul braccio che tiene il tempo meglio di lui, cazzo. Porta il nome di un arcangelo, ma l\'unica annunciazione che fa è "raga, arrivo tra cinque minuti", due ore prima di arrivare.',
    confession: '«Sì, sono stato io. Chiamatela performance, capre: l\'arte non la capite manco se ve la suono in faccia, porca troia. Adesso zitti, che parte l\'assolo.»',
  },
  {
    id: 'antonello', name: 'Antonello', role: 'Lo Chef', emoji: '🍳', color: '#7ed321',
    tagline: '«Chi cazzo ha scotto la pasta? Fuori dalla mia cucina, bestie, prima che vi impiatti.»',
    bio: 'Chef. Impiatta tre piselli con la pinzetta, ci striscia sotto una virgola di salsa e la chiama "esperienza", poi ti presenta un conto che pare una rapina. In cucina urla come un sergente con le emorroidi, a casa mangia tonno dalla scatoletta in piedi davanti al frigo. Assaggia il ragù della nonna e scuote la testa, lo stronzo. Ha perso più capelli che stelle Michelin, e di stelle non ne ha mai vista mezza, cazzo.',
    confession: '«Sì, chef. Sono stato io, ed era pure cotto alla perfezione, porca troia. Voi non distinguete un soffritto da una scoreggia: zitti e mangiate, capre.»',
  },
  {
    id: 'andrea', name: 'Andrea', role: 'L\'Osteopata', emoji: '🦴', color: '#1abc9c',
    tagline: '«Rilassati, è tutta postura.» (CRAC.) «Fanno ottanta euro, e sei ancora storto di merda.»',
    bio: 'Osteopata. Ti guarda camminare tre secondi e ha già deciso che hai il bacino storto, la cervicale da buttare e ottanta euro di troppo nel portafoglio. Scrocchia il collo alla gente senza chiedere il permesso, pure in fila al buffet, e ogni tuo problema, dal mal di schiena al divorzio, "parte dal diaframma, cazzo". Ha le mani gelate, il ciuffo più gonfio dell\'agenda e ti rivede sempre "tra dieci giorni", finché campi o finché paghi.',
    confession: '«Sì, sono stato io. Ma era tutto bloccato, cazzo: ho solo dato una sbloccata. Rivediamoci tra dieci giorni, sono altri ottanta euro, catorci di merda.»',
  },
  {
    id: 'nonna', name: 'Nonna Assunta', role: 'La Regina del Cenone', emoji: '👵', color: '#9b59b6',
    tagline: '«Hai mangiato? Mangia, che sembri un morto di fame. E pure brutto come la merda.»',
    bio: 'Cucina per quaranta anche se siete in dieci, e chi avanza qualcosa esce dal testamento a calci in culo. Ha seppellito due mariti e nessuno ha mai chiesto cosa cazzo ci fosse nel ragù. Vi vuole bene a tutti uguale, cioè un cazzo, e ha già deciso chi di voi non merita di arrivare alla Befana. Il servizio buono? "Lo userete al mio funerale, stronzi ingrati".',
    confession: '«Sì, sono stata io. Ho novantun anni: che cazzo mi fate, l\'ergastolo? Tanto vi seppellisco tutti, uno per uno. Adesso sedetevi e mangiate, disgraziati pezzi di merda.»',
  },
  {
    id: 'franco', name: 'Zio Franco', role: 'Il Petardaro', emoji: '🧨', color: '#e74c3c',
    tagline: '«Sono legali. Più o meno. Fatti i cazzi tuoi, testa di minchia.»',
    bio: 'Arriva col bagagliaio pieno di botti comprati "da un amico" che nel frattempo è latitante. Gli restano otto dita, un occhio e mezzo, zero punti sulla patente e ancora meno cervello. Al pronto soccorso ha la tessera fedeltà, al bar un conto aperto dal 1998, e a ogni Capodanno la famiglia fa il toto-amputazione sperando nel colpo grosso, cazzo.',
    confession: '«Volevo solo fare il botto, porca troia. L\'ultima volta ci ho rimesso un mignolo, stavolta la fedina penale. Tanto il dito medio per voi stronzi ce l\'ho ancora.»',
  },
];

// Carte Brindisi: si girano quando ci si ferma su una Casella Brindisi nei corridoi.
// kind: 'good' = colpo di fortuna, 'bad' = fuori strada, 'chaos' = può andare in tutti e due i modi.
export const EVENTS = {
  slitta:     { id: 'slitta',     kind: 'good',  name: 'Slitta Turbo',            icon: '🛷', text: 'Voli subito nella stanza che cazzo ti pare e ci fai la tua ipotesi. Goditela: è l\'unica cosa che decolla nella tua vita di merda.' },
  regalo:     { id: 'regalo',     kind: 'good',  name: 'Regalo Riciclato',        icon: '🎁', text: 'Come il regalo di tua zia: fa cagare, ma almeno serve. Un indizio svelato a tutti, pure a quel coglione che dopo un\'ora non ha ancora capito le regole.' },
  soffiata:   { id: 'soffiata',   kind: 'good',  name: 'Soffiata del Portinaio',  icon: '🤫', text: 'Il portinaio sa tutto di tutti, comprese le corna che porti. Per una mancia canta: un indizio solo per te, stronzo fortunato. Guardalo sul telefono e muto.' },
  vischio:    { id: 'vischio',    kind: 'good',  name: 'Spia sotto il Vischio',   icon: '🌿', text: 'Tanto sotto il vischio non ti bacia nessuno, nemmeno per pietà: scegli un giocatore e sbirciagli una carta a caso, guardone di merda.' },
  bis:        { id: 'bis',        kind: 'good',  name: 'Bis di Lenticchie',       icon: '🥄', text: 'Dicono che portino soldi. A te, morto di fame, portano solo un altro lancio di dadi: rilancia e muovi di nuovo quel culo flaccido.' },
  scambio:    { id: 'scambio',    kind: 'chaos', name: 'Scambio dei Regali',      icon: '🔀', text: 'Scambi una carta a caso con un altro giocatore. Può andarti di merda, come del resto tutta la tua vita del cazzo.' },
  trenino:    { id: 'trenino',    kind: 'chaos', name: 'Trenino di Capodanno',    icon: '🚂', text: 'Parte il trenino del cazzo e lo zio ubriaco ti ha già agganciato i fianchi: finisci in una stanza a caso. Lì un\'ipotesi la fai, se sopravvivi alla vergogna.' },
  ghiaccio:   { id: 'ghiaccio',   kind: 'bad',   name: 'Lastra di Ghiaccio',      icon: '🧊', text: 'Scivoli come la nonna sul vialetto, ma tu purtroppo il femore non te lo rompi, stronzo: torni dritto da dove sei partito. Tutta strada buttata nel cesso.' },
  abbiocco:   { id: 'abbiocco',   kind: 'bad',   name: 'Abbiocco da Cenone',      icon: '😴', text: 'Terzo piatto di lasagne e crolli sul divano con la bava alla bocca, già pronto per l\'obitorio: salti il prossimo turno. Nessuno sentirà la tua mancanza.' },
  figuraccia: { id: 'figuraccia', kind: 'bad',   name: 'Figuraccia al Brindisi',  icon: '🙈', text: 'Rovesci lo spumante addosso alla nonna e ti cadono le carte davanti a tutti: una carta della tua mano ora la vedono pure i muri. Complimenti, coglione.' },
};

// ------------------------------------------------------------
//  I TRE LIVELLI
//  rooms: col/row = posizione della stanza nella pianta (grid = [colonne, righe])
//  doors: le porte della stanza, lato (N/S/W/E) + posizione lungo il lato (N/S: 0-5, W/E: 0-3)
//  brindisi: le Caselle Brindisi nei corridoi, come [colonna, riga] della griglia
//  secrets: passaggi segreti tra due stanze (botole)
// ------------------------------------------------------------
export const LEVELS = [
  {
    id: 'facile', name: 'Il Panettone Scomparso', difficulty: 'Facile', stars: 1,
    setting: 'Baita Fiocco di Neve · Vigilia di Natale',
    blurb: 'Una baita, un panettone da 7 chili e una famiglia di stronzi che si sopporta una volta l\'anno. Perfetto per scaldarsi.',
    duration: '20–30 min',
    theme: 'baita',
    story: [
      'Baita Fiocco di Neve, la sera della Vigilia. Fuori nevica, dentro ci si odia con educazione e si aspetta solo che la vecchia tiri le cuoia per spartirsi l\'eredità.',
      'Il Panettone Gigante di Nonna Assunta — 7 chili, 72 ore di lievitazione — era l\'unico cazzo di motivo per cui qualcuno andava ancora a trovare quella vecchia.',
      'Alle 23:00 qualcuno urla: sul tavolo restano le briciole, un\'uvetta solitaria e una gran voglia di prendersi a sberle, come a ogni Natale di merda.',
      'Uno di voi stronzi l\'ha fatto sparire. Scoprite CHI, CON COSA l\'ha portato via e DOVE l\'ha nascosto… prima di mezzanotte, o la nonna vi cancella dal testamento e lascia tutto al gatto, che almeno non rompe i coglioni!',
    ],
    crime: 'ha fatto sparire il panettone',
    verdict: '{who} ha fatto sparire il panettone {with}, nascondendolo {loc}. Che gran pezzo di merda!',
    escaped: 'È mezzanotte: il panettone è ormai digerito e la nonna vi ha diseredati tutti. Il colpevole l\'ha fatta franca, branco di coglioni senza speranza!',
    suspectCount: 6, maxRounds: 7, clueEvery: 1, disprove: 'all', autoNotes: true,
    penalty: { skip: 1 },
    events: ['regalo', 'regalo', 'soffiata', 'soffiata', 'slitta', 'vischio', 'bis', 'trenino', 'ghiaccio'],
    objects: [
      { id: 'slittino', name: 'Slittino Truccato', emoji: '🛷', with: 'con lo Slittino Truccato' },
      { id: 'calza', name: 'Calza della Befana XXL', emoji: '🧦', with: 'con la Calza della Befana XXL' },
      { id: 'mestolo', name: 'Mestolo della Polenta', emoji: '🥄', with: 'con il Mestolo della Polenta' },
      { id: 'sciarpa', name: 'Sciarpa Infinita', emoji: '🧣', with: 'con la Sciarpa Infinita' },
      { id: 'schiaccianoci', name: 'Schiaccianoci', emoji: '🌰', with: 'con lo Schiaccianoci' },
      { id: 'thermos', name: 'Thermos di Vin Brulé', emoji: '🍷', with: 'con il Thermos di Vin Brulé' },
    ],
    rooms: [
      { id: 'cucina', name: 'Cucina', emoji: '🍲', loc: 'in cucina', col: 0, row: 0, doors: ['S4', 'E1'] },
      { id: 'salotto', name: 'Salotto col Camino', emoji: '🔥', loc: 'nel salotto col camino', col: 1, row: 0, doors: ['W2', 'S2', 'E1'] },
      { id: 'sauna', name: 'Sauna', emoji: '♨️', loc: 'nella sauna', col: 2, row: 0, doors: ['W1', 'S1'] },
      { id: 'terrazza', name: 'Terrazza Innevata', emoji: '⛄', loc: 'sulla terrazza innevata', col: 0, row: 1, doors: ['N4', 'E1'] },
      { id: 'cantina', name: 'Cantina', emoji: '🧀', loc: 'in cantina', col: 1, row: 1, doors: ['N3', 'W2', 'E2'] },
      { id: 'legnaia', name: 'Legnaia', emoji: '🪵', loc: 'nella legnaia', col: 2, row: 1, doors: ['N1', 'W1'] },
    ],
    grid: [3, 2],
    brindisi: [[8, 6], [17, 6], [2, 6], [23, 6], [12, 6], [8, 1], [17, 11]],
  },
  {
    id: 'medio', name: 'Lo Spumante Sabotato', difficulty: 'Medio', stars: 2,
    setting: 'Villa Bollicine · Veglione di Capodanno',
    blurb: 'Il veglione dell\'anno, e qualche stronzo ha rovinato il brindisi. Più sospetti, meno aiuti, stessi coglioni.',
    duration: '30–45 min',
    theme: 'villa',
    story: [
      'Villa Bollicine, 31 dicembre. Il veglione più atteso dell\'anno: 120 euro a testa, bevande escluse, dignità pure. E voi, pezzenti, avete pagato a rate.',
      'Nel secchiello del ghiaccio riposa la Riserva Millesimata per il brindisi di mezzanotte: l\'unica cosa che rende sopportabili i parenti e le loro domande del cazzo.',
      'Alle 23:00 il primo assaggio: gazzosa sgasata, piscio di gatto. Qualcuno ha sabotato lo spumante, e affrontare da sobri l\'anno nuovo e le vostre facce di merda non se ne parla.',
      'Trovate CHI è stato, CON COSA ha fatto il danno e DOVE ha nascosto le bottiglie vere… o si brinda a gazzosa come all\'oratorio, sfigati di merda.',
    ],
    crime: 'ha sabotato lo spumante',
    verdict: '{who} ha sabotato lo spumante {with}, e ha nascosto le bottiglie {loc}. Che infame bastardo!',
    escaped: 'È mezzanotte e si brinda a gazzosa, sobri e tristi come a un funerale. Il sabotatore se la ride e voi vi attaccate al cazzo, coglioni!',
    suspectCount: 8, maxRounds: 10, clueEvery: 2, disprove: 'first', autoNotes: true,
    penalty: { skip: 2 },
    events: ['regalo', 'soffiata', 'soffiata', 'slitta', 'vischio', 'bis', 'trenino', 'ghiaccio', 'abbiocco', 'figuraccia'],
    objects: [
      { id: 'imbuto', name: 'Imbuto Dorato', emoji: '🏆', with: 'con l\'Imbuto Dorato' },
      { id: 'cavatappi', name: 'Cavatappi di Famiglia', emoji: '🍾', with: 'con il Cavatappi di Famiglia' },
      { id: 'tanica', name: 'Tanica di Gazzosa', emoji: '🧴', with: 'con la Tanica di Gazzosa' },
      { id: 'trombetta', name: 'Trombetta Stonata', emoji: '🎺', with: 'con la Trombetta Stonata' },
      { id: 'lenticchie', name: 'Lenticchie Portafortuna', emoji: '🫘', with: 'con le Lenticchie Portafortuna' },
      { id: 'mutande', name: 'Mutande Rosse', emoji: '🩲', with: 'con le Mutande Rosse' },
      { id: 'zampone', name: 'Zampone Contundente', emoji: '🍖', with: 'con lo Zampone Contundente' },
      { id: 'stella', name: 'Stella Filante', emoji: '🎊', with: 'con la Stella Filante' },
    ],
    rooms: [
      { id: 'guardaroba', name: 'Guardaroba', emoji: '🧥', loc: 'nel guardaroba', col: 0, row: 0, doors: ['E1', 'S4'] },
      { id: 'ballo', name: 'Sala da Ballo', emoji: '🪩', loc: 'nella sala da ballo', col: 1, row: 0, doors: ['W2', 'S2', 'E1'] },
      { id: 'vini', name: 'Cantina dei Vini', emoji: '🍷', loc: 'nella cantina dei vini', col: 2, row: 0, doors: ['W1', 'S2'] },
      { id: 'tombola', name: 'Sala della Tombola', emoji: '🎱', loc: 'nella sala della tombola', col: 0, row: 1, doors: ['N4', 'E1', 'S2'] },
      { id: 'cucinav', name: 'Cucina', emoji: '🍽️', loc: 'in cucina', col: 2, row: 1, doors: ['N2', 'W2', 'S3'] },
      { id: 'garage', name: 'Garage', emoji: '🚗', loc: 'in garage', col: 0, row: 2, doors: ['N2', 'E1'] },
      { id: 'panoramica', name: 'Terrazza Panoramica', emoji: '🎆', loc: 'sulla terrazza panoramica', col: 1, row: 2, doors: ['N3', 'W2', 'E2'] },
      { id: 'bagno', name: 'Bagno degli Ospiti', emoji: '🚽', loc: 'nel bagno degli ospiti', col: 2, row: 2, doors: ['N3', 'W1'] },
    ],
    grid: [3, 3],
    hub: { id: 'fontana', name: 'Fontana di Spumante', emoji: '⛲', col: 1, row: 1 },
    brindisi: [[8, 6], [17, 6], [8, 13], [17, 13], [11, 9], [14, 10], [2, 6], [23, 13]],
  },
  {
    id: 'difficile', name: 'Il Furto della Mezzanotte', difficulty: 'Difficile', stars: 3,
    setting: 'Polo Nord S.p.A. · Notte di San Silvestro',
    blurb: 'Hanno fregato il Conto alla Rovescia. Tutti sospettati, taccuino a mano e zero aiuti: arrangiatevi, cazzo.',
    duration: '45–60 min',
    theme: 'polo',
    story: [
      'Polo Nord S.p.A., l\'ultima notte dell\'anno. Contratti a chiamata, renne dopate fino agli zoccoli e un Babbo Natale panzone con tre cause di lavoro in corso.',
      'Nella Torre dell\'Orologio è custodito il Grande Conto alla Rovescia: senza di lui l\'anno nuovo non comincia, e questo anno di merda non finisce mai.',
      'Alle 23:00 suona l\'allarme: il meccanismo è sparito. Le renne sono nervose, gli elfi minacciano lo sciopero e Babbo è già al terzo amaro, come ogni sera da quando la Befana l\'ha mollato per uno più giovane.',
      'Siete tutti sospettati, nessuno escluso, pezzi di merda. Scoprite CHI l\'ha rubato, CON COSA e DOVE l\'ha nascosto — o resterete bloccati nel 31 dicembre per sempre, con questa gente del cazzo.',
    ],
    crime: 'ha rubato il Conto alla Rovescia',
    verdict: '{who} ha rubato il Conto alla Rovescia {with}, e l\'ha nascosto {loc}. Mortacci sua, che pezzo di merda!',
    escaped: 'L\'orologio non scatta: siete bloccati nel 31 dicembre per sempre, con i parenti e il trenino. Il ladro ha vinto e voi siete fottuti, teste di cazzo!',
    suspectCount: 10, maxRounds: 12, clueEvery: 0, disprove: 'first', autoNotes: false,
    penalty: { out: true },
    events: ['soffiata', 'soffiata', 'slitta', 'vischio', 'bis', 'scambio', 'scambio', 'trenino', 'ghiaccio', 'abbiocco', 'figuraccia'],
    objects: [
      { id: 'campanella', name: 'Campanella Ipnotica', emoji: '🔔', with: 'con la Campanella Ipnotica' },
      { id: 'bastoncino', name: 'Bastoncino di Zucchero Affilato', emoji: '🍭', with: 'con il Bastoncino di Zucchero Affilato' },
      { id: 'carbone', name: 'Carbone Premium', emoji: '🪨', with: 'con il Carbone Premium' },
      { id: 'renna', name: 'Renna Telecomandata', emoji: '🦌', with: 'con la Renna Telecomandata' },
      { id: 'carta', name: 'Carta Regalo Adesiva', emoji: '🎁', with: 'con la Carta Regalo Adesiva' },
      { id: 'fiocco', name: 'Fiocco-Lazo', emoji: '🎀', with: 'con il Fiocco-Lazo' },
      { id: 'palla', name: 'Palla di Neve a Sorpresa', emoji: '🔮', with: 'con la Palla di Neve a Sorpresa' },
      { id: 'lista', name: 'Lista dei Cattivi Falsificata', emoji: '📜', with: 'con la Lista dei Cattivi Falsificata' },
      { id: 'cioccolata', name: 'Cioccolata Soporifera', emoji: '☕', with: 'con la Cioccolata Soporifera' },
    ],
    rooms: [
      { id: 'fabbrica', name: 'Fabbrica del Carbone', emoji: '🏭', loc: 'nella fabbrica del carbone', col: 0, row: 0, doors: ['S4', 'E2'] },
      { id: 'officina', name: 'Officina dei Giocattoli', emoji: '🧸', loc: 'nell\'officina dei giocattoli', col: 1, row: 0, doors: ['W1', 'S3', 'E1'] },
      { id: 'stalla', name: 'Stalla delle Renne', emoji: '🦌', loc: 'nella stalla delle renne', col: 2, row: 0, doors: ['W2', 'S1'] },
      { id: 'mensa', name: 'Mensa degli Elfi', emoji: '🍪', loc: 'nella mensa degli elfi', col: 0, row: 1, doors: ['N3', 'E1', 'S1'] },
      { id: 'torre', name: 'Torre dell\'Orologio', emoji: '🕛', loc: 'nella Torre dell\'Orologio', col: 1, row: 1, doors: ['N2', 'W2', 'E1', 'S3'] },
      { id: 'ufficio', name: 'Ufficio di Babbo Natale', emoji: '🎅', loc: 'nell\'ufficio di Babbo Natale', col: 2, row: 1, doors: ['N4', 'W2'] },
      { id: 'pista', name: 'Pista della Slitta', emoji: '🛷', loc: 'sulla pista della slitta', col: 0, row: 2, doors: ['N3', 'E2'] },
      { id: 'deposito', name: 'Deposito Regali', emoji: '🎁', loc: 'nel deposito regali', col: 1, row: 2, doors: ['N2', 'W1', 'E2'] },
      { id: 'lettere', name: 'Sala delle Lettere', emoji: '✉️', loc: 'nella sala delle lettere', col: 2, row: 2, doors: ['N1', 'W2'] },
    ],
    grid: [3, 3],
    brindisi: [[8, 6], [17, 6], [8, 13], [17, 13], [2, 13], [23, 6], [13, 13], [12, 6], [0, 10], [25, 9]],
    // passaggi segreti (botole) tra stanze lontane
    secrets: [['fabbrica', 'lettere'], ['stalla', 'pista']],
  },
];

// ------------------------------------------------------------
//  Funzioni di supporto condivise tra server, TV e telefoni
// ------------------------------------------------------------
export const levelById = (id) => LEVELS.find((l) => l.id === id);

// La pianta è una griglia di caselle: ogni stanza ne occupa 6×4, i corridoi sono larghi 3
// e tutto intorno gira un bordo di 1 casella. Le misure 3D derivano da qui.
export const CELL = 4 / 3;
const RW = 6; const RD = 4; const CW = 3; const EDGE = 1;
export const ROOM_W = RW * CELL; export const ROOM_D = RD * CELL; export const GAP = CW * CELL;
export function roomXZ(level, room) {
  return {
    x: (room.col - (level.grid[0] - 1) / 2) * (ROOM_W + GAP),
    z: (room.row - (level.grid[1] - 1) / 2) * (ROOM_D + GAP),
  };
}

const boards = {};
/** La griglia di un livello: dimensioni, porte, caselle percorribili, Caselle Brindisi, passaggi segreti. */
export function boardOf(level) {
  if (boards[level.id]) return boards[level.id];
  const [cols, rows] = level.grid;
  const GC = EDGE * 2 + cols * RW + (cols - 1) * CW; const GR = EDGE * 2 + rows * RD + (rows - 1) * CW;
  const key = (x, y) => `${x},${y}`;
  const slot = (c, r) => ({ x0: EDGE + c * (RW + CW), y0: EDGE + r * (RD + CW) });
  const solid = new Set(); const rooms = {}; const doors = [];
  for (const room of level.rooms) {
    const { x0, y0 } = slot(room.col, room.row);
    rooms[room.id] = { x0, y0 };
    for (let x = x0; x < x0 + RW; x++) for (let y = y0; y < y0 + RD; y++) solid.add(key(x, y));
    for (const d of room.doors) {
      const side = d[0]; const i = Number(d.slice(1));
      const [x, y] = side === 'N' ? [x0 + i, y0 - 1] : side === 'S' ? [x0 + i, y0 + RD] : side === 'W' ? [x0 - 1, y0 + i] : [x0 + RW, y0 + i];
      doors.push({ room: room.id, side, i, x, y });
    }
  }
  let fountain = null;
  if (level.hub) { // la piazza centrale è tutta percorribile, tranne la fontana (2×2 caselle)
    const { x0, y0 } = slot(level.hub.col, level.hub.row);
    fountain = { x0: x0 + 2, y0: y0 + 1 };
    for (let x = x0 + 2; x < x0 + 4; x++) for (let y = y0 + 1; y < y0 + 3; y++) solid.add(key(x, y));
  }
  const walk = (x, y) => x >= 0 && y >= 0 && x < GC && y < GR && !solid.has(key(x, y));
  const spots = (level.brindisi || []).map(([x, y]) => key(x, y));
  const secret = {};
  (level.secrets || []).forEach(([a, b]) => { (secret[a] = secret[a] || []).push(b); (secret[b] = secret[b] || []).push(a); });
  boards[level.id] = { GC, GR, key, rooms, doors, walk, spots, secret, fountain };
  return boards[level.id];
}

/** Centro di una casella nello spazio 3D. */
export function cellXZ(level, x, y) {
  const b = boardOf(level);
  return { x: (x + 0.5 - b.GC / 2) * CELL, z: (y + 0.5 - b.GR / 2) * CELL };
}

export const SECRET_COST = 2;
/**
 * Quanto dista tutto da una posizione ({ room } oppure { cell: [x, y] }).
 * Ritorna { rooms: { id: { cost, path, secret } }, spots: { "x,y": { cost, path } } }:
 * path = le caselle da attraversare, una per passo; entrare in una stanza costa un passo in più.
 */
export function reachFrom(level, pos) {
  const b = boardOf(level); const dist = new Map(); const prev = new Map(); const q = [];
  const push = (x, y, d, from) => {
    const k = b.key(x, y);
    if (dist.has(k) || !b.walk(x, y)) return;
    dist.set(k, d); prev.set(k, from); q.push([x, y]);
  };
  if (pos.room) b.doors.filter((d) => d.room === pos.room).forEach((d) => push(d.x, d.y, 1, null));
  else if (pos.cell) push(pos.cell[0], pos.cell[1], 0, null);
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i]; const k = b.key(x, y); const d = dist.get(k);
    push(x + 1, y, d + 1, k); push(x - 1, y, d + 1, k); push(x, y + 1, d + 1, k); push(x, y - 1, d + 1, k);
  }
  const pathTo = (k) => {
    const out = [];
    for (let c = k; c; c = prev.get(c)) out.unshift(c.split(',').map(Number));
    if (!pos.room) out.shift(); // la casella di partenza non è un passo
    return out;
  };
  const rooms = {};
  for (const r of level.rooms) {
    if (r.id === pos.room) continue;
    let best = null;
    b.doors.forEach((d) => {
      if (d.room !== r.id) return;
      const k = b.key(d.x, d.y);
      if (dist.has(k) && (!best || dist.get(k) < best.d)) best = { d: dist.get(k), k };
    });
    let out = best ? { cost: best.d + 1, path: pathTo(best.k), secret: false } : { cost: Infinity, path: [], secret: false };
    if (pos.room && (b.secret[pos.room] || []).includes(r.id) && SECRET_COST <= out.cost) out = { cost: SECRET_COST, path: [], secret: true };
    rooms[r.id] = out;
  }
  const spots = {};
  b.spots.forEach((k) => { const d = dist.get(k); if (d) spots[k] = { cost: d, path: pathTo(k) }; });
  return { rooms, spots };
}
export const charById = (id) => CHARACTERS.find((c) => c.id === id);

/** Dati di una carta a partire dal suo id ("s:pow3r", "o:mestolo", "r:cucina"). */
export function cardInfo(level, cardId) {
  const [kind, id] = cardId.split(':');
  if (kind === 's') {
    const c = charById(id);
    return { id: cardId, kind, key: id, name: c.name, emoji: c.emoji, color: c.color, label: 'Sospettato' };
  }
  if (kind === 'o') {
    const o = level.objects.find((x) => x.id === id);
    return { id: cardId, kind, key: id, name: o.name, emoji: o.emoji, color: '#c0392b', label: 'Oggetto', with: o.with };
  }
  const r = level.rooms.find((x) => x.id === id);
  return { id: cardId, kind, key: id, name: r.name, emoji: r.emoji, color: '#1e8449', label: 'Luogo', loc: r.loc };
}

/** Orario mostrato sulla TV: dalle 23:00 a mezzanotte. */
export function clockFor(round, maxRounds) {
  const mins = Math.min(60, Math.round(((round - 1) / maxRounds) * 60));
  return mins >= 60 ? '00:00' : `23:${String(mins).padStart(2, '0')}`;
}
