export type SortKind =
  "merge" | "quick" | "heap" | "shell" | "counting" | "radix" | "bucket";
export type SortEvent =
  | { type: "focus"; indices: number[]; message: string; aux?: number[] }
  | {
      type: "compare";
      indices: number[];
      source: "main" | "aux";
      message: string;
    }
  | { type: "swap"; a: number; b: number; message: string }
  | { type: "write"; index: number; value: number; message: string }
  | { type: "fixed"; indices: number[]; message: string }
  | { type: "complete" };
export type SortState = {
  values: number[];
  active: number[];
  fixed: number[];
  aux: number[];
  auxActive: number[];
  comparisons: number;
  swaps: number;
  writes: number;
  message: string;
  complete: boolean;
};

/** Algorithms emit actual operations; the renderer derives all displayed states from events. */
export function sortingEvents(kind: SortKind, input: number[]): SortEvent[] {
  const a = input.slice(),
    events: SortEvent[] = [];
  function compare(
    i: number,
    j: number,
    message: string,
    source: "main" | "aux" = "main",
  ) {
    events.push({ type: "compare", indices: [i, j], source, message });
  }
  function swap(i: number, j: number) {
    if (i === j) return;
    [a[i], a[j]] = [a[j], a[i]];
    events.push({
      type: "swap",
      a: i,
      b: j,
      message: `Swap indices ${i} and ${j}.`,
    });
  }
  function mergeSort(lo: number, hi: number, depth = 0) {
    if (hi - lo <= 1) return;
    const mid = Math.floor((lo + hi) / 2);
    events.push({
      type: "focus",
      indices: Array.from({ length: hi - lo }, (_, i) => lo + i),
      aux: [],
      message: `Depth ${depth} · Divide range [${lo}, ${hi}) at ${mid}.`,
    });
    mergeSort(lo, mid, depth + 1);
    mergeSort(mid, hi, depth + 1);
    // The copied range is displayed while writing back; uncommitted entries in
    // the main array can temporarily duplicate values during the merge.
    const temp = a.slice(lo, hi);
    events.push({
      type: "focus",
      indices: Array.from({ length: hi - lo }, (_, i) => lo + i),
      aux: temp.slice(),
      message: `Merge sorted halves [${lo}, ${mid}) and [${mid}, ${hi}) from the temporary copy.`,
    });
    let left = 0,
      right = mid - lo;
    for (let out = lo; out < hi; out++) {
      let value: number;
      if (left >= mid - lo) value = temp[right++];
      else if (right >= temp.length) value = temp[left++];
      else {
        compare(
          left,
          right,
          `Compare temporary values ${temp[left]} and ${temp[right]}.`,
          "aux",
        );
        value = temp[left] <= temp[right] ? temp[left++] : temp[right++];
      }
      a[out] = value;
      events.push({
        type: "write",
        index: out,
        value,
        message: `Write ${value} to index ${out}.`,
      });
    }
    events.push({
      type: "focus",
      indices: [],
      aux: [],
      message: `Range [${lo}, ${hi}) is merged.`,
    });
  }
  function quickSort(lo: number, hi: number, depth = 0) {
    if (lo > hi) return;
    if (lo === hi) {
      events.push({
        type: "fixed",
        indices: [lo],
        message: `Index ${lo} is in its final position.`,
      });
      return;
    }
    const pivot = a[hi];
    events.push({
      type: "focus",
      indices: [hi],
      message: `Depth ${depth} · Choose ${pivot} at index ${hi} as pivot for [${lo}, ${hi}].`,
    });
    let boundary = lo;
    for (let j = lo; j < hi; j++) {
      compare(
        j,
        hi,
        `Compare ${a[j]} with pivot ${pivot}. Left partition ends before index ${boundary}.`,
      );
      if (a[j] <= pivot) {
        swap(boundary, j);
        boundary++;
      }
    }
    swap(boundary, hi);
    events.push({
      type: "fixed",
      indices: [boundary],
      message: `Pivot ${pivot} is now fixed at index ${boundary}.`,
    });
    quickSort(lo, boundary - 1, depth + 1);
    quickSort(boundary + 1, hi, depth + 1);
  }
  function siftDown(root: number, size: number) {
    for (;;) {
      const left = root * 2 + 1,
        right = left + 1;
      let largest = root;
      if (left < size) {
        compare(left, largest, `Compare child ${a[left]} with ${a[largest]}.`);
        if (a[left] > a[largest]) largest = left;
      }
      if (right < size) {
        compare(
          right,
          largest,
          `Compare child ${a[right]} with ${a[largest]}.`,
        );
        if (a[right] > a[largest]) largest = right;
      }
      if (largest === root) return;
      swap(root, largest);
      root = largest;
    }
  }
  function shellSort() {
    for (
      let gap = Math.floor(a.length / 2);
      gap > 0;
      gap = Math.floor(gap / 2)
    ) {
      events.push({
        type: "focus",
        indices: Array.from({ length: a.length }, (_, i) => i),
        message: `Shell pass with gap ${gap}: sort each interleaved subsequence ${gap} apart.`,
      });
      for (let i = gap; i < a.length; i++) {
        let j = i;
        while (j >= gap) {
          compare(
            j - gap,
            j,
            `Compare ${a[j - gap]} and ${a[j]} (gap ${gap}).`,
          );
          if (a[j - gap] <= a[j]) break;
          swap(j - gap, j);
          j -= gap;
        }
      }
    }
  }
  function countingSort() {
    if (a.some((v) => v < 0))
      throw new Error("Counting sort needs nonnegative integers.");
    const max = a.reduce((m, v) => Math.max(m, v), 0);
    const counts = new Array(max + 1).fill(0);
    for (const v of a) counts[v]++;
    events.push({
      type: "focus",
      indices: [],
      aux: counts.slice(),
      message: `Count each value from 0 to ${max}.`,
    });
    let out = 0;
    for (let v = 0; v <= max; v++) {
      for (let k = 0; k < counts[v]; k++) {
        a[out] = v;
        events.push({
          type: "write",
          index: out,
          value: v,
          message: `Write ${counts[v]} occurrence${counts[v] === 1 ? "" : "s"} of ${v}${counts[v] > 1 ? ` (${k + 1} of ${counts[v]})` : ""} at index ${out}.`,
        });
        out++;
      }
    }
    events.push({
      type: "focus",
      indices: [],
      aux: [],
      message: "Every count is placed; the array is ordered.",
    });
  }
  function distribute(radix: boolean) {
    // Offset the key, keeping its original signed payload in each bucket.
    const base = Math.min(0, ...a),
      max = Math.max(0, ...a) - base;
    for (let place = 1; place <= Math.max(1, max); place *= 10) {
      const bins: number[][] = Array.from({ length: 10 }, () => []);
      for (const [i, x] of a.entries()) {
        const b = radix
          ? Math.floor((x - base) / place) % 10
          : Math.floor(((x - base) * 10) / (max + 1));
        bins[b].push(x);
        events.push({
          type: "focus",
          indices: [i],
          aux: bins.map((row) => row.length),
          message:
            (radix
              ? "Digit place " + place + " after offset " + -base
              : "Value interval") +
            " · append " +
            x +
            " to bucket " +
            b +
            " → [" +
            bins[b] +
            "]",
        });
      }
      let out = 0;
      for (const [b, row] of bins.entries()) {
        if (!radix)
          for (let i = 1; i < row.length; i++) {
            for (let j = i; j > 0; j--) {
              events.push({
                type: "focus",
                indices: [],
                aux: row.slice(),
                message: "Insertion sort inside bucket " + b,
              });
              compare(
                j - 1,
                j,
                "Compare " + row[j - 1] + " with " + row[j],
                "aux",
              );
              if (row[j - 1] <= row[j]) break;
              [row[j - 1], row[j]] = [row[j], row[j - 1]];
            }
          }
        for (const x of row) {
          a[out] = x;
          events.push({
            type: "write",
            index: out++,
            value: x,
            message: "Gather " + x + " from bucket " + b + " in order.",
          });
        }
      }
      if (!radix) break;
    }
  }
  if (kind === "radix" || kind === "bucket") distribute(kind === "radix");
  else if (kind === "merge") mergeSort(0, a.length);
  else if (kind === "quick") quickSort(0, a.length - 1);
  else if (kind === "shell") shellSort();
  else if (kind === "counting") countingSort();
  else {
    events.push({
      type: "focus",
      indices: [],
      message: "Build a max heap from the input.",
    });
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--)
      siftDown(i, a.length);
    for (let end = a.length - 1; end > 0; end--) {
      swap(0, end);
      events.push({
        type: "fixed",
        indices: [end],
        message: `Move the largest heap value into final index ${end}.`,
      });
      siftDown(0, end);
    }
    if (a.length)
      events.push({
        type: "fixed",
        indices: [0],
        message: "The final heap value is in position.",
      });
  }
  events.push({ type: "complete" });
  return events;
}
export function sortingStates(
  input: number[],
  events: SortEvent[],
): SortState[] {
  let state: SortState = {
    values: input.slice(),
    active: [],
    fixed: [],
    aux: [],
    auxActive: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    message: "Input ready. Start the reference trace.",
    complete: false,
  };
  const states = [state];
  for (const event of events) {
    switch (event.type) {
      case "focus":
        state = {
          ...state,
          active: event.indices,
          aux: event.aux ?? state.aux,
          auxActive: [],
          message: event.message,
        };
        break;
      case "compare":
        state = {
          ...state,
          active: event.source === "main" ? event.indices : [],
          auxActive: event.source === "aux" ? event.indices : [],
          comparisons: state.comparisons + 1,
          message: event.message,
        };
        break;
      case "swap": {
        const values = state.values.slice();
        [values[event.a], values[event.b]] = [values[event.b], values[event.a]];
        state = {
          ...state,
          values,
          active: [event.a, event.b],
          auxActive: [],
          swaps: state.swaps + 1,
          writes: state.writes + 2,
          message: event.message,
        };
        break;
      }
      case "write": {
        const values = state.values.slice();
        values[event.index] = event.value;
        state = {
          ...state,
          values,
          active: [event.index],
          auxActive: [],
          writes: state.writes + 1,
          message: event.message,
        };
        break;
      }
      case "fixed":
        state = {
          ...state,
          active: event.indices,
          fixed: [...new Set([...state.fixed, ...event.indices])],
          message: event.message,
        };
        break;
      case "complete":
        state = {
          ...state,
          active: [],
          fixed: state.values.map((_, i) => i),
          aux: [],
          auxActive: [],
          complete: true,
          message: "Sorting complete.",
        };
        break;
    }
    states.push(state);
  }
  return states;
}
