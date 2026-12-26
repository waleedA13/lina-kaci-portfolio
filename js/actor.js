/* A cat on the page: one canvas plus its pose. One shared clock redraws
   only the cats that are on screen. */
Portfolio.actor = (() => {
  const { cats, ui } = Portfolio;
  const FPS = 12;
  const pointer = { x: 0, y: 0, seen: false };
  const byCanvas = new Map();

  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });

  const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
    const actor = byCanvas.get(entry.target);
    if (actor) { actor.visible = entry.isIntersecting; if (actor.visible) actor.render(); }
  }), { rootMargin: '80px' });

  function create({ coat = 'calico', pose = 'sit', watches = false, ...options } = {}) {
    const canvas = ui.el('canvas', { class: 'cat', width: cats.W, height: cats.H, 'aria-hidden': 'true' });
    const state = { coat, pose, options, flipped: false };
    const seed = Math.random() * 40;

    const actor = {
      el: canvas, visible: true,
      set(change) {
        const { pose: p = state.pose, coat: c = state.coat, flipped = state.flipped, ...rest } = change;
        Object.assign(state, { pose: p, coat: c, flipped }); Object.assign(state.options, rest);
        canvas.classList.toggle('is-flipped', flipped);
        actor.render();
        return actor;
      },
      get pose() { return state.pose; },
      render(now = performance.now()) {
        const t = ui.reducedMotion() ? 0 : now / 1000 + seed;
        const drawn = { ...state.options, blink: !ui.reducedMotion() && t % 4.3 < 0.16 };
        if (watches && pointer.seen) {
          const box = canvas.getBoundingClientRect();
          const dx = pointer.x - (box.left + box.width / 2), dy = pointer.y - (box.top + box.height * .35);
          drawn.look = [Math.abs(dx) < 24 ? 0 : Math.sign(dx) * (state.flipped ? -1 : 1), Math.abs(dy) < 40 ? 0 : Math.sign(dy)];
        }
        cats.draw(canvas, state.pose, t, state.coat, drawn);
        canvas.style.setProperty('--cols', canvas.width);
      },
      /* move along x inside a positioned parent, walking */
      async walkTo(x, { speed = 260, arrive = 'sit' } = {}) {
        const from = parseFloat(canvas.style.left) || 0, distance = Math.abs(x - from);
        if (distance > 2) {
          actor.set({ pose: 'walk', flipped: x < from });
          await ui.tween(distance / speed * 1000, k => { canvas.style.left = `${from + (x - from) * k}px`; });
        }
        canvas.style.left = `${x}px`;
        actor.set({ pose: arrive });
      },
      async happy(ms = 1400) { actor.set({ happy: true }); await new Promise(r => setTimeout(r, ms)); actor.set({ happy: false }); },
      remove() { watcher.unobserve(canvas); byCanvas.delete(canvas); canvas.remove(); }
    };
    byCanvas.set(canvas, actor); watcher.observe(canvas); actor.render();
    return actor;
  }

  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  function heart(x, y) {
    const c = ui.el('canvas', { class: 'heart', width: 7, height: 6, 'aria-hidden': 'true', style: `left:${x + scrollX}px;top:${y + scrollY}px` });
    const g = c.getContext('2d'); g.fillStyle = '#e8415f';
    HEART.forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && g.fillRect(i, j, 1, 1)));
    document.body.append(c);
    if (ui.reducedMotion()) return void setTimeout(() => c.remove(), 900);
    c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.random() * 30 - 15}px,-3.5rem)`, opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => c.remove();
  }
  function pet(actor) {
    const box = actor.el.getBoundingClientRect();
    for (let i = 0; i < 3; i++) setTimeout(() => heart(box.left + box.width * (.25 + Math.random() * .4), box.top), i * 140);
    return actor.happy();
  }
  /* a cat inside a button, so it can be petted by mouse, touch or keyboard */
  function petButton(label, options, onPet) {
    const actor = create(options);
    const button = ui.el('button', { class: 'pet', type: 'button', 'aria-label': label, onclick: () => onPet ? onPet(actor) : pet(actor) }, actor.el);
    return { button, actor };
  }

  let last = 0;
  const clock = now => {
    requestAnimationFrame(clock);
    if (now - last < 1000 / FPS || ui.reducedMotion()) return;
    last = now;
    byCanvas.forEach(actor => actor.visible && actor.render(now));
  };
  requestAnimationFrame(clock);

  return { create, pet, petButton };
})();
