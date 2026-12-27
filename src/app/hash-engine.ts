export type ProbeEvent =
  | { type: "insert"; key: number; index: number; probe: number; collision: boolean; placed: boolean }
  | { type: "lookup"; key: number; found: boolean; index: number | null; probes: number }
  | { type: "complete"; size: number; capacity: number };

export type HashTableState = {
  capacity: number;
  buckets: (number | null)[];
  occupied: boolean[];
  insertedKey: number | null;
  activeBucket: number | null;
  colliding: number[];
  probes: number;
  inserts: number;
  message: string;
  complete: boolean;
};

export const HASH_CAPACITY = 11;
const MAX_KEY = 999;
export const HASH_MAX_KEYS = 9;
export const HASH_MAX_KEY = MAX_KEY;

export function hashIndex(key: number, capacity: number): number {
  return ((key % capacity) + capacity) % capacity;
}

/** Insert the given keys with linear probing, emitting one event per probe step. */
export function insertEvents(keys: number[], capacity: number = HASH_CAPACITY): ProbeEvent[] {
  if (![...keys].every((k) => Number.isInteger(k) && k >= 0 && k <= MAX_KEY))
    throw new Error(`Keys must be integers from 0 to ${MAX_KEY}.`);
  if (keys.length > HASH_MAX_KEYS) throw new Error(`Use at most ${HASH_MAX_KEYS} keys.`);
  const buckets: (number | null)[] = new Array(capacity).fill(null);
  const events: ProbeEvent[] = [];
  for (const key of keys) {
    let index = hashIndex(key, capacity);
    let first = index;
    let probes = 0;
    for (;;) {
      if (buckets[index] === null) break;
      if (buckets[index] === key) break; // duplicate: treat as present slot
      events.push({ type: "insert", key, index, probe: probes, collision: true, placed: false });
      probes++;
      index = (index + 1) % capacity;
      if (index === first) return events; // table full
    }
    buckets[index] = key;
    events.push({ type: "insert", key, index, probe: probes, collision: probes > 0, placed: true });
  }
  events.push({ type: "complete", size: keys.length, capacity });
  return events;
}

/** Look up every key in order, reporting how many buckets each probe examined. */
export function lookupEvents(keys: number[], capacity: number = HASH_CAPACITY): ProbeEvent[] {
  const buckets: (number | null)[] = new Array(capacity).fill(null);
  for (const key of keys) {
    let index = hashIndex(key, capacity);
    const first = index;
    while (buckets[index] !== null) {
      index = (index + 1) % capacity;
      if (index === first) break; // infinite loop guard on a full table
    }
    buckets[index] = key;
  }
  const events: ProbeEvent[] = [];
  let probes = 0;
  for (const key of keys) {
    probes = 0;
    let index = hashIndex(key, capacity);
    let first = index;
    for (;;) {
      probes++;
      if (buckets[index] === key) {
        events.push({ type: "lookup", key, found: true, index, probes });
        break;
      }
      if (buckets[index] === null) {
        events.push({ type: "lookup", key, found: false, index: null, probes });
        break;
      }
      index = (index + 1) % capacity;
      if (index === first) {
        events.push({ type: "lookup", key, found: false, index: null, probes });
        break;
      }
    }
  }
  return events;
}

export function insertStates(keys: number[], capacity: number = HASH_CAPACITY): HashTableState[] {
  const buckets: (number | null)[] = new Array(capacity).fill(null);
  let state: HashTableState = {
    capacity,
    buckets: buckets.slice(),
    occupied: buckets.map(() => false),
    insertedKey: null,
    activeBucket: null,
    colliding: [],
    probes: 0,
    inserts: 0,
    message: `Empty table with ${capacity} buckets. Hash: bucket = key mod ${capacity}.`,
    complete: false,
  };
  const states = [state];
  let probes = 0;
  let inserts = 0;
  for (const event of insertEvents(keys, capacity)) {
    if (event.type === "insert") {
      probes = event.probe;
      if (!event.placed) {
        const bucketsNow = state.buckets;
        state = { ...state, activeBucket: event.index, insertedKey: event.key, colliding: [...state.colliding, event.index], probes, message: `Collision at bucket ${event.index}: ${bucketsNow[event.index]} is already there, so probe forward.` };
        states.push(state);
      } else {
        const next = state.buckets.slice(),
          occupied = state.occupied.slice();
        next[event.index] = event.key;
        occupied[event.index] = true;
        inserts += 1;
        state = { ...state, buckets: next, occupied, insertedKey: event.key, activeBucket: event.index, colliding: [], probes, inserts, message: probes > 0 ? `Placed ${event.key} in bucket ${event.index} after ${probes} probed collision${probes === 1 ? "" : "s"}.` : `Placed ${event.key} in bucket ${event.index} (${event.key} mod ${capacity} = ${event.index}).` };
        states.push(state);
      }
    } else if (event.type === "complete") {
      state = { ...state, activeBucket: null, insertedKey: null, colliding: [], probes: 0, complete: true, message: `${inserts} keys placed in ${capacity} buckets. The load factor is ${(inserts / capacity).toFixed(2)}.` };
      states.push(state);
    }
  }
  return states;
}
