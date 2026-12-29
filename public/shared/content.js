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
    tagline: '«Non è colpa mia, è il ping, porca di quella troia.»',
    bio: 'Tratta la tombola come una finale mondiale e smadonna in tre lingue se esce il numero sbagliato. Cuffie al collo anche al cenone, urla "GG" al brindisi e non vede la luce del sole dal 2016. Riflessi da campione, vita sociale da cadavere: se schiatta in cameretta ve ne accorgete dal ping.',
    confession: '«Sì, sono stato io, e l\'ho fatto meglio di come voi coglioni fate qualsiasi cosa. Clippatela e andate a fanculo. GG, scarsi di merda.»',
  },
  {
    id: 'lucy', name: 'Lucy L3in', role: 'La Streamer', emoji: '🎀', color: '#ff4fa3',
    tagline: '«Benvenuti in live, stronzetti! Mollate il sub o levatevi dal cazzo.»',
    bio: 'Saluta la chat anche dal cesso. Ha sostituito le candele con una ring light, ringrazia per il sub quando le passi il sale e al tuo funerale chiederebbe la password del Wi-Fi per fare la react alla bara. A telecamera spenta ha il carisma di un termosifone rotto.',
    confession: '«Ok chat, sono stata io, cazzo. Ma avete visto che contenuto? Clip, sub e non rompetemi i coglioni, poveracci.»',
  },
  {
    id: 'beppe', name: 'Beppe', role: 'Il Re della Serata', emoji: '🕺', color: '#2ecc71',
    tagline: '«Tranqui, siamo in lista. Forse. Che cazzo ne so, chiedi alla Medusa.»',
    bio: 'Ricci scolpiti e polo smanicata anche a meno cinque, perché "la manica tatuata deve respirare, cazzo". Conosce per nome tutti i buttafuori d\'Italia ma non saprebbe scrivere "buttafuori" senza correttore. La Medusa sul braccio ha più neuroni di lui e, a differenza sua, almeno una volta ha lasciato qualcuno di sasso.',
    confession: '«Raga, me l\'ha detto la Medusa sul braccio. Io eseguo e basta: è l\'unica testa pensante che ho addosso, porca troia.»',
  },
  {
    id: 'enza', name: 'Enza', role: 'La Creator', emoji: '🤳', color: '#f5c518',
    tagline: '«Ferma, rifacciamola che sembravo un cesso a pedali.»',
    bio: 'Prima si fa la storia, poi si mangia, e intanto muoiono di freddo il cenone e la voglia di vivere di chi le sta intorno. Fa l\'unboxing di qualsiasi cosa, compresi i regali degli altri e, se serve all\'algoritmo, pure di un\'urna cineraria ancora tiepida. Quaranta take per un video che guardano in dodici, di cui otto parenti.',
    confession: '«Mi serviva per un video, porca puttana. Link in bio per le scuse ufficiali, e mettete like, pezzenti.»',
  },
  {
    id: 'nonna', name: 'Nonna Assunta', role: 'La Regina del Cenone', emoji: '👵', color: '#9b59b6',
    tagline: '«Hai mangiato? Mangia, che sembri un morto di fame. E pure brutto.»',
    bio: 'Cucina per quaranta anche se siete in dieci, e chi avanza qualcosa esce dal testamento. Ha seppellito due mariti e nessuno ha mai chiesto cosa ci fosse nel ragù. Vi vuole bene a tutti uguale, cioè poco, e ha già deciso chi di voi non merita di arrivare alla Befana. Il servizio buono? "Lo userete al mio funerale, stronzi".',
    confession: '«Sì, sono stata io. Ho novantun anni: che cazzo mi fate, l\'ergastolo? Tanto vi seppellisco tutti. Adesso sedetevi e mangiate, disgraziati.»',
  },
  {
    id: 'franco', name: 'Zio Franco', role: 'Il Petardaro', emoji: '🧨', color: '#e74c3c',
    tagline: '«Sono legali. Più o meno. Fatti i cazzi tuoi.»',
    bio: 'Arriva col bagagliaio pieno di botti comprati "da un amico" che nel frattempo è latitante. Gli restano otto dita, un occhio e mezzo e zero punti sulla patente. Al pronto soccorso ha la tessera fedeltà, al bar un conto aperto dal 1998, e a ogni Capodanno la famiglia fa il toto-amputazione.',
    confession: '«Volevo solo fare il botto, cazzo. L\'ultima volta ci ho rimesso un mignolo, stavolta la fedina penale. Tanto il dito medio per voi ce l\'ho ancora.»',
  },
  {
    id: 'dj', name: 'DJ Panettone', role: 'Il Vocalist', emoji: '🎧', color: '#00c2ff',
    tagline: '«Su le mani, branco di morti di sonno!»',
    bio: 'Fa il conto alla rovescia alle 23:41 "per provare l\'impianto". Mette il trenino anche se nessuno l\'ha chiesto, soprattutto se nessuno l\'ha chiesto. Suonava ai matrimoni: sono finiti tutti in divorzio, uno direttamente in questura. Ha quarantasei anni, vive con la madre e si fa chiamare "maestro".',
    confession: '«Mi serviva il drop perfetto, e il drop richiede sacrifici. Su le mani, teste di cazzo!»',
  },
  {
    id: 'sharon', name: 'Cugina Sharon', role: 'Tornata da Londra', emoji: '💅', color: '#1abc9c',
    tagline: '«A Londra è tutta un\'altra cosa. Qui fate cagare, poveri provinciali.»',
    bio: 'Vive a Londra da sei mesi in una stanza senza finestre da 1.400 sterline, che divide con la muffa, e ha già dimenticato l\'italiano. Dice "amazing" ogni tre parole, pulisce i cessi di un pub ma su LinkedIn è "Hospitality Manager". Torna solo a Natale, per farsi pagare il volo e disprezzarvi dal vivo.',
    confession: '«It was, tipo, un momento di debolezza. Sorry not sorry: this country is a merda and you are all sfigati.»',
  },
  {
    id: 'elfo', name: 'Elfo Gennarino', role: 'Il Sindacalista', emoji: '🧝', color: '#7ed321',
    tagline: '«Sciopero! E andate tutti affanculo, Babbo compreso.»',
    bio: 'Elfo di Babbo Natale in sciopero dal 2019. Rivendica tredicesima, quattordicesima e una pensione, visto che lavora in nero da trecento anni. Alto un metro, incazzato per tre, con un fegato che non arriva alla Befana. Ha un cartello per ogni occasione, compreso "Babbo Natale padrone di merda".',
    confession: '«È stata un\'azione sindacale, cazzo. Il comunicato esce domani, la mia liquidazione mai. E Babbo Natale può baciarmi il culo.»',
  },
  {
    id: 'vicino', name: 'Rag. Fumagalli', role: 'Il Vicino di Casa', emoji: '🧐', color: '#5d7fa3',
    tagline: '«Faccio presente che sono le 21:30, cafoni maleducati.»',
    bio: 'Si lamenta del rumore dalle nove e mezza, però a mezzanotte è in prima fila al buffet a scroccare. Tiene un registro dei decibel e delle fette di cotechino altrui. Vive solo dal 2003: la moglie è "andata a comprare le sigarette" e il condominio brinda ancora per lei. Quando crepa se ne accorgeranno dalla puzza, e ci sarà la fila per non andare al funerale.',
    confession: '«A norma di regolamento condominiale, articolo 7, ero nel mio pieno diritto. E adesso abbassate quella cazzo di musica, drogati.»',
  },
];

// Carte evento ("Carte Brindisi"): si pescano quando esce 6 sul dado.
export const EVENTS = {
  slitta:  { id: 'slitta',  name: 'Slitta Turbo',          icon: '🛷', text: 'Questo turno voli dove cazzo ti pare sul tabellone. Goditela: è l\'unica cosa che decolla nella tua vita.' },
  regalo:  { id: 'regalo',  name: 'Regalo Riciclato',      icon: '🎁', text: 'Come il regalo di tua zia: fa cagare, ma serve. Un indizio svelato a tutti, anche ai più tonti!' },
  vischio: { id: 'vischio', name: 'Spia sotto il Vischio', icon: '🌿', text: 'Tanto sotto il vischio non ti bacia nessuno: scegli un giocatore e sbirciagli una carta a caso.' },
  bis:     { id: 'bis',     name: 'Bis di Lenticchie',     icon: '🥄', text: 'Dicono che portino soldi. A te, pezzente, portano due ipotesi invece di una.' },
  scambio: { id: 'scambio', name: 'Scambio dei Regali',    icon: '🔀', text: 'Scambi una carta a caso con un altro giocatore. Sì, può andarti di merda, come tutto il resto.' },
};

// ------------------------------------------------------------
//  I TRE LIVELLI
//  rooms: col/row = posizione della stanza nella pianta (grid = [colonne, righe])
//  edges: [stanzaA, stanzaB, passi]  — le porte e le caselle si disegnano da sole (una casella per passo)
// ------------------------------------------------------------
export const LEVELS = [
  {
    id: 'facile', name: 'Il Panettone Scomparso', difficulty: 'Facile', stars: 1,
    setting: 'Baita Fiocco di Neve · Vigilia di Natale',
    blurb: 'Una baita, un panettone da 7 chili e una famiglia che si sopporta una volta l\'anno. Perfetto per scaldarsi.',
    duration: '20–30 min',
    theme: 'baita',
    story: [
      'Baita Fiocco di Neve, la sera della Vigilia. Fuori nevica, dentro ci si odia con educazione e si aspetta l\'eredità.',
      'Il Panettone Gigante di Nonna Assunta — 7 chili, 72 ore di lievitazione — era l\'unico motivo per cui qualcuno andava ancora a trovare quella vecchia.',
      'Alle 23:00 qualcuno urla: sul tavolo restano le briciole, un\'uvetta solitaria e una gran voglia di menarsi, come a ogni Natale.',
      'Uno di voi stronzi l\'ha fatto sparire. Scoprite CHI, CON COSA l\'ha portato via e DOVE l\'ha nascosto… prima di mezzanotte, o la nonna vi cancella dal testamento e lascia tutto al gatto!',
    ],
    crime: 'ha fatto sparire il panettone',
    verdict: '{who} ha fatto sparire il panettone {with}, nascondendolo {loc}. Che pezzo di merda!',
    escaped: 'È mezzanotte: il panettone è ormai digerito e la nonna vi ha diseredati tutti. Il colpevole l\'ha fatta franca, branco di coglioni!',
    suspectCount: 6, maxRounds: 7, clueEvery: 1, disprove: 'all', autoNotes: true,
    penalty: { skip: 1 },
    events: ['slitta', 'regalo', 'vischio', 'regalo'],
    objects: [
      { id: 'slittino', name: 'Slittino Truccato', emoji: '🛷', with: 'con lo Slittino Truccato' },
      { id: 'calza', name: 'Calza della Befana XXL', emoji: '🧦', with: 'con la Calza della Befana XXL' },
      { id: 'mestolo', name: 'Mestolo della Polenta', emoji: '🥄', with: 'con il Mestolo della Polenta' },
      { id: 'sciarpa', name: 'Sciarpa Infinita', emoji: '🧣', with: 'con la Sciarpa Infinita' },
      { id: 'schiaccianoci', name: 'Schiaccianoci', emoji: '🌰', with: 'con lo Schiaccianoci' },
      { id: 'thermos', name: 'Thermos di Vin Brulé', emoji: '🍷', with: 'con il Thermos di Vin Brulé' },
    ],
    rooms: [
      { id: 'cucina', name: 'Cucina', emoji: '🍲', loc: 'in cucina', col: 0, row: 0 },
      { id: 'salotto', name: 'Salotto col Camino', emoji: '🔥', loc: 'nel salotto col camino', col: 1, row: 0 },
      { id: 'sauna', name: 'Sauna', emoji: '♨️', loc: 'nella sauna', col: 2, row: 0 },
      { id: 'terrazza', name: 'Terrazza Innevata', emoji: '⛄', loc: 'sulla terrazza innevata', col: 0, row: 1 },
      { id: 'cantina', name: 'Cantina', emoji: '🧀', loc: 'in cantina', col: 1, row: 1 },
      { id: 'legnaia', name: 'Legnaia', emoji: '🪵', loc: 'nella legnaia', col: 2, row: 1 },
    ],
    grid: [3, 2],
    edges: [
      ['cucina', 'salotto', 2], ['salotto', 'sauna', 2], ['terrazza', 'cantina', 2], ['cantina', 'legnaia', 2],
      ['cucina', 'terrazza', 1], ['salotto', 'cantina', 2], ['sauna', 'legnaia', 1],
    ],
  },
  {
    id: 'medio', name: 'Lo Spumante Sabotato', difficulty: 'Medio', stars: 2,
    setting: 'Villa Bollicine · Veglione di Capodanno',
    blurb: 'Il veglione dell\'anno, e qualche stronzo ha rovinato il brindisi. Più sospetti, meno aiuti.',
    duration: '30–45 min',
    theme: 'villa',
    story: [
      'Villa Bollicine, 31 dicembre. Il veglione più atteso dell\'anno: 120 euro a testa, bevande escluse, dignità pure.',
      'Nel secchiello del ghiaccio riposa la Riserva Millesimata per il brindisi di mezzanotte: l\'unica cosa che rende sopportabili i parenti.',
      'Alle 23:00 il primo assaggio: gazzosa sgasata. Qualcuno ha sabotato lo spumante, e affrontare da sobri l\'anno nuovo e le vostre facce di merda non se ne parla.',
      'Trovate CHI è stato, CON COSA ha fatto il danno e DOVE ha nascosto le bottiglie vere… o si brinda a gazzosa come all\'oratorio, sfigati.',
    ],
    crime: 'ha sabotato lo spumante',
    verdict: '{who} ha sabotato lo spumante {with}, e ha nascosto le bottiglie {loc}. Che infame!',
    escaped: 'È mezzanotte e si brinda a gazzosa, sobri e tristi come a un funerale. Il sabotatore se la ride e voi vi attaccate al cazzo!',
    suspectCount: 8, maxRounds: 9, clueEvery: 2, disprove: 'first', autoNotes: true,
    penalty: { skip: 2 },
    events: ['slitta', 'vischio', 'bis', 'regalo'],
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
      { id: 'guardaroba', name: 'Guardaroba', emoji: '🧥', loc: 'nel guardaroba', col: 0, row: 0 },
      { id: 'ballo', name: 'Sala da Ballo', emoji: '🪩', loc: 'nella sala da ballo', col: 1, row: 0 },
      { id: 'vini', name: 'Cantina dei Vini', emoji: '🍷', loc: 'nella cantina dei vini', col: 2, row: 0 },
      { id: 'tombola', name: 'Sala della Tombola', emoji: '🎱', loc: 'nella sala della tombola', col: 0, row: 1 },
      { id: 'cucinav', name: 'Cucina', emoji: '🍽️', loc: 'in cucina', col: 2, row: 1 },
      { id: 'garage', name: 'Garage', emoji: '🚗', loc: 'in garage', col: 0, row: 2 },
      { id: 'panoramica', name: 'Terrazza Panoramica', emoji: '🎆', loc: 'sulla terrazza panoramica', col: 1, row: 2 },
      { id: 'bagno', name: 'Bagno degli Ospiti', emoji: '🚽', loc: 'nel bagno degli ospiti', col: 2, row: 2 },
    ],
    grid: [3, 3],
    hub: { id: 'fontana', name: 'Fontana di Spumante', emoji: '⛲', col: 1, row: 1 },
    edges: [
      ['guardaroba', 'ballo', 1], ['ballo', 'vini', 2], ['vini', 'cucinav', 1], ['cucinav', 'bagno', 2],
      ['bagno', 'panoramica', 1], ['panoramica', 'garage', 2], ['garage', 'tombola', 1], ['tombola', 'guardaroba', 2],
      ['ballo', 'panoramica', 3], ['tombola', 'cucinav', 3],
    ],
  },
  {
    id: 'difficile', name: 'Il Furto della Mezzanotte', difficulty: 'Difficile', stars: 3,
    setting: 'Polo Nord S.p.A. · Notte di San Silvestro',
    blurb: 'Hanno fregato il Conto alla Rovescia. Tutti sospettati, taccuino a mano e zero aiuti: arrangiatevi.',
    duration: '45–60 min',
    theme: 'polo',
    story: [
      'Polo Nord S.p.A., l\'ultima notte dell\'anno. Contratti a chiamata, renne dopate e un Babbo Natale con tre cause di lavoro in corso.',
      'Nella Torre dell\'Orologio è custodito il Grande Conto alla Rovescia: senza di lui l\'anno nuovo non comincia, e questo di merda non finisce.',
      'Alle 23:00 suona l\'allarme: il meccanismo è sparito. Le renne sono nervose, gli elfi minacciano lo sciopero e Babbo è già al terzo amaro, come ogni sera da quando la Befana l\'ha mollato.',
      'Siete tutti sospettati, nessuno escluso. Scoprite CHI l\'ha rubato, CON COSA e DOVE l\'ha nascosto — o resterete bloccati nel 31 dicembre per sempre, con questa gente di merda.',
    ],
    crime: 'ha rubato il Conto alla Rovescia',
    verdict: '{who} ha rubato il Conto alla Rovescia {with}, e l\'ha nascosto {loc}. Mortacci sua!',
    escaped: 'L\'orologio non scatta: siete bloccati nel 31 dicembre per sempre, con i parenti e il trenino. Il ladro ha vinto e voi siete fottuti!',
    suspectCount: 10, maxRounds: 10, clueEvery: 0, disprove: 'first', autoNotes: false,
    penalty: { out: true },
    events: ['slitta', 'vischio', 'bis', 'scambio', 'scambio'],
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
      { id: 'fabbrica', name: 'Fabbrica del Carbone', emoji: '🏭', loc: 'nella fabbrica del carbone', col: 0, row: 0 },
      { id: 'officina', name: 'Officina dei Giocattoli', emoji: '🧸', loc: 'nell\'officina dei giocattoli', col: 1, row: 0 },
      { id: 'stalla', name: 'Stalla delle Renne', emoji: '🦌', loc: 'nella stalla delle renne', col: 2, row: 0 },
      { id: 'mensa', name: 'Mensa degli Elfi', emoji: '🍪', loc: 'nella mensa degli elfi', col: 0, row: 1 },
      { id: 'torre', name: 'Torre dell\'Orologio', emoji: '🕛', loc: 'nella Torre dell\'Orologio', col: 1, row: 1 },
      { id: 'ufficio', name: 'Ufficio di Babbo Natale', emoji: '🎅', loc: 'nell\'ufficio di Babbo Natale', col: 2, row: 1 },
      { id: 'pista', name: 'Pista della Slitta', emoji: '🛷', loc: 'sulla pista della slitta', col: 0, row: 2 },
      { id: 'deposito', name: 'Deposito Regali', emoji: '🎁', loc: 'nel deposito regali', col: 1, row: 2 },
      { id: 'lettere', name: 'Sala delle Lettere', emoji: '✉️', loc: 'nella sala delle lettere', col: 2, row: 2 },
    ],
    grid: [3, 3],
    // 'secret' = passaggio segreto tra due stanze lontane (botola)
    edges: [
      ['fabbrica', 'officina', 2], ['officina', 'stalla', 1], ['mensa', 'torre', 2], ['torre', 'ufficio', 2],
      ['pista', 'deposito', 1], ['deposito', 'lettere', 2], ['fabbrica', 'mensa', 1], ['mensa', 'pista', 2],
      ['officina', 'torre', 2], ['torre', 'deposito', 2], ['stalla', 'ufficio', 2], ['ufficio', 'lettere', 1],
      ['fabbrica', 'lettere', 1, 'secret'], ['stalla', 'pista', 1, 'secret'],
    ],
  },
];

// ------------------------------------------------------------
//  Funzioni di supporto condivise tra server, TV e telefoni
// ------------------------------------------------------------
export const levelById = (id) => LEVELS.find((l) => l.id === id);

// Misure della pianta 3D: stanze in proporzione 3:2, corridoi in mezzo.
export const ROOM_W = 8; export const ROOM_D = 5.34; export const GAP = 3.2;
export function roomXZ(level, room) {
  return {
    x: (room.col - (level.grid[0] - 1) / 2) * (ROOM_W + GAP),
    z: (room.row - (level.grid[1] - 1) / 2) * (ROOM_D + GAP),
  };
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

/** Cammini minimi dal luogo di partenza: { luogo: { cost, path } }. */
export function shortestPaths(level, from) {
  const dist = {}; const prev = {};
  level.rooms.forEach((r) => { dist[r.id] = Infinity; });
  dist[from] = 0;
  const todo = new Set(level.rooms.map((r) => r.id));
  while (todo.size) {
    let u = null;
    for (const id of todo) if (u === null || dist[id] < dist[u]) u = id;
    todo.delete(u);
    for (const [a, b, c] of level.edges) {
      const v = a === u ? b : b === u ? a : null;
      if (v && dist[u] + c < dist[v]) { dist[v] = dist[u] + c; prev[v] = u; }
    }
  }
  const out = {};
  for (const r of level.rooms) {
    const path = [r.id];
    let p = r.id;
    while (prev[p]) { p = prev[p]; path.unshift(p); }
    out[r.id] = { cost: dist[r.id], path };
  }
  return out;
}

/** Orario mostrato sulla TV: dalle 23:00 a mezzanotte. */
export function clockFor(round, maxRounds) {
  const mins = Math.min(60, Math.round(((round - 1) / maxRounds) * 60));
  return mins >= 60 ? '00:00' : `23:${String(mins).padStart(2, '0')}`;
}
