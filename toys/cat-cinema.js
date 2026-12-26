/* Okta film: a small cinema. The screen only states what the resume states. */
Portfolio.toys.register('cat-cinema', root => {
  const { ui, actor, toys } = Portfolio, { el } = ui;
  const CARDS = ['3', '2', '1', 'Okta Security Awareness Film', 'With Lina Kaci as a student voice', 'Why cybersecurity matters, and the careers in it', 'Made for Oktane 2025, before 5,000+ industry professionals'];
  const AUDIENCE = ['ginger', 'midnight', 'grey', 'siamese', 'tuxedo'];

  const body = toys.frame(root, 'Take a seat', 'The title cards, not the film itself. The audience is easily distracted.');
  const screen = el('p', { class: 'cinema__screen', 'aria-live': 'polite' });
  const seats = AUDIENCE.map(coat => actor.create({ coat, back: true }));
  const stage = el('div', { class: 'toy__stage cinema' }, screen, el('span', { class: 'cinema__curtain' }), el('span', { class: 'cinema__curtain' }), el('div', { class: 'cinema__seats' }, seats.map(s => s.el)));
  const play = el('button', { class: 'button button--main', type: 'button', onclick: show }, 'Start the show');
  const rustle = el('button', { class: 'button', type: 'button', onclick: distract }, 'Rustle a treat bag');
  body.before(stage); body.append(el('div', { class: 'toy__row' }, play, rustle));

  async function show() {
    play.disabled = true; screen.textContent = ''; stage.classList.add('is-open'); await ui.wait(700);
    for (const card of CARDS) { screen.textContent = card; screen.classList.toggle('is-count', card.length === 1); await new Promise(r => setTimeout(r, card.length === 1 ? 650 : 2600)); }
    screen.textContent = ''; stage.classList.remove('is-open'); await ui.wait(500); play.disabled = false; play.textContent = 'Play it again';
  }
  async function distract() {
    rustle.disabled = true;
    for (const s of ui.shuffle(seats)) { s.set({ back: false }); await ui.wait(90); }
    await new Promise(r => setTimeout(r, 1500));
    for (const s of ui.shuffle(seats)) { s.set({ back: true }); await ui.wait(160); }
    rustle.disabled = false;
  }
});
