// Prepara la cartella public prima di andare online:
//  - copia three.js (il motore 3D) da node_modules a public/vendor
//  - scrive l'elenco delle immagini personalizzate in public/assets/manifest.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');

export function listAssets(dir = path.join(pub, 'assets'), base = '') {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) out = out.concat(listAssets(path.join(dir, f.name), `${base}${f.name}/`));
    else if (/\.(png|jpe?g|webp|mp3|ogg)$/i.test(f.name)) out.push(base + f.name);
  }
  return out.sort();
}

export function build() {
  const vendor = path.join(pub, 'vendor');
  fs.mkdirSync(vendor, { recursive: true });
  for (const f of ['three.module.js', 'three.core.js']) {
    const src = path.join(root, 'node_modules', 'three', 'build', f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(vendor, f));
    else if (!fs.existsSync(path.join(vendor, f))) throw new Error(`manca ${f}: esegui prima "npm install"`);
  }
  fs.mkdirSync(path.join(pub, 'assets'), { recursive: true });
  const list = listAssets();
  fs.writeFileSync(path.join(pub, 'assets', 'manifest.json'), JSON.stringify(list));
  return list;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const list = build();
  console.log(`pronto: three.js copiato, ${list.length} immagini personalizzate in elenco`);
}
