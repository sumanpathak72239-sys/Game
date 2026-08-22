(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const TAU = Math.PI * 2;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, amount) => a + (b - a) * amount;
  const pad = (number, size = 2) => String(Math.floor(number)).padStart(size, "0");
  const safeJson = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const saveJson = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* private mode */ }
  };
  const hexToRgb = (hex) => {
    const clean = hex.replace("#", "");
    const value = parseInt(clean.length === 3 ? clean.split("").map((x) => x + x).join("") : clean, 16);
    return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
  };
  const shade = (hex, amount) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgb(${clamp(r + amount, 0, 255)},${clamp(g + amount, 0, 255)},${clamp(b + amount, 0, 255)})`;
  };
  const rgba = (hex, alpha) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  };
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds <= 0) return "--:--.---";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const millis = Math.floor((seconds % 1) * 1000);
    return `${pad(minutes)}:${pad(secs)}.${pad(millis, 3)}`;
  };

  const maps = [
    {
      id: "metro", name: "Metro Pulse", display: ["METRO", "PULSE"], region: "TOKYO // NIGHT", category: "city",
      description: "Thread the neon arteries of a city that never slows down.", length: "4.8 KM", weather: "CLEAR", surface: "ASPHALT", gripLabel: "HIGH", grip: 1.02, difficulty: 3,
      width: 2400, height: 1900, roadWidth: 176, seed: 117, environment: "city",
      terrain: "#101720", terrain2: "#17212a", road: "#292e35", edge: "#0b0f14", line: "#93b9c1", accent: "#42edff",
      route: [[380, 520], [770, 260], [1330, 270], [1900, 430], [2130, 830], [1930, 1360], [1480, 1600], [920, 1540], [420, 1310], [260, 910]]
    },
    {
      id: "desert", name: "Redline Desert", display: ["REDLINE", "DESERT"], region: "MOJAVE // SUNSET", category: "nature",
      description: "Flat-out speed, rolling dunes and a horizon painted in fire.", length: "6.2 KM", weather: "DUST", surface: "HOT TARMAC", gripLabel: "MEDIUM", grip: .9, difficulty: 2,
      width: 2500, height: 1900, roadWidth: 188, seed: 228, environment: "desert",
      terrain: "#7c4628", terrain2: "#9b6033", road: "#342f2d", edge: "#562e20", line: "#e9c998", accent: "#ff8d3a",
      route: [[300, 920], [500, 410], [990, 220], [1530, 310], [2140, 610], [2260, 1040], [1940, 1500], [1390, 1660], [800, 1500], [430, 1250]]
    },
    {
      id: "alpine", name: "Alpine Ascent", display: ["ALPINE", "ASCENT"], region: "SWISS ALPS // DAWN", category: "nature",
      description: "Precision switchbacks climb through pine forest and thin mountain air.", length: "5.6 KM", weather: "SNOWFALL", surface: "COLD ASPHALT", gripLabel: "MEDIUM", grip: .82, difficulty: 4,
      width: 2200, height: 2100, roadWidth: 154, seed: 339, environment: "alpine",
      terrain: "#31443f", terrain2: "#d6dedb", road: "#3d4244", edge: "#e6ece9", line: "#c9cfcb", accent: "#dfff2f",
      route: [[380, 1750], [270, 1350], [610, 1110], [430, 780], [700, 430], [1110, 260], [1640, 380], [1900, 760], [1670, 1030], [1900, 1370], [1580, 1740], [990, 1850]]
    },
    {
      id: "coast", name: "Pacific Coast", display: ["PACIFIC", "COAST"], region: "CALIFORNIA // GOLDEN HOUR", category: "nature",
      description: "Sweep along cliffside curves with the ocean breaking below.", length: "7.1 KM", weather: "SUNSET", surface: "ASPHALT", gripLabel: "HIGH", grip: .97, difficulty: 3,
      width: 2500, height: 1900, roadWidth: 172, seed: 440, environment: "coast",
      terrain: "#224a47", terrain2: "#166879", road: "#3b3d3e", edge: "#b78b55", line: "#e5dcb8", accent: "#ffd35a",
      route: [[330, 1450], [270, 990], [470, 570], [850, 330], [1210, 450], [1530, 260], [2050, 390], [2230, 830], [2030, 1200], [2130, 1530], [1590, 1660], [1000, 1530]]
    },
    {
      id: "sakura", name: "Sakura Sprint", display: ["SAKURA", "SPRINT"], region: "KYOTO // SPRING", category: "city",
      description: "Race temple roads beneath a storm of luminous cherry blossoms.", length: "4.3 KM", weather: "BLOOM", surface: "ASPHALT", gripLabel: "HIGH", grip: 1, difficulty: 2,
      width: 2200, height: 1850, roadWidth: 164, seed: 551, environment: "sakura",
      terrain: "#263a34", terrain2: "#704d62", road: "#34363a", edge: "#34272f", line: "#f4d6dc", accent: "#ff8fbd",
      route: [[360, 420], [890, 250], [1480, 320], [1870, 630], [1730, 950], [1940, 1290], [1510, 1580], [970, 1470], [580, 1620], [270, 1270], [450, 930]]
    },
    {
      id: "arctic", name: "Arctic Zero", display: ["ARCTIC", "ZERO"], region: "SVALBARD // WHITEOUT", category: "extreme",
      description: "Master low-grip ice while the blizzard erases every reference point.", length: "5.2 KM", weather: "BLIZZARD", surface: "PACKED ICE", gripLabel: "LOW", grip: .56, difficulty: 5,
      width: 2300, height: 1900, roadWidth: 184, seed: 662, environment: "arctic",
      terrain: "#b8cbd1", terrain2: "#e5eff0", road: "#889da3", edge: "#dcebed", line: "#effdff", accent: "#79eaff",
      route: [[350, 940], [520, 460], [1030, 230], [1550, 320], [2040, 690], [1900, 1040], [2100, 1370], [1620, 1630], [1120, 1480], [650, 1660], [280, 1330]]
    },
    {
      id: "canyon", name: "Canyon Rush", display: ["CANYON", "RUSH"], region: "ARIZONA // MIDDAY", category: "nature",
      description: "Dive between red-rock walls where every late brake has a price.", length: "6.7 KM", weather: "DRY", surface: "COARSE TARMAC", gripLabel: "HIGH", grip: 1.04, difficulty: 4,
      width: 2400, height: 2000, roadWidth: 158, seed: 773, environment: "canyon",
      terrain: "#773b29", terrain2: "#a65b38", road: "#3e3531", edge: "#52271f", line: "#e1bd83", accent: "#ff653c",
      route: [[300, 510], [790, 250], [1230, 430], [1680, 270], [2100, 610], [1830, 910], [2070, 1240], [1770, 1680], [1290, 1480], [850, 1750], [470, 1390], [620, 980], [270, 790]]
    },
    {
      id: "storm", name: "Storm District", display: ["STORM", "DISTRICT"], region: "LONDON // 02:13", category: "city",
      description: "Hydroplane through rain-soaked streets under electric skies.", length: "5.0 KM", weather: "HEAVY RAIN", surface: "WET ASPHALT", gripLabel: "LOW", grip: .69, difficulty: 4,
      width: 2350, height: 1900, roadWidth: 178, seed: 884, environment: "storm",
      terrain: "#11191c", terrain2: "#24333a", road: "#242c31", edge: "#091014", line: "#9caeae", accent: "#a775ff",
      route: [[380, 1450], [280, 980], [430, 450], [940, 270], [1430, 410], [1970, 320], [2110, 780], [1880, 1100], [2050, 1460], [1540, 1640], [1050, 1460], [650, 1660]]
    },
    {
      id: "magma", name: "Magma Circuit", display: ["MAGMA", "CIRCUIT"], region: "VOLCANIC RIFT // RED ZONE", category: "extreme",
      description: "A technical circuit suspended above a living river of magma.", length: "5.9 KM", weather: "ASHFALL", surface: "VOLCANIC TAR", gripLabel: "MEDIUM", grip: .88, difficulty: 5,
      width: 2300, height: 1950, roadWidth: 160, seed: 995, environment: "volcano",
      terrain: "#221b1a", terrain2: "#4d1c13", road: "#312e2d", edge: "#130d0c", line: "#af8b79", accent: "#ff4c1e",
      route: [[390, 450], [960, 240], [1430, 370], [1940, 280], [2090, 700], [1730, 900], [2030, 1260], [1700, 1650], [1190, 1430], [690, 1660], [280, 1290], [530, 930], [290, 700]]
    },
    {
      id: "lunar", name: "Lunar Outpost", display: ["LUNAR", "OUTPOST"], region: "MARE IMBRIUM // 2086", category: "nature",
      description: "Low gravity, endless stars and a racing line carved into moon dust.", length: "8.4 KM", weather: "VACUUM", surface: "REGOLITH MIX", gripLabel: "MEDIUM", grip: .76, difficulty: 3,
      width: 2600, height: 2000, roadWidth: 194, seed: 1106, environment: "moon",
      terrain: "#33363d", terrain2: "#565a62", road: "#4a4d53", edge: "#1e2025", line: "#c9d3d3", accent: "#dfff2f",
      route: [[330, 1010], [520, 440], [1060, 230], [1650, 270], [2220, 560], [2330, 1050], [2090, 1510], [1530, 1730], [1040, 1520], [570, 1680], [250, 1360]]
    }
  ];

  const defaultBuild = {
    paint: "#e8462f", accent: "#dfff2f", finish: "Metallic", bodyKit: "Wide",
    wheels: "Turbine", spoiler: "GT Wing", vinyl: "Racing", tint: 58, rideHeight: 38, neon: true,
    engineStage: 3, turboStage: 2, ecu: "Sport", transmission: "Sport DCT", nitrousStage: 3, exhaust: "Sport",
    brakeStage: 3, tires: "Sport", suspension: "Sport", steering: 62, brakeBias: 56, tirePressure: 31,
    tcs: true, abs: true, esc: true
  };

  let build = { ...defaultBuild, ...safeJson("apex-drive-build", {}) };
  let selectedMapIndex = clamp(Number(safeJson("apex-drive-selected-map", 0)), 0, maps.length - 1);
  let bestTimes = safeJson("apex-drive-best-times", {});
  let discovered = new Set(safeJson("apex-drive-discovered", [maps[selectedMapIndex].id]));
  let soundEnabled = safeJson("apex-drive-sound", true);
  let activeView = "drive";
  let drivingMode = "time";
  let customTab = "style";
  let detailMapIndex = selectedMapIndex;
  let garageView = "front";
  let garageOrbit = 0;
  let garageZoom = 1;

  function smoothClosedRoute(points, samplesPerSegment = 15) {
    const result = [];
    const count = points.length;
    for (let i = 0; i < count; i++) {
      const p0 = points[(i - 1 + count) % count];
      const p1 = points[i];
      const p2 = points[(i + 1) % count];
      const p3 = points[(i + 2) % count];
      for (let step = 0; step < samplesPerSegment; step++) {
        const t = step / samplesPerSegment;
        const t2 = t * t;
        const t3 = t2 * t;
        result.push({
          x: .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          y: .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        });
      }
    }
    return result;
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function nearestTrackPoint(x, y, route) {
    let bestDistance = Infinity;
    let bestIndex = 0;
    let bestT = 0;
    let bestX = route[0].x;
    let bestY = route[0].y;
    for (let i = 0; i < route.length; i++) {
      const a = route[i];
      const b = route[(i + 1) % route.length];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const lengthSquared = dx * dx + dy * dy || 1;
      const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / lengthSquared, 0, 1);
      const px = a.x + dx * t;
      const py = a.y + dy * t;
      const distance = Math.hypot(x - px, y - py);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = i;
        bestT = t;
        bestX = px;
        bestY = py;
      }
    }
    return { distance: bestDistance, index: bestIndex, t: bestT, x: bestX, y: bestY };
  }

  maps.forEach((map) => {
    map.path = smoothClosedRoute(map.route);
    const random = seededRandom(map.seed);
    map.decorations = [];
    let attempts = 0;
    while (map.decorations.length < 135 && attempts < 700) {
      attempts++;
      const x = 45 + random() * (map.width - 90);
      const y = 45 + random() * (map.height - 90);
      if (nearestTrackPoint(x, y, map.path).distance > map.roadWidth * .62 + 38) {
        map.decorations.push({ x, y, size: .65 + random() * 1.15, rotation: random() * TAU, variant: Math.floor(random() * 4) });
      }
    }
  });

  function getPerformance() {
    const ecuPower = { Street: 0, Sport: 28, Race: 52 }[build.ecu];
    const exhaustPower = { Touring: 0, Sport: 14, Race: 29 }[build.exhaust];
    const transmissionSpeed = { Manual: 0, "Sport DCT": 11, Sequential: 19 }[build.transmission];
    const tireGrip = { Street: 0, Sport: 10, "Semi Slick": 20 }[build.tires];
    const suspensionGrip = { Comfort: 0, Sport: 9, Coilover: 18 }[build.suspension];
    const hp = Math.round(285 + (build.engineStage - 1) * 48 + build.turboStage * 38 + ecuPower + exhaustPower);
    const topSpeed = Math.round(226 + (build.engineStage - 1) * 13 + build.turboStage * 9 + transmissionSpeed + (build.tirePressure - 31) * .4);
    const speed = clamp((topSpeed - 190) / 1.45, 15, 100);
    const acceleration = clamp(18 + (hp - 285) / 5.8 + build.nitrousStage * 2.1, 10, 100);
    const handling = clamp(31 + tireGrip + suspensionGrip + build.steering * .28 - Math.abs(build.tirePressure - 31) * .6, 10, 100);
    const braking = clamp(31 + build.brakeStage * 9 + tireGrip * .7, 10, 100);
    const rating = Math.round(500 + speed * 1.2 + acceleration * 1.25 + handling * .85 + braking * .65);
    const carClass = rating >= 900 ? "S2" : rating >= 825 ? "S1" : rating >= 710 ? "A" : rating >= 610 ? "B" : "C";
    const zeroToHundred = clamp(6.15 - (hp - 285) / 105 - (build.transmission === "Sequential" ? .35 : build.transmission === "Sport DCT" ? .22 : 0) - (build.tires === "Semi Slick" ? .18 : 0), 2.25, 6.2);
    return { hp, topSpeed, speed, acceleration, handling, braking, rating, carClass, zeroToHundred };
  }

  const input = { throttle: false, brake: false, left: false, right: false, handbrake: false, nitro: false };
  const game = {
    running: false, paused: false, finished: false,
    car: { x: 0, y: 0, vx: 0, vy: 0, angle: 0 },
    camera: { x: 0, y: 0, zoom: .82 },
    elapsed: 0, lap: 1, lapStart: 0, bestLap: Infinity, lapArmed: false,
    nearestIndex: 0, offroad: false, roadDistance: 0,
    nitro: 100, rpm: 800, gear: "N", speedKmh: 0,
    driftScore: 0, driftCurrent: 0, driftMultiplier: 1, driftIdle: 0,
    particles: [], traffic: [], wrongWay: false, shake: 0, lastFrame: performance.now()
  };

  const gameCanvas = $("#gameCanvas");
  const gameContext = gameCanvas.getContext("2d");
  const garageCanvas = $("#garageCanvas");
  const garageContext = garageCanvas.getContext("2d");
  const minimapCanvas = $("#minimapCanvas");
  const minimapContext = minimapCanvas.getContext("2d");
  let audioContext = null;
  let engineOscillator = null;
  let engineOscillator2 = null;
  let engineGain = null;
  let engineFilter = null;
  let toastTimer = 0;

  function resizeCanvas(canvas, context, maxDpr = 1.7) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetWidth = Math.max(1, Math.round(rect.width * dpr));
    const targetHeight = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height, dpr };
  }

  function pathCanvas(context, route) {
    context.beginPath();
    context.moveTo(route[0].x, route[0].y);
    for (let i = 1; i < route.length; i++) context.lineTo(route[i].x, route[i].y);
    context.closePath();
  }

  function drawTerrain(context, map) {
    context.fillStyle = map.terrain;
    context.fillRect(0, 0, map.width, map.height);

    context.save();
    if (["city", "storm", "sakura"].includes(map.environment)) {
      context.strokeStyle = rgba(map.terrain2, .36);
      context.lineWidth = 2;
      for (let x = 0; x < map.width; x += 125) {
        context.beginPath(); context.moveTo(x, 0); context.lineTo(x, map.height); context.stroke();
      }
      for (let y = 0; y < map.height; y += 125) {
        context.beginPath(); context.moveTo(0, y); context.lineTo(map.width, y); context.stroke();
      }
    } else if (map.environment === "coast") {
      const gradient = context.createLinearGradient(0, 0, map.width, 0);
      gradient.addColorStop(0, map.terrain2);
      gradient.addColorStop(.33, map.terrain2);
      gradient.addColorStop(.37, map.terrain);
      gradient.addColorStop(1, shade(map.terrain, 13));
      context.fillStyle = gradient;
      context.fillRect(0, 0, map.width, map.height);
      context.strokeStyle = "rgba(255,255,255,.12)";
      context.lineWidth = 3;
      for (let y = 80; y < map.height; y += 110) {
        context.beginPath();
        for (let x = 0; x < map.width * .34; x += 35) context.lineTo(x, y + Math.sin(x * .018) * 10);
        context.stroke();
      }
    } else if (map.environment === "moon") {
      const gradient = context.createRadialGradient(map.width * .65, map.height * .35, 10, map.width * .6, map.height * .4, map.width);
      gradient.addColorStop(0, map.terrain2); gradient.addColorStop(1, map.terrain);
      context.fillStyle = gradient; context.fillRect(0, 0, map.width, map.height);
    } else {
      context.fillStyle = rgba(map.terrain2, .16);
      for (let y = 0; y < map.height; y += 95) {
        context.beginPath();
        context.moveTo(0, y);
        for (let x = 0; x <= map.width; x += 70) context.lineTo(x, y + Math.sin((x + y) * .012) * 16);
        context.lineTo(map.width, y + 38); context.lineTo(0, y + 38); context.closePath(); context.fill();
      }
    }
    context.restore();
  }

  function drawDecoration(context, decoration, map) {
    const { x, y, size, rotation, variant } = decoration;
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.scale(size, size);
    switch (map.environment) {
      case "city":
      case "storm": {
        const w = 35 + variant * 9;
        const h = 45 + ((variant + 2) % 4) * 16;
        context.fillStyle = map.environment === "storm" ? "#172126" : "#1b2730";
        context.shadowColor = "rgba(0,0,0,.45)"; context.shadowBlur = 10; context.shadowOffsetY = 7;
        context.fillRect(-w / 2, -h / 2, w, h);
        context.shadowBlur = 0;
        context.strokeStyle = rgba(map.accent, .38); context.lineWidth = 2; context.strokeRect(-w / 2, -h / 2, w, h);
        context.fillStyle = rgba(map.accent, .5);
        for (let xx = -w / 2 + 7; xx < w / 2 - 3; xx += 10) for (let yy = -h / 2 + 7; yy < h / 2 - 3; yy += 12) if ((xx + yy + variant) % 3) context.fillRect(xx, yy, 3, 5);
        break;
      }
      case "desert": {
        if (variant < 2) {
          context.strokeStyle = "#31583b"; context.lineWidth = 7; context.lineCap = "round";
          context.beginPath(); context.moveTo(0, 18); context.lineTo(0, -22); context.moveTo(0, -7); context.lineTo(11, -14); context.lineTo(11, -25); context.moveTo(0, 3); context.lineTo(-10, -3); context.lineTo(-10, -14); context.stroke();
        } else {
          context.fillStyle = variant === 2 ? "#7a3523" : "#9c5030";
          context.beginPath(); context.ellipse(0, 0, 23, 14, 0, 0, TAU); context.fill();
          context.fillStyle = "rgba(255,190,120,.14)"; context.beginPath(); context.ellipse(-5, -4, 11, 5, 0, 0, TAU); context.fill();
        }
        break;
      }
      case "alpine":
      case "arctic": {
        context.fillStyle = map.environment === "arctic" ? "#d7e7e9" : (variant % 2 ? "#17352e" : "#21493d");
        context.beginPath(); context.moveTo(0, -35); context.lineTo(-18, 7); context.lineTo(18, 7); context.closePath(); context.fill();
        context.beginPath(); context.moveTo(0, -19); context.lineTo(-23, 20); context.lineTo(23, 20); context.closePath(); context.fill();
        context.fillStyle = "#3e4c49"; context.fillRect(-3, 18, 6, 13);
        break;
      }
      case "coast": {
        if (x < map.width * .36) break;
        context.strokeStyle = "#4f3826"; context.lineWidth = 5; context.beginPath(); context.moveTo(0, 19); context.quadraticCurveTo(3, -3, -4, -28); context.stroke();
        context.fillStyle = "#387458";
        for (let i = 0; i < 6; i++) { context.save(); context.translate(-4, -27); context.rotate(i * TAU / 6); context.beginPath(); context.ellipse(0, -12, 5, 17, 0, 0, TAU); context.fill(); context.restore(); }
        break;
      }
      case "sakura": {
        context.fillStyle = "#513d3e"; context.fillRect(-3, 0, 6, 23);
        context.fillStyle = variant % 2 ? "#df79a6" : "#f2a7c3";
        [[0,-15],[-12,-8],[12,-9],[-7,-22],[8,-22]].forEach(([px, py]) => { context.beginPath(); context.arc(px, py, 10, 0, TAU); context.fill(); });
        break;
      }
      case "canyon": {
        context.fillStyle = variant % 2 ? "#6e2e22" : "#8e412a";
        context.beginPath(); context.moveTo(-25, 17); context.lineTo(-18, -13); context.lineTo(-9, -20); context.lineTo(14, -19); context.lineTo(22, 14); context.closePath(); context.fill();
        context.fillStyle = rgba("#da7850", .25); context.fillRect(-14, -16, 25, 5);
        break;
      }
      case "volcano": {
        if (variant === 0) {
          context.shadowColor = map.accent; context.shadowBlur = 18; context.fillStyle = "#e43b16";
          context.beginPath(); context.ellipse(0, 0, 28, 13, 0, 0, TAU); context.fill();
          context.shadowBlur = 0; context.fillStyle = "#ff9b37"; context.beginPath(); context.ellipse(-5, -2, 13, 4, 0, 0, TAU); context.fill();
        } else {
          context.fillStyle = "#171313"; context.beginPath(); context.moveTo(-18, 13); context.lineTo(-10, -14); context.lineTo(6, -20); context.lineTo(20, 9); context.closePath(); context.fill();
        }
        break;
      }
      case "moon": {
        if (variant < 3) {
          context.strokeStyle = "rgba(15,17,21,.35)"; context.lineWidth = 5;
          context.fillStyle = "rgba(25,27,32,.2)"; context.beginPath(); context.ellipse(0, 0, 20 + variant * 6, 13 + variant * 3, 0, 0, TAU); context.fill(); context.stroke();
        } else {
          context.fillStyle = "#9da4a8"; context.beginPath(); context.arc(0, 0, 15, Math.PI, TAU); context.fill();
          context.strokeStyle = map.accent; context.lineWidth = 2; context.beginPath(); context.moveTo(-18, 0); context.lineTo(18, 0); context.stroke();
        }
        break;
      }
    }
    context.restore();
  }

  function drawTrack(context, map) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    pathCanvas(context, map.path);
    context.strokeStyle = "rgba(0,0,0,.34)";
    context.lineWidth = map.roadWidth + 42;
    context.shadowColor = "rgba(0,0,0,.5)";
    context.shadowBlur = 18;
    context.stroke();
    context.shadowBlur = 0;

    pathCanvas(context, map.path);
    context.strokeStyle = map.edge;
    context.lineWidth = map.roadWidth + 24;
    context.stroke();

    pathCanvas(context, map.path);
    context.strokeStyle = map.road;
    context.lineWidth = map.roadWidth;
    context.stroke();

    pathCanvas(context, map.path);
    context.setLineDash([28, 32]);
    context.lineDashOffset = -performance.now() * .006;
    context.strokeStyle = rgba(map.line, .45);
    context.lineWidth = 3;
    context.stroke();
    context.setLineDash([]);

    for (let i = 7; i < map.path.length; i += 25) {
      const point = map.path[i];
      const next = map.path[(i + 2) % map.path.length];
      const angle = Math.atan2(next.y - point.y, next.x - point.x);
      context.save(); context.translate(point.x, point.y); context.rotate(angle);
      context.fillStyle = rgba(map.accent, .55);
      context.beginPath(); context.moveTo(9, 0); context.lineTo(-7, -7); context.lineTo(-3, 0); context.lineTo(-7, 7); context.closePath(); context.fill();
      context.restore();
    }

    const start = map.path[0];
    const next = map.path[2];
    const angle = Math.atan2(next.y - start.y, next.x - start.x);
    context.save(); context.translate(start.x, start.y); context.rotate(angle);
    const block = 11;
    const across = Math.floor(map.roadWidth / block);
    for (let row = -1; row <= 1; row++) {
      for (let col = -Math.floor(across / 2); col <= Math.floor(across / 2); col++) {
        context.fillStyle = (row + col) % 2 ? "#f1f2ee" : "#151719";
        context.fillRect(row * block, col * block, block, block);
      }
    }
    context.restore();
    context.restore();
  }

  function roundedRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawWheel(context, x, y, angle, style, scale = 1) {
    context.save(); context.translate(x, y); context.rotate(angle); context.scale(scale, scale);
    context.fillStyle = "#050607"; roundedRect(context, -12, -7, 24, 14, 4); context.fill();
    context.fillStyle = "#2d3235"; context.beginPath(); context.arc(0, 0, 6, 0, TAU); context.fill();
    context.strokeStyle = style === "Track" ? "#dfe2dd" : "#747c80"; context.lineWidth = 1.2;
    const spokes = style === "Turbine" ? 7 : style === "Track" ? 5 : 4;
    for (let i = 0; i < spokes; i++) { context.save(); context.rotate(i * TAU / spokes); context.beginPath(); context.moveTo(0, 0); context.lineTo(5, 0); context.stroke(); context.restore(); }
    context.restore();
  }

  function drawCar(context, x, y, angle, scale = 1, color = build.paint, ghost = false) {
    const wide = build.bodyKit === "Wide" ? 1.12 : build.bodyKit === "Street" ? 1.05 : 1;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(scale, scale * wide);
    if (!ghost && build.neon) {
      context.fillStyle = rgba(build.accent, .2); context.shadowColor = build.accent; context.shadowBlur = 20;
      context.beginPath(); context.ellipse(0, 0, 38, 19, 0, 0, TAU); context.fill(); context.shadowBlur = 0;
    }
    context.fillStyle = "rgba(0,0,0,.36)"; context.beginPath(); context.ellipse(-3, 3, 38, 18, 0, 0, TAU); context.fill();

    [[19,-18],[19,18],[-20,-18],[-20,18]].forEach(([wx, wy]) => drawWheel(context, wx, wy, 0, ghost ? "Street" : build.wheels, .9));

    if (!ghost && build.spoiler !== "None") {
      context.fillStyle = build.spoiler === "GT Wing" ? "#101316" : shade(color, -45);
      context.fillRect(-31, -21, 5, 42);
      if (build.spoiler === "GT Wing") { context.fillRect(-34, -25, 4, 50); context.fillRect(-30, -18, 6, 3); context.fillRect(-30, 15, 6, 3); }
    }

    const bodyGradient = context.createLinearGradient(-35, -18, 34, 18);
    bodyGradient.addColorStop(0, shade(color, -38));
    bodyGradient.addColorStop(.48, color);
    bodyGradient.addColorStop(1, build.finish === "Matte" ? shade(color, -18) : shade(color, 28));
    context.fillStyle = ghost ? color : bodyGradient;
    context.globalAlpha = ghost ? .82 : 1;
    context.beginPath();
    context.moveTo(34, -12); context.quadraticCurveTo(39, 0, 34, 12);
    context.lineTo(21, 18); context.lineTo(-21, 18); context.quadraticCurveTo(-33, 13, -34, 5);
    context.lineTo(-34, -5); context.quadraticCurveTo(-33, -13, -21, -18); context.lineTo(21, -18); context.closePath(); context.fill();
    context.strokeStyle = rgba("#ffffff", ghost ? .2 : .26); context.lineWidth = 1; context.stroke();

    context.fillStyle = ghost ? "rgba(12,16,19,.7)" : `rgba(8,13,17,${.48 + build.tint / 190})`;
    context.beginPath(); context.moveTo(14, -13); context.lineTo(19, -9); context.lineTo(19, 9); context.lineTo(14, 13); context.lineTo(-10, 12); context.lineTo(-17, 8); context.lineTo(-17, -8); context.lineTo(-10, -12); context.closePath(); context.fill();
    context.strokeStyle = "rgba(190,220,225,.2)"; context.stroke();
    context.strokeStyle = "rgba(180,210,215,.15)"; context.beginPath(); context.moveTo(11, -12); context.lineTo(11, 12); context.moveTo(-12, -11); context.lineTo(-12, 11); context.stroke();

    if (!ghost && build.vinyl !== "None") {
      context.strokeStyle = build.accent; context.globalAlpha = .86;
      if (build.vinyl === "Racing") {
        context.lineWidth = 3; context.beginPath(); context.moveTo(-29, -5); context.lineTo(31, -5); context.stroke();
        context.lineWidth = 1.5; context.beginPath(); context.moveTo(-29, 1); context.lineTo(31, 1); context.stroke();
      } else if (build.vinyl === "Stripes") {
        context.lineWidth = 2.5; [-4,4].forEach((yy) => { context.beginPath(); context.moveTo(-30, yy); context.lineTo(32, yy); context.stroke(); });
      } else {
        context.lineWidth = 3; context.beginPath(); context.moveTo(-26, -12); context.lineTo(-5, 2); context.lineTo(7, -8); context.lineTo(29, 10); context.stroke();
      }
    }
    context.globalAlpha = 1;
    context.fillStyle = ghost ? "#f4f2d6" : "#dffcff"; context.shadowColor = "#a9f6ff"; context.shadowBlur = 8;
    context.fillRect(29, -12, 4, 8); context.fillRect(29, 4, 4, 8); context.shadowBlur = 0;
    context.fillStyle = "#ff3c2f"; context.fillRect(-32, -13, 3, 8); context.fillRect(-32, 5, 3, 8);
    context.fillStyle = build.accent; context.fillRect(21, -17, 2, 34);
    context.restore();
  }

  function drawWeather(context, width, height, map, time) {
    context.save();
    if (["HEAVY RAIN", "BLIZZARD", "SNOWFALL", "ASHFALL", "BLOOM", "DUST"].includes(map.weather)) {
      if (map.weather === "HEAVY RAIN") {
        context.fillStyle = "rgba(12,20,28,.15)"; context.fillRect(0, 0, width, height);
        context.strokeStyle = "rgba(175,215,235,.35)"; context.lineWidth = 1;
        for (let i = 0; i < 95; i++) {
          const x = (i * 97 + time * 690) % (width + 100) - 50;
          const y = (i * 53 + time * 980) % (height + 70) - 35;
          context.beginPath(); context.moveTo(x, y); context.lineTo(x - 9, y + 24); context.stroke();
        }
      } else if (map.weather === "BLIZZARD" || map.weather === "SNOWFALL") {
        const count = map.weather === "BLIZZARD" ? 125 : 62;
        context.fillStyle = map.weather === "BLIZZARD" ? "rgba(240,251,252,.55)" : "rgba(245,250,249,.45)";
        for (let i = 0; i < count; i++) {
          const x = (i * 89 + time * (45 + i % 5 * 11)) % (width + 30) - 15;
          const y = (i * 61 + time * (85 + i % 4 * 13)) % (height + 30) - 15;
          const radius = 1 + (i % 4) * .6;
          context.beginPath(); context.arc(x, y, radius, 0, TAU); context.fill();
        }
        if (map.weather === "BLIZZARD") { context.fillStyle = "rgba(220,235,237,.08)"; context.fillRect(0, 0, width, height); }
      } else {
        const particleColor = map.weather === "ASHFALL" ? "rgba(236,108,63,.45)" : map.weather === "BLOOM" ? "rgba(255,157,198,.52)" : "rgba(229,166,94,.25)";
        context.fillStyle = particleColor;
        for (let i = 0; i < 55; i++) {
          const x = (i * 109 + time * (map.weather === "DUST" ? 100 : 32)) % (width + 40) - 20;
          const y = (i * 47 + time * (map.weather === "DUST" ? 15 : 55)) % (height + 30) - 15;
          context.save(); context.translate(x, y); context.rotate(i + time); context.fillRect(-2, -1, 4 + i % 3, 2); context.restore();
        }
      }
    }
    context.restore();
  }

  function makeTraffic() {
    game.traffic = [
      { progress: .18, velocity: .035, color: "#f0b930" },
      { progress: .47, velocity: .029, color: "#3b8ce8" },
      { progress: .73, velocity: .032, color: "#e9ecea" }
    ];
  }

  function resetCar(toNearest = false) {
    const map = maps[selectedMapIndex];
    let index = 0;
    if (toNearest && game.running) index = game.nearestIndex;
    const point = map.path[index];
    const next = map.path[(index + 3) % map.path.length];
    game.car.x = point.x;
    game.car.y = point.y;
    game.car.vx = 0;
    game.car.vy = 0;
    game.car.angle = Math.atan2(next.y - point.y, next.x - point.x);
    game.camera.x = point.x;
    game.camera.y = point.y;
    game.nearestIndex = index;
  }

  function resetSession() {
    game.elapsed = 0;
    game.lap = 1;
    game.lapStart = 0;
    game.bestLap = Infinity;
    game.lapArmed = false;
    game.nitro = 100;
    game.driftScore = 0;
    game.driftCurrent = 0;
    game.driftMultiplier = 1;
    game.driftIdle = 0;
    game.particles.length = 0;
    game.finished = false;
    game.paused = false;
    makeTraffic();
    resetCar(false);
    updateHud(true);
  }

  function startDrive() {
    resetSession();
    game.running = true;
    $("#startOverlay").classList.add("is-hidden");
    $("#finishOverlay").classList.remove("is-visible");
    $("#finishOverlay").setAttribute("aria-hidden", "true");
    $("#driveHud").classList.add("is-visible");
    $("#touchControls").classList.add("is-visible");
    $("#pauseButton").classList.add("is-visible");
    initAudio();
    showToast(drivingMode === "time" ? "TIME ATTACK STARTED // 3 LAPS" : "FREE DRIVE // NO LIMITS");
  }

  function stopDriveToMenu() {
    game.running = false;
    game.paused = false;
    game.finished = false;
    Object.keys(input).forEach((key) => { input[key] = false; });
    $("#startOverlay").classList.remove("is-hidden");
    $("#pauseOverlay").classList.remove("is-visible");
    $("#finishOverlay").classList.remove("is-visible");
    $("#driveHud").classList.remove("is-visible");
    $("#touchControls").classList.remove("is-visible");
    $("#pauseButton").classList.remove("is-visible");
    resetCar(false);
    updateAudio();
  }

  function togglePause(force) {
    if (!game.running || game.finished) return;
    game.paused = typeof force === "boolean" ? force : !game.paused;
    $("#pauseOverlay").classList.toggle("is-visible", game.paused);
    $("#pauseOverlay").setAttribute("aria-hidden", String(!game.paused));
    updateAudio();
  }

  function finishRace() {
    game.finished = true;
    game.running = false;
    const map = maps[selectedMapIndex];
    const previous = bestTimes[map.id];
    const isRecord = !previous || game.bestLap < previous;
    if (game.bestLap < Infinity && isRecord) {
      bestTimes[map.id] = game.bestLap;
      saveJson("apex-drive-best-times", bestTimes);
    }
    discovered.add(map.id);
    saveJson("apex-drive-discovered", [...discovered]);
    $("#finishTitle").textContent = isRecord ? "NEW PERSONAL BEST" : "ROUTE COMPLETE";
    $("#finishTime").textContent = formatTime(game.elapsed);
    $("#finishBestLap").textContent = formatTime(game.bestLap);
    $("#finishDrift").textContent = Math.floor(game.driftScore).toLocaleString();
    $("#finishOverlay").classList.add("is-visible");
    $("#finishOverlay").setAttribute("aria-hidden", "false");
    $("#touchControls").classList.remove("is-visible");
    $("#pauseButton").classList.remove("is-visible");
    updateProgressUi();
    updateAudio();
  }

  function updatePhysics(dt) {
    if (!game.running || game.paused || game.finished) return;
    const map = maps[selectedMapIndex];
    const performanceStats = getPerformance();
    const car = game.car;
    game.elapsed += dt;

    const forwardX = Math.cos(car.angle);
    const forwardY = Math.sin(car.angle);
    const rightX = -forwardY;
    const rightY = forwardX;
    let forwardSpeed = car.vx * forwardX + car.vy * forwardY;
    let lateralSpeed = car.vx * rightX + car.vy * rightY;
    const throttle = input.throttle ? 1 : 0;
    const brake = input.brake ? 1 : 0;
    const steering = (input.right ? 1 : 0) - (input.left ? 1 : 0);

    const nearest = nearestTrackPoint(car.x, car.y, map.path);
    game.roadDistance = nearest.distance;
    game.nearestIndex = nearest.index;
    game.offroad = nearest.distance > map.roadWidth * .53;
    const roadGrip = (game.offroad ? .43 : map.grip) * (build.tires === "Semi Slick" ? 1.12 : build.tires === "Sport" ? 1.05 : .97);
    const power = 170 + performanceStats.hp * .19;
    const maxWorldSpeed = performanceStats.topSpeed / .55;
    let force = 0;

    if (throttle) {
      if (forwardSpeed < -12) force = power * 1.8;
      else force = power * (1 - clamp(Math.abs(forwardSpeed) / (maxWorldSpeed * 1.12), 0, .9));
    }
    if (brake) {
      if (forwardSpeed > 8) force -= (235 + build.brakeStage * 34) * (build.abs ? 1 : .88);
      else force -= 112;
    }
    const usingNitro = input.nitro && throttle && game.nitro > 0 && forwardSpeed > 35;
    if (usingNitro) {
      force += 190 + build.nitrousStage * 28;
      game.nitro = Math.max(0, game.nitro - dt * (25 - build.nitrousStage * 1.8));
      game.shake = Math.min(4, game.shake + dt * 10);
      if (Math.random() < .45) spawnParticle(car.x - forwardX * 31, car.y - forwardY * 31, build.accent, 1.8);
    } else {
      game.nitro = Math.min(100, game.nitro + dt * (3.2 + build.nitrousStage * .35));
    }

    car.vx += forwardX * force * dt;
    car.vy += forwardY * force * dt;

    const speedFactor = clamp(Math.abs(forwardSpeed) / 75, .12, 1);
    const speedSteerFalloff = 1 - clamp(Math.abs(forwardSpeed) / 700, 0, .45);
    const steeringRate = (1.7 + build.steering * .009) * speedFactor * speedSteerFalloff;
    if (steering) car.angle += steering * steeringRate * dt * (forwardSpeed < -2 ? -1 : 1);

    const lateralGrip = input.handbrake ? 1.35 : (6.5 + roadGrip * 5.8 + (build.suspension === "Coilover" ? 2 : build.suspension === "Sport" ? 1 : 0));
    const lateralCorrection = clamp(lateralGrip * dt, 0, .92);
    car.vx -= rightX * lateralSpeed * lateralCorrection;
    car.vy -= rightY * lateralSpeed * lateralCorrection;

    let drag = game.offroad ? 1.65 : .24;
    if (!throttle && !brake) drag += .55;
    const dragAmount = clamp(drag * dt, 0, .32);
    car.vx *= 1 - dragAmount;
    car.vy *= 1 - dragAmount;

    const speed = Math.hypot(car.vx, car.vy);
    const cap = game.offroad ? maxWorldSpeed * .48 : maxWorldSpeed * (usingNitro ? 1.12 : 1);
    if (speed > cap) { car.vx *= cap / speed; car.vy *= cap / speed; }
    if (forwardSpeed < -115) { car.vx *= .98; car.vy *= .98; }

    car.x += car.vx * dt;
    car.y += car.vy * dt;
    if (car.x < 25 || car.x > map.width - 25) { car.x = clamp(car.x, 25, map.width - 25); car.vx *= -.28; game.shake = 4; }
    if (car.y < 25 || car.y > map.height - 25) { car.y = clamp(car.y, 25, map.height - 25); car.vy *= -.28; game.shake = 4; }

    forwardSpeed = car.vx * Math.cos(car.angle) + car.vy * Math.sin(car.angle);
    lateralSpeed = car.vx * -Math.sin(car.angle) + car.vy * Math.cos(car.angle);
    game.speedKmh = Math.abs(forwardSpeed) * .55;

    const gearThresholds = [0, 44, 78, 116, 160, 211, 270, 335];
    if (forwardSpeed < -3) game.gear = "R";
    else if (game.speedKmh < 3 && !throttle) game.gear = "N";
    else {
      let gear = 1;
      while (gear < 7 && game.speedKmh > gearThresholds[gear]) gear++;
      game.gear = gear;
    }
    if (typeof game.gear === "number") {
      const low = gearThresholds[game.gear - 1] || 0;
      const high = gearThresholds[game.gear] || performanceStats.topSpeed;
      game.rpm = 1900 + clamp((game.speedKmh - low) / Math.max(1, high - low), 0, 1) * 6100 + (throttle ? 350 : 0);
    } else game.rpm = game.gear === "R" ? 2600 + game.speedKmh * 19 : 800 + (throttle ? 900 : 0);
    game.rpm = clamp(game.rpm, 700, 8500);

    const drifting = Math.abs(lateralSpeed) > 25 && game.speedKmh > 48 && (Math.abs(steering) || input.handbrake);
    if (drifting) {
      game.driftIdle = 0;
      game.driftMultiplier = clamp(1 + Math.floor(game.driftCurrent / 700) * .25, 1, 4);
      const gain = Math.abs(lateralSpeed) * game.speedKmh * dt * .025 * game.driftMultiplier;
      game.driftCurrent += gain;
      game.driftScore += gain;
      if (Math.random() < .36) spawnParticle(car.x - forwardX * 26 + rightX * (Math.random() > .5 ? 13 : -13), car.y - forwardY * 26 + rightY * (Math.random() > .5 ? 13 : -13), game.offroad ? map.terrain2 : "#d5dde0", 1);
    } else {
      game.driftIdle += dt;
      if (game.driftIdle > 1.2) { game.driftCurrent = 0; game.driftMultiplier = 1; }
    }

    game.particles.forEach((particle) => {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt; particle.size += dt * 6;
    });
    game.particles = game.particles.filter((particle) => particle.life > 0);

    game.traffic.forEach((traffic, trafficIndex) => {
      traffic.progress = (traffic.progress + traffic.velocity * dt) % 1;
      const floatIndex = traffic.progress * map.path.length;
      const index = Math.floor(floatIndex) % map.path.length;
      const nextIndex = (index + 1) % map.path.length;
      const mix = floatIndex - Math.floor(floatIndex);
      const a = map.path[index], b = map.path[nextIndex];
      traffic.x = lerp(a.x, b.x, mix); traffic.y = lerp(a.y, b.y, mix);
      traffic.angle = Math.atan2(b.y - a.y, b.x - a.x);
      const collisionDistance = Math.hypot(car.x - traffic.x, car.y - traffic.y);
      if (collisionDistance < 42 && game.speedKmh > 20) {
        const dx = (car.x - traffic.x) / Math.max(collisionDistance, 1);
        const dy = (car.y - traffic.y) / Math.max(collisionDistance, 1);
        car.vx = car.vx * .55 + dx * 70; car.vy = car.vy * .55 + dy * 70;
        game.shake = 7;
        traffic.progress = (traffic.progress + .006 + trafficIndex * .001) % 1;
      }
    });

    const pathNext = map.path[(nearest.index + 3) % map.path.length];
    const tangentX = pathNext.x - nearest.x;
    const tangentY = pathNext.y - nearest.y;
    game.wrongWay = game.speedKmh > 28 && (car.vx * tangentX + car.vy * tangentY) < 0;

    const progress = nearest.index / map.path.length;
    if (progress > .72) game.lapArmed = true;
    if (drivingMode === "time" && game.lapArmed && progress < .08 && !game.wrongWay) {
      const lapTime = game.elapsed - game.lapStart;
      game.bestLap = Math.min(game.bestLap, lapTime);
      game.lapStart = game.elapsed;
      game.lap++;
      game.lapArmed = false;
      if (game.lap > 3) finishRace();
      else showToast(`LAP ${game.lap - 1} // ${formatTime(lapTime)}`);
    }

    game.shake = Math.max(0, game.shake - dt * 9);
    updateHud();
    updateAudio();
  }

  function spawnParticle(x, y, color, intensity) {
    if (game.particles.length > 90) game.particles.shift();
    game.particles.push({ x, y, vx: (Math.random() - .5) * 35, vy: (Math.random() - .5) * 35, life: .45 + Math.random() * .55, maxLife: 1, size: 4 + Math.random() * 5 * intensity, color });
  }

  function drawGame() {
    const { width, height } = resizeCanvas(gameCanvas, gameContext);
    if (!width || !height) return;
    const context = gameContext;
    const map = maps[selectedMapIndex];
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#080b0e"; context.fillRect(0, 0, width, height);

    const speedZoom = clamp(game.speedKmh / 500, 0, .16);
    const responsiveZoom = width < 700 ? .62 : width < 1050 ? .72 : .84;
    const targetZoom = responsiveZoom - speedZoom;
    game.camera.zoom = lerp(game.camera.zoom, targetZoom, .035);
    const lookAhead = game.running ? 85 : 30;
    const targetX = game.car.x + Math.cos(game.car.angle) * lookAhead + game.car.vx * .09;
    const targetY = game.car.y + Math.sin(game.car.angle) * lookAhead + game.car.vy * .09;
    game.camera.x = lerp(game.camera.x, targetX, game.running ? .065 : .025);
    game.camera.y = lerp(game.camera.y, targetY, game.running ? .065 : .025);
    const shakeX = game.shake ? (Math.random() - .5) * game.shake : 0;
    const shakeY = game.shake ? (Math.random() - .5) * game.shake : 0;

    context.save();
    context.translate(width / 2 + shakeX, height / 2 + shakeY);
    context.scale(game.camera.zoom, game.camera.zoom);
    context.translate(-game.camera.x, -game.camera.y);
    drawTerrain(context, map);
    map.decorations.forEach((decoration) => {
      if (Math.abs(decoration.x - game.camera.x) < width / game.camera.zoom * .75 && Math.abs(decoration.y - game.camera.y) < height / game.camera.zoom * .75) drawDecoration(context, decoration, map);
    });
    drawTrack(context, map);

    game.particles.forEach((particle) => {
      context.globalAlpha = clamp(particle.life / particle.maxLife, 0, .45);
      context.fillStyle = particle.color;
      context.beginPath(); context.arc(particle.x, particle.y, particle.size, 0, TAU); context.fill();
    });
    context.globalAlpha = 1;

    game.traffic.forEach((traffic) => {
      if (traffic.x != null) drawCar(context, traffic.x, traffic.y, traffic.angle, .83, traffic.color, true);
    });
    drawCar(context, game.car.x, game.car.y, game.car.angle, 1, build.paint, false);
    context.restore();

    drawWeather(context, width, height, map, performance.now() / 1000);
    if (game.offroad && game.running) {
      context.fillStyle = rgba(map.terrain2, .035 + Math.sin(performance.now() * .01) * .012); context.fillRect(0, 0, width, height);
    }
  }

  function drawMinimap() {
    const context = minimapContext;
    const map = maps[selectedMapIndex];
    const width = minimapCanvas.width;
    const height = minimapCanvas.height;
    context.clearRect(0, 0, width, height);
    const padding = 16;
    const scale = Math.min((width - padding * 2) / map.width, (height - padding * 2) / map.height);
    const offsetX = (width - map.width * scale) / 2;
    const offsetY = (height - map.height * scale) / 2;
    context.save(); context.translate(offsetX, offsetY); context.scale(scale, scale);
    pathCanvas(context, map.path); context.strokeStyle = "rgba(255,255,255,.16)"; context.lineWidth = 34; context.lineCap = "round"; context.lineJoin = "round"; context.stroke();
    pathCanvas(context, map.path); context.strokeStyle = rgba(map.accent, .65); context.lineWidth = 5; context.stroke();
    context.fillStyle = "#ffffff"; context.beginPath(); context.arc(game.car.x, game.car.y, 24, 0, TAU); context.fill();
    context.strokeStyle = map.accent; context.lineWidth = 11; context.stroke();
    context.restore();
  }

  function updateHud(force = false) {
    if (!game.running && !force) return;
    const map = maps[selectedMapIndex];
    $("#speedValue").textContent = pad(Math.min(999, Math.round(game.speedKmh)), 3);
    $("#gearValue").textContent = game.gear;
    $("#rpmValue").textContent = (game.rpm / 1000).toFixed(1);
    $("#rpmFill").style.width = `${clamp(game.rpm / 8500 * 100, 2, 100)}%`;
    $("#nitroFill").style.width = `${game.nitro}%`;
    $("#nitroPercent").textContent = `${Math.round(game.nitro)}%`;
    $("#currentTime").textContent = formatTime(drivingMode === "time" ? game.elapsed - game.lapStart : game.elapsed);
    const savedBest = bestTimes[map.id];
    const shownBest = Math.min(game.bestLap, savedBest || Infinity);
    $("#bestTime").textContent = formatTime(shownBest);
    $("#lapCounter").textContent = drivingMode === "time" ? `LAP ${Math.min(game.lap, 3)} / 3` : "FREE ROAM";
    $("#wrongWayAlert").classList.toggle("is-visible", game.wrongWay);
    $("#surfaceLabel").textContent = game.offroad ? "OFF ROAD" : map.surface;
    $("#surfaceDot").style.background = game.offroad ? "#ff5938" : map.accent;
    $("#driftScore").classList.toggle("is-visible", game.driftCurrent > 2);
    $("#driftScore b").textContent = `+${Math.floor(game.driftCurrent).toLocaleString()}`;
    $("#driftScore small").textContent = `x${game.driftMultiplier.toFixed(2)}`;
    drawMinimap();
  }

  function initAudio() {
    if (!soundEnabled || audioContext) {
      if (audioContext?.state === "suspended") audioContext.resume();
      return;
    }
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      engineOscillator = audioContext.createOscillator();
      engineOscillator2 = audioContext.createOscillator();
      engineGain = audioContext.createGain();
      engineFilter = audioContext.createBiquadFilter();
      engineOscillator.type = "sawtooth";
      engineOscillator2.type = "square";
      engineOscillator2.detune.value = -700;
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 480;
      engineGain.gain.value = 0;
      engineOscillator.connect(engineFilter);
      engineOscillator2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(audioContext.destination);
      engineOscillator.start(); engineOscillator2.start();
    } catch (_) { soundEnabled = false; }
  }

  function updateAudio() {
    if (!audioContext || !engineGain) return;
    const now = audioContext.currentTime;
    const active = soundEnabled && game.running && !game.paused && !game.finished && activeView === "drive";
    engineGain.gain.setTargetAtTime(active ? .018 + clamp(game.speedKmh / 300, 0, 1) * .012 : 0, now, .06);
    const frequency = 28 + game.rpm * .019;
    engineOscillator.frequency.setTargetAtTime(frequency, now, .04);
    engineOscillator2.frequency.setTargetAtTime(frequency * 1.98, now, .04);
    engineFilter.frequency.setTargetAtTime(320 + game.rpm * .085, now, .05);
  }

  function updateSelectedMapUi() {
    const map = maps[selectedMapIndex];
    $("#hudMapName").textContent = map.name.toUpperCase();
    $("#hudMapRegion").textContent = map.region;
    $("#hudWeather").textContent = map.weather;
    $("#startMapIndex").textContent = `${pad(selectedMapIndex + 1)} / 10`;
    $("#startMapName").innerHTML = `${map.display[0]}<br><em>${map.display[1]}</em>`;
    $("#startMapDescription").textContent = map.description;
    $("#startLength").textContent = map.length;
    $("#startWeather").textContent = map.weather;
    $("#startGrip").textContent = map.gripLabel;
    $("#surfaceLabel").textContent = map.surface;
    $("#surfaceDot").style.background = map.accent;
    $("#bestTime").textContent = formatTime(bestTimes[map.id]);
    $$(".map-card").forEach((card, index) => card.classList.toggle("is-selected", index === selectedMapIndex));
    resetCar(false);
  }

  function selectMap(index, goDrive = true) {
    selectedMapIndex = clamp(index, 0, maps.length - 1);
    saveJson("apex-drive-selected-map", selectedMapIndex);
    discovered.add(maps[selectedMapIndex].id);
    saveJson("apex-drive-discovered", [...discovered]);
    updateSelectedMapUi();
    updateProgressUi();
    $("#mapDetail").classList.remove("is-open");
    $("#mapDetail").setAttribute("aria-hidden", "true");
    if (goDrive) {
      stopDriveToMenu();
      showView("drive");
      showToast(`${maps[selectedMapIndex].name.toUpperCase()} SELECTED`);
    }
  }

  function showView(name) {
    if (!$("[data-view='" + name + "']")) return;
    if (activeView === "drive" && name !== "drive" && game.running) stopDriveToMenu();
    activeView = name;
    $$(".app-view").forEach((view) => view.classList.toggle("is-active", view.dataset.view === name));
    $$(".nav-button").forEach((button) => button.classList.toggle("is-active", button.dataset.viewTarget === name));
    if (name === "garage") {
      renderCustomizer();
      updatePerformanceUi();
    }
    if (name === "maps") requestAnimationFrame(drawAllMapPreviews);
    updateAudio();
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1900);
  }

  function optionButtons(key, options, subtitles = {}) {
    return `<div class="option-grid">${options.map((option) => `<button class="option-button ${build[key] === option ? "is-active" : ""}" type="button" data-build-key="${key}" data-build-value="${option}">${option}<small>${subtitles[option] || ""}</small></button>`).join("")}</div>`;
  }

  function stageButtons(key, max = 5) {
    return `<div class="stage-row">${Array.from({ length: max }, (_, index) => index + 1).map((stage) => `<button class="stage-button ${Number(build[key]) === stage ? "is-active" : ""}" type="button" data-build-key="${key}" data-build-value="${stage}">${pad(stage)}</button>`).join("")}</div>`;
  }

  function rangeControl(key, min, max, unit = "") {
    const percent = (Number(build[key]) - min) / (max - min) * 100;
    return `<div class="range-control"><input type="range" min="${min}" max="${max}" value="${build[key]}" data-build-range="${key}" style="--range:${percent}%"/><b class="range-value" data-range-value="${key}">${build[key]}${unit}</b></div>`;
  }

  function renderCustomizer() {
    const content = $("#customizerContent");
    if (customTab === "style") {
      const paints = ["#e8462f", "#f3f1e8", "#111820", "#2459d3", "#7952c7", "#e1c02a", "#118c76", "#9ea2a3"];
      const accents = ["#dfff2f", "#55e8ff", "#ff7149", "#ff8fbd", "#f4f2e8", "#9d6cff"];
      content.innerHTML = `
        <section class="control-section"><div class="control-label"><span>BODY PAINT</span><b>${build.finish.toUpperCase()}</b></div><div class="color-row">${paints.map((color) => `<button class="color-swatch ${build.paint === color ? "is-active" : ""}" style="--swatch:${color}" type="button" data-build-key="paint" data-build-value="${color}" aria-label="Paint ${color}"></button>`).join("")}</div></section>
        <section class="control-section"><div class="control-label"><span>ACCENT COLOR</span><b>DETAIL</b></div><div class="color-row">${accents.map((color) => `<button class="color-swatch ${build.accent === color ? "is-active" : ""}" style="--swatch:${color}" type="button" data-build-key="accent" data-build-value="${color}" aria-label="Accent ${color}"></button>`).join("")}</div></section>
        <section class="control-section"><div class="control-label"><span>PAINT FINISH</span><b>${build.finish.toUpperCase()}</b></div>${optionButtons("finish", ["Matte", "Gloss", "Metallic"])}</section>
        <section class="control-section"><div class="control-label"><span>BODY KIT</span><b>${build.bodyKit.toUpperCase()}</b></div>${optionButtons("bodyKit", ["Stock", "Street", "Wide"], { Stock: "OEM", Street: "+AERO", Wide: "+STANCE" })}</section>
        <section class="control-section"><div class="control-label"><span>WHEEL DESIGN</span><b>${build.wheels.toUpperCase()}</b></div>${optionButtons("wheels", ["Street", "Turbine", "Track"])}</section>
        <section class="control-section"><div class="control-label"><span>REAR AERO</span><b>${build.spoiler.toUpperCase()}</b></div>${optionButtons("spoiler", ["None", "Lip", "GT Wing"])}</section>
        <section class="control-section"><div class="control-label"><span>VINYL PACKAGE</span><b>${build.vinyl.toUpperCase()}</b></div>${optionButtons("vinyl", ["None", "Stripes", "Racing", "Lightning"])}</section>
        <section class="control-section"><div class="control-label"><span>WINDOW TINT</span><b>${build.tint}%</b></div>${rangeControl("tint", 0, 90, "%")}</section>
        <section class="control-section"><div class="control-label"><span>RIDE HEIGHT</span><b>${build.rideHeight} MM</b></div>${rangeControl("rideHeight", 18, 70, "")}</section>
        <section class="control-section"><div class="toggle-row"><div class="toggle-copy"><b>UNDERGLOW KIT</b><small>Accent synchronized neon lighting</small></div><button class="switch ${build.neon ? "is-on" : ""}" type="button" data-build-toggle="neon" aria-pressed="${build.neon}"><i></i></button></div></section>`;
    } else if (customTab === "power") {
      content.innerHTML = `
        <section class="control-section"><div class="control-label"><span>ENGINE BLOCK</span><b>STAGE ${build.engineStage}</b></div>${stageButtons("engineStage")}<div class="stage-benefit"><span>FORGED INTERNALS</span><b>+${(build.engineStage - 1) * 48} HP</b></div></section>
        <section class="control-section"><div class="control-label"><span>TWIN-SCROLL TURBO</span><b>STAGE ${build.turboStage}</b></div>${stageButtons("turboStage", 4)}<div class="stage-benefit"><span>BOOST PRESSURE</span><b>${(0.7 + build.turboStage * .25).toFixed(2)} BAR</b></div></section>
        <section class="control-section"><div class="control-label"><span>ECU MAP</span><b>${build.ecu.toUpperCase()}</b></div>${optionButtons("ecu", ["Street", "Sport", "Race"], { Street: "SAFE", Sport: "+28 HP", Race: "+52 HP" })}</section>
        <section class="control-section"><div class="control-label"><span>TRANSMISSION</span><b>${build.transmission.toUpperCase()}</b></div>${optionButtons("transmission", ["Manual", "Sport DCT", "Sequential"], { Manual: "6 SPD", "Sport DCT": "7 SPD", Sequential: "RACE" })}</section>
        <section class="control-section"><div class="control-label"><span>NITROUS SYSTEM</span><b>STAGE ${build.nitrousStage}</b></div>${stageButtons("nitrousStage")}<div class="stage-benefit"><span>BOTTLE CAPACITY</span><b>${4 + build.nitrousStage * 2} L</b></div></section>
        <section class="control-section"><div class="control-label"><span>EXHAUST</span><b>${build.exhaust.toUpperCase()}</b></div>${optionButtons("exhaust", ["Touring", "Sport", "Race"], { Touring: "QUIET", Sport: "VALVED", Race: "OPEN" })}</section>`;
    } else {
      content.innerHTML = `
        <section class="control-section"><div class="control-label"><span>BRAKE PACKAGE</span><b>STAGE ${build.brakeStage}</b></div>${stageButtons("brakeStage")}<div class="stage-benefit"><span>STOPPING FORCE</span><b>+${build.brakeStage * 9}%</b></div></section>
        <section class="control-section"><div class="control-label"><span>TIRE COMPOUND</span><b>${build.tires.toUpperCase()}</b></div>${optionButtons("tires", ["Street", "Sport", "Semi Slick"], { Street: "ALL-USE", Sport: "+GRIP", "Semi Slick": "MAX GRIP" })}</section>
        <section class="control-section"><div class="control-label"><span>SUSPENSION</span><b>${build.suspension.toUpperCase()}</b></div>${optionButtons("suspension", ["Comfort", "Sport", "Coilover"], { Comfort: "SOFT", Sport: "FIRM", Coilover: "TRACK" })}</section>
        <section class="control-section"><div class="control-label"><span>STEERING RESPONSE</span><b>${build.steering}%</b></div>${rangeControl("steering", 25, 100, "%")}</section>
        <section class="control-section"><div class="control-label"><span>BRAKE BIAS // FRONT</span><b>${build.brakeBias}%</b></div>${rangeControl("brakeBias", 40, 70, "%")}</section>
        <section class="control-section"><div class="control-label"><span>TIRE PRESSURE</span><b>${build.tirePressure} PSI</b></div>${rangeControl("tirePressure", 24, 40, "")}</section>
        ${[["tcs", "TRACTION CONTROL", "Reduces wheelspin on low-grip surfaces"], ["abs", "ANTI-LOCK BRAKES", "Maintains steering under hard braking"], ["esc", "STABILITY CONTROL", "Corrects sudden oversteer"]].map(([key, label, copy]) => `<section class="control-section"><div class="toggle-row"><div class="toggle-copy"><b>${label}</b><small>${copy}</small></div><button class="switch ${build[key] ? "is-on" : ""}" type="button" data-build-toggle="${key}" aria-pressed="${build[key]}"><i></i></button></div></section>`).join("")}`;
    }
  }

  function updatePerformanceUi() {
    const stats = getPerformance();
    $("#garageHp").innerHTML = `${stats.hp} <small>HP</small>`;
    $("#garageZero").innerHTML = `${stats.zeroToHundred.toFixed(1)} <small>SEC</small>`;
    $("#garageTopSpeed").innerHTML = `${stats.topSpeed} <small>KM/H</small>`;
    $("#classRating").innerHTML = `${stats.carClass} <em>${stats.rating}</em>`;
    $("#speedStat").style.width = `${stats.speed}%`;
    $("#accelStat").style.width = `${stats.acceleration}%`;
    $("#handlingStat").style.width = `${stats.handling}%`;
    $("#brakingStat").style.width = `${stats.braking}%`;
    $("#startHp").textContent = `${stats.hp} HP`;
    $("#startClass").textContent = `${stats.carClass} ${stats.rating}`;
    $("#startPowerBar").style.width = `${clamp(stats.rating / 10, 20, 100)}%`;
    const specName = stats.rating >= 825 ? "APEX SPEC" : stats.rating >= 710 ? "TRACK SPEC" : stats.rating >= 610 ? "STREET SPEC" : "ROAD SPEC";
    $("#activeBuildName").textContent = specName;
    $("#garageSubtitle").textContent = `2026 // AWD // ${specName}`;
    $("#tcsAssist").classList.toggle("is-on", build.tcs);
    $("#absAssist").classList.toggle("is-on", build.abs);
    $("#escAssist").classList.toggle("is-on", build.esc);
  }

  function drawGarage() {
    if (activeView !== "garage") return;
    const { width, height } = resizeCanvas(garageCanvas, garageContext);
    const context = garageContext;
    const time = performance.now() / 1000;
    context.clearRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * .5, height * .46, 20, width * .5, height * .46, Math.max(width, height) * .65);
    glow.addColorStop(0, "rgba(90,103,104,.17)"); glow.addColorStop(.5, "rgba(22,26,30,.04)"); glow.addColorStop(1, "rgba(0,0,0,.25)");
    context.fillStyle = glow; context.fillRect(0, 0, width, height);

    const floorY = height * .69;
    context.save(); context.strokeStyle = "rgba(255,255,255,.045)"; context.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
      context.beginPath(); context.moveTo(width / 2 + i * 21, floorY); context.lineTo(width / 2 + i * 120, height); context.stroke();
    }
    for (let y = floorY; y < height; y += Math.max(12, (y - floorY) * .23 + 12)) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
    context.restore();

    const baseScale = Math.min(width / 780, height / 610) * garageZoom;
    const centerX = width * .5;
    const centerY = height * .54 + Math.sin(time * .8) * 1.5;
    if (garageView === "top") {
      context.save();
      context.translate(centerX, centerY);
      context.rotate(-.22 + garageOrbit * .2);
      context.scale(baseScale * 4.1, baseScale * 4.1);
      drawCar(context, 0, 0, 0, 1, build.paint, false);
      context.restore();
    } else {
      drawGarageCar(context, centerX, centerY, baseScale, garageView === "side" ? 0 : .38 + garageOrbit, time);
    }
  }

  function drawGarageCar(context, cx, cy, scale, perspective, time) {
    context.save(); context.translate(cx, cy); context.scale(scale, scale);
    const length = perspective === 0 ? 510 : 470;
    const frontBias = perspective * 80;
    const ride = (build.rideHeight - 18) * .18;
    const bodyY = 15 - ride;

    if (build.neon) {
      context.fillStyle = rgba(build.accent, .22); context.shadowColor = build.accent; context.shadowBlur = 34;
      context.beginPath(); context.ellipse(0, 76, 230, 25, 0, 0, TAU); context.fill(); context.shadowBlur = 0;
    }
    context.fillStyle = "rgba(0,0,0,.58)"; context.beginPath(); context.ellipse(0, 86, 255, 37, 0, 0, TAU); context.fill();

    const wheelPositions = perspective === 0 ? [-170, 168] : [-156, 165];
    wheelPositions.forEach((wheelX, index) => {
      const wheelScale = index ? 1.06 + perspective * .2 : .97;
      context.save(); context.translate(wheelX + (index ? frontBias * .18 : -frontBias * .1), 55); context.scale(wheelScale, wheelScale);
      context.fillStyle = "#060708"; context.beginPath(); context.arc(0, 0, 53, 0, TAU); context.fill();
      context.strokeStyle = "#22282b"; context.lineWidth = 9; context.stroke();
      const rim = context.createRadialGradient(-8, -8, 2, 0, 0, 38); rim.addColorStop(0, "#d7dcda"); rim.addColorStop(.2, "#50585b"); rim.addColorStop(.65, "#1d2225"); rim.addColorStop(1, "#777e80");
      context.fillStyle = rim; context.beginPath(); context.arc(0, 0, 35, 0, TAU); context.fill();
      context.strokeStyle = build.wheels === "Track" ? build.accent : "#a1a7a7"; context.lineWidth = build.wheels === "Turbine" ? 5 : 4;
      const spokes = build.wheels === "Turbine" ? 9 : build.wheels === "Track" ? 6 : 5;
      for (let i = 0; i < spokes; i++) { context.save(); context.rotate(i * TAU / spokes + time * .03); context.beginPath(); context.moveTo(5, 0); context.lineTo(30, 0); context.stroke(); context.restore(); }
      context.fillStyle = build.accent; context.beginPath(); context.arc(0, 0, 6, 0, TAU); context.fill();
      context.restore();
    });

    if (build.spoiler !== "None") {
      context.fillStyle = "#0b0d0f";
      context.fillRect(-224, bodyY - (build.spoiler === "GT Wing" ? 77 : 48), 9, build.spoiler === "GT Wing" ? 70 : 40);
      if (build.spoiler === "GT Wing") {
        context.beginPath(); context.moveTo(-248, bodyY - 79); context.lineTo(-179, bodyY - 72); context.lineTo(-182, bodyY - 59); context.lineTo(-251, bodyY - 65); context.closePath(); context.fill();
      }
    }

    const bodyGradient = context.createLinearGradient(-240, bodyY - 80, 235, bodyY + 70);
    bodyGradient.addColorStop(0, shade(build.paint, -48));
    bodyGradient.addColorStop(.38, build.paint);
    bodyGradient.addColorStop(.65, build.finish === "Matte" ? shade(build.paint, -8) : shade(build.paint, 44));
    bodyGradient.addColorStop(1, shade(build.paint, -42));
    context.fillStyle = bodyGradient;
    context.beginPath();
    context.moveTo(-length / 2, bodyY + 36);
    context.quadraticCurveTo(-228, bodyY - 2, -190, bodyY - 17);
    context.lineTo(-93, bodyY - 31);
    context.lineTo(-33, bodyY - 105);
    context.quadraticCurveTo(5, bodyY - 128, 81, bodyY - 103);
    context.lineTo(151, bodyY - 39);
    context.quadraticCurveTo(208, bodyY - 26, length / 2 + frontBias * .16, bodyY + 6);
    context.lineTo(length / 2 + 8 + frontBias * .22, bodyY + 50);
    context.quadraticCurveTo(205, bodyY + 69, 156, bodyY + 68);
    context.quadraticCurveTo(130, bodyY + 16, 80, bodyY + 21);
    context.lineTo(-111, bodyY + 21);
    context.quadraticCurveTo(-145, bodyY + 16, -174, bodyY + 65);
    context.lineTo(-234, bodyY + 60); context.closePath(); context.fill();
    context.strokeStyle = rgba("#ffffff", build.finish === "Matte" ? .12 : .32); context.lineWidth = 2; context.stroke();

    if (build.bodyKit !== "Stock") {
      context.fillStyle = build.bodyKit === "Wide" ? "#111417" : shade(build.paint, -38);
      context.beginPath(); context.moveTo(-243, bodyY + 57); context.lineTo(244 + frontBias * .2, bodyY + 48); context.lineTo(237 + frontBias * .2, bodyY + 72); context.lineTo(-230, bodyY + 75); context.closePath(); context.fill();
      context.fillStyle = build.accent; context.fillRect(-120, bodyY + 69, 250, 3);
    }

    const glassAlpha = .58 + build.tint / 230;
    context.fillStyle = `rgba(8,16,21,${glassAlpha})`;
    context.beginPath(); context.moveTo(-20, bodyY - 102); context.quadraticCurveTo(10, bodyY - 117, 66, bodyY - 99); context.lineTo(126, bodyY - 42); context.lineTo(31, bodyY - 44); context.closePath(); context.fill();
    context.beginPath(); context.moveTo(-29, bodyY - 101); context.lineTo(-86, bodyY - 33); context.lineTo(19, bodyY - 43); context.closePath(); context.fill();
    context.strokeStyle = "rgba(190,225,232,.24)"; context.lineWidth = 2; context.stroke();
    context.fillStyle = "#111417"; context.fillRect(21, bodyY - 106, 5, 64);

    if (build.vinyl !== "None") {
      context.strokeStyle = build.accent; context.globalAlpha = .85;
      if (build.vinyl === "Racing" || build.vinyl === "Stripes") {
        context.lineWidth = build.vinyl === "Racing" ? 8 : 4;
        context.beginPath(); context.moveTo(-210, bodyY + 4); context.quadraticCurveTo(0, bodyY - 20, 220, bodyY + 2); context.stroke();
        if (build.vinyl === "Stripes") { context.lineWidth = 2; context.beginPath(); context.moveTo(-207, bodyY + 15); context.lineTo(218, bodyY + 12); context.stroke(); }
      } else {
        context.lineWidth = 7; context.beginPath(); context.moveTo(-180, bodyY + 20); context.lineTo(-68, bodyY - 20); context.lineTo(12, bodyY + 16); context.lineTo(137, bodyY - 15); context.stroke();
      }
      context.globalAlpha = 1;
    }

    context.fillStyle = "#d9fbff"; context.shadowColor = "#9cf2ff"; context.shadowBlur = 20;
    context.beginPath(); context.moveTo(198 + frontBias * .12, bodyY - 12); context.lineTo(237 + frontBias * .17, bodyY + 3); context.lineTo(231 + frontBias * .17, bodyY + 15); context.lineTo(194, bodyY + 4); context.closePath(); context.fill(); context.shadowBlur = 0;
    context.fillStyle = "#ff392e"; context.shadowColor = "#ff392e"; context.shadowBlur = 12; context.fillRect(-226, bodyY + 3, 34, 7); context.shadowBlur = 0;
    context.fillStyle = "rgba(0,0,0,.55)"; context.beginPath(); context.ellipse(210 + frontBias * .18, bodyY + 42, 25, 9, 0, 0, TAU); context.fill();
    context.restore();
  }

  function createMapCards() {
    const grid = $("#mapGrid");
    grid.innerHTML = maps.map((map, index) => `
      <button class="map-card ${index === selectedMapIndex ? "is-selected" : ""}" type="button" data-map-index="${index}" data-category="${map.category}" style="--terrain:${map.terrain};--accent:${map.accent}">
        <div class="map-card-preview"><canvas aria-hidden="true"></canvas><span class="map-card-index">${pad(index + 1)}</span><span class="map-card-weather">${map.weather}</span><span class="map-card-selected">ACTIVE ROUTE</span></div>
        <div class="map-card-copy"><span>${map.region}</span><h3>${map.name.toUpperCase()}</h3><div class="map-card-meta"><span>${map.length}</span><span>DIFF <b>${"◆".repeat(map.difficulty)}${"◇".repeat(5 - map.difficulty)}</b></span></div></div>
      </button>`).join("");
    $$(".map-card", grid).forEach((card) => card.addEventListener("click", () => openMapDetail(Number(card.dataset.mapIndex))));
  }

  function drawRoutePreview(canvas, map, detail = false) {
    const context = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, shade(map.terrain, 14)); gradient.addColorStop(1, shade(map.terrain2, -25));
    context.fillStyle = gradient; context.fillRect(0, 0, width, height);

    const random = seededRandom(map.seed + (detail ? 800 : 400));
    for (let i = 0; i < (detail ? 45 : 22); i++) {
      context.fillStyle = rgba(map.accent, .05 + random() * .09);
      context.beginPath(); context.arc(random() * width, random() * height, 1 + random() * (detail ? 5 : 3), 0, TAU); context.fill();
    }
    context.strokeStyle = "rgba(255,255,255,.04)"; context.lineWidth = 1;
    for (let x = 0; x < width; x += 32) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke(); }
    for (let y = 0; y < height; y += 32) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }

    const padding = detail ? 43 : 28;
    const scale = Math.min((width - padding * 2) / map.width, (height - padding * 2) / map.height);
    const offsetX = (width - map.width * scale) / 2;
    const offsetY = (height - map.height * scale) / 2;
    context.save(); context.translate(offsetX, offsetY); context.scale(scale, scale);
    pathCanvas(context, map.path); context.lineCap = "round"; context.lineJoin = "round"; context.strokeStyle = "rgba(0,0,0,.5)"; context.lineWidth = detail ? 72 : 90; context.stroke();
    pathCanvas(context, map.path); context.strokeStyle = rgba(map.accent, detail ? .9 : .78); context.lineWidth = detail ? 19 : 25; context.shadowColor = map.accent; context.shadowBlur = detail ? 25 : 14; context.stroke(); context.shadowBlur = 0;
    pathCanvas(context, map.path); context.setLineDash([32, 42]); context.strokeStyle = "rgba(255,255,255,.65)"; context.lineWidth = 4; context.stroke(); context.setLineDash([]);
    const start = map.path[0]; context.fillStyle = "#f8faf5"; context.beginPath(); context.arc(start.x, start.y, detail ? 28 : 34, 0, TAU); context.fill(); context.strokeStyle = map.accent; context.lineWidth = 12; context.stroke();
    context.restore();
  }

  function drawAllMapPreviews() {
    $$(".map-card").forEach((card, index) => drawRoutePreview($("canvas", card), maps[index], false));
  }

  function openMapDetail(index) {
    detailMapIndex = index;
    const map = maps[index];
    discovered.add(map.id);
    saveJson("apex-drive-discovered", [...discovered]);
    $("#detailNumber").textContent = pad(index + 1);
    $("#detailRegion").textContent = map.region;
    $("#detailName").innerHTML = `${map.display[0]} <em>${map.display[1]}</em>`;
    $("#detailDescription").textContent = map.description;
    $("#detailLength").textContent = map.length;
    $("#detailGrip").textContent = map.gripLabel;
    $("#detailDifficulty").textContent = `${pad(map.difficulty)} / 05`;
    $("#detailBest").textContent = formatTime(bestTimes[map.id]);
    $("#detailTags").innerHTML = [map.weather, map.surface, map.category.toUpperCase()].map((tag) => `<span>${tag}</span>`).join("");
    $("#mapDetail").style.setProperty("--detail-accent", map.accent);
    $("#mapDetail").classList.add("is-open");
    $("#mapDetail").setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => drawRoutePreview($("#detailMapCanvas"), map, true));
    updateProgressUi();
  }

  function updateProgressUi() {
    const count = discovered.size;
    $("#routesDiscovered").innerHTML = `${pad(count)} <small>/ 10</small>`;
    $("#discoveryBar").style.width = `${count * 10}%`;
    $("#driverLevel").textContent = pad(7 + Math.floor(count / 2));
    $("#xpBar").style.width = `${20 + count * 7}%`;
  }

  function bindEvents() {
    $$('[data-view-target]').forEach((button) => button.addEventListener("click", () => showView(button.dataset.viewTarget)));
    $$(".mode-selector button").forEach((button) => button.addEventListener("click", () => {
      drivingMode = button.dataset.mode;
      $$(".mode-selector button").forEach((item) => item.classList.toggle("is-active", item === button));
      $("#driveModeLabel").textContent = drivingMode === "time" ? "TIME ATTACK" : "FREE DRIVE";
      updateHud(true);
    }));
    $("#startDriveButton").addEventListener("click", startDrive);
    $("#pauseButton").addEventListener("click", () => togglePause());
    $("#resumeButton").addEventListener("click", () => togglePause(false));
    $("#restartButton").addEventListener("click", () => { resetSession(); togglePause(false); });
    $("#driveAgainButton").addEventListener("click", startDrive);
    $("#mapDetailClose").addEventListener("click", () => { $("#mapDetail").classList.remove("is-open"); $("#mapDetail").setAttribute("aria-hidden", "true"); });
    $("#selectMapButton").addEventListener("click", () => selectMap(detailMapIndex, true));

    $$(".map-filters button").forEach((button) => button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      $$(".map-filters button").forEach((item) => item.classList.toggle("is-active", item === button));
      $$(".map-card").forEach((card) => card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter));
      requestAnimationFrame(drawAllMapPreviews);
    }));

    $$(".customizer-tabs button").forEach((button) => button.addEventListener("click", () => {
      customTab = button.dataset.customTab;
      $$(".customizer-tabs button").forEach((item) => item.classList.toggle("is-active", item === button));
      renderCustomizer();
    }));

    $("#customizerContent").addEventListener("click", (event) => {
      const valueButton = event.target.closest("[data-build-key]");
      const toggleButton = event.target.closest("[data-build-toggle]");
      if (valueButton) {
        const key = valueButton.dataset.buildKey;
        const raw = valueButton.dataset.buildValue;
        build[key] = /^\d+$/.test(raw) ? Number(raw) : raw;
        renderCustomizer(); updatePerformanceUi();
      } else if (toggleButton) {
        const key = toggleButton.dataset.buildToggle;
        build[key] = !build[key];
        renderCustomizer(); updatePerformanceUi();
      }
    });
    $("#customizerContent").addEventListener("input", (event) => {
      const range = event.target.closest("[data-build-range]");
      if (!range) return;
      const key = range.dataset.buildRange;
      build[key] = Number(range.value);
      range.style.setProperty("--range", `${(Number(range.value) - Number(range.min)) / (Number(range.max) - Number(range.min)) * 100}%`);
      const output = $(`[data-range-value='${key}']`, $("#customizerContent"));
      if (output) output.textContent = `${range.value}${["tint", "steering", "brakeBias"].includes(key) ? "%" : ""}`;
      updatePerformanceUi();
    });
    $("#applyBuildButton").addEventListener("click", () => {
      saveJson("apex-drive-build", build);
      showToast("BUILD APPLIED // READY TO DRIVE");
      $("#applyBuildButton b").textContent = "SAVED";
      setTimeout(() => { $("#applyBuildButton b").textContent = "READY"; }, 1300);
    });
    $("#resetBuildButton").addEventListener("click", () => {
      build = { ...defaultBuild };
      saveJson("apex-drive-build", build);
      renderCustomizer(); updatePerformanceUi(); showToast("FACTORY BUILD RESTORED");
    });
    $$(".car-angle-switcher button").forEach((button) => button.addEventListener("click", () => {
      garageView = button.dataset.angle;
      garageOrbit = 0;
      $$(".car-angle-switcher button").forEach((item) => item.classList.toggle("is-active", item === button));
    }));

    let draggingGarage = false;
    let lastGarageX = 0;
    garageCanvas.addEventListener("pointerdown", (event) => { draggingGarage = true; lastGarageX = event.clientX; garageCanvas.setPointerCapture(event.pointerId); });
    garageCanvas.addEventListener("pointermove", (event) => { if (draggingGarage) { garageOrbit = clamp(garageOrbit + (event.clientX - lastGarageX) * .006, -.65, .65); lastGarageX = event.clientX; } });
    garageCanvas.addEventListener("pointerup", () => { draggingGarage = false; });
    garageCanvas.addEventListener("wheel", (event) => { event.preventDefault(); garageZoom = clamp(garageZoom - event.deltaY * .0007, .78, 1.25); }, { passive: false });

    const keyMap = {
      KeyW: "throttle", ArrowUp: "throttle", KeyS: "brake", ArrowDown: "brake",
      KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
      Space: "handbrake", ShiftLeft: "nitro", ShiftRight: "nitro"
    };
    window.addEventListener("keydown", (event) => {
      if (keyMap[event.code]) { input[keyMap[event.code]] = true; if (game.running) event.preventDefault(); }
      if (event.code === "KeyR" && game.running && !event.repeat) { resetCar(true); showToast("CAR RESET TO ROUTE"); }
      if (event.code === "Escape" && activeView === "drive") togglePause();
    });
    window.addEventListener("keyup", (event) => { if (keyMap[event.code]) input[keyMap[event.code]] = false; });
    window.addEventListener("blur", () => { Object.keys(input).forEach((key) => { input[key] = false; }); if (game.running && !game.paused) togglePause(true); });

    $$('[data-touch]').forEach((button) => {
      const map = { throttle: "throttle", brake: "brake", left: "left", right: "right" };
      const key = map[button.dataset.touch];
      const release = () => { input[key] = false; button.classList.remove("is-pressed"); };
      button.addEventListener("pointerdown", (event) => { event.preventDefault(); input[key] = true; button.classList.add("is-pressed"); button.setPointerCapture(event.pointerId); });
      button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("pointerleave", release);
    });

    $("#soundButton").addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      saveJson("apex-drive-sound", soundEnabled);
      $("#soundButton").classList.toggle("is-muted", !soundEnabled);
      $("#soundButton").setAttribute("aria-pressed", String(soundEnabled));
      if (soundEnabled) initAudio();
      updateAudio();
      showToast(soundEnabled ? "ENGINE AUDIO ON" : "ENGINE AUDIO MUTED");
    });
    $("#fullscreenButton").addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen();
      } catch (_) { showToast("FULLSCREEN IS NOT AVAILABLE"); }
    });
    document.addEventListener("fullscreenchange", () => $("#fullscreenButton").classList.toggle("is-active", Boolean(document.fullscreenElement)));
    window.addEventListener("resize", () => { if (activeView === "maps") requestAnimationFrame(drawAllMapPreviews); });
  }

  function animationLoop(timestamp) {
    const dt = Math.min((timestamp - game.lastFrame) / 1000, .033);
    game.lastFrame = timestamp;
    updatePhysics(dt);
    if (activeView === "drive") drawGame();
    if (activeView === "garage") drawGarage();
    requestAnimationFrame(animationLoop);
  }

  function initialize() {
    createMapCards();
    bindEvents();
    $("#soundButton").classList.toggle("is-muted", !soundEnabled);
    $("#soundButton").setAttribute("aria-pressed", String(soundEnabled));
    updateSelectedMapUi();
    updatePerformanceUi();
    updateProgressUi();
    renderCustomizer();
    resetSession();
    game.running = false;
    $("#driveHud").classList.remove("is-visible");
    requestAnimationFrame(animationLoop);
  }

  initialize();
})();
