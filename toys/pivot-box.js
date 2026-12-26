/* Genesys Works: a pivot table, with a toy box for data. */
Portfolio.toys.register('pivot-box', root => {
  const { ui, toys, cats } = Portfolio, { el } = ui;
  const COLORS = { red: '#e0566f', gold: '#fdb515', blue: '#4b8cc4' };
  const FIELDS = { toy: ['mouse', 'yarn', 'fish'], color: ['red', 'gold', 'blue'], room: ['sofa', 'hall', 'bath'] };
  const DATA = ['mouse red sofa', 'mouse blue sofa', 'mouse gold hall', 'mouse red bath', 'mouse blue sofa', 'yarn gold sofa', 'yarn gold hall', 'yarn red sofa', 'yarn blue bath', 'fish blue bath', 'fish blue bath', 'fish gold hall', 'fish red sofa', 'fish gold bath']
    .map(line => { const [toy, color, room] = line.split(' '); return { toy, color, room }; });
  const SHAPES = {
    mouse: ['.........#.', '.##......#.', '.#ooooo..#.', '#oooooooo#.', '#okoooooo#.', 'pooooooo#..', '.#######...'],
    yarn: ['..####.....', '.#oooo#....', '#ookkoo#...', '#okooko#...', '#ookkoo###.', '.#oooo#...#', '..####..##.'],
    fish: ['....###....', '..##ooo##.#', '.#ooooooo##', '#okoooooooo', '.#ooooooo##', '..##ooo##.#', '....###....']
  };
  const icon = item => {
    const c = el('canvas', { class: 'pivot__toy', width: 11, height: 7, 'aria-hidden': 'true' }), g = c.getContext('2d');
    SHAPES[item.toy].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === 'o' ? COLORS[item.color] : ch === 'p' ? '#f08fa0' : cats.INK; g.fillRect(x, y, 1, 1); }));
    return c;
  };
  const items = DATA.map(item => ({ ...item, node: icon(item) }));

  const body = toys.frame(root, 'Pivot the toy box', `${DATA.length} toys found under the furniture. Choose what goes down and what goes across.`);
  const table = el('table', { class: 'pivot' });
  const pick = (label, value) => {
    const select = el('select', { class: 'field', onchange: () => { const other = select === rows ? columns : rows; if (other.value === select.value) other.value = Object.keys(FIELDS).find(f => f !== select.value); build(); } }, Object.keys(FIELDS).map(f => el('option', { value: f }, f)));
    select.value = value; return select;
  };
  const rows = pick('Rows', 'toy'), columns = pick('Columns', 'room');
  body.append(el('div', { class: 'pivot__pick' }, el('label', {}, 'Rows', rows), el('label', {}, 'Columns', columns)), el('div', { 'aria-live': 'polite' }, table));

  function layout() {
    const R = FIELDS[rows.value], C = FIELDS[columns.value], where = (r, c) => items.filter(i => (!r || i[rows.value] === r) && (!c || i[columns.value] === c));
    table.replaceChildren(
      el('caption', { class: 'sr-only' }, `Toys by ${rows.value} and ${columns.value}`),
      el('thead', {}, el('tr', {}, el('td'), C.map(c => el('th', { scope: 'col' }, c)), el('th', { scope: 'col' }, 'total'))),
      el('tbody', {}, R.map(r => el('tr', {}, el('th', { scope: 'row' }, r), C.map(c => { const hit = where(r, c); return el('td', {}, el('b', {}, String(hit.length)), el('span', { class: 'pivot__pile' }, hit.map(i => i.node))); }), el('td', { class: 'pivot__total' }, String(where(r).length))))),
      el('tfoot', {}, el('tr', {}, el('th', { scope: 'row' }, 'total'), C.map(c => el('td', { class: 'pivot__total' }, String(where(null, c).length))), el('td', { class: 'pivot__total' }, String(items.length)))));
  }
  const build = () => ui.flip(items.map(i => i.node), layout);
  layout();
});
