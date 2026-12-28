/* Game loop, scoring, wheelie physics, input, screens. */
(function () {
  "use strict";
  const MIO = window.MIO, CFG = window.MIO_CONFIG, R = MIO.road, A = MIO.audio, SP = CFG.SPEED, U = 110;   // U: world units/s per km/h
  const $ = (id) => document.getElementById(id), body = document.body, cv = $("game"), c = cv.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const store = { get(k, d) { try { const v = localStorage.getItem("mio." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("mio." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const best = store.get("best", { score: 0, km: 0, combo: 0 });
  let unlocked = CFG.PRAMUKA_OPEN_FROM_START || store.get("pramuka", false), skin = store.get("skin", CFG.DEFAULT_SKIN), slides = store.get("slides", false), sound = store.get("sound", CFG.SOUND_DEFAULT);
  if (skin === "pramuka" && !unlocked) skin = "adidas";
  let screen = "load", last = 0, W = 0, H = 0, hudT = 0, frame = null, uiFace = "";
  const view = { W: 0, H: 0, horizon: 0, py: 0, half: 0 }, key = { left: 0, right: 0, wheelie: 0, brake: 0 };
  let drag = null, parts = [], pops = [];

  const G = { ents: [] };
  function reset(mode) {
    Object.assign(G, { mode, pos: 0, x: 0, vx: 0, v: SP.start * U, cruise: SP.start * U, time: 0, score: 0, combo: 0, maxCombo: 0, comboT: 0, top: 0, ents: [], count: 0, dist: 0,
      pitch: 0, stam: 1, locked: false, kopi: 0, bensin: 0, ayce: 0, shield: false, wobble: 0, hitstop: 0, shake: 0, shakeDir: 0, bonceng: 0, bonDone: false, bonNext: 2,
      face: "face-smile", faceT: 1.8, turn: 1, turnV: 0, shades: 0, stamp: 0, mile: 0, sky: 0, roll: 0, crashT: 0, blink: 0, blinkT: 0, glance: 9, flash: 0, tilt: 0, grind: 0, jengat: 0, coughT: 0, clears: 0 });
    R.reset(mode === "menu"); MIO.obstacles.reset(); parts = []; pops = [];
  }
  G.onEmak = (e) => { if (Math.abs(e.x - G.x) < 0.9) look("face-panic", 1.2, 2); };

  /* priority: 3 crash, 2 danger, 1 joy, 0 idle */
  let facePri = 0;
  function look(f, t, pri) { if (G.faceT > 0 && pri < facePri) return; G.face = f; G.faceT = t; facePri = pri; }
  function pop(txt, col, x, y, size) { if (pops.length > 5) pops.shift(); pops.push({ txt, col: col || "#FFB02E", x: x === undefined ? W / 2 : x, y: y || H * 0.4, s: size || 34, t: 0 }); }
  function burst(n, x, y, col, sp, up) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), r: 2 + Math.random() * 5, t: 0, life: 0.5 + Math.random() * 0.6, col: col[i % col.length], g: 900 }); } }
  const riderX = () => W / 2 + G.x * view.half * 0.25;
  const scale = () => Math.min(view.half * 0.0044, H * 0.00152);

  function combo(add, x, label) {
    G.combo = Math.min(99, G.combo + 1); G.comboT = CFG.COMBO_SECONDS; G.maxCombo = Math.max(G.maxCombo, G.combo);
    G.score += add * mult(); pop(label, "#FFD23F", x, H * 0.44, 38);
    if (G.combo >= 4) look("face-laugh", 1.4, 1);
  }
  const mult = () => Math.max(1, Math.min(10, G.combo)) * (G.ayce > 0 ? 2 : 1);

  function collide(e) {
    const x = riderX(), y = view.py;
    if (e.d.pick) {
      e.gone = true; A.play(e.k); look("face-laugh", 1.8, 1); burst(14, x, y - 130 * scale(), ["#FFD23F", "#FFF1D6", "#FF8A3C"], 260, 90); G.score += 100 * mult();
      if (e.k === "kopi") { G.kopi = CFG.BOOST.kopi; pop("KOPI TURBO!", "#FFC98A"); }
      if (e.k === "gorengan") { G.shield = true; pop("KEBAL MINYAK!", "#FFB02E"); }
      if (e.k === "bensin") { G.bensin = CFG.BOOST.bensin; pop("MBERRR!", "#7FF0B0"); }
      if (e.k === "ayce") { G.ayce = CFG.BOOST.ayce; pop("AYCE! SKOR ×2", "#FF9E8A"); if (CFG.ENABLE_BELLY_GAG) G.stamp = 2.6; }
      return;
    }
    e.hit = true;
    if (e.d.low) {
      if (G.pitch > 0.32) { G.clears++; G.score += 150 * mult(); A.play("jengat"); pop("+BONUS JENGAT!", "#7FE7FF"); look("face-sly", 1.1, 1); return; }
      A.play("bump"); look("face-panic", 1.5, 2); G.shake = 1; G.jump = 1; G.v *= 0.62;
      const again = G.wobble > 0; G.wobble = 2.6;
      if (again && !G.shield && G.mode === "gas") return crash(e.k);
      if (again && G.shield) return useShield();
      pop(e.k === "polisi" ? "ADUH!" : "GLODAK!", "#FF7A5A", undefined, undefined, 44); G.combo = 0; return;
    }
    if (G.shield) { e.pass = 0.6; return useShield(); }
    if (G.mode === "chill") { G.v *= 0.45; G.shake = 1; A.play("bump"); look("face-panic", 1.4, 2); pop("PERMISI, BANG!", "#FFD23F"); G.vx = (G.x >= e.x ? 1 : -1) * 1.8; G.combo = 0; return; }
    crash(e.k);
  }
  function useShield() { G.shield = false; A.play("shield"); G.shake = 0.8; G.hitstop = 0.05; look("face-panic", 1.1, 2); pop("GORENGAN HANCUR!", "#FFB02E"); burst(34, riderX(), view.py - 120 * scale(), ["#E09A35", "#A85A14", "#F7C76B"], 420, 160); }
  function crash(k) {
    const boost = G.kopi > 0 || G.bensin > 0; G.cause = boost && k !== "emak" && k !== "kucing" ? "turbo" : k; G.wasAyce = G.ayce > 0;
    look(G.cause === "turbo" ? "face-laugh" : "face-panic", 9, 3); G.crashT = 0.001; G.hitstop = 0.11; G.shake = 1.6; G.flash = 1; key.wheelie = 0;
    A.play("crash"); A.engineOff(); A.stop(); burst(46, riderX(), view.py - 80 * scale(), ["#FFD23F", "#FF7A3C", "#D6262C", "#D9DCE6"], 520, 220); setScreen("crash");
  }
  function finish() {
    const score = Math.round(G.score), isBest = score > best.score;
    best.score = Math.max(best.score, score); best.km = Math.max(best.km, G.dist); best.combo = Math.max(best.combo, G.maxCombo); store.set("best", best);
    const hs = CFG.HEADLINES[G.wasAyce && Math.random() < 0.6 ? "ayce" : G.cause] || CFG.HEADLINES.lubang;
    const r = (G.result = { cause: G.cause, skin, score, best: best.score, km: G.dist, top: Math.round(G.top), combo: Math.max(1, G.maxCombo), ayce: G.wasAyce, isBest, headline: hs[Math.floor(Math.random() * hs.length)] });
    const card = MIO.card.render(r), show = (u) => { if (G.url) URL.revokeObjectURL(G.url); G.url = u.startsWith("blob:") ? u : null; $("card").src = $("big").src = $("dl").href = u; setScreen("over"); };
    if (card.toBlob) card.toBlob((b) => show(b ? URL.createObjectURL(b) : card.toDataURL("image/png")), "image/png"); else show(card.toDataURL("image/png"));
    labels();
  }

  function update(dt, raw) {
    G.time += dt;
    if (screen === "crash") { G.crashT += raw; G.v *= Math.pow(0.04, dt); G.tilt = lerp(G.tilt, 1.25, Math.min(1, raw * 5)); move(dt); if (G.crashT > 1.35 && !G.done) { G.done = true; finish(); } return; }
    const chill = G.mode !== "gas", ramp = Math.min(1, G.time / SP.rampSeconds);
    G.cruise = (chill ? SP.chill : lerp(SP.start, SP.cruiseMax, Math.pow(ramp, 0.8))) * U;
    let target = G.cruise + (G.kopi > 0 ? SP.turbo * U : 0) + (G.bensin > 0 ? SP.nitro * U : 0);
    if (key.brake) { target *= 0.5; if ((G.coughT -= dt) <= 0) { A.play("cough"); G.coughT = 0.9; } }
    G.v += (target - G.v) * Math.min(1, dt * (key.brake ? 2.6 : 1.7));
    const vn = G.v / (SP.cruiseMax * U);
    // steering
    let s = key.right - key.left; if (drag) s = clamp((drag.tx - G.x) * 5, -1, 1); if (screen === "menu") s = 0;
    const max = 1.5 + vn * 0.65; G.vx += (s * max - G.vx) * Math.min(1, dt * 9);
    const pull = -(frame ? frame.curve : 0) * vn * vn * 0.055; G.x += (G.vx + (screen === "menu" ? -G.x : pull)) * dt;
    const edge = 0.94; if (Math.abs(G.x) > edge) { G.x = Math.sign(G.x) * edge; G.vx *= 0.2; if ((G.grind -= dt) <= 0 && screen === "play") { G.grind = 0.1; G.v *= 0.985; if (frame && frame.zone === "flyover") { A.play("scrape"); burst(4, riderX() + Math.sign(G.x) * 48 * scale(), view.py - 40 * scale(), ["#FFE9A8", "#FF9A3C"], 260, 60); } else G.shake = Math.max(G.shake, 0.22); } }
    if (Math.abs(G.vx) > 1 && G.blinkT <= 0) { G.blink = Math.sign(G.vx); G.blinkT = 0.7; } if ((G.blinkT -= dt) <= 0) G.blink = 0;
    // wheelie
    const want = key.wheelie && !G.locked && G.stam > 0; if (want && G.pitch < 0.05) A.play("lift");
    G.pitch += ((want ? 1 : 0) - G.pitch) * Math.min(1, dt * (want ? 6.2 : 7.5)); if (G.pitch < 0.005) G.pitch = 0;
    if (want) { G.stam -= dt / 1.9; if (G.stam <= 0) { G.locked = true; pop("PEGEL!", "#FFD9B0", undefined, undefined, 28); } } else { G.stam = Math.min(1, G.stam + dt / 1.7); if (G.stam > 0.45) G.locked = false; }
    if (G.pitch > 0.7) { G.score += 90 * dt * mult(); if (G.faceT <= 0.3) look("face-sly", 0.6, 1); if ((G.jengat -= dt) <= 0) { A.play("scrape"); G.jengat = 0.09; } }
    for (const k of ["kopi", "bensin", "ayce", "wobble", "stamp", "bonceng"]) G[k] = Math.max(0, G[k] - dt);
    if (G.jump) G.jump = Math.max(0, G.jump - dt * 2.4);
    if (G.combo && (G.comboT -= dt) <= 0) G.combo = 0;
    G.shades += ((G.kopi > 0 ? 1 : 0) - G.shades) * Math.min(1, dt * 9);
    move(dt);
    if (screen === "play") {
      G.score += (G.v / U) * dt * 1.1 * mult(); G.top = Math.max(G.top, G.v / U);
      MIO.obstacles.spawn(G, dt); MIO.obstacles.update(G, dt); contacts();
      const m = CFG.MILESTONES[G.mile]; if (m && G.dist >= m[0]) { G.mile++; pop(m[1], "#9CFFC4", W / 2, H * 0.27, 40); A.play("milestone"); if (!unlocked && G.dist >= CFG.PRAMUKA_UNLOCK_KM) { unlocked = true; store.set("pramuka", true); labels(); } }
      if (CFG.BONCENG_EASTER_EGG && (G.dist >= G.bonNext || (G.combo >= 6 && !G.bonDone))) { if (G.dist >= G.bonNext) G.bonNext += 2; G.bonDone = true; G.bonceng = 5; pop("MODE BONCENG!", "#D7C0FF", undefined, H * 0.34); }
      A.engine(G.v / (SP.cruiseMax * U), G.kopi > 0 || G.bensin > 0, G.pitch); A.setHeat(Math.min(1, G.combo / 8 + (G.kopi > 0 || G.bensin > 0 ? 0.25 : 0)));
      if (G.bensin > 0 && Math.random() < dt * 5) A.play("pop");
      if (G.faceT <= 0 && (G.glance -= dt) <= 0) { look(G.combo >= 4 ? "face-laugh" : "face-smile", 1.4, 0); G.glance = 8 + Math.random() * 5; }
    } else look("face-smile", 1, 0);
    G.faceT -= dt; if (G.faceT <= 0) facePri = 0;
  }
  function move(dt) {
    G.pos += G.v * dt; G.dist = G.pos / (R.KM * R.SL); G.roll += dt * (G.v / 1500); if (frame) G.sky += frame.curve * G.v * dt * 0.000016;
    G.turnV += (((G.faceT > 0 ? 1 : 0) - G.turn) * 190 - G.turnV * 15) * dt; G.turn += G.turnV * dt;
  }
  function contacts() {
    const pz = G.pos + R.PZ;
    for (const e of G.ents) {
      if (e.hit || e.passed || e.gone) { if (e.pass) e.pass += 0.05; continue; }
      const dz = e.z - pz, dx = Math.abs(e.x - G.x), reach = 170 + G.v * 0.012, sum = e.d.hw + 0.12;
      if (Math.abs(dz) < reach && dx < sum && !(e.jump > 0.15 && e.jump < 0.95)) { collide(e); if (screen !== "play") return; continue; }
      if (dz < -reach) {
        e.passed = true;
        if (!e.d.pick && !e.d.low && dx < sum + 0.32) {
          G.hitstop = 0.055; G.shake = Math.max(G.shake, 0.55); G.shakeDir = Math.sign(e.x - G.x); G.flash = -G.shakeDir || 1;
          A.play("near", clamp((e.x - G.x) * 2, -1, 1), G.combo + 1); combo(120, clamp(e.sx || W / 2, 90, W - 90), "SALIP TIPIS! ×" + (G.combo + 1)); if (G.combo < 4 || e.k !== "emak") look(e.k === "emak" ? "face-panic" : "face-sly", 1.2, 1);
        }
      }
    }
  }
  function horn() {
    if (screen !== "play" && screen !== "menu") return; A.play("horn"); look("face-laugh", 0.9, 1); G.honk = 0.45;
    if (screen !== "play") return; const pz = G.pos + R.PZ;
    for (const e of G.ents) if (e.k === "kucing" && !e.jump && e.z > pz && e.z - pz < Math.max(9000, G.v * 1.25)) { e.wait = false; e.jump = 0.001; A.play("meong", clamp(e.x, -1, 1)); G.score += 200 * mult(); pop("MEONG! +200", "#FFB46A", clamp(e.sx || W / 2, 90, W - 90), H * 0.36); }
  }

  /* ---------- drawing ---------- */
  function resize() {
    const r = $("stage").getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = Math.max(280, $("stage").clientWidth); H = Math.max(280, $("stage").clientHeight);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.d = d; view.W = W; view.H = H; view.py = 0; void r;
    for (const id of ["portrait", "gauge"]) { const q = $(id); q.width = q.clientWidth * 2; q.height = q.clientHeight * 2; }
  }
  function camera(dt) {
    const tall = H > W, m = screen === "menu", boost = G.kopi > 0 || G.bensin > 0, k = view.py ? Math.min(1, dt * 4) : 1;
    const pads = getComputedStyle($("pads")).display !== "none";
    const T = { horizon: H * (tall ? (m ? 0.31 : 0.35) : 0.4), py: H * (m ? (tall ? 0.665 : 0.7) : tall ? 0.79 : pads ? 0.86 : 0.93), half: (tall ? W * 0.6 : Math.min(W * 0.4, H * 0.62)) * (boost && !calm ? 1.09 : 1) };
    for (const q in T) view[q] = lerp(view[q], T[q], k);
  }
  function riderState(t) {
    return { yaw: clamp(G.vx * 0.17 + (frame ? frame.curve * 0.02 : 0), -0.42, 0.42), lean: clamp(G.vx * 0.1, -0.2, 0.2) + (G.wobble > 0 ? Math.sin(t * 21) * 0.09 * Math.min(1, G.wobble) : 0) + G.tilt, pitch: G.pitch, roll: G.roll * 5, turn: G.turn, face: G.face, skin, t, slides,
      bob: Math.sin(t * 31) * 0.8 + Math.sin(t * 13) * 0.7, brake: key.brake || screen === "crash", blink: G.blink, turbo: G.kopi > 0 || G.bensin > 0, shades: G.shades, dizzy: screen === "crash" || screen === "over", shield: G.shield, bonceng: G.bonceng, speed: Math.min(1, G.v / (90 * U)) };
  }
  function render(t, dt) {
    const d = cv.d; c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = "medium";
    if (!calm && G.shake > 0) c.translate((Math.random() - 0.5) * 12 * G.shake + G.shakeDir * G.shake * 7, (Math.random() - 0.5) * 12 * G.shake);
    const slope = frame ? frame.slope : 0; G.lift = lerp(G.lift || 0, clamp(slope * 130, -46, 46), Math.min(1, dt * 3));
    MIO.scenery.sky(c, view, G.sky, G.lift);
    frame = R.render(c, view, G.pos, G.x * 0.78, t, G.ents);
    const x = riderX(), sc = scale(), jy = G.jump ? Math.abs(Math.sin(G.jump * Math.PI * 2)) * 34 * G.jump * sc : 0, boost = G.kopi > 0 || G.bensin > 0;
    c.save(); c.globalCompositeOperation = "lighter"; const hl = c.createRadialGradient(x, view.py - 100 * sc, 4, x, view.py - 100 * sc, 170 * sc); hl.addColorStop(0, "rgba(255,240,200,.25)"); hl.addColorStop(1, "rgba(255,220,160,0)"); c.fillStyle = hl; c.beginPath(); c.moveTo(x - 30 * sc, view.py - 60 * sc); c.lineTo(x - 125 * sc, view.py - 178 * sc); c.lineTo(x + 125 * sc, view.py - 178 * sc); c.lineTo(x + 30 * sc, view.py - 60 * sc); c.fill();
    const rr = c.createLinearGradient(0, view.py, 0, view.py + 80 * sc); rr.addColorStop(0, "rgba(255,50,40,.4)"); rr.addColorStop(1, "rgba(255,50,40,0)"); c.fillStyle = rr; c.fillRect(x - 20 * sc, view.py, 40 * sc, 80 * sc); c.restore();
    c.save(); c.translate(x, view.py - jy); c.scale(sc, sc); const ex = MIO.rider.draw(c, riderState(t)); c.restore();
    if (screen !== "over" && Math.random() < 0.55) parts.push({ x: x + ex[0] * sc, y: view.py + ex[1] * sc, vx: (Math.random() - 0.3) * 24, vy: 14 + Math.random() * 26, r: 5 * sc, t: 0, life: 0.6, col: "230,222,236", smoke: true });
    for (const e of frame.near) MIO.obstacles.draw(c, e, t);
    if (G.honk > 0) { G.honk -= dt; c.strokeStyle = "rgba(255,226,140," + G.honk * 2 + ")"; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, view.py - 175 * sc, (90 + i * 34 + (0.45 - G.honk) * 160) * sc, -2.3, -0.84); c.stroke(); } }
    // particles
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) { const k = 1 - p.t / p.life; p.x += p.vx * dt; p.y += p.vy * dt; if (p.smoke) { c.fillStyle = "rgba(" + p.col + "," + k * 0.16 + ")"; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + p.t * 5), 0, 7); c.fill(); } else { p.vy += p.g * dt; c.globalAlpha = k; c.fillStyle = p.col; c.fillRect(p.x, p.y, p.r, p.r); c.globalAlpha = 1; } }
    // speed lines
    const jz = clamp((G.v / U - 72) / 60, 0, 1) + (boost ? 0.5 : 0);
    if (!calm && jz > 0 && screen === "play") { c.strokeStyle = boost ? "rgba(255,226,180,.4)" : "rgba(255,206,150,.2)"; c.lineWidth = 2; const L = Math.floor(jz * 22), m = Math.hypot(W, H) * 0.55; for (let i = 0; i < L; i++) { const a = Math.random() * 6.28, r1 = m * (0.62 + Math.random() * 0.3), r2 = r1 + 40 + Math.random() * 90; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r1, view.horizon + Math.sin(a) * r1); c.lineTo(W / 2 + Math.cos(a) * r2, view.horizon + Math.sin(a) * r2); c.stroke(); } }
    if (G.flash) { const f = Math.abs(G.flash); if (screen === "crash") { c.fillStyle = "rgba(255,240,220," + f * 0.7 + ")"; c.fillRect(-20, -20, W + 40, H + 40); } else { c.strokeStyle = "rgba(255,206,74," + f + ")"; c.lineWidth = 12 * f; c.beginPath(); c.arc(x, view.py - 120 * sc, 150 * sc * (1.2 - f * 0.3), G.flash > 0 ? 2 : -1.1, G.flash > 0 ? 4.2 : 1.1); c.stroke(); } G.flash = Math.abs(G.flash) < 0.05 ? 0 : G.flash - Math.sign(G.flash) * Math.min(Math.abs(G.flash), dt * 3.4); }
    if (G.stamp > 0) { const k = Math.min(1, (2.6 - G.stamp) * 6), o = Math.min(1, G.stamp * 3), r = Math.min(62, W * 0.15); c.save(); c.globalAlpha = o; c.translate(W - r - 16, H * 0.36); c.scale(2 - k, 2 - k); MIO.card.stamp(c, 0, 0, r); c.restore(); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    pops = pops.filter((p) => (p.t += dt) < 1.25);
    pops.forEach((p, i) => { const k = Math.min(1, p.t * 9), a = Math.min(1, (1.25 - p.t) * 4), stack = pops.slice(i + 1).filter((q) => Math.abs(q.y - p.y) < 60).length; c.save(); c.globalAlpha = a; let s = p.s * (W < 500 ? 0.82 : 1.1); c.font = "italic 800 " + s + "px " + MIO.scenery.COND; const w = c.measureText(p.txt).width; if (w > W - 28) { s *= (W - 28) / w; c.font = "italic 800 " + s + "px " + MIO.scenery.COND; } const hw = Math.min(w, W - 28) / 2; c.translate(clamp(p.x, hw + 12, W - hw - 12), p.y - p.t * 34 - stack * 40); c.scale(1.5 - 0.5 * k, 1.5 - 0.5 * k); c.strokeStyle = "#1A0E22"; c.lineWidth = 7; c.strokeText(p.txt, 0, 0); c.fillStyle = p.col; c.fillText(p.txt, 0, 0); c.restore(); });
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3.6); if (G.shake === 0) G.shakeDir = 0;
  }

  const MOOD = { "face-smile": "Nyengir santai", "face-laugh": "Ngakak kesurupan", "face-sly": "Lirik cool", "face-panic": "PANIK TOTAL" };
  const fmt = (n) => Math.round(n).toLocaleString("id-ID"), km = (n) => n.toFixed(2).replace(".", ",") + " km";
  const setTxt = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
  function buffs() { const b = []; if (G.kopi > 0) b.push(["Kopi turbo", G.kopi / CFG.BOOST.kopi]); if (G.bensin > 0) b.push(["Nitro bensin", G.bensin / CFG.BOOST.bensin]); if (G.ayce > 0) b.push(["AYCE skor ×2", G.ayce / CFG.BOOST.ayce]); if (G.shield) b.push(["Kebal gorengan", 1]); if (G.wobble > 0) b.push(["Oleng! Jangan nyenggol", G.wobble / 2.6]); return b.map(([n, p]) => '<span class="buff" style="--p:' + Math.round(p * 100) + '%">' + n + "</span>").join(""); }
  function hud(t) {
    setTxt("h-score", fmt(G.score)); setTxt("h-km", km(G.dist)); setTxt("h-speed", String(Math.round(G.v / U)));
    const h = $("h-combo"); h.hidden = G.combo < 1; if (G.combo) { h.firstChild.textContent = "×" + G.combo; h.lastChild.style.transform = "scaleX(" + G.comboT / CFG.COMBO_SECONDS + ")"; }
    const b = buffs(); $("h-buffs").innerHTML = b; $("p-stam").style.transform = "scaleX(" + Math.max(0, G.stam) + ")"; $("p-stam").style.background = G.locked ? "#D6262C" : "";
    if (!$("portrait").clientWidth) return;
    $("r-buffs").innerHTML = b; setTxt("r-score", fmt(G.score)); setTxt("r-best", fmt(best.score)); setTxt("r-combo", "×" + Math.max(1, G.combo)); setTxt("r-km", km(G.dist)); $("r-pitch").style.transform = "scaleX(" + G.pitch * 0.8 + ")"; $("r-stam").style.transform = "scaleX(" + Math.max(0, G.stam) + ")";
    const f = G.faceT > 0 || screen === "crash" || screen === "over" ? G.face : "face-smile"; if (uiFace !== f) { uiFace = f; setTxt("mood", MOOD[f]); }
    const p = $("portrait"), g = p.getContext("2d"), w = p.width, q = p.height; const bg = g.createLinearGradient(0, 0, 0, q); bg.addColorStop(0, "#2B1835"); bg.addColorStop(1, f === "face-panic" ? "#8E2430" : "#7A3B38"); g.fillStyle = bg; g.fillRect(0, 0, w, q);
    g.save(); g.translate(w / 2 + (f === "face-panic" ? Math.sin(t * 40) * 4 : 0), q * 0.72); const s = q / 146; g.scale(s, s); MIO.rider.bust(g, f, skin, { t, shades: G.shades, dizzy: screen === "crash" || screen === "over" }); g.restore();
    gauge(G.v / U);
  }
  function gauge(v) {
    const q = $("gauge"), g = q.getContext("2d"), w = q.width, h = q.height, r = Math.min(w * 0.42, h * 0.84), x = w / 2, y = h * 0.95, a0 = Math.PI * 1.02, a1 = Math.PI * 1.98, A2 = (k) => a0 + (a1 - a0) * clamp(k / 160, 0, 1);
    g.clearRect(0, 0, w, h); g.lineCap = "butt"; g.lineWidth = r * 0.13; g.strokeStyle = "#100E22"; g.beginPath(); g.arc(x, y, r * 0.9, a0, a1); g.stroke(); g.strokeStyle = v > 110 ? "#FF5A4A" : "#FFB02E"; g.beginPath(); g.arc(x, y, r * 0.9, a0, A2(v)); g.stroke();
    g.fillStyle = "#C3B2C8"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "600 " + r * 0.12 + "px " + MIO.scenery.COND; for (let k = 0; k <= 160; k += 40) g.fillText(k, x + Math.cos(A2(k)) * r * 0.71, y + Math.sin(A2(k)) * r * 0.71);
    g.fillStyle = "#FFF1D6"; g.font = "italic 800 " + r * 0.52 + "px " + MIO.scenery.COND; g.fillText(Math.round(v), x, y - r * 0.26); g.fillStyle = "#C3B2C8"; g.font = "600 " + r * 0.14 + "px " + MIO.scenery.COND; g.fillText("km/j", x, y - r * 0.03);
  }

  function loop(ts) {
    requestAnimationFrame(loop); const raw = Math.min(0.05, Math.max(0.001, (ts - last) / 1000)); last = ts; if (screen === "paused" || G.freeze) return;
    let dt = raw; if (G.hitstop > 0) { G.hitstop -= raw; dt = raw * 0.05; }
    if (screen !== "over") for (let left = dt; left > 0; left -= 0.017) update(Math.min(0.017, left), Math.min(0.017, left) * (raw / dt));
    camera(raw); render(ts / 1000, raw); if (ts - hudT > 60) { hudT = ts; hud(ts / 1000); }
  }

  /* ---------- screens + input ---------- */
  function setScreen(s) { screen = s; body.dataset.screen = s; }
  function play(mode) { A.init(); A.setMode(sound); reset(mode); G.done = false; release(); setScreen("play"); A.engineOn(); A.start(); if (document.activeElement) document.activeElement.blur(); }
  function menu() { reset("menu"); G.done = false; release(); A.engineOff(); A.stop(); setScreen("menu"); labels(); $("tip").textContent = ["Lubang dan polisi tidur bisa dijengat.", "Emak sein kiri? Berarti belok kanan.", "Kucing oren takut klakson. TIN!", "Salip tipis bikin combo naik."][Math.floor(Math.random() * 4)]; }
  function pause(on) { if (on && screen === "play") { release(); setScreen("paused"); A.engineOff(); A.stop(); } else if (!on && screen === "paused") { setScreen("play"); A.start(); } }
  function release() { key.left = key.right = key.wheelie = key.brake = 0; drag = null; document.querySelectorAll("#pads .on").forEach((b) => b.classList.remove("on")); }
  const SND = { full: ["Suara: full", "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12"], sfx: ["Suara: SFX aja", "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7"], muted: ["Suara: senyap", "M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"] };
  function labels() {
    document.querySelectorAll(".b-sound").forEach((b) => (b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + SND[sound][1] + '"/></svg><span>' + SND[sound][0] + "</span>"));
    document.querySelectorAll("[data-skin]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.skin === skin)); $("b-shoe").textContent = slides ? "Alas: sandal" : "Alas: sepatu";
    $("best").textContent = best.score ? "Rekor " + fmt(best.score) : "Belum ada rekor";
  }
  function note(s) { const n = $("note"); n.textContent = s; n.classList.add("on"); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove("on"), 1900); }
  function cycleSound() { sound = { full: "sfx", sfx: "muted", muted: "full" }[sound]; store.set("sound", sound); A.init(); A.setMode(sound); labels(); note(SND[sound][0]); }
  function setSkin(s) { if (s === "pramuka" && !unlocked) return note("Tembus KM " + CFG.PRAMUKA_UNLOCK_KM + " dulu, Kak!"); skin = s; store.set("skin", s); labels(); A.play("ui"); }
  const caption = () => { const r = G.result; return CFG.CAPTION.replace("{title}", CFG.GAME_TITLE).replace("{headline}", r.headline).replace("{score}", fmt(r.score)).replace("{km}", r.km.toFixed(2).replace(".", ",")).replace("{top}", r.top).replace("{combo}", r.combo); };
  function copy() { const s = caption(), manual = () => { $("cap").value = s; $("capbox").showModal(); $("cap").select(); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(() => note("Caption disalin. Sebar ke grup!"), manual); else manual(); }

  function bind() {
    const on = (id, f) => $(id).addEventListener("click", f);
    on("b-gas", () => play("gas")); on("b-chill", () => play("chill")); on("b-again", () => play("gas")); on("b-home", menu); on("b-quit", menu); on("b-resume", () => pause(false)); on("b-pause", () => pause(true));
    on("b-save", () => $("modal").showModal()); on("b-close", () => $("modal").close()); on("b-copy", copy); on("b-capclose", () => $("capbox").close()); on("b-shoe", () => { slides = !slides; store.set("slides", slides); labels(); A.play("ui"); });
    document.querySelectorAll(".b-sound").forEach((b) => b.addEventListener("click", () => { cycleSound(); b.blur(); })); document.querySelectorAll("[data-skin]").forEach((b) => b.addEventListener("click", () => { setSkin(b.dataset.skin); b.blur(); }));
    document.querySelectorAll("[data-pad]").forEach((b) => {
      const k = b.dataset.pad, up = () => { b.classList.remove("on"); if (k !== "horn") key[k] = 0; };
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } b.classList.add("on"); if (k === "horn") horn(); else { key[k] = 1; if (k !== "wheelie") drag = null; } });
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up);
    });
    cv.addEventListener("pointerdown", (e) => { if (screen === "play") drag = { id: e.pointerId, x0: e.clientX, g0: G.x, tx: G.x }; });
    window.addEventListener("pointermove", (e) => { if (drag && e.pointerId === drag.id) drag.tx = clamp(drag.g0 + (e.clientX - drag.x0) / (Math.min(W, 520) * 0.3), -0.94, 0.94); });
    for (const ev of ["pointerup", "pointercancel"]) window.addEventListener(ev, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
    const map = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "wheelie", ArrowUp: "wheelie", ArrowDown: "brake", KeyS: "brake" };
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return; const k = map[e.code];
      if (k && screen === "play") { key[k] = 1; e.preventDefault(); return; } if (e.repeat) return;
      if (e.code === "KeyH") horn(); else if (e.code === "KeyM") cycleSound(); else if (e.code === "KeyP" || e.code === "Escape") pause(screen === "play");
      else if (e.code === "Enter" && document.activeElement === body) { if (screen === "menu" || screen === "over") play("gas"); else if (screen === "paused") pause(false); }
    });
    window.addEventListener("keyup", (e) => { const k = map[e.code]; if (k) key[k] = 0; });
    window.addEventListener("blur", release); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); document.addEventListener("contextmenu", (e) => { if (e.target.id !== "big") e.preventDefault(); });
    window.addEventListener("resize", resize); if (window.ResizeObserver) new ResizeObserver(resize).observe($("stage"));
  }

  document.title = $("t-title").textContent = CFG.GAME_TITLE; $("t-sub").textContent = CFG.GAME_SUBTITLE;
  const fonts = document.fonts ? Promise.race([Promise.all(["20px 'Lilita One'", "600 20px 'Barlow Condensed'", "italic 800 20px 'Barlow Condensed'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  fonts.then(() => { MIO.scenery.build(); MIO.obstacles.build(); MIO.rider.load(() => { resize(); bind(); menu(); requestAnimationFrame((t) => { last = t; loop(t); }); }); });
  MIO.game = { G, key, play, menu, look, crash, setSkin, screen: () => screen };
})();
