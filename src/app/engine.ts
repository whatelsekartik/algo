export type Frame = {
  a: number[];
  active: number[];
  fixed: number[];
  message: string;
  line: number;
  checks: number;
  swaps: number;
  vars: string;
  result?: number | number[];
};
export function trace(id: string, input: number[], t: number) {
  const a = input.slice(),
    n = a.length,
    steps: Frame[] = [],
    indices = a.map((_, i) => i);
  let checks = 0,
    swaps = 0,
    vars = "",
    fixed: number[] = [];
  function emit(
    message: string,
    active: number[],
    line: number,
    result?: Frame["result"],
  ) {
    steps.push({
      a: a.slice(),
      active,
      fixed,
      message,
      line,
      checks,
      swaps,
      vars,
      result,
    });
  }
  function done(result: NonNullable<Frame["result"]>, active: number[] = []) {
    emit(`Result: ${JSON.stringify(result)}`, active, 3, result);
    return steps;
  }
  function swap(i: number, j: number) {
    [a[i], a[j]] = [a[j], a[i]];
    swaps++;
    emit(`Swap ${a[j]} and ${a[i]}`, [i, j], 2);
  }
  if (id === "bubble" || id === "selection") {
    for (let p = 0; p < n - 1; p++) {
      let min = p;
      const end = n - p - 1;
      if (id === "bubble")
        for (let i = 0; i < end; i++) {
          vars = `end = ${end}   i = ${i}`;
          checks++;
          emit(`Compare ${a[i]} and ${a[i + 1]}`, [i, i + 1], 1);
          if (a[i] > a[i + 1]) swap(i, i + 1);
        }
      else {
        for (let j = p + 1; j < n; j++) {
          vars = `start = ${p}   min = ${min}   j = ${j}`;
          checks++;
          emit(`Compare ${a[min]} and ${a[j]}`, [min, j], 1);
          if (a[j] < a[min]) min = j;
        }
        if (min !== p) swap(p, min);
      }
      fixed = id === "bubble" ? indices.slice(end) : indices.slice(0, p + 1);
      emit(`Position ${id === "bubble" ? end : p} is settled`, [], 0);
    }
    fixed = indices;
    return done(a);
  }
  if (id === "insertion") {
    // The prefix is sorted, although its elements may move on later passes.
    for (let i = 1; i < n; i++) {
      let j = i;
      fixed = indices.slice(0, i);
      vars = `pass = ${i}   position = ${j}`;
      emit(`Insert ${a[j]} into the sorted prefix`, [j], 0);
      while (j > 0) {
        checks++;
        vars = `pass = ${i}   position = ${j}`;
        emit(`Compare ${a[j - 1]} and ${a[j]}`, [j - 1, j], 1);
        if (a[j - 1] <= a[j]) break;
        fixed = [];
        swap(j - 1, j);
        j--;
      }
      fixed = indices.slice(0, i + 1);
      emit(`The prefix through index ${i} is sorted`, [], 0);
    }
    fixed = indices;
    return done(a);
  }
  if (id === "lower" || id === "upper") {
    let l = 0,
      r = n;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      checks++;
      vars = `left = ${l}   right = ${r}   mid = ${m}`;
      const excludeLeft = id === "lower" ? a[m] < t : a[m] <= t;
      emit(`${a[m]} ${excludeLeft ? (id === "lower" ? "<" : "≤") : (id === "lower" ? "≥" : ">")} ${t}`, [m], 1);
      if (excludeLeft) l = m + 1;
      else r = m;
      fixed = indices.filter((i) => i < l || i >= r);
      vars = `left = ${l}   right = ${r}`;
      emit(`Candidates in [${l}, ${r})`, [], 2);
    }
    fixed = [];
    return done(l, l < n ? [l] : []);
  }
  if (id === "fib") {
    a.length = 0;
    for (let i = 0; i <= n; i++) {
      vars = `i = ${i}`;
      if (i < 2) {
        a.push(i);
        emit(`Base case: F(${i}) = ${i}`, [i], 0);
      } else {
        emit(`Read F(${i - 2}) and F(${i - 1})`, [i - 2, i - 1], 1);
        a.push(a[i - 2] + a[i - 1]);
        emit(`${a[i - 2]} + ${a[i - 1]} = ${a[i]}`, [i], 2);
      }
    }
    return done(a[n], [n]);
  }
  if (["binary", "linear", "pair"].includes(id)) {
    let l = 0,
      r = n - 1;
    const pair = id === "pair";
    while (pair ? l < r : l <= r) {
      const m = id === "binary" ? Math.floor((l + r) / 2) : l,
        v = pair ? a[l] + a[r] : a[m],
        active = pair ? [l, r] : [m];
      vars =
        `left = ${l}   right = ${r}` + (id === "binary" ? `   mid = ${m}` : "");
      checks++;
      emit(
        `${pair ? "Sum" : "Value"} ${v} ${v === t ? "=" : v < t ? "<" : ">"} ${t}`,
        active,
        1,
      );
      if (v === t) return done(pair ? 1 : m, active);
      if (v < t || id === "linear") l = m + 1;
      else r = pair ? r - 1 : m - 1;
      fixed = indices.filter((i) => i < l || i > r);
      vars = `left = ${l}   right = ${r}`;
      emit(l > r ? "No candidates left" : `Keep indices ${l} to ${r}`, [], 2);
    }
    return done(pair ? 0 : -1);
  }
  if (id === "add") {
    emit(`First value: ${a[0] ?? 0}`, n ? [0] : [], 0);
    return done((a[0] ?? 0) + t);
  }
  if (id === "stack" || id === "queue") {
    const out: number[] = [];
    emit("Input sequence", [], 0);
    a.length = 0;
    for (const v of input) {
      a.push(v);
      emit(`${id === "stack" ? "Push" : "Enqueue"} ${v}`, [a.length - 1], 0);
    }
    if (id === "stack") {
      while (a.length) {
        out.push(a.pop()!);
        vars = `output = [${out}]`;
        emit(`Pop ${out.at(-1)}`, [], 2);
      }
      return done(out);
    }
    if (a.length) {
      const v = a.shift()!;
      emit(`Dequeue ${v}`, [], 1);
      a.push(v);
      emit(`Enqueue ${v}`, [n - 1], 2);
    }
    return done(a);
  }
  let acc = 0,
    best = 0;
  const sums = [0];
  for (let i = 0; i < n; i++) {
    if (id === "array") {
      best = i ? Math.max(best, a[i]) : a[i];
      acc = best;
    } else if (id === "count") {
      if (a[i] > t) acc++;
    } else {
      acc += a[i];
      if (id === "window") {
        if (i >= 3) acc -= a[i - 3];
        if (i >= 2) best = i === 2 ? acc : Math.max(best, acc);
      }
      sums.push(acc);
    }
    vars =
      `i = ${i}   value = ${a[i]}` +
      (id === "window" ? `   best = ${best}` : "");
    emit(
      `${id === "count" ? "Count" : id === "array" ? "Maximum" : id === "prefix" ? "Prefix sums" : "Sum"}: ${id === "prefix" ? sums.join(", ") : acc}`,
      id === "window" ? indices.slice(Math.max(0, i - 2), i + 1) : [i],
      1,
    );
  }
  return done(id === "prefix" ? sums : id === "window" ? best : acc);
}
export const pseudo: Record<string, string[]> = {
  fib: [
    "Set F(0) = 0 and F(1) = 1",
    "Read the two previous entries",
    "Append their sum",
    "Return F(n)",
  ],
  lower: [
    "Start with [0, n)",
    "Compare middle with target",
    "If smaller: left = mid + 1; else right = mid",
    "Return left",
  ],
  upper: [
    "Start with [0, n)",
    "Compare middle with target",
    "If ≤ target: left = mid + 1; else right = mid",
    "Return left",
  ],
  bubble: [
    "Decrease end after each pass",
    "Compare a[i] with a[i + 1]",
    "If larger, swap the pair",
    "Return sorted array",
  ],
  insertion: [
    "Take the next item; the prefix is sorted",
    "Compare with its left neighbor",
    "Swap left while strictly smaller",
    "Return sorted array",
  ],
  selection: [
    "Advance sorted boundary",
    "Scan suffix for minimum",
    "Swap minimum into place",
    "Return sorted array",
  ],
  binary: [
    "Start with full interval",
    "Compare middle with target",
    "Exclude middle and losing half",
    "Return index or −1",
  ],
  linear: [
    "Start at index 0",
    "Compare with target",
    "Advance one position",
    "Return index or −1",
  ],
  pair: [
    "Start at opposite ends",
    "Compare sum with target",
    "Move one end inward",
    "Return 1 or 0",
  ],
  stack: [
    "Push each entry",
    "While not empty",
    "Pop to output",
    "Return output",
  ],
  queue: [
    "Enqueue all entries",
    "Remove front if present",
    "Append removed entry",
    "Return queue",
  ],
  sum: ["Start at 0", "Add each entry", "", "Return total"],
  prefix: [
    "Start with [0]",
    "Append previous sum + entry",
    "",
    "Return balances",
  ],
  window: [
    "Start at 0",
    "Add entry, drop expired value, track best full sum",
    "",
    "Return best",
  ],
  array: ["Start with first or 0", "Keep larger value", "", "Return maximum"],
  count: ["Start at 0", "Increment if entry > t", "", "Return count"],
  add: ["Read first value or 0", "", "", "Return value + t"],
};
