/* Street hazards and pickups: art, spawning, behaviour. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {});
  const L = [-0.66, 0, 0.66];
  /* hw: half hit width in road units; low: a wheelie clears it; v: speed as share of player's */
  const DEF = {
    lubang:  { ww: 820, hw: 0.15, low: 1 },
    polisi:  { ww: 3960, hw: 9, low: 1 },
    kucing:  { ww: 640, hw: 0.1 },
    emak:    { ww: 900, hw: 0.17, v: 0.46 },
    angkot:  { ww: 1420, hw: 0.29 },
    pickup:  { ww: 1420, hw: 0.29, v: 0.52 },
    gerobak: { ww: 1060, hw: 0.22, v: 0.12 },
    kopi:    { ww: 560, hw: 0.24, pick: 1 }, gorengan: { ww: 640, hw: 0.24, pick: 1 },
    bensin:  { ww: 480, hw: 0.24, pick: 1 }, ayce: { ww: 760, hw: 0.26, pick: 1 }
  };
  const art = {};
  const rr = (g, col, x, y, w, h, r) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const el = (g, col, x, y, a, b, r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, 7); g.fill(); };
  const ln = (g, col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
  function build() {
    const mk = (k, w, h, fn) => (art[k] = { c: MIO.scenery.mk(w, h, fn) }), F = MIO.scenery.HAND;
    const text = (g, t, x, y, max, s, col) => { g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; MIO.scenery.fit(g, t, x, y, max, s, F); };
    mk("lubang", 240, 56, (g) => { el(g, "#6A6276", 120, 29, 116, 25); el(g, "#100D18", 120, 31, 104, 20); el(g, "#3B4468", 128, 36, 70, 10); el(g, "rgba(255,186,100,.8)", 150, 35, 22, 3); for (const [x, y] of [[14, 16], [222, 14], [200, 48], [40, 50]]) el(g, "#857C90", x, y, 8, 4); });
    mk("polisi", 900, 60, (g, w) => { g.fillStyle = "#17141F"; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(30, 6, 80, 6); g.lineTo(w - 80, 6); g.quadraticCurveTo(w - 30, 6, w, 60); g.fill(); g.save(); g.clip(); for (let x = -60; x < w; x += 90) { g.fillStyle = "#FFC928"; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 45, 60); g.lineTo(x + 85, 0); g.lineTo(x + 40, 0); g.fill(); } g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(0, 6, w, 7); g.fillStyle = "rgba(10,6,20,.35)"; g.fillRect(0, 42, w, 20); g.restore(); });
    const cat = (g, jump, st) => {
      const O = "#F08A24", D = "#B85A10"; g.save(); if (jump) g.translate(0, 6);
      g.strokeStyle = O; g.lineWidth = 15; g.beginPath(); g.moveTo(44, 92); g.bezierCurveTo(12, 76, 40, 40, 26, jump ? 4 : 18); g.stroke(); ln(g, D, 15, 27, 34, 26, 26);
      const f = jump ? [[60, 128, 40, 152], [80, 130, 74, 158], [140, 128, 152, 156], [156, 122, 182, 146]] : st ? [[58, 118, 44, 154], [76, 120, 88, 154], [136, 118, 122, 154], [154, 116, 170, 152]] : [[58, 118, 66, 154], [76, 120, 64, 152], [136, 118, 146, 154], [154, 116, 142, 152]];
      f.forEach((q) => ln(g, O, 13, ...q)); el(g, O, 104, 104, 62, 27, jump ? -0.18 : 0); for (const x of [78, 100, 122]) ln(g, D, 8, x, 80, x - 4, 100); el(g, "#FFE3BE", 108, 122, 40, 8);
      el(g, O, 176, 80, 31, 28); for (const [a, b] of [[154, 62], [184, 56]]) { g.fillStyle = O; g.beginPath(); g.moveTo(a, b + 8); g.lineTo(a + 5, b - 26); g.lineTo(a + 23, b + 2); g.fill(); g.fillStyle = "#FFB9A0"; g.beginPath(); g.moveTo(a + 5, b + 2); g.lineTo(a + 7, b - 15); g.lineTo(a + 17, b); g.fill(); }
      const e = jump ? 9 : 7; el(g, "#F4FFB8", 168, 78, e, e); el(g, "#F4FFB8", 191, 78, e, e); el(g, "#16100F", 170, 78, jump ? 2.4 : 3.6, jump ? 2.4 : 6); el(g, "#16100F", 193, 78, jump ? 2.4 : 3.6, jump ? 2.4 : 6); el(g, "#D0506A", 181, 90, 4, 3); if (jump) el(g, "#5A1520", 181, 100, 6, 7); for (const y of [90, 96]) ln(g, "#FFF3DC", 1.6, 194, y, 214, y - 3); g.restore();
    };
    mk("kucing0", 220, 164, (g) => cat(g, 0, 0)); mk("kucing1", 220, 164, (g) => cat(g, 0, 1)); mk("kucing2", 220, 172, (g) => cat(g, 1));
    mk("emak", 260, 420, (g) => {      // rear view: daster, hijab under helmet, matic teal
      rr(g, "#0C0B11", 114, 322, 32, 96, 14); el(g, "#0f9086", 130, 300, 58, 44); rr(g, "#0B6C66", 84, 292, 92, 42, 14); rr(g, "#15131b", 74, 252, 112, 24, 12);
      ln(g, "#17151d", 8, 60, 212, 32, 176); ln(g, "#17151d", 8, 200, 212, 228, 176); el(g, "#0D0C12", 28, 168, 22, 15); el(g, "#6A6588", 28, 168, 17, 10); el(g, "#0D0C12", 232, 168, 22, 15); el(g, "#6A6588", 232, 168, 17, 10);
      g.fillStyle = "#8E3C9B"; g.beginPath(); g.moveTo(78, 156); g.quadraticCurveTo(46, 232, 58, 288); g.quadraticCurveTo(130, 304, 202, 288); g.quadraticCurveTo(214, 232, 182, 156); g.fill();
      for (let i = 0; i < 20; i++) { const x = 72 + ((i * 47) % 118), y = 176 + ((i * 29) % 108); el(g, ["#FFD23F", "#FF8FB0", "#F6F0FF"][i % 3], x, y, 6, 6); el(g, "#8E3C9B", x, y, 2, 2); }
      ln(g, "#8E3C9B", 26, 78, 178, 52, 220); ln(g, "#8E3C9B", 26, 182, 178, 208, 220);
      g.fillStyle = "#E86A92"; g.beginPath(); g.moveTo(84, 80); g.quadraticCurveTo(66, 170, 130, 206); g.quadraticCurveTo(194, 170, 176, 80); g.fill();
      g.fillStyle = "#F4EDE2"; g.beginPath(); g.moveTo(72, 104); g.quadraticCurveTo(66, 22, 130, 20); g.quadraticCurveTo(194, 22, 188, 104); g.quadraticCurveTo(130, 118, 72, 104); g.fill(); g.fillStyle = "#D3202B"; g.fillRect(74, 74, 112, 10); text(g, "SNI", 130, 54, 60, 24, "#D3202B");
      rr(g, "#3A070B", 92, 294, 76, 22, 10); rr(g, "#FF3B34", 97, 298, 66, 14, 7); rr(g, "#0E0D12", 90, 340, 80, 28, 4); text(g, "EMAK 1", 130, 355, 70, 20, "#fff");
      rr(g, "#F2E9D8", 178, 236, 48, 60, 6); text(g, "PASAR", 202, 266, 40, 16, "#2F8C44"); for (const x of [186, 200, 214]) ln(g, "#3FA34D", 6, x, 238, x + 3, 214);
    });
    mk("angkot", 380, 440, (g) => {
      rr(g, "#0B0A10", 46, 380, 62, 60, 12); rr(g, "#0B0A10", 272, 380, 62, 60, 12); rr(g, "#1E63B8", 20, 40, 340, 366, 34); rr(g, "#154A8C", 20, 262, 340, 144, 26); rr(g, "#5B97DE", 40, 48, 300, 10, 5);
      rr(g, "#1B2036", 48, 78, 284, 132, 20); rr(g, "#FFD48A", 58, 150, 264, 52, 12); for (const x of [100, 160, 226, 286]) { el(g, "#2B2036", x, 152, 19, 22); rr(g, "#2B2036", x - 26, 170, 52, 34, 12); }
      g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(70, 80); g.lineTo(130, 80); g.lineTo(80, 208); g.lineTo(50, 208); g.fill();
      rr(g, "#F6F0E0", 78, 12, 224, 38, 8); text(g, "T 04 · NGETEM", 190, 32, 200, 26, "#1E3F7A"); text(g, "KEJAR SETORAN", 190, 238, 260, 30, "#FFE17A");
      rr(g, "#B0B4C2", 14, 366, 352, 24, 10); rr(g, "#0E0D12", 140, 322, 100, 32, 4); text(g, "T 4 HU", 190, 339, 86, 22, "#FFE17A"); for (const x of [30, 304]) { rr(g, "#A3161C", x, 276, 46, 34, 8); rr(g, "#7C4A10", x, 314, 46, 26, 8); }
      line3(g);
      function line3(q) { ln(q, "#15131b", 6, 190, 82, 190, 206); }
    });
    mk("pickup", 380, 400, (g) => {
      rr(g, "#0B0A10", 42, 340, 62, 60, 12); rr(g, "#0B0A10", 276, 340, 62, 60, 12); rr(g, "#2B2B38", 60, 120, 260, 120, 16); rr(g, "#8C6A46", 82, 60, 96, 130, 6); rr(g, "#C9A36C", 192, 24, 70, 180, 8); rr(g, "#A8434A", 100, 98, 200, 70, 20); el(g, "#D9C7A0", 292, 110, 40, 46);
      ln(g, "#E8DEC8", 4, 70, 210, 180, 40, 316, 210); rr(g, "#D9D6CE", 24, 196, 332, 158, 12); rr(g, "#B5B1A8", 34, 270, 312, 74, 8); text(g, "MUATAN: MANTAN", 190, 236, 280, 36, "#1E3F7A");
      rr(g, "#0E0D12", 140, 292, 100, 32, 4); text(g, "PDH 1", 190, 309, 86, 22, "#fff"); for (const x of [34, 308]) { rr(g, "#D3202B", x, 284, 40, 28, 6); rr(g, "#C77A1C", x, 314, 40, 16, 6); }
    });
    art.gerobak = { c: MIO.scenery.get("gorengan").c };
    mk("kopi", 160, 220, (g) => { g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(26, 54); g.lineTo(134, 54); g.lineTo(118, 214); g.lineTo(42, 214); g.fill(); g.fillStyle = "#B9804D"; g.beginPath(); g.moveTo(31, 84); g.lineTo(129, 84); g.lineTo(116, 208); g.lineTo(44, 208); g.fill(); g.fillStyle = "#F4E4CC"; g.beginPath(); g.moveTo(38, 150); g.quadraticCurveTo(80, 128, 122, 152); g.lineTo(116, 208); g.lineTo(44, 208); g.fill(); for (const [x, y] of [[50, 86], [80, 94], [104, 84]]) { g.save(); g.translate(x, y); g.rotate(x); rr(g, "rgba(235,250,255,.75)", -11, -11, 22, 22, 4); g.restore(); } rr(g, "#fff", 18, 44, 124, 14, 7); ln(g, "#D3202B", 9, 88, 46, 104, 4); rr(g, "#D3202B", 52, 116, 56, 42, 8); text(g, "KOPSU", 80, 138, 50, 20, "#fff"); });
    mk("gorengan", 200, 170, (g) => { rr(g, "#EFE3CB", 22, 74, 156, 92, 10); g.fillStyle = "#D9C6A2"; for (let i = 0; i < 6; i++) g.fillRect(34 + i * 24, 96, 14, 3); for (const [x, y, r] of [[48, 66, 0.3], [84, 50, -0.4], [122, 56, 0.6], [154, 70, -0.2], [100, 78, 0]]) { el(g, "#A85A14", x, y + 3, 30, 19, r); el(g, "#E09A35", x, y, 28, 17, r); el(g, "#F7C76B", x - 7, y - 5, 9, 4, r); } ln(g, "#2F9A45", 9, 144, 44, 166, 18); ln(g, "#D3202B", 9, 128, 34, 140, 10); text(g, "HANGAT", 100, 130, 130, 32, "#D3202B"); });
    mk("bensin", 130, 230, (g) => { rr(g, "rgba(255,255,255,.4)", 46, 8, 38, 60, 8); rr(g, "rgba(255,255,255,.35)", 16, 58, 98, 168, 26); rr(g, "#2FC27A", 23, 92, 84, 128, 20); rr(g, "rgba(210,255,225,.6)", 31, 104, 12, 98, 6); rr(g, "#D3202B", 42, 2, 46, 20, 6); rr(g, "#FFF3D2", 22, 134, 86, 44, 4); text(g, "1 LITER", 65, 157, 78, 24, "#D3202B"); });
    mk("ayce", 260, 170, (g) => { for (let k = 0; k < 4; k++) el(g, "rgba(255,255,255,.13)", 90 + k * 26, 34 - (k % 2) * 12, 15, 26); el(g, "#0D0C12", 130, 116, 124, 48); el(g, "#2B2935", 130, 108, 116, 42); for (const [x, y] of [[62, 104], [98, 88], [140, 84], [182, 94], [120, 114], [168, 120]]) { el(g, "#7A2A20", x, y + 3, 30, 15, 0.2); el(g, "#C4574A", x, y, 28, 13, 0.2); el(g, "#F0B7A4", x - 6, y - 3, 14, 3, 0.2); } rr(g, "#FFB02E", 62, 126, 136, 34, 8); text(g, "AYCE 2X", 130, 144, 120, 27, "#3A1206"); });
    Object.keys(DEF).forEach((k) => { const a = art[k] || art[k + "0"]; DEF[k].wh = (DEF[k].ww * a.c.height) / a.c.width; });
  }

  let next = 0, nextPick = 0, bag = [], lastPick = "";
  function reset() { next = 32 * 300 * 2.2; nextPick = 22000; bag = []; lastPick = ""; }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function make(k, x, z, o) { return Object.assign({ k, x, z, d: DEF[k], hit: false, passed: false, ph: Math.random() * 6 }, o); }
  function spawn(G, dt) {
    const ahead = G.pos + (MIO.road.DRAW - 6) * MIO.road.SL, diff = Math.min(1, G.time / 90), gap = G.v * (G.mode === "chill" ? 1.9 : 1.55 - diff * 0.68);
    if (ahead > next) {
      if (!bag.length) { bag = ["lubang", "emak", "kucing", "angkot", "polisi", "emak", "lubang", "kucing", "angkot"]; if (G.time > 22) bag.push("pickup", "gerobak", "pickup", "emak"); bag.sort(() => Math.random() - 0.5); }
      const k = G.count < 3 ? ["lubang", "angkot", "emak"][G.count] : bag.pop(); G.count++;
      const e = G.ents;
      if (k === "emak") e.push(make(k, pick([-0.66, 0]), next, { sein: -1 }));
      else if (k === "kucing") { const s = pick([-1, 1]); e.push(make(k, s * 1.25, next, { dir: -s, wait: true })); }
      else if (k === "polisi") e.push(make(k, 0, next));
      else if (k === "angkot") { e.push(make(k, -0.72, next)); if (diff > 0.35 && Math.random() < 0.5) e.push(make("lubang", 0.66, next + 900)); }
      else if (k === "gerobak") e.push(make(k, pick([-0.72, 0.72]), next));
      else { const a = pick(L); e.push(make(k, a, next)); if (k === "lubang" && diff > 0.25 && Math.random() < 0.55) e.push(make("lubang", pick(L.filter((q) => q !== a)), next + 300)); }
      next += gap;
      if (next < ahead) next = ahead + gap * 0.3;
    }
    if (ahead > nextPick) {
      let k; do { const r = Math.random(); k = r < 0.32 ? "kopi" : r < 0.6 ? "gorengan" : r < 0.88 ? "bensin" : "ayce"; } while (k === lastPick); lastPick = k;
      G.ents.push(make(k, pick(L), nextPick)); nextPick += G.v * (5.2 + Math.random() * 3.4);
      if (nextPick < ahead) nextPick = ahead + G.v * 2;
    }
  }
  function update(G, dt) {
    const pz = G.pos + MIO.road.PZ;
    for (const e of G.ents) {
      const rel = e.z - pz, own = (e.d.v || 0) * G.cruise; e.z += own * dt;
      const ttc = rel / Math.max(1500, G.v - own);
      if (e.k === "emak") {
        if (e.sein === -1 && ttc < 1.3) { e.sein = 1; e.from = e.x; e.sw = 0; G.onEmak && G.onEmak(e); }
        if (e.sein === 1 && e.sw < 1) { e.sw = Math.min(1, e.sw + dt / 0.62); const t = e.sw * e.sw * (3 - 2 * e.sw); e.x = e.from + 0.66 * t; }
      } else if (e.k === "kucing") {
        if (e.wait && ttc < 1.9) e.wait = false;
        if (!e.wait) { if (e.jump) { e.jump = Math.min(1, e.jump + dt * 1.5); e.x += e.dir * dt * 1.5; } else e.x += e.dir * dt * 0.72; }
      }
    }
    G.ents = G.ents.filter((e) => e.z > G.pos + 100 && !e.gone);
  }
  function lamp(c, x, y, r) { c.globalCompositeOperation = "lighter"; c.drawImage(MIO.scenery.glow, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = "source-over"; }
  function draw(c, e, t) {
    const S = e.ss, w = e.d.ww * S, h = e.d.wh * S; if (w < 1) return;
    let X = e.sx, Y = e.sy, im = art[e.k];
    c.globalAlpha = e.fade * (e.pass ? Math.max(0, 1 - e.pass) : 1);
    if (e.d.pick) {
      const by = (260 + Math.sin(t * 4 + e.ph) * 90) * S; c.fillStyle = "rgba(255,190,80,.28)"; c.beginPath(); c.ellipse(X, Y, w * 0.6, w * 0.16, 0, 0, 7); c.fill(); if (Y < e.clip) lamp(c, X, Y - by - h / 2, w * 1.15); Y -= by;
    } else if (!e.d.low && e.k !== "kucing") { c.fillStyle = "rgba(4,3,10,.5)"; c.beginPath(); c.ellipse(X, Math.min(Y, e.clip), w * 0.52, w * 0.09, 0, 0, 7); c.fill(); }
    let flip = false;
    if (e.k === "kucing") { im = e.jump ? art.kucing2 : art["kucing" + (Math.floor(t * 9) & 1)]; if (e.wait) im = art.kucing0; if (e.jump) Y -= Math.sin(e.jump * Math.PI) * 1500 * S; flip = e.dir < 0; }
    if (e.k === "emak" && e.sw > 0 && e.sw < 1) { c.save(); c.translate(X, Y); c.rotate(Math.sin(e.sw * Math.PI) * 0.17); c.translate(-X, -Y); MIO.road.blit(c, im, X, Y, w, h, e.clip); c.restore(); }
    else MIO.road.blit(c, im, X, Y, w, h, e.clip, flip);
    if (Y - h * 0.4 < e.clip) {
      const blink = Math.sin(t * 15 + e.ph) > 0;
      if (e.k === "emak") {
        const s = e.sein;
        if (blink) { c.fillStyle = "#FFC23A"; c.beginPath(); c.arc(X + s * w * 0.27, Y - h * 0.27, w * 0.055, 0, 7); c.fill(); lamp(c, X + s * w * 0.27, Y - h * 0.27, w * 0.42); }
        const a = Math.max(13, w * 0.34), ay = Y - h - a * 0.75, ax = X + s * a * 0.15; c.fillStyle = blink ? (s > 0 ? "#FF4A3A" : "#FFC23A") : "rgba(255,194,58,.4)"; c.strokeStyle = "#1a1020"; c.lineWidth = Math.max(1.5, a * 0.09);
        c.beginPath(); c.moveTo(ax + s * a, ay); c.lineTo(ax, ay - a * 0.7); c.lineTo(ax, ay - a * 0.28); c.lineTo(ax - s * a * 0.8, ay - a * 0.28); c.lineTo(ax - s * a * 0.8, ay + a * 0.28); c.lineTo(ax, ay + a * 0.28); c.lineTo(ax, ay + a * 0.7); c.closePath(); c.stroke(); c.fill();
      } else if (e.k === "angkot") {
        if (blink) for (const s of [-1, 1]) { c.fillStyle = "#FFC23A"; c.fillRect(X + s * w * 0.36 - w * 0.055, Y - h * 0.285, w * 0.11, h * 0.055); lamp(c, X + s * w * 0.36, Y - h * 0.26, w * 0.3); }
        c.save(); c.translate(X + w * 0.45, Y - h * 0.62); c.rotate(Math.sin(t * 6) * 0.35 - 0.2); c.strokeStyle = "#A56A4A"; c.lineCap = "round"; c.lineWidth = w * 0.055; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.2, -w * 0.1); c.stroke(); c.fillStyle = "#A56A4A"; c.beginPath(); c.arc(w * 0.22, -w * 0.12, w * 0.05, 0, 7); c.fill(); c.restore();
      } else if (e.k === "pickup") for (const s of [-1, 1]) { c.globalAlpha *= 0.7; lamp(c, X + s * w * 0.36, Y - h * 0.25, w * 0.16); c.globalAlpha = e.fade; }
    }
    c.globalAlpha = 1;
  }
  MIO.obstacles = { build, reset, spawn, update, draw, make, DEF, art };
})();
