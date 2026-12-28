/* All sound is synthesised here: phonk sequencer, Mio CVT engine, meme SFX. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {});
  let ac = null, master, music, sfx, eng, verb, lp, noiseBuf, mode = "full", timer = 0, step = 0, nextT = 0, bpm = 116, heat = 0, playing = false, E = null, lastV = 0;
  const safe = (f) => function () { if (!ac || ac.state === "closed") return; try { return f.apply(null, arguments); } catch (e) { /* audio must never stop the game */ } };
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function init() {
    if (ac) { resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
      const limiter = ac.createDynamicsCompressor(); limiter.threshold.value = -11; limiter.ratio.value = 9; limiter.attack.value = 0.004; limiter.release.value = 0.18;
      const sat = ac.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } sat.curve = curve; sat.oversample = "2x";
      const body = ac.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 200; body.Q.value = 0.8; body.gain.value = 2.5;
      const air = ac.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 9500; air.gain.value = -4;
      master = ac.createGain(); master.gain.value = 0.8; master.connect(sat); sat.connect(body); body.connect(air); air.connect(limiter); limiter.connect(ac.destination);
      const sr = ac.sampleRate, len = Math.floor(sr * 1.3), ir = ac.createBuffer(2, len, sr);   // street chamber + slapback
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.5; const s = Math.floor(sr * (0.11 + ch * 0.024)); for (let i = 0; i < 300; i++) d[s + i] += (1 - i / 300) * 0.5; }
      const cv = ac.createConvolver(); cv.buffer = ir; verb = ac.createGain(); verb.gain.value = 0.5; verb.connect(cv); cv.connect(master);
      lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.7;
      music = ac.createGain(); sfx = ac.createGain(); eng = ac.createGain(); lp.connect(music); music.connect(master); sfx.connect(master); eng.connect(master);
      noiseBuf = ac.createBuffer(1, sr, sr); const n = noiseBuf.getChannelData(0); for (let i = 0; i < sr; i++) n[i] = Math.random() * 2 - 1;
      applyMode(); resume();
    } catch (e) { ac = null; }
  }
  function resume() { if (ac && ac.state !== "running" && ac.state !== "closed") { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } }
  function applyMode() { if (!ac) return; const t = ac.currentTime; music.gain.setTargetAtTime(mode === "full" ? 0.62 : 0, t, 0.05); sfx.gain.setTargetAtTime(mode === "muted" ? 0 : 0.95, t, 0.03); eng.gain.setTargetAtTime(mode === "muted" ? 0 : 1, t, 0.03); }
  function setMode(m) { mode = m; applyMode(); }
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) { const p = ac.suspend(); if (p && p.catch) p.catch(() => {}); } else resume(); });
  ["pointerdown", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, resume, { passive: true }));

  function out(dest, pan, wet) {
    const g = ac.createGain(); let tail = g;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); tail = p; }
    tail.connect(dest); if (wet) { const w = ac.createGain(); w.gain.value = wet; tail.connect(w); w.connect(verb); } return g;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(type, f0, f1, t, a, peak, d, dest, pan, wet) { const o = ac.createOscillator(), g = out(dest, pan, wet); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + a + d); env(g, t, a, peak, d); o.connect(g); o.start(t); o.stop(t + a + d + 0.03); return o; }
  function noise(ft, f0, f1, q, t, a, peak, d, dest, pan, wet) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = ft; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + a + d); const g = out(dest, pan, wet); env(g, t, a, peak, d); s.connect(f); f.connect(g); s.start(t, Math.random() * 0.8); s.stop(t + a + d + 0.03); }

  /* ---- sequencer: four bars, F minor ---- */
  const ROOT = [29, 29, 25, 27];
  const BELL = [[65, 0, 0, 68, 0, 0, 65, 0, 63, 0, 65, 0, 60, 0, 0, 0], [65, 0, 0, 68, 0, 0, 72, 0, 70, 0, 68, 0, 65, 0, 63, 0], [61, 0, 0, 65, 0, 0, 68, 0, 65, 0, 61, 0, 65, 0, 0, 68], [63, 0, 0, 67, 0, 0, 70, 0, 67, 0, 63, 0, 60, 0, 63, 0]];
  function bell(t, n, v) { const f = hz(n + 12); for (const [m, g, d] of [[1, 0.13, 0.17], [1.503, 0.1, 0.12]]) osc("square", f * m, f * m * 0.995, t, 0.002, v * g, d, lp, 0.12, 0.22); }
  function tick(t) {
    const s = step % 16, bar = (step >> 4) % 4, root = ROOT[bar], six = 15 / bpm;
    if ([0, 6, 10].includes(s) || (heat > 0.5 && s === 14)) { osc("sine", 150, 41, t, 0.003, 0.95, 0.34, music); osc("triangle", 900, 60, t, 0.001, 0.22, 0.03, music); }
    if (s === 4 || s === 12) { noise("bandpass", 1900, 1500, 0.8, t, 0.002, 0.42, 0.15, music, 0, 0.25); osc("triangle", 215, 130, t, 0.002, 0.28, 0.09, music); }
    if (s % 2 === 0 || heat > 0.3) noise("highpass", 8200, 8200, 0.6, t, 0.001, s % 4 === 2 ? 0.17 : 0.09, 0.035, music, s & 2 ? 0.3 : -0.3);
    if ((s === 7 || s === 15) && heat > 0.15) for (let k = 0; k < 3; k++) noise("highpass", 9000, 9000, 0.6, t + (k * six) / 3, 0.001, 0.09, 0.025, music, -0.35 + k * 0.35);
    const nt = root + (s % 4 === 2 ? 12 : 0); if (s % 2 === 0) { osc("sawtooth", hz(nt), hz(nt), t, 0.006, 0.36, six * 1.55, lp); osc("sine", hz(root), hz(root), t, 0.006, 0.3, six * 1.5, music); }
    const b = BELL[bar][s]; if (b && (step >> 4) % 8 >= 1) bell(t, b, 0.8 + heat * 0.35);
    if (s === 0) for (const [k, p] of [[24, -0.5], [31, 0.5], [bar === 0 || bar === 1 ? 39 : 40, 0]]) osc("sawtooth", hz(root + k), hz(root + k) * 1.002, t, 0.25, 0.042, six * 14, lp, p, 0.4);
    step++;
  }
  function pump() {
    if (!ac || ac.state !== "running") return;
    if (nextT < ac.currentTime - 0.2) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.14) { if (mode === "full") safe(tick)(nextT); else step++; nextT += 15 / bpm; }
  }
  const start = safe(() => { if (playing) return; playing = true; step = 0; nextT = ac.currentTime + 0.06; clearInterval(timer); timer = setInterval(pump, 30); });
  function stop() { playing = false; clearInterval(timer); }
  const setHeat = safe((h) => { heat += (h - heat) * 0.08; bpm = 116 + 22 * heat; lp.frequency.setTargetAtTime(1500 + 6500 * heat * heat + 900 * heat, ac.currentTime, 0.2); });

  /* ---- Mio engine: CVT holds revs, pitch follows speed ---- */
  const engineOn = safe(() => {
    if (E) return; const g = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createOscillator(), b = ac.createOscillator(), n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(), am = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    a.type = "sawtooth"; b.type = "triangle"; f.type = "lowpass"; f.Q.value = 2; g.gain.value = 0; n.buffer = noiseBuf; n.loop = true; nf.type = "bandpass"; nf.frequency.value = 420; nf.Q.value = 0.9; ng.gain.value = 0.1; am.gain.value = 0.7; lfo.type = "square"; lg.gain.value = 0.3;
    a.connect(f); b.connect(f); n.connect(nf); nf.connect(ng); ng.connect(f); f.connect(am); lfo.connect(lg); lg.connect(am.gain); am.connect(g); g.connect(eng); [a, b, n, lfo].forEach((o) => o.start()); E = { g, f, a, b, lfo, nf, ng };
  });
  const engine = safe((v, boost, wheelie) => {          // v: 0..1.4
    if (!E) return; const t = ac.currentTime, r = 46 + v * 62 + (boost ? 24 : 0) + wheelie * 14; lastV = v;
    E.a.frequency.setTargetAtTime(r, t, 0.09); E.b.frequency.setTargetAtTime(r * 2.01, t, 0.09); E.lfo.frequency.setTargetAtTime(r / 3.6, t, 0.1); E.f.frequency.setTargetAtTime(360 + v * 720 + (boost ? 700 : 0), t, 0.1); E.nf.frequency.setTargetAtTime(320 + v * 500, t, 0.1); E.g.gain.setTargetAtTime(0.13 + v * 0.05 + (boost ? 0.04 : 0), t, 0.08);
  });
  const engineOff = safe(() => { if (E) E.g.gain.setTargetAtTime(0, ac.currentTime, 0.12); });

  const now = () => ac.currentTime;
  const S = {
    ui() { osc("triangle", 660, 880, now(), 0.003, 0.2, 0.07, sfx); },
    horn() { const t = now(); for (const d of [0, 0.15]) for (const f of [452, 566]) osc("square", f, f, t + d, 0.005, 0.15, 0.1, sfx, 0, 0.5); },
    lift() { const t = now(); osc("sawtooth", 520, 1250, t, 0.01, 0.08, 0.09, sfx); noise("bandpass", 1600, 3200, 4, t, 0.01, 0.2, 0.12, sfx); },
    scrape() { noise("bandpass", 3600 + Math.random() * 1800, 5200, 3, now(), 0.004, 0.09, 0.06, sfx, Math.random() - 0.5); },
    near(pan, n) { const t = now(); noise("bandpass", 1700, 340, 1.1, t, 0.05, 0.6, 0.3, sfx, pan, 0.2); osc("sawtooth", 260, 130, t, 0.04, 0.09, 0.26, sfx, pan); const sc = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22], k = 72 + sc[Math.min(9, n - 1)]; osc("sine", hz(k), hz(k), t + 0.05, 0.003, 0.24, 0.26, sfx, pan * 0.5, 0.35); osc("sine", hz(k + 7), hz(k + 7), t + 0.12, 0.003, 0.19, 0.3, sfx, pan * 0.5, 0.35); },
    meong(pan) { const t = now(), o = ac.createOscillator(), f = ac.createBiquadFilter(), g = out(sfx, pan, 0.25); o.type = "sawtooth"; f.type = "bandpass"; f.Q.value = 3.2; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(860, t + 0.13); o.frequency.linearRampToValueAtTime(430, t + 0.5); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2300, t + 0.17); f.frequency.linearRampToValueAtTime(700, t + 0.5); env(g, t, 0.04, 0.75, 0.46); o.connect(f); f.connect(g); o.start(t); o.stop(t + 0.56); },
    bump() { const t = now(); osc("sine", 130, 44, t, 0.002, 0.9, 0.2, sfx); osc("sine", 120, 48, t + 0.13, 0.002, 0.7, 0.18, sfx); noise("lowpass", 900, 200, 0.7, t, 0.002, 0.5, 0.12, sfx); const o = osc("triangle", 210, 480, t + 0.16, 0.005, 0.22, 0.45, sfx), l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 19; lg.gain.value = 70; l.connect(lg); lg.connect(o.frequency); l.start(t + 0.16); l.stop(t + 0.7); },
    jengat() { const t = now(); [65, 69, 72, 77].forEach((n, i) => osc("square", hz(n), hz(n), t + i * 0.055, 0.003, 0.09, 0.1, sfx, 0, 0.3)); },
    kopi() { const t = now(); for (let i = 0; i < 5; i++) noise("bandpass", 500 + i * 190, 900 + i * 260, 7, t + i * 0.055, 0.008, 0.55, 0.045, sfx); osc("sine", 500, 1300, t + 0.3, 0.01, 0.2, 0.2, sfx, 0, 0.3); },
    gorengan() { const t = now(); for (let i = 0; i < 6; i++) noise("highpass", 2600 + Math.random() * 2500, 3000, 1, t + i * 0.052 + Math.random() * 0.02, 0.001, 0.5, 0.028, sfx, Math.random() - 0.5); osc("triangle", 330, 495, t + 0.34, 0.005, 0.2, 0.2, sfx); },
    bensin() { const t = now(); for (let i = 0; i < 4; i++) osc("sine", 210 + i * 45, 440 + i * 60, t + i * 0.085, 0.01, 0.45, 0.06, sfx); S.pop(t + 0.38); S.pop(t + 0.47); },
    ayce() { const t = now(); noise("highpass", 5200, 3800, 0.6, t, 0.02, 0.22, 0.6, sfx); [60, 64, 67, 72, 76].forEach((n, i) => osc("triangle", hz(n), hz(n), t + i * 0.07, 0.004, 0.24, 0.24, sfx, 0, 0.4)); },
    pop(t) { t = t || now(); noise("bandpass", 900, 180, 0.9, t, 0.001, 0.75, 0.07, sfx, 0, 0.25); osc("square", 170, 50, t, 0.001, 0.22, 0.06, sfx); },
    shield() { const t = now(); S.gorengan(); osc("sine", 180, 60, t, 0.002, 0.7, 0.2, sfx); },
    cough() { const t = now(); for (let i = 0; i < 3; i++) noise("lowpass", 420, 160, 2, t + i * 0.12, 0.008, 0.5, 0.06, sfx); },
    milestone() { const t = now(); [65, 72, 77, 80].forEach((n, i) => osc("sawtooth", hz(n), hz(n), t + i * 0.08, 0.005, 0.1, 0.3, sfx, (i - 1.5) / 3, 0.5)); },
    crash() { const t = now(); osc("sine", 120, 26, t, 0.002, 1, 0.9, sfx, 0, 0.3); noise("lowpass", 3600, 160, 0.7, t, 0.002, 1, 0.5, sfx, 0, 0.4); for (let i = 0; i < 9; i++) { const f = 700 + Math.random() * 2600; osc("square", f, f * 0.96, t + 0.05 + i * 0.075 + Math.random() * 0.04, 0.001, 0.11 * (1 - i / 11), 0.09, sfx, Math.random() * 1.4 - 0.7, 0.4); } osc("sawtooth", 420, 24, t + 0.3, 0.02, 0.26, 1.25, sfx, 0, 0.3); }
  };
  const play = (k, a, b) => safe(() => S[k](a, b))();
  MIO.audio = { init, setMode, start, stop, setHeat, engineOn, engine, engineOff, play, state: () => (ac ? ac.state : "none") };
})();
