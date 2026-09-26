/* Omni Drive — game.js : engine, physics, traffic AI, game states, HUD */
'use strict';
(function () {
  /* ================= helpers ================= */
  const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  const approach = (v, t, r) => v < t ? Math.min(v + r, t) : Math.max(v - r, t);
  const $ = id => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ================= DOM ================= */
  const el = {
    hud: $('hud'), health: $('healthHearts'), level: $('levelNum'), coin: $('coinNum'), cp: $('cpNum'),
    speed: $('speedNum'), gearLabel: $('gearLabel'), gearHud: $('btnGearHud'),
    progressFill: $('progressFill'), progressVan: $('progressVan'),
    flash: $('flash'), toast: $('toast'), rotateHint: $('rotateHint'),
    screenStart: $('screenStart'), screenPause: $('screenPause'), screenOver: $('screenOver'), screenDone: $('screenDone'),
    bankNum: $('bankNum'), levelChips: $('levelChips'),
    btnStart: $('btnStart'), btnResume: $('btnResume'), btnRestartPause: $('btnRestartPause'), btnQuitPause: $('btnQuitPause'),
    btnRetry: $('btnRetry'), btnQuitOver: $('btnQuitOver'),
    btnNext: $('btnNext'), btnReplayDone: $('btnReplayDone'), btnQuitDone: $('btnQuitDone'),
    btnPause: $('btnPause'), btnMute: $('btnMute'), btnRestartHud: $('btnRestartHud'),
    pauseStats: $('pauseStats'), overReason: $('overReason'), overCoins: $('overCoins'),
    doneStats: $('doneStats'), doneCoins: $('doneCoins'), doneBest: $('doneBest')
  };
  const input = { left: false, right: false, accel: false, brake: false };

  /* ================= three.js core ================= */
  const canvas = $('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87c5eb);
  scene.fog = new THREE.Fog(0xcfe3ee, 70, 260);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.4, 420);
  camera.position.set(0, 4, 10);

  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a9a6a, 0.85); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.05);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -48; sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
  sun.shadow.camera.near = 5; sun.shadow.camera.far = 320;
  sun.shadow.bias = -0.0015;
  scene.add(sun); scene.add(sun.target);

  /* sky rig follows the player (stars, sun/moon discs) */
  const skyRig = new THREE.Group(); scene.add(skyRig);
  const stars = (() => {
    const n = 320, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.35, r = 380;
      pos[i * 3] = Math.cos(a) * Math.cos(e) * r;
      pos[i * 3 + 1] = Math.sin(e) * r;
      pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 });
    const p = new THREE.Points(g, m); p.visible = false; skyRig.add(p); return p;
  })();
  function skyDisc(color, r) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color, fog: false }));
    skyRig.add(m); return m;
  }
  const sunDisc = skyDisc(0xfff3b0, 17); const moonDisc = skyDisc(0xeef2ff, 12);
  const HALO = (() => {
    const t = canvasTex(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, 'rgba(255,244,200,0.85)'); gr.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, transparent: true, depthWrite: false }));
    s.scale.set(120, 120, 1); skyRig.add(s); return s;
  })();

  /* pooled street-lamp lights */
  const lampLights = [];
  for (let i = 0; i < 4; i++) {
    const pl = new THREE.PointLight(0xffc37a, 0, 26, 1.4);
    scene.add(pl); lampLights.push(pl);
  }

  /* player van */
  const van = buildVan();
  scene.add(van.g);

  /* ================= state ================= */
  let state = 'menu';           // menu | playing | paused | crashing | gameover | completing | done
  let levelIdx = 0;
  let world = null;
  let traffic = [];
  const trafficGroup = new THREE.Group(); scene.add(trafficGroup);

  const P = {                   // player
    x: -10.4, z: 4, h: 0.55, v: 0, steer: 0, gear: 1,
    health: 3, coins: 0, nextGate: 0, wheelRot: 0, prevZ: 2,
    invuln: 0, offroad: false, pitch: 0, wrongWayT: 0, breakerCd: 0
  };
  const CAM = { pos: new THREE.Vector3(0, 4, 10), look: new THREE.Vector3(), shake: 0 };
  let crashT = 0, crashSpin = 0, doneT = 0, elapsed = 0, lampTimer = 0, god = false;
  let wakeLock = null;
  function releaseWakeLock() { if (wakeLock) { try { wakeLock.release(); } catch (e) {} wakeLock = null; } }
  let unlocked = clamp(store.get('od.unlocked', 1), 1, LEVELS.length);
  let bank = store.get('od.bank', 0);

  /* ================= input ================= */
  function bindHold(node, name) {
    const set = (v, e) => { if (e && e.cancelable) e.preventDefault(); input[name] = v; node.classList.toggle('pressed', v); };
    node.addEventListener('pointerdown', e => { try { node.setPointerCapture(e.pointerId); } catch (err) {} set(true, e); if (name === 'accel' || name === 'brake') Sfx.init(); });
    node.addEventListener('pointerup', e => set(false, e));
    node.addEventListener('pointercancel', e => set(false, e));
    node.addEventListener('lostpointercapture', e => set(false, e));
    node.addEventListener('contextmenu', e => e.preventDefault());
  }
  bindHold($('btnLeft'), 'left');
  bindHold($('btnRight'), 'right');
  bindHold($('btnAccel'), 'accel');
  bindHold($('btnBrake'), 'brake');

  function toggleGear() {
    if (state !== 'playing') return;
    if (P.gear === 1) {
      if (Math.abs(P.v) > 1.2) { toast('Stop fully to go in reverse!'); return; }
      P.gear = -1; toast('🔄 REVERSE gear');
    } else { P.gear = 1; toast('▶ Drive'); }
    syncGearUI(); Sfx.click();
  }
  function syncGearUI() {
    const t = P.gear === 1 ? 'D' : 'R';
    el.gearLabel.textContent = t; el.gearHud.textContent = t;
    el.gearLabel.parentElement.classList.toggle('rev', P.gear === -1);
  }
  $('btnGear').addEventListener('pointerdown', e => { e.preventDefault(); toggleGear(); });
  el.gearHud.addEventListener('click', toggleGear);

  let hornCd = 0;
  function horn() {
    if (state !== 'playing' && state !== 'menu') return;
    if (hornCd > 0) return; hornCd = 0.45;
    Sfx.init(); Sfx.horn();
  }
  $('btnHorn').addEventListener('pointerdown', e => { e.preventDefault(); horn(); });

  el.btnPause.addEventListener('click', () => { if (state === 'playing') pauseGame(); });
  el.btnRestartHud.addEventListener('click', () => { if (state === 'playing' || state === 'paused') restartLevel(); });
  el.btnMute.addEventListener('click', () => {
    Sfx.init(); Sfx.setMuted(!Sfx.muted);
    el.btnMute.textContent = Sfx.muted ? '🔇' : '🔊';
    store.set('od.mute', Sfx.muted);
  });
  if (store.get('od.mute', false)) { /* applied after audio init */ el.btnMute.textContent = '🔇'; }

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': input.left = true; break;
      case 'ArrowRight': case 'KeyD': input.right = true; break;
      case 'ArrowUp': case 'KeyW': input.accel = true; Sfx.init(); break;
      case 'ArrowDown': case 'KeyS': input.brake = true; break;
      case 'KeyG': case 'ShiftLeft': toggleGear(); break;
      case 'Space': case 'KeyH': e.preventDefault(); horn(); break;
      case 'KeyP': case 'Escape': if (state === 'playing') pauseGame(); else if (state === 'paused') resumeGame(); break;
      case 'KeyR': if (state === 'playing' || state === 'paused' || state === 'gameover') restartLevel(); break;
      case 'Enter': if (state === 'menu') startLevel(levelIdx); else if (state === 'gameover') restartLevel(); else if (state === 'done') nextLevel(); break;
    }
  });
  window.addEventListener('keyup', e => {
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': input.left = false; break;
      case 'ArrowRight': case 'KeyD': input.right = false; break;
      case 'ArrowUp': case 'KeyW': input.accel = false; break;
      case 'ArrowDown': case 'KeyS': input.brake = false; break;
    }
  });

  /* ================= UI helpers ================= */
  let toastTimer = null;
  function toast(msg, ms) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), ms || 1500);
  }
  function flashDamage() {
    el.flash.classList.add('on');
    setTimeout(() => el.flash.classList.remove('on'), 190);
  }
  function showOnly(screen) {
    [el.screenStart, el.screenPause, el.screenOver, el.screenDone].forEach(s => s.classList.add('hidden'));
    if (screen) screen.classList.remove('hidden');
    el.hud.classList.toggle('hidden', !(screen === null && (state === 'playing')));
  }
  function buildChips() {
    el.levelChips.innerHTML = '';
    for (let i = 0; i < LEVELS.length; i++) {
      const b = document.createElement('button');
      b.className = 'chip' + (i + 1 > unlocked ? ' locked' : '') + (i === levelIdx ? ' sel' : '');
      b.textContent = i + 1 > unlocked ? '🔒' : String(i + 1);
      if (i + 1 <= unlocked) b.addEventListener('click', () => { levelIdx = i; buildChips(); buildLevel(i); setupMenuScene(); Sfx.click(); });
      el.levelChips.appendChild(b);
    }
    el.bankNum.textContent = bank;
  }

  /* ================= level build / dispose ================= */
  function disposeGroup(root) {
    root.traverse(o => {
      if (o.isMesh || o.isPoints || o.isSprite) {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      const m = o.material;
      if (m && m.map && m.map.userData && m.map.userData.own) m.map.dispose();
      }
    });
  }
  function buildLevel(i) {
    if (world) { scene.remove(world.group); disposeGroup(world.group); }
    trafficGroup.clear();
    traffic = [];
    const lv = LEVELS[i];
    world = buildWorldScene(scene, lv, TODS[lv.tod]);
    applyTOD(TODS[lv.tod]);
    spawnTraffic(i, lv);
  }
  function applyTOD(t) {
    scene.background.setHex(t.sky);
    scene.fog.color.setHex(t.fog);
    scene.fog.near = t.fogNear; scene.fog.far = t.fogFar;
    hemi.intensity = t.hemiI; hemi.color.setHex(t.hemiSky); hemi.groundColor.setHex(t.hemiGnd);
    sun.intensity = t.sunI; sun.color.setHex(t.sunC);
    sunBase.set(t.sunPos[0], t.sunPos[1], t.sunPos[2]);
    sunDisc.visible = t.disc === 'sun'; moonDisc.visible = t.disc === 'moon';
    HALO.visible = true;
    stars.visible = t.stars;
    if (world) {
      world.winMat.emissiveIntensity = t.winGlow;
      world.lampMat.emissiveIntensity = t.lamps;
    }
    HEADLAMP_MAT.emissiveIntensity = t.head ? 1.2 : 0.08;
    TRAFFIC_HEAD_MAT.emissiveIntensity = t.head ? 1.1 : 0.08;
    TRAFFIC_TAIL_MAT.emissiveIntensity = t.head ? 0.55 : 0.08;
    van.spots.forEach(s => s.intensity = t.head ? 2.2 : 0);
    lampBaseI = t.lamps * 0.95;
  }
  const sunBase = new THREE.Vector3(70, 95, 35);
  let lampBaseI = 0;

  /* ================= traffic ================= */
  function spawnTraffic(i, lv) {
    const rng = rngFactory(0xbeef + i * 31);
    const sameSpd = 5.5 + i * 0.32, oncSpd = 7.5 + i * 0.4;
    lv.mix.forEach((kind, idx) => {
      const b = buildVehicle(kind);
      const dir = idx % 5 < 3 ? 'same' : 'onc';
      const lane = dir === 'same' ? LANES[idx % 2] : LANES[2 + (idx % 2)];
      const v = {
        b, kind, dir, lane,
        x: lane, z: 0, speed: 0,
        baseSpeed: (dir === 'same' ? sameSpd : oncSpd) + rng() * 2.2,
        circles: b.circles, wheels: b.wheels,
        wob: rng() * 6.28
      };
      // find non-overlapping start z
      let tries = 0;
      do {
        v.z = dir === 'same' ? -(20 + rng() * (lv.dist + 20)) : -(45 + rng() * (lv.dist + 60));
        tries++;
      } while (tries < 12 && traffic.some(o => o.dir === dir && o.lane === lane && Math.abs(o.z - v.z) < 24));
      v.speed = v.baseSpeed;
      trafficGroup.add(b.g);
      traffic.push(v);
    });
  }
  function updateTraffic(dt) {
    const lv = LEVELS[levelIdx];
    for (const v of traffic) {
      // follow logic (same-direction)
      if (v.dir === 'same') {
        let limited = false;
        for (const o of traffic) {
          if (o === v || o.dir !== 'same' || o.lane !== v.lane) continue;
          const gap = v.z - o.z;                    // o ahead (smaller z)
          if (gap > 0 && gap < 16) { v.speed = Math.min(v.speed, o.speed); limited = true; if (gap < 7) v.speed = Math.max(2, o.speed * 0.85); }
        }
        // don't rear-end the player
        if (state === 'playing' && Math.abs(P.x - v.x) < 1.9 && v.z > P.z) {
          const gap = v.z - P.z;
          if (gap < 18) { v.speed = Math.min(v.speed, Math.max(2, Math.abs(P.v) * 0.9)); limited = true; }
        }
        if (!limited) v.speed = Math.min(v.baseSpeed, v.speed + 1.6 * dt);
        v.z -= v.speed * dt;
        if (v.z > P.z + 30 && v.z < lv.dist + 9999) { v.z = P.z - (130 + Math.random() * 170); v.speed = v.baseSpeed; }
      } else {
        v.z += v.speed * dt;
        if (v.z > P.z + 40) { v.z = P.z - (190 + Math.random() * 230); }
      }
      v.x = v.lane + Math.sin(elapsed * 0.7 + v.wob) * 0.14;
      // respawned past level end? hold back
      if (v.z < -(lv.dist + 120)) v.z = -(lv.dist + 120) + Math.random() * 20;
      // sync mesh
      v.b.g.position.set(v.x, 0, v.z);
      v.b.g.rotation.y = v.dir === 'same' ? 0 : Math.PI;
      const spin = v.speed * dt / 0.32 * (v.dir === 'onc' ? -1 : 1);
      for (const w of v.wheels) w.rotation.x += spin;
    }
  }

  /* ================= player physics ================= */
  function updatePlayer(dt) {
    const driveable = (state === 'playing');
    const steerTarget = driveable ? ((input.left ? 1 : 0) - (input.right ? 1 : 0)) : 0;
    P.steer = approach(P.steer, steerTarget, dt * 6.5);

    const throttle = driveable && input.accel;
    const braking = driveable && input.brake;
    let a = 0;
    if (throttle) {
      if (P.gear > 0) { if (P.v < 26) a += Math.max(2.2, 10 * (1 - P.v / 26)); }
      else { if (P.v > -5.5) a -= Math.max(1.8, 5.2 * (1 + P.v / 5.5)); }
    }
    if (braking) {
      const s = Math.sign(P.v);
      a -= s * 13.5;
    }
    P.v += a * dt;
    // drag + rolling resistance
    const dragA = 0.45 * Math.sign(P.v) + 0.006 * P.v * Math.abs(P.v);
    const nv = P.v - dragA * dt;
    P.v = (!throttle && !braking && Math.sign(nv) !== Math.sign(P.v)) ? 0 : nv;
    // off-road drag
    P.offroad = Math.abs(P.x) > ROAD_HALF + 0.2;
    if (P.offroad && Math.abs(P.v) > 6.5) P.v = approach(P.v, 6.5 * Math.sign(P.v), dt * 9);

    // steering
    const sgn = P.v >= 0 ? 1 : -1;
    const sf = Math.min(1, Math.abs(P.v) / 3) / (1 + Math.abs(P.v) * 0.075);
    P.h += P.steer * 1.45 * sf * sgn * dt;

    // integrate
    P.x += -Math.sin(P.h) * P.v * dt;
    P.z += -Math.cos(P.h) * P.v * dt;

    // bounds
    const BX = 11;
    if (P.x > BX) { P.x = BX; P.v *= 0.985; }
    if (P.x < -BX) { P.x = -BX; P.v *= 0.985; }
    if (P.z > 20) { P.z = 20; if (P.v > 0) P.v = 0; }
    const zMin = -(LEVELS[levelIdx].dist + 40);
    if (P.z < zMin) { P.z = zMin; if (P.v < 0) P.v = 0; }

    if (P.invuln > 0) P.invuln -= dt;
    if (P.breakerCd > 0) P.breakerCd -= dt;
  }
  function syncVan(dt) {
    van.g.position.set(P.x, 0, P.z);
    van.g.rotation.y = P.h;
    P.wheelRot += P.v * dt / 0.3;
    for (const w of van.wheels) w.rotation.x = P.wheelRot;
    for (const pv of van.pivots) pv.rotation.y = P.steer * 0.42;
    const sf = Math.min(1, Math.abs(P.v) / 10);
    van.body.rotation.z = -P.steer * 0.05 * sf;
    const pitchT = clamp((input.accel ? 0.02 : 0) - (input.brake ? 0.028 : 0), -0.03, 0.03) * sf;
    P.pitch = approach(P.pitch, pitchT, dt * 0.25);
    van.body.rotation.x = P.pitch + (P.offroad && Math.abs(P.v) > 2 ? Math.sin(elapsed * 34) * 0.012 : 0);
    van.body.position.y = (P.offroad && Math.abs(P.v) > 2 ? Math.sin(elapsed * 40) * 0.025 : 0);
    VAN_TAIL_MAT.emissiveIntensity = input.brake && state === 'playing' ? 1.2 : (TODS[LEVELS[levelIdx].tod].head ? 0.55 : 0.08);
  }

  /* ================= collisions ================= */
  function playerCircles() {
    const fx = -Math.sin(P.h), fz = -Math.cos(P.h);
    return [
      { x: P.x + fx * 0.92, z: P.z + fz * 0.92, r: 0.88 },
      { x: P.x - fx * 0.92, z: P.z - fz * 0.92, r: 0.88 }
    ];
  }
  function collide(dt) {
    if (state !== 'playing') return;
    const pc = playerCircles();

    // ---- traffic ----
    for (const v of traffic) {
      let nearest = 1e9, nx = 0, nz = 0, nr = 0;
      for (const c of v.circles) {
        const vx = v.x, vz = v.z + (v.dir === 'same' ? c.oz : -c.oz);
        for (const p of pc) {
          const dx = p.x - vx, dz = p.z - vz, rr = p.r + c.r - 0.14;
          const d2 = dx * dx + dz * dz;
          if (d2 < rr * rr && d2 < nearest * nearest) {
            const d = Math.max(0.01, Math.sqrt(d2));
            nearest = d; nx = dx / d; nz = dz / d; nr = rr;
          }
        }
      }
      if (nearest < nr + 0.001) {
        const pvz = -P.v * Math.cos(P.h);
        const vvz = v.dir === 'same' ? -v.speed : v.speed;
        const severity = Math.abs(pvz - vvz) + Math.abs(P.v * Math.sin(P.h));
        if (severity > 3.2 && P.invuln <= 0 && !god) {
          P.health--; P.invuln = 1.7;
          P.v *= -0.45;
          CAM.shake = 1.0; flashDamage(); Sfx.dent();
          toast(P.health > 0 ? '💥 Crash! ' + P.health + ' ❤️ left' : '💥 Van wrecked!');
          if (P.health <= 0) { doCrash('wreck'); return; }
        }
        // soft bump: push out and lose speed
        P.x += nx * (nr - nearest + 0.02);
        P.z += nz * (nr - nearest + 0.02);
        P.v *= -0.28;
        v.speed *= 0.92;
        P.invuln = Math.max(P.invuln, 0.4);
        CAM.shake = Math.max(CAM.shake, 0.25);
      }
    }

    // ---- static colliders ----
    if (world) for (const c of world.colliders) {
      if (Math.abs(c.z - P.z) > 14) continue;
      for (const p of pc) {
        const dx = p.x - c.x, dz = p.z - c.z, rr = p.r + c.r - 0.06;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr) {
          const d = Math.max(0.01, Math.sqrt(d2));
          const ux = dx / d, uz = dz / d;
          if (Math.abs(P.v) > 4.6 && P.invuln <= 0 && !god) {
            P.health--; P.invuln = 1.3; P.v *= -0.38;
            CAM.shake = 0.8; flashDamage(); Sfx.dent();
            toast(P.health > 0 ? '💥 Ouch! Van damaged (' + P.health + ' ❤️ left)' : '💥 Van wrecked!');
            if (P.health <= 0) { doCrash('wreck'); return; }
          } else {
            P.x += ux * (rr - d + 0.02);
            P.z += uz * (rr - d + 0.02);
            P.v *= 0.25;
          }
        }
      }
    }
  }
  function doCrash(reason) {
    state = 'crashing'; crashT = 1.15;
    crashSpin = Math.random() < 0.5 ? -1 : 1;
    CAM.shake = 1.2;
    Sfx.crash();
    flashDamage();
    input.accel = input.brake = input.left = input.right = false;
    doCrash.reason = reason;
  }

  /* ================= coins / gates ================= */
  function updatePickups(dt) {
    // coins
    for (const c of world.coins) {
      if (!c.taken) {
        c.mesh.rotation.y += dt * 2.8;
        c.mesh.position.y = 1.05 + Math.sin(elapsed * 2.4 + c.x) * 0.09;
        if (state === 'playing') {
          const dx = c.x - P.x, dz = c.z - P.z;
          if (dx * dx + dz * dz < 1.75 * 1.75) {
            c.taken = true; c.mesh.visible = false;
            P.coins++; Sfx.coin();
            el.coin.classList.remove('bump'); void el.coin.offsetWidth; el.coin.classList.add('bump');
          }
        }
      }
    }
    // gates + breakers
    for (const g of world.gates) {
      if (P.prevZ > g.z && P.z <= g.z) {
        if (g.kind === 'finish') { levelComplete(); return; }
        if (P.nextGate === world.gates.indexOf(g)) {
          P.nextGate++;
          P.coins += 5;
          Sfx.checkpoint();
          const isLast = P.nextGate === world.gates.length - 1;
          toast((isLast ? '🚀 FINAL STRETCH! ' : '✅ CHECKPOINT! ') + ' +5🪙  (' + P.nextGate + '/' + (world.gates.length - 1) + ')');
        }
      }
    }
    if (P.breakerCd <= 0) {
      for (const bz of world.breakers) {
        if (P.prevZ > bz && P.z <= bz && Math.abs(P.x) < 8.5) {
          if (Math.abs(P.v) > 9) {
            P.v *= 0.84; CAM.shake = 0.4; Sfx.breaker(); toast('⚠ SPEED BREAKER!');
          }
          P.breakerCd = 0.6;
          break;
        }
      }
    }
    // wrong way
    if (state === 'playing' && P.v > 2 && -Math.cos(P.h) > 0) { // moving +Z
      P.wrongWayT -= dt;
      if (P.wrongWayT <= 0) { toast('↩ WRONG WAY — turn around!'); P.wrongWayT = 5; }
    } else P.wrongWayT = 1.5;
    P.prevZ = P.z;
  }

  /* ================= lamp light pooling ================= */
  function updateLamps() {
    if (!world) return;
    const t = TODS[LEVELS[levelIdx].tod];
    const ahead = world.lamps
      .filter(l => l.z < P.z + 14 && l.z > P.z - 150)
      .sort((a, b) => a.z - b.z)
      .slice(0, lampLights.length);
    lampLights.forEach((pl, i) => {
      const l = ahead[i];
      if (l) { pl.position.set(l.x, 6.6, l.z); pl.intensity = lampBaseI; }
      else pl.intensity = 0;
    });
  }

  /* ================= camera ================= */
  const camTgt = new THREE.Vector3();
  function updateCamera(dt) {
    if (state === 'menu') {
      const sway = Math.sin(elapsed * 0.24) * 1.6;
      camTgt.set(P.x + 2.6 + sway, 2.7 + Math.sin(elapsed * 0.17) * 0.3, P.z + 7.2);
      CAM.pos.lerp(camTgt, 1 - Math.exp(-2.6 * dt));
      CAM.look.set(P.x, 1.25, P.z - 5);
    } else {
      const back = 7.4 + Math.abs(P.v) * 0.14;
      const h = 3.15 + Math.abs(P.v) * 0.035;
      camTgt.set(P.x + Math.sin(P.h) * back, h, P.z + Math.cos(P.h) * back);
      CAM.pos.lerp(camTgt, 1 - Math.exp(-5.2 * dt));
      CAM.look.set(P.x - Math.sin(P.h) * 7.5, 1.5, P.z - Math.cos(P.h) * 7.5);
    }
    camera.position.copy(CAM.pos);
    if (CAM.shake > 0.002) {
      camera.position.x += (Math.random() - 0.5) * CAM.shake;
      camera.position.y += (Math.random() - 0.5) * CAM.shake * 0.6;
      camera.position.z += (Math.random() - 0.5) * CAM.shake;
      CAM.shake *= Math.exp(-4.2 * dt);
    }
    camera.lookAt(CAM.look);
    // speed FOV
    const fovT = 62 + Math.min(10, Math.abs(P.v) * 0.4);
    if (Math.abs(camera.fov - fovT) > 0.15) { camera.fov += (fovT - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
    // sky rig + sun follow
    skyRig.position.set(P.x, 0, P.z);
    sun.position.set(P.x + sunBase.x, sunBase.y, P.z + sunBase.z);
    sun.target.position.set(P.x, 0, P.z);
    sunDisc.position.set(sunBase.x * 1.7, sunBase.y * 1.6 + 20, sunBase.z * 1.7 - 120);
    HALO.position.copy(sunDisc.position);
    moonDisc.position.set(-170, 160, -250);
  }

  /* ================= HUD ================= */
  let hudT = 0;
  function updateHUD(dt) {
    const pct = clamp(-P.z / LEVELS[levelIdx].dist * 100, 0, 100);
    el.progressFill.style.width = pct + '%';
    el.progressVan.style.left = pct + '%';
    hudT -= dt;
    if (hudT > 0) return;
    hudT = 0.12;
    el.speed.textContent = Math.round(Math.abs(P.v) * 3.6);
    el.coin.textContent = P.coins;
    const gc = world ? world.gates.length - 1 : 0;
    el.cp.textContent = Math.min(P.nextGate, gc) + '/' + gc;
    el.level.textContent = (levelIdx + 1) + '/' + LEVELS.length;
    el.health.textContent = P.health >= 3 ? '❤️❤️❤️' : P.health === 2 ? '❤️❤️💔' : P.health === 1 ? '❤️💔💔' : '💔💔💔';
  }

  /* ================= game flow ================= */
  function setupMenuScene() {
    P.x = -10.4; P.z = 4; P.h = 0.55; P.v = 0; P.gear = 1;
    syncGearUI();
    state = 'menu';
    showOnly(null); el.hud.classList.add('hidden');
    el.screenStart.classList.remove('hidden');
  }
  function startLevel(i) {
    levelIdx = i;
    buildLevel(i);
    P.x = LANES[1]; P.z = 17; P.h = 0; P.v = 0; P.steer = 0; P.gear = 1;
    P.health = 3; P.coins = 0; P.nextGate = 0; P.prevZ = 17; P.invuln = 1; P.wrongWayT = 2; P.breakerCd = 0;
    CAM.pos.set(P.x, 4, 10); CAM.shake = 0;
    syncGearUI();
    state = 'playing';
    showOnly(null); el.hud.classList.remove('hidden');
    if (window.matchMedia && window.matchMedia('(orientation: portrait)').matches && 'ontouchstart' in window) {
      el.rotateHint.classList.remove('hidden');
      setTimeout(() => el.rotateHint.classList.add('hidden'), 3200);
    }
    if (navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request('screen').then(wl => { wakeLock = wl; }).catch(() => {});
    }
    Sfx.init(); Sfx.startEngine();
    if (store.get('od.mute', false)) Sfx.setMuted(true);
    toast('🚐 ' + LEVELS[i].name + ' — GO! Collect 🪙, follow the road to 🏁', 2600);
    buildChips();
  }
  function restartLevel() { Sfx.click(); startLevel(levelIdx); }
  function nextLevel() {
    if (levelIdx + 1 < LEVELS.length) startLevel(levelIdx + 1);
    else { levelIdx = 0; setupMenuScene(); buildChips(); }
  }
  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    el.pauseStats.innerHTML = '🪙 ' + P.coins + ' &nbsp;·&nbsp; 🏁 ' + Math.min(P.nextGate, world.gates.length - 1) + '/' + (world.gates.length - 1) + ' &nbsp;·&nbsp; LVL ' + (levelIdx + 1);
    el.screenPause.classList.remove('hidden');
  }
  function resumeGame() {
    if (state !== 'paused') return;
    state = 'playing';
    el.screenPause.classList.add('hidden');
    Sfx.init();
  }
  function quitToMenu() {
    state = 'menu';
    releaseWakeLock();
    Sfx.stopEngine();
    buildLevel(levelIdx);
    setupMenuScene();
    buildChips();
  }
  function gameOver() {
    state = 'gameover';
    releaseWakeLock();
    Sfx.stopEngine();
    el.overCoins.textContent = P.coins;
    el.overReason.textContent = doCrash.reason === 'wreck'
      ? 'Your van took too many hits out there…'
      : 'Traffic won this round. Honk first next time!';
    el.screenOver.classList.remove('hidden');
    el.hud.classList.add('hidden');
  }
  function levelComplete() {
    state = 'completing'; doneT = 1.15;
    Sfx.complete();
  }
  function showDone() {
    state = 'done';
    releaseWakeLock();
    Sfx.stopEngine();
    const last = levelIdx === LEVELS.length - 1;
    unlocked = clamp(Math.max(unlocked, levelIdx + 2), 1, LEVELS.length);
    store.set('od.unlocked', unlocked);
    bank += P.coins; store.set('od.bank', bank);
    const key = 'od.best.' + levelIdx;
    const best = Math.max(store.get(key, 0), P.coins);
    store.set(key, best);
    el.doneCoins.textContent = P.coins;
    el.doneBest.textContent = '· best ' + best;
    el.doneStats.innerHTML = (last ? '🏁 You finished ALL 10 levels — Omni legend! ' : 'Level ' + (levelIdx + 1) + ' · ' + LEVELS[levelIdx].name) + '<br>🪙 Bank total: <b>' + bank + '</b>';
    $('btnNext').textContent = last ? '🏁 BACK TO GARAGE' : 'NEXT LEVEL ➜';
    el.screenDone.classList.remove('hidden');
    el.hud.classList.add('hidden');
    buildChips();
  }

  el.btnStart.addEventListener('click', () => { Sfx.init(); Sfx.click(); startLevel(levelIdx); });
  el.btnResume.addEventListener('click', () => { Sfx.click(); resumeGame(); });
  el.btnRestartPause.addEventListener('click', restartLevel);
  el.btnQuitPause.addEventListener('click', quitToMenu);
  el.btnRetry.addEventListener('click', restartLevel);
  el.btnQuitOver.addEventListener('click', quitToMenu);
  el.btnNext.addEventListener('click', () => { Sfx.click(); nextLevel(); });
  el.btnReplayDone.addEventListener('click', restartLevel);
  el.btnQuitDone.addEventListener('click', quitToMenu);

  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'playing') pauseGame(); });

  /* ================= main loop ================= */
  let lastT = 0;
  const timeScale = new URLSearchParams(location.search).has('autotest') ? 5 : 1;
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = clamp((t - lastT) / 1000 || 0.016, 0.001, 0.05);
    lastT = t;
    elapsed += dt;
    if (hornCd > 0) hornCd -= dt;

    const steps = (state === 'playing' || state === 'menu') ? timeScale : 1;
    for (let si = 0; si < steps; si++) {
      if (state === 'playing' || state === 'menu') {
        updatePlayer(dt);
        updateTraffic(dt);
        if (world) updatePickups(dt);
      } else break;
    }
    if (state === 'crashing') {
      crashT -= dt;
      P.v *= Math.max(0, 1 - 2.4 * dt);
      P.x += -Math.sin(P.h) * P.v * dt;
      P.z += -Math.cos(P.h) * P.v * dt;
      van.g.rotation.y = P.h + crashSpin * (1.15 - crashT) * 3.2;
      if (crashT <= 0) gameOver();
    } else if (state === 'completing') {
      doneT -= dt;
      P.v *= Math.max(0, 1 - 1.8 * dt);
      P.x += -Math.sin(P.h) * P.v * dt;
      P.z += -Math.cos(P.h) * P.v * dt;
      if (doneT <= 0) showDone();
    }

    if (state !== 'paused') {
      syncVan(dt);
      updateCamera(dt);
      if (world) updateLamps();
      updateHUD(dt);
    }
    Sfx.updateEngine(P.v, input.accel && state === 'playing', state === 'playing');
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ================= boot ================= */
  buildChips();
  buildLevel(clamp(unlocked - 1, 0, LEVELS.length - 1));
  levelIdx = clamp(unlocked - 1, 0, LEVELS.length - 1);
  setupMenuScene();
  buildChips();
  requestAnimationFrame(tick);

  /* debug handle (used by smoke tests; harmless in production) */
  window.OD = { get P() { return P; }, get state() { return state; }, get levelIdx() { return levelIdx; }, get traffic() { return traffic; }, toast };

  /* ================= autotest hook (?autotest=1) ================= */
  if (new URLSearchParams(location.search).has('autotest')) {
    window.__odErrors = [];
    window.addEventListener('error', e => window.__odErrors.push(String(e.message || e)));
    god = true;
    setTimeout(() => {
      startLevel(0);
      input.accel = true;
      window.__odLog = [];
      OD.doCrash = doCrash; OD.startLevel = startLevel;
      const MYLANES = [-5.25, -1.75];
      (function aiLoop() {
        requestAnimationFrame(aiLoop);
        if (state !== 'playing') { input.accel = input.brake = input.left = input.right = false; return; }
        if (-Math.cos(P.h) > 0.25) {           // facing sideways/backward: stop, realign
          input.accel = false; input.brake = true;
          if (Math.abs(P.v) < 0.6) { P.h = 0; P.steer = 0; input.brake = false; }
          return;
        }
        // pick safest left-side lane
        let nearestBlock = 1e9;
        for (const v of OD.traffic) {
          if (v.dir !== 'same') continue;
          const dz = P.z - v.z;
          if (dz > 1 && dz < 42 && Math.abs(v.x - P.x) < 2.3) nearestBlock = Math.min(nearestBlock, dz);
        }
        let targetX = null;
        if (nearestBlock < 1e9) {
          const cur = Math.abs(P.x - MYLANES[0]) < Math.abs(P.x - MYLANES[1]) ? MYLANES[0] : MYLANES[1];
          let best = null, bestScore = -1e9;
          for (const lx of MYLANES) {
            let minDz = 1e9;
            for (const v of OD.traffic) {
              if (v.dir !== 'same') continue;
              const dz = P.z - v.z;
              if (dz > -2 && dz < 46 && Math.abs(v.x - lx) < 2.2) minDz = Math.min(minDz, dz);
            }
            const score = minDz + (lx === cur ? 8 : 0);
            if (score > bestScore) { bestScore = score; best = lx; }
          }
          targetX = best;
        }
        const tx = targetX === null ? clamp(P.x, -5.25, -1.75) : targetX;
        const err = tx - P.x;
        input.left = err < -0.6; input.right = err > 0.6;
        input.accel = nearestBlock > 12;
        input.brake = nearestBlock < 7;
      })();
      let n = 0;
      let iv = setInterval(() => {
        n++;
        window.__odLog.push({ t: n, z: +P.z.toFixed(1), x: +P.x.toFixed(1), v: +P.v.toFixed(1), coins: P.coins, cp: P.nextGate, hp: P.health, state });
        if (state !== 'playing' && iv) { clearInterval(iv); iv = null; }
      }, 800);
      setTimeout(() => {
        if (iv) clearInterval(iv);
        console.log('TEST_JSON:' + JSON.stringify({
          log: window.__odLog, errors: window.__odErrors, finalState: state,
          coins: P.coins, cp: P.nextGate, z: +P.z.toFixed(1), health: P.health
        }));
      }, 42000);
    }, 500);
  }
})();

