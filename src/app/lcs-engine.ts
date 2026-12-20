export type Cell = [number, number];
export type LcsEvent = { cell: Cell; dependencies: Cell[]; value: number; explanation: string };
export type LcsTrace = { rows: number; columns: number; events: LcsEvent[]; result: string; path: Cell[] };

/** Builds a deterministic reference execution. Inputs are ASCII strings in the UI. */
export function lcsTrace(a: string, b: string): LcsTrace {
  const table = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  const events: LcsEvent[] = [];
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const equal = a[i - 1] === b[j - 1];
      const dependencies: Cell[] = equal ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]];
      const value = equal ? table[i - 1][j - 1] + 1 : Math.max(table[i - 1][j], table[i][j - 1]);
      table[i][j] = value;
      events.push({ cell: [i, j], dependencies, value, explanation: equal
        ? `${a[i - 1]} matches ${b[j - 1]}: take diagonal ${table[i - 1][j - 1]} + 1 = ${value}.`
        : `${a[i - 1]} differs from ${b[j - 1]}: max(top ${table[i - 1][j]}, left ${table[i][j - 1]}) = ${value}.` });
    }
  }
  let i = a.length, j = b.length, result = "";
  const path: Cell[] = [[i, j]];
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { result = a[i - 1] + result; i--; j--; }
    else if (table[i - 1][j] >= table[i][j - 1]) i--;
    else j--;
    path.push([i, j]);
  }
  return { rows: a.length + 1, columns: b.length + 1, events, result, path };
}

/** Materialize a prefix of events without revealing future cells. */
export function lcsTable(trace: LcsTrace, position: number): (number | null)[][] {
  const table = Array.from({ length: trace.rows }, (_, i) => Array.from({ length: trace.columns }, (_, j): number | null => i === 0 || j === 0 ? 0 : null));
  for (const event of trace.events.slice(0, Math.max(0, Math.min(position, trace.events.length)))) table[event.cell[0]][event.cell[1]] = event.value;
  return table;
}
