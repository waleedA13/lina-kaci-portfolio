/* PG&E: validate, correct, log, reset. */
Portfolio.toys.register('sheet-cleaner', root => {
  const { ui, actor, toys } = Portfolio, { el } = ui;
  const COLUMNS = ['Site', 'Latitude', 'Longitude', 'Audited'];
  const ROWS = [
    ['Cedar St', '37.871', '-122.272', '2026-06-12'],
    ['  oak ave', '37.804', '-122.271', '2026-06-15'],
    ['Mission Rd', '37,749', '-122.419', '2026-06-16'],
    ['Bay Farm', '37.735', '122.243', '2026-06-18'],
    ['Hill Ct', '37.892', '-122.264', '06/22/26'],
    ['Pier 9', '37.800', '-122.397', '2026-06-25']
  ];
  /* a rule returns the corrected value, or null when the cell is fine */
  const RULES = [
    { why: 'spaces and capitals', fix: v => { const f = v.trim().replace(/\s+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase()); return f === v ? null : f; } },
    { why: 'comma for a decimal point', fix: v => v.includes(',') ? v.replace(',', '.') : null },
    { why: 'missing minus sign', fix: v => Number(v) > 0 ? `-${v}` : null },
    { why: 'date format', fix: v => { const m = v.match(/^(\d\d)\/(\d\d)\/(\d\d)$/); return m ? `20${m[3]}-${m[1]}-${m[2]}` : null; } }
  ];

  const body = toys.frame(root, 'Clean the sheet', 'Six sample rows, four of them wrong. Send the cat in.');
  const tbody = el('tbody');
  const sheet = el('div', { class: 'sheet' }, el('table', {}, el('thead', {}, el('tr', {}, COLUMNS.map(c => el('th', { scope: 'col' }, c)))), tbody));
  const run = el('button', { class: 'button button--main', type: 'button', onclick: clean }, 'Clean it');
  const reset = el('button', { class: 'button', type: 'button', onclick: fill, disabled: true }, 'Reset the workbook');
  const log = el('ol', { class: 'sheet__log', 'aria-live': 'polite', 'aria-label': 'Correction log' });
  body.append(sheet, el('div', { class: 'toy__row sheet__controls' }, run, reset), log);
  const cat = actor.create({ coat: 'tuxedo' }); cat.el.hidden = true; sheet.append(cat.el);

  function fill() {
    tbody.replaceChildren(...ROWS.map(row => el('tr', {}, row.map(v => el('td', {}, el('span', {}, v))))));
    log.replaceChildren(el('li', {}, 'No corrections yet.'));
    run.disabled = false; reset.disabled = true;
  }
  async function clean() {
    run.disabled = true; log.replaceChildren();
    cat.el.hidden = false; cat.el.style.left = '0px';
    for (const [r, row] of ROWS.entries()) for (const [c, value] of row.entries()) {
      const fixed = RULES[c].fix(value);
      if (fixed === null) continue;
      const cell = tbody.rows[r].cells[c], old = cell.firstChild;
      const size = cat.el.getBoundingClientRect(), frame = sheet.getBoundingClientRect(), spot = cell.getBoundingClientRect();
      cat.el.style.top = `${spot.bottom - frame.top - size.height + 2}px`;
      const fromLeft = spot.left - frame.left > size.width * .7;
      const x = fromLeft ? spot.left - frame.left - size.width * .8 : Math.min(frame.width - size.width, spot.left - frame.left + old.offsetWidth + 8);
      await cat.walkTo(x, { arrive: 'swat' });
      cat.set({ flipped: !fromLeft });
      await ui.wait(260);
      if (!ui.reducedMotion()) old.animate([{ transform: 'none' }, { transform: 'translate(1.5rem, 9rem) rotate(50deg)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.5,0,.9,.6)' });
      await ui.wait(300);
      cell.replaceChildren(el('span', { class: 'is-fixed' }, fixed));
      log.append(el('li', {}, `Row ${r + 1}, ${COLUMNS[c].toLowerCase()}: `, el('del', {}, value.trim()), ` became `, el('ins', {}, fixed), ` (${RULES[c].why})`));
    }
    await ui.wait(250);
    cat.el.hidden = true; reset.disabled = false;
  }
  fill();
});
