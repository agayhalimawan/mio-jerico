/* Night-city props, painted once into offscreen canvases. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {}), CFG = window.MIO_CONFIG;
  const store = {};
  function mk(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.lineJoin = "round"; g.lineCap = "round"; fn(g, w, h); return c; }
  function add(k, w, h, ww, fn, o) { store[k] = Object.assign({ c: mk(w, h, fn), ww, wh: (ww * h) / w, ax: 0.5 }, o); }
  const R = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  function rr(g, col, x, y, w, h, r) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function fit(g, txt, x, y, max, size, font) {
    g.font = size + "px " + font; const m = g.measureText(txt).width; if (m > max) g.font = (size * max) / m + "px " + font; g.fillText(txt, x, y);
  }
  const HAND = "'Lilita One', 'Arial Rounded MT Bold', sans-serif", COND = "'Barlow Condensed', 'Arial Narrow', sans-serif";
  const INK = [["#D3202B", "#1B7A3A"], ["#E0461B", "#2A2A8C"], ["#C4161C", "#E08A00"], ["#7A3B12", "#C4161C"], ["#1D4FA3", "#D3202B"], ["#1B7A3A", "#D3202B"]];

  function lele(g, x, y, s, col) {           // catfish doodle
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-8, -16, 24, -2); g.lineTo(38, -12); g.lineTo(36, 12); g.lineTo(24, 4); g.quadraticCurveTo(-6, 14, -26, 0); g.fill();
    for (const d of [-9, -3, 5]) { g.beginPath(); g.moveTo(-24, 1); g.quadraticCurveTo(-34, d - 2, -40, d * 1.7); g.stroke(); }
    g.fillStyle = "#fff"; g.beginPath(); g.arc(-15, -3, 2.6, 0, 7); g.fill(); g.restore();
  }
  function cloth(g, i, x, y, w, h) {
    const [a, b] = CFG.BANNERS[i], [c1, c2] = INK[i % INK.length];
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#F3E4C4"); gr.addColorStop(1, "#FFF7DF");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 10, x + w, y); g.lineTo(x + w - 3, y + h);
    for (let k = 0; k < 8; k++) g.quadraticCurveTo(x + w - ((k + 0.5) * w) / 8, y + h + 12, x + w - ((k + 1) * w) / 8, y + h);
    g.fill();
    R(g, c2, x + 5, y + 14, w - 10, 6); R(g, c2, x + 5, y + h - 12, w - 10, 6);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c1; g.strokeStyle = "rgba(60,20,10,.35)"; g.lineWidth = 3;
    fit(g, a, x + w / 2, y + h * 0.43, w - 46, h * 0.36, HAND);
    g.fillStyle = c2; fit(g, b, x + w / 2, y + h * 0.75, w - 90, h * 0.2, HAND);
    if (i === 0) { lele(g, x + 44, y + h * 0.75, 0.62, "#3A3F55"); lele(g, x + w - 38, y + h * 0.75, 0.62, "#3A3F55"); }
  }
  function bulb(g, x, y, r, col) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }

  function build() {
    MIO.scenery.glow = mk(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,214,150,.95)"); q.addColorStop(0.18, "rgba(255,150,60,.5)"); q.addColorStop(1, "rgba(255,110,30,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });

    [["#6B4654", "#C4434A", 3], ["#4E5570", "#E0912F", 2], ["#725A49", "#2F8C74", 3]].forEach(([wall, awn, fl], v) =>
      add("ruko" + v, 400, 150 + fl * 100, 3900, (g, w, h) => {
        R(g, wall, 0, 14, w, h); R(g, "rgba(255,255,255,.09)", 0, 14, w, 7); R(g, "#2A2233", 0, 0, w, 15);
        const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, "rgba(16,10,34,.62)"); sh.addColorStop(1, "rgba(16,10,34,.08)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
        for (let f = 0; f < fl; f++) for (let k = 0; k < 4; k++) {
          const x = 22 + k * 94, y = 38 + f * 100, on = MIO.road.hash(v * 31 + f * 7 + k) > 0.42;
          R(g, "#1C1626", x - 4, y - 4, 76, 62); R(g, on ? "#FFC66B" : "#2E2A44", x, y, 68, 54);
          if (on) { R(g, "rgba(196,84,52,.55)", x, y, 16, 54); R(g, "rgba(196,84,52,.55)", x + 52, y, 16, 54); }
          R(g, "#1C1626", x + 32, y, 4, 54); R(g, "#1C1626", x, y + 24, 68, 3);
          if ((f + k + v) % 3 === 0) { rr(g, "#B9B4BC", x + 14, y + 62, 40, 20, 3); g.strokeStyle = "#6b6672"; g.lineWidth = 2; g.beginPath(); g.arc(x + 28, y + 72, 7, 0, 7); g.stroke(); }
        }
        const y0 = h - 128;
        for (let k = 0; k < 2; k++) {
          const x = 10 + k * 196, open = (k + v) % 2 === 0;
          if (open) { R(g, "#FFDD9A", x, y0 + 28, 184, 100); bulb(g, x + 92, y0 + 44, 90, "rgba(255,255,230,.9)"); for (let s = 0; s < 3; s++) { R(g, "#8A5A34", x + 8, y0 + 58 + s * 23, 168, 4); for (let j = 0; j < 11; j++) R(g, ["#D3202B", "#2A7FBF", "#2F8C44", "#E8A11C"][(j + s) % 4], x + 12 + j * 15, y0 + 45 + s * 23, 10, 13); } }
          else { R(g, "#7C7886", x, y0 + 28, 184, 100); for (let s = 0; s < 12; s++) R(g, "rgba(20,14,30,.35)", x, y0 + 32 + s * 8, 184, 3); }
          for (let j = 0; j < 8; j++) { g.fillStyle = j & 1 ? "#F2E6D0" : awn; g.beginPath(); g.moveTo(x - 6 + j * 24.5, y0 + 2); g.lineTo(x - 6 + (j + 1) * 24.5, y0 + 2); g.lineTo(x - 6 + (j + 1) * 24.5, y0 + 30); g.arc(x + 6.25 + j * 24.5, y0 + 30, 12.25, 0, Math.PI); g.fill(); }
        }
      }));

    CFG.BANNERS.forEach((_, i) => {
      add("warung" + i, 420, 300, 3300, (g, w, h) => {   // street tent with painted cloth
        g.fillStyle = "#2F5FA8"; g.beginPath(); g.moveTo(22, 74); g.lineTo(70, 18); g.lineTo(350, 18); g.lineTo(398, 74); g.fill();
        R(g, "rgba(255,255,255,.16)", 70, 18, 280, 6);
        R(g, "#5A3524", 26, 70, 8, h - 70); R(g, "#5A3524", w - 34, 70, 8, h - 70);
        R(g, "rgba(255,186,92,.34)", 34, 190, w - 68, 80); bulb(g, w / 2, 214, 110, "rgba(255,232,170,1)");
        for (const [x, c] of [[90, "#3A2434"], [150, "#51293A"], [286, "#2D2B4A"], [338, "#3A2434"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, 218, 12, 0, 7); g.fill(); rr(g, c, x - 17, 230, 34, 50, 12); }
        R(g, "#8A4E2C", 60, 254, w - 120, 9); R(g, "#6B3A20", 74, 263, 8, 37); R(g, "#6B3A20", w - 82, 263, 8, 37);
        cloth(g, i, 18, 66, w - 36, 126);
      }, { glow: [0, 760, 1500] });
      add("papan" + i, 460, 520, 3500, (g, w, h) => {     // roadside billboard, used on the flyover
        R(g, "#2B2636", w / 2 - 12, 190, 24, h); R(g, "#4A4258", w / 2 - 12, 190, 6, h);
        rr(g, "#1A1626", 0, 18, w, 196, 8); cloth(g, i, 12, 28, w - 24, 166);
        for (const x of [80, 230, 380]) { R(g, "#1A1626", x - 2, 4, 4, 18); bulb(g, x, 26, 46, "rgba(255,240,200,.85)"); }
      });
    });

    add("lampu", 200, 560, 1900, (g, w, h) => {
      g.strokeStyle = "#4B4358"; g.lineWidth = 11; g.beginPath(); g.moveTo(26, h); g.lineTo(26, 90); g.quadraticCurveTo(28, 26, 100, 24); g.lineTo(168, 26); g.stroke();
      g.strokeStyle = "rgba(255,170,90,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, h); g.lineTo(30, 92); g.stroke();
      rr(g, "#2A2436", 142, 18, 54, 14, 6); rr(g, "#FFE3A8", 146, 29, 46, 8, 4);
    }, { ax: 0.37, flip: true, glow: [660, 5020, 1500] });
    add("tiang", 150, 600, 1300, (g, w, h) => {
      R(g, "#241D2E", 68, 0, 13, h); R(g, "#3A3044", 68, 0, 4, h);
      for (const y of [24, 52]) { R(g, "#241D2E", 14, y, 122, 8); for (const x of [20, 48, 94, 122]) rr(g, "#8E93A8", x, y - 12, 8, 13, 3); }
      rr(g, "#4C4A60", 84, 92, 34, 56, 5); R(g, "#E8C53A", 88, 104, 14, 14);
      rr(g, "#F0E6D2", 50, 330, 48, 58, 2); g.fillStyle = "#C4161C"; g.textAlign = "center"; g.font = "15px " + HAND; g.fillText("SEDOT", 74, 354); g.fillText("WC", 74, 374);
    }, { cable: true, ax: 0 });
    add("minimarket", 520, 260, 4900, (g, w, h) => {
      R(g, "#D9EEF2", 0, 40, w, h); R(g, "#1597A5", 0, 22, w, 54); R(g, "#E63A46", 0, 70, w, 9); R(g, "#FFC933", 0, 79, w, 5);
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "MALAMART", 160, 47, 250, 42, HAND); g.font = "24px " + HAND; g.fillText("24 JAM", 440, 47);
      R(g, "#BFF6F7", 14, 96, w - 28, h - 96);
      for (let s = 0; s < 3; s++) for (let j = 0; j < 26; j++) R(g, ["#E4572E", "#2E86AB", "#F6AE2D", "#4DA167", "#A23B72"][(j * 3 + s) % 5], 24 + j * 18.5, 120 + s * 38, 13, 22);
      for (let k = 0; k < 6; k++) R(g, "#6FA3AC", 14 + k * 98, 96, 5, h);
      R(g, "#EAFBFC", 212, 96, 96, h); R(g, "#6FA3AC", 257, 96, 5, h); g.fillStyle = "#1597A5"; g.font = "16px " + HAND; g.fillText("PARKIR 2000", 260, 130);
      const q = g.createLinearGradient(0, 90, 0, h); q.addColorStop(0, "rgba(120,240,245,.35)"); q.addColorStop(1, "rgba(120,240,245,0)"); g.fillStyle = q; g.fillRect(0, 90, w, h);
    });
    add("gorengan", 260, 250, 1900, (g, w, h) => {
      for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(235,225,235," + (0.16 - k * 0.018) + ")"; g.beginPath(); g.arc(120 + Math.sin(k * 1.3) * 16, 108 - k * 15, 13 + k * 4, 0, 7); g.fill(); }
      rr(g, "#C4434A", 22, 78, 216, 18, 5); R(g, "#7A4A2A", 32, 96, 6, 60); R(g, "#7A4A2A", 222, 96, 6, 60);
      R(g, "rgba(255,222,150,.72)", 38, 96, 184, 56); bulb(g, 130, 112, 60, "rgba(255,250,220,1)");
      for (let k = 0; k < 14; k++) { g.fillStyle = k % 3 ? "#D98A2B" : "#B5651D"; g.beginPath(); g.ellipse(50 + k * 12.4, 146 - (k % 2) * 7, 9, 6, k, 0, 7); g.fill(); }
      rr(g, "#2E8B74", 24, 152, 212, 62, 5); g.fillStyle = "#FFF3D2"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "GORENGAN HOT", 130, 184, 190, 32, HAND);
      for (const x of [62, 198]) { g.strokeStyle = "#17121F"; g.lineWidth = 8; g.beginPath(); g.arc(x, 222, 22, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = "#8b8796"; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, 222); g.lineTo(x + Math.cos(a) * 20, 222 + Math.sin(a) * 20); g.stroke(); } }
    }, { glow: [0, 1000, 900] });
    for (let v = 0; v < 2; v++) add("angsana" + v, 360, 420, 3500, (g, w, h) => {
      g.strokeStyle = "#2A1C26"; g.lineWidth = 24; g.beginPath(); g.moveTo(180, h); g.quadraticCurveTo(172, 310, 184, 200); g.stroke();
      g.lineWidth = 12; g.beginPath(); g.moveTo(180, 300); g.lineTo(110, 190); g.moveTo(182, 280); g.lineTo(262, 180); g.stroke();
      for (let k = 0; k < 46; k++) {
        const a = MIO.road.hash(k + v * 90) * 6.28, d = Math.sqrt(MIO.road.hash(k * 3 + v)), x = 180 + Math.cos(a) * d * 142, y = 142 + Math.sin(a) * d * 104;
        g.fillStyle = y > 170 ? "#54472E" : y > 110 ? "#24382F" : "#1A2A2E"; g.beginPath(); g.arc(x, y, 30 + MIO.road.hash(k * 7) * 16, 0, 7); g.fill();
      }
      for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(255,176,80,.24)"; g.beginPath(); g.arc(60 + MIO.road.hash(k * 5) * 240, 176 + MIO.road.hash(k * 2) * 70, 4, 0, 7); g.fill(); }
    });
    CFG.MILESTONES.forEach(([km, txt], i) => add("gantry" + i, 800, 800, 5400, (g, w, h) => {
      R(g, "#4B4358", 14, 60, 16, h); R(g, "#4B4358", w - 30, 60, 16, h); R(g, "#5D546B", 14, 60, w - 28, 12); R(g, "#5D546B", 14, 96, w - 28, 8);
      for (let x = 30; x < w - 40; x += 40) { g.strokeStyle = "#5D546B"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 20, 98); g.lineTo(x + 40, 70); g.stroke(); }
      rr(g, "#EFFFF2", 110, 22, 580, 132, 14); rr(g, "#0E7A46", 116, 28, 568, 120, 10);
      g.fillStyle = "#F4FFF6"; g.textAlign = "center"; g.textBaseline = "middle"; const [a, b] = txt.split(" · "); fit(g, a, 400, 66, 500, 58, HAND); fit(g, b || "", 400, 118, 530, 42, HAND);
    }));
    add("start", 800, 760, 5400, (g, w, h) => {
      R(g, "#5A3524", 16, 40, 14, h); R(g, "#5A3524", w - 30, 40, 14, h);
      g.fillStyle = "#D3202B"; g.beginPath(); g.moveTo(20, 40); g.quadraticCurveTo(400, 70, 780, 40); g.lineTo(780, 150); g.quadraticCurveTo(400, 182, 20, 150); g.fill();
      g.fillStyle = "#FFF3D2"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "GAS TIPIS RT 04", 400, 112, 660, 76, HAND);
    });

    [["sky1", 0.45, "#231634", 90, 0.55], ["sky2", 1, "#170F28", 64, 0.62]].forEach(([k, , col, hh, dens], L) => {
      store[k] = { c: mk(1024, 160, (g, w, h) => {
        for (let x = 0, n = 0; x < w; n++) {
          const bw = 18 + MIO.road.hash(n + L * 50) * 44, bh = hh * (0.35 + MIO.road.hash(n * 3 + L) * 0.95), W = Math.min(bw, w - x);
          R(g, col, x, h - bh, W + 1, bh); if (n % 6 === 2) { R(g, col, x + W / 2, h - bh - 18, 2, 18); R(g, "#FF5A4A", x + W / 2 - 1, h - bh - 20, 4, 4); }
          for (let yy = h - bh + 6; yy < h - 6; yy += 8) for (let xx = x + 4; xx < x + W - 5; xx += 7) if (MIO.road.hash(xx * 1.7 + yy * 3.1) > dens) R(g, MIO.road.hash(xx + yy) > 0.8 ? "#8FD8E6" : "#FFB765", xx, yy, 3, 4);
          x += W + (MIO.road.hash(n * 9) > 0.8 ? 10 : 0);
        }
      }) };
    });
  }

  function populate(s, KM, hash) {
    const i = s.i, z = s.zone, P = (k, o) => s.sprites.push({ k, o }), n = CFG.BANNERS.length;
    CFG.MILESTONES.forEach(([km], k) => { if (i === Math.round(km * KM)) P("gantry" + k, 0); });
    if (i === 34 && !MIO.scenery.menu) P("start", 0);
    if (i % 18 === 0 && z !== "pecel") P("lampu", (i / 18) & 1 ? 1.12 : -1.12);
    if (z === "flyover") { if (i % 46 === 20) P("papan" + (Math.floor(i / 46) % n), (i / 46) & 1 ? 1.2 : -1.2); return; }
    if (i % 26 === 7) P("tiang", -1.42);
    if (z === "ruko") {
      if (i % 13 === 0) P("ruko" + Math.floor(hash(i) * 3), 1.75);
      if (i % 13 === 6) { const h = hash(i * 1.3); P(h > 0.3 ? "ruko" + Math.floor(h * 2.99) : "warung" + (Math.floor(i / 13) % n), -1.75); }
      if (i % 64 === 30) P("warung" + (Math.floor(i / 64) % n), 1.3); if (i % 90 === 55) P("gorengan", -1.25);
    } else if (z === "taman") {
      if (i % 9 === 0) P("angsana" + (i & 1), (i / 9) & 1 ? 1.45 : -1.6);
      if (i % 80 === 40) P("minimarket", 1.6); if (i % 70 === 15) P("warung" + (Math.floor(i / 70) % n), -1.4);
    } else {
      if (i % 15 === 0) P("warung" + (Math.floor(i / 15) % n), (i / 15) & 1 ? 1.25 : -1.3);
      if (i % 50 === 22) P("gorengan", 1.2); if (i % 31 === 11) P("ruko" + (i % 3), 2.7); if (i % 31 === 25) P("ruko" + (i % 3), -2.9);
    }
  }

  let stars = null, grad = null, gh = 0;
  function sky(c, v, off, lift) {
    const hz = v.horizon + lift;
    if (!grad || gh !== v.horizon) { gh = v.horizon; grad = c.createLinearGradient(0, 0, 0, gh + 60); grad.addColorStop(0, "#100E22"); grad.addColorStop(0.55, "#2B1835"); grad.addColorStop(1, "#8A3D3C"); }
    c.fillStyle = grad; c.fillRect(0, 0, v.W, v.H);
    stars = stars || Array.from({ length: 46 }, (_, i) => [MIO.road.hash(i), MIO.road.hash(i + 99), MIO.road.hash(i * 3)]);
    for (const [x, y, a] of stars) { c.fillStyle = "rgba(255,236,214," + (0.15 + a * 0.5) + ")"; c.fillRect(((x * v.W * 1.2 - off * 6) % v.W + v.W) % v.W, y * hz * 0.7, 1.4, 1.4); }
    const mx = v.W * 0.88 - Math.sin(off * 0.01) * 40, my = hz * 0.55, r = Math.max(13, v.H * 0.024);
    const q = c.createRadialGradient(mx, my, r * 0.6, mx, my, r * 5); q.addColorStop(0, "rgba(255,214,160,.38)"); q.addColorStop(1, "rgba(255,190,130,0)"); c.fillStyle = q; c.fillRect(mx - r * 5, my - r * 5, r * 10, r * 10);
    c.fillStyle = "#FFE7C0"; c.beginPath(); c.arc(mx, my, r, 0, 7); c.fill();
    const s = Math.max(1, v.H / 620);
    [["sky1", 14, 1.15], ["sky2", 30, 1]].forEach(([k, sp, m]) => { const im = store[k].c, w = im.width * s * m, h = im.height * s * m; let x = -(((off * sp) % w) + w) % w; for (; x < v.W; x += w - 1) c.drawImage(im, x, hz - h + 6, w, h); });
  }
  MIO.scenery = { build, populate, sky, get: (k) => store[k], mk, fit, HAND, COND, bulb };
})();
