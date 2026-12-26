/* Wiring only: finds the elements and hands them to the modules. */
(() => {
  const { actor, climber, furniture, preferences, toys, ui, windowScene } = Portfolio;
  const one = selector => document.querySelector(selector);

  preferences.mount({ lightsButton: one('#lights'), quickButtons: [...document.querySelectorAll('[data-quick]')] });
  windowScene.mount(one('.window__view'));
  furniture.mountAll();
  toys.mountAll();

  const WINDOW_CATS = [['tuxedo', 'sit'], ['ginger', 'loaf'], ['siamese', 'sit'], ['midnight', 'sit'], ['grey', 'sit']];
  WINDOW_CATS.forEach(([coat, pose]) => one('.window__cats').append(actor.petButton(`Pet the ${coat} cat`, { coat, pose, watches: true }).button));

  const sleeper = actor.petButton('Wake the cat asleep on the books', { coat: 'ginger', pose: 'sleep' }, async cat => {
    if (cat.pose !== 'sleep') return;
    cat.set({ pose: 'sit' }); await actor.pet(cat); cat.set({ pose: 'sleep' });
  });
  one('.books').append(sleeper.button);

  const copyMail = one('#copy-mail');
  copyMail.addEventListener('click', () => ui.copyText(copyMail.dataset.mail, copyMail));

  const links = [...document.querySelectorAll('.bar__links a')];
  const sections = links.map(a => one(a.hash));
  const mark = () => {
    const here = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .5).pop();
    links.forEach((a, i) => a.toggleAttribute('aria-current', false) || (sections[i] === here && a.setAttribute('aria-current', 'true')));
  };
  addEventListener('scroll', mark, { passive: true }); mark();

  climber.mount({ laserButton: one('#laser') });
})();
