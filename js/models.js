/* Omni Drive — models.js : procedural textures + model builders (no external assets) */
'use strict';

/* ---------- tiny utils ---------- */
function rngFactory(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

/* ---------- merge fallback (if BufferGeometryUtils missing) ---------- */
if (!THREE.BufferGeometryUtils) {
  THREE.BufferGeometryUtils = {
    mergeBufferGeometries(geoms) {
      const attrs = ['position', 'normal', 'uv', 'color'];
      const useIndex = geoms[0].index !== null;
      const out = new THREE.BufferGeometry();
      const arrays = {}, totals = {};
      attrs.forEach(a => totals[a] = 0);
      let idxTotal = 0;
      geoms.forEach(g => attrs.forEach(a => { totals[a] += g.attributes[a] ? g.attributes[a].count * g.attributes[a].itemSize : 0; }));
      attrs.forEach(a => arrays[a] = new Float32Array(totals[a]));
      const idx = useIndex ? new Uint32Array(geoms.reduce((n, g) => n + (g.index ? g.index.count : 0), 0)) : null;
      let vo = 0, io = 0;
      geoms.forEach(g => {
        attrs.forEach(a => {
          const at = g.attributes[a]; if (!at) return;
          arrays[a].set(at.array, vo * (a === 'uv' ? 2 : 3));
        });
        if (useIndex) { const gi = g.index.array; for (let i = 0; i < gi.length; i++) idx[io++] = gi[i] + vo; }
        vo += g.attributes.position.count;
      });
      out.setAttribute('position', new THREE.BufferAttribute(arrays.position, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(arrays.normal, 3));
      out.setAttribute('uv', new THREE.BufferAttribute(arrays.uv, 2));
      out.setAttribute('color', new THREE.BufferAttribute(arrays.color, 3));
      if (useIndex) out.setIndex(new THREE.BufferAttribute(idx, 1));
      return out;
    }
  };
}

/* ---------- canvas texture helper ---------- */
function canvasTex(w, h, fn, rx, ry) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rx || ry) t.repeat.set(rx || 1, ry || 1);
  t.anisotropy = 4;
  return t;
}

/* ---------- shared caches ---------- */
const ODShared = { sign: {}, banner: {}, plate: null, truckBack: null, road: null, dirt: null, grass: null, matCache: {} };

function cmat(color) {
  if (!ODShared.matCache[color]) ODShared.matCache[color] = new THREE.MeshLambertMaterial({ color });
  return ODShared.matCache[color];
}

/* ---------- world ground textures ---------- */
function roadTexture() {
  if (ODShared.road) return ODShared.road;
  const t = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#41454b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 55 + Math.random() * 30;
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 5) + ',0.5)';
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // tire wear bands
    g.fillStyle = 'rgba(30,32,36,0.25)';
    [46, 82, 174, 210].forEach(x => g.fillRect(x - 7, 0, 14, h));
    // centre double yellow line
    g.fillStyle = '#d8a017';
    g.fillRect(w / 2 - 7, 0, 4, h); g.fillRect(w / 2 + 3, 0, 4, h);
    // lane dashed white lines
    g.fillStyle = '#d7d7cf';
    for (const x of [64, 192]) for (let y = 0; y < h; y += 128) g.fillRect(x - 2, y, 4, 55);
    // edge lines
    g.fillRect(6, 0, 3, h); g.fillRect(w - 9, 0, 3, h);
  });
  ODShared.road = t; return t;
}
function dirtTexture() {
  if (ODShared.dirt) return ODShared.dirt;
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#b09468'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(140,112,72,0.5)' : 'rgba(196,172,124,0.5)';
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  }, 1, 1);
  ODShared.dirt = t; return t;
}
function grassTexture() {
  if (ODShared.grass) return ODShared.grass;
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#79a256'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(96,140,66,0.55)' : 'rgba(140,170,95,0.5)';
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  }, 1, 1);
  ODShared.grass = t; return t;
}

/* ---------- sign / banner textures ---------- */
const SHOP_NAMES = [
  'SHARMA KIRANA STORE', 'GUPTA SWEETS', 'RAJU CHAI TAPRI', 'MOBILE RECHARGE POINT',
  'SUNLIGHT ELECTRICALS', 'ANMOL MEDICAL STORE', 'NEW DELUXE DHABA', 'PRIYA BEAUTY PARLOUR',
  'GANESH CYCLE MART', 'LAKSHMI TEXTILES', 'KULFI & ICE CANDY', 'JAI MATA DI TRAVELS',
  'SHREE TYRE WORKS', 'KRISHNA PROVISIONS'
];
function signTexture(name) {
  if (ODShared.sign[name]) return ODShared.sign[name];
  const pals = [['#ffd23f', '#b31217'], ['#ffffff', '#0b6e4f'], ['#ffe3c2', '#8a3b00'], ['#eaf4ff', '#123c69'], ['#fff3c4', '#6b5500'], ['#ffd9e0', '#a10048']];
  const p = pals[name.length % pals.length];
  const t = canvasTex(512, 128, (g) => {
    g.fillStyle = p[0]; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = p[1]; g.lineWidth = 12; g.strokeRect(7, 7, 498, 114);
    g.fillStyle = p[1]; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = name.split(' ');
    let l1 = name, l2 = '';
    if (name.length > 16) {
      let a = [];
      for (let i = 0; i < words.length; i++) { a.push(words[i]); if (a.join(' ').length > 8 && i < words.length - 1) break; }
      l1 = a.join(' '); l2 = words.slice(a.length).join(' ');
    }
    g.font = 'bold ' + (l2 ? 38 : 44) + 'px Arial, sans-serif';
    g.fillText(l1, 256, l2 ? 46 : 64);
    if (l2) { g.font = 'bold 38px Arial, sans-serif'; g.fillText(l2, 256, 88); }
  });
  ODShared.sign[name] = t; return t;
}
function bannerTexture(kind) {
  if (ODShared.banner[kind]) return ODShared.banner[kind];
  const t = canvasTex(512, 96, (g, w, h) => {
    if (kind === 'finish') {
      g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff';
      for (let x = 0; x < w; x += 24) for (let y = 0; y < 18; y += 24) if ((x / 24 + y / 24) % 2 === 0) g.fillRect(x, y, 24, 24);
      for (let x = 0; x < w; x += 24) for (let y = h - 18; y < h; y += 24) if ((x / 24 + (y - h + 18) / 24) % 2 === 0) g.fillRect(x, y, 24, 24);
      g.fillStyle = '#ffd166'; g.font = '900 52px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('F I N I S H', w / 2, h / 2 + 2);
    } else if (kind === 'start') {
      g.fillStyle = '#14213d'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffb703'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = '#ffb703'; g.font = '900 46px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('OMNI DRIVE · START', w / 2, h / 2 + 2);
    } else {
      g.fillStyle = '#0b6e4f'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffd94d'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = '#ffd94d'; g.font = '900 48px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('▶▶ CHECKPOINT ◀◀', w / 2, h / 2 + 2);
    }
  });
  ODShared.banner[kind] = t; return t;
}
function truckBackTexture() {
  if (ODShared.truckBack) return ODShared.truckBack;
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c1121f'; g.lineWidth = 14; g.strokeRect(8, 8, w - 16, h - 16);
    g.strokeStyle = '#1d3557'; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44);
    // bunting
    const cols = ['#f4a300', '#2a9d8f', '#e76f51', '#8e44ad'];
    for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(30 + i * 25, 30); g.lineTo(52 + i * 25, 30); g.lineTo(41 + i * 25, 48); g.fill(); }
    g.fillStyle = '#1d3557'; g.textAlign = 'center';
    g.font = '900 34px Arial, sans-serif'; g.fillText('HORN OK', w / 2, 120);
    g.font = '900 40px Arial, sans-serif'; g.fillStyle = '#c1121f'; g.fillText('PLEASE', w / 2, 158);
    g.fillStyle = '#1d3557'; g.font = 'bold 17px Arial, sans-serif';
    g.fillText('USE DIPPER', w / 2, 200); g.fillText('AT NIGHT', w / 2, 222);
  });
  ODShared.truckBack = t; return t;
}
function plateTexture() {
  if (ODShared.plate) return ODShared.plate;
  const t = canvasTex(128, 40, (g, w, h) => {
    g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#333'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#111'; g.font = 'bold 22px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('OD·04·7421', w / 2, h / 2 + 1);
  });
  ODShared.plate = t; return t;
}

/* ---------- geometry collector (merged static world) ---------- */
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const UNIT_SPH = new THREE.SphereGeometry(0.5, 9, 7);
const UNIT_CONE = new THREE.ConeGeometry(0.5, 1, 7);

class GeoCollector {
  constructor() { this.parts = []; }
  add(geo, color, m) {
    const g = geo.clone();
    g.applyMatrix4(m);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    this.parts.push(g);
  }
  _m(x, y, z, rx, ry, rz, sx, sy, sz) {
    return new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)),
      new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  }
  box(w, h, d, color, x, y, z, ry, rz, rx) { this.add(UNIT_BOX, color, this._m(x, y, z, rx, ry, rz, w, h, d)); }
  cyl(r, r2, h, seg, color, x, y, z, rz, rx, ry, sx, sz) {
    this.add(UNIT_CYL, color, this._m(x, y, z, rx || 0, ry || 0, rz || 0, (sx || 1) * (r * 2), h, (sz || 1) * (r2 * 2)));
  }
  sph(r, color, x, y, z, sx, sy, sz, ry) { this.add(UNIT_SPH, color, this._m(x, y, z, 0, ry || 0, 0, (sx || 1) * r * 2, (sy || 1) * r * 2, (sz || 1) * r * 2)); }
  cone(r, h, color, x, y, z, rx, ry, rz, sx, sz) { this.add(UNIT_CONE, color, this._m(x, y, z, rx || 0, ry || 0, rz || 0, (sx || 1) * r * 2, h, (sz || 1) * r * 2)); }
  build(mat) {
    const g = THREE.BufferGeometryUtils.mergeBufferGeometries(this.parts, false);
    this.parts.length = 0;
    const mesh = new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }
}
function bakeGroup(collector, obj, parentM) {
  const m = (obj.matrix || new THREE.Matrix4()).clone();
  if (parentM) m.premultiply(parentM);
  if (obj.isMesh && obj.visible && !obj.material.map) {
    const c = obj.material.color ? obj.material.color.getHex() : 0xffffff;
    collector.add(obj.geometry, c, m);
  }
  if (obj.children) for (const ch of obj.children) bakeGroup(collector, ch, m);
}

/* ---------- mesh part helper (for dynamic vehicles) ---------- */
const G_BOX = new THREE.BoxGeometry(1, 1, 1);
const G_CYL_W = new THREE.CylinderGeometry(1, 1, 1, 12); // axis Y, scale to wheel
function part(parent, geo, color, x, y, z, sx, sy, sz, rx, ry, rz, mat) {
  const m = new THREE.Mesh(geo, mat || cmat(color));
  m.position.set(x, y, z);
  m.scale.set(sx || 1, sy || 1, sz || 1);
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true;
  parent.add(m);
  return m;
}
const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2); // axis X

/* ---------- PLAYER VAN (boxy mini van, no branding) ---------- */
const HEADLAMP_MAT = new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0xfff2b0, emissiveIntensity: 0 });
const VAN_TAIL_MAT = new THREE.MeshLambertMaterial({ color: 0x8c1616, emissive: 0xff2a2a, emissiveIntensity: 0.08 });
const TRAFFIC_TAIL_MAT = new THREE.MeshLambertMaterial({ color: 0x8c1616, emissive: 0xff2a2a, emissiveIntensity: 0.08 });
const TRAFFIC_HEAD_MAT = new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0xfff2b0, emissiveIntensity: 0.08 });

function buildVan() {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const IVORY = 0xf3efe2, GLASS = 0x1f2a33, BLUE = 0x1d4e9e, CHROME = 0x9aa0a6;

  part(body, G_BOX, IVORY, 0, 0.92, 0.05, 1.5, 1.0, 3.25);            // main body
  part(body, G_BOX, IVORY, 0, 1.47, 0.12, 1.42, 0.14, 2.95);          // roof
  part(body, G_BOX, GLASS, 0, 1.22, -1.52, 1.34, 0.5, 0.07, -0.09);   // windshield
  part(body, G_BOX, GLASS, 0.76, 1.16, -0.72, 0.03, 0.42, 0.9);       // front door window
  part(body, G_BOX, GLASS, -0.76, 1.16, -0.72, 0.03, 0.42, 0.9);
  part(body, G_BOX, GLASS, 0.76, 1.16, 0.62, 0.03, 0.42, 1.5);        // side windows
  part(body, G_BOX, GLASS, -0.76, 1.16, 0.62, 0.03, 0.42, 1.5);
  part(body, G_BOX, GLASS, 0, 1.2, 1.68, 1.1, 0.42, 0.04);            // rear window
  part(body, G_BOX, BLUE, 0, 0.6, 0.05, 1.53, 0.1, 3.28);             // side stripe
  part(body, G_BOX, IVORY, 0, 0.78, -1.62, 1.44, 0.5, 0.14);          // snub front
  part(body, G_BOX, CHROME, 0, 0.42, -1.68, 1.52, 0.18, 0.22);        // front bumper
  part(body, G_BOX, CHROME, 0, 0.42, 1.72, 1.52, 0.18, 0.22);         // rear bumper
  part(body, G_BOX, 0x2a2e35, 0, 0.72, -1.67, 1.0, 0.2, 0.05);        // grille
  part(body, G_BOX, HEADLAMP_MAT, 0.56, 0.74, -1.66, 0.3, 0.17, 0.06, 0, 0, 0, HEADLAMP_MAT);
  part(body, G_BOX, HEADLAMP_MAT, -0.56, 0.74, -1.66, 0.3, 0.17, 0.06, 0, 0, 0, HEADLAMP_MAT);
  part(body, G_BOX, VAN_TAIL_MAT, 0.6, 0.86, 1.7, 0.24, 0.18, 0.06, 0, 0, 0, VAN_TAIL_MAT);
  part(body, G_BOX, VAN_TAIL_MAT, -0.6, 0.86, 1.7, 0.24, 0.18, 0.06, 0, 0, 0, VAN_TAIL_MAT);
  // plates
  const plateMat = new THREE.MeshLambertMaterial({ map: plateTexture() });
  part(body, new THREE.PlaneGeometry(0.62, 0.2), 0, 0, 0.32, -1.705, 1, 1, 1, 0, Math.PI, 0, plateMat).rotation.set(0, Math.PI, 0);
  part(body, new THREE.PlaneGeometry(0.62, 0.2), 0, 0, 0.32, 1.705, 1, 1, 1, 0, 0, 0, plateMat);
  // mirrors
  part(body, G_BOX, CHROME, 0.84, 1.08, -1.28, 0.07, 0.12, 0.05);
  part(body, G_BOX, CHROME, -0.84, 1.08, -1.28, 0.07, 0.12, 0.05);

  // wheels — front wheels in steering pivots
  const wheels = [], pivots = [];
  const W = 0.58, R = 0.3;
  [[0.74, -1.02, true], [-0.74, -1.02, true], [0.74, 1.06, false], [-0.74, 1.06, false]].forEach(([x, z, front]) => {
    const holder = new THREE.Group(); holder.position.set(x, R, z); g.add(holder);
    const w = part(holder, wheelGeo, 0x1b1d22, 0, 0, 0, R, W * 0.5, R);
    part(holder, wheelGeo, 0xb8bcc4, 0, 0, 0, R * 0.55, W * 0.56, R * 0.55);
    wheels.push(w); wheels.push(w);
    if (front) { pivots.push(holder); }
  });

  // headlight spots
  const spots = [];
  [-0.55, 0.55].forEach(x => {
    const s = new THREE.SpotLight(0xfff1c8, 0, 52, 0.52, 0.5, 1.1);
    s.position.set(x, 0.78, -1.6);
    const tgt = new THREE.Object3D(); tgt.position.set(x * 1.6, 0.1, -18);
    g.add(tgt); s.target = tgt; g.add(s);
    spots.push(s);
  });

  return { g, body, wheels, pivots, spots };
}

/* ---------- TRAFFIC VEHICLES ---------- */
function buildAuto() {
  const g = new THREE.Group(); const wheels = [];
  const YEL = 0xf7c531, GRN = 0x177a4b, DRK = 0x22252b;
  part(g, G_BOX, GRN, 0, 0.42, 0.1, 1.24, 0.5, 2.3);
  part(g, G_BOX, YEL, 0, 1.0, 0.25, 1.2, 0.72, 1.7);
  part(g, G_BOX, DRK, 0, 1.02, -0.75, 1.1, 0.55, 0.9);                 // nose/canopy front
  const ws = part(g, G_BOX, 0x28323c, 0, 1.18, -1.0, 1.0, 0.5, 0.06, -0.22);
  part(g, G_BOX, DRK, 0, 1.42, 0.3, 1.22, 0.08, 1.9);                  // canopy roof
  part(g, G_BOX, 0x28323c, 0.61, 1.05, 0.35, 0.03, 0.4, 1.2);
  part(g, G_BOX, 0x28323c, -0.61, 1.05, 0.35, 0.03, 0.4, 1.2);
  part(g, G_BOX, HEADLAMP_MAT, 0, 0.62, -1.14, 0.16, 0.14, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, 0.4, 0.6, 1.26, 0.14, 0.12, 0.05, 0, 0, 0, TRAFFIC_TAIL_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, -0.4, 0.6, 1.26, 0.14, 0.12, 0.05, 0, 0, 0, TRAFFIC_TAIL_MAT);
  wheels.push(part(g, wheelGeo, DRK, 0, 0.3, -1.05, 0.3, 0.12, 0.3));
  wheels.push(part(g, wheelGeo, DRK, 0.55, 0.3, 0.85, 0.3, 0.14, 0.3));
  wheels.push(part(g, wheelGeo, DRK, -0.55, 0.3, 0.85, 0.3, 0.14, 0.3));
  return { g, wheels, len: 2.9, wid: 1.3, circles: [{ oz: 0, r: 1.05 }], kind: 'auto' };
}
function buildCar(color) {
  const g = new THREE.Group(); const wheels = [];
  const DRK = 0x22252b, GLASS = 0x28323c;
  part(g, G_BOX, color, 0, 0.55, 0, 1.6, 0.5, 3.4);
  part(g, G_BOX, color, 0, 1.02, 0.15, 1.48, 0.5, 1.85);
  part(g, G_BOX, GLASS, 0, 1.04, -0.82, 1.36, 0.42, 0.1, -0.16);
  part(g, G_BOX, GLASS, 0.72, 1.04, 0.18, 0.04, 0.38, 1.7);
  part(g, G_BOX, GLASS, -0.72, 1.04, 0.18, 0.04, 0.38, 1.7);
  part(g, G_BOX, GLASS, 0, 1.04, 1.1, 1.3, 0.38, 0.08);
  part(g, G_BOX, HEADLAMP_MAT, 0.52, 0.6, -1.71, 0.26, 0.14, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, HEADLAMP_MAT, -0.52, 0.6, -1.71, 0.26, 0.14, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, 0.55, 0.62, 1.71, 0.24, 0.14, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, -0.55, 0.62, 1.71, 0.24, 0.14, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  [[0.7, -1.12], [-0.7, -1.12], [0.7, 1.12], [-0.7, 1.12]].forEach(([x, z]) =>
    wheels.push(part(g, wheelGeo, DRK, x, 0.3, z, 0.3, 0.16, 0.3)));
  return { g, wheels, len: 3.6, wid: 1.62, circles: [{ oz: 0, r: 1.25 }], kind: 'car' };
}
function buildTruck() {
  const g = new THREE.Group(); const wheels = [];
  const DRK = 0x22252b;
  const cab = pick(rngFactory(Date.now() & 0xffff), [0xf2801e, 0x2a9d8f, 0x457b9d, 0xe76f51]);
  part(g, G_BOX, cab, 0, 1.35, -2.5, 2.3, 1.9, 1.9);
  part(g, G_BOX, 0x28323c, 0, 1.75, -3.44, 2.0, 0.7, 0.1);
  part(g, G_BOX, 0xe9e4d8, 0, 1.6, 0.85, 2.4, 2.4, 4.4);               // cargo
  part(g, G_BOX, cab, 0, 2.85, 0.85, 2.42, 0.22, 4.42);                // cargo top
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshLambertMaterial({ map: truckBackTexture() }));
  back.position.set(0, 1.6, 3.06); g.add(back);
  part(g, G_BOX, HEADLAMP_MAT, 0.8, 0.7, -3.46, 0.3, 0.16, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, HEADLAMP_MAT, -0.8, 0.7, -3.46, 0.3, 0.16, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, 0.9, 0.8, 3.06, 0.26, 0.3, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, -0.9, 0.8, 3.06, 0.26, 0.3, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  [[0.95, -2.6], [-0.95, -2.6], [0.95, 0.2], [-0.95, 0.2], [0.95, 2.2], [-0.95, 2.2]].forEach(([x, z]) =>
    wheels.push(part(g, wheelGeo, DRK, x, 0.45, z, 0.45, 0.24, 0.45)));
  return { g, wheels, len: 7.2, wid: 2.42, circles: [{ oz: -2.2, r: 1.5 }, { oz: 1.6, r: 1.5 }], kind: 'truck' };
}
function buildBus() {
  const g = new THREE.Group(); const wheels = [];
  const DRK = 0x22252b;
  const col = pick(rngFactory((Date.now() >> 3) & 0xffff), [0x2a7f3f, 0xc1121f, 0x1d4e9e]);
  part(g, G_BOX, col, 0, 1.55, 0, 2.45, 2.3, 9.0);
  part(g, G_BOX, 0xe9e4d8, 0, 1.0, 0, 2.47, 0.4, 9.02);
  part(g, G_BOX, 0x28323c, 0, 2.1, 0, 2.5, 0.75, 8.4);
  part(g, G_BOX, 0x28323c, 0, 2.05, -4.48, 2.2, 0.85, 0.1);
  part(g, G_BOX, HEADLAMP_MAT, 0.85, 0.75, -4.52, 0.3, 0.18, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, HEADLAMP_MAT, -0.85, 0.75, -4.52, 0.3, 0.18, 0.06, 0, 0, 0, TRAFFIC_HEAD_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, 0.95, 0.9, 4.52, 0.26, 0.34, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  part(g, G_BOX, TRAFFIC_TAIL_MAT, -0.95, 0.9, 4.52, 0.26, 0.34, 0.06, 0, 0, 0, TRAFFIC_TAIL_MAT);
  [[1.0, -3.1], [-1.0, -3.1], [1.0, 3.1], [-1.0, 3.1]].forEach(([x, z]) =>
    wheels.push(part(g, wheelGeo, DRK, x, 0.45, z, 0.26, 0.45, 0.45)));
  return { g, wheels, len: 9.2, wid: 2.46, circles: [{ oz: -2.7, r: 1.6 }, { oz: 2.7, r: 1.6 }], kind: 'bus' };
}
function buildVehicle(kind) {
  const CAR_COLORS = [0xdedede, 0xb8c4cc, 0xa4161a, 0x1d4e9e, 0x6a8e7f, 0xf2c230, 0x808a9f];
  if (kind === 'auto') return buildAuto();
  if (kind === 'truck') return buildTruck();
  if (kind === 'bus') return buildBus();
  return buildCar(pick(rngFactory((Math.random() * 1e6) | 0), CAR_COLORS));
}
