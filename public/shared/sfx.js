// Effetti sonori e musichetta generati con WebAudio: nessun file audio da caricare.
let ctx = null; let master = null; let musicGain = null; let musicTimer = null; let muted = false;

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}
export const ready = () => !!ctx && ctx.state === 'running';

function tone(freq, t0, dur, { type = 'sine', vol = 0.3, to = null, dest = null, attack = 0.005 } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest || master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, { vol = 0.2, freq = 1800, q = 0.8, type = 'bandpass' } = {}) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t0);
}
const bell = (f, t, vol = 0.22, dest = null) => { tone(f, t, 1.1, { type: 'sine', vol, dest }); tone(f * 2.01, t, 0.5, { type: 'sine', vol: vol * 0.35, dest }); tone(f * 3.02, t, 0.25, { type: 'triangle', vol: vol * 0.15, dest }); };
const N = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880, C6: 1046.5, A3: 220, E3: 164.8, G3: 196, F3: 174.6, D3: 146.8 };

const SOUNDS = {
  join: (t) => { bell(N.E5, t, 0.2); bell(N.A5, t + 0.12, 0.2); },
  click: (t) => tone(700, t, 0.06, { type: 'triangle', vol: 0.15 }),
  start: (t) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, t + i * 0.13, 0.22)),
  turn: (t) => { bell(N.G5, t, 0.18); bell(N.C6, t + 0.15, 0.18); },
  dice: (t) => { for (let i = 0; i < 7; i++) noise(t + i * 0.13 + Math.random() * 0.04, 0.06, { vol: 0.25, freq: 900 + Math.random() * 900, q: 2 }); tone(180, t + 1.0, 0.18, { type: 'triangle', vol: 0.3, to: 90 }); },
  step: (t) => tone(420, t, 0.09, { type: 'triangle', vol: 0.18, to: 620 }),
  whoosh: (t) => noise(t, 0.5, { vol: 0.25, freq: 600, q: 0.6 }),
  card: (t) => noise(t, 0.12, { vol: 0.2, freq: 3200, q: 0.7 }),
  hyp: (t) => { tone(N.A3, t, 0.5, { type: 'sawtooth', vol: 0.1 }); [N.A4, N.C5, N.E5].forEach((f, i) => bell(f, t + 0.1 + i * 0.5, 0.2)); },
  pass: (t) => tone(260, t, 0.16, { type: 'square', vol: 0.07, to: 190 }),
  show: (t) => { bell(N.E5, t, 0.2); bell(N.G5, t + 0.1, 0.2); bell(N.C6, t + 0.2, 0.22); },
  nobody: (t) => { [N.A3, N.E3].forEach((f) => tone(f, t, 1.6, { type: 'sawtooth', vol: 0.12 })); tone(N.A4 * 1.06, t + 0.2, 1.4, { type: 'sine', vol: 0.18 }); },
  event: (t) => [N.G4, N.C5, N.E5, N.G5, N.C6, N.E5 * 2].forEach((f, i) => bell(f, t + i * 0.07, 0.16)),
  clue: (t) => { [N.D5, N.F5, N.A5].forEach((f, i) => bell(f, t + i * 0.16, 0.2)); },
  accuse: (t) => { for (let i = 0; i < 26; i++) noise(t + i * 0.085, 0.07, { vol: 0.12 + i * 0.008, freq: 260, q: 1.2 }); tone(N.D3, t, 2.3, { type: 'sawtooth', vol: 0.09 }); noise(t + 2.3, 0.9, { vol: 0.3, freq: 5000, q: 0.4, type: 'highpass' }); },
  win: (t) => { [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E5 * 2].forEach((f, i) => bell(f, t + i * 0.16, 0.24)); [N.C4, N.E4, N.G4].forEach((f) => tone(f, t + 1.1, 1.6, { type: 'triangle', vol: 0.14 })); },
  fail: (t) => { tone(300, t, 0.35, { type: 'sawtooth', vol: 0.14, to: 210 }); tone(210, t + 0.35, 0.7, { type: 'sawtooth', vol: 0.14, to: 110 }); },
  tick: (t) => tone(1100, t, 0.05, { type: 'square', vol: 0.08 }),
  gong: (t) => { [N.C4 / 2, N.C4, N.G4, N.E5].forEach((f, i) => tone(f, t, 3 - i * 0.5, { type: 'sine', vol: 0.3 - i * 0.05 })); },
  firework: (t) => { tone(300, t, 0.5, { type: 'sine', vol: 0.06, to: 1400 }); noise(t + 0.5, 0.7, { vol: 0.28, freq: 1400 + Math.random() * 1600, q: 0.5 }); },
};

export function play(name) {
  if (!ctx || muted || !SOUNDS[name]) return;
  try { SOUNDS[name](ctx.currentTime + 0.01); } catch { /* ignora */ }
}

// Musichetta di sottofondo: un carillon misterioso che gira piano.
const TUNES = {
  mystery: { bpm: 84, seq: ['A4', 'E5', 'C5', 'E5', 'A4', 'F5', 'D5', 'F5', 'G4', 'E5', 'B4', 'E5', 'A4', 'E5', 'C5', null], bass: ['A3', 'F3', 'E3', 'A3'] },
  party: { bpm: 120, seq: ['C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'A5', 'G5', 'F5', 'A5', 'C6', 'A5', 'G5', 'E5', 'D5', 'G5'], bass: ['C4', 'A3', 'F3', 'G3'] },
};
export function music(name) {
  clearInterval(musicTimer); musicTimer = null;
  if (!ctx || !name || !TUNES[name]) return;
  const tune = TUNES[name]; const stepDur = 60 / tune.bpm / 2;
  let i = 0; let next = ctx.currentTime + 0.1;
  musicTimer = setInterval(() => {
    if (muted || ctx.state !== 'running') { next = ctx.currentTime + 0.1; return; }
    while (next < ctx.currentTime + 0.3) {
      const n = tune.seq[i % tune.seq.length];
      if (n) bell(N[n], next, 0.5, musicGain);
      if (i % 4 === 0) tone(N[tune.bass[Math.floor(i / 4) % tune.bass.length]] / 2, next, stepDur * 4, { type: 'triangle', vol: 0.5, dest: musicGain, attack: 0.05 });
      i++; next += stepDur;
    }
  }, 100);
}
export function toggleMute() { muted = !muted; return muted; }
