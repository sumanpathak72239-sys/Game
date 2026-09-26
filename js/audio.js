/* Omni Drive — audio.js : Web Audio sound kit (no external files) */
'use strict';
window.Sfx = (function () {
  let ctx = null, master = null, muted = false;
  let engOsc1 = null, engOsc2 = null, engGain = null, engFilter = null, engineOn = false;

  function now() { return ctx.currentTime; }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
  }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, now(), 0.02);
  }

  /* ---------- engine loop ---------- */
  function startEngine() {
    if (!ctx || engineOn) return;
    engineOn = true;
    engOsc1 = ctx.createOscillator(); engOsc1.type = 'sawtooth';
    engOsc2 = ctx.createOscillator(); engOsc2.type = 'square';
    engFilter = ctx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 420; engFilter.Q.value = 1.2;
    engGain = ctx.createGain(); engGain.gain.value = 0;
    engOsc1.connect(engFilter); engOsc2.connect(engFilter);
    engFilter.connect(engGain); engGain.connect(master);
    engOsc1.start(); engOsc2.start();
    engineStartBlip();
  }
  function engineStartBlip() {
    if (!engOsc1) return;
    const t = now();
    engOsc1.frequency.setValueAtTime(38, t);
    engOsc1.frequency.linearRampToValueAtTime(150, t + 0.5);
    engOsc1.frequency.linearRampToValueAtTime(70, t + 0.9);
    engGain.gain.cancelScheduledValues(t);
    engGain.gain.setValueAtTime(0.0001, t);
    engGain.gain.linearRampToValueAtTime(0.14, t + 0.12);
  }
  function updateEngine(speed, throttle, playing) {
    if (!ctx || !engOsc1) return;
    const t = now();
    const sp = Math.abs(speed);
    const f = 42 + sp * 4.6 + throttle * 14;
    engOsc1.frequency.setTargetAtTime(f, t, 0.06);
    engOsc2.frequency.setTargetAtTime(f * 0.503, t, 0.06);
    engFilter.frequency.setTargetAtTime(300 + sp * 26 + throttle * 240, t, 0.08);
    const g = playing ? (0.05 + throttle * 0.05 + (sp / 22) * 0.035) : 0;
    engGain.gain.setTargetAtTime(g, t, 0.09);
  }
  function stopEngine() {
    if (!ctx || !engineOn) return;
    engineOn = false;
    try { engOsc1.stop(); engOsc2.stop(); } catch (e) {}
    engOsc1 = engOsc2 = null;
  }

  /* ---------- one-shots ---------- */
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx) return;
    const t = now() + (when || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, when, low) {
    if (!ctx) return;
    const t = now() + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = ctx.createGain(); g.gain.value = vol || 0.3;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  const api = {
    init, setMuted, startEngine, stopEngine, updateEngine,
    get muted() { return muted; },
    horn() { // classic two-tone desi horn
      tone(495, 0.32, 'triangle', 0.24, 0, 505);
      tone(620, 0.32, 'triangle', 0.18, 0, 632);
      tone(495, 0.22, 'triangle', 0.22, 0.4);
      tone(620, 0.22, 'triangle', 0.16, 0.4);
    },
    coin() { tone(988, 0.07, 'square', 0.12); tone(1319, 0.16, 'square', 0.12, 0.06); },
    checkpoint() { tone(660, 0.12, 'triangle', 0.2); tone(880, 0.12, 'triangle', 0.2, 0.1); tone(1109, 0.25, 'triangle', 0.22, 0.2); },
    dent() { noise(0.16, 0.3, 0, 600); tone(160, 0.15, 'sawtooth', 0.22, 0, 70); },
    breaker() { noise(0.1, 0.22, 0, 300); tone(90, 0.1, 'sine', 0.25, 0, 55); },
    crash() {
      noise(0.5, 0.5, 0, 500);
      tone(120, 0.4, 'sawtooth', 0.3, 0, 40);
      tone(75, 0.6, 'sine', 0.3, 0.05, 30);
    },
    complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.2, i * 0.11)); },
    click() { tone(700, 0.05, 'square', 0.08); }
  };
  return api;
})();
