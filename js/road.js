/* Pseudo-3D segment road: projection, zones, wet asphalt, flyovers. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {});
  const SL = 300, RW = 2000, DRAW = 190, KM = 1333, PZ = 3300;   // segment length, half road, segments drawn, segments/km, camera-to-rider
  const FOG = [58, 33, 58];
  const lut = {};
  function shade(name, rgb) {
    lut[name] = Array.from({ length: 33 }, (_, i) => {
      const t = Math.pow(i / 32, 1.5);
      return "rgb(" + rgb.map((c, k) => Math.round(c + (FOG[k] - c) * t)).join(",") + ")";
    });
  }
  [["a0", [37, 36, 50]], ["a1", [41, 40, 55]], ["g0", [30, 25, 40]], ["g1", [34, 28, 44]], ["k0", [226, 178, 62]], ["k1", [44, 38, 52]],
   ["v0", [15, 13, 32]], ["w0", [104, 96, 108]], ["w1", [94, 86, 100]], ["wt", [150, 136, 138]], ["ln", [222, 214, 196]], ["sd", [66, 58, 72]]
  ].forEach(([n, c]) => shade(n, c));

  const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  let segs = [], base = 0, height = 0, plan = null, nPlan = 0;

  function zoneAt(i) {
    const k = i / KM, c = k < 2.6 ? k : (k - 2.6) % 2.6;
    return c < 1 ? "ruko" : c < 1.5 ? "flyover" : c < 2 ? "taman" : "pecel";
  }
  function nextPlan(i) {
    const z = zoneAt(i), r = hash(nPlan++ * 3.7), len = 50 + Math.floor(hash(nPlan * 5.1) * 60);
    const dir = hash(nPlan * 9.3) < 0.5 ? -1 : 1;
    const easy = i < 120;
    let hill = 0;
    if (z === "flyover") hill = height < 1500 ? 3600 : (r < 0.5 ? 1100 : -1300);
    else hill = height > 900 ? -height : (r > 0.6 ? 900 : 0);
    return { i0: i, len, curve: easy || r < 0.22 ? 0 : dir * (1.2 + r * 3.4), y0: height, hill: easy ? 0 : hill };
  }
  const ease = (t) => t * t * (3 - 2 * t);
  function push() {
    const i = base + segs.length;
    if (!plan || i >= plan.i0 + plan.len) plan = nextPlan(i);
    const t = (i + 1 - plan.i0) / plan.len, y1 = height;
    height = plan.y0 + plan.hill * ease(t);
    const seg = { i, y1, y2: height, curve: plan.curve * Math.sin(Math.PI * t), zone: zoneAt(i), sprites: [], X: 0, Y: 0, S: 0, clip: 0, vis: false };
    MIO.scenery.populate(seg, KM, hash);
    if (hash(i * 1.9) > 0.93 && seg.zone !== "flyover") seg.puddle = [hash(i * 2.3) * 1.5 - 0.75, 0.14 + hash(i) * 0.2];
    segs.push(seg);
  }
  function reset(menu) { MIO.scenery.menu = !!menu; segs = []; base = 0; height = 0; plan = null; nPlan = 0; ensure(0); }
  function ensure(first) {
    if (first - base > 60) { segs.splice(0, first - base - 10); base = first - 10; }
    while (base + segs.length < first + DRAW + 8) push();
  }
  const get = (i) => segs[i - base];
  function heightAt(z) { const s = get(Math.floor(z / SL)); return s ? s.y1 + (s.y2 - s.y1) * ((z / SL) % 1) : 0; }

  function quad(c, col, x1, y1, w1, x2, y2, w2, lap) {
    y1 += lap || 0;
    c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + w1, y1); c.lineTo(x2 + w2, y2); c.lineTo(x2, y2); c.fill();
  }

  /* view: {W,H,horizon,py (rider contact y),half (road half width px at rider)} */
  function render(c, v, pos, camX, time, entities) {
    const first = Math.floor(pos / SL); ensure(first);
    const f = (v.half * PZ) / RW, camH = ((v.py - v.horizon) * PZ) / f;
    const camY = camH + heightAt(pos + PZ);
    const pct = (pos % SL) / SL, W = v.W;
    let x = 0, dx = -get(first).curve * pct, maxY = v.H + 400;
    // distant ground up to the horizon keeps gaps closed on crests
    c.fillStyle = lut.g0[32]; c.fillRect(0, v.horizon - 1, W, v.H - v.horizon + 1);
    const list = [];
    for (let n = 0; n < DRAW; n++) {
      const s = get(first + n), z1 = Math.max(60, s.i * SL - pos), z2 = (s.i + 1) * SL - pos;
      const s1 = f / z1, s2 = f / z2;
      const X1 = W / 2 + (x - camX * RW) * s1, X2 = W / 2 + (x + dx - camX * RW) * s2;
      const Y1 = v.horizon + (camY - s.y1) * s1, Y2 = v.horizon + (camY - s.y2) * s2;
      x += dx; dx += s.curve;
      s.X = X1; s.Y = Y1; s.S = s1; s.X2 = X2; s.Y2 = Y2; s.S2 = s2; s.clip = maxY; s.n = n; s.vis = true;
      list.push(s);
      if (Y2 >= maxY || Y2 >= Y1) { s.flat = true; continue; }
      s.flat = false;
      const L = Math.min(32, Math.floor((n / DRAW) * 33)), w1 = RW * s1, w2 = RW * s2, odd = (s.i >> 2) & 1, y1 = Math.min(Y1, maxY + 2);
      const fly = s.zone === "flyover";
      c.fillStyle = fly ? lut.v0[L] : lut[odd ? "g0" : "g1"][L]; c.fillRect(0, Y2, W, y1 - Y2 + 1);
      if (fly) {
        for (let k = 0; k < 4; k++) {               // city lights far below the deck
          const h = hash(s.i * 7 + k * 3), sd = k & 1 ? 1 : -1;
          c.fillStyle = h > 0.6 ? "rgba(255,190,90,.75)" : h > 0.3 ? "rgba(255,120,90,.55)" : "rgba(150,210,235,.55)";
          const q = Math.max(1, 26 * s1); c.fillRect(X1 + sd * w1 * (1.35 + h * 4.5), Y2 + (y1 - Y2) * hash(k + s.i), q, q);
        }
      } else quad(c, lut.sd[L], X1 - w1 * 1.32, Y1, w1 * 2.64, X2 - w2 * 1.32, Y2, w2 * 2.64);
      quad(c, lut[odd ? "k0" : "k1"][L], X1 - w1 * 1.06, Y1, w1 * 2.12, X2 - w2 * 1.06, Y2, w2 * 2.12);
      quad(c, lut[odd ? "a0" : "a1"][L], X1 - w1, Y1, w1 * 2, X2 - w2, Y2, w2 * 2, 1.8);   // overlap hides seams
      if (n < 130) {
        if ((s.i % 9) < 4) for (const l of [-0.333, 0.333]) quad(c, lut.ln[L], X1 + w1 * (l - 0.012), Y1, w1 * 0.024, X2 + w2 * (l - 0.012), Y2, w2 * 0.024);
        for (const l of [-0.96, 0.94]) quad(c, lut.ln[L], X1 + w1 * l, Y1, w1 * 0.018, X2 + w2 * l, Y2, w2 * 0.018);
        const lp = s.i % 18;                         // wet lamp streaks
        if (lp < 5 || lp > 14) {
          const a = (0.2 - Math.abs((lp > 9 ? lp - 18 : lp)) * 0.035) * (1 - n / 130), sd = Math.floor((s.i + 4) / 18) & 1 ? 0.42 : -0.86;
          c.globalCompositeOperation = "lighter";
          quad(c, "rgba(255,138,44," + a.toFixed(3) + ")", X1 + w1 * sd, Y1, w1 * 0.44, X2 + w2 * sd, Y2, w2 * 0.44);
          quad(c, "rgba(255,196,120," + (a * 0.9).toFixed(3) + ")", X1 + w1 * (sd + 0.15), Y1, w1 * 0.13, X2 + w2 * (sd + 0.15), Y2, w2 * 0.13);
          c.globalCompositeOperation = "source-over";
        }
      }
      maxY = Y2;
    }
    // warm glow on wet asphalt under the horizon
    const g = c.createLinearGradient(0, v.horizon, 0, v.horizon + (v.H - v.horizon) * 0.55);
    g.addColorStop(0, "rgba(255,130,70,.30)"); g.addColorStop(1, "rgba(255,130,70,0)");
    c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(0, v.horizon, W, v.H - v.horizon); c.globalCompositeOperation = "source-over";

    const buckets = {};
    for (const e of entities) { const i = Math.floor(e.z / SL); (buckets[i] = buckets[i] || []).push(e); }
    const near = [], cable = {};
    for (let q = list.length - 1; q >= 0; q--) {
      const s = list[q], fade = Math.min(1, (DRAW - s.n) / 22);
      if (s.puddle && !s.flat && s.n > 1 && s.n < 110) {
        const w = RW * s.S, px = s.X + s.puddle[0] * w, r = s.puddle[1] * w, h = Math.max(1, (s.Y - s.Y2) * 1.4);
        c.fillStyle = "rgba(122,112,170,.38)"; c.beginPath(); c.ellipse(px, s.Y, r, h, 0, 0, 7); c.fill();
        c.fillStyle = "rgba(255,176,90,.4)"; c.beginPath(); c.ellipse(px + r * 0.2, s.Y, r * 0.35, h * 0.35, 0, 0, 7); c.fill();
      }
      if (s.zone === "flyover" && s.n > 0) {
        const L = Math.min(32, Math.floor((s.n / DRAW) * 33)), H = 560, vis = Math.min(s.Y, s.clip);
        if (s.Y - H * s.S < s.clip) for (const sd of [-1, 1]) {
          const a = s.X + sd * RW * 1.09 * s.S, b = s.X2 + sd * RW * 1.09 * s.S2;
          c.fillStyle = lut[(s.i >> 3) & 1 ? "w0" : "w1"][L];
          c.beginPath(); c.moveTo(a, vis); c.lineTo(a, s.Y - H * s.S); c.lineTo(b, s.Y2 - H * s.S2); c.lineTo(b, Math.min(s.Y2, s.clip)); c.fill();
          c.fillStyle = lut.wt[L]; const o = sd * 90;
          c.beginPath(); c.moveTo(a, s.Y - H * s.S); c.lineTo(a + o * s.S, s.Y - H * s.S); c.lineTo(b + o * s.S2, s.Y2 - H * s.S2); c.lineTo(b, s.Y2 - H * s.S2); c.fill();
          if (s.i % 8 === 0) { c.fillStyle = "rgba(255,90,60,.9)"; const r = Math.max(1, 34 * s.S); c.fillRect(a - r / 2, s.Y - H * s.S * 0.62, r, r); }
        }
      }
      for (const sp of s.sprites) {
        const im = MIO.scenery.get(sp.k), w = im.ww * s.S, h = im.wh * s.S;
        let X = s.X + sp.o * RW * s.S; const Y = s.Y;
        if (sp.o > 0.2) X += w * im.ax; else if (sp.o < -0.2) X -= w * im.ax;
        if (w < 1.5 || X + w / 2 < -40 || X - w / 2 > W + 40 || Y - h > s.clip) { if (im.cable) cable[sp.o > 0] = null; continue; }
        c.globalAlpha = fade * (s.n < 3 ? Math.max(0, s.n / 3) : 1);
        blit(c, im, X, Y, w, h, s.clip, sp.o > 0.2 && im.flip);
        if (im.glow) { c.globalCompositeOperation = "lighter"; const r = im.glow[2] * s.S; c.drawImage(MIO.scenery.glow, X + (sp.o > 0 ? -1 : 1) * im.glow[0] * s.S - r, Y - im.glow[1] * s.S - r, r * 2, r * 2); c.globalCompositeOperation = "source-over"; }
        c.globalAlpha = 1;
        if (im.cable) {
          const top = Y - h * 0.95, key = sp.o > 0, p = cable[key];
          if (p && top < s.clip) {
            c.strokeStyle = "rgba(10,8,20,.85)"; c.lineWidth = Math.max(0.6, 22 * s.S);
            for (let k = 0; k < 3; k++) { const o1 = k * 150 * p[2], o2 = k * 150 * s.S; c.beginPath(); c.moveTo(p[0], p[1] + o1); c.quadraticCurveTo((p[0] + X) / 2, (p[1] + top) / 2 + 700 * s.S, X, top + o2); c.stroke(); }
          }
          cable[key] = [X, top, s.S];
        }
      }
      const es = buckets[s.i];
      if (es) {
        es.sort((a, b) => b.z - a.z);
        for (const e of es) {
          const t = (e.z / SL) % 1, S = f / Math.max(60, e.z - pos);
          e.sx = s.X + (s.X2 - s.X) * t + e.x * RW * S; e.sy = s.Y + (s.Y2 - s.Y) * t; e.ss = S; e.clip = s.clip; e.fade = fade;
          if (e.z - pos < PZ) near.push(e); else MIO.obstacles.draw(c, e, time);
        }
      }
    }
    return { near, slope: (heightAt(pos + PZ + 2400) - heightAt(pos + PZ)) / 2400, curve: get(first + 10).curve, zone: get(first + 11).zone };
  }
  /* draws a sprite standing on (X,Y), cut off at the hill crest */
  function blit(c, im, X, Y, w, h, clip, flip) {
    const over = Math.max(0, Y - clip), keep = h - over; if (keep <= 0) return;
    const sh = (im.c.height * keep) / h;
    if (flip) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(im.c, 0, 0, im.c.width, sh, -w / 2, Y - h, w, keep); c.restore(); }
    else c.drawImage(im.c, 0, 0, im.c.width, sh, X - w / 2, Y - h, w, keep);
  }
  MIO.road = { reset, render, get, zoneAt, blit, hash, SL, RW, KM, PZ, DRAW };
})();
