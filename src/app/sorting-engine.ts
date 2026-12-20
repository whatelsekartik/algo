export type SortKind = "merge" | "quick" | "heap";
export type SortEvent =
  | { type: "focus"; indices: number[]; message: string; aux?: number[] }
  | { type: "compare"; indices: number[]; source: "main" | "aux"; message: string }
  | { type: "swap"; a: number; b: number; message: string }
  | { type: "write"; index: number; value: number; message: string }
  | { type: "fixed"; indices: number[]; message: string }
  | { type: "complete" };
export type SortState = { values: number[]; active: number[]; fixed: number[]; aux: number[]; auxActive: number[]; comparisons: number; swaps: number; writes: number; message: string; complete: boolean };

/** Algorithms emit actual operations; the renderer derives all displayed states from events. */
export function sortingEvents(kind: SortKind, input: number[]): SortEvent[] {
  const a = input.slice(), events: SortEvent[] = [];
  function compare(i: number, j: number, message: string, source: "main" | "aux" = "main") { events.push({ type: "compare", indices: [i, j], source, message }); }
  function swap(i: number, j: number) {
    if (i === j) return;
    [a[i], a[j]] = [a[j], a[i]];
    events.push({ type: "swap", a: i, b: j, message: `Swap indices ${i} and ${j}.` });
  }
  function mergeSort(lo: number, hi: number) {
    if (hi - lo <= 1) return;
    const mid = Math.floor((lo + hi) / 2);
    events.push({ type: "focus", indices: Array.from({length:hi-lo}, (_, i) => lo+i), aux: [], message: `Divide range [${lo}, ${hi}) at ${mid}.` });
    mergeSort(lo, mid); mergeSort(mid, hi);
    // The copied range is displayed while writing back; uncommitted entries in
    // the main array can temporarily duplicate values during the merge.
    const temp = a.slice(lo, hi);
    events.push({ type: "focus", indices: Array.from({length:hi-lo}, (_, i) => lo+i), aux: temp.slice(), message: `Merge sorted halves [${lo}, ${mid}) and [${mid}, ${hi}) from the temporary copy.` });
    let left = 0, right = mid-lo;
    for (let out = lo; out < hi; out++) {
      let value: number;
      if (left >= mid-lo) value = temp[right++];
      else if (right >= temp.length) value = temp[left++];
      else {
        compare(left, right, `Compare temporary values ${temp[left]} and ${temp[right]}.`, "aux");
        value = temp[left] <= temp[right] ? temp[left++] : temp[right++];
      }
      a[out] = value; events.push({ type: "write", index: out, value, message: `Write ${value} to index ${out}.` });
    }
    events.push({ type: "focus", indices: [], aux: [], message: `Range [${lo}, ${hi}) is merged.` });
  }
  function quickSort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) { events.push({ type: "fixed", indices: [lo], message: `Index ${lo} is in its final position.` }); return; }
    const pivot = a[hi];
    events.push({ type: "focus", indices: [hi], message: `Choose ${pivot} at index ${hi} as pivot for [${lo}, ${hi}].` });
    let boundary = lo;
    for (let j = lo; j < hi; j++) {
      compare(j, hi, `Compare ${a[j]} with pivot ${pivot}.`);
      if (a[j] <= pivot) { swap(boundary, j); boundary++; }
    }
    swap(boundary, hi);
    events.push({ type: "fixed", indices: [boundary], message: `Pivot ${pivot} is now fixed at index ${boundary}.` });
    quickSort(lo, boundary-1); quickSort(boundary+1, hi);
  }
  function siftDown(root: number, size: number) {
    for (;;) {
      const left = root*2+1, right = left+1;
      let largest = root;
      if (left < size) { compare(left, largest, `Compare child ${a[left]} with ${a[largest]}.`); if (a[left] > a[largest]) largest = left; }
      if (right < size) { compare(right, largest, `Compare child ${a[right]} with ${a[largest]}.`); if (a[right] > a[largest]) largest = right; }
      if (largest === root) return;
      swap(root, largest); root = largest;
    }
  }
  if (kind === "merge") mergeSort(0, a.length);
  else if (kind === "quick") quickSort(0, a.length-1);
  else {
    events.push({ type: "focus", indices: [], message: "Build a max heap from the input." });
    for (let i = Math.floor(a.length/2)-1; i >= 0; i--) siftDown(i, a.length);
    for (let end = a.length-1; end > 0; end--) {
      swap(0, end);
      events.push({ type: "fixed", indices: [end], message: `Move the largest heap value into final index ${end}.` });
      siftDown(0, end);
    }
    if (a.length) events.push({ type: "fixed", indices: [0], message: "The final heap value is in position." });
  }
  events.push({ type: "complete" });
  return events;
}
export function sortingStates(input: number[], events: SortEvent[]): SortState[] {
  let state: SortState = { values: input.slice(), active: [], fixed: [], aux: [], auxActive: [], comparisons: 0, swaps: 0, writes: 0, message: "Input ready. Start the reference trace.", complete: false };
  const states = [state];
  for (const event of events) {
    switch (event.type) {
      case "focus": state = { ...state, active: event.indices, aux: event.aux ?? state.aux, auxActive: [], message: event.message }; break;
      case "compare": state = { ...state, active: event.source === "main" ? event.indices : [], auxActive: event.source === "aux" ? event.indices : [], comparisons: state.comparisons + 1, message: event.message }; break;
      case "swap": { const values = state.values.slice(); [values[event.a], values[event.b]] = [values[event.b], values[event.a]]; state = { ...state, values, active: [event.a, event.b], auxActive: [], swaps: state.swaps+1, writes: state.writes+2, message: event.message }; break; }
      case "write": { const values = state.values.slice(); values[event.index] = event.value; state = { ...state, values, active: [event.index], auxActive: [], writes: state.writes+1, message: event.message }; break; }
      case "fixed": state = { ...state, active: event.indices, fixed: [...new Set([...state.fixed, ...event.indices])], message: event.message }; break;
      case "complete": state = { ...state, active: [], fixed: state.values.map((_, i) => i), aux: [], auxActive: [], complete: true, message: "Sorting complete." }; break;
    }
    states.push(state);
  }
  return states;
}
