export type EditCell = [number, number];
export type EditEvent = {
  cell: EditCell;
  dependencies: EditCell[];
  value: number;
  explanation: string;
};
export type EditOperation = {
  kind: "match" | "substitute" | "insert" | "delete";
  detail: string;
};
export type EditTrace = {
  a: string;
  b: string;
  rows: number;
  columns: number;
  events: EditEvent[];
  distance: number;
  operations: EditOperation[];
};

/** Deterministic Levenshtein reference trace. ASCII letters/digits, ≤10 chars. */
export function editDistanceTrace(a: string, b: string): EditTrace {
  if (!/^[a-zA-Z0-9]{0,10}$/.test(a) || !/^[a-zA-Z0-9]{0,10}$/.test(b))
    throw new Error("Use up to 10 letters or digits per string; empty strings are allowed.");
  const m = a.length,
    n = b.length;
  const table = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) table[i][0] = i;
  for (let j = 0; j <= n; j++) table[0][j] = j;
  const events: EditEvent[] = [];
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const equal = a[i - 1] === b[j - 1];
      const diagonal = table[i - 1][j - 1] + (equal ? 0 : 1);
      const deletion = table[i - 1][j] + 1; // drop a[i-1]
      const insertion = table[i][j - 1] + 1; // add b[j-1]
      const value = equal ? diagonal : Math.min(diagonal, deletion, insertion);
      table[i][j] = value;
      const dependencies: EditCell[] = equal
        ? [[i - 1, j - 1]]
        : [
            [i - 1, j - 1],
            [i - 1, j],
            [i, j - 1],
          ];
      events.push({
        cell: [i, j],
        dependencies,
        value,
        explanation: equal
          ? `${a[i - 1]} matches ${b[j - 1]}: copy the diagonal (${table[i - 1][j - 1]}).`
          : `${a[i - 1]} differs from ${b[j - 1]}: min(substitute ${diagonal}, delete ${deletion}, insert ${insertion}) = ${value}.`,
      });
    }
  }
  // Reconstruct one optimal sequence of operations (deterministic tie-break:
  // substitute/match first, then delete, then insert).
  let i = m,
    j = n;
  const operations: EditOperation[] = [];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      operations.push({ kind: "match", detail: a[i - 1] });
      i--;
      j--;
      continue;
    }
    const diagonal = i > 0 && j > 0 ? table[i - 1][j - 1] + 1 : Infinity;
    const deletion = i > 0 ? table[i - 1][j] + 1 : Infinity;
    const insertion = j > 0 ? table[i][j - 1] + 1 : Infinity;
    if (diagonal <= deletion && diagonal <= insertion) {
      operations.push({ kind: "substitute", detail: `${a[i - 1]} → ${b[j - 1]}` });
      i--;
      j--;
    } else if (deletion <= insertion) {
      operations.push({ kind: "delete", detail: a[i - 1] });
      i--;
    } else {
      operations.push({ kind: "insert", detail: b[j - 1] });
      j--;
    }
  }
  operations.reverse();
  return { a, b, rows: m + 1, columns: n + 1, events, distance: table[m][n], operations };
}

/** Materialize a prefix of computed cells; unrevealed cells stay null. */
export function editDistanceTable(trace: EditTrace, position: number): (number | null)[][] {
  const table = Array.from({ length: trace.rows }, (_, i) =>
    Array.from({ length: trace.columns }, (_, j): number | null => (i === 0 || j === 0 ? (i === 0 ? j : i) : null)),
  );
  const upto = Math.max(0, Math.min(position, trace.events.length));
  for (const event of trace.events.slice(0, upto)) table[event.cell[0]][event.cell[1]] = event.value;
  return table;
}
