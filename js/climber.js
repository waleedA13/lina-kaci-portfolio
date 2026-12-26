/* The site's cat. She sits on the perch of whatever you are reading,
   leaps when you scroll on, and leaves the tree to chase the laser. */
Portfolio.climber = (() => {
  const { actor, ui, cats } = Portfolio;

  function mount({ laserButton }) {
    const stops = [...document.querySelectorAll('[data-perch]')];
    const cat = actor.create({ coat: 'calico', watches: true });
    const says = ui.el('p', { class: 'climber__says' });
    const hit = ui.el('button', { class: 'climber__hit', type: 'button', 'aria-label': 'Pet Lambda the calico cat' });
    const box = ui.el('div', { class: 'climber' }, cat.el, hit, says);
    document.body.append(box);

    const at = { x: 0, y: 0 };
    let current = null, busy = false, chase = null;
    const place = (x, y) => { at.x = x; at.y = y; box.style.transform = `translate(${x}px,${y}px)`; };
    const seat = stop => {
      const r = stop.getBoundingClientRect(), px = ui.tokenPx('--px');
      const offset = stop.dataset.perch === 'sill' ? parseFloat(getComputedStyle(stop).paddingLeft) : px * 2;
      return { x: r.left + scrollX + offset, y: r.top + scrollY - (cats.FLOOR + 1) * px };
    };
    const wanted = () => {
      const line = innerHeight * .62;
      return stops.filter(s => s.offsetParent && s.getBoundingClientRect().top < line).pop() || stops[0];
    };

    async function leap(to) {
      const from = { ...at };
      cat.set({ pose: 'jump', flipped: to.x < from.x - 4 });
      says.hidden = true;
      const lift = Math.min(120, 40 + Math.abs(to.y - from.y) * .12);
      await ui.tween(Math.min(720, 380 + Math.abs(to.y - from.y) * .25), k => {
        if (chase) return;
        place(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * lift);
      }, k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
    }
    async function update() {
      if (busy || chase || document.documentElement.classList.contains('is-quick')) return;
      const next = wanted();
      if (next === current) return;
      busy = true;
      await leap(seat(next));
      current = next; busy = false;
      if (chase) return;
      settle();
      update();
    }
    function settle() {
      if (!current) return;
      const s = seat(current);
      place(s.x, s.y);
      cat.set({ pose: 'sit', flipped: false });
      box.classList.toggle('on-tree', current.dataset.perch !== 'sill');
      says.textContent = current.dataset.says || '';
      says.hidden = !says.textContent;
    }

    hit.addEventListener('click', () => actor.pet(cat));
    addEventListener('scroll', update, { passive: true });
    /* toys grow and fonts load, so keep her feet on the perch */
    new ResizeObserver(() => { if (!busy && !chase) settle(); }).observe(document.body);
    current = wanted(); settle();

    /* laser */
    const dot = ui.el('div', { class: 'laser', hidden: true, 'aria-hidden': 'true' });
    document.body.append(dot);
    const aim = { x: innerWidth / 2, y: innerHeight / 2 };
    const track = e => { aim.x = e.clientX; aim.y = e.clientY; dot.style.transform = `translate(${aim.x}px,${aim.y}px)`; };
    function hunt(now) {
      if (!chase) return;
      const dt = Math.min(.05, (now - chase.last) / 1000); chase.last = now;
      const r = cat.el.getBoundingClientRect();
      const gx = aim.x + scrollX - r.width / 2, gy = aim.y + scrollY - r.height * .55;
      const dx = gx - at.x, dy = gy - at.y, d = Math.hypot(dx, dy);
      if (d > r.width * .45) {
        const step = Math.min(d, (200 + d * 2.2) * dt);
        place(at.x + dx / d * step, at.y + dy / d * step);
        const pose = d > 320 ? 'jump' : 'walk';
        cat.set({ pose, flipped: dx < 0 });
      } else if (cat.pose !== 'swat') cat.set({ pose: 'swat', flipped: dx < 0 });
      requestAnimationFrame(hunt);
    }
    function setLaser(on) {
      laserButton.setAttribute('aria-pressed', on);
      document.documentElement.classList.toggle('is-chasing', on);
      dot.hidden = !on;
      if (on) { says.hidden = true; chase = { last: performance.now() }; addEventListener('pointermove', track); requestAnimationFrame(hunt); }
      else { chase = null; removeEventListener('pointermove', track); current = null; update(); }
    }
    laserButton.addEventListener('click', e => { track(e); setLaser(!chase); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && chase) setLaser(false); });
  }
  return { mount };
})();
