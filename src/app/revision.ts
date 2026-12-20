export type Revision = { due: number; stage: number };
const DAY = 24 * 60 * 60 * 1000;
const INTERVALS = [1, 3, 7, 14, 30];
/** Manual self-assessment, not a prediction of mastery. */
export function nextRevision(previous: Revision | null, recalled: boolean, now: number): Revision {
  if (!Number.isSafeInteger(now) || now < 0) throw new Error("Invalid timestamp");
  const stage = recalled ? Math.min((previous?.stage ?? -1) + 1, INTERVALS.length - 1) : 0;
  return { stage, due: now + INTERVALS[stage] * DAY };
}
export function parseRevision(value: string | undefined): Revision | null {
  if (!value) return null;
  try {
    const data = JSON.parse(value);
    if (typeof data !== "object" || !data || Object.keys(data).sort().join(",") !== "due,stage" || !Number.isSafeInteger(data.due) || data.due < 0 || !Number.isInteger(data.stage) || data.stage < 0 || data.stage >= INTERVALS.length) return null;
    return { due: data.due, stage: data.stage };
  } catch { return null; }
}
