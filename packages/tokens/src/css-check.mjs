/*
 * A check on the generated CSS itself, not on the values.
 *
 * A custom property that reads another (`--a: var(--b)`) is resolved on the element that declares it; children
 * inherit the finished value, not the reference. If `--b` changes per theme or density but `--a` is declared once on
 * :root, every dark panel inherits the light value of `--a` and every dense block the default size.
 * Rule: a variable that reads a theme variable is declared in every theme block; the same for densities.
 */
export function checkCss(text, checks) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [...clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    decls: [...m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => ({ name: d[1], value: d[2] })),
  }));
  const kindOf = (selector) => (selector.includes('data-theme') ? 'theme' : selector.includes('data-density') ? 'density' : 'root');
  const groups = { theme: blocks.filter((b) => kindOf(b.selector) === 'theme'), density: blocks.filter((b) => kindOf(b.selector) === 'density') };
  const declaredIn = Object.fromEntries(Object.entries(groups).map(([k, bs]) => [k, new Set(bs.flatMap((b) => b.decls.map((d) => d.name)))]));

  const problems = [];
  let references = 0;
  for (const b of blocks) {
    for (const d of b.decls) {
      for (const [, ref] of d.value.matchAll(/var\((--[\w-]+)/g)) {
        for (const kind of ['theme', 'density']) {
          if (!declaredIn[kind].has(ref)) continue;
          references++;
          const everywhere = groups[kind].every((g) => g.decls.some((x) => x.name === d.name));
          if (kindOf(b.selector) !== kind || !everywhere) problems.push(`${d.name} reads ${ref} (${kind}) outside the ${kind} blocks`);
        }
      }
    }
  }
  // A variable that reads itself, directly or around a loop, is invalid and the browser drops it silently
  // (2026-11-22: the component token field.px became `--nb-field-px: var(--nb-field-px)`; fields lost their padding).
  const graph = new Map();
  for (const b of blocks) for (const d of b.decls) {
    const refs = [...d.value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
    graph.set(d.name, new Set([...(graph.get(d.name) ?? []), ...refs]));
  }
  const cycles = [];
  const reaches = (from, target, seen = new Set()) => {
    for (const next of graph.get(from) ?? []) {
      if (next === target) return true;
      if (!seen.has(next)) { seen.add(next); if (reaches(next, target, seen)) return true; }
    }
    return false;
  };
  for (const name of graph.keys()) if (reaches(name, name)) cycles.push(name);
  checks.expect('css', 'no variable reads itself (a cycle is dropped by the browser without a word)', cycles.length === 0, cycles.length ? cycles.join(', ') : `${graph.size} variables, no cycles`);

  // One name, one meaning. A colour and a size under one name override each other and no value check sees it
  // (2026-11-22: the size token switch-thumb and the colour token switch.thumb both became --nb-switch-thumb).
  const kinds = new Map();
  const twice = new Set();
  for (const b of blocks) {
    const inBlock = new Set();
    for (const d of b.decls) {
      if (inBlock.has(d.name)) twice.add(d.name);
      inBlock.add(d.name);
      kinds.set(d.name, new Set([...(kinds.get(d.name) ?? []), kindOf(b.selector)]));
    }
  }
  for (const [name, set] of kinds) if (set.size > 1) twice.add(name);
  checks.expect('css', 'one name, one meaning (not twice in a block, not both a theme and a density variable)', twice.size === 0, twice.size ? [...twice].join(', ') : `${kinds.size} names`);

  checks.expect(
    'css',
    'a variable that reads a theme or density variable is declared in every block of that theme or density',
    problems.length === 0,
    problems.length ? problems.slice(0, 4).join('; ') + (problems.length > 4 ? ` … ${problems.length} in all` : '') : `${references} references, all in place`,
  );
}
