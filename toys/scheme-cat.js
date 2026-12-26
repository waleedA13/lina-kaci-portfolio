/* Scheme interpreter: a prompt wired to js/lib/scheme.js. */
Portfolio.toys.register('scheme-cat', root => {
  const { ui, actor, toys, scheme } = Portfolio, { el } = ui;
  const EXAMPLES = ['(define (square x) (* x x))', "(map square '(1 2 3 4))", '(define add (lambda (n) (lambda (x) (+ x n))))', '((add 3) 39)', '(meow 3)'];
  const CROWD = ['tuxedo', 'ginger', 'grey', 'siamese', 'midnight'];

  const body = toys.frame(root, 'Talk to the interpreter', 'This one runs in your browser as JavaScript. Lina\'s is in Python. Press the examples in order, or write your own.');
  const crowd = el('div', { class: 'scheme__crowd', 'aria-hidden': 'true' });
  const sitter = actor.create({ coat: 'calico', watches: true });
  const out = el('div', { class: 'scheme__out', role: 'log', 'aria-label': 'Interpreter output', tabindex: '0' });
  const input = el('input', { class: 'scheme__in', id: 'scheme-in', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '(+ 1 2)' });
  const engine = scheme.create({ onMeow });
  body.append(crowd,
    el('div', { class: 'scheme' }, out, el('form', { class: 'scheme__line', onsubmit: e => { e.preventDefault(); evaluate(input.value); input.value = ''; } }, el('label', { for: 'scheme-in' }, 'scm>'), input, el('button', { class: 'button button--main', type: 'submit' }, 'Run'))),
    el('div', { class: 'scheme__examples' }, EXAMPLES.map(code => el('button', { class: 'button', type: 'button', onclick: () => evaluate(code) }, code))));
  crowd.append(sitter.el);

  function onMeow(n) {
    crowd.replaceChildren(sitter.el);
    CROWD.slice(0, Math.min(CROWD.length, n)).forEach((coat, i) => setTimeout(() => { const cat = actor.create({ coat, meow: true }); crowd.append(cat.el); setTimeout(() => cat.set({ meow: false }), 700); }, ui.reducedMotion() ? 0 : i * 130));
  }
  function evaluate(code) {
    if (!code.trim()) return;
    out.append(el('p', {}, `scm> ${code}`));
    try { engine.run(code).forEach(v => out.append(el('p', { class: 'scheme__value' }, v))); sitter.set({ pose: 'sit' }); sitter.happy(900); }
    catch (error) {
      if (!(error instanceof scheme.SchemeError)) throw error;
      out.append(el('p', { class: 'scheme__error' }, `Error: ${error.message}`)); sitter.set({ pose: 'swat' }); setTimeout(() => sitter.set({ pose: 'sit' }), 1100);
    }
    while (out.children.length > 60) out.firstChild.remove();
    out.scrollTop = out.scrollHeight;
  }
  out.append(el('p', { class: 'scheme__value' }, 'Ready.'));
});
