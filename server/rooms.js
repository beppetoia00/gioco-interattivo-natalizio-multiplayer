// Logica delle stanze, senza rete e senza timer: ogni richiesta (di TV o telefono)
// carica la stanza, la aggiorna e la risalva. Così funziona sia sul server locale
// sia su Vercel, dove non c'è un processo sempre acceso.
import crypto from 'node:crypto';
import * as engine from './engine.js';
import { CHARACTERS, LEVELS } from '../public/shared/content.js';

const TIME_SCALE = Number(process.env.TIME_SCALE || 1);
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const SEEN_EVERY = 12000; // ogni quanto si annota che un telefono è vivo
const OFFLINE_AFTER = 35000; // dopo quanto un telefono muto risulta scollegato
const OFF_WAIT = 6000; // attesa massima per chi è scollegato

export function newCode() {
  let c = '';
  for (let i = 0; i < 4; i++) c += LETTERS[crypto.randomInt(LETTERS.length)];
  return c;
}

export function newRoom(code, now) {
  return { code, v: 1, players: [], levelId: 'facile', game: null, sched: null, due: null, dueType: null, deadline: null, created: now };
}

/** Testo da salvare: tutto tranne il generatore casuale del motore. */
export const serialize = (room) => JSON.stringify(room, (k, val) => (k === 'rng' ? undefined : val));
export function revive(text) {
  const room = JSON.parse(text);
  if (room.game) room.game.rng = Math.random;
  return room;
}

const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
export { cleanCode };

const isOnline = (p, now) => !!p && now - (p.seen || 0) < OFFLINE_AFTER;
const host = (room) => room.players[0] || null;

/** Programma il prossimo scatto (tick o tempo scaduto) in base a ciò che il motore aspetta. */
function sync(room, now, force = false) {
  const g = room.game;
  if (!g || !g.wait) { room.sched = null; room.due = null; room.dueType = null; room.deadline = null; return; }
  const pids = g.wait.pids || [];
  const allOff = g.wait.type === 'timeout' && pids.length > 0
    && pids.every((pid) => !isOnline(room.players.find((x) => x.id === pid), now));
  const key = `${g.phaseId}:${allOff}`;
  if (!force && room.sched === key) return;
  room.sched = key;
  const ms = Math.max(30, (allOff ? Math.min(g.wait.ms, OFF_WAIT) : g.wait.ms) * TIME_SCALE);
  room.due = now + ms;
  room.dueType = g.wait.type;
  room.deadline = g.wait.type === 'timeout' ? room.due : null;
}

/** Fa scattare i timer scaduti. */
function advance(room, now) {
  let guard = 0;
  while (room.game && room.due && now >= room.due && guard++ < 12) {
    try {
      if (room.dueType === 'tick') engine.tick(room.game); else engine.timeout(room.game);
    } catch (e) { console.error('errore motore', e); }
    room.sched = null;
    sync(room, now, true);
  }
  sync(room, now);
}

function view(room, player, now) {
  const g = room.game;
  const boss = host(room);
  const game = g ? engine.publicView(g) : null;
  if (game) game.players.forEach((p) => { p.connected = isOnline(room.players.find((x) => x.id === p.id), now); });
  return {
    t: 'state', code: room.code, now, deadline: room.deadline,
    lobby: {
      levelId: room.levelId,
      players: room.players.map((p) => ({ id: p.id, name: p.name, charId: p.charId, connected: isOnline(p, now), host: p === boss })),
    },
    game,
    me: player ? { ...(g ? engine.privateView(g, player.id) : {}), id: player.id, host: player === boss } : null,
  };
}

/** Firma dello stato visibile: se non cambia, al client non serve rimandare tutto. */
export function signature(room, now) {
  return `${room.v}.${room.players.map((p) => (isOnline(p, now) ? 1 : 0)).join('')}`;
}

function command(room, ctx, m, now) {
  const me = ctx.player;
  const boss = ctx.tv || (me && me === host(room));
  const stop = () => { room.game = null; room.sched = null; room.due = null; room.dueType = null; room.deadline = null; };

  if (m.t === 'join') {
    if (room.game) return 'La partita è già iniziata: aspetta la prossima!';
    const name = cleanName(m.name);
    if (!name) return 'Scrivi il tuo nome';
    if (!CHARACTERS.some((c) => c.id === m.charId)) return 'Scegli un personaggio';
    if (!ctx.token || ctx.token.length < 8) return 'Ricarica la pagina';
    let p = me;
    if (room.players.some((x) => x !== p && x.charId === m.charId)) return 'Personaggio già preso!';
    if (!p) {
      if (room.players.length >= 10) return 'Stanza piena (massimo 10)';
      p = { token: ctx.token, id: crypto.randomBytes(4).toString('hex'), name, charId: m.charId, seen: now };
      room.players.push(p);
      ctx.player = p;
    } else { p.name = name; p.charId = m.charId; }
    return null;
  }
  if (m.t === 'leave') {
    if (me && !room.game) { room.players = room.players.filter((p) => p !== me); ctx.player = null; }
    return null;
  }
  if (m.t === 'level') {
    if (boss && !room.game && LEVELS.some((l) => l.id === m.levelId)) room.levelId = m.levelId;
    return null;
  }
  if (m.t === 'start') {
    if (!boss) return 'Solo il primo giocatore o la TV possono avviare';
    if (room.game) return null;
    if (room.players.length < 2) return 'Servono almeno 2 giocatori';
    room.game = engine.createGame(room.levelId, room.players.map((p) => ({ id: p.id, name: p.name, charId: p.charId })));
    sync(room, now, true);
    return null;
  }
  if (m.t === 'again') {
    if (boss && room.game && room.game.phase === 'end') stop();
    return null;
  }
  if (m.t === 'abort') {
    if (ctx.tv && room.game) stop();
    return null;
  }
  if (m.t === 'skip') {
    if (boss && room.game) { engine.forceSkip(room.game); sync(room, now); }
    return null;
  }
  if (m.t === 'act') {
    if (!room.game) return null;
    const a = m.a || {};
    let err;
    if (a.type === 'intro_done') err = boss ? engine.action(room.game, null, a) : 'Solo la TV';
    else if (!me) err = 'Non sei in partita';
    else err = engine.action(room.game, me.id, a);
    if (err) return err;
    sync(room, now);
    return null;
  }
  return null;
}

/**
 * Applica una richiesta alla stanza (modificandola) e restituisce la risposta per chi l'ha mandata.
 * req: { role: 'tv' | 'p', token, m (messaggio facoltativo), sig (ultima firma vista dal client) }
 */
export function apply(room, req, now) {
  const ctx = { tv: req.role === 'tv', token: String(req.token || '').slice(0, 64), player: null };
  if (!ctx.tv && ctx.token) ctx.player = room.players.find((p) => p.token === ctx.token) || null;
  if (ctx.player && now - (ctx.player.seen || 0) > SEEN_EVERY) ctx.player.seen = now;

  advance(room, now);
  let err = null;
  const m = req.m;
  if (m && typeof m === 'object' && !['tv', 'hello', 'ping'].includes(m.t)) {
    try { err = command(room, ctx, m, now); } catch (e) { console.error('errore messaggio', e); err = 'Errore, riprova'; }
    if (ctx.player) ctx.player.seen = now;
  }
  return { err, reply: () => view(room, ctx.player, now) };
}
