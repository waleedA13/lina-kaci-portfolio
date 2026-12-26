/* Things that hang under a perch on wide screens. */
Portfolio.furniture = (() => {
  const { cats, ui } = Portfolio;
  const W = 86, H = 46, INK = '#1b2545';
  const box = (g, x, y, w, h, fill) => { g.fillStyle = INK; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2); };
  const disc = (g, cx, cy, r, fill) => { g.fillStyle = fill; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * .8)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };

  const pieces = {
    pompom(g) {
      g.fillStyle = INK; g.fillRect(14, 0, 1, 22); disc(g, 14, 26, 5, INK); disc(g, 14, 26, 4, '#fdb515');
      g.fillStyle = '#ffd772'; g.fillRect(12, 23, 2, 2); g.fillStyle = '#c98706'; g.fillRect(15, 28, 2, 1);
      g.fillStyle = INK; g.fillRect(71, 0, 1, 13);
      disc(g, 71, 17, 4, INK); disc(g, 71, 17, 3, '#98a3b8'); g.fillStyle = INK; g.fillRect(70, 21, 1, 8); g.fillRect(71, 28, 3, 1);
      g.fillStyle = '#f08fa0'; g.fillRect(68, 14, 2, 2); g.fillRect(73, 14, 2, 2);
    },
    cubby(g) {
      box(g, 10, -1, 66, 44, '#2f6ea5'); g.fillStyle = '#22537f'; g.fillRect(11, 37, 64, 5); g.fillStyle = '#4b8cc4'; g.fillRect(11, 0, 64, 2);
      disc(g, 43, 21, 15, INK); disc(g, 43, 21, 14, '#101834');
      g.fillStyle = '#ffd23f'; g.fillRect(36, 19, 4, 4); g.fillRect(46, 19, 4, 4); g.fillStyle = '#101834'; g.fillRect(38, 19, 1, 4); g.fillRect(48, 19, 1, 4);
    },
    hammock(g) {
      g.fillStyle = INK; for (let i = 0; i < 24; i++) { g.fillRect(6 + Math.floor(i / 3), i, 1, 1); g.fillRect(79 - Math.floor(i / 3), i, 1, 1); }
      cats.stamp(g, 'sleep', 0, 'grey', 25, 3);
      for (let x = 13; x <= 72; x++) { const d = Math.round(9 * (1 - ((x - 42.5) / 30) ** 2)); g.fillStyle = INK; g.fillRect(x, 22 + d, 1, 7); g.fillStyle = x % 8 < 4 ? '#e0566f' : '#f6d9c6'; g.fillRect(x, 23 + d, 1, 5); }
    },
    brace(g) {
      for (let i = 0; i < 30; i++) { const x = 8 + i; g.fillStyle = INK; g.fillRect(x, i, 6, 1); g.fillStyle = i % 4 === 3 ? '#b98a4e' : '#d9ae74'; g.fillRect(x + 1, i, 4, 1); }
      g.fillStyle = INK; g.fillRect(70, 0, 1, 16); box(g, 65, 15, 12, 7, '#e0566f'); g.fillStyle = INK; g.fillRect(67, 17, 1, 1);
      g.fillStyle = INK; g.fillRect(77, 14, 1, 9); g.fillRect(78, 13, 1, 3); g.fillRect(78, 21, 1, 3);
    }
  };
  function mountAll() {
    document.querySelectorAll('.perch[data-furniture]').forEach(perch => {
      const canvas = ui.el('canvas', { class: 'perch__extra', width: W, height: H, 'aria-hidden': 'true' });
      pieces[perch.dataset.furniture]?.(canvas.getContext('2d')); perch.append(canvas);
    });
  }
  return { mountAll };
})();
