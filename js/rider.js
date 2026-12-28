/* Jerico + Mio: a semi-3D rig. Every part has a depth z (0 rear wheel .. 100 front
   wheel), so yaw and wheelie pitch move front parts without any 3D library. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {}), CFG = window.MIO_CONFIG, AS = window.MIO_ASSETS || { faces: {} };
  const HAIR = AS.hairColor || "#141416", HI = AS.hairHighlight || "#363134", SKIN = AS.skinTone || "#BD8271";
  const M = { base: "#9C1A20", deep: "#5A0B10", hi: "#E24A4F" };
  const faces = {};

  function load(done) {
    const names = CFG.HIDE_FACE_PHOTO ? [] : Object.keys(AS.faces || {}); let left = names.length;
    if (!left) return done();
    names.forEach((n) => {
      const m = AS.faces[n], im = new Image(), end = () => { if (--left === 0) done(); };
      im.onload = () => { try { faces[n] = bake(im, m); } catch (e) { /* vector head takes over */ } end(); };
      im.onerror = end; im.src = m.src;
    });
  }
  /* display copy: brightness for dark photos + warm rim so black hair reads at night */
  function bake(im, m) {
    const k = Math.min(1, 420 / m.h) * (m.h < 200 ? 2 : 1), w = Math.round(m.w * k), h = Math.round(m.h * k), pad = Math.ceil(h * 0.035);
    const lit = MIO.scenery.mk(w, h, (g) => { g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); if (m.gain > 1) { g.globalCompositeOperation = "lighter"; g.globalAlpha = m.gain - 1; g.drawImage(im, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.drawImage(im, 0, 0, w, h); } });
    const rim = MIO.scenery.mk(w, h, (g) => { g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = "source-in"; g.fillStyle = "#FFC48A"; g.fillRect(0, 0, w, h); });
    const c = MIO.scenery.mk(w + pad * 2, h + pad * 2, (g) => {
      const r = pad * 0.55; g.globalAlpha = 0.6; for (let a = 0; a < 6.28; a += 0.4) g.drawImage(rim, pad + Math.cos(a) * r, pad + Math.sin(a) * r); g.globalAlpha = 1; g.drawImage(lit, pad, pad);
    });
    const e = m.eyes.map((p) => [p[0] * k + pad, p[1] * k + pad]), chin = [m.chin[0] * k + pad, m.chin[1] * k + pad];
    return { c, chin, e, span: chin[1] - (e[0][1] + e[1][1]) / 2 };
  }

  const el = (c, col, x, y, rx, ry, r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, r || 0, 0, 7); c.fill(); };
  const poly = (c, col, p) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); };
  const line = (c, col, w, p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };

  /* ---------- heads. origin = chin, y goes negative upwards ---------- */
  function shades(c, a, b, u, slide) {
    const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.hypot(dx, dy);
    c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (1 - slide) * u * 2.2); c.rotate(Math.atan2(dy, dx) - 0.06); c.globalAlpha *= Math.min(1, slide * 2);
    c.fillStyle = "#0C0B14"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.06, -r * 0.2); c.lineTo(s * r * 0.98, -r * 0.25); c.lineTo(s * r * 0.9, r * 0.16); c.quadraticCurveTo(s * r * 0.5, r * 0.34, s * r * 0.14, r * 0.12); c.fill(); }
    c.fillRect(-r, -r * 0.27, r * 2, r * 0.1); c.strokeStyle = "rgba(120,210,235,.8)"; c.lineWidth = r * 0.05; for (const s of [-0.75, 0.25]) { c.beginPath(); c.moveTo(s * r, r * 0.06); c.lineTo((s + 0.22) * r, -r * 0.12); c.stroke(); } c.restore();
  }
  function cartoon(c, mood, skin, sh) {
    c.lineCap = "round"; c.lineJoin = "round"; const helm = skin === "pramuka";
    el(c, SKIN, -30, -40, 7, 10); el(c, SKIN, 30, -40, 7, 10);
    c.fillStyle = "#CE9478"; c.beginPath(); c.moveTo(-29, -62); c.lineTo(-28, -30); c.quadraticCurveTo(-20, -2, 0, 0); c.quadraticCurveTo(20, -2, 28, -30); c.lineTo(29, -62); c.closePath(); c.fill();
    if (!helm) { c.fillStyle = HAIR; c.beginPath(); c.moveTo(-31, -46); c.quadraticCurveTo(-37, -92, 0, -93); c.quadraticCurveTo(37, -92, 31, -46); c.lineTo(26, -60); c.lineTo(18, -63); c.lineTo(12, -59); c.lineTo(4, -64); c.lineTo(-4, -59); c.lineTo(-13, -64); c.lineTo(-20, -60); c.lineTo(-26, -61); c.fill(); line(c, HI, 2.5, [[-16, -82], [-4, -86]]); }
    const wide = mood === "panic", eye = wide ? 8.5 : 6;
    if (mood === "laugh") for (const s of [-1, 1]) { c.strokeStyle = "#1b1216"; c.lineWidth = 3; c.beginPath(); c.arc(s * 13, -40, 5.5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else for (const s of [-1, 1]) { el(c, "#fff", s * 13, -42, 7, eye); const o = mood === "sly" ? 3.5 : 0; el(c, "#1b1216", s * 13 + o, -42, wide ? 2.8 : 3.6, wide ? 2.8 : 3.8); el(c, "#fff", s * 13 + o + 1, -43.5, 1.1, 1.1); if (mood === "sly") { c.fillStyle = "#CE9478"; c.fillRect(s * 13 - 8, -50, 16, 6); } }
    const b = wide ? -58 : -53; line(c, HAIR, 3.6, [[-20, b + (wide ? 1 : 3)], [-7, b]]); line(c, HAIR, 3.6, [[7, b - (mood === "sly" ? 4 : 0)], [20, b + (wide ? 1 : 1)]]);
    c.strokeStyle = "#A8684F"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-1, -36); c.quadraticCurveTo(-6, -27, 1, -26); c.stroke();
    line(c, "rgba(40,24,24,.55)", 2, [[-9, -20], [0, -21.5], [9, -20]]);
    if (wide) { el(c, "#5A1520", 0, -11, 7, 8); c.fillStyle = "#fff"; c.fillRect(-4.5, -18, 9, 3); }
    else if (mood === "sly") { c.strokeStyle = "#5A1520"; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(4, -9, 12, -16); c.stroke(); }
    else { const d = mood === "laugh" ? 13 : 9; c.fillStyle = "#5A1520"; c.beginPath(); c.moveTo(-14, -17); c.quadraticCurveTo(0, -13, 14, -17); c.quadraticCurveTo(9, -17 + d, 0, -16 + d); c.quadraticCurveTo(-9, -17 + d, -14, -17); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-12, -16.4); c.quadraticCurveTo(0, -12.6, 12, -16.4); c.lineTo(10, -12.4); c.quadraticCurveTo(0, -9, -10, -12.4); c.fill(); }
    if (helm) {
      c.fillStyle = "#1B1C22"; c.beginPath(); c.moveTo(-38, -14); c.quadraticCurveTo(-48, -98, 0, -102); c.quadraticCurveTo(48, -98, 38, -14); c.lineTo(27, -16); c.lineTo(28, -58); c.quadraticCurveTo(0, -72, -28, -58); c.lineTo(-27, -16); c.closePath(); c.fill();
      c.strokeStyle = "#C6F032"; c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -99); c.quadraticCurveTo(s * 9, -84, s * 8, -70); c.stroke(); } c.strokeStyle = "#8b8d99"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-36, -58); c.quadraticCurveTo(0, -78, 36, -58); c.stroke();
    }
    if (sh > 0) shades(c, [-13, -42], [13, -42], 20, sh);
  }
  const moodOf = { "face-smile": "smile", "face-laugh": "laugh", "face-sly": "sly", "face-panic": "panic", "face-helmet": "smile" };
  /* draws the front of the head, whichever source is available */
  function face(c, state, skin, o) {
    const key = skin === "pramuka" ? "face-helmet" : state, f = o.cartoon ? null : faces[key], sh = o.shades || 0;
    if (!f) cartoon(c, moodOf[state] || "smile", skin, sh);
    else {
      const k = ({ "face-helmet": 39, "face-smile": 51, "face-panic": 49 }[key] || 45) / f.span;
      if (key === "face-panic") { el(c, "rgba(255,196,138,.7)", -13, -68, 29.4, 28.4); el(c, HAIR, -13, -68, 28, 27); }   // the photo frame cuts off the crown
      c.save(); c.scale(k, k); c.imageSmoothingQuality = "high"; c.drawImage(f.c, -f.chin[0], -f.chin[1]);
      if (sh > 0) shades(c, [f.e[0][0] - f.chin[0], f.e[0][1] - f.chin[1]], [f.e[1][0] - f.chin[0], f.e[1][1] - f.chin[1]], 40 / k * 0.5, sh);
      c.restore();
    }
    extras(c, state, skin, o);
  }
  function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i & 1 ? r * 0.32 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
  function extras(c, state, skin, o) {
    const t = o.t || 0;
    if (state === "face-smile") { const p = 0.5 + 0.5 * Math.sin(t * 5); star(c, 33, -26, 3 + p * 5, "#FFF1C9"); }
    if (state === "face-sly") { const p = Math.max(0, Math.sin(t * 7)); star(c, -31, -50, 4 + p * 7, "#FFF1C9"); }
    if (state === "face-panic") {
      const k = (t * 1.6) % 1; c.globalAlpha *= 0.95;
      for (const [x, y, s] of [[40, -72, 1], [-38, -58, 0.75]]) { c.save(); c.translate(x, y + k * 20); c.scale(s, s); c.fillStyle = "#8FE3FF"; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(9, 2, 0, 6); c.quadraticCurveTo(-9, 2, 0, -12); c.fill(); c.restore(); }
      c.strokeStyle = "#FFD23F"; c.lineWidth = 3.4; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52; line(c, "#FFD23F", 3.4, [[Math.cos(a) * 52, -48 + Math.sin(a) * 56], [Math.cos(a) * 64, -48 + Math.sin(a) * 70]]); }
    }
    if (o.dizzy) for (let i = 0; i < 5; i++) { const a = t * 5 + (i * 6.28) / 5; star(c, Math.cos(a) * 44, -96 + Math.sin(a) * 11, 8, i & 1 ? "#FFD23F" : "#FFF1C9"); }
    if (skin === "pramuka") { const x = ((t * 50) % 110) - 55; c.save(); c.beginPath(); c.ellipse(0, -70, 34, 22, 0, 0, 7); c.clip(); c.globalCompositeOperation = "lighter"; poly(c, "rgba(255,120,190,.28)", [[x, -100], [x + 12, -100], [x - 6, -46], [x - 18, -46]]); c.restore(); }
  }
  function backHead(c, skin) {
    el(c, SKIN, -31, -40, 6, 10); el(c, SKIN, 31, -40, 6, 10);
    c.fillStyle = SKIN; c.fillRect(-15, -22, 30, 24);
    if (skin === "pramuka") {
      c.fillStyle = "#23242C"; c.beginPath(); c.moveTo(-34, -12); c.quadraticCurveTo(-46, -100, 0, -102); c.quadraticCurveTo(46, -100, 34, -12); c.quadraticCurveTo(0, -4, -34, -12); c.fill();
      c.fillStyle = "#C6F032"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -101); c.lineTo(s * 14, -100); c.lineTo(s * 15, -36); c.lineTo(s * 6, -30); c.fill(); c.beginPath(); c.moveTo(s * 40, -62); c.lineTo(s * 31, -58); c.lineTo(s * 28, -28); c.lineTo(s * 37, -26); c.fill(); }
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 3; c.beginPath(); c.arc(-6, -62, 30, 3.5, 4.5); c.stroke(); line(c, "#0f1014", 4, [[-33, -14], [0, -8], [33, -14]]);
      return;
    }
    c.fillStyle = "rgba(255,180,120,.75)"; c.beginPath(); c.ellipse(1, -57, 34.5, 38.5, 0, 0, 7); c.fill();
    c.fillStyle = HAIR; c.beginPath(); c.moveTo(-32, -42); c.quadraticCurveTo(-39, -94, 0, -95); c.quadraticCurveTo(39, -94, 32, -42); c.quadraticCurveTo(28, -24, 17, -17); for (let i = 0; i < 6; i++) c.lineTo(13 - i * 5.4, -17 + (i & 1 ? -1 : 4)); c.quadraticCurveTo(-28, -24, -32, -42); c.fill();
    c.strokeStyle = HI; c.lineWidth = 1.7; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 3, -88); c.quadraticCurveTo(i * 8, -72, i * 7, -44); c.stroke(); }
  }

  const TEE = { base: "#D6262C", dark: "#93151B", fold: "#B51D23", pants: "#17161D", pantsHi: "#2C2A36", shoe: "#0E0D12" };
  const PRA = { base: "#C39A63", dark: "#8C6838", fold: "#A9824E", pants: "#4A2A1E", pantsHi: "#63392A", shoe: "#0E0D12" };

  /* s: {yaw, lean, pitch(0..1), roll wheel phase, turn 0..1, face, skin, t, bob, brake, blink, turbo, shades, dizzy, shield, bonceng, slides, speed} */
  function draw(c, s) {
    const yaw = s.yaw + 0.14 + s.pitch * 0.5, sy = Math.sin(yaw), cy = Math.cos(yaw), pi = s.pitch * 0.49, sp = Math.sin(pi), cp = Math.cos(pi);
    const P = (x, y, z) => { const k = 1 - z * 0.0016; return [(x * cy + z * sy * 0.92) * k, -(y * cp + z * sp * 1.45 + z * 0.14) * k]; };
    const K = s.skin === "pramuka" ? PRA : TEE, t = s.t, flut = Math.sin(t * 17) * s.speed;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    el(c, "rgba(5,4,12,.55)", 14 * sy, 2, 52, 9);
    c.rotate(s.lean - s.pitch * 0.1);
    if (s.pitch < 0.05) c.translate(0, s.bob);

    // front wheel, fork, fender
    let p = P(0, 28, 100); el(c, "#0D0C12", p[0], p[1], 9 + 24 * Math.abs(sy), 27); el(c, "#3B3946", p[0], p[1], 4 + 14 * Math.abs(sy), 15); el(c, "#0D0C12", p[0], p[1], 2 + 6 * Math.abs(sy), 6);
    for (const x of [-10, 10]) line(c, "#C9CBD6", 4.5, [P(x, 28, 100), P(x, 82, 82)]);
    // sculpted leg shield, far to near
    for (let z = 90; z >= 62; z -= 7) poly(c, z > 70 ? M.base : M.deep, [P(-16, 50, z), P(-35, 84, z), P(-27, 126, z), P(27, 126, z), P(35, 84, z), P(16, 50, z)]);
    // bars, mirrors
    line(c, "#15131B", 7, [P(-50, 136, 72), P(-20, 142, 76), P(20, 142, 76), P(50, 136, 72)]);
    for (const x of [-1, 1]) {
      line(c, "#D6D8E2", 2.6, [P(x * 40, 139, 80), P(x * 62, 133, 82)]); line(c, "#1C1A22", 3.2, [P(x * 40, 138, 76), P(x * 56, 166, 78)]);
      p = P(x * 61, 173, 78); el(c, "#0D0C12", p[0], p[1], 17, 11.5, x * -0.18); el(c, "#4A4462", p[0], p[1], 13.5, 8.2, x * -0.18); el(c, "rgba(255,176,90,.75)", p[0] - 4, p[1] + 1, 4, 2.6);
    }
    // step-through deck, legs, feet
    poly(c, "#1A1820", [P(-30, 36, 70), P(30, 36, 70), P(32, 34, 22), P(-32, 34, 22)]);
    for (const x of [-1, 1]) {
      line(c, K.pants, 25, [P(x * 17, 106, 14), P(x * 38, 98, 44), P(x * 31, 46, 46)]); line(c, K.pantsHi, 4, [P(x * 24, 112, 18), P(x * 43, 103, 42)]);
      p = P(x * 33, 34, 38);
      if (s.slides) { el(c, SKIN, p[0], p[1] - 2, 12, 6); el(c, "#26242E", p[0], p[1] - 1, 9, 7.5); el(c, "#0E0D12", p[0], p[1] + 5, 15, 4.5); } else { el(c, K.shoe, p[0], p[1], 14, 8.5); el(c, "#E8E4DC", p[0], p[1] + 6.5, 13, 2.6); }
    }
    if (s.bonceng > 0) {   // anonymous friend, silhouette only
      c.save(); c.globalAlpha = Math.min(1, s.bonceng); const w = Math.sin(t * 9) * 0.45; p = P(-34, 118, 20); c.translate(p[0] - 10, p[1]); c.rotate(-0.16);
      c.shadowColor = "#FFB02E"; c.shadowBlur = 8; c.fillStyle = "#2A2040"; c.beginPath(); c.roundRect(-26, -66, 50, 74, 20); c.fill(); c.beginPath(); c.arc(-4, -90, 24, 0, 7); c.fill();
      c.translate(-20, -54); c.rotate(-0.5 + w); line(c, "#2A2040", 14, [[0, 0], [-16, -30], [-10, -66]]); el(c, "#2A2040", -10, -74, 11, 12); c.restore();
    }
    // arms
    const arm = (x) => { const a = P(x * 36, 184, 18), e = P(x * 57, 152, 42), h = P(x * 47, 139, 70); line(c, SKIN, 13, [e, h]); line(c, "#17151d", 11, [h, P(x * 52, 137, 72)]); line(c, SKIN, 14, [h, h]); line(c, K.dark, 25, [a, [(a[0] + e[0] * 1.5) / 2.5, (a[1] + e[1] * 1.5) / 2.5]]); line(c, K.base, 20, [a, [(a[0] + e[0] * 1.4) / 2.4, (a[1] + e[1] * 1.4) / 2.4]]); };
    arm(-1); arm(1);

    // head goes behind the shoulders, so a tucked chin reads as looking over them
    const look = s.turn > 0.5, sq = Math.max(0.12, Math.abs(Math.cos(Math.PI * Math.min(1.12, Math.max(-0.12, s.turn)))));
    p = P(0, 196, 14);
    const head = () => { c.save(); c.translate(p[0], p[1] + (look ? 6 : 6)); c.rotate(-s.lean * 0.5 + (look ? -0.07 + Math.sin(t * 6) * 0.03 : 0)); c.scale(sq * 1.02, 1.02); if (look) face(c, s.face, s.skin, s); else backHead(c, s.skin); c.restore(); };
    if (look) { c.fillStyle = SKIN; c.fillRect(p[0] - 15, p[1] - 14, 30, 26); }
    const behind = !look || (s.face === "face-sly" && s.skin !== "pramuka" && !s.cartoon);
    if (behind) head();

    // torso
    const T = [P(-22, 106, 8), P(-31, 150, 12), P(-45, 186, 14), P(-20, 201, 14), P(20, 201, 14), P(45, 186, 14), P(31, 150, 12), P(22, 106, 8)];
    const path = () => { c.beginPath(); c.moveTo(T[0][0] + flut * 1.4, T[0][1]); c.quadraticCurveTo(T[1][0] - 5 + flut * 2, T[1][1], T[2][0], T[2][1]); c.quadraticCurveTo(T[2][0] + 5, T[3][1] + 3, T[3][0], T[3][1]); c.quadraticCurveTo((T[3][0] + T[4][0]) / 2, T[3][1] + 11, T[4][0], T[4][1]); c.quadraticCurveTo(T[5][0] - 5, T[4][1] + 3, T[5][0], T[5][1]); c.quadraticCurveTo(T[6][0] + 5 + flut * 2, T[6][1], T[7][0] - flut, T[7][1]); c.quadraticCurveTo(0, T[0][1] + 9, T[0][0] + flut * 1.4, T[0][1]); };
    const g = c.createLinearGradient(-44, 0, 48, 0); g.addColorStop(0, K.dark); g.addColorStop(0.32, K.base); g.addColorStop(0.72, K.base); g.addColorStop(1, K.dark);
    path(); c.fillStyle = g; c.fill(); c.save(); path(); c.clip();
    c.strokeStyle = K.fold; c.lineWidth = 3.4; for (let i = 0; i < 5; i++) { const y = -118 - i * 15; c.beginPath(); c.moveTo(-40, y - 8 + flut); c.quadraticCurveTo(-8 + i * 4, y + 9 - flut * 2, 14 + i * 6, y - 3); c.stroke(); }
    c.strokeStyle = "rgba(255,200,160,.28)"; c.lineWidth = 3; c.beginPath(); c.moveTo(T[5][0] - 4, T[5][1]); c.quadraticCurveTo(T[6][0] + 1, T[6][1], T[7][0] - 2, T[7][1]); c.stroke();
    if (s.skin !== "pramuka") {           // chest logo comes into view on the twisted side
      const peek = Math.min(1, Math.max(0, (Math.abs(s.yaw) - 0.12) * 5, s.turn));
      if (peek > 0.05) { c.translate(T[6][0] + 26 - peek * 26, T[6][1] + 6); c.rotate(-0.42); c.fillStyle = "#120D12"; [[-13, 14], [-2, 24], [9, 34]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x, 12); c.lineTo(x + 8.5, 12); c.lineTo(x + 8.5, 12 - h); c.lineTo(x, 12 - h + 5); c.fill(); }); }
    }
    c.restore();
    c.strokeStyle = K.dark; c.lineWidth = 4; c.beginPath(); c.moveTo(T[3][0], T[3][1] + 1); c.quadraticCurveTo((T[3][0] + T[4][0]) / 2, T[3][1] + 12, T[4][0], T[4][1] + 1); c.stroke();
    if (s.skin === "pramuka") {
      const b = P(0, 188, 8), y = b[1], x = b[0]; c.fillStyle = "#16151C"; c.beginPath(); c.roundRect(x - 27, y + 2, 54, 66, 13); c.fill(); c.fillStyle = "#262430"; c.beginPath(); c.roundRect(x - 20, y + 32, 40, 28, 7); c.fill(); line(c, "#5b586a", 2, [[x - 16, y + 38], [x + 16, y + 38]]); line(c, "#5b586a", 2, [[x, y + 8], [x, y + 28]]);
      poly(c, "#E8EAF0", [[x - 27, y - 11], [x + 27, y - 11], [x, y + 17]]); poly(c, "#D3202B", [[x - 19, y - 11], [x + 19, y - 11], [x, y + 9]]);
      for (const k of [0, 1]) { const w = Math.sin(t * 14 + k) * 7 * (0.3 + s.speed); c.lineWidth = 8; c.strokeStyle = k ? "#D3202B" : "#F2F2F4"; c.beginPath(); c.moveTo(x + 20, y - 6); c.quadraticCurveTo(x + 40, y + 2 + w, x + 60 + k * 5, y - 8 + k * 11 - w); c.stroke(); }
    }
    if (!behind) head();

    // rear bodywork: extruded slices
    poly(c, "#0F0E14", [P(-25, 116, 40), P(25, 116, 40), P(24, 110, -4), P(-24, 110, -4)]); line(c, "#24222c", 10, [P(-19, 113, 0), P(19, 113, 0)]);
    const side = sy >= 0 ? 1 : -1;
    for (let z = 42; z >= 0; z -= 6) { const q = 1 - z * 0.004; poly(c, z ? (z % 12 ? "#7C1218" : "#861419") : M.base, [P(-27 * q, 108, z), P(-31 * q, 88, z), P(-22, 62, z), P(-10, 56, z), P(10, 56, z), P(22, 62, z), P(31 * q, 88, z), P(27 * q, 108, z)]); }
    line(c, "#ECE6E8", 2, [P(side * 32, 95, 40), P(side * 33, 86, 4)]); line(c, "#ECE6E8", 1.4, [P(side * 32, 90, 40), P(side * 31, 80, 4)]);
    poly(c, M.deep, [P(-24, 70, -1), P(24, 70, -1), P(12, 57, -1), P(-12, 57, -1)]);
    line(c, M.hi, 3.4, [P(-27, 104, -1), P(-30, 90, -1)]); line(c, "rgba(255,200,190,.85)", 2, [P(-20, 106.5, -1), P(12, 106.5, -1)]);
    c.strokeStyle = "#1B1922"; c.lineWidth = 6; c.beginPath(); { const a = P(-25, 104, -3), b = P(-19, 121, -8), d = P(19, 121, -8), e = P(25, 104, -3); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], (b[0] + d[0]) / 2, b[1] - 1); c.quadraticCurveTo(d[0], d[1], e[0], e[1]); } c.stroke();
    // tail light + blinkers
    p = P(0, 92, -3); const bl = s.brake ? 1 : 0.62;
    c.fillStyle = "#3A070B"; c.beginPath(); c.roundRect(p[0] - 19, p[1] - 9, 38, 18, 8); c.fill(); c.fillStyle = s.brake ? "#FF5A4A" : "#E3222B"; c.beginPath(); c.roundRect(p[0] - 16, p[1] - 6.5, 32, 13, 6); c.fill(); c.fillStyle = "rgba(255,225,205,.9)"; c.fillRect(p[0] - 9, p[1] - 3, 18, 3.4);
    c.globalCompositeOperation = "lighter"; c.globalAlpha = bl * 0.42; c.drawImage(redGlow(), p[0] - 42, p[1] - 42, 84, 84); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    for (const x of [-1, 1]) { const q = P(x * 30, 84, -3), on = s.blink === x && Math.sin(t * 26) > 0; el(c, on ? "#FFC23A" : "#9A5A14", q[0], q[1], 6.5, 5); if (on) { c.globalCompositeOperation = "lighter"; c.drawImage(MIO.scenery.glow, q[0] - 26, q[1] - 26, 52, 52); c.globalCompositeOperation = "source-over"; } }
    // rear wheel, shock, plate, exhaust
    line(c, "#D4D6E0", 5.5, [P(-20, 74, 6), P(-15, 34, 4)]); line(c, "#8A8D9C", 2, [P(-20, 66, 6), P(-15, 42, 4)]);
    p = P(0, 29, 0); c.fillStyle = "#0B0A10"; c.beginPath(); c.roundRect(p[0] - 12.5 - Math.abs(sy) * 8, -58, 25 + Math.abs(sy) * 16, 60, 11); c.fill();
    c.save(); c.clip(); c.strokeStyle = "#33303E"; c.lineWidth = 3; for (let i = -1; i < 7; i++) { const y = -58 + (((i * 10 + s.roll * 40) % 70) + 70) % 70; c.beginPath(); c.moveTo(p[0] - 14, y - 4); c.lineTo(p[0], y + 2); c.lineTo(p[0] + 14, y - 4); c.stroke(); } c.restore();
    c.fillStyle = "#17151D"; c.beginPath(); const fe = P(0, 64, -4); c.moveTo(fe[0] - 17, fe[1] - 2); c.lineTo(fe[0] + 17, fe[1] - 2); c.lineTo(fe[0] + 20, fe[1] + 28); c.lineTo(fe[0] - 20, fe[1] + 28); c.fill();
    c.fillStyle = "#0E0D12"; c.strokeStyle = "#E9E6E0"; c.lineWidth = 1.8; c.beginPath(); c.roundRect(fe[0] - 28, fe[1] + 1, 56, 22, 3); c.fill(); c.stroke();
    c.fillStyle = "#F6F3EC"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "600 14.5px " + MIO.scenery.COND; c.fillText(CFG.PLATE_NUMBER, fe[0], fe[1] + 12.5, 51);
    const e1 = P(24, 26, 36), e2 = P(28, 38, -8); line(c, "#5C5F6E", 14, [e1, e2]); line(c, "#D9DCE6", 9, [e1, e2]); line(c, "#fff", 2.5, [[e1[0] - 2, e1[1] - 3], [e2[0] - 2, e2[1] - 3]]); el(c, "#1b1a22", e2[0], e2[1], 6, 6);
    if (s.turbo > 0) {
      const fl = 26 + Math.random() * 20; c.globalCompositeOperation = "lighter";
      for (const [q, col] of [[1, "rgba(255,110,30,.8)"], [0.68, "rgba(255,206,84,.85)"], [0.4, "rgba(90,220,255,.95)"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(e2[0] - 8 * q, e2[1]); c.quadraticCurveTo(e2[0] - 13 * q, e2[1] + fl * 0.5 * q, e2[0] + 5, e2[1] + fl * 1.5 * q); c.quadraticCurveTo(e2[0] + 15 * q, e2[1] + fl * 0.5 * q, e2[0] + 8 * q, e2[1]); c.fill(); }
      c.globalCompositeOperation = "source-over";
    }
    if (s.pitch > 0.7) for (let i = 0; i < 9; i++) { const a = Math.random() * 2.6 + 0.3, r = 8 + Math.random() * 30; line(c, i & 1 ? "#FFE9A8" : "#FF9A3C", 1.8, [[-6 + Math.cos(a) * r, -3 - Math.sin(a) * r * 0.4], [-6 + Math.cos(a) * (r + 8), -3 - Math.sin(a) * (r + 8) * 0.4]]); }
    if (s.shield) { const w = Math.sin(t * 5) * 3; c.strokeStyle = "rgba(255,188,70,.85)"; c.lineWidth = 3.5; c.beginPath(); c.ellipse(4, -128, 86 + w, 152 + w, 0, 0, 7); c.stroke(); c.fillStyle = "rgba(255,170,40,.09)"; c.fill(); }
    c.restore();
    return e2;
  }
  let rg; function redGlow() { return rg || (rg = MIO.scenery.mk(96, 96, (g) => { const q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, "rgba(255,70,50,.9)"); q.addColorStop(1, "rgba(255,30,30,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); })); }

  /* bust used by the telemetry portrait and the news card */
  function bust(c, state, skin, o) {
    const K = skin === "pramuka" ? PRA : TEE; c.lineCap = "round"; c.lineJoin = "round";
    const body = () => {
      c.fillStyle = K.base; c.beginPath(); c.moveTo(-78, 80); c.quadraticCurveTo(-76, 14, -24, 4); c.quadraticCurveTo(0, 20, 24, 4); c.quadraticCurveTo(76, 14, 78, 80); c.fill();
      c.strokeStyle = K.dark; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, 5); c.quadraticCurveTo(0, 22, 24, 5); c.stroke();
      if (skin === "pramuka") { poly(c, "#EDEFF4", [[-26, 4], [-34, 14], [0, 40], [34, 14], [26, 4], [0, 24]]); poly(c, "#D3202B", [[-24, 6], [-28, 12], [0, 33], [28, 12], [24, 6], [0, 24]]); poly(c, "#D3202B", [[-5, 34], [5, 34], [14, 80], [-12, 80]]); line(c, "#fff", 4, [[-2, 44], [4, 80]]); }
      else { c.save(); c.translate(-4, 52); c.rotate(-0.42); c.fillStyle = "#120D12"; [[-24, 16], [-6, 28], [12, 40]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x, 14); c.lineTo(x + 14, 14); c.lineTo(x + 14, 14 - h); c.lineTo(x, 14 - h + 8); c.fill(); }); c.restore(); }
    };
    const tuck = state === "face-sly" && skin !== "pramuka" && !o.cartoon && faces[state];
    c.fillStyle = SKIN; c.fillRect(-15, -16, 30, 28);
    if (!tuck) body(); c.save(); c.translate(0, tuck ? 9 : 5); face(c, state, skin, o); c.restore();
    if (tuck) { body(); c.fillStyle = K.base; c.beginPath(); c.moveTo(-64, 34); c.quadraticCurveTo(-46, -8, -6, 0); c.quadraticCurveTo(24, 6, 40, 30); c.fill(); c.strokeStyle = K.dark; c.lineWidth = 3; c.beginPath(); c.moveTo(-56, 20); c.quadraticCurveTo(-40, -8, -6, 0); c.quadraticCurveTo(20, 6, 34, 22); c.stroke(); }
  }
  MIO.rider = { load, draw, bust, star };
})();
