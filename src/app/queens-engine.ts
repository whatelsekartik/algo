export type QueenPosition = { row: number; col: number };
export type QueensEvent =
  | { type: "try"; position: QueenPosition; conflicts: QueenPosition[] }
  | { type: "place"; position: QueenPosition }
  | { type: "remove"; position: QueenPosition }
  | { type: "solution" }
  | { type: "complete"; found: boolean };
export type QueensState = { queens: QueenPosition[]; candidate: QueenPosition | null; conflicts: QueenPosition[]; message: string; found: boolean; complete: boolean; attempts: number };

/** Search rows in ascending order and stop at the first solution. */
export function queensEvents(n: number): QueensEvent[] {
  if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error("Board size must be an integer from 1 to 6.");
  const events: QueensEvent[] = [];
  const placed: QueenPosition[] = [];
  function search(row: number): boolean {
    if (row === n) { events.push({ type: "solution" }); return true; }
    for (let col = 0; col < n; col++) {
      const position = { row, col };
      const conflicts = placed.filter(q => q.col === col || Math.abs(q.row - row) === Math.abs(q.col - col));
      events.push({ type: "try", position, conflicts: conflicts.map(q => ({ ...q })) });
      if (conflicts.length) continue;
      placed.push(position); events.push({ type: "place", position });
      if (search(row + 1)) return true;
      placed.pop(); events.push({ type: "remove", position });
    }
    return false;
  }
  const found = search(0);
  events.push({ type: "complete", found });
  return events;
}
export function queensStates(events: QueensEvent[]): QueensState[] {
  let state: QueensState = { queens: [], candidate: null, conflicts: [], message: "Start with an empty board.", found: false, complete: false, attempts: 0 };
  const states = [state];
  for (const event of events) {
    switch (event.type) {
      case "try": state = { ...state, candidate: event.position, conflicts: event.conflicts, attempts: state.attempts + 1, message: `Try row ${event.position.row + 1}, column ${event.position.col + 1}: ${event.conflicts.length ? "attacked by an existing queen." : "no existing queen attacks this square."}` }; break;
      case "place": state = { ...state, queens: [...state.queens, event.position], candidate: null, conflicts: [], message: `Place a queen at row ${event.position.row + 1}, column ${event.position.col + 1}; explore the next row.` }; break;
      case "remove": state = { ...state, queens: state.queens.filter(q => q.row !== event.position.row), candidate: event.position, conflicts: [], message: `No solution from row ${event.position.row + 1}, column ${event.position.col + 1}; remove the queen and try the next column.` }; break;
      case "solution": state = { ...state, candidate: null, conflicts: [], found: true, message: "Every row has a queen and none attack each other. This is one solution." }; break;
      case "complete": state = { ...state, candidate: null, conflicts: [], found: event.found, complete: true, message: event.found ? "First solution found; this reference search stops here." : "Every branch has been explored; this board size has no solution." }; break;
    }
    states.push(state);
  }
  return states;
}
