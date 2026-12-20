export type Call = { id: number; parent: number | null; n: number; result: number | null; status: "active" | "returned" };
export type RecursionEvent =
  | { type: "call"; id: number; parent: number | null; n: number }
  | { type: "return"; id: number; value: number };
export type RecursionState = { calls: Call[]; stack: number[]; message: string };

/** Real recursive execution generates calls and returns; no pre-drawn tree. */
export function fibonacciEvents(n: number): RecursionEvent[] {
  if (!Number.isInteger(n) || n < 0 || n > 7) throw new Error("Use an integer between 0 and 7.");
  const events: RecursionEvent[] = [];
  let nextId = 0;
  function fib(x: number, parent: number | null): number {
    const id = nextId++;
    events.push({ type: "call", id, parent, n: x });
    const value = x < 2 ? x : fib(x - 1, id) + fib(x - 2, id);
    events.push({ type: "return", id, value });
    return value;
  }
  fib(n, null);
  return events;
}
export function recursionStates(events: RecursionEvent[]): RecursionState[] {
  let state: RecursionState = { calls: [], stack: [], message: "Ready to call Fibonacci." };
  const states = [state];
  for (const event of events) {
    if (event.type === "call") {
      state = { calls: [...state.calls, { id: event.id, parent: event.parent, n: event.n, result: null, status: "active" }], stack: [...state.stack, event.id], message: event.n < 2 ? `Call fib(${event.n}): this is a base case.` : `Call fib(${event.n}): first compute fib(${event.n - 1}).` };
    } else {
      const returning = state.calls.find(call => call.id === event.id)!;
      const stack = state.stack.slice(0, -1);
      state = { calls: state.calls.map(call => call.id === event.id ? { ...call, result: event.value, status: "returned" } : call), stack, message: `fib(${returning.n}) returns ${event.value}${stack.length ? " to its caller" : ": computation complete"}.` };
    }
    states.push(state);
  }
  return states;
}
