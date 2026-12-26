/* Vallejo Project: match an organization's needs to grants. */
Portfolio.toys.register('grant-boxes', root => {
  const { ui, actor, toys } = Portfolio, { el } = ui;
  const NEEDS = ['youth', 'food', 'housing', 'arts', 'health', 'parks'];
  const GRANTS = [
    { name: 'Night Library Fund', for: ['youth', 'arts'] }, { name: 'Good Soup Grant', for: ['food', 'health'] },
    { name: 'Roof First', for: ['housing'] }, { name: 'Loud Paint Award', for: ['arts'] },
    { name: 'Green Mile Grant', for: ['parks', 'health', 'youth'] }, { name: 'Whole Block Fund', for: ['housing', 'food', 'health'] }
  ];
  const chosen = new Set(['youth', 'health']);
  /* shared needs divided by all needs on either side */
  const fit = grant => { const shared = grant.for.filter(n => chosen.has(n)).length; return shared / (new Set([...grant.for, ...chosen]).size || 1); };

  const body = toys.frame(root, 'Find the box that fits', 'Pick what a sample nonprofit needs. The grants are invented, the matching is real.');
  const chips = NEEDS.map(need => el('button', { class: 'button', type: 'button', onclick: () => { chosen.has(need) ? chosen.delete(need) : chosen.add(need); sort(); } }, need));
  const boxes = GRANTS.map(grant => ({ grant, score: el('span', { class: 'box__fit' }), node: null }));
  boxes.forEach(b => { b.node = el('li', { class: 'box' }, el('strong', {}, b.grant.name), el('span', {}, b.grant.for.join(', ')), b.score); });
  const list = el('ul', { class: 'boxes' }, boxes.map(b => b.node));
  const note = el('p', { class: 'toy__note', 'aria-live': 'polite' });
  const cat = actor.create({ coat: 'siamese', pose: 'peek', watches: true });
  body.append(el('div', { class: 'toy__row', role: 'group', 'aria-label': 'Needs' }, chips), list, note);

  function sort() {
    chips.forEach((c, i) => c.setAttribute('aria-pressed', chosen.has(NEEDS[i])));
    const ranked = [...boxes].sort((a, b) => fit(b.grant) - fit(a.grant)), best = ranked[0];
    ui.flip(boxes.map(b => b.node), () => {
      list.append(...ranked.map(b => b.node));
      boxes.forEach(b => { b.score.textContent = `${Math.round(fit(b.grant) * 100)}% fit`; b.node.classList.toggle('is-best', chosen.size > 0 && b === best); });
      if (chosen.size) best.node.append(cat.el); else cat.el.remove();
    });
    note.textContent = chosen.size ? `Best fit: ${best.grant.name}. The cat has moved in.` : 'Pick at least one need. The cat is waiting.';
  }
  sort();
});
