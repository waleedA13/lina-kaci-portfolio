/* The view from the window: Berkeley, the Campanile, the bay and the bridge.
   Drawn at sprite resolution, so it re-fits any screen shape. */
Portfolio.windowScene = (() => {
  const { ui } = Portfolio;
  const DAY = { sky: ['#8ecbe6', '#a5d6ea', '#bfe1ea', '#d9ebe2', '#f3efcf'], sun: '#fff6d0', far: '#8fb0bd', bridge: '#c75a3c', bay: '#5fa3c4', glint: '#8cc4da', hill: '#7fa66a', hill2: '#5e8c55', tree: '#3d6b45', wall: '#f1ead8', wallShade: '#d3c9b0', roof: '#c9694a', glass: '#56789a', line: '#2c4358' };
  const NIGHT = { sky: ['#10183a', '#162047', '#1e2a57', '#2a3768', '#3d4a7a'], sun: '#fdf3cf', far: '#26345f', bridge: '#7c4252', bay: '#1f3a66', glint: '#4a6b9c', hill: '#22405a', hill2: '#1b3349', tree: '#142639', wall: '#7f86a3', wallShade: '#646b8b', roof: '#6b4358', glass: '#ffd772', line: '#0c1228' };
  const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  function paint(canvas, night) {
    const px = ui.tokenPx('--px'), W = Math.ceil(canvas.clientWidth / px), H = Math.ceil(canvas.clientHeight / px);
    if (!W || !H) return;
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d'), P = night ? NIGHT : DAY;
    const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const horizon = Math.round(H * .66);
    const narrow = W < 260; /* the introduction spans the whole view, so keep the sky behind it empty */

    /* sky in dithered bands */
    const band = horizon / P.sky.length;
    P.sky.forEach((c, i) => { r(c, 0, i * band, W, band + 1); if (i) for (let x = 0; x < W; x += 2) { r(c, x, i * band - 1, 1, 1); r(c, x + 1, i * band - 3, x % 4 ? 0 : 1, 1); } });
    /* stars stay clear of the name and introduction */
    const behindText = (x, y) => x < W * (narrow ? 1 : .52) && y > H * .04;
    if (night) for (let i = 0; i < W / 2; i++) if (!behindText(noise(i) * W, noise(i + 99) * horizon * .8)) r(i % 5 ? '#aab6e0' : '#ffffff', noise(i) * W, noise(i + 99) * horizon * .8, 1, 1);
    const R = narrow ? 7 : 9, sx = narrow ? W - 13 : Math.round(W * .9), sy = narrow ? 13 : Math.round(H * .13);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const crescent = night && Math.hypot(x - 5, y + 2) < R;
      if (Math.hypot(x, y) < R + .3 && !crescent) r(P.sun, sx + x, sy + y, 1, 1);
    }
    if (!night && !narrow) [[.56, .2, 26], [.8, .3, 20]].forEach(([x, y, w]) => { r('#f8fbf4', W * x, H * y, w, 3); r('#f8fbf4', W * x + 5, H * y - 3, w * .5, 3); });

    /* far headlands, bay, bridge */
    for (let x = 0; x < W; x++) { const h = 5 + 4 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 2); r(P.far, x, horizon - h, 1, h + 1); }
    r(P.bay, 0, horizon, W, H * .14);
    for (let i = 0; i < W / 5; i++) r(P.glint, noise(i + 7) * W, horizon + 2 + noise(i + 31) * H * .1, 3, 1);
    const bx = Math.round(W * .36), bw = Math.min(72, Math.round(W * .4));
    r(P.bridge, bx - 12, horizon - 3, bw + 24, 1);
    for (const tx of [bx, bx + bw]) { r(P.bridge, tx, horizon - 18, 2, 20); r(P.bridge, tx + 3, horizon - 18, 2, 20); r(P.bridge, tx, horizon - 13, 5, 1); }
    for (let x = 0; x <= bw; x++) { const k = (x / bw - .5) * 2; r(P.bridge, bx + 2 + x, horizon - 4 - Math.round(13 * k * k), 1, 1); }

    /* hills and rooftops */
    const ground = horizon + H * .1;
    for (let x = 0; x < W; x++) { const h = 6 + 5 * Math.sin(x / 31 + 1) + 3 * Math.sin(x / 13); r(P.hill, x, ground - h, 1, H); }
    for (let i = 0; i < W / 13; i++) {
      const x = i * 13 + noise(i + 3) * 6, w = 8 + noise(i) * 7, h = 6 + noise(i + 50) * 7, y = ground + 5 + noise(i + 12) * 5;
      r(P.wall, x, y - h, w, h + 8); r(P.wallShade, x + w - 2, y - h, 2, h + 8); r(P.roof, x - 1, y - h - 2, w + 2, 3);
      for (let k = 2; k < w - 3; k += 3) if (noise(i * 9 + k) > .3) r(P.glass, x + k, y - h + 4, 1, 2);
    }
    /* the Campanile */
    const cx = Math.round(W * (W < 160 ? .78 : .7)), base = Math.round(ground + 8), foot = 14, tall = Math.round(Math.min(H * (narrow ? .24 : .5), 100)), top = base - tall;
    r(P.line, cx - 1, top - 1, 15, tall + foot); r(P.wall, cx, top, 13, tall + foot); r(P.wallShade, cx + 9, top, 4, tall + foot);
    for (let y = top + 26; y < base - 8; y += 9) { r(P.glass, cx + 3, y, 1, 4); r(P.glass, cx + 7, y, 1, 4); }
    r(P.line, cx - 3, top + 18, 19, 1); r(P.wall, cx - 2, top + 15, 17, 3); 
    for (const k of [2, 5, 8]) r(night ? P.glass : P.line, cx + k, top + 3, 2, 10);
    r(P.line, cx - 3, top - 2, 19, 2);
    for (let i = 0; i < 9; i++) { r(P.line, cx + 5 - i * .75, top - 20 + i * 2, 3 + i * 1.5, 2); r(P.wall, cx + 6 - i * .75, top - 20 + i * 2, 1 + i * 1.5, 2); }
    r(P.line, cx + 6, top - 24, 1, 4);
    const clock = top + 21; r(P.line, cx + 3, clock, 7, 5); r(P.sun, cx + 4, clock + 1, 5, 3); r(P.line, cx + 6, clock + 1, 1, 2);

    /* near trees */
    for (let x = 0; x < W; x++) { const h = 9 + 4 * Math.sin(x / 7) + 3 * Math.sin(x / 3.1 + 1) + 5 * Math.sin(x / 41); r(P.hill2, x, H * .9 - h, 1, H); }
    for (let x = 0; x < W; x++) { const h = 6 + 3 * Math.sin(x / 5 + 2) + 2 * Math.sin(x / 2.3) + 4 * Math.sin(x / 29 + 4); r(P.tree, x, H * .96 - h, 1, H); }
  }

  function mount(canvas) {
    const isNight = () => document.documentElement.dataset.theme === 'night';
    const redraw = () => paint(canvas, isNight());
    new ResizeObserver(redraw).observe(canvas);
    new MutationObserver(redraw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  }
  return { mount };
})();
