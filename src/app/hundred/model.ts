export const topics = [
  [
    "Arrays & hashing",
    "moving-targets",
    "hash",
    "For a target sum, look up the complement before inserting the current index. This prevents matching an element with itself.",
    "Expected O(n) time and O(n) space for one pass.",
  ],
  [
    "Two pointers & windows",
    "moving-targets",
    "studio/p-no-repeat",
    "Expand the right boundary. While the invariant fails, evict from the left. For a minimum covering window, shrink while it still holds.",
    "O(n) when both boundaries advance only forward with constant work per move.",
  ],
  [
    "Stacks & search",
    "split-second",
    "lab/binary",
    "For the first true predicate keep [lo, hi) undecided. Move hi to mid on success and lo to mid + 1 otherwise. For next-greater queries keep unresolved indices in decreasing value order.",
    "O(log n) binary search. O(n) total stack operations.",
  ],
  [
    "Linked lists",
    "under-the-hood",
    "linkedlist",
    "Before changing next, save the successor. Advance previous and current separately. A dummy head eliminates special cases when deleting the first node.",
    "O(n) traversal and O(1) extra space for in-place reversal.",
  ],
  [
    "Trees",
    "root-access",
    "tree",
    "Define the result for null first. Combine child results after recursion for height or diameter. Use a queue for levels and track the original level size.",
    "O(n) traversal, O(height) recursive stack or O(width) queue.",
  ],
  [
    "Heaps & backtracking",
    "rabbit-hole",
    "studio/subsets",
    "A bounded min heap keeps the largest k elements. In a decision tree choose, recurse, undo. Copy a path when emitting it.",
    "O(n log k) for selection with k ≥ 2. Enumerating subsets visits at least 2ⁿ states.",
  ],
  [
    "Graphs",
    "six-degrees",
    "studio/bfs",
    "Mark a vertex when adding it to the queue. Use BFS for equal edge costs, Dijkstra for nonnegative weights and a topological order for acyclic dependencies.",
    "O(V + E) BFS with adjacency lists.",
  ],
  [
    "Dynamic programming I",
    "deja-vu",
    "studio/coins",
    "Name the subproblem and its impossible value. For minimum coins, dp[0] = 0 and all other states begin at infinity. Try each last coin that fits.",
    "O(amount × denominations) time and O(amount) space.",
  ],
  [
    "Dynamic programming II & greedy",
    "deja-vu",
    "edit-distance",
    "For two sequences, label both prefix lengths. Compute smaller prefixes first. Only replace DP with a greedy choice if you can prove that choice preserves an optimum.",
    "A full m by n edit table costs O(mn) time and space.",
  ],
  [
    "Intervals, tries & bits",
    "signal-hunt",
    "studio/trie",
    "For intervals, decide whether touching counts before sorting. For tries, separate terminal flags from prefix existence. XOR cancels equal pairs.",
    "O(n log n) interval sorting. O(word length) trie lookup with constant-time edges.",
  ],
] as const;
export type Work = Record<string, string>;
export function status(d: Work, id: number) {
  if (d["hm-" + id]) return "Mastered";
  if (d["hs-" + id]) return "Solved";
  return d["ha-" + id] ? "Attempted" : "New";
}
export function validHundred(k: string, v: string) {
  if (/^hday-[0-9]{8}$/.test(k)) return v === "yes";
  const match = /^(hs|ha|hm|hb|hn|hd[0-3]|hr)-(100|[1-9][0-9]?)$/.exec(k);
  if (!match) return false;
  if (match[1] === "hn" || match[1].startsWith("hd")) return v.length <= 40000;
  if (match[1] === "hb") return v === "" || v === "yes";
  return v === "" || /^\d{13}$/.test(v);
}
export const due = (d: Work, id: number, now: number) =>
  Boolean(d["hr-" + id] && Number(d["hr-" + id]) <= now);
export function record(
  d: Work,
  id: number,
  ok: boolean,
  now: number,
  assisted: boolean,
) {
  const edits: Work = { [dayKey(now)]: "yes", ["ha-" + id]: String(now) };
  if (ok) edits["hs-" + id] = String(now);
  const mastered = ok && !assisted && !!d["hs-" + id] && due(d, id, now);
  if (mastered || !ok) edits["hm-" + id] = mastered ? String(now) : "";
  if (!ok || !d["hs-" + id] || due(d, id, now))
    edits["hr-" + id] = String(now + (mastered ? 7 : ok ? 2 : 0) * 86400000);
  return edits;
}
export function dayKey(time: number) {
  const d = new Date(time);
  return (
    "hday-" +
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("")
  );
}
export function activitySummary(data: Work, now: number) {
  const d = new Date(now);
  d.setHours(12, 0, 0, 0);
  let streak = 0;
  const days = [];
  for (let i = 0; i < 28 || i === streak; i++) {
    const active = !!data[dayKey(d.getTime())];
    if (i === streak && active) streak++;
    if (i < 28)
      days.unshift({ date: d.toLocaleDateString(), day: d.getDate(), active });
    d.setDate(d.getDate() - 1);
  }
  return { days, streak };
}
