// Prova "dal vivo": una TV finta e N telefoni finti giocano una partita intera
// passando dalle stesse API usate dal gioco vero (POST /api/rpc).
//   BASE=http://localhost:7860 N=4 LEVEL=facile node test/online.mjs
// Variabili: BASE, N (giocatori), LEVEL, RUSH (dal giro indicato i bot accusano a caso, per finire prima),
//            POLL (ms tra un giro di richieste e l'altro), MAXMS (tempo massimo).
import { CHARACTERS, LEVELS } from '../public/shared/content.js';

const BASE = (process.env.BASE || 'http://localhost:7860').replace(/\/$/, '');
const N = Number(process.env.N || 4);
const LEVEL = process.env.LEVEL || 'facile';
const RUSH = Number(process.env.RUSH || 99);
const POLL = Number(process.env.POLL || 250);
const MAXMS = Number(process.env.MAXMS || 600000);
const level = LEVELS.find((l) => l.id === LEVEL);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stats = { calls: 0, same: 0, busy: 0, ms: 0, max: 0, errs: [] };

// Come il telefono vero: se il server risponde "occupato" a un comando, si riprova dopo un attimo.
async function call(who, m) {
  for (let i = 0; ; i++) {
    const out = await callOnce(who, m);
    if (out.t !== 'busy' || !m || i >= 40) return out;
    await sleep(250);
  }
}

async function callOnce(who, m) {
  const t0 = Date.now();
  const res = await fetch(`${BASE}/api/rpc`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ role: who.role, code: who.code, token: who.token, sig: who.sig, m }),
  });
  const dt = Date.now() - t0;
  stats.calls++; stats.ms += dt; stats.max = Math.max(stats.max, dt);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
  const out = await res.json();
  if (out.t === 'same') stats.same++;
  if (out.t === 'busy') stats.busy++;
  if (out.t === 'state') { who.sig = out.sig; who.S = out; if (who.role === 'tv') who.code = out.code; }
  if (out.err) stats.errs.push(`${who.name}: ${out.err}`);
  return out;
}

function unknowns(S) {
  const seen = S.me.seen || {};
  const all = {
    who: S.game.suspects.map((id) => `s:${id}`),
    what: level.objects.map((o) => `o:${o.id}`),
    where: level.rooms.map((r) => `r:${r.id}`),
  };
  const u = {};
  for (const k of Object.keys(all)) { u[k] = all[k].filter((c) => !seen[c]); if (!u[k].length) u[k] = all[k]; }
  return u;
}

async function botStep(bot) {
  const S = bot.S; const g = S && S.game;
  if (!g || !S.me) return;
  const key = `${g.phaseId}:${g.seq}`;
  const mine = g.turnPid === S.me.id;
  const u = unknowns(S);
  const sureAll = u.who.length === 1 && u.what.length === 1 && u.where.length === 1;
  const rush = g.round >= RUSH;
  const accuse = { type: 'accuse', who: pick(u.who), what: pick(u.what), where: pick(u.where) };
  let a = null;
  if (g.phase === 'roll' && mine) a = { type: 'roll' };
  else if (g.phase === 'event_target' && mine) a = { type: 'target', pid: pick(g.cur.targets) };
  else if (g.phase === 'move' && mine) {
    // entra in una stanza a portata, ogni tanto tenta una Casella Brindisi, altrimenti si avvicina a una stanza lontana
    const here = g.players.find((p) => p.id === S.me.id).room;
    const others = level.rooms.map((r) => r.id).filter((id) => id !== here);
    if (!others.includes(bot.goal)) bot.goal = pick(others);
    if (g.cur.spots.length && Math.random() < 0.35) a = { type: 'move', spot: pick(g.cur.spots) };
    else if (g.cur.reach.length) { a = { type: 'move', room: pick(g.cur.reach) }; bot.goal = null; }
    else a = { type: 'move', room: bot.goal };
  }
  else if (g.phase === 'suggest' && mine) a = sureAll ? accuse : { type: 'suggest', who: pick(u.who), what: pick(u.what) };
  else if (g.phase === 'disprove' && S.me.toShow) a = { type: 'show', card: pick(S.me.toShow) };
  else if (g.phase === 'wrap' && mine) a = sureAll || rush ? accuse : { type: 'end' };
  else if (g.phase === 'midnight' && !S.me.finalDone && !g.players.find((p) => p.id === S.me.id).out) a = { ...accuse, type: 'final' };
  if (!a || bot.did === key) return;
  bot.did = key;
  bot.seenPhases.add(g.phase);
  await call(bot, { t: 'act', a });
}

const t0 = Date.now();
const tv = { role: 'tv', name: 'TV', code: '', token: '', sig: '' };
await call(tv, { t: 'tv' });
if (!/^[A-Z]{4}$/.test(tv.code)) throw new Error('la TV non ha ricevuto un codice stanza');
console.log(`stanza ${tv.code} su ${BASE}`);

const ghost = { role: 'p', name: 'fantasma', code: 'ZZZZ', token: 'x'.repeat(12), sig: '' };
const nr = await call(ghost, { t: 'hello' });
if (nr.t !== 'noroom') throw new Error(`stanza inesistente: attesa "noroom", ricevuto ${nr.t}`);

const bots = CHARACTERS.slice(0, N).map((c, i) => ({
  role: 'p', name: c.name.slice(0, 14), charId: c.id, code: tv.code, sig: '', seenPhases: new Set(),
  token: `bot${i}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`,
}));
// Tutti entrano nello stesso istante: mette alla prova i salvataggi contemporanei.
await Promise.all(bots.map((b) => call(b, { t: 'join', name: b.name, charId: b.charId })));
await call(tv);
if (tv.S.lobby.players.length !== N) throw new Error(`in lobby ${tv.S.lobby.players.length} giocatori invece di ${N}: ${stats.errs.join(' | ')}`);
console.log(`${N} giocatori entrati insieme`);

const dup = { role: 'p', name: 'Doppione', code: tv.code, token: 'dup-'.padEnd(16, 'z'), sig: '' };
const d = await call(dup, { t: 'join', name: 'Doppione', charId: bots[0].charId });
if (!d.err) throw new Error('personaggio doppio accettato');
stats.errs.length = 0;

const same = await call(tv);
if (same.t !== 'same') throw new Error(`sondaggio senza novità: atteso "same", ricevuto ${same.t}`);

await call(tv, { t: 'level', levelId: LEVEL });
await call(tv, { t: 'start' });
if (!tv.S.game || tv.S.game.phase !== 'intro') throw new Error('la partita non è partita');
await call(tv, { t: 'act', a: { type: 'intro_done' } });

const phases = new Set(); let turns = 0; let lastTurn = '';
while (!(tv.S.game && tv.S.game.phase === 'end')) {
  if (Date.now() - t0 > MAXMS) throw new Error(`tempo scaduto in fase ${tv.S.game && tv.S.game.phase}, giro ${tv.S.game && tv.S.game.round}`);
  await Promise.all([call(tv), ...bots.map((b) => call(b))]);
  const g = tv.S.game;
  if (!g) throw new Error('partita sparita');
  phases.add(g.phase);
  const tk = `${g.round}:${g.turnPid}`;
  if (g.phase === 'roll' && tk !== lastTurn) { lastTurn = tk; turns++; }
  await Promise.all(bots.map((b) => botStep(b)));
  await sleep(POLL);
}
const e = tv.S.game.end;
if (!e || !e.solution || !e.solution.who) throw new Error('finale senza soluzione');
await Promise.all(bots.map((b) => call(b)));
if (bots.some((b) => !b.S.game || b.S.game.phase !== 'end')) throw new Error('non tutti i telefoni vedono il finale');
await call(tv, { t: 'again' });
if (tv.S.game) throw new Error('"Nuova partita" non riporta in lobby');

console.log(`partita ${LEVEL} finita: ${e.reason}, vincitori ${e.winners.length}, giro ${tv.S.game ? '' : ''}${turns} turni, ${Math.round((Date.now() - t0) / 1000)} s`);
console.log(`fasi viste: ${[...phases].join(', ')}`);
console.log(`richieste ${stats.calls} (invariate ${stats.same}, occupato ${stats.busy}), media ${Math.round(stats.ms / stats.calls)} ms, massimo ${stats.max} ms`);
const odd = stats.errs.filter((x) => !/Non (è il tuo turno|ora|tocca a te)|Hai già risposto|Troppo tardi/.test(x));
console.log(odd.length ? `ERRORI INATTESI: ${odd.join(' | ')}` : `nessun errore inatteso (${stats.errs.length} rifiuti per doppio invio)`);
if (odd.length) process.exit(1);
