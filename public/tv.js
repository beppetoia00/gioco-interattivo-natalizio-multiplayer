// Regia della TV: riceve lo stato dal server e lo trasforma in scene, sovrimpressioni e suoni.
import { LEVELS, CHARACTERS, EVENTS, levelById, charById, cardInfo, boardOf } from '/shared/content.js';
import { connect, loadAssets, asset, h, avatar, card, cardBack, wait, esc, sentence } from '/shared/common.js';
import * as sfx from '/shared/sfx.js';
import { Board3D } from '/tv3d.js';

const $ = (id) => document.getElementById(id);
const board = new Board3D($('c3d'));
window.__board = board;
let api; let S = null; let lastPhaseId = null; let lastGid = null; let token = 0; let offset = 0;
let lobbyKey = ''; let lastCount = 0; let queue = Promise.resolve(); let timerTotal = 0; let timerFor = null; let lastFw = 0;

const stage = $('stage');
const setBanner = (html) => { $('banner-text').innerHTML = html || ''; $('banner').style.display = html ? '' : 'none'; };
const show = (el) => {
  stage.replaceChildren(el);
  stage.dataset.dim = el.classList.contains('red') ? 'red' : el.classList.contains('dim') ? 'dim' : el.classList.contains('compact') ? 'soft' : '';
  return el;
};
const clearStage = () => { stage.replaceChildren(); stage.dataset.dim = ''; };
const alive = (tok) => tok === token;

board.onBurst = () => { const n = performance.now(); if (n - lastFw > 350) { lastFw = n; sfx.play('firework'); } };

function setBg(level) {
  const bg = $('bg'); bg.className = level.theme;
  const img = asset(`ui/sfondo-${level.id}`);
  bg.style.backgroundImage = img ? `url(${img})` : '';
}

// ---------- LOBBY ----------
function renderLobby(level) {
  $('hud').hidden = true; $('intro').hidden = true; $('end').hidden = true; clearStage();
  board.fireworks(false); board.setActive(null); board.highlight([]); board.hideDie(); board.syncPawns([]); board.view('lobby');
  const lob = $('lobby'); lob.hidden = false;
  const key = JSON.stringify([S.code, S.lobby]);
  if (key === lobbyKey) return;
  lobbyKey = key;
  const joinUrl = `${location.origin}/p?r=${S.code}`;
  const logo = asset('ui/logo');
  const players = S.lobby.players;
  if (players.length > lastCount) sfx.play('join');
  lastCount = players.length;
  const seats = [];
  for (let i = 0; i < 10; i++) {
    const p = players[i];
    if (p) {
      const c = charById(p.charId);
      seats.push(h('div', { class: `seat on ${p.connected ? '' : 'offl'}`, style: `--c:${c.color}` }, avatar(p.charId),
        h('div', { class: 'seat-name' }, p.name), h('div', { class: 'seat-role' }, `${c.name} · ${c.role}`), p.host ? h('div', { class: 'seat-role' }, '👑 capo investigatore') : null));
    } else seats.push(h('div', { class: 'seat' }, h('div', { style: 'font-size:2rem' }, '＋'), 'posto libero'));
  }
  const emo = { baita: '🏔️', villa: '🍾', polo: '🎅' };
  lob.replaceChildren(
    h('div', { class: 'lob-left panel' },
      logo ? h('img', { class: 'lob-logo-img', src: logo, alt: '' }) : null,
      h('div', { class: 'lob-logo' }, h('small', {}, 'NATALE · CAPODANNO'), 'Giallo di Mezzanotte'),
      h('div', { class: 'qr' }, h('img', { src: `/api/qr?t=${encodeURIComponent(joinUrl)}`, alt: 'QR' })),
      h('div', { class: 'lob-how' }, '📱 Inquadra il QR con il telefono'),
      h('div', { class: 'lob-url' }, 'oppure vai su ', h('b', {}, `${location.host}/p`), ' e scrivi'),
      h('div', { class: 'lob-code' }, S.code)),
    h('div', { class: 'lob-right' },
      h('div', { class: 'lob-h' }, `Investigatori ${players.length}/10`, h('small', {}, 'da 2 a 10 giocatori · ognuno sceglie il suo personaggio')),
      h('div', { class: 'lob-players' }, seats),
      h('div', { class: 'lob-h' }, 'Scegli il caso'),
      h('div', { class: 'levels' }, LEVELS.map((l) => {
        const cover = asset(`ui/cover-${l.id}`);
        return h('div', { class: `level ${l.theme} ${l.id === level.id ? 'sel' : ''}`, onclick: () => api.send({ t: 'level', levelId: l.id }) },
          h('div', { class: 'cover', style: cover ? `background-image:url(${cover})` : null }, cover ? null : emo[l.theme]),
          h('div', { class: 'diff' }, '★'.repeat(l.stars), h('span', { style: 'opacity:.25' }, '★'.repeat(3 - l.stars)), ` ${l.difficulty}`),
          h('h3', {}, l.name), h('div', { class: 'setting' }, l.setting), h('p', {}, l.blurb), h('div', { class: 'dur' }, `⏱ ${l.duration}`));
      })),
      h('div', { class: 'lob-foot' },
        h('button', { class: 'btn', disabled: players.length < 2 ? '' : null, onclick: () => api.send({ t: 'start' }) }, 'Inizia l\'indagine'),
        h('div', { class: 'lob-hint' }, players.length < 2 ? 'Servono almeno 2 giocatori per iniziare.' : 'Il capo investigatore 👑 sceglie il caso e avvia dal telefono (oppure premi Invio).'))));
}

// ---------- HUD ----------
function renderHud(g, level) {
  $('lvl').textContent = `${level.name} · ${level.difficulty}`;
  $('clock-time').textContent = g.phase === 'midnight' || g.phase === 'end' ? '00:00' : g.clock;
  $('clock-round').textContent = `Giro ${Math.min(g.round, g.maxRounds)} di ${g.maxRounds}`;
  $('clock').classList.toggle('late', g.round >= g.maxRounds);
  $('code-mini').textContent = S.code;
  const mini = $('qr-mini'); const src = `/api/qr?t=${encodeURIComponent(`${location.origin}/p?r=${S.code}`)}`;
  if (mini.getAttribute('src') !== src) mini.setAttribute('src', src);
  const byId = Object.fromEntries(g.players.map((p) => [p.id, p]));
  $('players').replaceChildren(...g.order.map((id) => {
    const p = byId[id];
    const meta = p.out ? '❌ fuori' : p.skip ? `⏭ salta ${p.skip}` : !p.connected ? '📵' : `🃏 ${p.cards}`;
    return h('div', { class: `pl ${id === g.turnPid ? 'active' : ''} ${p.out ? 'out' : ''} ${p.connected ? '' : 'off'} ${g.players.length > 7 ? 'compact' : ''}` },
      avatar(p.charId), h('div', { class: 'pl-name' }, p.name), h('div', { class: 'pl-meta' }, meta));
  }));
  const pc = $('public-cards');
  if (pc.dataset.key !== g.publicCards.join()) {
    pc.dataset.key = g.publicCards.join();
    pc.replaceChildren(...g.publicCards.map((c) => card(level, c)));
  }
  $('public-empty').hidden = g.publicCards.length > 0;
  $('public').style.display = g.publicCards.length > 12 ? 'none' : '';
}

// ---------- pezzi riutilizzabili ----------
function hypOverlay(g, level, hyp, { compact = false, animate = true, title = null, red = false, tok } = {}) {
  const p = g.players.find((x) => x.id === g.cur.pid);
  const cards = [hyp.who, hyp.what, hyp.where].map((c) => card(level, c, { back: animate }));
  const quote = h('div', { class: 'quote', style: animate ? 'visibility:hidden' : null }, sentence(level, hyp));
  const el = h('div', { class: `ov ${compact ? 'compact' : 'dim'} ${red ? 'red' : ''}` },
    title ? h('div', { class: `ov-title ${red ? 'red' : ''}` }, title) : null,
    h('div', { class: 'ov-who' }, avatar(p.charId), h('span', {}, red ? `${p.name} accusa!` : `${p.name} ipotizza…`)),
    h('div', { class: 'cards' }, cards),
    compact ? null : quote);
  if (animate) {
    cards.forEach((c, i) => setTimeout(() => { if (alive(tok)) { c.classList.remove('flipped'); sfx.play('card'); } }, 600 + i * 750));
    setTimeout(() => { if (alive(tok)) quote.style.visibility = ''; }, 600 + 3 * 750);
  }
  return el;
}

function respChips(g, final) {
  const byId = Object.fromEntries(g.players.map((p) => [p.id, p]));
  const asker = byId[g.cur.pid];
  const chips = [];
  (g.cur.passes || []).forEach((pid) => chips.push(h('div', { class: 'chip no' }, avatar(byId[pid].charId), `${byId[pid].name} non ha un cazzo in mano`)));
  (g.cur.responders || []).forEach((r) => {
    const p = byId[r.pid];
    if (final) chips.push(h('div', { class: 'chip yes' }, avatar(p.charId), `${p.name} mostra una carta a ${asker.name}! 🃏`));
    else chips.push(h('div', { class: `chip ${r.done ? 'yes' : 'think'}` }, avatar(p.charId), r.done ? `${p.name} ha scelto` : `${p.name} sta scegliendo… 🤔`));
  });
  return h('div', { class: 'resp' }, chips);
}

function revealOverlay(level, cardId, title, sub, tok) {
  const c = card(level, cardId, { back: true });
  setTimeout(() => { if (alive(tok)) { c.classList.remove('flipped'); sfx.play('card'); } }, 900);
  return h('div', { class: 'ov dim' }, h('div', { class: 'ov-title' }, title), h('div', { class: 'cards' }, c), h('div', { class: 'ov-sub' }, sub));
}

const KIND = { good: 'COLPO DI CULO 🍀', bad: 'SFIGA DI MERDA 💀', chaos: 'ROULETTE RUSSA 🎲' };

/** La Carta Brindisi: arriva coperta, gira su se stessa e si rivela. */
function brindisiOverlay(ev, tok) {
  const back = asset('ui/retro-brindisi'); const img = asset(`ui/evento-${ev.id}`);
  const cardEl = h('div', { class: 'bcard' },
    h('div', { class: `bface bback ${back ? 'art' : ''}`, style: back ? `background-image:url(${back})` : null },
      back ? null : [h('div', { class: 'bback-ic' }, '🥂'), h('div', { class: 'bback-t' }, 'CARTA', h('br'), 'BRINDISI'), h('div', { class: 'bback-q' }, '?')]),
    h('div', { class: `bface bfront ${ev.kind}` },
      h('div', { class: 'bkind' }, KIND[ev.kind]),
      h('div', { class: `bart ${img ? 'art' : ''}` }, img ? h('img', { src: img, alt: '' }) : ev.icon),
      h('h2', {}, ev.name), h('p', {}, ev.text)));
  const el = h('div', { class: `ov dim brindisi ${ev.kind}` }, h('div', { class: 'event-tag' }, 'CARTA BRINDISI'),
    h('div', { class: 'bscene' }, h('div', { class: 'brays' }), h('div', { class: 'bfly' }, cardEl)));
  sfx.play('event');
  setTimeout(() => { if (alive(tok)) { cardEl.classList.add('open'); sfx.play('card'); } }, 1900);
  setTimeout(() => { if (alive(tok)) { el.classList.add('done'); sfx.play(ev.kind === 'bad' ? 'fail' : 'clue'); } }, 2600);
  return el;
}

/** Messaggio grande con emoji per gli effetti delle carte. */
function fxOverlay(emoji, title, sub) {
  return h('div', { class: 'ov dim' }, h('div', { class: 'fx-emoji' }, emoji), h('div', { class: 'ov-title' }, title), sub ? h('div', { class: 'ov-sub' }, sub) : null);
}

// ---------- INTRO ----------
async function runIntro(g, level, tok) {
  const box = $('intro'); box.hidden = false;
  const line = h('div', { class: 'intro-line' });
  box.replaceChildren(
    h('div', { class: 'intro-head' }, h('div', { class: 'intro-diff' }, `Caso ${level.difficulty}`), h('div', { class: 'intro-title' }, level.name), h('div', { class: 'intro-setting' }, level.setting)),
    line, h('div', { class: 'intro-skip' }, 'SPAZIO per saltare l\'introduzione'));
  sfx.play('start');
  await wait(1800);
  const lines = [...level.story, 'Le carte sono state distribuite: guardate il telefono… e occhio a chi sbircia, che qui siete tutti dei bastardi! 🤫'];
  for (const text of lines) {
    if (!alive(tok)) return;
    line.textContent = '';
    for (let i = 0; i < text.length; i += 2) {
      if (!alive(tok)) return;
      line.textContent = text.slice(0, i + 2);
      await wait(34);
    }
    await wait(2300);
  }
  if (alive(tok)) api.send({ t: 'act', a: { type: 'intro_done' } });
}

// ---------- FINALE ----------
function renderEnd(g, level, tok) {
  const e = g.end; const sol = e.solution;
  const byId = Object.fromEntries(g.players.map((p) => [p.id, p]));
  const won = e.winners.length > 0;
  const who = cardInfo(level, sol.who); const what = cardInfo(level, sol.what); const where = cardInfo(level, sol.where);
  const culprit = charById(who.key);
  const cards = [sol.who, sol.what, sol.where].map((c) => card(level, c, { back: true }));
  const verdict = h('div', { class: 'end-verdict', style: 'visibility:hidden' }, level.verdict.replace('{who}', who.name).replace('{with}', what.with).replace('{loc}', where.loc));
  const conf = h('div', { class: 'end-conf', style: 'visibility:hidden' }, avatar(culprit.id), h('span', {}, `${culprit.name}: ${culprit.confession}`));
  const result = h('div', { style: 'visibility:hidden;display:flex;flex-direction:column;align-items:center;gap:.8rem' },
    won ? h('div', { class: 'winners' }, e.winners.map((pid) => h('div', { class: 'winner' }, avatar(byId[pid].charId), `🏆 ${byId[pid].name}`)))
      : h('div', { class: 'ov-sub' }, e.reason === 'allout' ? 'Avete sbagliato accusa tutti quanti. Una manica di coglioni!' : level.escaped),
    h('div', { class: 'end-wish' }, won ? (e.winners.length > 1 ? 'Che squadra di detective, porca miseria! Buon Anno! 🥂' : 'Detective dell\'anno! Gli altri sono dei falliti. Buon Anno! 🥂') : 'Buon Anno lo stesso, branco di incapaci! 🥂'),
    h('button', { class: 'btn', onclick: () => api.send({ t: 'again' }) }, 'Nuova partita'));
  const box = $('end'); box.hidden = false;
  box.replaceChildren(
    h('div', { class: 'end-kicker' }, e.reason === 'midnight' ? 'È scoccata la mezzanotte' : 'La verità viene a galla'),
    h('div', { class: `ov-title ${won ? '' : 'red'}` }, won ? 'CASO RISOLTO!' : 'VI HA FREGATI TUTTI!'),
    h('div', { class: 'cards' }, cards), verdict, conf, result);
  sfx.play('accuse');
  cards.forEach((c, i) => setTimeout(() => { if (alive(tok)) { c.classList.remove('flipped'); sfx.play('card'); } }, 1500 + i * 900));
  setTimeout(() => { if (alive(tok)) verdict.style.visibility = ''; }, 4300);
  setTimeout(() => { if (alive(tok)) conf.style.visibility = ''; }, 5600);
  setTimeout(() => {
    if (!alive(tok)) return;
    result.style.visibility = '';
    sfx.play(won ? 'win' : 'fail'); sfx.music('party');
    board.fireworks(true);
  }, 6900);
  board.view('wide'); board.highlight([where.key]);
}

// ---------- CAMBIO DI FASE ----------
function enterPhase(g, level) {
  const tok = ++token;
  const cur = g.cur || {};
  const byId = Object.fromEntries(g.players.map((p) => [p.id, p]));
  const me = byId[cur.pid];
  const name = me ? `<b>${esc(me.name)}</b>` : '';
  const room = me ? level.rooms.find((r) => r.id === me.room) : null;
  clearStage();
  $('intro').hidden = true; $('end').hidden = true;
  $('hud').hidden = g.phase === 'intro' || g.phase === 'end';
  board.highlight([]); board.setActive(cur.pid || null); board.fireworks(false);
  if (g.phase !== 'rolled') board.hideDie();

  switch (g.phase) {
    case 'intro':
      board.view('lobby'); setBanner(''); sfx.music('mystery');
      runIntro(g, level, tok);
      break;
    case 'clue':
      board.view('overview'); setBanner('Nuovo giro, nuovo indizio: tanto da soli non ci arrivate, teste di cazzo'); sfx.play('clue');
      show(revealOverlay(level, cur.clueCard, 'COLPO DI SCENA!', 'Questa carta non c\'entra con il caso: depennatela dal taccuino!', tok));
      break;
    case 'skipped':
      board.view('overview'); sfx.play('pass');
      setBanner(`${name} salta il turno <small>così impara a sparare cazzate, il coglione</small>`);
      break;
    case 'roll':
      board.view('pawn', cur.pid); sfx.play('turn');
      setBanner(cur.again ? `Bis di Lenticchie! ${name} rilancia i dadi 🥄 <small>il culo non gli manca, il cervello sì</small>` : `Tocca a ${name}! <small>Lancia quei cazzo di dadi dal telefono, che qui si muore di vecchiaia 🎲🎲</small>`);
      break;
    case 'rolled':
      board.view('pawn', cur.pid); sfx.play('dice');
      setBanner(`${name} lancia i dadi… <small>speriamo in una figura di merda</small>`);
      board.rollDie(cur.dice).then(() => {
        if (alive(tok)) setBanner(`${name} ha fatto <b>${cur.dice[0]} + ${cur.dice[1]} = ${cur.roll}</b>! <small>${cur.roll === 12 ? 'Doppio sei: più culo che anima.' : cur.roll <= 3 ? 'Che lancio di merda: la nonna col deambulatore va più lontano.' : `Fino a ${cur.roll} caselle: vedi di non sprecarle come sprechi la vita`}</small>`);
      });
      break;
    case 'event': {
      const ev = EVENTS[cur.event];
      board.view('pawn', cur.pid); setBanner(`${name} pesta una Casella Brindisi… <small>vediamo se gli va di culo o se la prende in quel posto 🥂</small>`);
      show(brindisiOverlay(ev, tok));
      break;
    }
    case 'event_target':
      board.view('overview'); setBanner(`${name} sceglie chi spiare, da gran guardone di merda… 👀`);
      break;
    case 'event_result':
      board.view('overview');
      if (cur.back) {
        board.view('pawn', cur.pid); sfx.play('whoosh');
        setBanner(`${name} scivola come un coglione <small>e torna da dove era partito. Femore intatto, purtroppo 🧊</small>`);
        board.warpPawn(cur.pid, { room: me.room, cell: me.cell }, 'slide');
      } else if (cur.warp) {
        board.view('pawn', cur.pid); sfx.play('whoosh');
        setBanner(`Il trenino trascina ${name} ${room ? room.loc : ''}! 🚂 <small>Con lo zio ubriaco attaccato ai fianchi</small>`);
        board.warpPawn(cur.pid, { room: me.room }, 'fly');
      } else if (cur.nap) {
        sfx.play('pass'); setBanner(`${name} crolla sul divano <small>e salta il prossimo turno. Se smette di respirare, pazienza 😴</small>`);
        show(fxOverlay('😴', 'ABBIOCCO DA CENONE', `${me.name} russa con la bava alla bocca: salta il prossimo turno. Non svegliatelo, si sta meglio senza.`));
      } else if (cur.swap) {
        const a = byId[cur.swap.a]; const b = byId[cur.swap.b]; sfx.play('whoosh');
        setBanner(`<b>${esc(a.name)}</b> e <b>${esc(b.name)}</b> si scambiano una carta! <small>uno dei due lo prende in quel posto</small>`);
        show(h('div', { class: 'ov dim' }, h('div', { class: 'ov-title' }, 'SCAMBIO DEI REGALI!'),
          h('div', { class: 'ov-who' }, avatar(a.charId), cardBack(), h('span', {}, '⇄'), cardBack(), avatar(b.charId)),
          h('div', { class: 'ov-sub' }, 'Controllate le carte sul telefono: a qualcuno è andata di merda!')));
        stage.querySelectorAll('.card').forEach((c) => c.style.setProperty('--w', '7rem'));
      } else if (cur.peekFrom) {
        const t = byId[cur.peekFrom]; sfx.play('card'); const tip = cur.event === 'soffiata';
        setBanner(tip ? `Il portinaio spiffera a ${name} una carta di <b>${esc(t.name)}</b>! 🤫` : `${name} sbircia una carta di <b>${esc(t.name)}</b>! 👀`);
        show(h('div', { class: 'ov dim' }, h('div', { class: 'ov-title' }, tip ? 'SOFFIATA DEL PORTINAIO' : 'SPIA SOTTO IL VISCHIO'),
          h('div', { class: 'ov-who' }, avatar(me.charId), h('span', {}, tip ? '🤫' : '👀'), cardBack(), avatar(t.charId)),
          h('div', { class: 'ov-sub' }, tip ? `${me.name} ora sa una carta di ${t.name}. Voi no, sfigati: continuate a brancolare nel buio.` : `${me.name} ha visto una carta di ${t.name}. Privacy un cazzo.`)));
        stage.querySelectorAll('.card').forEach((c) => c.style.setProperty('--w', '7rem'));
      } else if (cur.clueCard) {
        const oops = cur.event === 'figuraccia';
        sfx.play(oops ? 'fail' : 'clue'); setBanner(oops ? `A ${name} cadono le carte davanti a tutti! 🙈` : 'Un indizio per tutti, anche per chi non se lo merita. Cioè tutti, branco di somari!');
        show(revealOverlay(level, cur.clueCard, oops ? 'FIGURACCIA AL BRINDISI!' : 'REGALO RICICLATO!', oops ? `Era una carta di ${me.name}: adesso la sanno pure i muri. Depennatela e ridetegli in faccia!` : 'Questa carta non c\'entra con il caso: depennatela dal taccuino!', tok));
      }
      break;
    case 'move':
      board.view('overview'); board.highlight(cur.reach, cur.spots);
      setBanner(cur.fly ? `${name} vola dove cazzo gli pare con la Slitta Turbo! 🛷` : `${name} ha <b>${cur.roll}</b> passi <small>e sceglie dove andare… muoviti, che qui si invecchia</small>`);
      break;
    case 'moving': {
      board.view('pawn', cur.pid);
      const n = cur.path && cur.path.cells ? cur.path.cells.length : 0;
      const onSpot = !room && me.cell && boardOf(level).spots.includes(`${me.cell[0]},${me.cell[1]}`);
      setBanner(room ? `${name} va ${room.loc}… <small>muovi quel culo</small>` : onSpot ? `${name} punta dritto a una Casella Brindisi 🥂 <small>l'alcolizzato del gruppo non si smentisce</small>` : `${name} avanza di ${n} ${n === 1 ? 'casella' : 'caselle'} <small>e resta piantato in corridoio come un cretino</small>`);
      if (cur.flew) sfx.play('whoosh');
      board.movePawn(cur.pid, cur.path, cur.flew, () => sfx.play('step'));
      break;
    }
    case 'suggest':
      board.view('room', me.room);
      setBanner(`${name} è ${room.loc} <small>e sta per infamare qualcuno a cazzo di cane… 🤔</small>`);
      break;
    case 'suggesting':
      board.view('room', me.room); sfx.play('hyp'); setBanner('');
      show(hypOverlay(g, level, cur.hyp, { tok }));
      break;
    case 'disprove': {
      board.view('overview'); setBanner(`Chi sputtana ${name}? <small>fategli fare la figura di merda che si merita</small>`);
      const el = hypOverlay(g, level, cur.hyp, { compact: true, animate: false, tok });
      el.append(respChips(g, false)); show(el);
      break;
    }
    case 'disproved': {
      board.view('overview');
      const el = hypOverlay(g, level, cur.hyp, { compact: true, animate: false, tok });
      const n = (cur.shownFrom || []).length;
      el.append(respChips(g, true));
      if (!n) { el.append(h('div', { class: 'big-msg' }, 'NESSUNO PUÒ SMENTIRE, CAZZO! 😱')); sfx.play('nobody'); setBanner(`${name} ci ha preso… o sta bluffando come un infame?`); }
      else { sfx.play('show'); setBanner(n > 1 ? `${n} carte mostrate in segreto a ${name} <small>ipotesi del cazzo, come previsto</small>` : `Una carta mostrata in segreto a ${name} <small>ipotesi del cazzo, come previsto</small>`); }
      show(el);
      break;
    }
    case 'wrap':
      board.view('overview'); setBanner(cur.hyp ? `${name} riflette… <small>passa il turno o tira fuori le palle e accusa?</small>` : `${name} è rimasto in corridoio come un pirla <small>niente ipotesi: passa il turno… o accusa alla cieca, tanto peggio di così</small>`);
      break;
    case 'accusing':
      board.view('wide'); sfx.play('accuse'); setBanner('');
      show(hypOverlay(g, level, cur.acc, { title: 'ACCUSA FINALE!', red: true, tok }));
      break;
    case 'accuse_fail': {
      board.view('overview'); sfx.play('fail'); setBanner('');
      const pen = level.penalty;
      show(h('div', { class: 'ov dim red' }, h('div', { class: 'stamp' }, 'COL CAZZO!'),
        h('div', { class: 'ov-who' }, avatar(me.charId), h('span', {}, me.name)),
        h('div', { class: 'ov-sub' }, pen.out ? 'Accusa sbagliata: è fuori dall\'indagine, come un coglione! Continua però a smentire le ipotesi degli altri.' : `Penalità: salta ${pen.skip === 1 ? 'il prossimo turno' : `i prossimi ${pen.skip} turni`}. Il colpevole è ancora tra voi e se la ride, alla faccia di questo coglione.`)));
      break;
    }
    case 'midnight':
      board.view('wide'); sfx.play('gong'); setBanner('');
      renderMidnight(g);
      break;
    case 'end':
      setBanner(''); renderEnd(g, level, tok);
      break;
    default: break;
  }
}

function renderMidnight(g) {
  const chips = g.players.filter((p) => !p.out).map((p) => {
    const done = g.finalsDone.includes(p.id);
    return h('div', { class: `chip ${done ? 'yes' : 'think'}`, style: done ? 'font-size:1.1rem;padding:.3rem .9rem .3rem .3rem' : null }, avatar(p.charId), done ? `${p.name} ✓` : `${p.name}…`);
  });
  show(h('div', { class: 'ov dim' }, h('div', { class: 'midnight-clock' }, '00:00'), h('div', { class: 'ov-title' }, 'È MEZZANOTTE!'),
    h('div', { class: 'ov-sub' }, 'Ultima occasione, somari di merda: ognuno fa la sua accusa segreta dal telefono. Tirate a caso, tanto è quello che fate da un\'ora.'), h('div', { class: 'resp' }, chips), h('div', { class: 'count', id: 'count' })));
  stage.querySelector('.ov').style.animation = 'none';
}

/** Aggiornamenti dentro la stessa fase (qualcuno ha risposto, ecc.). */
function updatePhase(g, level) {
  if (g.phase === 'disprove') {
    const old = stage.querySelector('.resp');
    if (old) old.replaceWith(respChips(g, false));
  } else if (g.phase === 'midnight') renderMidnight(g);
  else if (g.phase === 'move') board.highlight(g.cur.reach, g.cur.spots);
  void level;
}

async function render() {
  const g = S.game;
  const level = levelById(g ? g.levelId : S.lobby.levelId);
  setBg(level);
  await board.setLevel(level);
  if (!g) {
    if (lastGid) { lastGid = null; lastPhaseId = null; token++; sfx.music('mystery'); setBanner(''); }
    renderLobby(level);
    return;
  }
  $('lobby').hidden = true; lobbyKey = '';
  const fresh = g.gid !== lastGid || g.phaseId !== lastPhaseId;
  // la pedina che sta per essere animata non va spostata di colpo
  if (fresh && (g.phase === 'moving' || (g.phase === 'event_result' && (g.cur.back || g.cur.warp))) && board.pawns[g.cur.pid]) board.pawns[g.cur.pid].busy = true;
  board.syncPawns(g.players);
  renderHud(g, level);
  if (fresh) { lastGid = g.gid; lastPhaseId = g.phaseId; enterPhase(g, level); } else updatePhase(g, level);
}

// ---------- timer ----------
setInterval(() => {
  const t = $('timer'); const g = S && S.game;
  const waiting = g && S.deadline && ['roll', 'move', 'suggest', 'disprove', 'wrap', 'event_target', 'midnight'].includes(g.phase);
  if (!waiting) { t.classList.remove('on'); timerFor = null; return; }
  const left = S.deadline - (Date.now() + offset);
  if (timerFor !== S.deadline) { timerFor = S.deadline; timerTotal = Math.max(1, left); }
  const k = Math.max(0, Math.min(1, left / timerTotal));
  t.classList.add('on'); t.classList.toggle('low', left < 8000);
  t.firstElementChild.style.transform = `scaleX(${k})`;
  const cnt = $('count');
  if (cnt) { const s = Math.max(0, Math.ceil(left / 1000)); if (cnt.textContent !== String(s)) { cnt.textContent = s; if (s <= 10) sfx.play('tick'); } }
}, 120);

// ---------- comandi ----------
function unlockAudio() {
  if (sfx.unlock()) { $('audio').hidden = true; $('audio').style.display = 'none'; if (!S || !S.game || S.game.phase !== 'end') sfx.music('mystery'); }
}
$('audio').addEventListener('click', unlockAudio);
document.addEventListener('pointerdown', unlockAudio, { once: true });
document.addEventListener('keydown', (e) => {
  unlockAudio();
  const g = S && S.game;
  const k = e.key.toLowerCase();
  if (k === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
  else if (k === 'm') sfx.toggleMute();
  else if (k === ' ' && g && g.phase === 'intro') { e.preventDefault(); api.send({ t: 'act', a: { type: 'intro_done' } }); }
  else if (k === 's' && g) api.send({ t: 'skip' });
  else if (k === 'n' && g && g.phase === 'end') api.send({ t: 'again' });
  else if (k === 'enter' && !g) api.send({ t: 'start' });
  else if (['1', '2', '3'].includes(k) && !g) api.send({ t: 'level', levelId: LEVELS[Number(k) - 1].id });
});

// ---------- avvio ----------
(async () => {
  await loadAssets();
  void CHARACTERS;
  api = connect(
    (a) => { a.ident(location.hash.slice(1)); a.send({ t: 'tv' }); },
    (m) => {
      if (m.t !== 'state') return;
      S = m; offset = m.now - Date.now();
      if (location.hash.slice(1) !== m.code) history.replaceState(null, '', `#${m.code}`);
      queue = queue.then(render).then(() => { if (window.__gdmStarted && !window.__gdmReady) window.__gdmStarted(); }).catch((e) => console.error(e));
    },
    (ok) => { $('offline').hidden = ok; },
    { role: 'tv', every: 700 },
  );
})();
