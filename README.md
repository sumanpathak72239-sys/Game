# 🚐 Omni Drive

A complete, playable **3D touch driving game** for Android browsers (and desktop) — drive a boxy
mini van inspired by the classic Indian Omni through traffic-filled streets, bazaars, dusky
highways and midnight runs. No frameworks, no build step, no external assets: open `index.html`
and drive.

![Omni Drive](icons/icon-192.png)

## ▶ Play

Serve the folder with any static server (recommended so the PWA manifest works):

```bash
python3 -m http.server 3000
# open http://localhost:3000  (on your phone: http://<your-pc-ip>:3000)
```

## 🎮 Controls (touch + keyboard)

| Action            | Touch                | Keyboard      |
|-------------------|----------------------|---------------|
| Steer             | ◀ ▶ buttons          | ← → / A D     |
| Gas               | ▲ GAS button         | ↑ / W         |
| Brake             | ▼ BRAKE button       | ↓ / S         |
| Reverse gear      | D/R button           | G / Shift     |
| Horn              | 📢 button            | Space / H     |
| Pause / restart   | ⏸ / ↻ buttons        | P / R         |

## 🏁 Gameplay

- **10 levels** with real progression: longer routes, heavier traffic, day → dusk → night → dawn
- **Checkpoints** under red-striped gates (+5 🪙 each) and a FINISH banner gate
- **Coins** in lane runs, zig-zags and risky roadside shoulders
- **Traffic AI** — autos, cars, trucks ("HORN OK PLEASE"), buses keep left and follow;
  oncoming traffic in the right lanes
- **Crash system** — hard hits cost ❤️; three hearts and the van is wrecked (game over + restart)
- **Reverse gear**, working two-tone **horn**, speed breakers, wrong-way warning
- **Day & night** with glowing windows, street-lamp pools of light, working headlight beams, stars & moon
- **Persistence** — level unlocks, per-level best coins and a lifetime coin bank (localStorage)
- Start / pause / game-over / level-complete screens, coin + level + checkpoint counters,
  speedometer and a level progress bar

## 🛠 Tech

- [Three.js r128](https://threejs.org) (vendored, no CDN needed)
- All models, textures and signs are **procedurally generated** (canvas textures + merged
  buffer geometry) — the whole game ships as a few small JS files
- Web Audio API engine hum, horn and effects — no audio files
- 100% original artwork & names — no copyrighted branding

## 📁 Layout

```
index.html          game shell + screens/HUD markup
css/style.css       HUD, touch controls, screens
js/three.min.js     Three.js r128 (vendored)
js/BufferGeometryUtils.js
js/audio.js         Web Audio sound kit
js/models.js        van/traffic builders + procedural textures
js/world.js         10 level configs, day/night presets, street builder
js/game.js          physics, traffic AI, collisions, camera, game states
manifest.json       installable web app
icons/              app icons
docs/               screenshots
```
