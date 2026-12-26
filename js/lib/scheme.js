/* A small Scheme: reader, evaluator, closures. No page access. */
window.Portfolio = window.Portfolio || {};
Portfolio.scheme = (() => {
  const MAX_STEPS = 200000, MAX_DEPTH = 800;
  class SchemeError extends Error {}
  class Sym { constructor(name) { this.name = name; } }
  class Pair { constructor(first, rest) { this.first = first; this.rest = rest; } }
  const NIL = { nil: true };
  const table = new Map();
  const sym = name => { if (!table.has(name)) table.set(name, new Sym(name)); return table.get(name); };
  const fail = message => { throw new SchemeError(message); };
  const toList = items => items.reduceRight((rest, first) => new Pair(first, rest), NIL);
  const toArray = list => { const out = []; while (list instanceof Pair) { out.push(list.first); list = list.rest; } if (list !== NIL) fail('that list is not well formed'); return out; };

  /* one scope: names plus the scope it was created in */
  class Scope {
    constructor(parent) { this.names = new Map(); this.parent = parent; }
    find(name) { for (let s = this; s; s = s.parent) if (s.names.has(name)) return s; return fail(`${name} is not defined`); }
    get(name) { return this.find(name).names.get(name); }
  }
  class Closure { constructor(params, body, scope, name) { Object.assign(this, { params, body, scope, name }); } }

  function read(source) {
    const tokens = source.replace(/;[^\n]*/g, '').match(/"(?:\\.|[^"\\])*"|[()']|[^\s()'"]+|"/g) || [];
    let i = 0;
    const next = () => {
      if (i >= tokens.length) fail('missing a closing parenthesis');
      const t = tokens[i++];
      if (t === '(') { const items = []; while (tokens[i] !== ')') { if (i >= tokens.length) fail('missing a closing parenthesis'); items.push(next()); } i++; return toList(items); }
      if (t === ')') fail('there is an extra closing parenthesis');
      if (t === "'") return toList([sym('quote'), next()]);
      if (t === '"') fail('a string is missing its closing quote');
      if (t[0] === '"') return { text: t.slice(1, -1) };
      if (t === '#t' || t === '#f') return t === '#t';
      return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : sym(t);
    };
    const forms = []; while (i < tokens.length) forms.push(next());
    return forms;
  }

  function show(v) {
    if (v === undefined) return '';
    if (v === true) return '#t'; if (v === false) return '#f'; if (v === NIL) return '()';
    if (typeof v === 'number') return String(Math.round(v * 1e10) / 1e10);
    if (v instanceof Sym) return v.name;
    if (v instanceof Closure) return `(lambda (${v.params.join(' ')}) ...)`;
    if (typeof v === 'function') return '#[built-in]';
    if (v instanceof Pair) { const parts = []; while (v instanceof Pair) { parts.push(show(v.first)); v = v.rest; } return `(${parts.join(' ')}${v === NIL ? '' : ' . ' + show(v)})`; }
    return `"${v.text}"`;
  }

  function create({ onMeow = () => {} } = {}) {
    let steps = 0;
    const nums = args => { args.forEach(a => typeof a === 'number' || fail(`${show(a)} is not a number`)); return args; };
    const pair = v => v instanceof Pair ? v : fail(`${show(v)} is not a pair`);
    const compare = test => (...a) => nums(a).every((x, i) => !i || test(a[i - 1], x));
    const call = (f, args, depth) => {
      if (typeof f === 'function') return f(...args);
      if (!(f instanceof Closure)) fail(`${show(f)} is not a function`);
      return run(f.body, enter(f, args), depth + 1);
    };
    const enter = (f, args) => {
      if (args.length !== f.params.length) fail(`${f.name || 'that lambda'} wants ${f.params.length} argument${f.params.length === 1 ? '' : 's'}, got ${args.length}`);
      const scope = new Scope(f.scope); f.params.forEach((p, i) => scope.names.set(p, args[i])); return scope;
    };
    const builtins = {
      '+': (...a) => nums(a).reduce((x, y) => x + y, 0), '*': (...a) => nums(a).reduce((x, y) => x * y, 1),
      '-': (...a) => { nums(a); return a.length === 1 ? -a[0] : a.length ? a.reduce((x, y) => x - y) : fail('- needs a number'); },
      '/': (...a) => { nums(a); if (!a.length) fail('/ needs a number'); return (a.length === 1 ? [1, ...a] : a).reduce((x, y) => y === 0 ? fail('cannot divide by zero') : x / y); },
      '=': compare((x, y) => x === y), '<': compare((x, y) => x < y), '>': compare((x, y) => x > y), '<=': compare((x, y) => x <= y), '>=': compare((x, y) => x >= y),
      modulo: (a, b) => { nums([a, b]); return b === 0 ? fail('cannot divide by zero') : ((a % b) + b) % b; },
      abs: a => Math.abs(nums([a])[0]), max: (...a) => Math.max(...nums(a)), min: (...a) => Math.min(...nums(a)), sqrt: a => Math.sqrt(nums([a])[0]),
      not: a => a === false, cons: (a, b) => new Pair(a, b), car: p => pair(p).first, cdr: p => pair(p).rest, list: (...a) => toList(a),
      'null?': a => a === NIL, 'pair?': a => a instanceof Pair, 'number?': a => typeof a === 'number', 'eq?': (a, b) => a === b, 'equal?': (a, b) => show(a) === show(b),
      length: l => toArray(l).length, append: (...ls) => toList(ls.flatMap(toArray)),
      map: (f, l) => toList(toArray(l).map(x => call(f, [x], 0))), filter: (f, l) => toList(toArray(l).filter(x => call(f, [x], 0) !== false)),
      meow: (n = 1) => { const count = Math.max(0, Math.min(99, Math.floor(nums([n])[0]))); onMeow(count); return toList(Array(count).fill(sym('meow'))); }
    };
    const global = new Scope(null);
    Object.entries(builtins).forEach(([k, f]) => global.names.set(k, f));

    /* evaluates every form but the last, and returns the last for a tail call */
    const body = (forms, scope, depth) => { if (forms === NIL) fail('that body is empty'); while (forms.rest !== NIL) { evaluate(forms.first, scope, depth + 1); forms = forms.rest; } return forms.first; };
    const run = (forms, scope, depth) => evaluate(body(forms, scope, depth), scope, depth);
    const nameOf = s => s instanceof Sym ? s.name : fail(`${show(s)} is not a name`);

    function evaluate(x, scope, depth) {
      if (depth > MAX_DEPTH) fail('that went too deep. Is there a base case?');
      for (;;) {
        if (++steps > MAX_STEPS) fail('that ran too long, so I stopped it');
        if (x instanceof Sym) return scope.get(x.name);
        if (!(x instanceof Pair)) return x === NIL ? fail('() cannot be called') : x;
        const op = x.first instanceof Sym ? x.first.name : null;
        const a = toArray(x.rest);
        const need = n => a.length >= n || fail(`${op} is missing something`);
        if (op === 'quote') { need(1); return a[0]; }
        if (op === 'if') { need(2); if (evaluate(a[0], scope, depth + 1) !== false) x = a[1]; else if (a.length > 2) x = a[2]; else return undefined; continue; }
        if (op === 'define') {
          need(2);
          if (a[0] instanceof Pair) { const name = nameOf(a[0].first); scope.names.set(name, new Closure(toArray(a[0].rest).map(nameOf), x.rest.rest, scope, name)); return sym(name); }
          const name = nameOf(a[0]), v = evaluate(a[1], scope, depth + 1); if (v instanceof Closure && !v.name) v.name = name; scope.names.set(name, v); return sym(name);
        }
        if (op === 'set!') { need(2); const name = nameOf(a[0]); const v = evaluate(a[1], scope, depth + 1); scope.find(name).names.set(name, v); return undefined; }
        if (op === 'lambda') { need(2); return new Closure(toArray(a[0]).map(nameOf), x.rest.rest, scope); }
        if (op === 'begin') { need(1); x = body(x.rest, scope, depth); continue; }
        if (op === 'let') { need(2); const inner = new Scope(scope); toArray(a[0]).forEach(b => { const [n, v] = toArray(pair(b)); if (v === undefined) fail('let needs a value for each name'); inner.names.set(nameOf(n), evaluate(v, scope, depth + 1)); }); x = body(x.rest.rest, inner, depth); scope = inner; continue; }
        if (op === 'and') { if (!a.length) return true; let i = 0; for (; i < a.length - 1; i++) if (evaluate(a[i], scope, depth + 1) === false) return false; x = a[i]; continue; }
        if (op === 'or') { if (!a.length) return false; let i = 0, v; for (; i < a.length - 1; i++) if ((v = evaluate(a[i], scope, depth + 1)) !== false) return v; x = a[i]; continue; }
        if (op === 'cond') {
          let chosen = null;
          for (const clause of a) { const test = pair(clause).first; if ((test instanceof Sym && test.name === 'else') || evaluate(test, scope, depth + 1) !== false) { chosen = clause; break; } }
          if (!chosen) return undefined;
          if (chosen.rest === NIL) return evaluate(chosen.first, scope, depth + 1);
          x = body(chosen.rest, scope, depth); continue;
        }
        const f = evaluate(x.first, scope, depth + 1), args = a.map(y => evaluate(y, scope, depth + 1));
        if (!(f instanceof Closure)) return call(f, args, depth);
        scope = enter(f, args); x = body(f.body, scope, depth);
      }
    }
    return { run(source) { steps = 0; return read(source).map(form => show(evaluate(form, global, 0))).filter(Boolean); } };
  }
  return { create, SchemeError };
})();
