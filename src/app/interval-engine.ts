export type Interval = { id: number; start: number; end: number };
export type IntervalEvent = {
  type: "consider";
  index: number; // index into the END-SORTED order
  interval: Interval;
  chosen: boolean;
  lastEnd: number;
  message: string;
} | {
  type: "complete";
  chosen: number[]; // ids of chosen intervals, in order
  message: string;
};
export type IntervalState = {
  ordered: Interval[]; // sorted by (end, start) — the order the algorithm visits
  considered: number[]; // indices in `ordered` already decided
  chosen: number[]; // indices in `ordered` selected
  skipped: number[]; // indices in `ordered` skipped
  current: number | null; // index in `ordered` under consideration
  message: string;
  complete: boolean;
};

const MAX_INTERVALS = 8;
const MAX_TIME = 30;

export function validateIntervals(raw: Interval[]): string | null {
  if (!raw.length || raw.length > MAX_INTERVALS) return `Use 1 to ${MAX_INTERVALS} intervals.`;
  for (const iv of raw) {
    if (!Number.isFinite(iv.start) || !Number.isFinite(iv.end)) return "Times must be numbers.";
    if (iv.start < 0 || iv.end > MAX_TIME) return `Times must be between 0 and ${MAX_TIME}.`;
    if (iv.start >= iv.end) return "Each interval needs start < end.";
  }
  return null;
}

function normalize(input: Interval[]): Interval[] {
  return input
    .map((interval, index) => ({ ...interval, id: interval.id ?? index }))
    .sort((x, y) => x.end - y.end || x.start - y.start);
}

/** Canonical greedy: sort by end, take if it starts at or after the last taken end. */
export function intervalEvents(input: Interval[]): IntervalEvent[] {
  const error = validateIntervals(input);
  if (error) throw new Error(error);
  const ordered = normalize(input);
  const events: IntervalEvent[] = [];
  let lastEnd = 0;
  const chosenIds: number[] = [];
  ordered.forEach((interval, index) => {
    const fits = interval.start >= lastEnd;
    events.push({
      type: "consider",
      index,
      interval,
      chosen: fits,
      lastEnd,
      message: fits
        ? `[${interval.start}, ${interval.end}) starts at or after ${lastEnd} — take it and set last end to ${interval.end}.`
        : `[${interval.start}, ${interval.end}) starts before ${lastEnd} — skip it to keep the previous choices.`,
    });
    if (fits) {
      lastEnd = interval.end;
      chosenIds.push(interval.id);
    }
  });
  events.push({ type: "complete", chosen: chosenIds, message: `Done. ${chosenIds.length} non-overlapping intervals chosen.` });
  return events;
}

export function intervalStates(input: Interval[]): IntervalState[] {
  const error = validateIntervals(input);
  if (error) throw new Error(error);
  const events = intervalEvents(input);
  const ordered = normalize(input);
  let state: IntervalState = { ordered, considered: [], chosen: [], skipped: [], current: null, message: "Sorted by end time. Press play to consider each interval.", complete: false };
  const states = [state];
  for (const event of events) {
    if (event.type === "consider") {
      const considered = [...state.considered, event.index];
      const chosen = event.chosen ? [...state.chosen, event.index] : state.chosen;
      const skipped = event.chosen ? state.skipped : [...state.skipped, event.index];
      state = { ...state, considered, chosen, skipped, current: event.index, message: event.message };
    } else {
      state = { ...state, current: null, complete: true, message: event.message };
    }
    states.push(state);
  }
  return states;
}

export const INTERVAL_MAX_TIME = MAX_TIME;
export const INTERVAL_MAX = MAX_INTERVALS;
