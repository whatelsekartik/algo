export type KnapsackItem = { name: string; weight: number; value: number };
export type KnapsackEvent = {
  cell: [number, number]; // [item index 1..n, capacity 0..W]
  dependencies: [number, number][];
  value: number;
  explanation: string;
};
export type KnapsackTrace = {
  items: KnapsackItem[];
  capacity: number;
  events: KnapsackEvent[];
  best: number;
  chosen: number[]; // indices into items
};

/** Deterministic 0/1 knapsack. ASCII names keep the DP grid compact. */
export function knapsackTrace(items: KnapsackItem[], capacity: number): KnapsackTrace {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 30)
    throw new Error("Capacity must be an integer from 1 to 30.");
  if (items.length < 1 || items.length > 7) throw new Error("Use 1 to 7 items.");
  for (const item of items) {
    if (!Number.isInteger(item.weight) || item.weight < 1 || item.weight > 30)
      throw new Error("Each weight must be an integer from 1 to 30.");
    if (!Number.isInteger(item.value) || item.value < 1 || item.value > 99)
      throw new Error("Each value must be an integer from 1 to 99.");
  }
  const n = items.length;
  const table = Array.from({ length: n + 1 }, () => new Array<number>(capacity + 1).fill(0));
  const events: KnapsackEvent[] = [];
  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      const skip = table[i - 1][w];
      const fits = item.weight <= w;
      const take = fits ? table[i - 1][w - item.weight] + item.value : -1;
      const value = fits ? Math.max(skip, take) : skip;
      table[i][w] = value;
      const dependencies: [number, number][] = fits
        ? [
            [i - 1, w],
            [i - 1, w - item.weight],
          ]
        : [[i - 1, w]];
      events.push({
        cell: [i, w],
        dependencies,
        value,
        explanation: fits
          ? take >= skip
            ? `Item ${i} (${item.name}) fits: take it for dp[${i - 1}][${w - item.weight}] + ${item.value} = ${take}, beating skip ${skip}.`
            : `Item ${i} (${item.name}) fits, but skipping (${skip}) is at least as good as taking (${take}).`
          : `Item ${i} (${item.name}) weighs ${item.weight}, too heavy for capacity ${w}; carry down ${skip}.`,
      });
    }
  }
  // Reconstruct one optimal selection.
  let w = capacity;
  const chosen: number[] = [];
  for (let i = n; i >= 1; i--) {
    if (table[i][w] !== table[i - 1][w]) {
      chosen.push(i - 1);
      w -= items[i - 1].weight;
    }
  }
  chosen.reverse();
  return { items, capacity, events, best: table[n][capacity], chosen };
}

/** Materialize a prefix of computed cells; unrevealed cells stay null. */
export function knapsackTable(trace: KnapsackTrace, position: number): (number | null)[][] {
  const rows = trace.items.length + 1;
  const table = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: trace.capacity + 1 }, (_, w): number | null => (i === 0 ? 0 : null)),
  );
  const upto = Math.max(0, Math.min(position, trace.events.length));
  for (const event of trace.events.slice(0, upto)) table[event.cell[0]][event.cell[1]] = event.value;
  return table;
}
