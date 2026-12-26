/* K-nearest-neighbor grouping: tie each point to its k closest,
   then every connected set is a group. No page access. */
window.Portfolio = window.Portfolio || {};
Portfolio.neighbors = (() => {
  function group(points, k) {
    const parent = points.map((_, i) => i);
    const find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
    const links = [];
    points.forEach((p, i) => {
      points.map((q, j) => [j, Math.hypot(p.x - q.x, p.y - q.y)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, k)
        .forEach(([j]) => { if (!links.some(([a, b]) => a === j && b === i)) links.push([i, j]); parent[find(i)] = find(j); });
    });
    const ids = [...new Set(points.map((_, i) => find(i)))];
    return { links, groupOf: points.map((_, i) => ids.indexOf(find(i))), count: ids.length };
  }
  return { group };
})();
