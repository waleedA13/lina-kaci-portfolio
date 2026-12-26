/* Typing software: suggestions while you type, corrections when you press space. */
Portfolio.toys.register('keyboard-cat', root => {
  const { ui, actor, toys, typing } = Portfolio, { el } = ui;
  const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const DICTATION = 'teh cat sta on my kebyoard adn teh cat will not mvoe ';

  const body = toys.frame(root, 'Type with paws', 'Misspell something and press space. Or let a cat do the misspelling.');
  const text = el('textarea', { class: 'field typing__text', rows: 2, id: 'typing-text', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', oninput: onInput });
  const ideas = el('div', { class: 'toy__row typing__ideas', role: 'group', 'aria-label': 'Suggestions' });
  const keys = new Map(), board = el('div', { class: 'typing__board', 'aria-hidden': 'true' });
  KEYS.forEach(row => board.append(el('div', { class: 'typing__keys' }, [...row].map(ch => { const key = el('span', {}, ch); keys.set(ch, key); return key; }))));
  const space = el('span', { class: 'typing__space' }); keys.set(' ', space); board.append(el('div', { class: 'typing__keys' }, space));
  const cat = actor.create({ coat: 'midnight' }); board.append(cat.el);
  const help = el('button', { class: 'button button--main', type: 'button', onclick: dictate }, 'Let the cat type');
  const note = el('p', { class: 'toy__note', 'aria-live': 'polite' }, 'Nothing corrected yet.');
  body.append(el('label', { class: 'sr-only', for: 'typing-text' }, 'Text to correct'), text, ideas, board, el('div', { class: 'toy__row' }, help), note);

  const lastWord = value => (value.match(/[a-z]+$/i) || [''])[0];
  const press = ch => { const key = keys.get(ch.toLowerCase()); if (!key) return; key.classList.add('is-down'); setTimeout(() => key.classList.remove('is-down'), 130); };
  function suggest() {
    const word = lastWord(text.value), found = word ? typing.complete(word) : [];
    ideas.replaceChildren(...(found.length ? found.map(w => el('button', { class: 'button', type: 'button', onclick: () => { text.value = text.value.slice(0, -word.length) + w + ' '; text.focus(); suggest(); } }, w)) : [el('span', { class: 'toy__hint' }, 'Suggestions show up here as you type.')]));
  }
  /* fixes the word just before a trailing space; returns true if it changed */
  function correctLast() {
    const m = text.value.match(/([a-z]+)(\s)$/i); if (!m) return false;
    const fixed = typing.correct(m[1]); if (fixed === m[1]) return false;
    text.value = text.value.slice(0, -m[0].length) + fixed + m[2];
    note.replaceChildren('Corrected ', el('del', {}, m[1]), ' to ', el('strong', {}, fixed), '.');
    return true;
  }
  function onInput(event) {
    const atEnd = text.selectionStart === text.value.length;
    if (event.data) press(event.data.slice(-1));
    if (atEnd && event.inputType !== 'deleteContentBackward') correctLast();
    suggest();
  }
  async function dictate() {
    help.disabled = true; text.readOnly = true; text.value = ''; let fixes = 0;
    for (const ch of DICTATION) {
      const key = keys.get(ch), b = board.getBoundingClientRect(), k = key.getBoundingClientRect(), size = cat.el.getBoundingClientRect();
      const x = k.left - b.left + k.width / 2 - size.width / 2, y = k.top - b.top + k.height * .6 - size.height;
      cat.set({ pose: 'jump', flipped: x < (parseFloat(cat.el.style.left) || 0) });
      cat.el.style.left = `${x}px`; cat.el.style.top = `${y}px`;
      await ui.wait(95); press(ch); text.value += ch; if (ch === ' ' && correctLast()) { fixes++; cat.set({ pose: 'sit' }); await ui.wait(330); } else await ui.wait(25);
      suggest();
    }
    cat.set({ pose: 'sit', flipped: false }); cat.el.style.left = cat.el.style.top = '';
    note.textContent = `The cat made ${fixes} typos. All ${fixes} were caught.`;
    help.disabled = false; text.readOnly = false;
  }
  suggest();
});
