// Motore di gioco: regole pure, senza rete e senza timer.
// Il server (index.js) guarda `state.wait` per sapere quando richiamare tick() o timeout().
import { CHARACTERS, EVENTS, levelById, boardOf, reachFrom, clockFor } from '../public/shared/content.js';

export const MS = {
  intro: 60000, skipped: 2800, clue: 5200, roll: 30000, rolled: 3000, event: 8000,
  eventTarget: 25000, eventResult: 4200, move: 40000, moving: 1500, movingPerStep: 350,
  suggest: 75000, suggesting: 4600, disprove: 25000, disproved: 5200, wrap: 25000,
  accusing: 6500, accuseFail: 5500, midnight: 60000,
};

const shuffle = (arr, rng) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** lobbyPlayers: [{id, name, charId}] nell'ordine di ingresso. */
export function createGame(levelId, lobbyPlayers, rng = Math.random) {
  const level = levelById(levelId);
  if (!level) throw new Error('Livello sconosciuto');
  if (lobbyPlayers.length < 2) throw new Error('Servono almeno 2 giocatori');

  // Sospettati: prima i personaggi scelti dai giocatori, poi gli altri fino al numero del livello.
  const taken = new Set(lobbyPlayers.map((p) => p.charId));
  const suspects = CHARACTERS.filter((c) => taken.has(c.id)).map((c) => c.id);
  for (const c of CHARACTERS) {
    if (suspects.length >= level.suspectCount) break;
    if (!taken.has(c.id)) suspects.push(c.id);
  }
  suspects.sort((a, b) => CHARACTERS.findIndex((c) => c.id === a) - CHARACTERS.findIndex((c) => c.id === b));

  const sCards = suspects.map((id) => `s:${id}`);
  const oCards = level.objects.map((o) => `o:${o.id}`);
  const rCards = level.rooms.map((r) => `r:${r.id}`);
  const solution = { who: pick(sCards, rng), what: pick(oCards, rng), where: pick(rCards, rng) };
  const deck = shuffle([...sCards, ...oCards, ...rCards].filter((c) => !Object.values(solution).includes(c)), rng);

  const order = shuffle(lobbyPlayers.map((p) => p.id), rng);
  const per = Math.floor(deck.length / lobbyPlayers.length);
  const startRooms = shuffle(level.rooms.map((r) => r.id), rng);
  const players = lobbyPlayers.map((p) => ({
    id: p.id, name: p.name, charId: p.charId, room: null, cell: null, hand: [], seen: {}, out: false, skip: 0,
  }));
  order.forEach((pid, i) => {
    const p = players.find((x) => x.id === pid);
    p.hand = deck.slice(i * per, (i + 1) * per);
    p.room = startRooms[i % startRooms.length];
    p.hand.forEach((c) => { p.seen[c] = 'mine'; });
  });
  const publicCards = deck.slice(per * lobbyPlayers.length);
  players.forEach((p) => publicCards.forEach((c) => { p.seen[c] = 'public'; }));

  const state = {
    gid: Math.floor(rng() * 1e9).toString(36),
    levelId, suspects, solution, players, order, publicCards,
    turn: 0, round: 1, maxRounds: level.maxRounds, newRound: false,
    phase: 'intro', phaseId: 1, seq: 1, cur: null, end: null, finals: {},
    wait: { type: 'timeout', ms: MS.intro, pids: [] },
    rng,
  };
  return state;
}

const lvl = (s) => levelById(s.levelId);
const P = (s, pid) => s.players.find((p) => p.id === pid);
const active = (s) => P(s, s.order[s.turn]);

function setPhase(s, phase, wait) {
  s.phase = phase;
  s.phaseId++;
  s.wait = wait || null;
}
const tickIn = (ms) => ({ type: 'tick', ms });
const awaitFor = (ms, pids) => ({ type: 'timeout', ms, pids });

function endGame(s, winners, reason) {
  s.end = { winners, reason, solution: s.solution, finals: s.finals };
  setPhase(s, 'end', null);
}

function beginTurn(s) {
  if (s.players.every((p) => p.out)) return endGame(s, [], 'allout');
  if (s.round > s.maxRounds) return startMidnight(s);
  let guard = 0;
  while (active(s).out && guard++ < s.order.length) advanceIndex(s);
  if (s.round > s.maxRounds) return startMidnight(s);
  const p = active(s);
  s.cur = { pid: p.id, roll: null, dice: null, reach: [], spots: [], event: null, hyp: null, hypCount: 0, bis: 0, from: null, path: null };

  const level = lvl(s);
  if (s.newRound) {
    s.newRound = false;
    if (level.clueEvery && (s.round - 1) % level.clueEvery === 0) {
      const card = revealPublic(s);
      if (card) {
        s.cur.clueCard = card;
        return setPhase(s, 'clue', tickIn(MS.clue));
      }
    }
  }
  afterClue(s);
}

function afterClue(s) {
  const p = active(s);
  if (p.skip > 0) {
    p.skip--;
    return setPhase(s, 'skipped', tickIn(MS.skipped));
  }
  setPhase(s, 'roll', awaitFor(MS.roll, [p.id]));
}

function advanceIndex(s) {
  s.turn = (s.turn + 1) % s.order.length;
  if (s.turn === 0) { s.round++; s.newRound = true; }
}

function nextTurn(s) {
  advanceIndex(s);
  beginTurn(s);
}

/** Rende pubblica una carta innocente a caso tra quelle in mano ai giocatori. */
function revealPublic(s) {
  const pool = [];
  s.players.forEach((p) => p.hand.forEach((c) => { if (!s.publicCards.includes(c)) pool.push(c); }));
  if (!pool.length) return null;
  const card = pick(pool, s.rng);
  s.publicCards.push(card);
  s.players.forEach((p) => { if (!p.seen[card]) p.seen[card] = 'public'; });
  return card;
}

const posOf = (p) => (p.room ? { room: p.room } : { cell: p.cell });

/** Dove può arrivare il giocatore di turno: stanze entro il lancio e Caselle Brindisi raggiungibili. */
function toMove(s) {
  const p = active(s);
  const level = lvl(s);
  const others = level.rooms.map((r) => r.id).filter((id) => id !== p.room);
  if (s.cur.fly) { s.cur.reach = others; s.cur.spots = []; }
  else {
    const r = reachFrom(level, posOf(p));
    s.cur.reach = others.filter((id) => r.rooms[id].cost <= s.cur.roll);
    s.cur.spots = Object.keys(r.spots).filter((k) => r.spots[k].cost <= s.cur.roll);
  }
  setPhase(s, 'move', awaitFor(MS.move, [p.id]));
}

function toSuggest(s) {
  setPhase(s, 'suggest', awaitFor(MS.suggest, [s.cur.pid]));
}

/** Fine turno senza ipotesi (si è rimasti in corridoio): si può solo passare o accusare. */
function toWrap(s) {
  setPhase(s, 'wrap', awaitFor(MS.wrap, [s.cur.pid]));
}

/** Dopo una Carta Brindisi: chi è stato portato in una stanza ci fa l'ipotesi, gli altri chiudono il turno. */
function afterEvent(s) {
  if (s.cur.thenSuggest && active(s).room) { s.cur.thenSuggest = false; return toSuggest(s); }
  return toWrap(s);
}

function applyEvent(s) {
  const p = active(s);
  const ev = s.cur.event;
  const result = () => setPhase(s, 'event_result', tickIn(MS.eventResult));
  if (ev === 'slitta') { s.cur.fly = true; return toMove(s); }
  if (ev === 'bis') { s.cur.again = true; return setPhase(s, 'roll', awaitFor(MS.roll, [p.id])); }
  if (ev === 'regalo') {
    const card = revealPublic(s);
    if (!card) return toWrap(s);
    s.cur.clueCard = card;
    return result();
  }
  if (ev === 'soffiata') {
    // un indizio solo per chi ha pescato: una carta altrui che non ha ancora visto
    const pool = [];
    s.players.forEach((o) => { if (o.id !== p.id) o.hand.forEach((c) => { if (!p.seen[c]) pool.push({ from: o.id, card: c }); }); });
    if (!pool.length) return toWrap(s);
    const x = pick(pool, s.rng);
    p.seen[x.card] = x.from;
    s.cur.peek = x;
    return result();
  }
  if (ev === 'vischio') {
    const targets = s.players.filter((x) => x.id !== p.id && x.hand.length).map((x) => x.id);
    if (!targets.length) return toWrap(s);
    s.cur.targets = targets;
    return setPhase(s, 'event_target', awaitFor(MS.eventTarget, [p.id]));
  }
  if (ev === 'scambio') {
    const others = s.players.filter((x) => x.id !== p.id && x.hand.length);
    if (!others.length || !p.hand.length) return toWrap(s);
    const o = pick(others, s.rng);
    const gave = pick(p.hand, s.rng);
    const got = pick(o.hand, s.rng);
    p.hand[p.hand.indexOf(gave)] = got;
    o.hand[o.hand.indexOf(got)] = gave;
    p.seen[got] = 'mine'; p.seen[gave] = o.id;
    o.seen[gave] = 'mine'; o.seen[got] = p.id;
    s.cur.swap = { a: p.id, b: o.id, gave, got };
    return result();
  }
  if (ev === 'figuraccia') {
    // una carta della propria mano finisce sotto gli occhi di tutti
    const pool = p.hand.filter((c) => !s.publicCards.includes(c));
    if (!pool.length) return toWrap(s);
    const card = pick(pool, s.rng);
    s.publicCards.push(card);
    s.players.forEach((x) => { if (!x.seen[card]) x.seen[card] = 'public'; });
    s.cur.clueCard = card;
    return result();
  }
  if (ev === 'ghiaccio') {
    // si torna da dove si era partiti
    const from = s.cur.from || {};
    if (!from.room && !from.cell) return toWrap(s);
    p.room = from.room || null; p.cell = from.room ? null : from.cell;
    s.cur.back = true;
    return result();
  }
  if (ev === 'trenino') {
    const from = s.cur.from || {};
    const rooms = lvl(s).rooms.map((r) => r.id).filter((id) => id !== from.room);
    p.room = pick(rooms, s.rng); p.cell = null;
    s.cur.warp = p.room; s.cur.thenSuggest = true;
    return result();
  }
  if (ev === 'abbiocco') { p.skip += 1; s.cur.nap = true; return result(); }
  toWrap(s);
}

function doPeek(s, targetId) {
  const p = active(s);
  const t = P(s, targetId);
  const card = pick(t.hand, s.rng);
  if (!p.seen[card]) p.seen[card] = t.id;
  s.cur.peek = { from: t.id, card };
  setPhase(s, 'event_result', tickIn(MS.eventResult));
}

function startSuggestion(s, who, what) {
  const p = active(s);
  const level = lvl(s);
  s.cur.hyp = { who, what, where: `r:${p.room}` };
  s.cur.hypCount++;
  const cards = [who, what, s.cur.hyp.where];
  const idx = s.order.indexOf(p.id);
  const others = [];
  for (let i = 1; i < s.order.length; i++) others.push(P(s, s.order[(idx + i) % s.order.length]));
  s.cur.passes = [];
  s.cur.responders = [];
  for (const o of others) {
    const matches = o.hand.filter((c) => cards.includes(c));
    if (!matches.length) { s.cur.passes.push(o.id); continue; }
    s.cur.responders.push({ pid: o.id, matches, card: matches.length === 1 ? matches[0] : null });
    if (level.disprove === 'first') break;
  }
  s.cur.shown = null;
  setPhase(s, 'suggesting', tickIn(MS.suggesting));
}

function resolveDisprove(s) {
  const p = active(s);
  s.cur.responders.forEach((r) => { if (!r.card) r.card = pick(r.matches, s.rng); });
  s.cur.shown = s.cur.responders.map((r) => ({ from: r.pid, card: r.card }));
  s.cur.shown.forEach((x) => { if (!p.seen[x.card]) p.seen[x.card] = x.from; });
  setPhase(s, 'disproved', tickIn(MS.disproved));
}

function startAccusation(s, acc) {
  s.cur.acc = acc;
  s.cur.accOk = acc.who === s.solution.who && acc.what === s.solution.what && acc.where === s.solution.where;
  setPhase(s, 'accusing', tickIn(MS.accusing));
}

function startMidnight(s) {
  s.cur = { pid: null };
  s.finals = {};
  const pids = s.players.filter((p) => !p.out).map((p) => p.id);
  if (!pids.length) return endGame(s, [], 'allout');
  setPhase(s, 'midnight', awaitFor(MS.midnight, pids));
}

function finishMidnight(s) {
  const winners = Object.entries(s.finals)
    .filter(([, a]) => a && a.who === s.solution.who && a.what === s.solution.what && a.where === s.solution.where)
    .map(([pid]) => pid);
  endGame(s, winners, 'midnight');
}

function validCards(s, { who, what, where }) {
  const level = lvl(s);
  return s.suspects.includes(String(who).slice(2)) && String(who).startsWith('s:')
    && String(what).startsWith('o:') && level.objects.some((o) => `o:${o.id}` === what)
    && (where === undefined || (String(where).startsWith('r:') && level.rooms.some((r) => `r:${r.id}` === where)));
}

/** Avanza le fasi "automatiche" (animazioni sulla TV). */
export function tick(s) {
  s.seq++;
  switch (s.phase) {
    case 'clue': return afterClue(s);
    case 'skipped': return nextTurn(s);
    case 'rolled': return toMove(s);
    case 'event': return applyEvent(s);
    case 'event_result': return afterEvent(s);
    case 'moving': {
      const p = active(s);
      if (p.room) return toSuggest(s);
      // fermo in corridoio: su una Casella Brindisi si gira una carta, altrimenti niente ipotesi
      const level = lvl(s); const b = boardOf(level);
      if (level.events.length && b.spots.includes(b.key(p.cell[0], p.cell[1]))) {
        s.cur.event = pick(level.events, s.rng);
        s.cur.peek = null; s.cur.swap = null; s.cur.clueCard = null; s.cur.back = false; s.cur.warp = null; s.cur.nap = false;
        return setPhase(s, 'event', tickIn(MS.event));
      }
      return toWrap(s);
    }
    case 'suggesting':
      if (s.cur.responders.some((r) => !r.card)) {
        return setPhase(s, 'disprove', awaitFor(MS.disprove, s.cur.responders.filter((r) => !r.card).map((r) => r.pid)));
      }
      return resolveDisprove(s);
    case 'disproved':
      if (s.cur.bis > 0) { s.cur.bis--; s.cur.second = true; return toSuggest(s); }
      return toWrap(s);
    case 'accusing': {
      const p = active(s);
      if (s.cur.accOk) return endGame(s, [p.id], 'accusation');
      const pen = lvl(s).penalty;
      if (pen.out) p.out = true; else p.skip += pen.skip;
      return setPhase(s, 'accuse_fail', tickIn(MS.accuseFail));
    }
    case 'accuse_fail': return nextTurn(s);
    default: return undefined;
  }
}

/** Azione di default quando un giocatore non risponde in tempo. */
export function timeout(s) {
  s.seq++;
  const pid = s.cur && s.cur.pid;
  switch (s.phase) {
    case 'intro': return beginTurn(s);
    case 'roll': return action(s, pid, { type: 'roll' });
    case 'event_target': return doPeek(s, pick(s.cur.targets, s.rng));
    case 'move': {
      // chi non sceglie resta dov'è; se è in corridoio va verso la stanza più vicina
      const p = active(s);
      if (p.room) return action(s, pid, { type: 'move', room: p.room });
      if (s.cur.reach.length) return action(s, pid, { type: 'move', room: s.cur.reach[0] });
      const r = reachFrom(lvl(s), posOf(p)).rooms;
      const near = Object.keys(r).sort((a, b) => r[a].cost - r[b].cost)[0];
      return action(s, pid, { type: 'move', room: near });
    }
    case 'suggest': return action(s, pid, { type: 'pass' });
    case 'disprove': return resolveDisprove(s);
    case 'wrap': return action(s, pid, { type: 'end' });
    case 'midnight': return finishMidnight(s);
    default: return undefined;
  }
}

/** Azione di un giocatore. Ritorna null se va bene, altrimenti un messaggio di errore. */
export function action(s, pid, a) {
  const cur = s.cur;
  const mine = cur && cur.pid === pid;
  const p = P(s, pid);
  if (!p && a.type !== 'intro_done') return 'Giocatore sconosciuto';
  s.seq++;
  switch (a.type) {
    case 'intro_done':
      if (s.phase !== 'intro') return 'Troppo tardi';
      beginTurn(s);
      return null;
    case 'roll':
      if (s.phase !== 'roll' || !mine) return 'Non è il tuo turno';
      cur.dice = [1 + Math.floor(s.rng() * 6), 1 + Math.floor(s.rng() * 6)];
      cur.roll = cur.dice[0] + cur.dice[1];
      setPhase(s, 'rolled', tickIn(MS.rolled));
      return null;
    case 'target':
      if (s.phase !== 'event_target' || !mine) return 'Non ora';
      if (!cur.targets.includes(a.pid)) return 'Giocatore non valido';
      doPeek(s, a.pid);
      return null;
    case 'move': {
      if (s.phase !== 'move' || !mine) return 'Non è il tuo turno';
      if (a.room && a.room === p.room) { toSuggest(s); return null; }
      const level = lvl(s);
      const r = reachFrom(level, posOf(p));
      let cells; let room = null; let secret = false;
      if (a.spot) {
        // fermarsi apposta su una Casella Brindisi
        if (!cur.spots.includes(a.spot)) return 'Casella troppo lontana';
        cells = r.spots[a.spot].path;
      } else {
        const t = r.rooms[a.room];
        if (!t) return 'Luogo sconosciuto';
        if (cur.fly) { cells = []; room = a.room; }
        else if (t.cost <= cur.roll) { cells = t.path; room = a.room; secret = t.secret; }
        else {
          // troppo lontano: ci si avvicina di tante caselle quanti sono i passi
          cells = t.path.slice(0, cur.roll);
          if (!cells.length) return 'Luogo troppo lontano';
        }
      }
      cur.from = { room: p.room, cell: p.cell };
      p.room = room; p.cell = room ? null : cells[cells.length - 1];
      cur.path = { cells, room, secret }; cur.flew = !!cur.fly; cur.fly = false;
      setPhase(s, 'moving', tickIn(MS.moving + MS.movingPerStep * (cells.length + 1)));
      return null;
    }
    case 'suggest':
      if (s.phase !== 'suggest' || !mine) return 'Non è il tuo turno';
      if (!validCards(s, a)) return 'Ipotesi non valida';
      startSuggestion(s, a.who, a.what);
      return null;
    case 'show': {
      if (s.phase !== 'disprove') return 'Non ora';
      const r = cur.responders.find((x) => x.pid === pid);
      if (!r || r.card) return 'Non tocca a te';
      if (!r.matches.includes(a.card)) return 'Carta non valida';
      r.card = a.card;
      if (cur.responders.every((x) => x.card)) resolveDisprove(s);
      else s.wait = { ...s.wait, pids: cur.responders.filter((x) => !x.card).map((x) => x.pid), keep: true };
      return null;
    }
    case 'pass':
      if (s.phase !== 'suggest' || !mine) return 'Non è il tuo turno';
      nextTurn(s);
      return null;
    case 'end':
      if (s.phase !== 'wrap' || !mine) return 'Non è il tuo turno';
      nextTurn(s);
      return null;
    case 'accuse':
      if (!(s.phase === 'suggest' || s.phase === 'wrap') || !mine) return 'Non è il tuo turno';
      if (!validCards(s, a) || a.where === undefined) return 'Accusa non valida';
      startAccusation(s, { who: a.who, what: a.what, where: a.where });
      return null;
    case 'final': {
      if (s.phase !== 'midnight') return 'Non ora';
      if (p.out || s.finals[pid]) return 'Hai già risposto';
      if (!validCards(s, a) || a.where === undefined) return 'Accusa non valida';
      s.finals[pid] = { who: a.who, what: a.what, where: a.where };
      const left = s.players.filter((x) => !x.out && !s.finals[x.id]).map((x) => x.id);
      if (!left.length) finishMidnight(s);
      else s.wait = { ...s.wait, pids: left, keep: true };
      return null;
    }
    default:
      return 'Azione sconosciuta';
  }
}

/** Salta il turno del giocatore attivo (comando dell'host se qualcuno si è allontanato). */
export function forceSkip(s) {
  if (!s.cur || ['intro', 'end', 'midnight'].includes(s.phase)) return;
  s.seq++;
  nextTurn(s);
}

// ------------------------------------------------------------
//  Viste: cosa vede la TV e cosa vede ogni telefono
// ------------------------------------------------------------
export function publicView(s) {
  const c = s.cur || {};
  const cur = {
    pid: c.pid, roll: c.roll, dice: c.dice, reach: c.reach, spots: c.spots, fly: !!c.fly, again: !!c.again, event: c.event, from: c.from, path: c.path, flew: c.flew,
    back: !!c.back, warp: c.warp || null, nap: !!c.nap,
    hyp: c.hyp, second: !!c.second, bis: c.bis,
    passes: c.passes, responders: (c.responders || []).map((r) => ({ pid: r.pid, done: !!r.card })),
    shownFrom: c.shown ? c.shown.map((x) => x.from) : null,
    acc: c.acc, accOk: s.phase === 'accuse_fail' || s.phase === 'end' ? c.accOk : undefined,
    clueCard: c.clueCard, targets: c.targets,
    peekFrom: c.peek ? c.peek.from : null,
    swap: c.swap ? { a: c.swap.a, b: c.swap.b } : null,
  };
  return {
    gid: s.gid, phase: s.phase, phaseId: s.phaseId, seq: s.seq, levelId: s.levelId,
    round: s.round, maxRounds: s.maxRounds, clock: clockFor(s.round, s.maxRounds),
    suspects: s.suspects, order: s.order, turnPid: c.pid || null,
    players: s.players.map((p) => ({ id: p.id, name: p.name, charId: p.charId, room: p.room, cell: p.cell, cards: p.hand.length, out: p.out, skip: p.skip })),
    publicCards: s.publicCards, cur,
    finalsDone: Object.keys(s.finals),
    end: s.end,
  };
}

export function privateView(s, pid) {
  const p = P(s, pid);
  if (!p) return null;
  const c = s.cur || {};
  const me = { id: pid, hand: p.hand, seen: p.seen };
  if (c.pid === pid && c.shown) me.shown = c.shown;
  const r = (c.responders || []).find((x) => x.pid === pid);
  if (r && s.phase === 'disprove' && !r.card) me.toShow = r.matches;
  if (r && r.card && (s.phase === 'disproved' || s.phase === 'disprove')) me.showed = r.card;
  if (c.pid === pid && c.peek) me.peek = c.peek;
  if (c.swap && (c.swap.a === pid || c.swap.b === pid)) {
    me.swap = c.swap.a === pid
      ? { with: c.swap.b, gave: c.swap.gave, got: c.swap.got }
      : { with: c.swap.a, gave: c.swap.got, got: c.swap.gave };
  }
  if (s.finals[pid]) me.finalDone = true;
  return me;
}

export { EVENTS };
