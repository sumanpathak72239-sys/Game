/* Omni Drive — world.js : level configs, day/night presets, procedural Indian street world */
'use strict';

/* Road: 4 lanes (India = keep left). Player drives toward -Z. */
const LANES = [-5.25, -1.75, 1.75, 5.25];
const ROAD_HALF = 7;

const LEVELS = [
  { name: 'Morning Streets',   dist: 700,  gates: 3, tod: 'day',   mix: ['auto', 'auto', 'auto', 'car', 'car', 'auto'] },
  { name: 'Bazaar Rush',       dist: 850,  gates: 4, tod: 'day',   mix: ['auto', 'auto', 'auto', 'car', 'car', 'car', 'auto', 'car'] },
  { name: 'Sunset Highway',    dist: 1000, gates: 4, tod: 'dusk',  mix: ['auto', 'car', 'car', 'truck', 'auto', 'car', 'auto', 'car', 'truck'] },
  { name: 'Night Market Run',  dist: 1100, gates: 5, tod: 'night', mix: ['auto', 'auto', 'car', 'car', 'truck', 'auto', 'car', 'bus', 'auto', 'car'] },
  { name: 'Dawn Delivery',     dist: 1250, gates: 5, tod: 'dawn',  mix: ['auto', 'car', 'truck', 'car', 'auto', 'truck', 'car', 'auto', 'car', 'bus', 'auto'] },
  { name: 'City Bypass',       dist: 1400, gates: 6, tod: 'day',   mix: ['truck', 'car', 'auto', 'truck', 'car', 'car', 'bus', 'auto', 'car', 'truck', 'auto', 'car'] },
  { name: 'Monsoon Evening',   dist: 1550, gates: 6, tod: 'dusk',  mix: ['truck', 'auto', 'car', 'truck', 'car', 'auto', 'bus', 'car', 'truck', 'auto', 'car', 'car', 'auto'] },
  { name: 'Midnight Route',    dist: 1700, gates: 7, tod: 'night', mix: ['truck', 'truck', 'car', 'auto', 'bus', 'car', 'truck', 'auto', 'car', 'truck', 'car', 'bus', 'auto', 'car'] },
  { name: 'Festival Traffic',  dist: 1900, gates: 7, tod: 'day',   mix: ['auto', 'auto', 'car', 'truck', 'car', 'auto', 'bus', 'truck', 'car', 'auto', 'car', 'truck', 'auto', 'car', 'bus', 'car'] },
  { name: 'The Grand Run',     dist: 2200, gates: 8, tod: 'night', mix: ['truck', 'car', 'auto', 'bus', 'truck', 'car', 'auto', 'truck', 'car', 'bus', 'auto', 'car', 'truck', 'car', 'auto', 'bus', 'truck', 'car'] }
];

const TODS = {
  day:   { sky: 0x87c5eb, fog: 0xcfe3ee, fogNear: 70, fogFar: 260, hemiI: 0.85, hemiSky: 0xbfe3ff, hemiGnd: 0x8a9a6a, sunI: 1.05, sunC: 0xfff1d6, sunPos: [70, 95, 35], lamps: 0, head: false, stars: false, winGlow: 0, disc: 'sun' },
  dusk:  { sky: 0xef9455, fog: 0xe8a670, fogNear: 55, fogFar: 230, hemiI: 0.5,  hemiSky: 0xe8b080, hemiGnd: 0x6a5a4a, sunI: 0.72, sunC: 0xffb36b, sunPos: [95, 26, 15], lamps: 0.85, head: true, stars: false, winGlow: 0.55, disc: 'sun' },
  night: { sky: 0x0a1030, fog: 0x0c1330, fogNear: 42, fogFar: 200, hemiI: 0.36, hemiSky: 0x4a5a9f, hemiGnd: 0x232a40, sunI: 0.34, sunC: 0xcdd8ff, sunPos: [-45, 80, -25], lamps: 1, head: true, stars: true, winGlow: 1, disc: 'moon' },
  dawn:  { sky: 0xe8a9b8, fog: 0xeccccc, fogNear: 55, fogFar: 230, hemiI: 0.55, hemiSky: 0xf0c0c8, hemiGnd: 0x6a6a5a, sunI: 0.62, sunC: 0xffd9c0, sunPos: [-70, 32, 45], lamps: 0.7, head: true, stars: false, winGlow: 0.5, disc: 'sun' }
};

/* Build the whole static world for a level. Returns handles the game needs. */
function buildWorldScene(scene, level, tod) {
  const rng = rngFactory(0x0d0d + LEVELS.indexOf(level) * 7919);
  const group = new THREE.Group();
  const colliders = [];   // {x,z,r} static round colliders
  const lamps = [];       // {x,z} street-lamp heads (for pooled point lights)
  const coins = [];       // {x,z,mesh,taken}
  const gates = [];       // {z,kind}
  const breakers = [];    // z positions of speed breakers

  const colored = new GeoCollector();   // everything plain-coloured
  const winCol = new GeoCollector();    // building windows (glow at night)
  const lampCol = new GeoCollector();   // street-lamp heads (glow at night)

  const L = level.dist;
  const Z0 = 260, Z1 = -(L + 320);      // world span
  const span = Z0 - Z1;

  /* ---------- ground planes ---------- */
  function ownTex(t) { const c = t.clone(); c.needsUpdate = true; c.userData = { own: true }; return c; }
  const grassMat = new THREE.MeshLambertMaterial({ map: ownTex(grassTexture()) });
  grassMat.map.repeat.set(36, span / 9);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, span), grassMat);
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, (Z0 + Z1) / 2);
  grass.receiveShadow = true; group.add(grass);

  for (const side of [-1, 1]) {
    const dm = new THREE.MeshLambertMaterial({ map: ownTex(dirtTexture()) });
    dm.map.repeat.set(1, span / 9);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, span), dm);
    sh.rotation.x = -Math.PI / 2; sh.position.set(side * 8.8, 0.012, (Z0 + Z1) / 2);
    sh.receiveShadow = true; group.add(sh);
  }

  const rm = new THREE.MeshLambertMaterial({ map: ownTex(roadTexture()) });
  rm.map.repeat.set(1, span / 28);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, span), rm);
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, (Z0 + Z1) / 2);
  road.receiveShadow = true; group.add(road);

  /* ---------- scenery along both sides ---------- */
  const pastels = [0xd8c6a5, 0xcad9c8, 0xbcd0e2, 0xe3cbc2, 0xd9d2c0, 0xcfd8e8, 0xe8d8b0];
  const awnings = [0xc1121f, 0x1d4e9e, 0x0b6e4f, 0xf4a300, 0x8e44ad];
  let signIdx = 0;

  function addBuilding(side, z) {
    const w = 6 + rng() * 6, d = 6 + rng() * 6, h = 3.6 + rng() * 7.2;
    const x = side * (15 + rng() * 9);
    const base = pick(rng, pastels);
    colored.box(w, h, d, base, x, h / 2, z);
    colored.box(w + 0.3, 0.45, d + 0.3, 0x9a8f80, x, h + 0.2, z);              // parapet
    if (rng() < 0.6) colored.cyl(0.5, 0.5, 0.9, 8, 0x2b2b2b, x + w * 0.2, h + 0.7, z + d * 0.2); // water tank
    // windows on road-facing face
    const faceX = x - side * (w / 2 + 0.04);
    const rows = Math.floor((h - 1.6) / 1.7), cols = Math.max(1, Math.floor(w / 1.8));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (rng() < 0.78) winCol.box(0.1, 0.85, 1.05, 0x26324d, faceX, 2.1 + r * 1.7, z - w / 2 + 1.2 + c * 1.8);
    }
    // ground-floor shop
    if (rng() < 0.62) {
      const name = SHOP_NAMES[signIdx++ % SHOP_NAMES.length];
      const sw = Math.min(w - 0.8, 7);
      colored.box(w + 0.15, 2.7, d + 0.15, 0xe8e2d0, x, 1.35, z);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, Math.min(1.1, sw / 4.4)), new THREE.MeshLambertMaterial({ map: signTexture(name) }));
      sign.position.set(x - side * (w / 2 + 0.12), 3.05, z);
      sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      group.add(sign);
      if (rng() < 0.6) colored.box(1.15, 0.07, sw * 0.9, pick(rng, awnings), x - side * (w / 2 + 0.62), 2.45, z); // awning
    } else if (rng() < 0.4) {
      colored.box(0.08, 2.2, w - 2, 0x9aa5b1, x - side * (w / 2 + 0.02), 1.1, z); // shutter
    }
  }

  function addTrees(side, z) {
    const n = 1 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const x = side * (12.5 + rng() * 11), zz = z + rng() * 9 - 4.5;
      if (rng() < 0.3) { // palm
        const h = 3.6 + rng() * 2, tilt = (rng() - 0.5) * 0.3;
        colored.cyl(0.11, 0.17, h, 6, 0x8a6a45, x, h / 2, zz, 0, 0, tilt);
        const topY = h + 0.1;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          colored.sph(0.85, k % 2 ? 0x3f7d3a : 0x54944a, x + Math.cos(a) * 0.6, topY, zz + Math.sin(a) * 0.6, 1.7, 0.24, 0.8, -a);
        }
        colored.sph(0.12, 0x6b4f33, x, topY - 0.12, zz);
      } else {
        const h = 2.4 + rng() * 2.6, r = 1.1 + rng() * 0.9;
        colored.cyl(0.13, 0.19, h, 6, 0x6b4f33, x, h / 2, zz);
        colored.sph(r, 0x3f7d3a, x, h + 0.45, zz, 1, 0.92, 1);
        if (rng() < 0.7) colored.sph(r * 0.65, 0x54944a, x + r * 0.45, h + 0.9, zz - r * 0.3);
      }
    }
  }

  function addStall(side, z) { // tea / fruit stall
    const x = side * (11.8 + rng() * 1.5);
    for (const [dx, dz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]])
      colored.box(0.07, 1.9, 0.07, 0x8a5a33, x + dx, 0.95, z + dz);
    colored.box(2.1, 0.08, 1.7, 0x7f8a94, x, 1.95, z, 0, side * 0.06);
    colored.box(1.9, 0.85, 0.6, 0x9c6b3d, x, 0.75, z - side * 0.4);
    colored.box(1.6, 0.09, 0.45, 0xb98a55, x, 1.2, z - side * 0.4);
    if (rng() < 0.7) colored.box(0.5, 0.5, 0.5, 0xc9a227, x + side * 1.4, 0.25, z + 0.9); // crate
  }

  function addCow(side, z) {
    const x = side * (9.6 + rng() * 1.8);
    const flip = rng() < 0.5 ? 1 : -1;
    const white = rng() < 0.7 ? 0xe8e3da : 0xc9b8a0;
    colored.box(0.72, 0.62, 1.45, white, x, 0.92, z);
    for (const [dx, dz] of [[0.24, 0.5], [-0.24, 0.5], [0.24, -0.5], [-0.24, -0.5]])
      colored.box(0.11, 0.62, 0.11, white, x + dx, 0.31, z + dz);
    colored.box(0.4, 0.42, 0.42, white, x, 1.12, z + 0.92 * flip);
    colored.box(0.34, 0.16, 0.2, 0xd8b0a8, x, 0.92, z + 1.16 * flip);          // snout
    colored.cone(0.05, 0.18, 0x8a8378, x + 0.15, 1.4, z + 0.9 * flip);
    colored.cone(0.05, 0.18, 0x8a8378, x - 0.15, 1.4, z + 0.9 * flip);
    colored.box(0.05, 0.4, 0.05, white, x, 1.0, z - 0.78 * flip);              // tail
    colliders.push({ x, z, r: 1.05 });
  }

  function addBusStop(side, z) {
    const x = side * 12.2;
    colored.box(0.1, 2.4, 0.1, 0x53616c, x, 1.2, z - 1.3);
    colored.box(0.1, 2.4, 0.1, 0x53616c, x, 1.2, z + 1.3);
    colored.box(1.9, 0.1, 3.2, 0x2a6fdb, x, 2.5, z);
    colored.box(0.5, 0.08, 2.6, 0xb98a55, x - side * 0.55, 0.6, z);            // bench
    colored.box(0.06, 0.9, 2.6, 0xe8c832, x + side * 0.82, 1.35, z);           // ad panel
  }

  function addMilestone(side, z) {
    const x = side * 10.2;
    colored.box(0.34, 0.85, 0.14, 0xf2f2f2, x, 0.42, z);
    colored.box(0.4, 0.14, 0.2, 0xd23b2f, x, 0.9, z);
  }

  for (const side of [-1, 1]) {
    let z = 12;
    while (z > Z1 + 40) {
      z -= 15 + rng() * 15;
      const r = rng();
      if (r < 0.46) addBuilding(side, z);
      else if (r < 0.72) addTrees(side, z);
      else if (r < 0.82) addStall(side, z);
      else if (r < 0.9) addBuilding(side, z);
      else if (r < 0.965) addTrees(side, z);
      else addCow(side, z);
      if (rng() < 0.1) addCow(side, z - 8);
    }
    // street lights (staggered)
    for (let lz = -4 + (side > 0 ? 0 : 17); lz > Z1 + 30; lz -= 34) {
      const x = side * 9.3;
      colored.cyl(0.09, 0.12, 7, 6, 0x53616c, x, 3.5, lz);
      colored.box(2.0, 0.1, 0.1, 0x53616c, x - side * 1.0, 6.95, lz);
      lampCol.box(0.72, 0.16, 0.3, 0xfff2c8, x - side * 1.75, 6.84, lz);
      lamps.push({ x: x - side * 1.75, z: lz });
    }
    // parked vehicles on the shoulder (static hazard)
    for (let pz = -60; pz > Z1 + 60; pz -= 170 + rng() * 160) {
      const kind = rng() < 0.5 ? 'auto' : 'car';
      const v = buildVehicle(kind);
      v.g.position.set(side * 8.35, 0, pz);
      v.g.rotation.y = (rng() - 0.5) * 0.2 + (side > 0 ? Math.PI : 0);
      bakeGroup(colored, v.g, null);
      colliders.push({ x: side * 8.35, z: pz, r: v.circles[0].r + 0.35 });
    }
    if (rng() < 0.7) addBusStop(side, -40 - rng() * L);
    for (let mz = -200; mz > Z1; mz -= 400) addMilestone(side, mz + rng() * 40);
  }

  /* ---------- gates: checkpoints + finish + start ---------- */
  function addGate(z, kind) {
    for (const side of [-1, 1]) {
      colored.box(0.5, 5.7, 0.5, 0xf5f5f5, side * 8.1, 2.85, z);
      for (let y = 0.9; y < 5.4; y += 1.15) colored.box(0.54, 0.5, 0.54, 0xd23b2f, side * 8.1, y, z);
      colliders.push({ x: side * 8.1, z, r: 0.55 });
    }
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 1.5), new THREE.MeshLambertMaterial({ map: bannerTexture(kind), side: THREE.DoubleSide }));
    banner.position.set(0, 6.1, z);
    group.add(banner);
    // speed breaker
    colored.cyl(0.14, 0.14, 13.2, 10, 0xf2c230, 0, 0.1, z, Math.PI / 2);
    for (let x = -4.5; x <= 4.5; x += 3) colored.box(1.0, 0.06, 0.3, 0x222222, x, 0.235, z);
    if (kind !== 'start') { gates.push({ z, kind }); breakers.push(z); }
  }
  addGate(10, 'start');
  for (let k = 0; k < level.gates; k++) addGate(-L * (k + 1) / (level.gates + 1), 'checkpoint');
  addGate(-L, 'finish');

  /* ---------- coins ---------- */
  const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 16).rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshLambertMaterial({ color: 0xffc93c, emissive: 0xcc8a00, emissiveIntensity: 0.3 });
  function pushCoin(x, z) {
    if (gates.some(gt => Math.abs(z - gt.z) < 9)) return;
    if (coins.length >= 70) return;
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.position.set(x, 1.05, z);
    group.add(m);
    coins.push({ x, z, mesh: m, taken: false });
  }
  let cz = -45;
  while (cz > -(L - 20)) {
    const pat = rng(), lane = LANES[Math.floor(rng() * 4)];
    if (pat < 0.5) { for (let k = 0; k < 5; k++) pushCoin(lane, cz - k * 3.8); cz -= 19; }
    else if (pat < 0.8) {
      let l = Math.floor(rng() * 4);
      for (let k = 0; k < 6; k++) { pushCoin(LANES[l], cz - k * 4.2); if (k % 2) l = Math.min(3, Math.max(0, l + (rng() < 0.5 ? -1 : 1))); }
      cz -= 25;
    } else {
      const s = rng() < 0.5 ? -1 : 1;
      for (let k = 0; k < 4; k++) pushCoin(s * 8.6, cz - k * 4.5);
      cz -= 18;
    }
    cz -= 26 + rng() * 34;
  }

  /* ---------- hills + clouds ---------- */
  let hz = 60;
  while (hz > Z1 - 100) {
    hz -= 130 + rng() * 130;
    for (const side of [-1, 1]) {
      if (rng() < 0.75) {
        const x = side * (105 + rng() * 60), r = 28 + rng() * 32, h = 16 + rng() * 26;
        colored.cone(r, h, rng() < 0.5 ? 0x6f875f : 0x7c8a6a, x, h / 2 - 2, hz, 0, rng() * 3, 0);
      }
    }
  }
  let cloudMesh = null;
  if (tod !== 'night') {
    const cc = new GeoCollector();
    for (let i = 0; i < 9; i++) {
      const cx = (rng() - 0.5) * 240, cy = 44 + rng() * 22, czz = 30 - rng() * (L + 200);
      const n = 3 + Math.floor(rng() * 3);
      for (let k = 0; k < n; k++)
        cc.sph(3.2 + rng() * 3.4, 0xffffff, cx + (rng() - 0.5) * 9, cy, czz + (rng() - 0.5) * 7, 1, 0.55, 1);
    }
    cloudMesh = cc.build(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.92 }));
    cloudMesh.castShadow = false; cloudMesh.receiveShadow = false;
    group.add(cloudMesh);
  }

  /* ---------- finalize merged meshes ---------- */
  group.add(colored.build());
  const winMat = new THREE.MeshLambertMaterial({ color: 0x26324d, emissive: 0xffd98a, emissiveIntensity: 0 });
  group.add(winCol.build(winMat));
  const lampMat = new THREE.MeshLambertMaterial({ color: 0xfff2c8, emissive: 0xffdf9e, emissiveIntensity: 0 });
  group.add(lampCol.build(lampMat));

  scene.add(group);
  return { group, colliders, lamps, coins, gates, breakers, winMat, lampMat, cloudMesh };
}
