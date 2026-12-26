/* PG&E: nearest-neighbor grouping on a map, exported as KML. */
Portfolio.toys.register('yarn-map', root => {
  const { ui, actor, toys, neighbors, cats } = Portfolio, { el } = ui;
  const W = 170, H = 96, MAX = 40;
  const YARN = ['#fdb515', '#e0566f', '#ffffff', '#8b5fbf', '#f0913a', '#1b2545', '#7fd0c0', '#f7b5c4'];
  const AREA = { west: -122.55, north: 37.98, perColumn: .0048, perRow: .0042 };
  const START = [[24, 20], [31, 26], [22, 31], [36, 18], [30, 36], [76, 22], [84, 27], [80, 34], [90, 20], [128, 26], [136, 21], [140, 32], [132, 36], [60, 66], [68, 72], [58, 76], [72, 62], [118, 70], [126, 76], [130, 66], [140, 74], [148, 68]];
  let points = [], k = 2;

  const body = toys.frame(root, 'Tie up the map', 'Each yarn ball is a sample site. Tap the map to drop another, then change how many neighbors it reaches for.');
  const map = el('canvas', { class: 'yarn__map', width: W, height: H, role: 'img', 'aria-label': 'Map of sample sites joined by yarn' });
  const stage = el('div', { class: 'toy__stage yarn' }, map);
  const count = el('p', { class: 'toy__note', 'aria-live': 'polite' });
  const picks = [1, 2, 3].map(n => el('button', { class: 'button', type: 'button', onclick: () => { k = n; draw(); } }, `${n} neighbor${n > 1 ? 's' : ''}`));
  const add = el('button', { class: 'button', type: 'button', onclick: () => drop(8 + Math.random() * (W - 16), 8 + Math.random() * (H - 16)) }, 'Add a site');
  body.before(stage);
  body.append(el('div', { class: 'toy__row', role: 'group', 'aria-label': 'Neighbors per site' }, picks),
    el('div', { class: 'toy__row yarn__more' }, add, el('button', { class: 'button', type: 'button', onclick: restart }, 'Start over'), el('button', { class: 'button', type: 'button', onclick: save }, 'Save as KML')), count);

  function drop(x, y) { if (points.length < MAX) points.push({ x: Math.round(x), y: Math.round(y) }); draw(); }
  function restart() { points = START.map(([x, y]) => ({ x, y })); draw(); }
  function draw() {
    const g = map.getContext('2d'), { links, groupOf, count: groups } = neighbors.group(points, k);
    const color = i => YARN[groupOf[i] % YARN.length];
    const dot = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    dot('#8fbf7a', 0, 0, W, H);
    for (let y = 0; y < H; y++) { const x = 48 + Math.round(8 * Math.sin(y / 15) + 3 * Math.sin(y / 5)); dot('#dfe6b4', x - 2, y, 22, 1); dot('#66add0', x, y, 18 + Math.round(5 * Math.sin(y / 21 + 1)), 1); }
    for (let i = 0; i < 60; i++) dot('#7dae69', (i * 53) % W, (i * 37) % H, 2, 1);
    links.forEach(([a, b]) => {
      const p = points[a], q = points[b], n = Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) || 1;
      for (let i = 0; i <= n; i++) { const x = Math.round(p.x + (q.x - p.x) * i / n), y = Math.round(p.y + (q.y - p.y) * i / n + Math.sin(i / n * Math.PI) * 2); dot(cats.INK, x, y + 1, 1, 1); dot(color(a), x, y); }
    });
    points.forEach((p, i) => { dot(cats.INK, p.x - 2, p.y - 3, 5, 7); dot(cats.INK, p.x - 3, p.y - 2, 7, 5); dot(color(i), p.x - 2, p.y - 2, 5, 5); dot(cats.INK, p.x - 1, p.y - 1); dot(cats.INK, p.x, p.y); dot(cats.INK, p.x + 1, p.y + 1); });
    picks.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === k));
    add.disabled = points.length >= MAX;
    count.textContent = `${points.length} sites fall into ${groups} group${groups === 1 ? '' : 's'}.${points.length >= MAX ? ' The map is full.' : ''}`;
  }
  function save() {
    const { groupOf } = neighbors.group(points, k);
    const marks = points.map((p, i) => `<Placemark><name>Sample site ${i + 1}</name><description>Group ${groupOf[i] + 1}</description><Point><coordinates>${(AREA.west + p.x * AREA.perColumn).toFixed(5)},${(AREA.north - p.y * AREA.perRow).toFixed(5)},0</coordinates></Point></Placemark>`).join('');
    const url = URL.createObjectURL(new Blob([`<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Sample sites</name>${marks}</Document></kml>`], { type: 'application/vnd.google-earth.kml+xml' }));
    el('a', { href: url, download: 'sample-sites.kml' }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    count.textContent = 'Saved sample-sites.kml. It opens in Google Earth.';
  }
  const cat = actor.create({ coat: 'grey', pose: 'loaf', watches: true }); stage.append(cat.el);
  map.addEventListener('click', e => { const r = map.getBoundingClientRect(); drop((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); });
  restart();
});
