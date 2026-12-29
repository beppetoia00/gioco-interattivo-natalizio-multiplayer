// Tabellone 3D per la TV (Three.js): diorama sospeso con luoghi, pedine, dado, neve e fuochi d'artificio.
import * as THREE from '/vendor/three.module.js';
import { charById, ROOM_W, ROOM_D, CELL, roomXZ, boardOf, cellXZ } from '/shared/content.js';
import { asset } from '/shared/common.js';

const THEMES = {
  baita: {
    fog: 0x0d1a36, top: ['#f7fbff', '#d5e4f5'], side: 0x6b4226, rim: 0xffc857, platform: 0x9a6a3c, path: 0xb9895a,
    wall: [0x8b5a2b, 0x7a4a22, 0x9c6b3a], roof: [0xb23a2e, 0x8f2d25, 0x2f6b4f], snowRoof: true, window: 0xffd27a,
    hemi: [0xa9c8ff, 0x3a4a78], sun: 0xdfe8ff, lights: [0xff4d4d, 0xffc857, 0x39d98a, 0x4da3ff], speck: 'rgba(160,190,230,.35)',
  },
  villa: {
    fog: 0x150c26, top: ['#2a2148', '#161129'], side: 0x0e0a1c, rim: 0xffc857, platform: 0x3a2d66, path: 0xd4af37,
    wall: [0xf2e9dc, 0xe6d8c3, 0xf7f1e6], roof: [0xd4af37, 0xb8912b, 0x8e2b46], snowRoof: false, window: 0xfff0a8,
    hemi: [0xc9b6ff, 0x30204f], sun: 0xffe7c2, lights: [0xffc857, 0xff5d8f, 0x7afcff, 0xffffff], speck: 'rgba(255,200,87,.22)',
  },
  polo: {
    fog: 0x062030, top: ['#eaf9ff', '#b5e3f2'], side: 0x1b6f8a, rim: 0xe63946, platform: 0xffffff, path: 0xe63946,
    wall: [0xd62828, 0xc1121f, 0xe5383b], roof: [0xffffff, 0xf1faee, 0x2a9d8f], snowRoof: true, window: 0xffe08a,
    hemi: [0x9ff5e1, 0x24506e], sun: 0xd9fff7, lights: [0xe63946, 0xffffff, 0x4be3c1, 0xffc857], speck: 'rgba(90,170,200,.35)',
  },
};

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

function canvasTex(w, hgt, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = hgt;
  draw(c.getContext('2d'), w, hgt);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const loadImg = (url) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; });

function roundRect(g, x, y, w, hgt, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hgt, r); g.arcTo(x + w, y + hgt, x, y + hgt, r);
  g.arcTo(x, y + hgt, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export class Board3D {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.5, 300);
    this.world = new THREE.Group(); this.pawnsG = new THREE.Group(); this.fxG = new THREE.Group();
    this.scene.add(this.world, this.pawnsG, this.fxG);
    this.tweens = []; this.pawns = {}; this.rooms = {}; this.spots = {}; this.bursts = []; this.twinkles = [];
    this.cam = { pos: new THREE.Vector3(0, 24, 30), look: new THREE.Vector3(), dPos: new THREE.Vector3(0, 24, 30), dLook: new THREE.Vector3() };
    this.time = 0; this.fwOn = false; this.fwNext = 0; this.activePid = null; this.R = 14; this.zoomMode = 'overview';
    this.onBurst = null;
    this.buildCommon();
    window.addEventListener('resize', () => this.resize());
    this.resize();
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      this.update(dt);
      r.render(this.scene, this.camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ---------- elementi comuni a tutti i livelli ----------
  buildCommon() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x333355, 1.15);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5);
    this.sun.position.set(-14, 28, 16); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 80;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    this.warm = new THREE.PointLight(0xffb866, 60, 40, 1.6); this.warm.position.set(0, 7, 0);
    this.spot = new THREE.PointLight(0xfff1c2, 0, 14, 1.4);
    this.scene.add(this.hemi, this.sun, this.warm, this.spot);

    // neve
    const n = 1100; const pos = new Float32Array(n * 3); this.snowSpeed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = Math.random() * 30 - 4; pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
      this.snowSpeed[i] = 0.8 + Math.random() * 1.6;
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dot = canvasTex(64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    this.dotTex = dot;
    this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 0.32, transparent: true, opacity: 0.85, depthWrite: false, color: 0xffffff }));
    this.scene.add(this.snow);

    // dado
    const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    const face = (v) => new THREE.MeshStandardMaterial({
      roughness: 0.35, metalness: 0.05,
      map: canvasTex(256, 256, (g) => {
        g.fillStyle = '#d62839'; g.fillRect(0, 0, 256, 256);
        g.strokeStyle = '#ffc857'; g.lineWidth = 14; roundRect(g, 10, 10, 236, 236, 34); g.stroke();
        g.fillStyle = '#fff';
        pips[v].forEach(([x, y]) => { g.beginPath(); g.arc(128 + x * 62, 128 + y * 62, 23, 0, 7); g.fill(); });
      }),
    });
    // ordine facce BoxGeometry: +x, -x, +y, -y, +z, -z
    const faces = [3, 4, 1, 6, 2, 5].map(face); const dieG = new THREE.BoxGeometry(1.35, 1.35, 1.35);
    this.dice = [0, 1].map(() => { const d = new THREE.Mesh(dieG, faces); d.castShadow = true; d.visible = false; this.scene.add(d); return d; });

    // anello della pedina attiva
    this.activeRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
    this.activeRing.rotation.x = Math.PI / 2; this.activeRing.visible = false;
    this.scene.add(this.activeRing);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth; const hgt = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, hgt, false);
    this.camera.aspect = w / hgt; this.camera.updateProjectionMatrix();
    this.applyView(true);
  }

  tween(dur, fn, ease = easeInOut) {
    return new Promise((res) => { this.tweens.push({ t: 0, dur, fn, ease, res }); });
  }

  // ---------- costruzione del livello: la pianta della casa ----------
  async setLevel(level) {
    if (this.level && this.level.id === level.id) return;
    this.level = level;
    const th = this.theme = THEMES[level.theme];
    try { await document.fonts.load('40px "Lilita One"'); } catch { /* ignora */ }
    if (this.level !== level) return;
    this.world.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    this.world.clear(); this.rooms = {}; this.spots = {}; this.twinkles = [];
    Object.values(this.pawns).forEach((p) => this.pawnsG.remove(p.g)); this.pawns = {};
    this.hemi.color.set(th.hemi[0]); this.hemi.groundColor.set(th.hemi[1]); this.sun.color.set(th.sun);
    this.scene.fog = new THREE.FogExp2(th.fog, 0.004);

    // la griglia di caselle più un bordo decorativo tutto intorno
    const B = this.B = boardOf(level); const M = 1.9;
    const Wb = this.Wb = B.GC * CELL + M * 2;
    const Db = this.Db = B.GR * CELL + M * 2;
    this.R = Math.max(Wb, Db) / 2;
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });

    // base: il pavimento dei corridoi
    const custom = asset(`ui/pavimento-${level.id}`);
    const floorTex = canvasTex(256, 256, (g) => {
      g.fillStyle = th.top[0]; g.fillRect(0, 0, 256, 256);
      g.fillStyle = th.top[1]; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
      g.strokeStyle = th.speck; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128);
      g.fillStyle = th.speck; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); g.fill(); }
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(Wb / 3.2, Db / 3.2);
    const topMat = std(0xffffff, { map: floorTex, roughness: 0.9 });
    if (custom) loadImg(custom).then((img) => {
      if (!img || this.level !== level) return;
      // texture nuova: quella di prova ha un'altra dimensione e non si può riusare
      const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Wb / 8, Db / 8); t.needsUpdate = true;
      topMat.map = t; topMat.needsUpdate = true; floorTex.dispose();
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(Wb, 1.4, Db), [std(th.side), std(th.side), topMat, std(th.side), std(th.side), std(th.side)]);
    base.position.y = -0.7; base.receiveShadow = true;
    this.world.add(base);
    const rimMat = std(th.rim, { metalness: 0.6, roughness: 0.3 });
    [[Wb + 0.5, 0.25, 0, -Db / 2], [Wb + 0.5, 0.25, 0, Db / 2], [0.25, Db + 0.5, -Wb / 2, 0], [0.25, Db + 0.5, Wb / 2, 0]].forEach(([w, d, x, z]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), rimMat); bar.position.set(x, 0.1, z); this.world.add(bar);
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(Wb * 1.7, Db * 1.9), new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, opacity: 0.5,
      map: canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(255,200,120,.9)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }),
    }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = -3;
    this.world.add(glow);

    // lucine lungo il bordo
    const bulbG = new THREE.SphereGeometry(0.19, 10, 8);
    const per = 2 * (Wb + Db); const count = Math.round(per / 1.7);
    for (let i = 0; i < count; i++) {
      let d = (i / count) * per; let x; let z;
      if (d < Wb) { x = -Wb / 2 + d; z = -Db / 2; } else if ((d -= Wb) < Db) { x = Wb / 2; z = -Db / 2 + d; } else if ((d -= Db) < Wb) { x = Wb / 2 - d; z = Db / 2; } else { d -= Wb; x = -Wb / 2; z = Db / 2 - d; }
      const m = new THREE.Mesh(bulbG, new THREE.MeshBasicMaterial({ color: th.lights[i % th.lights.length] }));
      m.position.set(x, 0.42, z); this.world.add(m); this.twinkles.push({ m, ph: i * 1.7 });
    }

    // stanze
    const pos = {};
    level.rooms.forEach((r, i) => { pos[r.id] = roomXZ(level, r); this.buildRoom(r, i, pos[r.id], th, std); });

    // corridoi: una griglia di caselle, la pedina avanza di una casella per ogni punto dei dadi
    const pathCss = `#${th.path.toString(16).padStart(6, '0')}`;
    const tileTex = canvasTex(128, 128, (g) => {
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 128, 128);
      roundRect(g, 4, 4, 120, 120, 14); g.fillStyle = pathCss; g.fill();
      roundRect(g, 12, 12, 104, 104, 9); g.fillStyle = '#fff3d2'; g.fill();
      g.globalAlpha = 0.2; g.fillStyle = pathCss; g.beginPath(); g.arc(64, 64, 13, 0, 7); g.fill();
    });
    const TILE = CELL * 0.94;
    const tileG = new THREE.BoxGeometry(TILE, 0.12, TILE);
    const tileMat = std(0xffffff, { map: tileTex, roughness: 0.55, emissive: 0xfff3d2, emissiveIntensity: 0.08 });
    const doorKeys = new Set(B.doors.map((d) => B.key(d.x, d.y)));
    const plain = [];
    for (let x = 0; x < B.GC; x++) for (let y = 0; y < B.GR; y++) { const k = B.key(x, y); if (B.walk(x, y) && !doorKeys.has(k) && !B.spots.includes(k)) plain.push([x, y]); }
    const tiles = new THREE.InstancedMesh(tileG, tileMat, plain.length);
    const mtx = new THREE.Matrix4(); const shade = [new THREE.Color(0xffffff), new THREE.Color(0xdccdae)];
    plain.forEach(([x, y], i) => { const c = cellXZ(level, x, y); mtx.makeTranslation(c.x, 0.06, c.z); tiles.setMatrixAt(i, mtx); tiles.setColorAt(i, shade[(x + y) % 2]); });
    tiles.receiveShadow = true; this.world.add(tiles);

    // porte: una casella con la freccia davanti a ogni varco nel muro
    const doorTex = canvasTex(128, 128, (g) => {
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 128, 128);
      roundRect(g, 4, 4, 120, 120, 14); g.fillStyle = '#fff3d2'; g.fill();
      roundRect(g, 12, 12, 104, 104, 9); g.fillStyle = '#b3261e'; g.fill();
      g.fillStyle = '#fff3d2'; g.beginPath(); g.moveTo(64, 20); g.lineTo(102, 66); g.lineTo(80, 66); g.lineTo(80, 106); g.lineTo(48, 106); g.lineTo(48, 66); g.lineTo(26, 66); g.closePath(); g.fill();
    });
    const doorTileMat = std(0xffffff, { map: doorTex, roughness: 0.5, emissive: 0xb3261e, emissiveIntensity: 0.3 });
    const openMat = std(0x1c0f08, { roughness: 0.9 });
    const turn = { S: 0, N: Math.PI, W: -Math.PI / 2, E: Math.PI / 2 }; // la freccia punta dentro la stanza
    B.doors.forEach((d) => {
      const c = cellXZ(level, d.x, d.y); const R = pos[d.room]; const horiz = d.side === 'N' || d.side === 'S';
      const tile = new THREE.Mesh(tileG, doorTileMat); tile.position.set(c.x, 0.07, c.z); tile.rotation.y = turn[d.side]; tile.receiveShadow = true;
      // il varco: dietro il muro è alto, ai lati medio, davanti basso
      const wallH = horiz ? (d.side === 'N' ? 1.9 : 0.4) : 1.15; const dh = Math.min(wallH, 1.3) - 0.02;
      const gap = new THREE.Mesh(new THREE.BoxGeometry(horiz ? 1.05 : 0.36, dh, horiz ? 0.36 : 1.05), openMat);
      gap.position.set(horiz ? c.x : R.x + (d.side === 'W' ? -1 : 1) * ROOM_W / 2, dh / 2, horiz ? R.z + (d.side === 'N' ? -1 : 1) * ROOM_D / 2 : c.z);
      this.world.add(tile, gap);
    });

    // Caselle Brindisi: chi ci si ferma gira una carta a sorpresa
    const spotTex = canvasTex(256, 256, (g) => this.drawSpot(g, null));
    const spotUrl = asset('ui/casella-brindisi');
    if (spotUrl) loadImg(spotUrl).then((img) => { if (img) { this.drawSpot(spotTex.image.getContext('2d'), img); spotTex.needsUpdate = true; } });
    const spotMat = this.spotMat = std(0xffffff, { map: spotTex, roughness: 0.35, metalness: 0.2, emissive: 0xffc857, emissiveMap: spotTex, emissiveIntensity: 0.45 });
    const spotG = new THREE.BoxGeometry(TILE, 0.2, TILE);
    const glassTex = canvasTex(128, 128, (g) => { g.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🥂', 64, 70); });
    B.spots.forEach((k, i) => {
      const [x, y] = k.split(',').map(Number); const c = cellXZ(level, x, y);
      const tile = new THREE.Mesh(spotG, spotMat); tile.position.set(c.x, 0.1, c.z); tile.receiveShadow = true;
      const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glassTex, transparent: true, depthWrite: false, fog: false })); icon.position.set(c.x, 1.2, c.z); icon.renderOrder = 4;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.09, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(c.x, 0.3, c.z);
      this.world.add(tile, icon, ring);
      this.spots[k] = { tile, icon, ring, pos: new THREE.Vector3(c.x, 0.2, c.z), hl: false, ph: i * 1.3 };
    });

    // passaggi segreti: due botole dello stesso colore
    const secretCols = [0xff4fd8, 0x35e0ff, 0xb6ff3b];
    (level.secrets || []).forEach((pair, n) => pair.forEach((id) => {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), new THREE.MeshBasicMaterial({ color: 0x08080f }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.1, 8, 28), new THREE.MeshBasicMaterial({ color: secretCols[n % secretCols.length] }));
      const hp = new THREE.Vector3(pos[id].x - ROOM_W / 2 + 1.1, 0.1, pos[id].z - ROOM_D / 2 + 1.2);
      hole.rotation.x = -Math.PI / 2; hole.position.copy(hp); ring.rotation.x = Math.PI / 2; ring.position.copy(hp).setY(0.14);
      this.world.add(hole, ring); this.twinkles.push({ m: ring, ph: n });
      this.rooms[id].hole = hp;
    }));

    // il centro della villa: la fontana di spumante occupa le quattro caselle in mezzo alla piazza
    if (level.hub) {
      const hxz = roomXZ(level, level.hub);
      const f = this.mkFountain(hxz.x, hxz.z, th, std); f.scale.setScalar(0.52);
      f.children.forEach((ch) => { if (ch.isSprite) { ch.scale.multiplyScalar(1.7); ch.position.y = 5.4; } });
      this.world.add(f);
    }

    // decorazioni lungo il bordo, fuori dalle caselle
    const rnd = (() => { let sd = level.id.length * 977 + 13; return () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; })();
    const deco = (x, z, sc) => {
      const k = rnd(); let o;
      if (level.theme === 'villa') o = k < 0.45 ? this.mkBalloons(x, z, rnd, th) : k < 0.75 ? this.mkPresent(x, z, rnd, th) : this.mkLamp(x, z, th);
      else if (level.theme === 'polo') o = k < 0.4 ? this.mkCandy(x, z, rnd) : k < 0.75 ? this.mkTree(x, z, rnd, true) : this.mkPresent(x, z, rnd, th);
      else o = k < 0.6 ? this.mkTree(x, z, rnd, true) : k < 0.8 ? this.mkSnowman(x, z, rnd) : this.mkPresent(x, z, rnd, th);
      o.scale.multiplyScalar(sc); this.world.add(o);
    };
    for (let i = 0; i < 28; i++) {
      const side = i % 4; const u = rnd();
      const x = side < 2 ? (u - 0.5) * (Wb - 2) : (side === 2 ? -1 : 1) * (Wb / 2 - 0.95);
      const z = side < 2 ? (side === 0 ? -1 : 1) * (Db / 2 - 0.95) : (u - 0.5) * (Db - 2);
      deco(x, z, side === 1 ? 0.42 : 0.6);
    }

    // aurora per il Polo Nord
    if (level.theme === 'polo') {
      for (let i = 0; i < 3; i++) {
        const tex = canvasTex(256, 256, (g) => {
          const gr = g.createLinearGradient(0, 0, 0, 256);
          gr.addColorStop(0, 'rgba(80,255,190,0)'); gr.addColorStop(0.45, i === 1 ? 'rgba(170,110,255,.5)' : 'rgba(80,255,190,.55)'); gr.addColorStop(1, 'rgba(80,255,190,0)');
          g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
          g.globalCompositeOperation = 'destination-in';
          const hg = g.createLinearGradient(0, 0, 256, 0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.5, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = hg; g.fillRect(0, 0, 256, 256);
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
        m.position.set(-18 + i * 18, 4 + i * 2, -Db / 2 - 14 - i * 5); m.rotation.y = (i - 1) * 0.25; m.rotation.x = -0.5;
        this.world.add(m); this.twinkles.push({ m, ph: i * 2, aurora: true });
      }
    }
    this.applyView(true);
  }

  /** Una stanza: pavimento illustrato, muri bassi "a casa di bambola", insegna e cornice luminosa. */
  buildRoom(room, i, xz, th, std) {
    const g = new THREE.Group(); g.position.set(xz.x, 0, xz.z);
    const W = ROOM_W; const D = ROOM_D;
    const floorTex = canvasTex(1152, 768, (c) => this.drawFloor(c, room, i, th, null));
    const url = asset(`rooms/${room.id}`);
    if (url) loadImg(url).then((img) => { if (img) { this.drawFloor(floorTex.image.getContext('2d'), room, i, th, img); floorTex.needsUpdate = true; } });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.3), std(0xffffff, { map: floorTex, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.07; floor.receiveShadow = true;
    const wallMat = std(th.wall[i % th.wall.length]); const trim = std(th.snowRoof ? 0xffffff : th.rim, { roughness: th.snowRoof ? 1 : 0.35, metalness: th.snowRoof ? 0 : 0.6 });
    const wall = (w, hgt, d, x, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), wallMat); m.position.set(x, hgt / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      const t = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12), trim); t.position.set(x, hgt + 0.07, z); g.add(t);
    };
    wall(W, 1.9, 0.3, 0, -D / 2);
    wall(0.3, 1.15, D, -W / 2, 0); wall(0.3, 1.15, D, W / 2, 0);
    wall(W, 0.4, 0.3, 0, D / 2);
    const winMat = new THREE.MeshBasicMaterial({ color: th.window });
    [-2.6, 2.6].forEach((x) => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.75), winMat); wn.position.set(x, 1.15, -D / 2 + 0.16); g.add(wn); });
    g.add(floor);

    // cornice che si accende quando la stanza è raggiungibile
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xffd76a, emissiveIntensity: 0, transparent: true, opacity: 0 });
    [[W + 0.5, 0.2, 0, -D / 2 - 0.25], [W + 0.5, 0.2, 0, D / 2 + 0.25], [0.2, D + 0.5, -W / 2 - 0.25, 0], [0.2, D + 0.5, W / 2 + 0.25, 0]].forEach(([w, d, x, z]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), ringMat); bar.position.set(x, 0.12, z); g.add(bar);
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.3), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, depthWrite: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = 0.1; g.add(halo);

    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.signTex(room), transparent: true, depthWrite: false, fog: false }));
    // insegna ancorata all'angolo sinistro: il centro resta libero per porte e caselle
    sign.center.set(0, 0.5); sign.scale.set(3.7, 1.16, 1); sign.position.set(-W / 2 - 0.35, 2.75, -D / 2); sign.renderOrder = 5;
    g.add(sign);
    this.world.add(g);
    this.rooms[room.id] = { room, g, ringMat, halo, sign, pos: new THREE.Vector3(xz.x, 0.08, xz.z), hl: false };
  }

  /** Pavimento della stanza: la tua illustrazione vista dall'alto, oppure un segnaposto disegnato dal codice. */
  drawFloor(c, room, i, th, img) {
    const cw = c.canvas.width; const ch = c.canvas.height;
    if (img) { const s = Math.max(cw / img.width, ch / img.height); c.drawImage(img, (cw - img.width * s) / 2, (ch - img.height * s) / 2, img.width * s, img.height * s); return; }
    const w = 768; const hgt = 512; c.save(); c.scale(cw / w, ch / hgt);
    const pal = { baita: ['#c89a66', '#b98452', '#d4a877', '#a8744a'], villa: ['#5b4a8f', '#7a3f6b', '#3f5a8f', '#8f6a3f'], polo: ['#ffe3e3', '#dff5ec', '#e2ecff', '#fff3d6'] }[this.level.theme];
    c.fillStyle = pal[i % pal.length]; c.fillRect(0, 0, w, hgt);
    c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 3;
    if (this.level.theme === 'baita') { for (let y = 0; y < hgt; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 64) % 2 ? 90 : 0; x < w; x += 180) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } } }
    else { for (let x = 0; x < w; x += 64) for (let y = 0; y < hgt; y += 64) { if (((x + y) / 64) % 2) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, 64, 64); } } }
    // tappeto
    roundRect(c, 150, 250, 468, 215, 40); c.fillStyle = this.level.theme === 'villa' ? 'rgba(255,200,87,.3)' : 'rgba(180,40,50,.32)'; c.fill();
    c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke();
    c.font = '190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.globalAlpha = 0.92; c.fillText(room.emoji, w / 2, 128); c.globalAlpha = 1;
    c.restore();
  }

  /** La Casella Brindisi vista dall'alto: la tua illustrazione, oppure una piastrella dorata disegnata dal codice. */
  drawSpot(g, img) {
    g.clearRect(0, 0, 256, 256);
    if (img) { roundRect(g, 0, 0, 256, 256, 26); g.save(); g.clip(); g.drawImage(img, 0, 0, 256, 256); g.restore(); return; }
    g.fillStyle = '#5a0f14'; g.fillRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(128, 128, 20, 128, 128, 170); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.55, '#ffc23d'); gr.addColorStop(1, '#d98a00');
    roundRect(g, 10, 10, 236, 236, 30); g.fillStyle = gr; g.fill();
    g.lineWidth = 12; g.strokeStyle = '#b3261e'; roundRect(g, 22, 22, 212, 212, 22); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)';
    [[52, 52], [204, 52], [52, 204], [204, 204]].forEach(([x, y]) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; const r = k % 2 ? 5 : 15; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); });
    g.font = '132px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🥂', 128, 138);
  }

  signTex(room) {
    return canvasTex(640, 200, (g) => this.drawSign(g, room, null));
  }

  drawSign(g, room) {
    g.clearRect(0, 0, 640, 200);
    roundRect(g, 8, 28, 624, 144, 40); g.fillStyle = 'rgba(11,16,32,.92)'; g.fill();
    g.lineWidth = 8; g.strokeStyle = '#ffc857'; g.stroke();
    g.save(); g.beginPath(); g.arc(100, 100, 84, 0, 7); g.fillStyle = '#fff7e0'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffc857'; g.stroke(); g.clip();
    g.font = '104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(room.emoji, 100, 108);
    g.restore();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const words = room.name.split(' '); let lines = [room.name]; let size = 58;
    g.font = `${size}px "Lilita One", sans-serif`;
    if (g.measureText(room.name).width > 410 && words.length > 1) {
      let best = 1; let bestW = Infinity;
      for (let k = 1; k < words.length; k++) {
        const wd = Math.max(g.measureText(words.slice(0, k).join(' ')).width, g.measureText(words.slice(k).join(' ')).width);
        if (wd < bestW) { bestW = wd; best = k; }
      }
      lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; size = 50;
    }
    g.font = `${size}px "Lilita One", sans-serif`;
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > 415 && size > 26) { size -= 2; g.font = `${size}px "Lilita One", sans-serif`; }
    lines.forEach((l, k) => g.fillText(l, 204, 102 + (k - (lines.length - 1) / 2) * (size + 4)));
  }

  mkFountain(x, z, th, std) {
    const g = new THREE.Group();
    const gold = std(0xffc857, { metalness: 0.7, roughness: 0.25 });
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.45, 40), std(0xf2e9dc)); pool.position.y = 0.22; pool.castShadow = true; pool.receiveShadow = true;
    const water = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshStandardMaterial({ color: 0xffe9a8, roughness: 0.15, metalness: 0.3, emissive: 0xffc857, emissiveIntensity: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.47;
    g.add(pool, water);
    [[1.1, 0.9], [0.75, 1.5], [0.42, 2.05]].forEach(([r, y]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.45, 0.3, 24), gold); t.position.y = y; t.castShadow = true; g.add(t); });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.1, 12), gold); stem.position.y = 1.2; g.add(stem);
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 0.9, 12), std(0x1f6b3a, { roughness: 0.3 })); bottle.position.y = 2.7; g.add(bottle);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(640, 200, (c) => this.drawSign(c, this.level.hub, null)), transparent: true, depthWrite: false, fog: false }));
    sign.scale.set(3.4, 1.06, 1); sign.position.set(0, 3.9, 0); g.add(sign);
    g.position.set(x, 0, z);
    return g;
  }

  mkTree(x, z, rnd, snow) {
    const g = new THREE.Group(); const s = 0.75 + rnd() * 0.7;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x5c4033 })); trunk.position.y = 0.25;
    g.add(trunk);
    for (let k = 0; k < 3; k++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.85 - k * 0.2, 1.0, 9), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x1f7a4a : 0x176a3d, roughness: 0.9 }));
      c.position.y = 0.85 + k * 0.6; c.castShadow = true; g.add(c);
      if (snow) { const cap = new THREE.Mesh(new THREE.ConeGeometry((0.85 - k * 0.2) * 0.62, 0.42, 9), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); cap.position.y = 1.15 + k * 0.6; g.add(cap); }
    }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color: 0xffd447 })); star.position.y = 2.75; g.add(star);
    this.twinkles.push({ m: star, ph: rnd() * 9 });
    g.position.set(x, 0, z); g.scale.setScalar(s);
    return g;
  }

  mkPresent(x, z, rnd, th) {
    const g = new THREE.Group(); const s = 0.45 + rnd() * 0.45;
    const col = th.lights[Math.floor(rnd() * th.lights.length)];
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); box.position.y = 0.4; box.castShadow = true;
    const rib = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.82, 0.2), rib); r1.position.y = 0.4;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.82, 1.03), rib); r2.position.y = 0.4;
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 8, 14), rib); bow.position.y = 0.9;
    g.add(box, r1, r2, bow); g.position.set(x, 0, z); g.rotation.y = rnd() * 3; g.scale.setScalar(s);
    return g;
  }

  mkSnowman(x, z, rnd) {
    const g = new THREE.Group(); const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    [[0.5, 0.45], [0.36, 1.1], [0.26, 1.6]].forEach(([r, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), white); b.position.y = y; b.castShadow = true; g.add(b); });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xff8c1a })); nose.position.set(0, 1.6, 0.36); nose.rotation.x = Math.PI / 2;
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0x1b1b2a })); hat.position.y = 1.96;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x1b1b2a })); brim.position.y = 1.82;
    g.add(nose, hat, brim); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z) + (rnd() - 0.5); g.scale.setScalar(0.85 + rnd() * 0.3);
    return g;
  }

  mkCandy(x, z, rnd) {
    const g = new THREE.Group();
    const tex = canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#e63946'; for (let i = -64; i < 128; i += 22) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 11, 0); c.lineTo(i + 11 + 64, 64); c.lineTo(i + 64, 64); c.fill(); } });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 3);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 10), mat); pole.position.y = 0.95; pole.castShadow = true;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.11, 8, 16, Math.PI), mat); hook.position.set(0.3, 1.9, 0);
    g.add(pole, hook); g.position.set(x, 0, z); g.rotation.y = rnd() * 6; g.scale.setScalar(0.9 + rnd() * 0.5);
    return g;
  }

  mkBalloons(x, z, rnd, th) {
    const g = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const col = th.lights[Math.floor(rnd() * th.lights.length)];
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.35 }));
      b.scale.y = 1.2; b.position.set((k - 1) * 0.42, 2.1 + rnd() * 0.6, (rnd() - 0.5) * 0.4); b.castShadow = true;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, b.position.y - 0.4, 4), new THREE.MeshBasicMaterial({ color: 0xdddddd })); str.position.set(b.position.x * 0.5, (b.position.y - 0.4) / 2, b.position.z * 0.5); str.rotation.z = -(k - 1) * 0.12;
      g.add(b, str); this.twinkles.push({ m: b, ph: rnd() * 9, float: b.position.y });
    }
    g.position.set(x, 0, z);
    return g;
  }

  mkLamp(x, z, th) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x222233, metalness: 0.6, roughness: 0.4 })); pole.position.y = 1.2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshBasicMaterial({ color: th.window })); bulb.position.y = 2.5;
    g.add(pole, bulb); g.position.set(x, 0, z);
    return g;
  }

  // ---------- pedine ----------
  faceTex(c) {
    const draw = (g, img) => {
      g.clearRect(0, 0, 256, 256);
      g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fillStyle = '#fff'; g.fill();
      g.save(); g.beginPath(); g.arc(128, 128, 106, 0, 7); g.clip();
      const gr = g.createRadialGradient(100, 90, 10, 128, 128, 120); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, c.color); gr.addColorStop(1, c.color);
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      if (img) { const s = Math.max(212 / img.width, 212 / img.height); g.drawImage(img, 128 - (img.width * s) / 2, 22, img.width * s, img.height * s); }
      else { g.font = '128px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.emoji, 128, 138); }
      g.restore();
    };
    const tex = canvasTex(256, 256, (g) => draw(g, null));
    const url = asset(`characters/${c.id}`);
    if (url) loadImg(url).then((img) => { if (img) { draw(tex.image.getContext('2d'), img); tex.needsUpdate = true; } });
    return tex;
  }

  mkPawn(p) {
    const c = charById(p.charId);
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.3, metalness: 0.15 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.14, 24), mat); base.position.y = 0.07;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.38, 0.85, 20), mat); body.position.y = 0.56;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), mat); head.position.y = 1.16;
    const red = new THREE.MeshStandardMaterial({ color: 0xd62839, roughness: 0.7 }); const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 14), red); hat.position.set(0.03, 1.56, 0); hat.rotation.z = -0.25;
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 18), white); brim.position.y = 1.36; brim.rotation.x = Math.PI / 2;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), white); pom.position.set(0.13, 1.8, 0);
    [base, body, head, hat].forEach((m) => { m.castShadow = true; });
    const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.faceTex(c), transparent: true, depthWrite: false, fog: false }));
    face.scale.set(1.25, 1.25, 1); face.position.y = 2.75; face.renderOrder = 6;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({
      transparent: true, depthWrite: false, fog: false,
      map: canvasTex(384, 96, (g2) => {
        g2.font = '54px "Lilita One", sans-serif'; const w = Math.min(360, g2.measureText(p.name).width + 48);
        roundRect(g2, 192 - w / 2, 12, w, 72, 36); g2.fillStyle = c.color; g2.fill(); g2.lineWidth = 6; g2.strokeStyle = '#fff'; g2.stroke();
        g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 6;
        g2.fillText(p.name, 192, 52, 330);
      }),
    }));
    tag.scale.set(2.2, 0.55, 1); tag.position.y = 2.0; tag.renderOrder = 7;
    g.add(base, body, head, hat, brim, pom, face, tag);
    return { g, room: null, busy: false, bob: Math.random() * 6, face, tag };
  }

  slotPos(roomId, k, n) {
    const r = this.rooms[roomId];
    if (!r) return new THREE.Vector3();
    const perRow = n > 5 ? Math.ceil(n / 2) : n;
    const row = Math.floor(k / perRow); const inRow = Math.min(perRow, n - row * perRow); const col = k - row * perRow;
    const gapX = Math.min(1.45, (ROOM_W - 1.6) / Math.max(1, perRow));
    const x = (col - (inRow - 1) / 2) * gapX;
    const z = n > 5 ? (row === 0 ? 0.35 : 1.75) : 1.0;
    return new THREE.Vector3(r.pos.x + x, 0.08, r.pos.z + z);
  }

  /** Dove sta una pedina ferma su una casella del corridoio (se sono in più si stringono). */
  cellPos(cell, k = 0, n = 1) {
    const c = cellXZ(this.level, cell[0], cell[1]);
    const r = n > 1 ? 0.36 : 0; const a = (k / n) * Math.PI * 2 + 0.6;
    return new THREE.Vector3(c.x + Math.cos(a) * r, 0.13, c.z + Math.sin(a) * r);
  }

  /** Allinea le pedine allo stato di gioco (chi è in quale stanza o su quale casella). */
  syncPawns(players) {
    if (!this.level) return;
    const ids = new Set(players.map((p) => p.id));
    Object.keys(this.pawns).forEach((id) => { if (!ids.has(id)) { this.pawnsG.remove(this.pawns[id].g); delete this.pawns[id]; } });
    players.forEach((p) => {
      if (!this.pawns[p.id]) {
        const pw = this.pawns[p.id] = this.mkPawn(p);
        pw.charId = p.charId; pw.fresh = true;
        this.pawnsG.add(pw.g);
      }
      const pw = this.pawns[p.id];
      if (!pw.busy) { pw.room = p.room; pw.cell = p.cell || null; }
      pw.out = p.out;
    });
    this.order = players.map((p) => p.id);
    this.reslot();
  }

  reslot() {
    const groups = {};
    (this.order || []).forEach((id) => {
      const pw = this.pawns[id]; if (!pw) return;
      const k = pw.room ? `r:${pw.room}` : pw.cell ? `c:${pw.cell[0]},${pw.cell[1]}` : null;
      if (k) (groups[k] = groups[k] || []).push(id);
    });
    Object.entries(groups).forEach(([key, ids]) => ids.forEach((id, k) => {
      const pw = this.pawns[id];
      if (pw.busy) return;
      const target = key[0] === 'r' ? this.slotPos(pw.room, k, ids.length) : this.cellPos(pw.cell, k, ids.length);
      pw.g.scale.setScalar(pw.out ? 0.7 : 1);
      if (pw.fresh) { pw.fresh = false; pw.g.position.copy(target); return; }
      if (pw.g.position.distanceTo(target) > 0.05) {
        const from = pw.g.position.clone();
        this.tween(0.45, (t) => { if (!pw.busy) pw.g.position.lerpVectors(from, target, t); });
      }
    }));
  }

  /** Il posto libero in una stanza per una pedina che ci sta arrivando. */
  arrivalPos(pid, roomId) {
    const others = (this.order || []).filter((id) => id !== pid && this.pawns[id] && this.pawns[id].room === roomId && !this.pawns[id].busy);
    return this.slotPos(roomId, others.length, others.length + 1);
  }

  /** Muove la pedina una casella alla volta: path = { cells, room, secret } come lo manda il server. */
  async movePawn(pid, path, fly, onStep) {
    const pw = this.pawns[pid];
    if (!pw || !path) return;
    pw.busy = true;
    const cells = path.cells || []; const room = path.room || null;
    const final = room ? this.arrivalPos(pid, room) : null;
    const pts = [];
    const holeA = pw.room && this.rooms[pw.room] && this.rooms[pw.room].hole; const holeB = room && this.rooms[room] && this.rooms[room].hole;
    if (fly && final) pts.push({ to: final, fly: true });
    else if (path.secret && holeA && holeB) pts.push({ to: holeA.clone() }, { to: holeB.clone(), tunnel: true }, { to: final });
    else {
      cells.forEach((c) => pts.push({ to: this.cellPos(c) }));
      if (final) pts.push({ to: final });
    }
    for (const step of pts) {
      const from = pw.g.position.clone(); const to = step.to;
      if (step.tunnel) {
        await this.tween(0.25, (t) => { pw.g.scale.setScalar(1 - t * 0.95); pw.g.rotation.y = t * 6; });
        pw.g.position.copy(to);
        await this.tween(0.3, (t) => { pw.g.scale.setScalar(0.05 + t * 0.95); pw.g.rotation.y = (1 - t) * 6; pw.g.position.y = to.y + Math.sin(t * Math.PI) * 1.6; });
      } else {
        const dist = from.distanceTo(to);
        const hgt = step.fly ? 7 : Math.max(0.5, dist * 0.28); const dur = step.fly ? 1.5 : Math.min(0.42, 0.2 + dist * 0.035);
        await this.tween(dur, (t) => {
          pw.g.position.lerpVectors(from, to, t); pw.g.position.y += Math.sin(t * Math.PI) * hgt;
          if (step.fly) pw.g.rotation.y = t * Math.PI * 4;
        }, step.fly ? easeInOut : (t) => t);
      }
      pw.g.rotation.y = 0; pw.g.scale.setScalar(1);
      if (onStep) onStep();
    }
    pw.room = room; pw.cell = room ? null : (cells[cells.length - 1] || pw.cell); pw.busy = false;
    const spot = !room && pw.cell && this.spots[`${pw.cell[0]},${pw.cell[1]}`];
    if (spot) this.burst(spot.pos.clone().setY(1.6), 0xffc857, 0.45);
    this.reslot();
  }

  /** Carte Brindisi che spostano di colpo: 'slide' = scivolone all'indietro, 'fly' = trascinato in volo. */
  async warpPawn(pid, to, style) {
    const pw = this.pawns[pid];
    if (!pw || !to) return;
    pw.busy = true;
    const target = to.room ? this.arrivalPos(pid, to.room) : this.cellPos(to.cell);
    const from = pw.g.position.clone();
    if (style === 'slide') {
      await this.tween(1.5, (t) => { pw.g.position.lerpVectors(from, target, t); pw.g.rotation.y = t * Math.PI * 6; pw.g.rotation.z = Math.sin(t * Math.PI) * 0.7; }, easeOut);
    } else {
      await this.tween(1.8, (t) => { pw.g.position.lerpVectors(from, target, t); pw.g.position.y += Math.sin(t * Math.PI) * 6; pw.g.rotation.y = t * Math.PI * 6; });
    }
    pw.g.rotation.set(0, 0, 0);
    pw.room = to.room || null; pw.cell = to.room ? null : to.cell; pw.busy = false;
    this.reslot();
  }

  setActive(pid) { this.activePid = pid; }

  /** Accende le stanze raggiungibili e le Caselle Brindisi a portata di dadi. */
  highlight(roomIds, spotKeys) {
    const set = new Set(roomIds || []); const sp = new Set(spotKeys || []);
    Object.entries(this.rooms).forEach(([id, r]) => { r.hl = set.has(id); });
    Object.entries(this.spots).forEach(([k, s]) => { s.hl = sp.has(k); });
  }

  /** Lancia i due dadi vicino alla pedina attiva e mostra i valori. */
  async rollDie(values) {
    const vals = Array.isArray(values) ? values : [values];
    const pw = this.pawns[this.activePid];
    const base = pw ? pw.g.position.clone() : new THREE.Vector3();
    const toCam = this.cam.pos.clone().sub(base).setY(0).normalize();
    const land = base.clone().addScaledVector(toCam, 2.8).setY(1.2);
    land.x += 1.2;
    const rots = { 1: [0, 0], 6: [Math.PI, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2], 2: [-Math.PI / 2, 0], 5: [Math.PI / 2, 0] };
    await Promise.all(this.dice.map(async (d, i) => {
      if (i >= vals.length) { d.visible = false; return; }
      const rot = rots[vals[i]] || [0, 0]; const dx = (i - (vals.length - 1) / 2) * 2.1; const lag = i * 0.12;
      d.visible = true; d.scale.setScalar(1);
      await this.tween(1.5 + lag, (t) => {
        const bounce = t < 0.55 ? 1 - (t / 0.55) ** 2 : Math.abs(Math.sin(((t - 0.55) / 0.45) * Math.PI * 2)) * 0.28 * (1 - t);
        d.position.set(land.x + dx - (1 - t) * (3 + i), land.y + bounce * (9 - i * 1.5), land.z + (i ? 0.5 : -0.2) * (1 - t) * 3);
        const spin = (1 - easeOut(t)) * Math.PI * (6 + i * 2);
        d.rotation.set(rot[0] + spin, spin * 0.7, rot[1] + spin * 0.5);
      }, (t) => t);
      d.rotation.set(rot[0], 0, rot[1]);
      await this.tween(0.25, (t) => d.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.35));
    }));
  }

  hideDie() {
    this.dice.forEach((d) => {
      if (!d.visible || d.hiding) return;
      d.hiding = true;
      this.tween(0.3, (t) => d.scale.setScalar(1 - t)).then(() => { d.visible = false; d.hiding = false; });
    });
  }

  // ---------- telecamera ----------
  view(mode, target) { this.zoomMode = mode; this.zoomTarget = target; this.applyView(false); }

  applyView(snap) {
    const cam = this.camera; const Wb = this.Wb || 30; const Db = this.Db || 20;
    const vf = (cam.fov * Math.PI) / 180; const hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
    const pitch = 1.0;
    // la pianta deve stare nella fascia centrale: ai lati ci sono giocatori e indizi, sopra l'orologio, sotto il cartello
    const dist = Math.max((Wb / 2 / 0.7) / Math.tan(hf / 2), ((Db * Math.sin(pitch)) / 2 / 0.78 + 1.2) / Math.tan(vf / 2));
    const off = new THREE.Vector3(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    let look = new THREE.Vector3(0, 0, 0.9); let zoom = 1;
    if (this.zoomMode === 'room' && this.rooms[this.zoomTarget]) { look = this.rooms[this.zoomTarget].pos.clone().multiplyScalar(0.7); look.y = 0.5; zoom = 0.62; }
    else if (this.zoomMode === 'pawn' && this.pawns[this.zoomTarget]) { look = this.pawns[this.zoomTarget].g.position.clone().multiplyScalar(0.6); look.y = 0.5; zoom = 0.72; }
    else if (this.zoomMode === 'wide') { zoom = 1.1; look = new THREE.Vector3(0, 1.5, -1); }
    else if (this.zoomMode === 'lobby') { zoom = 1.2; look = new THREE.Vector3(0, 1, 0); }
    this.cam.dLook.copy(look); this.cam.dPos.copy(look).addScaledVector(off, zoom);
    if (snap) { this.cam.pos.copy(this.cam.dPos); this.cam.look.copy(this.cam.dLook); }
  }

  // ---------- fuochi d'artificio ----------
  fireworks(on) { this.fwOn = on; }

  burst(pos, color, power = 1) {
    const n = power < 1 ? 60 : 110; const arr = new Float32Array(n * 3); const vel = [];
    for (let i = 0; i < n; i++) {
      arr[i * 3] = pos.x; arr[i * 3 + 1] = pos.y; arr[i * 3 + 2] = pos.z;
      const v = new THREE.Vector3().randomDirection().multiplyScalar((4 + Math.random() * 6) * power); vel.push(v);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: this.dotTex, size: 0.75, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.fxG.add(pts); this.bursts.push({ pts, vel, life: 0, max: 1.9 });
    if (this.onBurst) this.onBurst();
  }

  update(dt) {
    this.time += dt; const T = this.time;
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i]; tw.t += dt / tw.dur;
      const k = Math.min(1, tw.t);
      try { tw.fn(tw.ease(k)); } catch (e) { console.error(e); }
      if (k >= 1) { this.tweens.splice(i, 1); tw.res(); }
    }
    // neve
    const sp = this.snow.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      let y = sp.getY(i) - this.snowSpeed[i] * dt;
      if (y < -6) y = 26;
      sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(T * 0.7 + i) * dt * 0.25);
    }
    sp.needsUpdate = true;
    // lucine
    this.twinkles.forEach((tw) => {
      if (tw.aurora) { tw.m.material.opacity = 0.45 + Math.sin(T * 0.5 + tw.ph) * 0.3; tw.m.position.x += Math.sin(T * 0.2 + tw.ph) * dt * 0.6; }
      else if (tw.float) tw.m.position.y = tw.float + Math.sin(T * 1.2 + tw.ph) * 0.12;
      else tw.m.scale.setScalar(0.8 + (Math.sin(T * 3 + tw.ph) * 0.5 + 0.5) * 0.55);
    });
    // luoghi evidenziati
    Object.values(this.rooms).forEach((r) => {
      const target = r.hl ? 0.9 + Math.sin(T * 5) * 0.5 : 0;
      r.ringMat.emissiveIntensity += (target - r.ringMat.emissiveIntensity) * Math.min(1, dt * 8);
      r.ringMat.opacity += ((r.hl ? 1 : 0) - r.ringMat.opacity) * Math.min(1, dt * 8);
      r.halo.material.opacity += ((r.hl ? 0.28 + Math.sin(T * 5) * 0.12 : 0) - r.halo.material.opacity) * Math.min(1, dt * 8);
    });
    // Caselle Brindisi: il calice galleggia, e quando sono a portata di dadi pulsano
    if (this.spotMat) this.spotMat.emissiveIntensity = 0.4 + Math.sin(T * 3) * 0.15;
    Object.values(this.spots).forEach((sp2) => {
      const up = sp2.hl ? 1 : 0;
      sp2.icon.position.y = 1.15 + Math.sin(T * 2 + sp2.ph) * 0.14 + up * Math.abs(Math.sin(T * 5 + sp2.ph)) * 0.5;
      sp2.icon.scale.setScalar(0.95 + up * 0.75);
      sp2.ring.material.opacity += (up - sp2.ring.material.opacity) * Math.min(1, dt * 8);
      sp2.ring.scale.setScalar(1 + Math.sin(T * 5 + sp2.ph) * 0.12);
    });
    // pedine
    const camP = this.camera.position;
    const comp = (v) => Math.min(1.6, Math.max(0.85, (camP.distanceTo(v) / 30) ** 0.7));
    Object.values(this.rooms).forEach((r) => { const f = Math.min(1.4, comp(r.pos)); r.sign.scale.set(3.7 * f, 1.16 * f, 1); });
    Object.entries(this.pawns).forEach(([id, pw]) => {
      const act = id === this.activePid;
      const f = comp(pw.g.position);
      pw.face.position.y = 2.95 + Math.sin(T * 2 + pw.bob) * 0.06 + (act ? Math.abs(Math.sin(T * 4)) * 0.22 : 0);
      pw.face.scale.setScalar((act ? 1.6 : 1.3) * f);
      pw.tag.scale.set(2.2 * f, 0.55 * f, 1);
      pw.face.material.opacity = pw.out ? 0.5 : 1;
    });
    const ap = this.pawns[this.activePid];
    if (ap) {
      this.activeRing.visible = true; this.activeRing.position.set(ap.g.position.x, ap.g.position.y + 0.06, ap.g.position.z);
      this.activeRing.scale.setScalar(1 + Math.sin(T * 5) * 0.12);
      this.spot.intensity = 30; this.spot.position.set(ap.g.position.x, ap.g.position.y + 3.2, ap.g.position.z);
    } else { this.activeRing.visible = false; this.spot.intensity = 0; }
    // fuochi
    if (this.fwOn && T > this.fwNext) {
      this.fwNext = T + 0.25 + Math.random() * 0.5;
      const cols = [0xff4d6d, 0xffc857, 0x4be3c1, 0x7aa2ff, 0xff8fab, 0xffffff];
      this.burst(new THREE.Vector3((Math.random() - 0.5) * this.Wb * 1.3, 5 + Math.random() * 9, -this.Db * 0.5 - 2 - Math.random() * 16), cols[Math.floor(Math.random() * cols.length)]);
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i]; b.life += dt;
      const p = b.pts.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const v = b.vel[j]; v.y -= 3.2 * dt; v.multiplyScalar(1 - dt * 0.9);
        p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
      }
      p.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - (b.life / b.max) ** 2);
      if (b.life > b.max) { this.fxG.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); this.bursts.splice(i, 1); }
    }
    // telecamera
    if (this.zoomMode === 'pawn') this.applyView(false);
    const k = 1 - Math.exp(-dt * 2.4);
    this.cam.pos.lerp(this.cam.dPos, k); this.cam.look.lerp(this.cam.dLook, k);
    const sway = this.zoomMode === 'lobby' ? 0.35 : 0.05;
    const a = Math.sin(T * 0.12) * sway;
    const rel = this.cam.pos.clone().sub(this.cam.look);
    const x = rel.x * Math.cos(a) - rel.z * Math.sin(a); const z = rel.x * Math.sin(a) + rel.z * Math.cos(a);
    this.camera.position.set(this.cam.look.x + x, this.cam.pos.y, this.cam.look.z + z);
    this.camera.lookAt(this.cam.look);
  }
}
