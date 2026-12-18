// Pixel-art scenes, drawn at 320x225 and scaled up with nearest-neighbour.
// Each scene returns { fx, fy } (which part of the picture to keep when the
// screen crops it) and optional { stars: [...] } for the night-sky labels.
(() => {
  const W = 320, H = 225;
  let x, seed = 7, twinkle = [], anims = [], hot = [], trig = {};
  const now = () => performance.now();
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
  const vn = (a, b) => { const i = Math.floor(a), j = Math.floor(b), f = a - i, h = b - j, u = f * f * (3 - 2 * f), w = h * h * (3 - 2 * h);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - w) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * w; };
  const fbm = (a, b) => vn(a, b) * .5 + vn(a * 2.1, b * 2.1) * .3 + vn(a * 4.3, b * 4.3) * .2;
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const px = (a, b, c) => { x.fillStyle = c; x.fillRect(a | 0, b | 0, 1, 1); };
  const rect = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a | 0, b | 0, w | 0, h | 0); };
  const sky = (y0, y1, bands, pw = 1.4) => { for (let py = y0; py < y1; py++) { const t = Math.pow((py - y0) / (y1 - y0), pw) * (bands.length - 1), i = Math.floor(t), f = t - i;
    for (let q = 0; q < W; q++) px(q, py, bands[Math.min(bands.length - 1, i + (f * 16 > BY[py % 4][q % 4] ? 1 : 0))]); } };
  const hex = (d, i) => "#" + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, "0")).join("");
  // stars remember the pixel under them so the animation can make them twinkle
  const stars = (n, ymax, cols = ["#eef2ff", "#8f93b0", "#b7a6e0"]) => {
    const img = x.getImageData(0, 0, W, H).data;
    for (let i = 0; i < n; i++) { const a = R() * W | 0, b = R() * ymax | 0, c = cols[i % cols.length];
      px(a, b, c); if (R() < .35) twinkle.push([a, b, c, hex(img, (b * W + a) * 4), R() * 6.28, .6 + R() * 1.6]); } };
  const bright = (a, b, c) => { px(a, b, "#fff"); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => px(a + u, b + v, c)); };
  const sphere = (cx, cy, r, col, lx = -.6, ly = -.5) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { if (u * u + v * v > r * r) continue;
    const nx = u / r, ny = v / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lum = Math.max(0, nx * lx + ny * ly + nz * .62); const c = col(nx, ny, lum, cx + u, cy + v); if (c) px(cx + u, cy + v, c); } };
  const pick = (lum, ramp, q, w) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lum * ramp.length + (BY[w % 4][q % 4] / 16 - .5))))];

  const SCENES = {
    gifts() { // winter night: a pixel tree with presents, falling snow
      seed = 52; sky(0, 165, ["#05060f", "#0a0d22", "#111a3a", "#18254a", "#223358"], 1.3);
      stars(160, 150, ["#eef2ff", "#9fd8ff", "#ffe6b0"]);
      for (let q = 0; q < W; q++) { const h = 150 + Math.round(vn(q / 30, 3) * 10); for (let w = h; w < H; w++) px(q, w, pick(fbm(q / 12, w / 6) * .6 + (w - h) / 200, ["#cfd8ec", "#b4c0dc", "#93a2c6", "#6f7fa8"], q, w)); }
      const tx = 212, ty = 54; // tree tip
      for (let w = 0; w < 92; w++) { const tier = w < 30 ? w : w < 60 ? w - 18 : w - 34, half = Math.round(tier * .62) + 1;
        for (let u = -half; u <= half; u++) px(tx + u, ty + w, (u + w) % 7 === 0 ? "#2f7a4a" : u < -half * .4 ? "#1d5233" : "#25643f"); }
      rect(tx - 4, ty + 92, 9, 10, "#4a3226");
      const bulbs = ["#ff5a5a", "#ffd479", "#9fd8ff", "#ff8fd0"];
      for (let i = 0; i < 26; i++) { const w = 6 + (R() * 84 | 0), half = Math.round((w < 30 ? w : w < 60 ? w - 18 : w - 34) * .62); const b = [tx + Math.round((R() * 2 - 1) * half), ty + w, bulbs[i % 4]];
        px(b[0], b[1], b[2]); const ph = R() * 6.28; anims.push(t => px(b[0], b[1], Math.sin(t / 400 + ph) > 0 ? b[2] : "#25643f")); }
      bright(tx, ty - 2, "#ffd479");
      const box = (bx, by, w, h, c, r) => { rect(bx, by, w, h, c); rect(bx + (w >> 1), by, 2, h, r); rect(bx, by + (h >> 1), w, 2, r); px(bx + (w >> 1) - 1, by - 1, r); px(bx + (w >> 1) + 2, by - 1, r); };
      box(186, 140, 16, 13, "#c4463c", "#ffd479"); box(222, 136, 20, 17, "#3c6ec4", "#eef2ff"); box(204, 145, 12, 9, "#ffd479", "#c4463c"); box(244, 146, 11, 8, "#7a4ac4", "#7fffd4");
      const flakes = Array.from({ length: 70 }, () => [R() * W, R() * H, .15 + R() * .35, R() * 6.28]);
      anims.push(t => flakes.forEach(f => { const y = (f[1] + t / 1000 * 14 * f[2] * 3) % H, xx = (f[0] + Math.sin(t / 1400 + f[3]) * 4 + W) % W; px(xx, y, f[2] > .35 ? "#ffffff" : "#c7d3ee"); }));
      return { fx: .62, fy: .55 };
    },
    earth() { // CubeSat laser downlink over Earth's limb
      seed = 8; rect(0, 0, W, H, "#0b0e1f"); stars(130, 200, ["#eef2ff", "#8090c0", "#6fe3ff"]);
      const cx = 170, cy = 560, r = 400;
      for (let py = 140; py < H; py++) for (let q = 0; q < W; q++) { const d = Math.hypot(q - cx, py - cy); if (d > r + 6) continue; let c;
        if (d > r + 3) c = (q + py) % 2 ? "#1d3f7a" : "#0b0e1f"; else if (d > r) c = "#6fe3ff";
        else { const land = vn(q / 14, py / 7) * .7 + vn(q / 5, py / 3) * .3, cl = vn(q / 9 + 30, py / 3 + 9);
          c = land > .55 ? (land > .66 ? "#4f7f45" : "#6c9a55") : "#1d4e89"; if (cl > .66) c = "#e8eef5"; if (q > 250) c = land > .55 ? "#24402a" : "#10284a"; }
        px(q, py, c); }
      for (let q = 251; q < W; q++) if (q % 9 < 2) px(q, 560 - Math.sqrt(r * r - (q - cx) ** 2) + 8 + q % 5, "#ffd479");
      const sx = 150, sy = 60; rect(sx - 22, sy - 3, 16, 7, "#6fe3ff"); rect(sx + 9, sy - 3, 16, 7, "#6fe3ff");
      for (let i = 0; i < 16; i += 4) { rect(sx - 22 + i, sy - 3, 1, 7, "#26357a"); rect(sx + 9 + i, sy - 3, 1, 7, "#26357a"); }
      rect(sx - 5, sy - 6, 12, 13, "#c9cfd9"); rect(sx - 5, sy - 2, 12, 1, "#8a92a6"); rect(sx - 5, sy + 2, 12, 1, "#8a92a6"); rect(sx, sy + 7, 2, 2, "#ffd479");
      const beam = []; for (let t = 0; t < 1; t += .012) if ((t * 83 | 0) % 3) beam.push([sx + 1 + (205 - sx) * t, sy + 9 + (163 - sy - 9) * t]);
      beam.forEach(([a, b]) => px(a, b, "#ff6f91")); rect(204, 162, 3, 3, "#ff6f91");
      let tx = -1e9;
      anims.push(t => { const busy = t - tx < 2600, sp = busy ? 9 : 40, k = (t / sp | 0) % (beam.length + 12);
        beam.forEach(([a, b], i) => px(a, b, Math.abs(i - k) < (busy ? 4 : 2) ? "#ffe0ea" : busy ? "#ff8fb0" : "#ff6f91"));
        rect(204, 162, 3, 3, busy && (t / 120 | 0) % 2 ? "#ffffff" : "#ff6f91");
        px(sx, sy + 7, busy && (t / 90 | 0) % 2 ? "#ffffff" : "#ffd479"); });
      trig.tx = () => { tx = now(); };
      hot.push({ id: "sat", x: sx - 23, y: sy - 8, w: 49, h: 18, tip: "Uplink a message" });
      return { fx: .55, fy: .5, ground: [205, 163] };
    },

    luna() { // lunar surface, a lit moon city, Earth overhead
      seed = 3; rect(0, 0, W, H, "#07080d"); stars(160, 150);
      sphere(262, 52, 17, (nx, ny, l, q, w) => { const land = fbm(q / 6 + 3, w / 6), cl = vn(q / 4 + 9, w / 2);
        let c = l < .12 ? "#0c1320" : land > .55 ? pick(l, ["#24402a", "#3d6a3a", "#6c9a55"], q, w) : pick(l, ["#10284a", "#1d4e89", "#3f7aa8"], q, w); if (cl > .68 && l > .2) c = "#e8eef5"; return c; });
      for (let q = 0; q < W; q++) { const h = 128 + Math.round(Math.sin(q / 50) * 4 + vn(q / 14, 1) * 8);
        for (let w = h; w < H; w++) { const n = fbm(q / 12, w / 5); px(q, w, w === h ? "#b9b8b2" : pick(n * .9 + (w - h) / 300, ["#3a3a42", "#4c4c55", "#62626b", "#7d7d85"], q, w)); } }
      [[40, 196, 18], [110, 180, 10], [70, 214, 9], [300, 205, 12]].forEach(([a, b, r]) => { for (let u = -r; u <= r; u++) for (let v = -r / 3; v <= r / 3; v++) if ((u / r) ** 2 + (v / (r / 3)) ** 2 < 1) px(a + u, b + v, v < 0 ? "#2c2c33" : "#55555e"); for (let u = -r + 2; u < r - 2; u++) px(a + u, b + r / 3, "#9a9a9f"); });
      const lights = [];
      const dome = (a, b, r) => { for (let u = -r; u <= r; u++) for (let v = -r; v <= 0; v++) { const d = u * u + v * v; if (d > r * r) continue;
        px(a + u, b + v, d > (r - 1.5) ** 2 ? "#9fb4d8" : ((u + v) % 6 === 0 || v % 5 === 0) ? "#2c3a58" : "#1a2238"); }
        for (let k = 0; k < r * 1.4; k++) if (R() < .55) { const p = [a - r + 3 + R() * (2 * r - 6), b - 2 - R() * r * .7, R() < .8 ? "#ffcf7a" : "#9fd8ff"]; px(...p); lights.push(p); } };
      rect(196, 136, 78, 3, "#55555e"); dome(200, 138, 15); dome(232, 139, 10); dome(262, 136, 19); dome(296, 140, 10);
      rect(244, 92, 4, 46, "#2a2a32"); rect(240, 104, 12, 3, "#3a3a44");
      for (let q = 196; q < 300; q += 3) if (R() < .7) px(q, 138, "#ffcf7a");
      for (let u = -14; u <= 14; u++) px(192 + u, 170 + Math.round(Math.sqrt(Math.max(0, 1 - (u / 14) ** 2)) * 3), "#8f8f96");
      for (let k = 0; k < 30; k++) px(150 + k * 1.2, 177 + Math.sin(k / 3) * 1.5, "#2c2c33");
      let hop = -1e9;
      anims.push(t => { const p = (t - hop) / 1900, up = p > 0 && p < 1 ? Math.sin(Math.PI * p) * 30 : 0, dy = -Math.round(up), lx = 188 + (p > 0 && p < 1 ? Math.round(Math.sin(p * 6.28) * 2) : 0);
        if (p > 0 && p < 1 && p < .12) for (let k = 0; k < 6; k++) px(lx + 4 + (k - 3) * 2 * (p * 25), 168 - k % 2, "#d9d6c8");
        if (p > 0 && p < .5) { px(lx + 3, 168 + dy + 1 + (t / 60 | 0) % 2, "#ffcf7a"); px(lx + 4, 169 + dy + (t / 60 | 0) % 2, "#ff7a3c"); }
        if (p >= .97 && p < 1.25) for (let k = 0; k < 8; k++) px(lx + 4 + (k - 3.5) * (p - .95) * 40, 169 - (k % 3) * (1.3 - p) * 4, "#9a9a9f");
        rect(lx, 160 + dy, 8, 7, "#d9d6c8"); rect(lx + 1, 162 + dy, 6, 1, "#9a9a9f"); rect(lx - 2, 167 + dy, 2, 3, "#9a9a9f"); rect(lx + 8, 167 + dy, 2, 3, "#9a9a9f"); px(lx + 3, 158 + dy, "#ff5a5a"); });
      trig.hop = () => { if (now() - hop > 2300) hop = now(); };
      hot.push({ id: "lander", x: 182, y: 152, w: 20, h: 20, tip: "Fire the thrusters" });
      anims.push(t => { const on = (t / 700 | 0) % 2; px(245, 90, on ? "#ff5a5a" : "#5a2020"); px(246, 90, on ? "#ff5a5a" : "#5a2020");
        lights.forEach(([a, b, c], i) => { if (hash(i, t / 1800 | 0) < .08) px(a, b, "#1a2238"); else px(a, b, c); }); });
      return { fx: .7, fy: .5 };
    },

    mars(dist) { // dusk on Mars: blue sunset, dome colony (or one district), rover
      seed = 5; sky(0, 118, ["#160a1c", "#2a1430", "#4a1f33", "#7a3238", "#b0553e", "#d27a52", "#e9a36d"], 1.2); stars(40, 50);
      for (let u = -9; u <= 9; u++) for (let v = -9; v <= 9; v++) { const d = Math.hypot(u, v); if (d < 9 && BY[(v + 40) % 4][(u + 40) % 4] > d * 1.6) px(48 + u, 100 + v, "#9fc4ff"); } rect(46, 98, 4, 4, "#e6f1ff");
      rect(150, 26, 3, 2, "#c9a28a"); px(151, 25, "#e0bfa5");
      for (let q = 0; q < W; q++) { const h = 104 + Math.round(vn(q / 30, 3) * 14) - (q > 60 && q < 120 ? 10 : 0); for (let w = h; w < 122; w++) px(q, w, "#8a3f2a"); }
      for (let q = 0; q < W; q++) { const h = 118 + Math.round(vn(q / 18, 7) * 8); for (let w = h; w < H; w++) { const n = fbm(q / 10, w / 6); px(q, w, pick(n * .8 + (H - w) / 400, ["#5a2519", "#6e2f22", "#8c4430", "#a8553a"], q, w)); } }
      // ---------- districts: one themed set piece per project field ----------
      const G = 152, blink = (a, b, c, ms, off = "#3a1a14") => anims.push(t => px(a, b, (t / ms | 0) % 2 ? c : off));
      const windows = (x0, y0, w, h, step, cols) => { for (let a = x0; a < x0 + w; a += step) for (let b = y0; b < y0 + h; b += step) if (R() < .7) px(a, b, cols[(R() * cols.length) | 0]); };
      const MD = {
        space() { // Orbit: launch pad, rocket, tracking dish
          for (let w = 88; w < G; w += 1) { rect(246, w, 1, 1, "#6b6f7a"); rect(252, w, 1, 1, "#6b6f7a"); if (w % 6 === 0) rect(246, w, 7, 1, "#6b6f7a"); if (w % 6 === 3) { px(248, w, "#6b6f7a"); px(250, w, "#6b6f7a"); } }
          rect(253, 108, 6, 1, "#6b6f7a"); rect(253, 124, 6, 1, "#6b6f7a");
          rect(259, 96, 9, 54, "#eef0f4"); rect(266, 96, 2, 54, "#c4c8d2"); for (let k = 0; k < 6; k++) rect(260 + k / 2, 90 + k, 8 - k, 1, k < 3 ? "#ff5a3c" : "#eef0f4");
          rect(259, 118, 9, 3, "#ff5a3c"); rect(255, 140, 4, 10, "#c4c8d2"); rect(268, 140, 4, 10, "#c4c8d2"); rect(261, 102, 2, 2, "#26357a");
          rect(238, G - 2, 44, 4, "#55505a"); rect(236, G + 2, 48, 2, "#3a353e");
          for (let k = 0; k < 9; k++) px(263 + Math.sin(k) * 4, G + 4 + k * .4, k % 2 ? "#e9a36d" : "#d27a52");
          rect(199, 132, 3, 20, "#8a8f9a"); for (let a = 0; a < Math.PI; a += .05) { const q = 200 + Math.cos(a + 2.4) * 13, w = 126 + Math.sin(a + 2.4) * 7; rect(q, w, 2, 2, "#d9dde6"); }
          rect(193, 120, 1, 7, "#8a8f9a"); px(193, 119, "#ffd479");
          rect(286, 138, 22, 14, "#d9d2c3"); windows(289, 141, 17, 6, 4, ["#ffcf7a", "#9fd8ff"]);
          blink(249, 86, "#ff5a5a", 500); blink(193, 119, "#ffd479", 900, "#8a8f9a");
        },
        robotics() { // Machines: quonset workshop, combat arena with two bots
          for (let u = -24; u <= 24; u++) for (let v = -24; v <= 0; v++) { const d = Math.hypot(u, v * 1.15); if (d > 24) continue; px(204 + u, G + v, d > 23 ? "#c4c8d2" : u % 6 === 0 ? "#8a8f9a" : "#a9adb8"); }
          rect(196, G - 13, 16, 13, "#1a1410"); rect(198, G - 11, 12, 11, "#3a2a14"); for (let k = 0; k < 12; k += 3) px(199 + k, G - 10, "#ffcf7a");
          rect(240, G - 4, 64, 12, "#3a3236"); rect(240, G - 4, 64, 1, "#bdb8a8"); for (let a = 240; a <= 304; a += 8) rect(a, G - 9, 1, 6, "#bdb8a8"); rect(240, G - 9, 64, 1, "#8a8582");
          rect(296, 112, 2, 36, "#e9c46a"); rect(276, 112, 22, 2, "#e9c46a"); rect(280, 114, 1, 14, "#8a8582"); rect(277, 128, 7, 3, "#e9c46a");
          const bots = [[256, G], [284, G + 3]];
          anims.push(t => { const ph = t / 380;
            const a = [256 + Math.sin(ph) * 8, G + 1 + Math.cos(ph * .7) * 2], b = [284 + Math.sin(ph * 1.3 + 2) * 7, G + 2 + Math.sin(ph) * 2];
            rect(a[0], a[1], 6, 3, "#ff5f87"); px(a[0] + ((t / 60 | 0) % 6), a[1] - 1, "#ffffff");
            rect(b[0], b[1], 6, 3, "#5ef1ff"); rect(b[0] + 6, b[1] + 1, 2, 1, "#bdb8a8");
            if (Math.abs(a[0] - b[0]) < 9) for (let k = 0; k < 5; k++) px((a[0] + b[0]) / 2 + 3 + Math.sin(t + k * 9) * 4, a[1] - 2 - k % 3, k % 2 ? "#ffd479" : "#ffffff"); });
          blink(204, G - 25, "#ff5a5a", 700, "#c4c8d2");
        },
        startups() { // Ventures: hab towers with neon, landing pad and shuttle
          [[188, 30, "#ff8ad8"], [206, 46, "#5ef1ff"], [226, 24, "#c792ff"]].forEach(([x0, h, neon], i) => {
            rect(x0, G - h, 16, h, i === 1 ? "#2b2540" : "#352d48"); rect(x0, G - h, 16, 1, "#6a5a8a"); windows(x0 + 2, G - h + 4, 13, h - 6, 3, ["#ffcf7a", "#ffe9a8", "#9fd8ff", "#2b2540"]);
            rect(x0 + 3, G - h - 5, 10, 3, "#14101c"); anims.push(t => rect(x0 + 4, G - h - 4, 8, 1, (t / (450 + i * 170) | 0) % 3 ? neon : "#3a2a48")); });
          for (let u = -22; u <= 22; u++) for (let v = -4; v <= 4; v++) if ((u / 22) ** 2 + (v / 4) ** 2 < 1) px(280 + u, G + 2 + v, Math.abs((u / 22) ** 2 + (v / 4) ** 2 - .85) < .1 ? "#ffd479" : "#4a4450");
          rect(277, G, 1, 4, "#ffd479"); rect(283, G, 1, 4, "#ffd479"); rect(277, G + 2, 7, 1, "#ffd479");
          rect(266, G - 12, 26, 9, "#e9e6d8"); rect(290, G - 10, 4, 5, "#c4c8d2"); rect(268, G - 10, 3, 3, "#9fd8ff"); rect(262, G - 9, 4, 6, "#bdb8a8"); rect(270, G - 3, 2, 4, "#8a8582"); rect(286, G - 3, 2, 4, "#8a8582");
          blink(292, G - 14, "#ff5a5a", 600);
        },
        research() { // Research: observatory, lab module, ice drill
          rect(198, G - 16, 32, 16, "#d9d2c3"); for (let u = -16; u <= 16; u++) for (let v = -16; v <= 0; v++) if (u * u + v * v <= 256) px(214 + u, G - 16 + v, u * u + v * v > 225 ? "#ffffff" : "#c4c8d2");
          rect(212, G - 32, 5, 16, "#14101c"); rect(213, G - 38, 3, 10, "#3a3a44"); rect(212, G - 40, 5, 3, "#5a5a66"); rect(202, G - 12, 3, 3, "#ffcf7a");
          rect(242, G - 12, 48, 12, "#e9e6d8"); rect(242, G - 12, 48, 2, "#bdb8a8"); for (let a = 246; a < 288; a += 6) rect(a, G - 8, 3, 3, R() < .75 ? "#9fd8ff" : "#ffcf7a");
          rect(236, G - 7, 6, 3, "#a9a195"); rect(268, G - 22, 1, 10, "#8a8582"); rect(264, G - 24, 9, 2, "#8a8582");
          rect(300, G - 18, 1, 18, "#bdb8a8"); rect(294, G - 18, 13, 1, "#bdb8a8"); rect(294, G - 18, 1, 18, "#8a8582"); rect(306, G - 18, 1, 18, "#8a8582"); rect(299, G - 2, 3, 6, "#e9c46a");
          anims.push(t => { const b = (t / 1200 % 1); rect(268, G - 27, 1, 3, "#8a8582"); px(268 + Math.round(Math.cos(t / 400) * 3), G - 26, "#e9e6d8"); px(300, G + 3 + Math.round(b * 3), "#ffd479"); });
          blink(214, G - 41, "#9fd8ff", 800, "#5a5a66");
        },
        software() { // Software: server halls with blinking racks, radiator fins, antenna array
          for (let k = 0; k < 4; k++) { const x0 = 182 + k * 22; rect(x0, G - 24, 18, 24, "#1c1a2a"); rect(x0, G - 24, 18, 2, "#3a3656"); rect(x0 + 2, G - 20, 14, 18, "#0e0d18"); }
          const leds = []; for (let k = 0; k < 4; k++) for (let a = 0; a < 6; a++) for (let b = 0; b < 8; b++) leds.push([184 + k * 22 + 2 + a * 2, G - 18 + b * 2, R()]);
          anims.push(t => leds.forEach(([a, b, r], i) => px(a, b, hash(i, t / 220 | 0) < .35 + r * .3 ? (r < .15 ? "#ff5f87" : "#7dffb3") : "#1f3a2c")));
          for (let a = 274; a < 306; a += 3) rect(a, G - 30, 2, 30, a % 2 ? "#8a8f9a" : "#6b6f7a"); rect(273, G - 31, 34, 1, "#c4c8d2");
          [[192, G - 34], [214, G - 38], [236, G - 34]].forEach(([a, b]) => { rect(a, b + 4, 1, 8, "#8a8f9a"); for (let u = -4; u <= 4; u++) px(a + u, b + 2 + Math.round((u * u) / 6), "#d9dde6"); px(a, b, "#ffd479"); });
          rect(182, G - 26, 88, 1, "#3a3656");
        },
        service() { // Service: greenhouse tunnels, supply depot, people
          [[186, 0], [214, 1], [242, 2]].forEach(([x0, i]) => { for (let u = 0; u < 24; u++) for (let v = 0; v < 10; v++) { const top = 10 - Math.round(Math.sqrt(Math.max(0, 1 - ((u - 12) / 12) ** 2)) * 10); if (v < top) continue;
            px(x0 + u, G - 10 + v, v === top ? "#bfe7ff" : u % 4 === 0 ? "#5f7f8f" : (u + v + i) % 3 ? "#4f9a5a" : "#7fcf6a"); } });
          [[274, 0], [282, 0], [278, -6], [290, 0]].forEach(([a, b]) => { rect(a, G - 6 + b, 7, 6, "#c9915a"); rect(a, G - 6 + b, 7, 1, "#e0b07a"); px(a + 3, G - 3 + b, "#8a5a2a"); });
          rect(300, G - 24, 1, 24, "#c9cfd9"); rect(301, G - 24, 8, 5, "#ffe066"); rect(301, G - 21, 8, 1, "#5ef1ff");
          const ppl = [[230, 0], [262, 1]];
          anims.push(t => ppl.forEach(([a, i]) => { const x0 = a + Math.round(Math.sin(t / 900 + i * 2) * 6); rect(x0, G - 5, 3, 4, "#eef2ff"); px(x0 + 1, G - 4, "#ffcf7a"); px(x0, G - 1 + (t / 200 | 0) % 2, "#c9cfd9"); px(x0 + 2, G - (t / 200 | 0) % 2, "#c9cfd9"); }));
        },
      };
      if (dist && MD[dist]) MD[dist](); else {
        const cx = 236, cy = 150, r = 36;
        for (let u = -r; u <= r; u++) for (let v = -r; v <= 0; v++) { const d = Math.hypot(u, v); if (d > r) continue; let c = d > r - 1.5 ? "#bfe7ff" : (u % 8 === 0 || v % 7 === 0) ? "#5f7f8f" : "#173a3a";
          if (d < r - 2 && v > -14 && fbm((cx + u) / 4, (cy + v) / 3) > .5) c = (u + v) % 3 ? "#4f9a5a" : "#7fcf6a"; if (d < r - 2 && v < -24 && R() < .05) c = "#ffe9a8"; px(cx + u, cy + v, c); }
        rect(180, 140, 22, 12, "#d9d2c3"); rect(182, 143, 3, 3, "#ffcf7a"); rect(188, 143, 3, 3, "#ffcf7a"); rect(194, 143, 3, 3, "#9fd8ff"); rect(202, 145, 14, 3, "#a9a195");
        rect(276, 142, 26, 10, "#d9d2c3"); rect(279, 145, 3, 3, "#ffcf7a"); rect(286, 145, 3, 3, "#ffcf7a"); rect(270, 146, 8, 3, "#a9a195");
        for (let k = 0; k < 3; k++) { for (let u = 0; u < 9; u++) for (let v = 0; v < 4; v++) px(172 + k * 11 + u, 166 + v - u * .25, (u + v) % 3 ? "#26357a" : "#6fe3ff"); rect(176 + k * 11, 169, 1, 4, "#5a5a5a"); }
      }
      // the rover is a sprite: it drives toward the cursor and leaves tracks
      let rx = 246, tgt = 246, dir = 1, odo = 0; const ry = 186, tracks = new Set(); for (let k = 0; k < 40; k += 3) tracks.add(rx - 4 - k);
      anims.push(t => {
        const d = tgt - rx; if (Math.abs(d) > .6) { dir = Math.sign(d); rx += dir * .9; odo++; tracks.add(Math.round(dir > 0 ? rx - 2 : rx + 18)); }
        tracks.forEach(a => { if (a % 3 === 0) { px(a, ry + 9, "#4a1f16"); px(a, ry + 7, "#4a1f16"); } });
        const r = Math.round(rx), M = v => dir > 0 ? r + v : r + 15 - v;
        rect(r, ry, 16, 6, "#e9e6d8"); rect(r + 2, ry - 2, 10, 2, "#bdb8a8"); rect(M(12), ry - 9, 1, 8, "#bdb8a8"); rect(dir > 0 ? r + 11 : r + 1, ry - 11, 4, 2, "#e9e6d8");
        [0, 6, 12].forEach(a => { rect(r + a, ry + 6, 4, 4, "#2a2320"); px(r + a + 1 + (odo >> 2) % 2 * 2, ry + 7, "#5a4a40"); });
        px(M(14), ry - 11, (t / 600 | 0) % 2 ? "#ff5a5a" : "#e9e6d8");
        if (Math.abs(d) > .6 && odo % 2) px(dir > 0 ? r - 1 : r + 16, ry + 5 - (odo % 4 > 1), "#a8553a"); });
      trig.steer = cx => { tgt = Math.max(150, Math.min(302, cx - 8)); };
      return { fx: .75, fy: .6 };
    },

    sky(projects) { // the project graph as constellations, seen from a ridge
      seed = 11; sky(0, 200, ["#04050f", "#070a1c", "#0b1029", "#111739", "#1b1f45"], 1.1);
      for (let q = 0; q < W; q++) for (let w = 0; w < 200; w++) { const band = Math.abs((w - 150) + q * .45 - 40); if (band < 38) { const n = fbm(q / 12, w / 12); if (n > .52 + band / 120) px(q, w, n > .64 ? "#3f4688" : "#272c60"); } }
      stars(380, 196, ["#eef2ff", "#8f93b0", "#b7a6e0", "#9fd8ff", "#ffd479"]);
      // one constellation per primary tag, laid out by hand-picked centers
      // one constellation per primary tag; stars stack in a zigzag so labels never collide
      const CENTER = { space: [150, 28], robotics: [104, 92], service: [36, 128], startups: [170, 122], research: [232, 58], software: [262, 150] };
      const groups = {};
      projects.forEach(p => { const t = CENTER[p.tags[0]] ? p.tags[0] : "software"; (groups[t] = groups[t] || []).push(p); });
      const out = [], line = (a, b, c, gap = 2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < L; t += gap) px(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, c); };
      Object.entries(groups).forEach(([tag, ps]) => { const [cx, cy] = CENTER[tag], col = window.TAGS[tag].color;
        const pts = ps.map((p, i) => [cx + (i % 2 ? 16 : 0) + (i === 2 ? -6 : 0), cy + i * 12, p]);
        x.globalAlpha = .6; for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], col); x.globalAlpha = 1;
        pts.forEach(([a, b, p]) => { const q = a | 0, w = b | 0; rect(q - 2, w, 5, 1, col); rect(q, w - 2, 1, 5, col); rect(q - 1, w - 1, 3, 3, col); px(q, w, "#fff"); out.push({ x: a, y: b, p, tag, col }); });
        out.push({ x: cx - 2, y: cy + ps.length * 12 + 2, name: window.DISTRICTS[tag].star, tag, col }); });
      // faint cross-links for projects that also carry another constellation's tag
      x.globalAlpha = .3; out.filter(s => s.p).forEach(s => s.p.tags.slice(1).forEach(t => { const o = out.find(u => u.p && u.tag === t); if (o) line([s.x, s.y], [o.x, o.y], "#ffffff", 4); })); x.globalAlpha = 1;
      for (let q = 0; q < W; q++) { const h = 198 + Math.round(vn(q / 20, 5) * 10 - (q < 60 ? 6 : 0)); rect(q, h, 1, H - h, "#04050a"); }
      rect(38, 186, 2, 6, "#04050a"); rect(36, 184, 6, 3, "#04050a"); rect(37, 183, 3, 2, "#d9d6c8"); rect(46, 186, 1, 6, "#04050a"); rect(44, 192, 5, 1, "#04050a"); rect(42, 183, 8, 2, "#04050a");
      const meteors = [];
      anims.push(t => meteors.forEach(m => { const p = (t - m.t0) / 700; if (p < 0 || p > 1) return;
        for (let k = 0; k < 14; k++) { const q = p * 60 - k * 1.6; if (q < 0) continue; px(m.x - q * 1.4, m.y + q * .6, k < 2 ? "#ffffff" : k < 6 ? "#ffe9a8" : "#6f78b8"); } }));
      trig.meteor = (cx, cy) => { if (cy < 196) { meteors.push({ x: cx + 10, y: cy - 6, t0: now() }); if (meteors.length > 6) meteors.shift(); } };
      return { fx: .5, fy: .3, labels: out };
    },

    nebula(log) { // solar sail on its way into a nebula; log entries are waypoints
      seed = 19; rect(0, 0, W, H, "#05030c");
      for (let w = 0; w < H; w++) for (let q = 0; q < W; q++) { const d = Math.hypot((q - 232) / 1.3, w - 78), fall = Math.max(0, 1 - d / 120);
        const n = fbm(q / 26, w / 20) * fall * 1.7, t = fbm(q / 18 + 40, w / 14 + 10) * fall * 1.6, b = BY[w % 4][q % 4] / 16;
        let c = null; if (n > .42 + b * .18) c = n > .7 ? "#ff8ad8" : n > .56 ? "#c2409a" : "#5a1a5a"; if (t > .62 + b * .15) c = t > .78 ? "#bfffee" : "#2aa198"; if (d < 16 && fbm(q / 5, w / 5) > .45) c = d < 8 ? "#fff1c8" : "#ffb070"; if (c) px(q, w, c); }
      stars(260, H, ["#eef2ff", "#8f93b0", "#ffd479", "#7fffd4"]);
      const B = t => [20 + (215 - 20) * t + Math.sin(t * Math.PI) * 42, 214 - (214 - 92) * t + Math.sin(t * Math.PI) * 10];
      const done = log.filter(e => e[0] !== "next").length, ts = log.map((_, i) => .08 + i * .74 / Math.max(1, log.length - 1)), here = ts[done - 1];
      for (let t = 0; t < 1; t += .006) { const [a, b] = B(t); if ((t * 170 | 0) % 2) px(a, b, t < here ? "#ffd479" : "#6a5a40"); }
      ts.forEach((t, i) => { if (i !== done - 1) { const [a, b] = B(t); rect(a - 1, b - 1, 3, 3, t < here ? "#ffd479" : "#6a5a40"); } });
      const [sx, sy] = B(here);
      for (let u = -16; u <= 16; u++) for (let v = -16; v <= 16; v++) if (Math.abs(u) + Math.abs(v) <= 16) px(sx + u, sy - 18 + v, (Math.abs(u) + Math.abs(v)) > 14 ? "#ffffff" : (u - v) % 5 === 0 ? "#9aa6bd" : u < 0 ? "#dfe6f2" : "#b9c3d6");
      for (let k = 0; k <= 10; k++) { px(sx - 16 + k * 1.6, sy - 18 + k * 1.8, "#9aa6bd"); px(sx + 16 - k * 1.6, sy - 18 + k * 1.8, "#9aa6bd"); } rect(sx - 2, sy, 5, 4, "#ffd479");
      let push = -1e9;
      anims.push(t => { const p = (t - push) / 3200;
        if (p > 0 && p < 1) { const on = (t / 70 | 0) % 2;
          [[70, 225], [110, 225], [150, 225], [190, 225]].forEach(([a, b], i) => { const L = Math.hypot(sx - a, sy - 18 - b); for (let k = 0; k < L; k += 2) if ((k / 2 + i + on) % 3) px(a + (sx - a) * k / L, b + (sy - 18 - b) * k / L, "#ff6f91"); });
          for (let u = -16; u <= 16; u++) { const v = 16 - Math.abs(u); px(sx + u, sy - 18 + v, "#fff1c8"); px(sx + u, sy - 18 - v, "#fff1c8"); } }
        px(sx, sy + 4, (t / 300 | 0) % 2 ? "#ff6f91" : "#ffd479"); });
      trig.push = () => { push = now(); };
      hot.push({ id: "sail", x: sx - 17, y: sy - 35, w: 34, h: 40, tip: "Fire the laser array" });
      return { fx: .6, fy: .4 };
    },

    proxima() { // red dwarf, alien ridge, astronauts planting a flag
      seed = 23; sky(0, 140, ["#0d0408", "#1a0710", "#2e0b18", "#4a1020", "#6e1c22", "#a8402a"], 1.3); stars(90, 70, ["#eef2ff", "#ffb0a0"]);
      for (let u = -40; u <= 40; u++) for (let v = -40; v <= 40; v++) { const d = Math.hypot(u, v); if (d > 26 && d < 40 && BY[(v + 80) % 4][(u + 80) % 4] > (d - 26) * 1.2) px(74 + u, 52 + v, "#ff5a3c"); }
      sphere(74, 52, 26, (nx, ny, l, q, w) => fbm(q / 4, w / 4) > .6 ? "#fff1c8" : pick(.55 + fbm(q / 6, w / 6) * .5, ["#ff5a3c", "#ff7a4a", "#ffb070", "#ffd9a0"], q, w), 0, 0);
      sphere(258, 34, 12, (nx, ny, l, q, w) => l < .1 ? null : pick(l, ["#3a2050", "#6a4a8a", "#b7a6e0"], q, w), -.9, -.2);
      for (let k = 0; k < 9; k++) { const a = 20 + k * 36 + R() * 10, h = 30 + R() * 40; for (let w = 0; w < h; w++) rect(a - (h - w) / 9, 140 - w, 2 + (h - w) / 5, 1, "#2a0c1c"); }
      for (let q = 0; q < W; q++) { const h = 138 + Math.round(vn(q / 16, 2) * 10); for (let w = h; w < H; w++) { const n = fbm(q / 9, w / 6); px(q, w, pick(n * .8 + (H - w) / 500, ["#2a0f22", "#3d1530", "#5a2440", "#7a3450"], q, w)); } }
      for (let k = 0; k < 22; k++) { const a = R() * W, b = 150 + R() * 70, s = 2 + R() * 4 | 0; for (let v = 0; v < s; v++) rect(a - v / 2, b - s + v, 1 + v, 1, v === 0 ? "#bfffee" : "#3fe0d0"); }
      const L = [244, 150]; rect(L[0] - 8, L[1] - 18, 16, 14, "#cfd3dc"); rect(L[0] - 6, L[1] - 24, 12, 6, "#e9edf5"); rect(L[0] - 2, L[1] - 28, 4, 4, "#e9edf5"); rect(L[0] - 4, L[1] - 14, 3, 3, "#9fd8ff");
      rect(L[0] - 12, L[1] - 4, 3, 6, "#8a8f9a"); rect(L[0] + 9, L[1] - 4, 3, 6, "#8a8f9a");
      const astro = (a, b) => { rect(a, b, 4, 6, "#eef2ff"); rect(a + 1, b + 1, 2, 2, "#ffcf7a"); rect(a, b + 6, 1, 3, "#c9cfd9"); rect(a + 3, b + 6, 1, 3, "#c9cfd9"); rect(a - 1, b + 2, 1, 3, "#c9cfd9"); rect(a + 4, b + 2, 1, 3, "#c9cfd9"); };
      astro(196, 162); astro(212, 165); rect(206, 150, 1, 22, "#c9cfd9");
      // the flag ripples
      anims.push(t => { const f = (t / 260 | 0) % 2; rect(207, 149, 10, 8, "#3d1530"); rect(207, 150 + f, 9, 6 - f, "#7fffd4"); rect(209, 152, 1, 2, "#14161b"); rect(212, 152, 1, 2, "#14161b"); rect(210, 152 + f, 2, 1, "#14161b"); });
      rect(140, 176, 14, 5, "#e9e6d8"); [140, 146, 152].forEach(a => rect(a, 181, 3, 3, "#2a2320")); rect(150, 168, 1, 8, "#bdb8a8"); rect(148, 166, 5, 2, "#7fffd4");
      for (let k = 0; k < 24; k += 3) px(198 - k * 2, 172 + k * .3, "#1a0814");
      anims.push(t => px(L[0], L[1] - 29, (t / 500 | 0) % 2 ? "#ff5a5a" : "#5a2020"));
      let flare = -1e9;
      anims.push(t => { const p = (t - flare) / 2600; if (p < 0 || p > 1) return;
        const k = Math.sin(Math.PI * Math.min(1, p * 1.4));
        for (let a = 0; a < Math.PI; a += .03) { const r = 18 * k, cx = 74 + Math.cos(a + 3.6) * 26, cy = 52 + Math.sin(a + 3.6) * 26;
          px(cx + Math.cos(a * 2 - 1.2) * r * .6 + Math.cos(3.6) * r * Math.sin(a), cy + Math.sin(3.6) * r * Math.sin(a), a % .12 < .06 ? "#fff1c8" : "#ffb070"); }
        sphere(74, 52, 26, (nx, ny, l, q, w) => (hash(q, w + (t / 80 | 0)) < k * .5) ? "#fff1c8" : null, 0, 0); });
      trig.flare = () => { flare = now(); };
      hot.push({ id: "star", x: 46, y: 24, w: 56, h: 56, tip: "Poke the star" });
      return { fx: .6, fy: .55 };
    },

    station() { // back home: a deep-space dish on a desert mesa at night, the Milky Way overhead
      seed = 31; sky(0, 150, ["#05060f", "#0a0c1f", "#12153a", "#1d1f4d", "#2e2a5c", "#4a3566"], 1.5);
      // Milky Way: a dithered diagonal band
      for (let w = 0; w < 140; w++) for (let q = 0; q < W; q++) { const d = Math.abs((w - 150) + q * .55) / 34, n = fbm(q / 11, w / 9);
        if (d < 1 && n * (1 - d) > .3 + BY[w % 4][q % 4] / 40) px(q, w, n * (1 - d) > .46 ? "#8c86c4" : "#3e3a78"); }
      stars(230, 145, ["#eef2ff", "#b7a6e0", "#9fd8ff", "#ffe6b0"]);
      // far mesas, near desert
      for (let q = 0; q < W; q++) { const h = 128 + Math.round(vn(q / 40, 5) * 12) - (q > 20 && q < 110 ? 12 * (vn(q / 9, 2) > .35 ? 1 : 0) : 0); for (let w = h; w < 152; w++) px(q, w, w === h ? "#3a2f52" : "#1f1a34"); }
      for (let q = 0; q < W; q++) { const h = 146 + Math.round(vn(q / 22, 9) * 6); for (let w = h; w < H; w++) { const n = fbm(q / 10, w / 5); px(q, w, pick(n * .7 + (w - h) / 260, ["#17121f", "#231a2a", "#33243a", "#4a3242"], q, w)); } }
      // saguaro-ish silhouettes (Texas would say yucca)
      [[34, 172, 22], [292, 166, 16]].forEach(([a, b, h]) => { rect(a, b - h, 3, h, "#0d0a14"); rect(a - 4, b - h * .6, 2, h * .35, "#0d0a14"); rect(a - 4, b - h * .3, 6, 2, "#0d0a14"); rect(a + 5, b - h * .75, 2, h * .3, "#0d0a14"); rect(a + 2, b - h * .48, 5, 2, "#0d0a14"); });
      // the dish: pedestal, yoke, tilted bowl, feed struts
      const DX = 214, DY = 112, ln = (a, b, c, d, col) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) | 0; for (let i = 0; i <= n; i++) px(a + (c - a) * i / n, b + (d - b) * i / n, col); };
      rect(DX - 9, 150, 18, 22, "#5d5f72"); rect(DX - 9, 150, 4, 22, "#74778c"); rect(DX - 13, 170, 26, 4, "#3c3d4c"); rect(DX - 4, 126, 8, 26, "#8b8ea4"); rect(DX - 4, 126, 2, 26, "#b9bccc");
      rect(DX - 10, 124, 20, 4, "#6c6f84");
      const ang = -.62, ca = Math.cos(ang), sa = Math.sin(ang), A = 40, B = 13;
      for (let v = -44; v <= 44; v++) for (let u = -44; u <= 44; u++) { const p = u * ca + v * sa, q2 = -u * sa + v * ca, e = (p / A) ** 2 + (q2 / B) ** 2;
        if (e > 1) continue; const rim = e > .8, inner = q2 < 0;
        px(DX + u, DY + v, rim ? "#e9edf5" : inner ? pick(.3 + (p / A + 1) * .35, ["#8f94ad", "#a9aec6", "#c9cde0", "#dfe3f0"], u + 50, v + 50) : "#6f7389"); }
      // back ribs show below the rim
      for (let k = -3; k <= 3; k++) ln(DX + k * 9 * ca, DY + k * 9 * sa, DX + k * 6 * ca + 4, DY + k * 6 * sa + 12, "#4a4d60");
      const F = [DX - 26, DY - 34];
      ln(DX - A * ca, DY - A * sa, F[0], F[1], "#c9cde0"); ln(DX + A * ca, DY + A * sa, F[0], F[1], "#c9cde0"); ln(DX - 5, DY - 6, F[0], F[1], "#a9aec6");
      rect(F[0] - 2, F[1] - 2, 5, 5, "#e9edf5"); px(F[0], F[1] - 3, "#ff6f91");
      // control hut with a lit window, cable to the dish
      rect(78, 156, 40, 18, "#2d2840"); rect(76, 153, 44, 4, "#453d5c"); rect(86, 161, 9, 6, "#ffcf7a"); rect(100, 161, 9, 6, "#ffcf7a"); rect(90, 161, 1, 6, "#c98a3a"); rect(104, 161, 1, 6, "#c98a3a");
      rect(112, 141, 1, 12, "#8b8ea4"); for (let q = 118; q < DX - 13; q++) px(q, 172 + Math.round(Math.sin(q / 12)), "#0d0a14");
      // light spill from the windows
      for (let k = 0; k < 40; k++) if (R() < .6) px(84 + R() * 30, 175 + R() * 6, "#3a2c34");
      let tx = -1e9, ping = -1e9;
      const beam = []; for (let t = 0; t < 1; t += .01) beam.push([F[0] - t * 130, F[1] - t * 110]);
      anims.push(t => {
        px(112, 140, (t / 600 | 0) % 2 ? "#ff5a5a" : "#5a2020");
        px(F[0], F[1] - 3, (t / 900 | 0) % 2 ? "#ff6f91" : "#7a2a40");
        // a satellite crossing the sky every ~40 s
        const s = (t % 40000) / 40000, sx = -10 + s * 340, sy = 26 + Math.sin(s * 3.1) * -14 + s * 18;
        if (sx > 0 && sx < W) { px(sx, sy, (t / 400 | 0) % 3 ? "#eef2ff" : "#6f7389"); }
        const busy = t - tx < 3200;
        if (busy) { const k = (t - tx) / 22 | 0; beam.forEach(([a, b], i) => { const on = (i + k) % 9 < 3 && i < k * 2; if (on && a > 0 && b > 0) px(a, b, i % 2 ? "#ff8fb0" : "#ffe0ea"); });
          rect(F[0] - 2, F[1] - 2, 5, 5, (t / 100 | 0) % 2 ? "#ffffff" : "#ff6f91"); rect(86, 161, 9, 6, (t / 160 | 0) % 2 ? "#ffe9b8" : "#ffcf7a"); }
        const p = (t - ping) / 2400;
        if (p > 0 && p < 1) for (let r = 0; r < 3; r++) { const rr = (p * 70 + r * 16) % 70; if (rr < 4) continue;
          for (let a = -2.9; a < -.6; a += 1.6 / rr) px(F[0] + Math.cos(a) * rr, F[1] + Math.sin(a) * rr * .8, rr > 55 ? "#3e3a78" : "#9fd8ff"); }
      });
      trig.tx = () => { tx = now(); };
      trig.ping = () => { ping = now(); };
      hot.push({ id: "dish", x: DX - 42, y: DY - 40, w: 72, h: 62, tip: "Listen for Voyager" });
      return { fx: .72, fy: .5 };
    },
  };

  let raf = 0;
  window.Scene = {
    W, H,
    trigger(name, ...a) { if (trig[name]) trig[name](...a); },
    draw(canvas, id, arg) {
      x = canvas.getContext("2d"); twinkle = []; anims = []; hot = []; trig = {}; cancelAnimationFrame(raf);
      const info = SCENES[id](arg);
      // drop stars that terrain or objects were drawn over afterwards
      const img = x.getImageData(0, 0, W, H).data;
      twinkle = twinkle.filter(([a, b, c]) => hex(img, (b * W + a) * 4) === c.toLowerCase());
      const base = x.getImageData(0, 0, W, H), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = 0;
      const frame = t => { x.putImageData(base, 0, 0);
        if (!calm) twinkle.forEach(([a, b, c, bg, ph, sp]) => px(a, b, Math.sin(t / 1000 * sp + ph) > -.55 ? c : bg));
        anims.forEach(f => f(t)); };
      const tick = t => { raf = requestAnimationFrame(tick); if (t - last < 60) return; last = t; frame(t); };
      frame(now()); raf = requestAnimationFrame(tick);
      info.hot = hot;
      return info;
    },
  };
})();
