// Un'unica porta d'ingresso per TV e telefoni: POST /api/rpc
// Richiesta:  { role: 'tv' | 'p', code, token, sig, m }   (m = messaggio facoltativo)
// Risposta:   lo stato visto da chi chiede, oppure { t: 'same' } se non è cambiato nulla.
import QRCode from 'qrcode';
import { defaultStore, Conflict } from './store.js';
import { apply, cleanCode, newCode, newRoom, revive, serialize, signature } from './rooms.js';

async function createRoom(store, now) {
  for (let i = 0; i < 30; i++) {
    const room = newRoom(newCode(), now);
    try { const tag = await store.create(room.code, serialize(room)); return { room, tag }; } catch (e) { if (!(e instanceof Conflict)) throw e; }
  }
  throw new Error('nessun codice libero');
}

export async function rpc(body, store, now = Date.now()) {
  const req = body && typeof body === 'object' ? body : {};
  const code = cleanCode(req.code);
  const poll = !req.m || ['tv', 'hello', 'ping'].includes(req.m.t);

  for (let attempt = 0; attempt < 8; attempt++) {
    let room; let tag; let before;
    let found = code ? await store.load(code, poll && attempt === 0) : null;
    if (code && !found) { await new Promise((r) => setTimeout(r, 250)); found = await store.load(code); } // seconda occhiata prima di darla per persa
    if (found) { room = revive(found.text); tag = found.tag; before = found.text; } else if (req.role === 'tv') {
      // La TV apre una stanza nuova (anche quando quella vecchia non esiste più).
      ({ room, tag } = await createRoom(store, now)); before = serialize(room);
    } else return { t: 'noroom' };

    const out = apply(room, req, now);
    let after = serialize(room);
    if (after !== before) {
      room.v++;
      after = serialize(room);
      try { await store.save(room.code, after, tag); } catch (e) {
        if (e instanceof Conflict) { await new Promise((r) => setTimeout(r, 15 + Math.random() * 40 * (attempt + 1))); continue; }
        throw e;
      }
    }
    const sig = signature(room, now);
    if (!out.err && poll && req.sig === sig && req.m?.t !== 'tv' && req.m?.t !== 'hello') return { t: 'same', now, sig };
    return { ...out.reply(), sig, err: out.err || undefined };
  }
  return { t: 'busy' };
}

export async function qrSvg(text) {
  return QRCode.toString(String(text || '').slice(0, 300) || ' ', { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b1020', light: '#ffffff' } });
}

/** Legge il corpo JSON di una richiesta Node (su Vercel può essere già pronto in req.body). */
export async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  let raw = '';
  if (typeof req.body === 'string') raw = req.body;
  else if (Buffer.isBuffer(req.body)) raw = req.body.toString('utf8');
  else {
    for await (const chunk of req) { raw += chunk; if (raw.length > 20000) throw new Error('troppo grande'); }
  }
  return raw ? JSON.parse(raw) : {};
}

/** Gestore HTTP condiviso dal server locale e dalla funzione Vercel. */
export async function handleRpc(req, res) {
  res.setHeader('cache-control', 'no-store');
  res.setHeader('content-type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{"t":"err","msg":"Solo POST"}'); }
  try {
    const body = await readJson(req);
    const store = await defaultStore();
    const out = await rpc(body, store);
    res.statusCode = 200;
    return res.end(JSON.stringify(out));
  } catch (e) {
    console.error('errore rpc', e);
    res.statusCode = 500;
    return res.end('{"t":"busy"}');
  }
}

export async function handleQr(req, res) {
  const url = new URL(req.url, 'http://x');
  const svg = await qrSvg(url.searchParams.get('t'));
  res.statusCode = 200;
  res.setHeader('content-type', 'image/svg+xml');
  res.setHeader('cache-control', 'public, max-age=3600');
  res.end(svg);
}
