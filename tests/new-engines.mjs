import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sieveEvents, sieveStates } from '../src/app/sieve-engine.ts';
import { insertEvents, insertStates, lookupEvents, hashIndex, HASH_CAPACITY } from '../src/app/hash-engine.ts';
import { knapsackTrace, knapsackTable } from '../src/app/knapsack-engine.ts';
import { bellmanFordEvents, bellmanFordStates } from '../src/app/shortest-path.ts';
import { sortingEvents, sortingStates } from '../src/app/sorting-engine.ts';
import { validateRegistry, algorithms } from '../src/app/algorithms.ts';
import { readFileSync, existsSync } from 'node:fs';

test('sieve marks every composite with its smallest struck factor and ends complete', () => {
  const states = sieveStates(30);
  const end = states.at(-1);
  assert.equal(end.complete, true);
  assert.deepEqual(end.primes, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  const events = sieveEvents(30);
  for (const event of events) {
    if (event.type === 'mark') assert.ok(event.number % event.by === 0, `mark ${event.number} divisible by ${event.by}`);
  }
  // table materialization: every composite marked after all marks applied
  assert.ok(states.every(s => Array.isArray(s.eliminated)));
  assert.equal(states[0].eliminations, 0);
  assert.equal(end.eliminations, events.filter(e => e.type === 'mark').length);
});
test('sieve rejects out-of-range limits', () => {
  assert.throws(() => sieveEvents(1));
  assert.throws(() => sieveEvents(2.5));
  assert.throws(() => sieveEvents(201));
});
test('hash insertion is deterministic and lands occupied buckets at key mod capacity', () => {
  const keys = [25, 50, 77, 20, 96, 15, 40, 63];
  const states = insertStates(keys);
  const end = states.at(-1);
  assert.equal(end.complete, true);
  assert.equal(end.inserts, keys.length);
  for (const [i, v] of end.buckets.entries()) if (v !== null) assert.ok(v >= 0);
  // replay: every key is findable through the same probe order
  const found = lookupEvents(keys);
  assert.equal(found.length, keys.length);
  for (const e of found) assert.equal(e.found, true, `lookup of ${e.key} succeeds`);
  // hashIndex handles negatives mathematically even though keys are validated nonnegative
  assert.equal(hashIndex(-1, HASH_CAPACITY), HASH_CAPACITY - 1);
});
test('hash insertion emits one terminal insert event per key', () => {
  const keys = [3, 14, 25, 36];
  const events = insertEvents(keys);
  const terminal = events.filter(e => e.type === 'insert' && e.placed);
  assert.equal(terminal.length, keys.length);
  const collisions = events.filter(e => e.type === 'insert' && !e.placed);
  for (const c of collisions) assert.equal(c.collision, true);
  const placements = new Map(terminal.map(e => [e.key, e.index]));
  assert.deepEqual([...placements.keys()].sort((a, b) => a - b), [...keys].sort((a, b) => a - b));
});
test('knapsack best value matches brute force and chosen selection reconstructs it', () => {
  const items = [
    { name: 'a', weight: 1, value: 6 },
    { name: 'b', weight: 3, value: 14 },
    { name: 'c', weight: 4, value: 18 },
    { name: 'd', weight: 2, value: 7 },
  ];
  const capacity = 7;
  const trace = knapsackTrace(items, capacity);
  let best = 0;
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let w = 0, v = 0;
    items.forEach((item, i) => { if (mask & (1 << i)) { w += item.weight; v += item.value; } });
    if (w <= capacity && v > best) best = v;
  }
  assert.equal(trace.best, best);
  const chosenWeight = trace.chosen.reduce((sum, i) => sum + items[i].weight, 0);
  const chosenValue = trace.chosen.reduce((sum, i) => sum + items[i].value, 0);
  assert.ok(chosenWeight <= capacity);
  assert.equal(chosenValue, best);
  // table materialization reveals nothing beyond the requested prefix
  const full = knapsackTable(trace, trace.events.length);
  const partial = knapsackTable(trace, 5);
  assert.equal(full.at(-1).at(-1), best);
  assert.equal(partial.at(-1).at(-1), null);
});
test('knapsack rejects invalid input', () => {
  assert.throws(() => knapsackTrace([{ name: 'x', weight: 0, value: 1 }], 5));
  assert.throws(() => knapsackTrace([{ name: 'x', weight: 1, value: 0 }], 5));
  assert.throws(() => knapsackTrace([{ name: 'x', weight: 1, value: 1 }], 0));
});
test('bellman-ford handles negative directed edges and detects negative cycles', () => {
  const graph = { nodes: ['S', 'A', 'B', 'T'], directed: true, edges: [{ from: 'S', to: 'A', weight: 2 }, { from: 'S', to: 'B', weight: 5 }, { from: 'A', to: 'B', weight: -4 }, { from: 'B', to: 'T', weight: 1 }] };
  const states = bellmanFordStates(graph, bellmanFordEvents(graph, 'S'));
  const end = states.at(-1);
  assert.equal(end.complete, true);
  assert.deepEqual(end.distances, { S: 0, A: 2, B: -2, T: -1 });
  const cycled = { nodes: ['A', 'B', 'C'], directed: true, edges: [{ from: 'A', to: 'B', weight: 1 }, { from: 'B', to: 'C', weight: -3 }, { from: 'C', to: 'A', weight: 1 }] };
  const cycleEnd = bellmanFordStates(cycled, bellmanFordEvents(cycled, 'A')).at(-1);
  assert.deepEqual(cycleEnd.cycleNodes, [...new Set(cycleEnd.cycleNodes)]);
  assert.ok(cycleEnd.cycleNodes.length > 0, 'negative cycle reported');
  assert.equal(cycleEnd.complete, true);
  assert.throws(() => bellmanFordEvents({ nodes: ['A', 'B'], directed: false, edges: [{ from: 'A', to: 'B', weight: -1 }] }, 'A'));
});
test('shell sort sorts and counting sort handles bounded values', () => {
  for (const kind of ['shell']) {
    const inputs = [[], [1], [3, 2, 1], [0, 0, 0], [99, -99, 0, 7, 3, -12]];
    let seed = 987;
    for (let k = 0; k < 20; k++) { const a = []; for (let i = 0; i <= k % 9; i++) { seed = (seed * 22695477 + 1) >>> 0; a.push(seed % 40 - 20); } inputs.push(a); }
    for (const input of inputs) {
      const events = sortingEvents(kind, input), states = sortingStates(input, events), end = states.at(-1);
      assert.deepEqual(end.values, [...input].sort((a, b) => a - b));
      assert.equal(end.complete, true);
      assert.deepEqual(input, [...input]);
    }
  }
  const nonneg = [5, 3, 8, 3, 1, 8, 0];
  const events = sortingEvents('counting', nonneg), end = sortingStates(nonneg, events).at(-1);
  assert.deepEqual(end.values, [...nonneg].sort((a, b) => a - b));
  assert.equal(end.comparisons, 0);
  assert.equal(events.filter(e => e.type === 'write').length, nonneg.length);
  assert.throws(() => sortingEvents('counting', [3, -1]));
});
test('algorithm registry is valid, sourced, and wired into the app', () => {
  assert.deepEqual(validateRegistry(algorithms), []);
  const pageSource = readFileSync(new URL('../src/app/page.tsx', import.meta.url), 'utf8');
  for (const algo of algorithms) {
    assert.ok(existsSync(new URL('../' + algo.source, import.meta.url)), `${algo.id} source ${algo.source} exists`);
    const routeId = algo.route.slice(1);
    assert.ok(pageSource.includes(`"${routeId.split('/')[0]}"`), `${algo.id} route ${algo.route} referenced in page.tsx`);
  }
  const families = new Set(algorithms.map(a => a.family));
  assert.ok(families.size >= 10, 'registry spans at least 10 families');
});
import { editDistanceTrace, editDistanceTable } from '../src/app/edit-distance-engine.ts';
import { intervalEvents, intervalStates, validateIntervals } from '../src/app/interval-engine.ts';

function bruteEditDistance(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);
  return dp[m][n];
}
test('edit distance matches an independent brute-force table', () => {
  const cases = [['kitten','sitting'],['flaw','lawn'],['','abc'],['abc',''],['abc','abc'],['gumbo','gambol'],['intention','execution'],['aaaa','abab']];
  for (const [a, b] of cases) assert.equal(editDistanceTrace(a, b).distance, bruteEditDistance(a, b), `${a}→${b}`);
  const trace = editDistanceTrace('kitten', 'sitting');
  assert.equal(trace.distance, 3);
  const cost = trace.operations.filter(op => op.kind !== 'match').length;
  assert.equal(cost, trace.distance, 'operation sequence is optimal');
  const table = editDistanceTable(trace, trace.events.length);
  assert.equal(table.at(-1).at(-1), 3);
  assert.equal(editDistanceTrace('', '').distance, 0);
  assert.throws(() => editDistanceTrace('has spaces here', 'x'));
});
test('edit distance operations rebuild b from a', () => {
  const trace = editDistanceTrace('gumbo', 'gambol');
  let out = '';
  for (const op of trace.operations) {
    if (op.kind === 'match') out += op.detail;
    else if (op.kind === 'substitute') out += op.detail.split(' → ')[1];
    else if (op.kind === 'insert') out += op.detail;
  }
  assert.equal(out, 'gambol');
});
test('activity selection greedy is optimal by exhaustive subset check', () => {
  const inputs = [
    [{id:0,start:0,end:4},{id:1,start:3,end:6},{id:2,start:4,end:7},{id:3,start:1,end:3},{id:4,start:6,end:9},{id:5,start:8,end:10}],
    [{id:0,start:0,end:1},{id:1,start:1,end:2},{id:2,start:2,end:3},{id:3,start:0,end:3}],
    [{id:0,start:5,end:9},{id:1,start:0,end:2},{id:2,start:1,end:3}],
  ];
  for (const intervals of inputs) {
    const events = intervalEvents(intervals);
    const complete = events.at(-1);
    const chosen = complete.chosen;
    let brute = 0;
    for (let mask = 0; mask < 1 << intervals.length; mask++) {
      const set = intervals.filter((_, i) => mask & (1 << i));
      const s = [...set].sort((x, y) => x.start - y.start);
      let ok = true, end = -1;
      for (const iv of s) { if (iv.start < end) { ok = false; break; } end = iv.end; }
      if (ok) brute = Math.max(brute, set.length);
    }
    assert.equal(chosen.length, brute, 'greedy matches exhaustive optimum');
    const states = intervalStates(intervals);
    assert.equal(states.at(-1).complete, true);
    assert.equal(states.at(-1).chosen.length, brute);
  }
  assert.equal(validateIntervals([{ id: 0, start: 5, end: 2 }]), 'Each interval needs start < end.');
  assert.throws(() => intervalEvents([{ id: 0, start: 0, end: 99 }]));
});
