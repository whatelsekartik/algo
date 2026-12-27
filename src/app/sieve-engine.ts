export type SieveEvent =
  | { type: "start"; limit: number }
  | { type: "select"; prime: number }
  | { type: "mark"; number: number; by: number }
  | { type: "stop"; prime: number }
  | { type: "complete"; primes: number[]; operations: number };
export type SieveState = {
  limit: number;
  eliminated: boolean[];
  eliminatedBy: (number | null)[];
  activePrime: number | null;
  cursor: number | null;
  activeMark: number | null;
  primes: number[];
  eliminations: number;
  complete: boolean;
  message: string;
};

const MAX_LIMIT = 200;

/** Deterministic reference sieve. Operations count every emitted mark. */
export function sieveEvents(limit: number): SieveEvent[] {
  if (!Number.isInteger(limit) || limit < 2 || limit > MAX_LIMIT)
    throw new Error(`The sieve needs an integer limit from 2 to ${MAX_LIMIT}.`);
  const eliminated = new Array(limit + 1).fill(false);
  const events: SieveEvent[] = [{ type: "start", limit }];
  let operations = 0;
  for (let p = 2; p <= limit; p++) {
    if (eliminated[p]) continue;
    events.push({ type: "select", prime: p });
    if (p * p > limit) {
      events.push({ type: "stop", prime: p });
      continue;
    }
    for (let multiple = p * p; multiple <= limit; multiple += p) {
      if (eliminated[multiple]) continue;
      eliminated[multiple] = true;
      operations++;
      events.push({ type: "mark", number: multiple, by: p });
    }
  }
  const primes: number[] = [];
  for (let i = 2; i <= limit; i++) if (!eliminated[i]) primes.push(i);
  events.push({ type: "complete", primes, operations });
  return events;
}

export function sieveStates(limit: number): SieveState[] {
  if (!Number.isInteger(limit) || limit < 2 || limit > MAX_LIMIT)
    throw new Error(`The sieve needs an integer limit from 2 to ${MAX_LIMIT}.`);
  const eliminated = new Array(limit + 1).fill(false);
  const eliminatedBy: (number | null)[] = new Array(limit + 1).fill(null);
  let state: SieveState = {
    limit,
    eliminated: eliminated.slice(),
    eliminatedBy: eliminatedBy.slice(),
    activePrime: null,
    cursor: null,
    activeMark: null,
    primes: [],
    eliminations: 0,
    complete: false,
    message: `List every number from 2 to ${limit}; all start as candidates.`,
  };
  const states = [state];
  for (const event of sieveEvents(limit)) {
    switch (event.type) {
      case "start":
        break;
      case "select":
        state = { ...state, activePrime: event.prime, cursor: event.prime, activeMark: null, message: `${event.prime} is the smallest unmarked candidate, so it is prime.` };
        break;
      case "mark": {
        const next = state.eliminated.slice(),
          by = state.eliminatedBy.slice();
        next[event.number] = true;
        by[event.number] = event.by;
        state = { ...state, eliminated: next, eliminatedBy: by, activeMark: event.number, eliminations: state.eliminations + 1, message: `Strike ${event.number} — a multiple of ${event.by}.` };
        break;
      }
      case "stop":
        state = { ...state, cursor: null, activeMark: null, message: `${event.prime}² exceeds ${limit}, so no more multiples need striking.` };
        break;
      case "complete":
        state = { ...state, activePrime: null, activeMark: null, primes: event.primes, complete: true, message: `Done. ${event.primes.length} primes up to ${limit} — ${state.eliminations} composites were struck.` };
        break;
    }
    states.push(state);
  }
  return states;
}

export const SIEVE_MAX = MAX_LIMIT;
