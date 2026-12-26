/* Pixel cat engine. Every sprite is drawn from code onto a small grid,
   then outlined automatically, so any coat works with any pose. */
window.Portfolio = window.Portfolio || {};
Portfolio.cats = (() => {
  const INK = '#1b2545', PINK = '#f08fa0';
  const W = 36, H = 30, FLOOR = 28;

  const COATS = {
    calico: { eye: '#7fb53c', c(p, u, v) {
      const O = '#f0913a', K = '#3a3f5c', B = '#fff9ee';
      if (p === 'h' || p === 'e') return (u >= 9 && v <= 5) ? O : (u <= 5 && v <= 3) ? K : B;
      if (p === 't') return u % 9 < 5 ? O : K;
      if (p === 'b') { const m = u % 19; return (m < 7 && v < 6) ? O : (m > 9 && m < 15 && v > 1 && v < 8) ? K : B; }
      return B; } },
    tuxedo: { eye: '#f2c230', c(p, u, v) {
      const K = '#363c5a', B = '#fbfbff';
      if (p === 'h') return (v >= 7 && u >= 4 && u <= 10) || (u === 7 && v > 3) ? B : K;
      if (p === 'p') return B;
      if (p === 'c') return B;
      if (p === 't') return u > 12 ? B : K;
      return K; } },
    grey: { eye: '#e8b62c', c(p, u, v) {
      const G = '#98a3b8', D = '#66718a', L = '#dfe4ee';
      if (p === 'h') return v >= 7 && u >= 4 && u <= 10 ? L : (v <= 2 && (u === 5 || u === 7 || u === 9)) || (v === 6 && (u < 2 || u > 12)) ? D : G;
      if (p === 'b') return v < 7 && u % 4 === 1 ? D : G;
      if (p === 't') return u % 4 < 2 ? D : G;
      if (p === 'p' || p === 'c') return L;
      return G; } },
    ginger: { eye: '#4f9a5b', c(p, u, v) {
      const G = '#f3a04c', D = '#cf6f22', L = '#ffe6c4';
      if (p === 'h') return v >= 7 && u >= 4 && u <= 10 ? L : (v <= 2 && (u === 5 || u === 7 || u === 9)) || (v === 6 && (u < 2 || u > 12)) ? D : G;
      if (p === 'b') return v < 7 && u % 4 === 1 ? D : G;
      if (p === 't') return u % 4 < 2 ? D : G;
      if (p === 'p' || p === 'c') return L;
      return G; } },
    siamese: { eye: '#4aa3df', line: '#f6ead6', c(p, u, v) {
      const C = '#f6ead6', D = '#6d5148', M = '#a98775';
      if (p === 'e' || p === 't' || p === 'p') return D;
      if (p === 'h') { const d = Math.hypot(u - 7, v - 6.5); return d < 3.4 ? D : d < 4.6 ? M : C; }
      return C; } },
    midnight: { eye: '#ffd23f', c() { return '#3b4164'; } }
  };

  const tint = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const dark = r + g + b < 300;
    const f = x => Math.max(0, Math.min(255, Math.round(dark ? x + (255 - x) * (1 - k) * .7 : x * k)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  };

  function paint(pose, t, coat, o = {}) {
    const L = Math.max(0, Math.round(o.long || 0)), w = W + L;
    const part = new Array(w * H).fill(null), col = new Array(w * H).fill(null);
    const set = (x, y, p, u, v, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= w || y >= H) return;
      part[y * w + x] = p; col[y * w + x] = c || coat.c(p, u, v);
    };
    const span = (p, x0, x1, y, ox, oy) => { for (let x = x0; x <= x1; x++) set(x, y, p, x - ox, y - oy); };
    const rect = (p, x, y, rw, rh) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, p, i, j); };
    const tail = pts => {
      let n = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], s = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
        for (let k = 0; k <= s; k++, n++) { const x = ax + (bx - ax) * k / s, y = ay + (by - ay) * k / s;
          for (const [i2, j2] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(x + i2, y + j2, 't', n, 0); }
      }
    };
    const head = (hx, hy) => {
      const S = [[2, 12], [1, 13], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [1, 13], [3, 11]];
      [[1, 1], [1, 2], [1, 3], [1, 4]].forEach(([a, b], i) => {
        const y = hy - 4 + i;
        for (let x = a; x <= b; x++) { set(hx + x, y, 'e', x, 0); set(hx + 14 - x, y, 'e', 14 - x, 0); }
      });
      /* from behind, repeat the forehead rows so no muzzle shows */
      S.forEach(([a, b], i) => { for (let x = a; x <= b; x++) set(hx + x, hy + i, 'h', x, o.back ? Math.min(i, 3) : i); });
      if (o.back) return;
      for (const [x, y] of [[2, -1], [2, 0], [3, 0]]) { set(hx + x, hy + y, 'f', 0, 0, PINK); set(hx + 14 - x, hy + y, 'f', 0, 0, PINK); }
      const dk = coat.c('h', 4, 5), n = parseInt(dk.slice(1), 16), isDark = (n >> 16) + (n >> 8 & 255) + (n & 255) < 330;
      const line = coat.line || (isDark ? '#c9cfe6' : INK);
      if (o.happy) for (const ex of [3, 9]) { set(hx + ex, hy + 6, 'f', 0, 0, line); set(hx + ex + 1, hy + 5, 'f', 0, 0, line); set(hx + ex + 2, hy + 6, 'f', 0, 0, line); }
      else if (o.blink || o.asleep) for (const ex of [3, 9]) for (let i = 0; i < 3; i++) set(hx + ex + i, hy + 6, 'f', 0, 0, line);
      else {
        const lx = Math.max(-1, Math.min(1, Math.round((o.look || [0, 0])[0]))), ly = Math.max(-1, Math.min(1, Math.round((o.look || [0, 0])[1])));
        for (const ex of [3, 9]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const pup = i === 1 + lx && !(ly < 0 && j === 2) && !(ly > 0 && j === 0);
          set(hx + ex + i, hy + 4 + j, 'f', 0, 0, pup ? INK : coat.eye);
        }
      }
      set(hx + 7, hy + 7, 'f', 0, 0, PINK);
      const mc = coat.c('h', 6, 8), mn = parseInt(mc.slice(1), 16), mDark = (mn >> 16) + (mn >> 8 & 255) + (mn & 255) < 330;
      const ml = mDark ? '#c9cfe6' : INK;
      if (o.meow) { set(hx + 7, hy + 8, 'f', 0, 0, INK); set(hx + 6, hy + 9, 'f', 0, 0, INK); set(hx + 7, hy + 9, 'f', 0, 0, PINK); set(hx + 8, hy + 9, 'f', 0, 0, INK); }
      else { set(hx + 6, hy + 8, 'f', 0, 0, ml); set(hx + 8, hy + 8, 'f', 0, 0, ml); }
    };
    const collar = (x, y, cw) => { if (!o.collar) return; for (let i = 0; i < cw; i++) set(x + i, y, 'k', 0, 0, o.collar); set(x + (cw >> 1), y + 1, 'k', 0, 0, '#fdb515'); };

    if (pose === 'sit' || pose === 'swat') {
      const s = [0, 1, 2, 1][Math.floor(t * 2.2) % 4], hy = 6 + (Math.floor(t * .9) % 2);
      tail([[24, 26], [29, 26], [31 + (s > 1 ? 1 : 0), 23], [31 + s - 1, 19]]);
      const B = [[12, 22], [12, 22], [11, 23], [11, 23], [10, 24], [10, 24], [9, 25], [9, 25], [9, 25], [9, 25], [9, 25], [10, 24]];
      B.forEach(([a, b], i) => span('b', a, b, 17 + i, 9, 17));
      if (!o.back) { for (let y = 17; y < 24; y++) for (let x = 15; x <= 19 - (y > 21 ? 1 : 0); x++) set(x, y, 'c', x - 15, y); 
        rect('p', 12, 25, 4, 4); rect('p', pose === 'swat' ? 12 : 19, 25, 4, 4); }
      collar(12, 17 + (hy - 6), 11);
      head(10, hy);
      if (pose === 'swat') {
        const up = Math.floor(t * 7) % 2;
        for (let k = 0; k < 10; k++) for (let j = 0; j < 3; j++) set(22 + k, 20 - (up ? k * .9 : k * .1) + j, k > 6 ? 'p' : 'a', k, j);
      }
    } else if (pose === 'walk' || pose === 'jump' || pose === 'stand') {
      const ph = pose === 'walk' ? Math.floor(t * 9) % 4 : 0, bob = pose === 'walk' && ph % 2 ? 1 : 0;
      const j = pose === 'jump';
      const sw = [0, 1, 2, 1][Math.floor(t * 3) % 4];
      tail(j ? [[7, 16], [3, 14], [1, 12]] : [[7, 15 + bob], [4, 12], [3 + sw * .5, 8], [2 + sw, 4]]);
      const leg = (p, x, dx, lift) => { for (let y = 0; y < 8 - lift; y++) for (let i = 0; i < 3; i++) set(x + dx * y / 7 + i, 21 + y, y > 5 - lift ? 'p' : p, i, y); };
      const cyc = [[-2, 0], [0, 1], [2, 0], [0, 0]];
      const A = cyc[ph], Z = cyc[(ph + 2) % 4], st = pose === 'stand';
      if (j) { leg('l', 9, -6, 2); leg('l', 6, -5, 3); leg('l', 21 + L, 6, 2); leg('l', 24 + L, 6, 3); }
      else { leg('l', 11, st ? 0 : Z[0], st ? 0 : Z[1]); leg('l', 19 + L, st ? 0 : A[0], st ? 0 : A[1]); leg('l', 7, st ? 0 : A[0], st ? 0 : A[1]); leg('l', 23 + L, st ? 0 : Z[0], st ? 0 : Z[1]); }
      const R = [[9, 24], [8, 25], [7, 26], [7, 26], [7, 26], [7, 26], [7, 26], [8, 25], [9, 24]];
      R.forEach(([a, b], i) => span('b', a, b + L, 14 + i + bob, 7, 14 + bob));
      collar(20 + L, 16 + bob, 11);
      head(19 + L, 5 + bob);
    } else if (pose === 'loaf') {
      const B = [[12, 23], [9, 26], [8, 27], [7, 28], [7, 28], [7, 28], [7, 28], [7, 28], [7, 28], [8, 27]];
      const br = Math.floor(t * .8) % 2;
      B.forEach(([a, b], i) => span('b', a, b, 19 + i, 7, 19));
      for (let x = 14; x <= 21; x++) for (let y = 26; y < 29; y++) set(x, y, 'p', x, y);
      set(18, 27, 'f', 0, 0, INK); set(18, 28, 'f', 0, 0, INK);
      head(10, 11 + br);
    } else if (pose === 'sleep') {
      const br = Math.floor(t * .7) % 2;
      const B = [[13, 22], [10, 25], [8, 27], [6, 29], [5, 30], [4, 31], [4, 31], [4, 31], [4, 31], [5, 30], [6, 29]];
      if (br) span('b', 14, 21, 17, 4, 17);
      B.forEach(([a, b], i) => span('b', a, b, 18 + i, 4, 18));
      o = { ...o, asleep: true };
      head(16, 17);
      tail([[5, 25], [8, 27], [17, 27], [20, 27]]);
    } else if (pose === 'peek') {
      span('b', 10, 24, 27, 10, 27); span('b', 10, 24, 28, 10, 27);
      head(10, 16 + (Math.floor(t * .9) % 2));
      rect('p', 8, 26, 4, 3); rect('p', 23, 26, 4, 3);
    }

    /* seams between parts, then the outside outline */
    const out = col.slice(), at = (x, y) => x < 0 || y < 0 || x >= w || y >= H ? null : part[y * w + x];
    const rank = { t: 0, l: 1, b: 2, c: 2, k: 3, p: 4, a: 4, h: 5, e: 5, f: 6 };
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = part[i];
      if (p) {
        if (p === 'f' || p === 'k') continue;
        const near = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)];
        if (near.some(q => q && q !== 'f' && rank[q] > rank[p] + (p === 'l' && q === 'p' ? 9 : 0))) out[i] = tint(col[i], .72);
        else if ((p === 'h' || p === 'b') && !at(x, y + 1)) out[i] = tint(col[i], .88);
      } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) out[i] = INK;
    }
    return { w, h: H, px: out };
  }

  function draw(cv, pose, t, coatName, o) {
    const g = paint(pose, t, COATS[coatName], o);
    if (cv.width !== g.w) cv.width = g.w;
    if (cv.height !== g.h) cv.height = g.h;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, g.w, g.h);
    blit(c, g, 0, 0);
  }
  function blit(c, g, ox, oy, flip) {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const k = g.px[y * g.w + x];
      if (k) { c.fillStyle = k; c.fillRect(ox + (flip ? g.w - 1 - x : x), oy + y, 1, 1); }
    }
  }
  /* draw a cat straight into another scene */
  const stamp = (c, pose, t, coatName, x, y, o = {}) => blit(c, paint(pose, t, COATS[coatName], o), x, y, o.flip);
  return { W, H, FLOOR, INK, draw, stamp };
})();
