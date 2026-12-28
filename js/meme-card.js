/* BERITA MALAM // TILANG JERICO: 400x560 layout rendered at 3x (1200x1680).
   The portrait here is always the drawn cartoon Jerico: a news layout travels
   without context once it is shared, so it never carries a real photo. */
(function () {
  "use strict";
  const MIO = (window.MIO = window.MIO || {}), CFG = window.MIO_CONFIG, W = 400, H = 560, X = 3;
  function wrap(g, txt, max) { const out = []; let l = ""; for (const w of txt.split(" ")) { const n = l ? l + " " + w : w; if (g.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; } out.push(l); return out; }
  function render(r) {
    const { HAND, COND, fit } = MIO.scenery;
    return MIO.scenery.mk(W * X, H * X, (g) => {
      g.scale(X, X); g.lineCap = "round"; g.lineJoin = "round"; const F = (s, w, i) => (i ? "italic " : "") + w + " " + s + "px " + COND;
      const tx = (t, x, y, col, al) => { g.fillStyle = col; g.textAlign = al || "left"; g.fillText(t, x, y); }; g.textBaseline = "alphabetic";
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1A1030"); bg.addColorStop(1, "#0F0B1D"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = "#D6262C"; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16); g.strokeStyle = "#FFB02E"; g.lineWidth = 1.4; g.strokeRect(14, 14, W - 28, H - 28);
      g.fillStyle = "#D6262C"; g.fillRect(20, 20, W - 40, 40); g.font = F(27, 800, 1); tx("BERITA MALAM", 30, 49, "#FFF3DC"); g.font = F(17, 800, 1); tx("// TILANG JERICO", W - 30, 47, "#FFD98A", "right");
      // picture
      g.save(); g.beginPath(); g.rect(20, 66, W - 40, 222); g.clip();
      const sk = g.createLinearGradient(0, 66, 0, 288); sk.addColorStop(0, "#1C1436"); sk.addColorStop(0.7, "#5E283A"); sk.addColorStop(1, "#B4533C"); g.fillStyle = sk; g.fillRect(20, 66, W - 40, 222);
      const s2 = MIO.scenery.get("sky2").c; g.globalAlpha = 0.95; g.drawImage(s2, 0, 0, 700, 160, 20, 176, 490, 112); g.globalAlpha = 1;
      const wr = MIO.scenery.get("warung0").c; g.drawImage(wr, 238, 176, 146, 104);
      g.save(); g.translate(200, 200); for (let i = 0; i < 18; i++) { g.rotate(6.283 / 18); g.fillStyle = i & 1 ? "rgba(255,190,90,.13)" : "rgba(255,190,90,.04)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -300); g.lineTo(40, -300); g.fill(); } g.restore();
      const im = r.cause === "turbo" ? MIO.obstacles.art.kopi : MIO.obstacles.art[{ kucing: "kucing2" }[r.cause] || r.cause];
      if (im) { const k = Math.min(112 / im.c.width, 120 / im.c.height); g.save(); g.translate(82, 278); g.rotate(-0.05); g.drawImage(im.c, (-im.c.width * k) / 2, -im.c.height * k, im.c.width * k, im.c.height * k); g.restore(); }
      g.save(); g.translate(178, 226); g.scale(1.42, 1.42); g.rotate(-0.05); MIO.rider.bust(g, r.cause === "turbo" ? "face-laugh" : "face-panic", r.skin, { t: 0.32, dizzy: true, cartoon: true, shades: 0 }); g.restore();
      g.restore();
      g.save(); g.translate(324, 100); g.rotate(0.17); g.strokeStyle = "#FF5A4A"; g.lineWidth = 3; g.strokeRect(-47, -17, 94, 34); g.font = F(23, 800, 1); g.textBaseline = "middle"; tx("GEDUBRAK", 0, 1, "#FF5A4A", "center"); g.restore();
      if (r.ayce && CFG.ENABLE_BELLY_GAG) stamp(g, 262, 146, 32);
      g.fillStyle = "#FFB02E"; g.fillRect(20, 280, 106, 19); g.font = F(13.5, 800); tx("KEJADIAN PERKARA", 27, 294.5, "#24101a");
      // headline
      let size = 33, lines; do { g.font = size + "px " + HAND; lines = wrap(g, r.headline, W - 60); size--; } while (lines.length > 3 || (lines.length === 3 && size > 27)); const lh = size * 1.13;
      lines.forEach((l, i) => tx(l, 30, 332 + i * lh, "#FFF3DC"));
      g.font = F(14, 600); tx("Saksi mata: “Udah dibilangin, pelan-pelan.”", 30, 332 + lines.length * lh + 2, "#C9B7C6");
      // stats
      const st = [["SKOR", r.score.toLocaleString("id-ID"), 1], ["REKOR", r.best.toLocaleString("id-ID")], ["JARAK", r.km.toFixed(2) + " KM"], ["TOP SPEED", r.top + " KM/H"], ["MAX COMBO", "×" + r.combo], ["SKIN", r.skin === "pramuka" ? "PRAMUKA" : "ADIDAS"]];
      st.forEach(([k, v, hot], i) => { const x = 30 + (i % 3) * 117, y = 434 + Math.floor(i / 3) * 43; g.fillStyle = "rgba(255,255,255,.17)"; g.fillRect(x, y - 13, 106, 1); g.font = F(12, 600); tx(k, x, y, "#C9B7C6"); g.font = F(23, 800, 1); g.fillStyle = hot ? "#FFB02E" : "#FFF3DC"; g.textAlign = "left"; g.fillText(v, x, y + 21, 106); });
      g.fillStyle = "#0B0A10"; g.strokeStyle = "#EDE8DF"; g.lineWidth = 1.5; g.beginPath(); g.roundRect(30, 513, 104, 25, 4); g.fill(); g.stroke(); g.font = F(18, 600); tx(CFG.PLATE_NUMBER, 82, 532, "#F6F3EC", "center");
      g.font = F(19, 800, 1); tx(CFG.GAME_TITLE, W - 30, 526, "#FFB02E", "right"); g.font = F(11.5, 600); tx("PARODI, BUKAN BERITA BENERAN", W - 30, 539, "#C9B7C6", "right");
      if (r.isBest) { g.save(); g.translate(334, 262); g.rotate(-0.12); g.fillStyle = "#FFB02E"; g.beginPath(); g.roundRect(-46, -13, 92, 26, 5); g.fill(); g.font = F(18, 800, 1); tx("REKOR BARU!", 0, 6.5, "#24101a", "center"); g.restore(); }
    });
  }
  /* "TANGKI PENUH" stamp, a drawn plate and fuel needle */
  function stamp(g, x, y, r) {
    g.save(); g.translate(x, y); g.rotate(-0.16); g.fillStyle = "#FFB02E"; g.strokeStyle = "#3A1206"; g.lineWidth = r * 0.07; g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, q = i & 1 ? r : r * 0.91; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke();
    const p = MIO.obstacles.art.ayce.c; g.drawImage(p, -r * 0.62, -r * 0.82, r * 1.24, r * 0.81); g.fillStyle = "#3A1206"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 " + r * 0.36 + "px " + MIO.scenery.COND; g.fillText("TANGKI PENUH", 0, r * 0.2, r * 1.6); g.font = "italic 800 " + r * 0.52 + "px " + MIO.scenery.COND; g.fillText("100%!", 0, r * 0.6); g.restore();
  }
  MIO.card = { render, stamp };
})();
