/* Okta: check each request against policy, and file a ticket every time. */
Portfolio.toys.register('cat-flap', root => {
  const { ui, actor, toys } = Portfolio, { el } = ui;
  const POLICY = [
    { text: 'The badge must be current.', allows: r => r.current },
    { text: 'The kitchen is for the Treats team only.', allows: r => r.wants !== 'kitchen' || r.team === 'Treats' },
    { text: 'The roof is for the Birdwatch team only.', allows: r => r.wants !== 'roof' || r.team === 'Birdwatch' },
    { text: 'Everyone else may use the sofa.', allows: () => true }
  ];
  const REQUESTS = [
    { name: 'Biscuit', coat: 'ginger', team: 'Treats', wants: 'kitchen', current: true },
    { name: 'Mochi', coat: 'siamese', team: 'Birdwatch', wants: 'kitchen', current: true },
    { name: 'Ink', coat: 'midnight', team: 'Birdwatch', wants: 'roof', current: true },
    { name: 'Domino', coat: 'tuxedo', team: 'Treats', wants: 'sofa', current: false },
    { name: 'Pebble', coat: 'grey', team: 'Naps', wants: 'sofa', current: true },
    { name: 'Patch', coat: 'calico', team: 'Naps', wants: 'roof', current: true }
  ];
  let index = 0, right = 0;

  const body = toys.frame(root, 'Mind the cat flap', 'Check each badge against the policy and decide who gets in.');
  const door = el('div', { class: 'flap__door', 'aria-hidden': 'true' }, el('span', { class: 'flap__hatch' }));
  const cat = actor.create({ collar: '#e0566f' });
  const stage = el('div', { class: 'toy__stage flap' }, door, cat.el);
  const badge = el('dl', { class: 'flap__badge' });
  const rules = el('ol', { class: 'flap__policy' }, POLICY.map(p => el('li', {}, p.text)));
  const yes = el('button', { class: 'button button--main', type: 'button', onclick: () => decide(true) }, 'Let in');
  const no = el('button', { class: 'button', type: 'button', onclick: () => decide(false) }, 'Turn away');
  const again = el('button', { class: 'button button--main', type: 'button', hidden: true, onclick: start }, 'Start a new shift');
  const note = el('p', { class: 'toy__note', 'aria-live': 'polite' });
  const log = el('ol', { class: 'flap__log', 'aria-label': 'Tickets filed' });
  body.before(stage);
  body.append(el('div', { class: 'flap__desk' }, badge, rules), el('div', { class: 'toy__row' }, yes, no, again), note, log);

  const enabled = on => { yes.disabled = no.disabled = !on; };
  const waitingSpot = () => Math.max(0, stage.clientWidth * .28 - cat.el.offsetWidth / 2);

  async function next() {
    const r = REQUESTS[index];
    badge.replaceChildren(...[['Name', r.name], ['Team', r.team], ['Wants', r.wants], ['Badge', r.current ? 'current' : 'expired']].flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
    cat.set({ coat: r.coat, collar: r.current ? '#e0566f' : '#8b8f9c', happy: false }); cat.el.style.left = `${-cat.el.offsetWidth}px`;
    await cat.walkTo(waitingSpot()); enabled(true);
  }
  async function decide(letIn) {
    enabled(false);
    const r = REQUESTS[index], broken = POLICY.find(p => !p.allows(r)), allowed = !broken, correct = letIn === allowed;
    if (correct) right++;
    note.textContent = correct ? (allowed ? `Correct. ${r.name} meets the policy.` : `Correct. ${broken.text}`) : (allowed ? `${r.name} met every rule, so the door opened anyway.` : `The door stayed shut. ${broken.text}`);
    log.append(el('li', {}, `${r.name}, ${r.wants}: ${allowed ? 'approved' : 'denied'}`));
    if (allowed) {
      door.classList.add('is-open');
      await cat.walkTo(stage.clientWidth * .8 - cat.el.offsetWidth / 2); cat.el.style.left = `${-cat.el.offsetWidth * 2}px`;
      door.classList.remove('is-open');
    } else { cat.set({ meow: true }); await ui.wait(500); cat.set({ meow: false }); await cat.walkTo(-cat.el.offsetWidth - 4); }
    if (++index < REQUESTS.length) return next();
    note.textContent = `Shift over. You got ${right} of ${REQUESTS.length} right, and all ${REQUESTS.length} tickets filed themselves.`;
    yes.hidden = no.hidden = true; again.hidden = false; badge.replaceChildren(el('dt', {}, 'Queue'), el('dd', {}, 'empty'));
  }
  function start() {
    const restarted = document.activeElement === again;
    index = right = 0; log.replaceChildren(); note.textContent = ''; yes.hidden = no.hidden = false; again.hidden = true; enabled(false);
    next().then(() => restarted && yes.focus({ preventScroll: true }));
  }
  start();
});
