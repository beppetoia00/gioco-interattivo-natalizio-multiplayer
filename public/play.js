// Telecomando: quello che ogni giocatore vede e tocca sul proprio telefono.
import { LEVELS, CHARACTERS, EVENTS, levelById, charById, cardInfo, reachFrom } from '/shared/content.js';
import { connect, loadAssets, cardArt, h, avatar, card, sentence } from '/shared/common.js';
import * as sfx from '/shared/sfx.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let code = (params.get('r') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
let token = localStorage.getItem('gdm-token');
if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('gdm-token', token); }

let api; let S = null; let noroom = false; let online = false; let offset = 0;
let tab = 'azione'; let lastPhaseKey = ''; let wasNeeded = false; let screen = ''; let drawnTab = '';
let F = { who: null, what: null, where: null, accuse: false };
const J = { name: localStorage.getItem('gdm-name') || '', charId: null, editing: false };
let notes = {}; let notesKey = '';

const send = (m) => api && api.send(m);
const act = (a) => send({ t: 'act', a });
const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch { /* ignora */ } };

function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
}

let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch { /* ignora */ }
}
document.addEventListener('pointerdown', () => { sfx.unlock(); keepAwake(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

// ---------- taccuino ----------
function loadNotes(g) {
  const key = `gdm-notes-${S.code}-${g.gid}`;
  if (key !== notesKey) { notesKey = key; try { notes = JSON.parse(localStorage.getItem(key) || '{}'); } catch { notes = {}; } }
}
function saveNotes() { try { localStorage.setItem(notesKey, JSON.stringify(notes)); } catch { /* ignora */ } }

/** Cosa so di una carta: mia, pubblica, vista (se il livello lo annota da solo) o segno fatto a mano. */
function know(level, g, cardId) {
  const seen = S.me.seen && S.me.seen[cardId];
  if (seen === 'mine') return { cls: 'no', label: '🃏 è tua', auto: true, out: true };
  if (seen === 'public') return { cls: 'no', label: '📺 pubblica', auto: true, out: true };
  if (seen && level.autoNotes) {
    const p = g.players.find((x) => x.id === seen);
    return { cls: 'no', label: `👁 ${p ? p.name : 'vista'}`, auto: true, out: true };
  }
  const m = notes[cardId];
  if (m === 'x') return { cls: 'no', label: '✗ escluso', out: true };
  if (m === '?') return { cls: 'maybe', label: '? sospetto' };
  if (m === '!') return { cls: 'sure', label: '★ sicuro' };
  return { cls: 'blank', label: 'tocca per segnare' };
}
function cycleNote(cardId) {
  const order = [undefined, 'x', '?', '!'];
  const next = order[(order.indexOf(notes[cardId]) + 1) % order.length];
  if (next) notes[cardId] = next; else delete notes[cardId];
  saveNotes(); draw();
}

const allCards = (level, g) => ({
  s: g.suspects.map((id) => `s:${id}`),
  o: level.objects.map((o) => `o:${o.id}`),
  r: level.rooms.map((r) => `r:${r.id}`),
});

function icon(level, cardId) {
  const info = cardInfo(level, cardId);
  if (info.kind === 's') return avatar(info.key);
  const img = cardArt(info);
  return img ? h('img', { class: 'th', src: img, alt: '' }) : h('span', { class: 'e' }, info.emoji);
}

function pick(level, g, cardId, field) {
  const info = cardInfo(level, cardId); const k = know(level, g, cardId);
  const mk = k.out ? (k.auto ? k.label.split(' ')[0] : '✗') : k.cls === 'maybe' ? '?' : k.cls === 'sure' ? '★' : null;
  return h('button', { class: `pick ${F[field] === cardId ? 'sel' : ''} ${k.out ? 'known' : ''} ${k.cls === 'maybe' || k.cls === 'sure' ? 'maybe' : ''}`, onclick: () => { F[field] = F[field] === cardId ? null : cardId; sfx.play('click'); draw(); } },
    icon(level, cardId), h('span', { class: 'nm' }, info.name), mk ? h('span', { class: 'mk' }, mk) : null);
}

// ---------- schermate fuori partita ----------
function codeScreen(msg) {
  const inp = h('input', { class: 'txt code', maxlength: '4', placeholder: 'ABCD', autocapitalize: 'characters', autocomplete: 'off', inputmode: 'text' });
  const go = () => { const v = inp.value.toUpperCase().replace(/[^A-Z]/g, ''); if (v.length === 4) location.href = `/p?r=${v}`; else toast('Il codice ha 4 lettere'); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return h('div', { class: 'center' }, h('div', { class: 'title' }, h('small', {}, 'NATALE · CAPODANNO'), 'Giallo di Mezzanotte'),
    msg ? h('p', { class: 'warn' }, msg) : null, h('p', {}, 'Scrivi il codice che vedi sulla TV'), inp, h('button', { class: 'btn', onclick: go }, 'Entra'));
}

function joinScreen() {
  const taken = Object.fromEntries(S.lobby.players.filter((p) => !S.me || p.id !== S.me.id).map((p) => [p.charId, p.name]));
  if (J.charId && taken[J.charId]) J.charId = null;
  const sel = J.charId && charById(J.charId);
  const inp = h('input', { class: 'txt', id: 'name', maxlength: '14', placeholder: 'Il tuo nome', value: J.name, autocomplete: 'off', enterkeyhint: 'done' });
  inp.addEventListener('input', () => { J.name = inp.value; localStorage.setItem('gdm-name', J.name); const b = document.getElementById('join-btn'); if (b) b.disabled = !(J.name.trim() && J.charId); });
  return h('div', { class: 'scroll', id: 'join' },
    h('div', { class: 'title', style: 'text-align:center' }, h('small', {}, `STANZA ${S.code}`), 'Giallo di Mezzanotte'),
    h('div', { class: 'box' }, h('h3', {}, '1 · Come ti chiami?'), inp),
    h('div', { class: 'box' }, h('h3', {}, '2 · Scegli il tuo personaggio'),
      h('div', { class: 'chars' }, CHARACTERS.map((c) => h('button', {
        class: `char ${J.charId === c.id ? 'sel' : ''} ${taken[c.id] ? 'taken' : ''}`, style: `--c:${c.color}`, disabled: taken[c.id] ? '' : null,
        onclick: () => { if (document.activeElement) document.activeElement.blur(); J.charId = c.id; sfx.play('click'); draw(true); },
      }, avatar(c.id), h('div', {}, h('b', {}, c.name), h('small', {}, taken[c.id] ? `preso da ${taken[c.id]}` : c.role)))))),
    sel ? h('div', { class: 'box bio', style: `--c:${sel.color}` }, h('div', { class: 'tag' }, `${sel.name} — ${sel.role}`), h('p', {}, sel.bio), h('p', { class: 'muted', style: 'margin-top:6px' }, sel.tagline)) : null,
    h('div', { class: 'sticky' }, h('button', {
      class: 'btn', id: 'join-btn', disabled: J.name.trim() && J.charId ? null : '',
      onclick: () => { J.editing = false; send({ t: 'join', code, token, name: J.name, charId: J.charId }); },
    }, 'Entra nell\'indagine')));
}

function lobbyScreen() {
  const me = S.lobby.players.find((p) => p.id === S.me.id);
  const c = charById(me.charId); const host = S.lobby.players.find((p) => p.host);
  const emo = { baita: '🏔️', villa: '🍾', polo: '🎅' };
  return h('div', { class: 'scroll' },
    h('div', { class: 'box me-card' }, avatar(me.charId), h('div', { class: 'lead' }, `Sei dentro, ${me.name}!`), h('div', { class: 'sub' }, `${c.name} · ${c.role}`), h('p', { class: 'muted' }, c.tagline)),
    h('div', { class: 'box' }, h('h3', {}, `Investigatori (${S.lobby.players.length}/10)`),
      h('div', { class: 'plist' }, S.lobby.players.map((p) => h('div', { class: 'pchip' }, avatar(p.charId), p.host ? `👑 ${p.name}` : p.name)))),
    S.me.host
      ? h('div', { class: 'box' }, h('h3', {}, '👑 Sei il capo investigatore: scegli il caso'),
        LEVELS.map((l) => h('button', { class: `lvl ${l.id === S.lobby.levelId ? 'sel' : ''}`, onclick: () => send({ t: 'level', levelId: l.id }) },
          h('span', { class: 'e' }, emo[l.theme]), h('span', {}, h('b', {}, `${l.name}`), h('small', {}, `${'★'.repeat(l.stars)} ${l.difficulty} · ${l.duration}`)))),
        h('button', { class: 'btn', disabled: S.lobby.players.length < 2 ? '' : null, onclick: () => send({ t: 'start' }) }, S.lobby.players.length < 2 ? 'Aspetta altri giocatori…' : 'Inizia l\'indagine'))
      : h('div', { class: 'box' }, h('p', { class: 'sub' }, `Caso scelto: ${levelById(S.lobby.levelId).name}`), h('p', { class: 'muted', style: 'text-align:center;margin-top:6px' }, `Aspetta che ${host ? host.name : 'il capo'} avvii la partita… guarda la TV!`)),
    h('details', { class: 'box rules' }, h('summary', {}, '📖 Come si gioca (30 secondi)'),
      h('ol', {},
        h('li', {}, 'C\'è una soluzione segreta: CHI è stato, CON COSA e DOVE.'),
        h('li', {}, 'Le carte che hai in mano NON sono la soluzione: servono per smentire gli altri.'),
        h('li', {}, 'Al tuo turno lanci due dadi e avanzi nei corridoi, una casella per punto. Se entri in una stanza fai un\'ipotesi (sospettato + oggetto, in quella stanza); se i passi non bastano ti fermi in corridoio.'),
        h('li', {}, 'Le Caselle Brindisi 🥂 fanno girare una carta a sorpresa: può regalarti un indizio o mandarti a fanculo dall\'altra parte della casa. Come la vita, ma più in fretta.'),
        h('li', {}, 'Chi ha una delle tre carte te la mostra in segreto: la depenni dal taccuino.'),
        h('li', {}, 'Quando sei sicuro lanci l\'accusa finale. A mezzanotte tutti fanno un\'ultima accusa segreta.'))),
    h('button', { class: 'btn ghost', onclick: () => { J.editing = true; J.charId = me.charId; J.name = me.name; draw(true); } }, 'Cambia nome o personaggio'));
}

// ---------- pannello azione ----------
function accuseForm(level, g, isFinal) {
  const c = allCards(level, g);
  const ok = F.who && F.what && F.where;
  const pen = level.penalty;
  return [
    h('div', { class: 'lead' }, isFinal ? 'È mezzanotte: la tua accusa!' : '⚖️ Accusa finale'),
    h('div', { class: 'warn' }, isFinal ? 'Ultima possibilità: chi indovina tutte e tre le carte vince. Vale anche tirare a indovinare!'
      : `Occhio, fenomeno: se sbagli anche una sola carta ${pen.out ? 'sei fuori dall\'indagine' : pen.skip === 1 ? 'salti il prossimo turno' : `salti ${pen.skip} turni`}.`),
    h('div', { class: 'pick-h' }, 'Chi è stato?'), h('div', { class: 'picks' }, c.s.map((id) => pick(level, g, id, 'who'))),
    h('div', { class: 'pick-h' }, 'Con cosa?'), h('div', { class: 'picks' }, c.o.map((id) => pick(level, g, id, 'what'))),
    h('div', { class: 'pick-h' }, 'Dove?'), h('div', { class: 'picks' }, c.r.map((id) => pick(level, g, id, 'where'))),
    ok ? h('div', { class: 'box sub' }, `«${sentence(level, F)}»`) : null,
    h('button', { class: 'btn danger', disabled: ok ? null : '', onclick: () => act({ type: isFinal ? 'final' : 'accuse', who: F.who, what: F.what, where: F.where }) }, isFinal ? 'Invia l\'accusa' : 'Conferma l\'accusa'),
    isFinal ? null : h('button', { class: 'btn ghost', onclick: () => { F.accuse = false; draw(); } }, 'Annulla'),
  ];
}

function shownBlock(level, g) {
  const shown = S.me.shown || [];
  if (!shown.length) return [h('div', { class: 'big-emoji' }, '😱'), h('div', { class: 'lead' }, 'Nessuno ha potuto smentire, porca troia!'), h('p', { class: 'sub' }, 'Le carte che non sono tue potrebbero essere la soluzione…')];
  return [h('div', { class: 'lead' }, shown.length > 1 ? 'Ti hanno mostrato:' : 'Ti hanno mostrato:'),
    h('div', { class: 'hand' }, shown.map((x) => { const p = g.players.find((y) => y.id === x.from); return h('div', { style: 'text-align:center' }, card(level, x.card), h('div', { class: 'muted', style: 'margin-top:4px;font-weight:900' }, `da ${p.name}`)); })),
    h('p', { class: 'sub' }, level.autoNotes ? 'Già segnate sul taccuino ✓' : '✏️ Livello difficile: segnale tu sul taccuino!')];
}

function actionPanel(level, g) {
  const me = S.me; const cur = g.cur || {}; const mine = cur.pid === me.id;
  const byId = Object.fromEntries(g.players.map((p) => [p.id, p]));
  const meP = byId[me.id]; const turnP = byId[cur.pid];
  const who = turnP ? turnP.name : '';
  const watch = (emoji, text, sub) => [h('div', { class: 'big-emoji' }, emoji), h('div', { class: 'lead' }, text), sub ? h('p', { class: 'sub' }, sub) : null, h('p', { class: 'muted', style: 'text-align:center' }, '📺 Guarda la TV')];
  const room = level.rooms.find((r) => r.id === meP.room);

  switch (g.phase) {
    case 'intro':
      return [...watch('🎬', 'La storia comincia…', 'Intanto sbircia le tue carte qui sotto (e non farti sgamare, pollo!)'),
        h('div', { class: 'hand small' }, me.hand.map((c) => card(level, c))),
        me.host ? h('button', { class: 'btn ghost', onclick: () => act({ type: 'intro_done' }) }, 'Salta l\'introduzione') : null];
    case 'clue':
    case 'event_result':
      if (g.phase === 'event_result' && cur.back) return watch('🧊', mine ? 'Sei scivolato come un coglione!' : `${who} è scivolato!`, mine ? 'Torni dritto da dove eri partito. Femore intatto, purtroppo per noi.' : 'Torna da dove era partito. Ridete pure.');
      if (g.phase === 'event_result' && cur.warp) { const r = level.rooms.find((x) => x.id === cur.warp); return watch('🚂', mine ? `Il trenino ti trascina ${r.loc}!` : `Il trenino trascina ${who} ${r.loc}!`, mine ? 'Con lo zio ubriaco attaccato ai fianchi. Almeno lì un\'ipotesi la fai.' : null); }
      if (g.phase === 'event_result' && cur.nap) return watch('😴', mine ? 'Abbiocco da cenone!' : `${who} crolla sul divano`, mine ? 'Salti il prossimo turno. Buonanotte, e se non ti svegli amen.' : 'Salta il prossimo turno: non svegliatelo');
      if (g.phase === 'event_result' && me.peek) { const t = byId[me.peek.from]; return [h('div', { class: 'lead' }, cur.event === 'soffiata' ? `Soffiata: questa ce l'ha ${t.name}!` : `Hai sbirciato una carta di ${t.name}!`), h('div', { class: 'hand' }, card(level, me.peek.card)), h('p', { class: 'sub' }, level.autoNotes ? 'Già segnata sul taccuino ✓' : '✏️ Segnala tu sul taccuino!')]; }
      if (g.phase === 'event_result' && me.swap) { const t = byId[me.swap.with]; return [h('div', { class: 'lead' }, `Scambio dei regali con ${t.name}!`), h('p', { class: 'sub' }, 'Hai dato ➜ hai ricevuto'), h('div', { class: 'hand small' }, card(level, me.swap.gave), card(level, me.swap.got))]; }
      if (cur.clueCard) return [h('div', { class: 'lead' }, cur.event === 'figuraccia' ? (mine ? 'Figuraccia: questa ora la sanno tutti!' : `Figuraccia di ${who}!`) : 'Indizio per tutti!'), h('div', { class: 'hand' }, card(level, cur.clueCard)), h('p', { class: 'sub' }, 'Questa carta non c\'entra con il caso.')];
      return watch('👀', 'Colpo di scena!');
    case 'skipped': return watch('⏭', mine ? 'Salti questo turno' : `${who} salta il turno`, 'Così impari');
    case 'roll':
      if (!mine) return watch('🎲', `Tocca a ${who}`);
      return [h('div', { class: 'lead' }, cur.again ? 'Bis di Lenticchie: rilancia!' : 'Tocca a te, sveglia, coglione!'), h('p', { class: 'sub' }, room ? `Sei ${room.loc}` : 'Sei ancora in mezzo al corridoio, come un pacco dimenticato'), h('button', { class: 'btn huge', onclick: () => { buzz(40); act({ type: 'roll' }); } }, '🎲🎲 Lancia i dadi')];
    case 'rolled': return watch('🎲', mine ? `${cur.dice[0]} + ${cur.dice[1]} = ${cur.roll}!` : `${who} ha fatto ${cur.roll}`, mine ? (cur.roll <= 3 ? 'Che lancio di merda.' : `Hai ${cur.roll} passi: non sprecarli`) : null);
    case 'event': { const ev = EVENTS[cur.event]; const kind = { good: '🍀 Colpo di culo', bad: '💀 Sfiga di merda', chaos: '🎲 Roulette russa' }[ev.kind]; return [h('div', { class: 'muted', style: 'text-align:center;font-weight:900;letter-spacing:.1em' }, `CARTA BRINDISI · ${kind}`), h('div', { class: 'big-emoji' }, ev.icon), h('div', { class: 'lead' }, ev.name), h('p', { class: 'sub' }, ev.text)]; }
    case 'event_target':
      if (!mine) return watch('🌿', `${who} sceglie chi spiare…`);
      return [h('div', { class: 'lead' }, 'Chi vuoi spiare?'), h('p', { class: 'sub' }, 'Vedrai una sua carta a caso'),
        h('div', { class: 'picks room-go' }, cur.targets.map((pid) => h('button', { class: 'pick', onclick: () => act({ type: 'target', pid }) }, avatar(byId[pid].charId), h('span', { class: 'nm' }, byId[pid].name), h('small', {}, `🃏 ${byId[pid].cards}`))))];
    case 'move': {
      if (!mine) return watch('🧭', `${who} sceglie dove andare…`);
      const R = reachFrom(level, meP.room ? { room: meP.room } : { cell: meP.cell });
      const go = (a) => () => { buzz(30); act({ type: 'move', ...a }); };
      const btn = (r, sub, cls = '') => { const k = know(level, g, `r:${r.id}`); return h('button', { class: `pick ${k.out ? 'known' : ''} ${cls}`, onclick: go({ room: r.id }) }, icon(level, `r:${r.id}`), h('span', { class: 'nm' }, r.name), h('small', {}, sub)); };
      const steps = (n) => `${n} ${n === 1 ? 'passo' : 'passi'}`;
      const cost = (r) => R.rooms[r.id].cost;
      if (cur.fly) {
        return [h('div', { class: 'lead' }, 'Slitta Turbo: vai dove vuoi! 🛷'), h('p', { class: 'sub' }, 'Farai la tua ipotesi nella stanza in cui atterri'),
          h('div', { class: 'picks room-go' }, level.rooms.filter((r) => cur.reach.includes(r.id)).map((r) => btn(r, 'in volo')))];
      }
      const near = level.rooms.filter((r) => cur.reach.includes(r.id)).sort((a, b) => cost(a) - cost(b));
      const far = level.rooms.filter((r) => r.id !== meP.room && !cur.reach.includes(r.id)).sort((a, b) => cost(a) - cost(b));
      const spots = cur.spots.map((k) => {
        // per riconoscerla: la stanza più vicina a quella casella
        const from = reachFrom(level, { cell: k.split(',').map(Number) }).rooms;
        const by = level.rooms.slice().sort((a, b) => from[a.id].cost - from[b.id].cost)[0];
        return { k, n: R.spots[k].cost, by };
      }).sort((a, b) => a.n - b.n);
      const here = level.rooms.find((r) => r.id === meP.room);
      return [h('div', { class: 'lead' }, `Hai ${steps(cur.roll)}: dove vai?`),
        h('p', { class: 'sub' }, near.length || here ? 'Entri in una stanza = ci fai la tua ipotesi' : 'Nessuna stanza a portata, sfigato: avvicinati o tenta la sorte'),
        near.length || here ? h('div', { class: 'pick-h' }, 'Stanze a portata') : null,
        h('div', { class: 'picks room-go' }, here ? btn(here, 'resta qui') : null, near.map((r) => btn(r, R.rooms[r.id].secret ? '🕳 passaggio segreto' : steps(cost(r))))),
        spots.length ? h('div', { class: 'pick-h' }, 'Caselle Brindisi 🥂', h('small', {}, 'giri una carta: culo o disgrazia')) : null,
        spots.length ? h('div', { class: 'picks room-go' }, spots.map((x) => h('button', { class: 'pick spot', onclick: go({ spot: x.k }) }, h('span', { class: 'e' }, '🥂'), h('span', { class: 'nm' }, `Vicino a: ${x.by.name}`), h('small', {}, steps(x.n))))) : null,
        far.length ? h('div', { class: 'pick-h' }, 'Troppo lontane', h('small', {}, 'ti avvicini e resti lì come un pirla')) : null,
        far.length ? h('div', { class: 'picks room-go' }, far.map((r) => btn(r, `mancano ${cost(r) - cur.roll}`, 'far'))) : null];
    }
    case 'moving': return watch('👣', mine ? (room ? `Vai ${room.loc}…` : 'Ti incammini nei corridoi…') : `${who} si sposta…`);
    case 'suggest': {
      if (!mine) return watch('🤔', `${who} prepara un'ipotesi…`, 'Tieniti pronto a smentire!');
      if (F.accuse) return accuseForm(level, g, false);
      const c = allCards(level, g); const ok = F.who && F.what;
      return [h('div', { class: 'lead' }, `Sei ${room.loc}`), h('p', { class: 'sub' }, 'Chi è stato, e con cosa?'),
        h('div', { class: 'pick-h' }, 'Sospettato', h('small', {}, 'barrati = già esclusi')), h('div', { class: 'picks' }, c.s.map((id) => pick(level, g, id, 'who'))),
        h('div', { class: 'pick-h' }, 'Oggetto'), h('div', { class: 'picks' }, c.o.map((id) => pick(level, g, id, 'what'))),
        h('div', { class: 'sticky' }, h('button', { class: 'btn', disabled: ok ? null : '', onclick: () => { buzz(30); act({ type: 'suggest', who: F.who, what: F.what }); } }, ok ? `Ipotizza ${room.loc}` : 'Scegli sospettato e oggetto'),
          h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn ghost', onclick: () => act({ type: 'pass' }) }, 'Passa'), h('button', { class: 'btn ghost danger', onclick: () => { F.accuse = true; F.where = null; draw(); } }, '⚖️ Accusa finale')))];
    }
    case 'suggesting': {
      const r = (cur.responders || []).some((x) => x.pid === me.id);
      return [h('div', { class: 'lead' }, mine ? 'La tua ipotesi:' : `${who} ipotizza:`), h('div', { class: 'box sub' }, `«${sentence(level, cur.hyp)}»`),
        h('div', { class: 'hand small' }, [cur.hyp.who, cur.hyp.what, cur.hyp.where].map((c) => card(level, c))), r ? h('p', { class: 'sub pulse' }, '🃏 Tu puoi smentire!') : null];
    }
    case 'disprove':
      if (me.toShow) return [h('div', { class: 'lead' }, `Smentisci ${who}!`), h('p', { class: 'sub' }, 'Tocca la carta da mostrargli in segreto'),
        h('div', { class: 'hand pickable' }, me.toShow.map((c) => { const el = card(level, c); el.addEventListener('click', () => { buzz(30); act({ type: 'show', card: c }); }); return el; }))];
      return watch('🤫', mine ? 'Qualcuno sta scegliendo cosa mostrarti…' : 'Qualcuno sta scegliendo una carta…');
    case 'disproved':
    case 'wrap': {
      if (mine) {
        if (g.phase === 'wrap' && F.accuse) return accuseForm(level, g, false);
        const out = cur.hyp ? shownBlock(level, g) : [h('div', { class: 'big-emoji' }, '🚶'), h('div', { class: 'lead' }, 'Sei rimasto in corridoio come un pirla'), h('p', { class: 'sub' }, 'Niente ipotesi per questo turno, genio. Al prossimo riparti da qui.')];
        if (g.phase === 'wrap') out.push(h('div', { class: 'sticky' }, h('button', { class: 'btn', onclick: () => act({ type: 'end' }) }, 'Fine turno'), h('button', { class: 'btn ghost danger', style: 'margin-top:10px', onclick: () => { F = { who: null, what: null, where: null, accuse: true }; draw(); } }, '⚖️ Accusa finale')));
        return out;
      }
      if (me.showed) return [h('div', { class: 'lead' }, `Hai mostrato a ${who}:`), h('div', { class: 'hand' }, card(level, me.showed))];
      const n = (cur.shownFrom || []).length;
      if (g.phase === 'wrap') return watch('🧐', `${who} riflette…`);
      return watch(n ? '🃏' : '😱', n ? `${cur.shownFrom.map((id) => byId[id].name).join(', ')} ${n > 1 ? 'hanno' : 'ha'} smentito ${who}` : `Nessuno ha smentito ${who}!`);
    }
    case 'accusing': return [h('div', { class: 'big-emoji' }, '⚖️'), h('div', { class: 'lead' }, mine ? 'Hai lanciato l\'accusa…' : `${who} lancia l'accusa finale!`), h('div', { class: 'box sub' }, `«${sentence(level, cur.acc)}»`), h('p', { class: 'muted', style: 'text-align:center' }, '📺 Guarda la TV')];
    case 'accuse_fail': return watch('❌', mine ? 'Accusa sbagliata!' : `${who} ha sbagliato!`, mine ? (level.penalty.out ? 'Sei fuori dall\'indagine, ma continui a smentire.' : 'Salti il turno, ma sei ancora in gioco.') : 'Il colpevole è ancora tra voi…');
    case 'midnight':
      if (meP.out) return watch('🕛', 'È mezzanotte!', 'Sei fuori dall\'indagine: goditi il finale.');
      if (me.finalDone) return watch('🤞', 'Accusa inviata!', 'Aspetta gli altri…');
      return accuseForm(level, g, true);
    case 'end': {
      const e = g.end; const won = e.winners.includes(me.id);
      return [h('div', { class: 'big-emoji' }, won ? '🏆' : e.winners.length ? '👏' : '🕵️'),
        h('div', { class: 'lead' }, won ? 'Hai risolto il caso!' : e.winners.length ? `Ha vinto ${e.winners.map((id) => byId[id].name).join(', ')}` : 'Il colpevole l\'ha fatta franca!'),
        h('div', { class: 'hand small' }, [e.solution.who, e.solution.what, e.solution.where].map((c) => card(level, c))),
        h('p', { class: 'sub' }, 'Buon Anno! 🥂'),
        me.host ? h('button', { class: 'btn', onclick: () => send({ t: 'again' }) }, 'Nuova partita') : h('p', { class: 'muted', style: 'text-align:center' }, 'Il capo investigatore può avviare una nuova partita.')];
    }
    default: return watch('⏳', 'Un attimo…');
  }
}

function notesPanel(level, g) {
  const c = allCards(level, g);
  const section = (title, ids) => {
    const left = ids.filter((id) => !know(level, g, id).out).length;
    return h('div', { class: 'box' }, h('h3', {}, `${title} `, h('small', { class: 'muted' }, `· ${left} in gioco`)),
      ids.map((id) => { const info = cardInfo(level, id); const k = know(level, g, id); return h('div', { class: `note-row ${k.cls}`, onclick: k.auto ? null : () => cycleNote(id) }, icon(level, id), h('span', { class: 'nm' }, info.name), h('span', { class: 'st' }, k.label)); }));
  };
  return [h('p', { class: 'legend' }, level.autoNotes ? 'Le carte tue, pubbliche e quelle che ti mostrano si segnano da sole. Tocca le altre per segnare: ✗ escluso → ? sospetto → ★ sicuro.'
    : 'Livello difficile: si segnano da sole solo le carte tue e quelle pubbliche. Il resto tocca a te: ✗ escluso → ? sospetto → ★ sicuro.'),
  section('Sospettati', c.s), section('Oggetti', c.o), section('Luoghi', c.r)];
}

function cardsPanel(level, g) {
  return [h('div', { class: 'box' }, h('h3', {}, `Le tue carte (${S.me.hand.length})`), h('p', { class: 'muted', style: 'margin-bottom:10px' }, 'Non c\'entrano con il caso. Non farle vedere a nessuno!'),
    h('div', { class: 'hand' }, S.me.hand.map((c) => card(level, c)))),
  g.publicCards.length ? h('div', { class: 'box' }, h('h3', {}, 'Indizi pubblici'), h('div', { class: 'hand small' }, g.publicCards.map((c) => card(level, c)))) : null];
}

function needed(g) {
  const me = S.me; const cur = g.cur || {}; const mine = cur.pid === me.id;
  if (['roll', 'move', 'suggest', 'wrap', 'event_target'].includes(g.phase)) return mine;
  if (g.phase === 'disprove') return !!me.toShow;
  if (g.phase === 'midnight') { const p = g.players.find((x) => x.id === me.id); return !p.out && !me.finalDone; }
  return false;
}

function gameScreen() {
  const g = S.game; const level = levelById(g.levelId);
  loadNotes(g);
  const meP = g.players.find((p) => p.id === S.me.id); const c = charById(meP.charId);
  const cur = g.cur || {}; const turnP = g.players.find((p) => p.id === cur.pid);
  const need = needed(g);
  const body = tab === 'taccuino' ? notesPanel(level, g) : tab === 'carte' ? cardsPanel(level, g) : actionPanel(level, g);
  const navBtn = (id, ic, label) => h('button', { class: `${tab === id ? 'on' : ''} ${id === 'azione' && need && tab !== 'azione' ? 'alert' : ''}`, onclick: () => { tab = id; draw(); } }, h('span', {}, ic), label);
  return [
    h('div', { class: 'top' }, avatar(meP.charId), h('div', {}, h('div', { class: 'top-name' }, meP.name), h('div', { class: 'top-role' }, `${c.name}${meP.out ? ' · fuori' : ''}`)),
      h('div', { class: 'top-clock' }, g.phase === 'midnight' || g.phase === 'end' ? '00:00' : g.clock, h('small', {}, `GIRO ${Math.min(g.round, g.maxRounds)}/${g.maxRounds}`))),
    h('div', { class: `turnbar ${need ? 'mine' : ''}` }, need ? '👉 Tocca a te!' : turnP ? `Turno di ${turnP.name}` : level.name),
    h('div', { class: 'cd', id: 'cd', style: need && S.deadline ? null : 'visibility:hidden' }, h('i', {})),
    h('div', { class: 'scroll', id: 'main' }, body),
    h('div', { class: 'nav' }, navBtn('azione', '🎯', 'Azione'), navBtn('taccuino', '📒', 'Taccuino'), navBtn('carte', '🃏', 'Carte')),
  ];
}

// ---------- disegno ----------
function draw(keepScroll = true) {
  let next; let name;
  if (!code) { name = 'code'; next = codeScreen(); }
  else if (noroom) { name = 'code'; next = codeScreen(`La stanza ${code} non esiste più. Controlla il codice sulla TV.`); }
  else if (!S) { name = 'wait'; next = h('div', { class: 'center' }, h('div', { class: 'spinner' }), h('p', {}, 'Collegamento…')); }
  else if (!S.me || !S.me.id) {
    if (S.game) { name = 'busy'; next = h('div', { class: 'center' }, h('div', { class: 'big-emoji' }, '🕵️'), h('div', { class: 'lead' }, 'Partita in corso'), h('p', { class: 'sub' }, 'Aspetta la prossima: appena finisce potrai entrare da qui.')); }
    else { name = 'join'; next = joinScreen(); }
  } else if (!S.game) {
    if (J.editing) { name = 'join'; next = joinScreen(); } else { name = 'lobby'; next = lobbyScreen(); }
  } else { name = 'game'; next = gameScreen(); }

  // Non ridisegnare il modulo di ingresso mentre si scrive il nome.
  const typing = document.activeElement && document.activeElement.id === 'name';
  if (name === 'join' && screen === 'join' && typing) return;
  if (name === 'game' && screen === 'game' && patchGame(next, keepScroll)) return;
  const sc = document.querySelector('.scroll'); const top = sc && keepScroll && name === screen ? sc.scrollTop : 0;
  app.replaceChildren(...[].concat(next));
  screen = name; drawnTab = tab;
  const sc2 = document.querySelector('.scroll'); if (sc2 && top) sc2.scrollTop = top;
}

/**
 * Aggiorna la schermata di gioco pezzo per pezzo invece di rifarla da capo.
 * Taccuino e carte restano fermi se non è cambiato niente: così un tocco non va perso
 * e la pagina non salta in cima mentre gli altri giocano.
 */
function patchGame(next, keepScroll) {
  const old = [...app.children];
  if (old.length !== next.length || !old.some((e) => e.id === 'main')) return false;
  next.forEach((n, i) => {
    const o = old[i];
    if (o.id === 'main' && n.id === 'main') {
      const sameTab = drawnTab === tab;
      if (sameTab && tab !== 'azione' && o.innerHTML === n.innerHTML) return;
      const top = o.scrollTop;
      o.replaceChildren(...[...n.childNodes]);
      o.scrollTop = keepScroll && sameTab ? top : 0;
    } else if (o.id === 'cd' && n.id === 'cd') {
      o.style.visibility = n.style.visibility;
    } else if (o.outerHTML !== n.outerHTML) o.replaceWith(n);
  });
  drawnTab = tab;
  return true;
}

function onState(m) {
  S = m; offset = m.now - Date.now(); noroom = false;
  const g = S.game;
  if (g && S.me && S.me.id) {
    const key = `${g.gid}:${g.phaseId}`;
    if (key !== lastPhaseKey) {
      lastPhaseKey = key; F = { who: null, what: null, where: null, accuse: false };
      const scn = document.querySelector('#main'); if (scn && tab === 'azione') scn.scrollTop = 0;
    }
    const need = needed(g);
    if (need && !wasNeeded) { tab = 'azione'; buzz([120, 60, 120]); sfx.play('turn'); }
    wasNeeded = need;
    if (g.phase === 'end') tab = 'azione';
  } else { wasNeeded = false; lastPhaseKey = ''; }
  draw();
}

setInterval(() => {
  const cd = document.getElementById('cd');
  if (!cd || !S || !S.deadline) return;
  const left = S.deadline - (Date.now() + offset);
  if (cd.dataset.d !== String(S.deadline)) { cd.dataset.d = String(S.deadline); cd.dataset.total = String(Math.max(1, left)); }
  cd.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, left / Number(cd.dataset.total)))})`;
  cd.firstElementChild.style.background = left < 8000 ? '#ff5d5d' : '';
}, 150);

(async () => {
  await loadAssets();
  draw();
  if (!code) return;
  api = connect(
    (a) => { online = true; a.ident(code, token); a.send({ t: 'hello' }); },
    (m) => {
      if (m.t === 'state') onState(m);
      else if (m.t === 'noroom') { noroom = true; draw(); }
      else if (m.t === 'err') { toast(m.msg); buzz(80); }
    },
    (ok) => { online = ok; if (!ok) toast('Connessione persa… riprovo'); },
    { role: 'p', every: 1000 },
  );
  void online;
})();
