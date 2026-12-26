/* Skills: every item can be knocked off, and says where it was used. */
Portfolio.toys.register('skill-shelf', root => {
  const { ui, actor } = Portfolio, { el } = ui;
  const PAINTS = [['#ee8393', '#1b2545'], ['#fdb515', '#1b2545'], ['#22537f', '#ffffff'], ['#9fd3a8', '#1b2545'], ['#f6ead6', '#1b2545'], ['#5f3f8f', '#ffffff']];
  /* where each skill shows up in Lina's resume; the rest are simply listed there */
  const USED = {
    'Python': 'the URL shortener, the Scheme interpreter and the typing software', 'JavaScript': 'the spreadsheet cleaner at PG&E', 'TypeScript': 'the map pipeline at PG&E',
    'Scheme': 'the interpreter Lina wrote for it', 'Flask': 'the URL shortener', 'HTML/CSS': 'the URL shortener', 'Power Automate': 'the map pipeline at PG&E', 'Excel': 'the PG&E datasets, and pivot tables at Genesys Works'
  };
  const items = [...root.querySelectorAll('.shelf li')];
  const note = el('p', { class: 'shelf__note', 'aria-live': 'polite' }, 'Pick something. The cat will handle it.');
  const reset = el('button', { class: 'button', type: 'button', hidden: true, onclick: putBack }, 'Put everything back');
  const floor = el('div', { class: 'shelf__floor' });
  const cat = actor.create({ coat: 'ginger' }); cat.el.style.left = '0px';
  root.append(cat.el, floor, el('div', { class: 'shelf__foot' }, note, reset));
  let busy = false;

  const buttons = items.map((item, i) => {
    const name = item.textContent.trim(), [paint, ink] = PAINTS[i % PAINTS.length];
    const button = el('button', { class: 'jar', type: 'button', style: `--paint:${paint};--ink:${ink}`, onclick: () => knock(button, name) }, name);
    item.replaceChildren(button); return button;
  });
  const standBy = item => {
    const plank = parseFloat(getComputedStyle(item).paddingBottom);
    cat.el.style.top = `${item.getBoundingClientRect().bottom - plank - root.getBoundingClientRect().top - cat.el.offsetHeight + 4}px`;
  };
  function fall(button) {
    const drop = floor.getBoundingClientRect().top - button.getBoundingClientRect().bottom + 4, lean = Math.round(Math.random() * 24 - 12), slide = Math.round(Math.random() * 30 - 5);
    button.classList.add('is-down');
    const end = `translate(${slide}px, ${drop}px) rotate(${lean}deg)`;
    button.style.transform = end;
    if (!ui.reducedMotion()) button.animate([{ transform: 'none', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${slide * .7}px, ${drop}px) rotate(${lean * 3}deg)`, offset: .65, easing: 'ease-out' }, { transform: `translate(${slide * .85}px, ${drop - 18}px) rotate(${lean * 2}deg)`, offset: .82, easing: 'ease-in' }, { transform: end }], { duration: 420 + drop * .4 });
  }
  async function knock(button, name) {
    if (button.classList.contains('is-down')) return;
    note.textContent = USED[name] ? `${name}: used for ${USED[name]}.` : `${name}: in Lina's toolkit.`;
    reset.hidden = false;
    if (busy) return fall(button);
    busy = true;
    const r = root.getBoundingClientRect(), b = button.getBoundingClientRect(), w = cat.el.offsetWidth;
    standBy(button.parentNode);
    const fromLeft = b.left - r.left > w * .6, x = fromLeft ? b.left - r.left - w * .82 : b.right - r.left - w * .18;
    await cat.walkTo(Math.max(-w * .2, Math.min(x, r.width - w)), { speed: 620, arrive: 'swat' });
    cat.set({ flipped: !fromLeft }); await ui.wait(170); 
    if (!button.classList.contains('is-down')) fall(button);
    await ui.wait(240);
    /* sit in the gap, so no other label is covered */
    await cat.walkTo(Math.max(-w * .1, Math.min(b.left - r.left + b.width / 2 - w * .47, r.width - w)), { speed: 420 });
    cat.set({ flipped: false }); busy = false;
  }
  function putBack() {
    buttons.forEach(b => { b.classList.remove('is-down'); b.style.transform = ''; });
    note.textContent = 'All back. For now.'; reset.hidden = true; buttons[0].focus({ preventScroll: true });
  }
  const rest = () => { if (!busy) { standBy(items[0]); cat.el.style.left = `${Math.max(0, root.clientWidth - cat.el.offsetWidth)}px`; } };
  new ResizeObserver(rest).observe(root); rest();
});
