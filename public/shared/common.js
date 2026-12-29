// Funzioni condivise da TV e telefoni: connessione, immagini, carte.
import { CHARACTERS, charById, cardInfo } from './content.js';

// ---------- Collegamento al gioco ----------
// Niente connessione sempre aperta: TV e telefoni chiedono lo stato ogni secondo circa
// (e subito dopo ogni azione). Così il gioco funziona anche su hosting "a funzioni" come Vercel.
export function connect(onOpen, onMessage, onStatus, opts = {}) {
  const ident = { role: opts.role || 'p', code: '', token: '' };
  const every = opts.every || 1000;
  const queue = [];
  let sig = ''; let busy = false; let fails = 0; let closed = false; let timer; let up = false; let gone = false;

  const setUp = (ok) => { if (ok !== up) { up = ok; if (onStatus) onStatus(ok); } };
  async function call(m) {
    const res = await fetch('/api/rpc', {
      method: 'POST', headers: { 'content-type': 'application/json' }, cache: 'no-store',
      body: JSON.stringify({ role: ident.role, code: ident.code, token: ident.token, sig, m }),
    });
    if (!res.ok) throw new Error(`http ${res.status}`);
    return res.json();
  }
  async function pump() {
    if (busy || closed) return;
    busy = true;
    try {
      do {
        const m = queue.shift();
        const out = await call(m);
        fails = 0;
        setUp(true);
        if (out.t === 'busy') { if (m) queue.unshift(m); await wait(250); continue; }
        if (out.err) onMessage({ t: 'err', msg: out.err }, api);
        if (out.t === 'state') { gone = false; sig = out.sig || ''; if (ident.role === 'tv' && out.code) ident.code = out.code; onMessage(out, api); }
        else if (out.t === 'noroom') { sig = ''; if (!gone) { gone = true; onMessage(out, api); } }
      } while (queue.length && !closed);
    } catch {
      fails++;
      if (fails >= 3) setUp(false);
    }
    busy = false;
  }
  const loop = () => {
    clearTimeout(timer);
    if (closed) return;
    const slow = document.hidden && ident.role !== 'tv';
    timer = setTimeout(async () => { if (!slow) await pump(); loop(); }, slow ? 3000 : fails ? Math.min(4000, 600 * fails) : every);
  };

  const api = {
    /** Imposta stanza e identità usate in tutte le richieste successive. */
    ident(code, token) { if (code !== undefined) ident.code = code || ''; if (token !== undefined) ident.token = token || ''; sig = ''; },
    send(obj) { queue.push(obj); pump(); },
    close() { closed = true; clearTimeout(timer); },
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !closed) { pump(); loop(); } });
  onOpen(api);
  loop();
  return api;
}

// ---------- Immagini personalizzate (cartella public/assets) ----------
const assets = {};
export async function loadAssets() {
  try {
    const list = await fetch('/assets/manifest.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : []));
    list.forEach((p) => { assets[p.replace(/\.[^.]+$/, '').toLowerCase()] = `/assets/${p}`; });
  } catch { /* si usano i segnaposto */ }
  return assets;
}
export const asset = (key) => assets[key.toLowerCase()] || null;
export function cardArt(info) {
  const dir = info.kind === 's' ? 'characters' : info.kind === 'o' ? 'objects' : 'rooms';
  return asset(`${dir}/${info.key}`);
}

// ---------- Elementi HTML ----------
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v);
  }
  kids.flat(9).forEach((kid) => { if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid))); });
  return el;
}

export function avatar(charId, cls = '') {
  const c = charById(charId) || CHARACTERS[0];
  const img = asset(`characters/${c.id}`);
  return h('div', { class: `avatar ${cls}`, style: `--c:${c.color}` },
    img ? h('img', { src: img, alt: c.name, draggable: 'false' }) : h('span', {}, c.emoji));
}

/** Carta da gioco. opts: { back: true } per mostrarla coperta, { cls } per classi extra. */
export function card(level, cardId, opts = {}) {
  const info = cardInfo(level, cardId);
  const img = cardArt(info);
  const backImg = asset('ui/retro-carta');
  return h('div', { class: `card k-${info.kind} ${opts.back ? 'flipped' : ''} ${opts.cls || ''}`, style: `--c:${info.color}`, 'data-card': cardId },
    h('div', { class: 'card-in' },
      h('div', { class: 'card-front' },
        h('div', { class: 'card-label' }, info.label),
        h('div', { class: `card-art ${img ? 'has-img' : ''}` }, img ? h('img', { src: img, alt: '', draggable: 'false' }) : h('span', {}, info.emoji)),
        h('div', { class: 'card-name' }, info.name)),
      h('div', { class: 'card-back', style: backImg ? `background-image:url(${backImg})` : null }, backImg ? null : h('span', {}, '?'))));
}

export function cardBack(cls = '') {
  const backImg = asset('ui/retro-carta');
  return h('div', { class: `card flipped ${cls}` },
    h('div', { class: 'card-in' },
      h('div', { class: 'card-front' }),
      h('div', { class: 'card-back', style: backImg ? `background-image:url(${backImg})` : null }, backImg ? null : h('span', {}, '?'))));
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Frase dell'ipotesi in italiano: "Lucy L3in ha fatto sparire il panettone con il Mestolo in cucina". */
export function sentence(level, hyp) {
  const w = cardInfo(level, hyp.who); const o = cardInfo(level, hyp.what); const r = cardInfo(level, hyp.where);
  return `${w.name} ${level.crime} ${o.with} ${r.loc}`;
}
