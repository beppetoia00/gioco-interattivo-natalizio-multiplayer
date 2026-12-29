// Dove vivono le stanze.
//  - In locale: in memoria (basta e avanza per una serata).
//  - Su Vercel: in un Blob store privato, perché le funzioni non hanno memoria condivisa.
// Entrambi salvano testo JSON e usano un'etichetta di versione ("tag") per non
// sovrascriversi a vicenda quando due telefoni agiscono nello stesso istante.

export class Conflict extends Error {}

export function memoryStore() {
  const map = new Map();
  let n = 0;
  return {
    kind: 'memory',
    async load(code) { const e = map.get(code); return e ? { text: e.text, tag: e.tag } : null; },
    async create(code, text) {
      if (map.has(code)) throw new Conflict('esiste');
      const tag = String(++n); map.set(code, { text, tag, at: Date.now() }); return tag;
    },
    async save(code, text, tag) {
      const e = map.get(code);
      if (!e || e.tag !== tag) throw new Conflict('cambiata');
      const next = String(++n); map.set(code, { text, tag: next, at: Date.now() });
      if (map.size > 500) { const old = Date.now() - 12 * 3600 * 1000; map.forEach((val, k) => { if (val.at < old) map.delete(k); }); }
      return next;
    },
  };
}

export async function blobStore() {
  const { get, put, BlobPreconditionFailedError } = await import('@vercel/blob');
  const path = (code) => `stanze/${code}.json`;
  const cache = new Map(); // code -> { text, tag, at }
  const FRESH_MS = 350; // i sondaggi ravvicinati sulla stessa istanza riusano l'ultima lettura
  const remember = (code, text, tag) => { cache.set(code, { text, tag, at: Date.now() }); if (cache.size > 200) cache.delete(cache.keys().next().value); };
  const inst = Math.random().toString(36).slice(2, 6);
  const dbg = (...a) => { if (process.env.GDM_DEBUG === '1') console.log('[store', inst + ']', ...a); };
  // In lettura l'etichetta può arrivare in forma "debole" (W/"..."), ma il salvataggio accetta solo quella piena.
  const strong = (t) => String(t || '').replace(/^W\//, '');
  const isConflict = (e) => e instanceof BlobPreconditionFailedError || /precondition|already exists|412|409/i.test(String(e && e.message));

  return {
    kind: 'blob',
    /** quick = true per i semplici sondaggi: accetta una lettura vecchia di pochi decimi di secondo. */
    async load(code, quick = false) {
      const c = cache.get(code);
      if (quick && c && Date.now() - c.at < FRESH_MS) { dbg('load quick', code, c.tag); return { text: c.text, tag: c.tag }; }
      const res = await get(path(code), { access: 'private', useCache: false, ifNoneMatch: c ? c.tag : undefined });
      if (!res) { cache.delete(code); dbg('load 404', code); return null; }
      if (res.statusCode === 304 && c) { c.at = Date.now(); dbg('load 304', code, c.tag, res.blob.etag); return { text: c.text, tag: c.tag }; }
      const text = await new Response(res.stream).text();
      dbg('load 200', code, 'inm', c && c.tag, 'etag', res.blob.etag, 'len', text.length, 'enc', res.headers.get('content-encoding'), 'v', (text.match(/"v":(\d+)/) || [])[1]);
      const tag = strong(res.blob.etag);
      remember(code, text, tag);
      return { text, tag };
    },
    async create(code, text) {
      try {
        const r = await put(path(code), text, { access: 'private', contentType: 'application/json', addRandomSuffix: false });
        const tag = strong(r.etag); remember(code, text, tag); return tag;
      } catch (e) { if (isConflict(e)) throw new Conflict('esiste'); throw e; }
    },
    async save(code, text, tag) {
      try {
        const r = await put(path(code), text, { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, ifMatch: strong(tag) });
        const next = strong(r.etag);
        dbg('save ok', code, 'ifMatch', tag, 'new', next);
        remember(code, text, next); return next;
      } catch (e) { cache.delete(code); dbg('save KO', code, 'ifMatch', tag, e && e.name, e && e.message); if (isConflict(e)) throw new Conflict('cambiata'); throw e; }
    },
  };
}

let chosen;
/** Sceglie da solo: Blob se Vercel ha collegato lo store, altrimenti memoria. */
export function defaultStore() {
  if (!chosen) {
    const hasBlob = process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID;
    chosen = hasBlob ? blobStore().catch((e) => { console.error('Blob non disponibile, uso la memoria', e); return memoryStore(); }) : Promise.resolve(memoryStore());
  }
  return chosen;
}
