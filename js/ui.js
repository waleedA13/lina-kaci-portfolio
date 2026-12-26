/* Small helpers with no knowledge of cats, toys or page content. */
window.Portfolio = window.Portfolio || {};
Portfolio.ui = (() => {
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => motionQuery.matches;

  /* el('button', { class: 'button', onclick: fn }, 'Label', childNode) */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === false) continue;
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key === 'style') node.style.cssText = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat().filter(child => child !== null && child !== undefined));
    return node;
  }

  /* runs step(0..1) every frame, resolves at the end */
  function tween(ms, step, ease = k => k) {
    if (reducedMotion() || document.hidden) { step(1); return Promise.resolve(); }
    return new Promise(done => {
      const start = performance.now();
      const frame = now => {
        const k = Math.min(1, Math.max(0, (now - start) / ms));
        step(ease(k));
        k < 1 ? requestAnimationFrame(frame) : done();
      };
      requestAnimationFrame(frame);
    });
  }

  const wait = ms => new Promise(done => setTimeout(done, reducedMotion() ? 0 : ms));

  /* size in CSS pixels of a length token such as --px, for a given element */
  function tokenPx(name, node = document.documentElement) {
    const rem = parseFloat(getComputedStyle(node).getPropertyValue(name));
    return rem * parseFloat(getComputedStyle(document.documentElement).fontSize);
  }

  async function copyText(text, button) {
    const label = button.textContent;
    let copied = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const area = el('textarea', { style: 'position:fixed;opacity:0' }); area.value = text;
      document.body.append(area); area.select(); copied = document.execCommand('copy'); area.remove(); button.focus();
    }
    button.textContent = copied ? 'Copied' : 'Press Ctrl+C to copy';
    setTimeout(() => { button.textContent = label; }, 1600);
  }

  const shuffle = list => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };

  /* animates elements from where they were to where change() puts them */
  function flip(nodes, change) {
    const before = nodes.map(n => n.getBoundingClientRect());
    change();
    if (reducedMotion()) return;
    nodes.forEach((n, i) => {
      const now = n.getBoundingClientRect(), dx = before[i].left - now.left, dy = before[i].top - now.top;
      if (dx || dy) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    });
  }

  return { el, tween, wait, tokenPx, copyText, shuffle, flip, reducedMotion };
})();

/* Toys register here and are mounted by main.js; they never call each other. */
Portfolio.toys = (() => {
  const mounts = new Map();
  const { el } = Portfolio.ui;
  /* title, one line of instructions, and an empty body to fill */
  function frame(root, title, hint) {
    const body = el('div', { class: 'toy__body' });
    root.append(el('div', { class: 'toy__head' }, el('h4', { class: 'toy__title' }, title), el('p', { class: 'toy__hint' }, hint)), body);
    return body;
  }
  return {
    frame,
    register: (name, mount) => mounts.set(name, mount),
    mountAll: () => document.querySelectorAll('[data-toy]').forEach(root => mounts.get(root.dataset.toy)?.(root))
  };
})();
