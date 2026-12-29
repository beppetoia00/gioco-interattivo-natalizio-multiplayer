// Simulazione con bot: verifica che le partite arrivino sempre in fondo e misura la durata.
import { createGame, action, tick, mulberry32 } from '../server/engine.js';
import { CHARACTERS, levelById, reachFrom } from '../public/shared/content.js';

function unknowns(s, p, sure) {
  const level = levelById(s.levelId);
  const all = {
    who: s.suspects.map((x) => `s:${x}`),
    what: level.objects.map((o) => `o:${o.id}`),
    where: level.rooms.map((r) => `r:${r.id}`),
  };
  const out = {};
  for (const k of Object.keys(all)) out[k] = sure[k] ? [sure[k]] : all[k].filter((c) => !p.seen[c]);
  return out;
}

function play(levelId, n, seed) {
  const rng = mulberry32(seed);
  const brng = mulberry32(seed * 7 + 1);
  const pick = (a) => a[Math.floor(brng() * a.length)];
  const lobby = CHARACTERS.slice(0, n).map((c, i) => ({ id: `p${i}`, name: c.name, charId: c.id }));
  const s = createGame(levelId, lobby, rng);
  const sure = Object.fromEntries(lobby.map((p) => [p.id, {}]));
  let steps = 0;
  const act = (pid, a) => {
    const err = action(s, pid, a);
    if (err) throw new Error(`${s.phase} ${pid} ${JSON.stringify(a)} -> ${err}`);
  };
  while (s.phase !== 'end') {
    if (steps++ > 20000) throw new Error('partita infinita');
    if (s.wait && s.wait.type === 'tick') {
      if (s.phase === 'disproved') {
        // deduzione: nessuno ha smentito -> le carte che non ho sono la soluzione
        const p = s.players.find((x) => x.id === s.cur.pid);
        const everyone = s.cur.passes.length === s.players.length - 1;
        if (!s.cur.shown.length && everyone) {
          for (const k of ['who', 'what', 'where']) if (!p.hand.includes(s.cur.hyp[k])) sure[p.id][k] = s.cur.hyp[k];
        }
      }
      tick(s);
      continue;
    }
    const pid = s.cur && s.cur.pid;
    const p = pid && s.players.find((x) => x.id === pid);
    const level = levelById(s.levelId);
    const u = p && unknowns(s, p, sure[pid]);
    const ready = u && u.who.length === 1 && u.what.length === 1 && u.where.length === 1;
    switch (s.phase) {
      case 'intro': act(null, { type: 'intro_done' }); break;
      case 'roll': act(pid, { type: 'roll' }); break;
      case 'event_target': act(pid, { type: 'target', pid: pick(s.cur.targets) }); break;
      case 'move': {
        // va nelle stanze ancora sospette; se sono lontane si avvicina passando dai corridoi
        const want = s.cur.reach.filter((r) => u.where.includes(`r:${r}`));
        const stay = p.room && u.where.includes(`r:${p.room}`);
        if (want.length) { act(pid, { type: 'move', room: pick(want) }); break; }
        if (stay) { act(pid, { type: 'move', room: p.room }); break; }
        if (s.cur.fly) { act(pid, { type: 'move', room: pick(s.cur.reach) }); break; }
        const r = reachFrom(level, p.room ? { room: p.room } : { cell: p.cell });
        const far = Object.keys(r.rooms).filter((id) => u.where.includes(`r:${id}`)).sort((x, y) => r.rooms[x].cost - r.rooms[y].cost);
        if (s.cur.spots.length && brng() < 0.35) { act(pid, { type: 'move', spot: pick(s.cur.spots) }); break; }
        if (p.room && brng() < 0.4) { act(pid, { type: 'move', room: p.room }); break; }
        act(pid, { type: 'move', room: far.length ? far[0] : s.cur.reach.length ? pick(s.cur.reach) : Object.keys(r.rooms)[0] });
        break;
      }
      case 'suggest':
        if (ready) act(pid, { type: 'accuse', who: u.who[0], what: u.what[0], where: u.where[0] });
        else act(pid, { type: 'suggest', who: pick(u.who), what: pick(u.what) });
        break;
      case 'disprove':
        s.cur.responders.filter((r) => !r.card).forEach((r) => act(r.pid, { type: 'show', card: pick(r.matches) }));
        break;
      case 'wrap':
        if (ready) act(pid, { type: 'accuse', who: u.who[0], what: u.what[0], where: u.where[0] });
        else act(pid, { type: 'end' });
        break;
      case 'midnight':
        s.players.filter((x) => !x.out && !s.finals[x.id]).forEach((x) => {
          const uu = unknowns(s, x, sure[x.id]);
          act(x.id, { type: 'final', who: pick(uu.who), what: pick(uu.what), where: pick(uu.where) });
        });
        break;
      default: throw new Error(`fase inattesa ${s.phase}`);
    }
  }
  return { round: s.round, reason: s.end.reason, winners: s.end.winners.length };
}

for (const levelId of ['facile', 'medio', 'difficile']) {
  for (const n of [2, 3, 4, 6, 8, 10]) {
    const N = 300;
    let rounds = 0; let acc = 0; let mid = 0; let midWin = 0; let none = 0;
    for (let i = 0; i < N; i++) {
      const r = play(levelId, n, 1000 + i * 13 + n);
      if (r.reason === 'accusation') { acc++; rounds += r.round; }
      else if (r.reason === 'midnight') { mid++; if (r.winners) midWin++; }
      else none++;
    }
    console.log(`${levelId.padEnd(9)} ${String(n).padStart(2)} giocatori | risolto con accusa ${String(Math.round((acc / N) * 100)).padStart(3)}% (giro medio ${(rounds / Math.max(1, acc)).toFixed(1)}/${levelById(levelId).maxRounds}) | mezzanotte ${Math.round((mid / N) * 100)}% (indovinato ${Math.round((midWin / Math.max(1, mid)) * 100)}%) | nessuno ${none}`);
  }
}
