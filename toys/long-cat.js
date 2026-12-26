/* URL shortener: a long address is a long cat. */
Portfolio.toys.register('long-cat', root => {
  const { ui, actor, toys } = Portfolio, { el } = ui;
  const HOST = 'meow.example/', ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789', CODE_LENGTH = 5, KEEP = 4;
  const SAMPLE = 'https://en.wikipedia.org/wiki/Cat_communication?useskin=vector#Vocalizations';
  const codes = new Map(); /* address to code */

  const body = toys.frame(root, 'Shorten the cat', 'The longer the address, the longer the cat.');
  const cat = actor.create({ coat: 'ginger', pose: 'stand', long: 0 });
  const stage = el('div', { class: 'toy__stage long' }, cat.el);
  const input = el('input', { class: 'field', type: 'url', id: 'long-url', value: SAMPLE, autocomplete: 'off', spellcheck: 'false', oninput: () => stretch() });
  const go = el('button', { class: 'button button--main', type: 'submit' }, 'Shorten');
  const note = el('p', { class: 'toy__note', 'aria-live': 'polite' });
  const list = el('ul', { class: 'long__list', 'aria-label': 'Short links' });
  body.before(stage);
  body.append(el('form', { class: 'long__form', novalidate: true, onsubmit: shorten }, el('label', { class: 'sr-only', for: 'long-url' }, 'Address to shorten'), input, go), note, list);

  const room = () => Math.max(0, Math.floor((stage.clientWidth - 24) / ui.tokenPx('--px', stage)) - 36);
  const lengthFor = text => Math.min(room(), Math.round(text.length * 1.6));
  const stretch = () => cat.set({ long: lengthFor(input.value), happy: false });
  const makeCode = () => { let code; do code = Array.from({ length: CODE_LENGTH }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join(''); while ([...codes.values()].includes(code)); return code; };
  const parse = text => { try { const url = new URL(text.trim()); return /^https?:$/.test(url.protocol) ? url.href : null; } catch { return null; } };

  async function shorten(event) {
    event.preventDefault();
    const address = parse(input.value);
    if (!address) { note.textContent = 'That is not a full web address. Start it with https://'; input.focus(); return; }
    const known = codes.has(address), code = known ? codes.get(address) : makeCode();
    codes.set(address, code); go.disabled = true;
    const from = lengthFor(input.value);
    await ui.tween(600, k => cat.set({ long: from * (1 - k) }), k => k < .3 ? -k * .25 : 1 - ((1 - k) / .7) ** 3 * 1.075);
    cat.set({ long: 0, happy: true }); go.disabled = false;
    const saved = address.length - HOST.length - CODE_LENGTH;
    note.textContent = known ? 'That address already has a code, so you get the same one back.' : saved > 0 ? `${saved} characters shorter.` : 'That one was already short.';
    if (known) return;
    const copy = el('button', { class: 'button', type: 'button', 'aria-label': `Copy ${HOST}${code}`, onclick: () => ui.copyText(HOST + code, copy) }, 'Copy');
    list.prepend(el('li', {}, el('span', {}, el('a', { href: address, target: '_blank', rel: 'noopener noreferrer' }, HOST + code), el('small', {}, address)), copy));
    while (list.children.length > KEEP) list.lastChild.remove();
  }
  new ResizeObserver(() => { if (!cat.el.isConnected || go.disabled || list.children.length) return; stretch(); }).observe(stage);
  stretch();
});
