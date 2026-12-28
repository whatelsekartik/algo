// Runtime creation can dominate a cold worker. Charge code from the first
// QuickJS interrupt poll. The outer worker timeout still includes all startup.
export function executionBudget(now: () => number = () => performance.now()) {
  let deadline: number | undefined;
  let polls = 0;
  return () => {
    const current = now();
    deadline ??= current + 850;
    return ++polls > 1200 || current >= deadline;
  };
}
