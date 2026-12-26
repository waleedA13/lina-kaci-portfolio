/* Autocomplete with a trie, autocorrect with dynamic programming. No page access. */
window.Portfolio = window.Portfolio || {};
Portfolio.typing = (() => {
  /* most common first: the position is the tie breaker */
  const WORDS = `the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were been has had did said made went got very much more many here where why too off down own same tell ask need feel become leave put mean keep let begin seem help show hear play run ran move live believe bring happen write sit sat stand lose pay meet include continue set learn change lead understand watch follow stop create speak read allow add spend grow open walk win offer remember love consider appear buy wait serve die send expect build stay fall cut reach kill remain cat cats kitten paw paws tail whisker whiskers nap sleep fish mouse yarn milk box window keyboard computer code type typing word words letter program python science data school berkeley student project button screen warm sunny house home garden bird birds chase jump climb purr meow soft little big small long short black white orange gray happy sleepy hungry morning night please thank hello food dinner breakfast water door chair table floor friend always never again every between under while before through still should might must such being both each few those during without within however another against right left place case week company system question government number point hand part great high last`.split(/\s+/);
  const rank = new Map(); WORDS.forEach((w, i) => rank.has(w) || rank.set(w, i));

  const root = { next: new Map(), word: null };
  rank.forEach((_, word) => {
    let node = root;
    for (const ch of word) { if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), word: null }); node = node.next.get(ch); }
    node.word = word;
  });
  function complete(prefix, count = 3) {
    let node = root;
    for (const ch of prefix.toLowerCase()) { node = node.next.get(ch); if (!node) return []; }
    const found = [], walk = n => { if (n.word) found.push(n.word); n.next.forEach(walk); };
    walk(node);
    return found.filter(w => w !== prefix.toLowerCase()).sort((a, b) => rank.get(a) - rank.get(b)).slice(0, count);
  }

  /* insert, delete, replace, or swap two neighbors: one edit each */
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const swapped = (a, b) => a.length === b.length && [...a].sort().join('') === [...b].sort().join('');
  function correct(typed) {
    const word = typed.toLowerCase();
    if (word.length < 3 || rank.has(word) || !/^[a-z]+$/.test(word)) return typed;
    const limit = word.length < 5 ? 1 : 2;
    let best = null;
    rank.forEach((r, w) => {
      if (Math.abs(w.length - word.length) > limit) return;
      const cost = distance(word, w); if (cost > limit) return;
      const score = cost * 1e6 - (swapped(word, w) ? 5e5 : 0) + r;
      if (!best || score < best.score) best = { w, score };
    });
    if (!best) return typed;
    return typed[0] !== word[0] ? best.w[0].toUpperCase() + best.w.slice(1) : best.w;
  }
  return { complete, correct, distance };
})();
