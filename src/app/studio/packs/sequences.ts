import { family } from "./define.ts";
const pair = family(1, "strip", "a:sorted");
const win = family(3, "strip", "s:text");
const intervals = family(4, "strip", "a:pairs");
const cycle = family(5, "strip", "a:nums");
const search = family(16, "strip", "a:sorted t:num");
const matrix = family(16, "canvas", "a:grid t:num", "board");
const greedy = family(20, "strip", "s:text");
const ordered = family(26, "strip", "a:nums");
const prefix = family(29, "strip", "a:nums t:num");

const triple = `for (let i = 0; i < a.length - 2; i++) {
  let l = i + 1,
    r = a.length - 1
  while (l < r) {
    const sum = a[i] + a[l] + a[r]
    trace("compare", "Anchor " + a[i] + ", check both ends", { active: [i, l, r], vars: { i, l, r, sum } }, 2)
`;
const distinct = `let l = 0,
  best = 0
const freq = new Map()
for (let r = 0; r < a.length; r++) {
  freq.set(a[r], (freq.get(a[r]) || 0) + 1)
  trace(
    "expand",
    "Add a value to the window",
    { active: [l, r], vars: { l, r, distinct: freq.size }, aux: [...freq].map(String) },
    2,
  )
  while (freq.size > k) {
    const x = a[l++]
    if (freq.get(x) === 1) freq.delete(x)
    else freq.set(x, freq.get(x) - 1)
    trace(
      "shrink",
      "Release one value from the left",
      { active: [l, r], vars: { l, r, distinct: freq.size }, aux: [...freq].map(String) },
      2,
    )
  }
  best = Math.max(best, r - l + 1)
}
return best`;
const matches = `if (!p.length) throw Error("Supply a nonempty pattern.")
const need = new Map(),
  out = []
for (const x of p) need.set(x, (need.get(x) || 0) + 1)
let missing = p.length
for (let r = 0; r < s.length; r++) {
  const x = s[r],
    l = Math.max(0, r + 1 - p.length)
  if (need.get(x) > 0) missing--
  need.set(x, (need.get(x) || 0) - 1)
  if (l) {
    const y = s[l - 1]
    need.set(y, need.get(y) + 1)
    if (need.get(y) > 0) missing++
  }
  trace(
    "compare",
    "Inspect character deficits",
    { active: [l, r], vars: { l, r, missing }, aux: [...need].map(String) },
    2,
  )
  if (!missing) out.push(l)
}
`;
const merge = `a.sort((x, y) => x[0] - y[0])
const out = []
for (let i = 0; i < a.length; i++) {
  const [l, r] = a[i]
  if (l >= r) throw Error("Each interval needs a positive duration.")
  const tail = out.at(-1)
  if (tail && tail[1] >= l) tail[1] = Math.max(tail[1], r)
  else out.push([l, r])
  trace(
    "merge",
    "Extend the last span or begin a new one",
    { values: a.map(String), active: [i], aux: out.map(String), vars: { i } },
    2,
  )
}
`;
const place = `const n = a.length
let i = 0
while (i < n) {
  const j = a[i] - 1
  if (j >= 0 && j < n && a[i] !== a[j]) {
    ;[a[i], a[j]] = [a[j], a[i]]
    trace("swap", "Move a value to its one-based slot", { values: a, active: [i, j], vars: { i, j } }, 2)
  } else {
    trace("visit", "This slot cannot place another value", { values: a, active: [i], vars: { i } }, 2)
    i++
  }
}
const missing = [],
  extra = []
for (let j = 0; j < n; j++)
  if (a[j] !== j + 1) {
    missing.push(j + 1)
    extra.push(a[j])
    trace("inspect", "Record an unmatched position", { active: [j], aux: missing, vars: { j, extra } }, 2)
  }
`;
const lower = `function boundary(strict) {
  let l = 0,
    r = a.length
  while (l < r) {
    const mid = Math.floor((l + r) / 2)
    trace(
      "compare",
      strict ? "Find first strictly greater" : "Find first at least the target",
      { active: [mid], vars: { l, r: r - 1, mid, t } },
      2,
    )
    if (a[mid] < t || (strict && a[mid] === t)) l = mid + 1
    else r = mid
  }
  return l
}
`;
const minimum = `while (l < r) {
  const mid = Math.floor((l + r) / 2)
  const ok = feasible(mid)
  trace(
    "probe",
    ok ? "Try a smaller limit" : "Increase the lower bound",
    { active: [], vars: { minLimit: l, maxLimit: r, candidate: mid, ok } },
    2,
  )
  if (ok) r = mid
  else l = mid + 1
}
return l`;
const peak = `let l = 0,
  r = a.length - 1
while (l < r) {
  const mid = Math.floor((l + r) / 2)
  trace("compare", "Check the direction of the slope", { active: [mid, mid + 1], vars: { l, r, mid } }, 2)
  if (a[mid] < a[mid + 1]) l = mid + 1
  else r = mid
}
const peak = l
if (a.some((v, i) => i && (i <= peak ? v <= a[i - 1] : v >= a[i - 1])))
  throw Error("Use a strict rise then a strict fall. Either side may be empty.")
`;
const rotation = `if (new Set(a).size !== a.length || a.filter((v, i) => v > a[(i + 1) % a.length]).length > 1)
  throw Error("Rotate an increasing array of distinct numbers.")
let l = 0,
  r = a.length - 1
while (l < r) {
  const mid = Math.floor((l + r) / 2)
  trace("compare", "Locate the break in ascending order", { active: [mid, r], vars: { l, r, mid } }, 2)
  if (a[mid] > a[r]) l = mid + 1
  else r = mid
}
const shift = l
`;
export const sequences = [
  pair(
    "pair",
    "Pair sum",
    "Return indices adding to t. Start at opposite ends, stop at the first match or return [].",
    "A sum below t rules out the current left value even with its largest partner.",
    "O(n)",
    `let l = 0,
  r = a.length - 1
while (l < r) {
  const sum = a[l] + a[r]
  trace("compare", "Compare the two ends with the goal", { active: [l, r], vars: { l, r, sum, t } }, 2)
  if (sum === t) return [l, r]
  if (sum < t) l++
  else r--
}
return []`,
    [
      [[1, 3, 4, 8], 7, [1, 2]],
      [[], 3, []],
      [[3, 3], 6, [0, 1]],
    ],
    "a:sorted t:num",
    "O(1)",
  ),
  pair(
    "compact",
    "Compact sorted runs",
    "Keep one copy of each value in order. Return the compacted prefix.",
    "Only copy the first value of a new run to the next write position.",
    "O(n)",
    `let write = 0
for (let read = 0; read < a.length; read++) {
  if (!write || a[read] !== a[write - 1]) a[write++] = a[read]
  trace(
    "write",
    "Keep the compacted prefix",
    { values: a, active: [read, write - 1], vars: { read, write }, aux: a.slice(0, write) },
    2,
  )
}
return a.slice(0, write)`,
    [
      [
        [2, 2, 3, 4, 4],
        [2, 3, 4],
      ],
      [[], []],
      [[9, 9], [9]],
    ],
  ),
  pair(
    "squares",
    "Sorted squares",
    "Square every integer while retaining ascending order in the result.",
    "The largest magnitude left is always at an endpoint. Fill the output from the back.",
    "O(n)",
    `const out = Array(a.length).fill(null)
let l = 0,
  r = a.length - 1
for (let i = r; i >= 0; i--) {
  const j = Math.abs(a[l]) > Math.abs(a[r]) ? l : r
  out[i] = a[j] ** 2
  trace("write", "Place the larger square", { active: [j], vars: { l, r, outputIndex: i }, aux: out }, 2)
  if (j === l) l++
  else r--
}
return out`,
    [
      [
        [-4, -1, 2, 3],
        [1, 4, 9, 16],
      ],
      [[], []],
      [
        [-2, 2],
        [4, 4],
      ],
    ],
  ),
  pair(
    "three-zero",
    "Zero-sum triples",
    "List unique zero-sum value triples in lexicographic order.",
    "Fix the smallest element, then narrow the remaining interval. Store each value triple only once.",
    "O(n²)",
    `const out = new Map()
` +
      triple +
      `    if (sum === 0) {
      const row = [a[i], a[l], a[r]]
      out.set(String(row), row)
      trace("record", "Save a zero-sum triple", { aux: row, vars: { i, l, r, count: out.size } }, 2)
    }
    if (sum <= 0) l++
    else r--
  }
}
return [...out.values()]`,
    [
      [
        [-2, -1, 0, 1, 2],
        [
          [-2, 0, 2],
          [-1, 0, 1],
        ],
      ],
      [[], []],
      [[0, 0, 0, 0], [[0, 0, 0]]],
    ],
    undefined,
    "O(n²)",
  ),
  pair(
    "three-near",
    "Nearest triple sum",
    "Find the closest three-value sum to t. Prefer the smaller sum on ties. Return null for fewer than three entries.",
    "Moving a pointer toward t discards sums at least as far away for this anchor.",
    "O(n²)",
    `let best = null
` +
      triple +
      `    if (
      best === null ||
      Math.abs(sum - t) < Math.abs(best - t) ||
      (Math.abs(sum - t) === Math.abs(best - t) && sum < best)
    ) {
      best = sum
      trace("record", "A closer sum or a better tie", { vars: { i, l, r, best, t } }, 2)
    }
    if (sum < t) l++
    else r--
  }
}
return best`,
    [
      [[-3, 1, 3, 5], 2, 1],
      [[], 3, null],
      [[1, 1, 1], 3, 3],
    ],
    "a:sorted t:num",
    "O(1)",
  ),
  pair(
    "three-less",
    "Triples below budget",
    "Count triples of distinct positions whose total is strictly below t.",
    "When the right endpoint fits, every smaller partner in the gap fits too.",
    "O(n²)",
    `let count = 0
` +
      triple +
      `    if (sum < t) {
      count += r - l
      trace("count", "Every partner up to the right end fits", { vars: { i, l, r, count } }, 2)
      l++
    } else r--
  }
}
return count`,
    [
      [[-1, 1, 2, 4], 5, 2],
      [[1], 3, 0],
      [[1, 1, 1, 1], 4, 4],
    ],
    "a:sorted t:num",
    "O(1)",
  ),
  pair(
    "products",
    "Product windows",
    "List contiguous runs with product below t, ordered by end index then shortest first.",
    "With positive integers, every suffix of a fitting window also fits.",
    "O(n + output size)",
    `if (t <= 1) return []
let l = 0,
  product = 1
const out = []
for (let r = 0; r < a.length; r++) {
  product *= a[r]
  while (product >= t) product /= a[l++]
  for (let j = r; j >= l; j--) out.push(a.slice(j, r + 1))
  trace("count", "Emit every qualifying suffix", { active: [r], vars: { l, r, product, total: out.length } }, 2)
}
return out`,
    [
      [[2, 4, 3], 10, [[2], [4], [2, 4], [3]]],
      [[], 9, []],
      [[2], 2, []],
    ],
    "a:pos t:num",
    "O(n + output size)",
  ),
  pair(
    "flag",
    "Three-way partition",
    "Group 0, 1 and 2 in ascending order. Only these three codes are allowed.",
    "Swap twos to the unexamined right edge. Inspect the replacement before advancing.",
    "O(n)",
    `if (a.some((x) => x < 0 || x > 2)) throw Error("Expected 0, 1 or 2.")
let l = 0,
  r = a.length - 1,
  i = 0
while (i <= r) {
  const j = a[i] === 0 ? l : a[i] === 2 ? r : i,
    x = a[i]
  ;[a[i], a[j]] = [a[j], a[i]]
  trace("partition", "Place code " + x, { values: a, active: [i, j], vars: { l, r, i } }, 2)
  if (x === 2) r--
  else {
    if (x === 0) l++
    i++
  }
}
return a`,
    [
      [
        [2, 1, 0, 2, 0],
        [0, 0, 1, 2, 2],
      ],
      [[], []],
      [
        [1, 1],
        [1, 1],
      ],
    ],
    "a:nums",
    "O(1)",
  ),
  pair(
    "four-sum",
    "Four-value balance",
    "For up to nine values, list unique sorted quadruples adding to t in lexicographic order.",
    "Fix two sorted anchors, then sweep the remaining ends toward each other.",
    "O(n³)",
    `a.sort((x, y) => x - y)
const out = new Map()
for (let i = 0; i < a.length - 3; i++)
  for (let j = i + 1; j < a.length - 2; j++) {
    let l = j + 1,
      r = a.length - 1
    while (l < r) {
      const row = [a[i], a[j], a[l], a[r]],
        sum = row.reduce((x, y) => x + y)
      trace(
        "compare",
        "Check a four-value sum",
        { values: a, active: [i, j, l, r], vars: { i, j, l, r, sum, t } },
        2,
      )
      if (sum === t) {
        out.set(String(row), row)
        trace("record", "Save a matching quadruple", { aux: row, vars: { i, j, l, r, count: out.size } }, 2)
      }
      if (sum <= t) l++
      else r--
    }
  }
return [...out.values()]`,
    [
      [[4, 1, -1, 0, 2], 4, [[-1, 0, 1, 4]]],
      [[], 4, []],
      [[2, 2, 2, 2, 2], 8, [[2, 2, 2, 2]]],
    ],
    "a:small t:num",
    "O(n³)",
  ),
  pair(
    "backspace",
    "Compare edited text",
    "Check whether s and t match after # deletes the previous character when available.",
    "Scan backward, spending deletion credits before comparing visible characters.",
    "O(n + m)",
    `function visible(a, i) {
  let skip = 0
  while (i >= 0) {
    trace("scan", "Find the next visible character", { values: [...a], active: [i], vars: { i, skip } }, 2)
    if (a[i] === "#") skip++
    else if (skip) skip--
    else break
    i--
  }
  return i
}
let i = s.length - 1,
  j = t.length - 1
while (i >= 0 || j >= 0) {
  i = visible(s, i)
  j = visible(t, j)
  if (s[i] !== t[j]) return false
  i--
  j--
}
return true`,
    [
      ["abc#", "ax#b", true],
      ["", "##", true],
      ["a", "b", false],
    ],
    "s:text t:text",
    "O(1)",
  ),
  pair(
    "unsorted",
    "Smallest repair window",
    "Return the shortest length of a contiguous block whose sorting would fix the array.",
    "A value below the running maximum must move. Scan from the other end for the first value above its suffix minimum.",
    "O(n)",
    `let r = -1,
  l = 0,
  hi = -Infinity,
  lo = Infinity
for (let i = 0; i < a.length; i++) {
  const j = a.length - 1 - i
  hi = Math.max(hi, a[i])
  lo = Math.min(lo, a[j])
  if (a[i] < hi) r = i
  if (a[j] > lo) l = j
  trace(
    "inspect",
    "Extend the repair boundaries on inversions",
    { active: [i, j], vars: { i, j, l, r, maxSoFar: hi, minSoFar: lo } },
    2,
  )
}
return r < 0 ? 0 : r - l + 1`,
    [
      [[1, 4, 3, 2, 5], 3],
      [[], 0],
      [[1, 1], 0],
    ],
    "a:nums",
    "O(1)",
  ),

  win(
    "window-sum",
    "Peak fixed sum",
    "Find the maximum sum over exactly k adjacent entries, or null if none fit.",
    "Only two entries change when the window slides one position.",
    "O(n)",
    `let sum = 0,
  best = null
for (let r = 0; r < a.length; r++) {
  sum += a[r]
  if (r >= k) sum -= a[r - k]
  const l = Math.max(0, r - k + 1)
  if (r >= k - 1) best = best === null ? sum : Math.max(sum, best)
  trace(
    "slide",
    "Add the incoming value and remove any expired one",
    { active: [l, r], vars: { l, r, sum, best } },
    2,
  )
}
return best`,
    [
      [[3, 1, 4, 2], 2, 6],
      [[], 1, null],
      [[-3, -1], 1, -1],
    ],
    "a:nums k:k",
    "O(1)",
  ),
  win(
    "min-sum",
    "Shortest target window",
    "Return the shortest nonempty run with sum at least positive t, or zero.",
    "With positive values, trimming a fitting window can only lower its sum.",
    "O(n)",
    `if (t < 1) throw Error("Use a positive target.")
let sum = 0,
  l = 0,
  best = 0
for (let r = 0; r < a.length; r++) {
  sum += a[r]
  trace("expand", "Add the new value", { active: [l, r], vars: { l, r, sum, t } }, 2)
  while (sum >= t) {
    if (!best || r - l + 1 < best) best = r - l + 1
    trace("shrink", "Try a shorter qualifying window", { active: [l, r], vars: { l, r, sum, best } }, 2)
    sum -= a[l++]
  }
}
return best`,
    [
      [[3, 1, 4, 2], 6, 2],
      [[], 3, 0],
      [[2], 3, 0],
    ],
    "a:pos t:num",
    "O(1)",
  ),
  win(
    "k-symbols",
    "K distinct symbols",
    "Find the longest substring using at most k distinct symbols. Return its length.",
    "Track counts so that a symbol leaves the map only on its final removal.",
    "O(n)",
    distinct,
    [
      ["aabcbb", 2, 4],
      ["", 1, 0],
      ["aaaa", 1, 4],
    ],
    "a:text k:k",
    "O(k)",
  ),
  win(
    "baskets",
    "Two baskets",
    "Collect the longest adjacent run of fruit codes using at most two basket types. Return its length.",
    "Shrink until two varieties remain whenever a third arrives.",
    "O(n)",
    "const k=2\n" + distinct,
    [
      [[1, 2, 1, 3, 3], 3],
      [[], 0],
      [[7], 1],
    ],
    "a:nums",
    "O(1)",
  ),
  win(
    "no-repeat",
    "Unique substring",
    "Find the length of the longest run without repeated characters.",
    "Jump just beyond the previous occurrence, keeping the left edge monotone.",
    "O(n)",
    `const last = new Map()
let l = 0,
  best = 0
for (let r = 0; r < s.length; r++) {
  if (last.has(s[r])) l = Math.max(l, last.get(s[r]) + 1)
  last.set(s[r], r)
  best = Math.max(best, r - l + 1)
  trace(
    "slide",
    "Exclude the repeated character",
    { active: [l, r], vars: { l, r, best }, aux: [...last].map(String) },
    2,
  )
}
return best`,
    [
      ["abcaef", 5],
      ["", 0],
      ["abba", 2],
    ],
  ),
  win(
    "replacements",
    "Uniform after edits",
    "How long a substring can become uniform after at most k substitutions?",
    "Keep the most frequent character. The others determine the exact cost.",
    "O(n × alphabet)",
    `let l = 0,
  best = 0
const counts = new Map()
for (let r = 0; r < s.length; r++) {
  counts.set(s[r], (counts.get(s[r]) || 0) + 1)
  while (r - l + 1 - Math.max(...counts.values()) > k) {
    const x = s[l++]
    counts.set(x, counts.get(x) - 1)
  }
  best = Math.max(best, r - l + 1)
  trace(
    "slide",
    "Keep the edit cost within budget",
    { active: [l, r], vars: { l, r, best, k }, aux: [...counts].map(String) },
    2,
  )
}
return best`,
    [
      ["bbacbb", 2, 6],
      ["", 0, 0],
      ["xy", 0, 1],
    ],
    "s:text k:count",
    "O(alphabet)",
  ),
  win(
    "flip-zeros",
    "Longest run of ones",
    "Given binary entries, return the longest run achievable by flipping at most k zeros.",
    "A counter of zeros measures the flips needed by the current window.",
    "O(n)",
    `if (a.some((x) => x !== 0 && x !== 1)) throw Error("Supply only zeros and ones.")
let l = 0,
  best = 0,
  zeros = 0
for (let r = 0; r < a.length; r++) {
  if (!a[r]) zeros++
  while (zeros > k) if (!a[l++]) zeros--
  best = Math.max(best, r - l + 1)
  trace("slide", "Count zero positions requiring a flip", { active: [r], vars: { l, r, best, zeros } }, 2)
}
return best`,
    [
      [[1, 0, 1, 1, 0], 1, 4],
      [[], 2, 0],
      [[0], 0, 0],
    ],
    "a:nums k:count",
    "O(1)",
  ),
  win(
    "permutation",
    "Permutation inside text",
    "Does any substring of s rearrange to nonempty p?",
    "Maintain deficits over exactly the length of p. Zero missing copies means a match.",
    "O(n + m)",
    matches + "return out.length>0",
    [
      ["night", "thg", true],
      ["", "a", false],
      ["aab", "abb", false],
    ],
    "s:text p:text",
  ),
  win(
    "anagrams",
    "All anagram starts",
    "List starting offsets of substrings of s that rearrange to nonempty p.",
    "Every fixed-length window with no missing copies gives a start. Overlaps count.",
    "O(n + m)",
    matches + "return out",
    [
      ["babab", "ab", [0, 1, 2, 3]],
      ["", "x", []],
      ["aaa", "aa", [0, 1]],
    ],
    "s:text p:text",
  ),
  win(
    "cover",
    "Minimum character cover",
    "Return the earliest shortest substring of s covering all copies in p. Use empty text if impossible or p is empty.",
    "While all required copies are present, advance the left edge to minimize length.",
    "O(n + m)",
    `if (!p) return ""
const need = new Map()
for (const x of p) need.set(x, (need.get(x) || 0) + 1)
let l = 0,
  missing = p.length,
  start = 0,
  size = Infinity
for (let r = 0; r < s.length; r++) {
  const x = s[r]
  if (need.get(x) > 0) missing--
  need.set(x, (need.get(x) || 0) - 1)
  trace(
    "expand",
    "Check remaining demand",
    { active: [l, r], vars: { l, r, missing }, aux: [...need].map(String) },
    2,
  )
  while (!missing) {
    if (r - l + 1 < size) {
      start = l
      size = r - l + 1
    }
    trace("shrink", "Try removing the left symbol", { active: [l, r], vars: { l, r, bestStart: start, size } }, 2)
    const y = s[l++]
    need.set(y, need.get(y) + 1)
    if (need.get(y) > 0) missing++
  }
}
return size === Infinity ? "" : s.slice(start, start + size)`,
    [
      ["azbbaa", "aab", "baa"],
      ["", "a", ""],
      ["a", "aa", ""],
    ],
    "s:text p:text",
  ),
  win(
    "word-window",
    "Word tiles",
    "Find offsets where equal-width words appear contiguously, once per supplied copy in any order. No words gives [].",
    "Take a fresh inventory per start and consume whole tiles, including duplicates.",
    "O(n × total word length)",
    `if (!words.length) return []
const w = words[0].length,
  n = w * words.length,
  out = [],
  counts = new Map()
for (const x of words) {
  if (x.length !== w) throw Error("Choose equal word lengths.")
  counts.set(x, (counts.get(x) || 0) + 1)
}
for (let l = 0; l + n <= s.length; l++) {
  const stock = new Map(counts)
  for (let i = l; i < l + n; i += w) {
    const x = s.slice(i, i + w)
    trace("compare", "Try tile " + x, { active: [i], vars: { l, r: l + n - 1, i }, aux: [...stock].map(String) }, 2)
    if (!stock.get(x)) break
    stock.set(x, stock.get(x) - 1)
    if (i + w === l + n) out.push(l)
  }
}
return out`,
    [
      ["abxyab", ["xy", "ab"], [0, 2]],
      ["", [], []],
      ["aaa", ["a", "a"], [0, 1]],
    ],
    "s:text words:words",
    "O(n + total word length)",
  ),

  intervals(
    "union",
    "Merge reservations",
    "Merge touching or overlapping positive-duration intervals and return them by start time.",
    "Sort by start. A new span only needs to check the current merged tail.",
    "O(n log n)",
    merge + "return out",
    [
      [
        [
          [4, 6],
          [1, 4],
          [9, 10],
        ],
        [
          [1, 6],
          [9, 10],
        ],
      ],
      [[], []],
      [
        [
          [2, 5],
          [2, 5],
        ],
        [[2, 5]],
      ],
    ],
  ),
  intervals(
    "insert-span",
    "Insert a reservation",
    "Add [start,end] and combine all touching or overlapping positive-duration intervals.",
    "Include the new span in start order, then extend the running right endpoint.",
    "O(n log n)",
    "a.push([start,end])\n" + merge + "return out",
    [
      [
        [
          [1, 3],
          [4, 6],
        ],
        3,
        5,
        [[1, 6]],
      ],
      [[], 2, 3, [[2, 3]]],
      [[[1, 5]], 2, 3, [[1, 5]]],
    ],
    "a:pairs start:num end:num",
  ),
  intervals(
    "intersect",
    "Shared time",
    "Intersect two sorted schedules of disjoint half-open intervals with positive length. Ignore zero-length contacts.",
    "After comparing two spans, the earlier ending one cannot overlap another span on the opposite side.",
    "O(n + m)",
    `for (const list of [a, b])
  if (list.some(([l, r], i) => l >= r || (i && l < list[i - 1][1])))
    throw Error("Sort non-overlapping positive spans.")
let i = 0,
  j = 0
const out = []
while (i < a.length && j < b.length) {
  const start = Math.max(a[i][0], b[j][0]),
    end = Math.min(a[i][1], b[j][1])
  if (start < end) out.push([start, end])
  trace(
    "compare",
    "Check the common duration",
    {
      values: [...a, ...b].map(String),
      active: [i, a.length + j],
      vars: { i, right: a.length + j, sharedStart: start, sharedEnd: end },
      aux: out.map(String),
    },
    2,
  )
  if (a[i][1] < b[j][1]) i++
  else j++
}
return out`,
    [
      [
        [
          [1, 4],
          [5, 7],
        ],
        [[3, 6]],
        [
          [3, 4],
          [5, 6],
        ],
      ],
      [[], [], []],
      [[[1, 2]], [[2, 5]], []],
    ],
    "a:pairs b:pairs",
    "O(n + m)",
  ),
  intervals(
    "conflict",
    "Conflict check",
    "Can one room host all positive-duration appointments? Touching endpoints are allowed.",
    "An overlapping pair in start order conflicts. If no neighbors overlap, no pair can.",
    "O(n log n)",
    `a.sort((x, y) => x[0] - y[0])
if (a.some(([x, y]) => x >= y)) throw Error("Expected positive durations.")
for (let i = 1; i < a.length; i++) {
  trace("compare", "Check adjacent reservations", { values: a.map(String), active: [i - 1, i], vars: { i } }, 2)
  if (a[i][0] < a[i - 1][1]) return false
}
return true`,
    [
      [
        [
          [3, 6],
          [2, 4],
        ],
        false,
      ],
      [[], true],
      [
        [
          [1, 2],
          [2, 4],
        ],
        true,
      ],
    ],
  ),
  ...([false, true] as const).map((load) =>
    intervals(
      load ? "cpu" : "rooms",
      load ? "Peak CPU load" : "Meeting rooms",
      load
        ? "Find peak concurrent load. Provide one positive weight per positive-duration job."
        : "Find the minimum rooms needed for positive-duration reservations. A room is free at its ending time.",
      "Sort endpoint deltas, releasing capacity before allocating it at equal times.",
      "O(n log n)",
      (load
        ? 'if(weights.length!==a.length)throw Error("Expected one weight per job.")'
        : "const weights=a.map(()=>1)") +
        `
const events = []
for (let i = 0; i < a.length; i++) {
  const [start, end] = a[i]
  if (start >= end) throw Error("Each duration must be positive.")
  events.push([start, weights[i], i], [end, -weights[i], i])
}
events.sort((x, y) => x[0] - y[0] || x[1] - y[1])
let current = 0,
  peak = 0
for (const [time, delta, i] of events) {
  current += delta
  peak = Math.max(current, peak)
  trace(
    delta > 0 ? "allocate" : "release",
    "Apply the endpoint change",
    { active: [i], vars: { time, delta, current, peak } },
    2,
  )
}
return peak`,
      load
        ? [
            [
              [
                [1, 4],
                [2, 3],
              ],
              [4, 3],
              7,
            ],
            [[], [], 0],
            [
              [
                [1, 2],
                [2, 4],
              ],
              [2, 5],
              5,
            ],
          ]
        : [
            [
              [
                [1, 4],
                [2, 3],
              ],
              2,
            ],
            [[], 0],
            [
              [
                [1, 2],
                [2, 4],
              ],
              1,
            ],
          ],
      load ? "a:pairs weights:pos" : "a:pairs",
    ),
  ),
  intervals(
    "free-time",
    "Shared breaks",
    "Given all employees’ positive-duration busy intervals in one list, find finite shared gaps inside the workday.",
    "Merge the union of busy time. Every strict gap between consecutive spans is free for all.",
    "O(n log n)",
    merge + `return out.slice(1).map(([start], i) => [out[i][1], start])`,
    [
      [
        [
          [2, 5],
          [1, 3],
          [8, 9],
        ],
        [[5, 8]],
      ],
      [[], []],
      [
        [
          [1, 3],
          [3, 6],
        ],
        [],
      ],
    ],
  ),

  cycle(
    "cyclic",
    "Cyclic sort",
    "Sort a permutation of 1 through n by returning each item to its own slot.",
    "Each nontrivial swap fixes at least one new slot.",
    "O(n)",
    place +
      `if (missing.length) throw Error("Supply a permutation of 1 to n.")
return a`,
    [
      [
        [3, 1, 2],
        [1, 2, 3],
      ],
      [[], []],
      [[1], [1]],
    ],
    "a:nums",
    "O(1)",
  ),
  cycle(
    "gap",
    "One missing label",
    "Given distinct values drawn from 0 through n, which label is absent?",
    "Use slots 1 to n. If every slot fits, zero is the missing label.",
    "O(n)",
    place +
      `if (extra.length > 1 || extra.some((v) => v !== 0)) throw Error("Use distinct labels between 0 and n.")
return missing[0] ?? 0`,
    [
      [[2, 0, 3], 1],
      [[], 0],
      [[1], 0],
    ],
  ),
  cycle(
    "all-gaps",
    "All missing labels",
    "For n values from 1 through n with repeats, return missing labels in ascending order.",
    "After placement, an incorrect index is a missing label.",
    "O(n)",
    place +
      `if (extra.some((v) => v < 1 || v > n)) throw Error("Use labels 1 through n.")
return missing`,
    [
      [
        [4, 2, 2, 4],
        [1, 3],
      ],
      [[], []],
      [[1], []],
    ],
  ),
  cycle(
    "duplicate",
    "Repeated label",
    "Find the one repeated value among n values from 1 through n−1. At least two entries are required.",
    "The repeated label cannot occupy a second home. All unmatched entries must agree.",
    "O(n)",
    place +
      `if (n < 2 || a.some((v) => v < 1 || v >= n) || new Set(extra).size !== 1)
  throw Error("Use exactly one repeated label and values 1 through n−1.")
return extra[0]`,
    [
      [[3, 2, 1, 2], 2],
      [[1, 1], 1],
      [[2, 2, 2], 2],
    ],
  ),
  cycle(
    "all-duplicates",
    "Repeated labels",
    "List each repeated number from 1 through n exactly once in ascending order.",
    "Every extra copy was blocked by another copy in its assigned position.",
    "O(n)",
    place +
      `if (extra.some((v) => v < 1 || v > n)) throw Error("Use labels 1 through n.")
const seen = new Set(extra)
return a.map((_, i) => i + 1).filter((v) => seen.has(v))`,
    [
      [
        [4, 2, 4, 2],
        [2, 4],
      ],
      [[], []],
      [[2, 2, 2], [2]],
    ],
  ),
  cycle(
    "corrupt",
    "Repair a label",
    "A permutation of 1 through n had one entry overwritten by another value already present. Return [duplicate,missing].",
    "Exactly one misplaced value remains when all possible placements finish.",
    "O(n)",
    place +
      `if (extra.length !== 1 || extra[0] < 1 || extra[0] > n)
  throw Error("Use exactly one duplicated and one missing label.")
return [extra[0], missing[0]]`,
    [
      [
        [4, 2, 4, 1],
        [4, 3],
      ],
      [
        [1, 1],
        [1, 2],
      ],
      [
        [2, 2],
        [2, 1],
      ],
    ],
  ),
  cycle(
    "first-positive",
    "First absent positive",
    "Find the smallest missing positive integer. Ignore nonpositive entries.",
    "Only values in 1 through n can occupy useful slots. If all fit, n+1 is absent.",
    "O(n)",
    place + "return missing[0]??n+1",
    [
      [[3, 4, -1, 1], 2],
      [[], 1],
      [[1, 1], 2],
    ],
  ),
  cycle(
    "k-positive",
    "K absent positives",
    "List the first k positive integers missing from a.",
    "Fill gaps within 1 to n, then skip every outlier seen beyond n.",
    "O(n + k)",
    place +
      `const used = new Set(extra)
for (let x = n + 1; missing.length < k; x++) {
  if (!used.has(x)) missing.push(x)
  trace("probe", "Test the next outside candidate", { vars: { x }, aux: missing }, 2)
}
return missing.slice(0, k)`,
    [
      [[3, 4, -1, 1, 6], 3, [2, 5, 7]],
      [[], 1, [1]],
      [[1, 1], 2, [2, 3]],
    ],
    "a:nums k:k",
    "O(n + k)",
  ),

  search(
    "order",
    "Either-direction search",
    "Return the first index of t in a monotone array of either direction. Return −1 if absent.",
    "Infer direction from endpoints, then narrow to the first possible index in that order.",
    "O(log n) search, O(n) validation",
    `const rising = a[0] <= a.at(-1)
if (a.some((v, i) => i && (rising ? v < a[i - 1] : v > a[i - 1]))) throw Error("Sort in either direction.")
let l = 0,
  r = a.length
while (l < r) {
  const mid = (l + r) >> 1
  trace("probe", "Compare under the inferred order", { active: [mid], vars: { l, r: r - 1, mid, rising, t } }, 2)
  if (rising ? a[mid] < t : a[mid] > t) l = mid + 1
  else r = mid
}
return a[l] === t ? l : -1`,
    [
      [[9, 7, 7, 2], 7, 1],
      [[], 0, -1],
      [[1, 2], 3, -1],
    ],
    "a:nums t:num",
    "O(1)",
  ),
  search(
    "ceiling",
    "Ceiling index",
    "Find the first index with value at least t, or −1.",
    "Values below t rule out the entire left part including the midpoint.",
    "O(log n)",
    lower + "const i=boundary(false)\nreturn i===a.length?-1:i",
    [
      [[2, 5, 8], 4, 1],
      [[], 1, -1],
      [[1, 1], 1, 0],
    ],
    undefined,
    "O(1)",
  ),
  search(
    "next-letter",
    "Next symbol",
    "Return the smallest symbol strictly greater than t in nonempty sorted text, wrapping to the first symbol.",
    "Advance past equal characters to find the upper bound.",
    "O(log n) search, O(n) validation",
    lower +
      `if (t.length !== 1 || !a.length || [...a].some((x, i) => i && x < a[i - 1]))
  throw Error("Use sorted nonempty text and one target symbol.")
return a[boundary(true) % a.length]`,
    [
      ["acfh", "c", "f"],
      ["a", "x", "a"],
      ["abb", "b", "a"],
    ],
    "a:text t:text",
  ),
  search(
    "span",
    "Target span",
    "Return first and last indices of t or [−1,−1].",
    "Subtract one from the first strictly greater index to find the last equal index.",
    "O(log n)",
    lower +
      `const i = boundary(false)
return a[i] === t ? [i, boundary(true) - 1] : [-1, -1]`,
    [
      [[1, 2, 2, 3], 2, [1, 2]],
      [[], 2, [-1, -1]],
      [[1], 0, [-1, -1]],
    ],
    undefined,
    "O(1)",
  ),
  search(
    "unbounded",
    "Unknown-length search",
    "Simulate a reader returning undefined beyond the end. Find the first index of t or −1.",
    "Double the probe distance until reaching the target or leaving the readable range, then bisect.",
    "O(log n)",
    `let l = 0,
  r = 1
while (a[r] !== undefined && a[r] < t) {
  trace("expand", "Double the probe distance", { active: [r], vars: { l, r, t } }, 2)
  l = r + 1
  r *= 2
}
while (l < r) {
  const mid = (l + r) >> 1
  trace(
    "probe",
    "An unreadable index is above the target",
    { active: a[mid] === undefined ? [] : [mid], vars: { l, r, mid, t } },
    2,
  )
  if (a[mid] < t) l = mid + 1
  else r = mid
}
return a[l] === t ? l : -1`,
    [
      [[1, 2, 3, 4, 5, 6], 6, 5],
      [[], 3, -1],
      [[1, 1], 1, 0],
    ],
    undefined,
    "O(1)",
  ),
  search(
    "closest",
    "Closest reading",
    "Find the value nearest to t. Prefer smaller ties and return null for empty input.",
    "Compare the two neighbors of the insertion point.",
    "O(log n)",
    lower +
      `const i = boundary(false)
if (!i) return a[0] ?? null
return i === a.length || t - a[i - 1] <= a[i] - t ? a[i - 1] : a[i]`,
    [
      [[1, 3, 8], 2, 1],
      [[], 2, null],
      [[7], 8, 7],
    ],
    undefined,
    "O(1)",
  ),
  search(
    "peak",
    "Bitonic maximum",
    "Find the maximum value of a strict rise followed by a strict fall. Either side may be empty. Empty input gives null.",
    "A rising adjacent pair places the peak to its right.",
    "O(log n) search, O(n) validation",
    peak + "return a[peak]??null",
    [
      [[1, 4, 8, 2], 8],
      [[], null],
      [[2], 2],
    ],
    "a:nums",
    "O(1)",
  ),
  search(
    "mountain",
    "Bitonic search",
    "Find the first index of t on a strict rise followed by a strict fall, or −1. Either side may be empty.",
    "Locate the peak and search the two monotone halves in order.",
    "O(log n) search, O(n) validation",
    peak +
      `for (const rising of [true, false]) {
  l = rising ? 0 : peak + 1
  r = rising ? peak : a.length - 1
  if (!a.length) break
  while (l <= r) {
    const mid = (l + r) >> 1
    trace("probe", "Search the selected slope", { active: [mid], vars: { l, r, mid, rising } }, 2)
    if (a[mid] === t) return mid
    if (rising ? a[mid] < t : a[mid] > t) l = mid + 1
    else r = mid - 1
  }
}
return -1`,
    [
      [[1, 5, 8, 4], 4, 3],
      [[], 1, -1],
      [[1, 2, 1], 1, 0],
    ],
    "a:nums t:num",
    "O(1)",
  ),
  search(
    "rotated",
    "Rotated lookup",
    "Search distinct ascending values rotated by any amount. Return the original input index of t or −1.",
    "Find the smallest value and use modular indexing to read in sorted order.",
    "O(log n) search, O(n) validation",
    rotation +
      `l = 0
r = a.length - 1
while (l <= r) {
  const mid = (l + r) >> 1,
    i = (mid + shift) % a.length
  trace(
    "probe",
    "Convert the virtual index to a physical slot",
    { active: [i], vars: { i, virtual: mid, shift } },
    2,
  )
  if (a[i] === t) return i
  if (a[i] < t) l = mid + 1
  else r = mid - 1
}
return -1`,
    [
      [[4, 7, 1, 2], 2, 3],
      [[], 0, -1],
      [[1], 2, -1],
    ],
    "a:nums t:num",
  ),
  search(
    "rotations",
    "Rotation count",
    "How many right rotations produced this array from distinct ascending entries? Use the smallest count, zero for empty input.",
    "The minimum element marks the original first position.",
    "O(log n) search, O(n) validation",
    rotation + "return shift",
    [
      [[7, 8, 1, 5], 2],
      [[], 0],
      [[2], 0],
    ],
    "a:nums",
  ),
  matrix(
    "matrix",
    "Matrix staircase",
    "In a grid nondecreasing across rows and down columns, does t appear?",
    "Starting at top right eliminates a row for small values and a column for large ones.",
    "O(rows + cols) search, O(rows × cols) validation",
    `if (a.some((row, i) => row.some((x, j) => (i && a[i - 1][j] > x) || (j && row[j - 1] > x))))
  throw Error("Sort each row and column.")
let i = 0,
  j = a[0].length - 1
while (i < a.length && j >= 0) {
  trace(
    "probe",
    "Inspect the remaining top-right corner",
    { active: [i * a[0].length + j], cols: a[0].map((_, index) => index), vars: { row: i, column: j, t } },
    2,
  )
  if (a[i][j] === t) return true
  if (a[i][j] < t) i++
  else j--
}
return false`,
    [
      [
        [
          [1, 4],
          [3, 6],
        ],
        3,
        true,
      ],
      [[[2]], 3, false],
      [[[1, 1]], 1, true],
    ],
    "a:grid t:num",
    "O(1)",
  ),
  search(
    "blooms",
    "Earliest bouquet day",
    "Each flower blooms on its listed day. Find the earliest day to make m disjoint bouquets of k consecutive flowers, or −1.",
    "For a candidate day, consume each completed group. Later days never reduce the count.",
    "O(n log(max + 1))",
    `if (m * k > a.length) return -1
let l = 1,
  r = Math.max(...a)
function feasible(day) {
  let run = 0,
    total = 0
  for (let i = 0; i < a.length; i++) {
    run = a[i] <= day ? run + 1 : 0
    if (run === k) {
      total++
      run = 0
    }
    trace("inspect", "Count disjoint bouquets", { active: [i], vars: { day, run, total } }, 2)
  }
  return total >= m
}
` + minimum,
    [
      [[2, 5, 4, 3], 1, 2, 4],
      [[], 1, 1, -1],
      [[3, 3], 2, 1, 3],
    ],
    "a:pos m:k k:k",
    "O(1)",
  ),
  search(
    "bananas",
    "Banana speed",
    "Find the least positive integer eating rate to finish piles in h hours. Each hour serves one pile. Return −1 when impossible and zero for no piles.",
    "Rounding each pile separately accounts for partial hours. Higher rates never take longer.",
    "O(n log(max + 1))",
    `if (!a.length) return 0
if (h < a.length) return -1
let l = 1,
  r = Math.max(...a)
function feasible(rate) {
  const hours = a.map((x) => Math.ceil(x / rate))
  trace("count", "Round up each pile duration", { aux: hours, vars: { rate, h } }, 2)
  return hours.reduce((x, y) => x + y) <= h
}
` + minimum,
    [
      [[2, 7, 5], 5, 4],
      [[], 2, 0],
      [[1, 1], 1, -1],
    ],
    "a:pos h:k",
  ),
  search(
    "shipping",
    "Shipping capacity",
    "Find the least daily capacity to dispatch the listed weights in order within d days. No parcels require zero capacity.",
    "Pack each day until the next parcel no longer fits. Search between the heaviest parcel and total weight.",
    "O(n log(sum + 1))",
    `if (!a.length) return 0
let l = Math.max(...a),
  r = a.reduce((x, y) => x + y)
function feasible(capacity) {
  let load = 0,
    days = 1
  for (let i = 0; i < a.length; i++) {
    if (load + a[i] > capacity) {
      days++
      load = 0
    }
    load += a[i]
    trace("load", "Add the next parcel", { active: [i], vars: { capacity, days, load } }, 2)
  }
  return days <= d
}
` + minimum,
    [
      [[3, 4, 1, 2], 2, 7],
      [[], 1, 0],
      [[5], 2, 5],
    ],
    "a:pos d:k",
    "O(1)",
  ),
  search(
    "median-two",
    "Median across sorted arrays",
    "Return the median of the combined entries, averaging a central pair. Use null for two empty arrays.",
    "Partition the shorter array so both left partitions contain half the values, rounded up, and no left value exceeds a right value.",
    "O(log(min(n,m) + 2))",
    `if (a.length > b.length) [a, b] = [b, a]
const n = a.length + b.length
if (!n) return null
let l = 0,
  r = a.length
while (l <= r) {
  const i = (l + r) >> 1,
    j = Math.ceil(n / 2) - i
  const x = a[i - 1] ?? -Infinity,
    y = b[j - 1] ?? -Infinity
  const u = a[i] ?? Infinity,
    v = b[j] ?? Infinity
  trace(
    "partition",
    "Test the two cut positions",
    { values: a, aux: b, active: i < a.length ? [i] : [], vars: { cutA: i, cutB: j } },
    2,
  )
  if (x > v) r = i - 1
  else if (y > u) l = i + 1
  else return n % 2 ? Math.max(x, y) : (Math.max(x, y) + Math.min(u, v)) / 2
}`,
    [
      [[1, 5], [3, 7], 4],
      [[], [], null],
      [[], [1], 1],
    ],
    "a:sorted b:sorted",
    "O(1)",
  ),

  greedy(
    "delete-one",
    "One deletion palindrome",
    "Can deleting at most one symbol make the text read the same both ways?",
    "At the first mismatch at least one endpoint must go. Try each once.",
    "O(n)",
    `function check(l, r, spare) {
  while (l < r) {
    trace("compare", "Check mirrored positions", { active: [l, r], vars: { l, r, spare } }, 2)
    if (s[l] !== s[r]) return spare && (check(l + 1, r, false) || check(l, r - 1, false))
    l++
    r--
  }
  return true
}
return check(0, s.length - 1, true)`,
    [
      ["abca", true],
      ["", true],
      ["abc", false],
    ],
    undefined,
    "O(1)",
  ),
  greedy(
    "chain",
    "Longest pair chain",
    "Each pair has a strictly smaller first value. Find the maximum chain length where the previous end is strictly below the next start.",
    "Taking the earliest available finish leaves the widest remaining choice.",
    "O(n log n)",
    `a.sort((x, y) => x[1] - y[1])
const chain = []
for (let i = 0; i < a.length; i++) {
  const [start, end] = a[i]
  if (start >= end) throw Error("Each pair must increase.")
  const keep = !chain.length || chain.at(-1)[1] < start
  if (keep) chain.push(a[i])
  trace(
    keep ? "take" : "skip",
    "Check the last selected end",
    { values: a.map(String), active: [i], vars: { i }, aux: chain.map(String) },
    2,
  )
}
return chain.length`,
    [
      [
        [
          [1, 2],
          [2, 4],
          [3, 5],
        ],
        2,
      ],
      [[], 0],
      [
        [
          [1, 2],
          [1, 2],
        ],
        1,
      ],
    ],
    "a:pairs",
  ),
  greedy(
    "add-parens",
    "Balance by insertion",
    "How many insertions balance a string composed only of parentheses?",
    "Every unmatched close forces an opening. Remaining openings force closing symbols.",
    "O(n)",
    `let open = 0,
  added = 0
for (let i = 0; i < s.length; i++) {
  if (s[i] === "(") open++
  else if (s[i] !== ")") throw Error("Use only parentheses.")
  else if (open) open--
  else added++
  trace("count", "Track unmatched openings and forced additions", { active: [i], vars: { i, open, added } }, 2)
}
return added + open`,
    [
      [")(()", 2],
      ["", 0],
      ["()", 0],
    ],
    undefined,
    "O(1)",
  ),
  greedy(
    "unique-order",
    "Smallest distinct subsequence",
    "Keep one copy of every distinct symbol in the smallest lexicographic subsequence.",
    "Remove a larger trailing character only if it occurs again.",
    "O(n)",
    `const last = new Map(),
  used = new Set(),
  out = []
for (let i = 0; i < s.length; i++) last.set(s[i], i)
for (let i = 0; i < s.length; i++) {
  const x = s[i]
  if (used.has(x)) continue
  while (out.length && out.at(-1) > x && last.get(out.at(-1)) > i) {
    used.delete(out.pop())
    trace("pop", "Defer a larger character", { active: [i], aux: out, vars: { i } }, 2)
  }
  used.add(x)
  out.push(x)
  trace("push", "Keep this symbol", { active: [i], aux: out, vars: { i } }, 2)
}
return out.join("")`,
    [
      ["bcabc", "abc"],
      ["", ""],
      ["aaa", "a"],
    ],
  ),
  greedy(
    "number-mirror",
    "Palindrome integer",
    "Does the decimal spelling read the same in reverse? Negative numbers fail.",
    "Match digits from both ends until meeting or finding a mismatch.",
    "O(digits)",
    `if (n < 0) return false
const a = [...String(n)]
let l = 0,
  r = a.length - 1
while (l <= r) {
  trace("compare", "Match the outer digits", { values: a, active: [l, r], vars: { l, r } }, 2)
  if (a[l++] !== a[r--]) return false
}
return true`,
    [
      [121, true],
      [-22, false],
      [0, true],
    ],
    "n:num",
    "O(digits)",
  ),
  greedy(
    "extremes",
    "Remove both extremes",
    "Given distinct values, find the fewest end removals to delete the minimum and maximum. One entry needs one removal.",
    "Compare removing both from one side with removing one from each side.",
    "O(n)",
    `if (new Set(a).size !== a.length) throw Error("Supply distinct values.")
if (!a.length) return 0
let min = 0,
  max = 0
for (let i = 0; i < a.length; i++) {
  if (a[i] < a[min]) min = i
  if (a[i] > a[max]) max = i
  trace("compare", "Remember both extreme positions", { active: [min, max], vars: { min, max, i } }, 2)
}
const l = Math.min(min, max),
  r = Math.max(min, max)
return Math.min(r + 1, a.length - l, l + 1 + a.length - r)`,
    [
      [[3, 1, 5, 4], 3],
      [[], 0],
      [[1], 1],
    ],
    "a:nums",
  ),

  ordered(
    "merge-weights",
    "Combine weighted keys",
    "Sum weights by integer key across two lists of [key,weight]. Return pairs sorted by key.",
    "Accumulate once per key, then order distinct keys numerically.",
    "O(n log n)",
    `const sums = new Map(),
  rows = a.concat(b)
for (let i = 0; i < rows.length; i++) {
  const [key, v] = rows[i]
  sums.set(key, (sums.get(key) || 0) + v)
  trace(
    "update",
    "Accumulate this key",
    { values: rows.map(String), active: [i], aux: [...sums].map(String), vars: { key } },
    2,
  )
}
return [...sums].sort((x, y) => x[0] - y[0])`,
    [
      [
        [
          [3, 5],
          [1, 1],
        ],
        [[3, 2]],
        [
          [1, 1],
          [3, 7],
        ],
      ],
      [[], [], []],
      [[], [[1, -1]], [[1, -1]]],
    ],
    "a:pairs b:pairs",
  ),
  ordered(
    "132",
    "132 pattern",
    "Are there i < j < k with a[i] < a[k] < a[j]?",
    "Sweep from the right. A popped value is a possible middle magnitude because a larger value appears before it.",
    "O(n)",
    `const stack = []
let middle = null
for (let i = a.length - 1; i >= 0; i--) {
  trace("compare", "Look for a smaller left value", { active: [i], vars: { i, middle }, aux: stack }, 2)
  if (middle !== null && a[i] < middle) return true
  while (stack.length && a[i] > stack.at(-1)) {
    middle = stack.pop()
    trace("pop", "Confirm a middle candidate", { active: [i], vars: { i, middle }, aux: stack }, 2)
  }
  stack.push(a[i])
}
return false`,
    [
      [[1, 5, 2], true],
      [[], false],
      [[1, 2, 2], false],
    ],
  ),
  ordered(
    "calendar",
    "Book a calendar",
    "Process positive-duration requests in order. Return one boolean per request, accepting exactly those without an overlap with prior accepted spans. Touching is fine.",
    "Binary search the insertion slot. Only its two neighbors could overlap. Array insertion still shifts entries.",
    "O(n²)",
    `const booked = [],
  out = []
for (let i = 0; i < a.length; i++) {
  const [x, y] = a[i]
  if (x >= y) throw Error("Supply positive durations.")
  let l = 0,
    r = booked.length
  while (l < r) {
    const mid = (l + r) >> 1
    if (booked[mid][0] < x) l = mid + 1
    else r = mid
  }
  const ok = (!l || booked[l - 1][1] <= x) && (l === booked.length || y <= booked[l][0])
  if (ok) booked.splice(l, 0, a[i])
  out.push(ok)
  trace(
    ok ? "book" : "reject",
    "Check the neighboring reservations",
    { active: [i], vars: { i, slot: l }, aux: booked.map(String) },
    2,
  )
}
return out`,
    [
      [
        [
          [1, 4],
          [2, 6],
          [4, 5],
        ],
        [true, false, true],
      ],
      [[], []],
      [
        [
          [1, 2],
          [1, 2],
        ],
        [true, false],
      ],
    ],
    "a:pairs",
  ),
  ordered(
    "spread",
    "Bounded range window",
    "Find the longest contiguous length where maximum minus minimum is at most nonnegative t.",
    "Two monotone index queues track extremes. Advance their heads when the left boundary passes them.",
    "O(n)",
    `if (t < 0) throw Error("Use a nonnegative bound.")
let l = 0,
  best = 0,
  x = 0,
  y = 0
const low = [],
  high = []
for (let r = 0; r < a.length; r++) {
  while (low.length > x && a[low.at(-1)] > a[r]) low.pop()
  while (high.length > y && a[high.at(-1)] < a[r]) high.pop()
  low.push(r)
  high.push(r)
  while (a[high[y]] - a[low[x]] > t) {
    if (low[x] === l) x++
    if (high[y] === l) y++
    l++
  }
  best = Math.max(best, r - l + 1)
  trace(
    "slide",
    "Keep the extreme values within range",
    { active: [low[x], high[y]], vars: { l, r, best, min: a[low[x]], max: a[high[y]] } },
    2,
  )
}
return best`,
    [
      [[1, 5, 6, 7], 2, 3],
      [[], 2, 0],
      [[3, 3], 0, 2],
    ],
    "a:nums t:num",
  ),

  prefix(
    "prefix",
    "Count target sums",
    "Count nonempty contiguous runs summing to t, including overlapping runs.",
    "For each prefix sum, count earlier prefixes smaller by exactly t before recording the current sum.",
    "O(n)",
    `const freq = new Map([[0, 1]])
let sum = 0,
  count = 0
for (let i = 0; i < a.length; i++) {
  sum += a[i]
  count += freq.get(sum - t) || 0
  freq.set(sum, (freq.get(sum) || 0) + 1)
  trace(
    "count",
    "Match earlier prefixes",
    { active: [i], aux: [...freq].map(String), vars: { i, sum, need: sum - t, count } },
    2,
  )
}
return count`,
    [
      [[1, 2, -1, 1], 3, 2],
      [[], 0, 0],
      [[0, 0], 0, 3],
    ],
  ),
];
