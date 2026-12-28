import { family, type Cases } from "./define.ts";

// Keep the executable snippets self-contained. Each exercise gets its own
// editable copy of the traversal and only its own observation or reduction.
const tree = `const n = a.length
const edges = a.slice(1).map((_, i) => [Math.floor(i / 2), i + 1])
trace("build", "Place each child below its parent", {nodes:a, edges}, 1)
`;
const bfs = family(10, "canvas", "a:tree", "tree", tree);
const sample = [6, 2, 9, 5, 1, 7];
function layer(
  id: string,
  name: string,
  prompt: string,
  rule: string,
  body: string,
  result: string,
  examples: Cases,
  fields = "a:tree",
) {
  return bfs(
    id,
    name,
    prompt,
    rule,
    "O(n)",
    `const out = [], seen = []
let queue = n ? [0] : [], depth = 0
while (queue.length) {
  const row = queue
  queue = []
  depth++
  trace("level", "Begin depth " + depth, {queue:row, current:row, vars:{depth}}, 2)
  for (let j = 0; j < row.length; j++) {
    const i = row[j]
    seen.push(i)
    for (const c of [2*i+1,2*i+2]) if (c < n) queue.push(c)
    trace("visit", "Append children after the remaining siblings", {
      visited:seen, current:[i], queue:row.slice(j+1).concat(queue), vars:{i, depth}
    }, 2)
  }
  ${body}
  trace("record", "Close depth " + depth, {current:row, aux:out.map(String)}, 2)
}
return ${result}`,
    examples,
    fields,
  );
}
const levels = [
  layer(
    "levels",
    "Level order",
    "Group node values by depth, left to right.",
    "Keep the current row separate from the children it discovers.",
    "out.push(row.map(i => a[i]))",
    "out",
    [
      [sample, [[6], [2, 9], [5, 1, 7]]],
      [[], []],
      [[4], [[4]]],
    ],
  ),
  layer(
    "reverse-levels",
    "Bottom-up levels",
    "Return the deepest row first, preserving left-to-right order.",
    "Reverse the rows after traversal, keeping each row intact.",
    "out.push(row.map(i => a[i]))",
    "out.reverse()",
    [
      [sample, [[5, 1, 7], [2, 9], [6]]],
      [
        [3, 3],
        [[3], [3]],
      ],
      [[], []],
    ],
  ),
  layer(
    "zigzag",
    "Zigzag traversal",
    "Read the root left to right and change direction on each new row.",
    "Flip even rows only in the output so children still enter in natural order.",
    "out.push((depth % 2 ? row : row.slice().reverse()).map(i => a[i]))",
    "out",
    [
      [sample, [[6], [9, 2], [5, 1, 7]]],
      [[2], [[2]]],
      [[], []],
    ],
  ),
  layer(
    "row-mean",
    "Level averages",
    "Find the arithmetic mean of every nonempty tree row.",
    "Divide by the size of the row before moving on.",
    "out.push(row.reduce((s,i) => s+a[i], 0) / row.length)",
    "out",
    [
      [
        [3, -2, 5, 4, 2],
        [3, 1.5, 3],
      ],
      [[0], [0]],
      [[], []],
    ],
  ),
  layer(
    "nearest-leaf",
    "Minimum depth",
    "Count nodes on the shortest root-to-leaf path, or return 0 for no tree.",
    "The first row with a leaf wins. A node with just one child is still internal.",
    "if (row.some(i => 2*i+1 >= n)) return depth",
    "0",
    [
      [[4, 5, 6, 1], 2],
      [[1, 2], 2],
      [[], 0],
      [[1], 1],
    ],
  ),
  layer(
    "furthest-leaf",
    "Maximum depth",
    "Count nodes on the longest downward path from the root.",
    "A final empty frontier leaves the deepest occupied row in depth.",
    "out.push(depth)",
    "depth",
    [
      [[4, 5, 6, 1], 3],
      [[1], 1],
      [[], 0],
    ],
  ),
  layer(
    "level-successor",
    "Level-order successor",
    "Return the value following the first t in breadth-first order, or null.",
    "Look one position ahead within this row, then check the next row’s first child.",
    `const at = row.findIndex(i => a[i] === t)
  if (at >= 0) return a[row[at+1] ?? queue[0]] ?? null`,
    "null",
    [
      [sample, 9, 5],
      [[4, 4], 4, 4],
      [[2], 2, null],
      [[], 3, null],
    ],
    "a:tree t:num",
  ),
  layer(
    "row-links",
    "Next sibling links",
    "At every node index record the next index on its row. Use −1 at row ends.",
    "A row end resets the link even when the next frontier already holds nodes.",
    "row.forEach((i,j) => out[i] = row[j+1] ?? -1)",
    "out",
    [
      [sample, [-1, 2, -1, 4, 5, -1]],
      [[1], [-1]],
      [[], []],
    ],
  ),
  layer(
    "breadth-links",
    "Continuous level links",
    "Connect every index to the next breadth-first index, crossing rows. End with −1.",
    "Link the last node at each depth to the head of the next frontier when present.",
    "row.forEach((i,j) => out[i] = row[j+1] ?? queue[0] ?? -1)",
    "out",
    [
      [sample, [1, 2, 3, 4, 5, -1]],
      [[5], [-1]],
      [[], []],
    ],
  ),
  layer(
    "right-view",
    "Right skyline",
    "Which node values remain visible from the right, from top to bottom?",
    "The last entry of each left-to-right frontier is the only one on its row without a right neighbor.",
    "out.push(a[row.at(-1)])",
    "out",
    [
      [sample, [6, 9, 7]],
      [
        [4, 4],
        [4, 4],
      ],
      [[], []],
    ],
  ),
];
const dfs = family(11, "canvas", "a:tree", "tree", tree);
function path(
  id: string,
  name: string,
  prompt: string,
  rule: string,
  init: string,
  body: string,
  examples: Cases,
  fields = "a:tree t:num",
  time = "O(n)",
  space = "O(n)",
) {
  return dfs(
    id,
    name,
    prompt,
    rule,
    time,
    `let answer = ${init}
const path = [], seen = []
function walk(i, sum) {
  if (i >= n) return
  path.push(a[i])
  seen.push(i)
  sum += a[i]
  const leaf = 2*i+1 >= n
  trace("call", "Enter node " + i, {stack:path, current:[i], visited:seen, vars:{leaf,sum}}, 2)
  ${body}
  walk(2*i+1, sum)
  walk(2*i+2, sum)
  path.pop()
  trace("return", "Remove the node before visiting another branch", {
    stack:path, current:i ? [Math.floor((i-1)/2)] : [], vars:{answer:JSON.stringify(answer).slice(0,200)}
  }, 2)
}
walk(0, 0)
return answer`,
    examples,
    fields,
    space,
  );
}
const depth = [
  path(
    "leaf-sum",
    "Path sum",
    "Does some complete root-to-leaf path sum to t?",
    "Test the running sum only at leaves. Negative descendants can lower a large sum.",
    "false",
    "if (leaf && sum === t) answer = true",
    [
      [sample, 13, true],
      [[3, 2], 3, false],
      [[], 0, false],
    ],
  ),
  path(
    "leaf-paths",
    "All target paths",
    "List all root-to-leaf value paths totaling t, visiting left branches first.",
    "Copy each successful stack before unwinding it. Distinct leaves can produce identical paths.",
    "[]",
    "if (leaf && sum === t) answer.push(path.slice())",
    [
      [
        [1, 2, 2, 3, 1, 3],
        6,
        [
          [1, 2, 3],
          [1, 2, 3],
        ],
      ],
      [[3], 2, []],
      [[], 0, []],
    ],
    undefined,
    "O(n + output)",
    "O(n + output)",
  ),
  path(
    "leaf-digits",
    "Root-to-leaf numbers",
    "Each value is a digit 0–9. Add the decimal numbers read from root to leaves.",
    "Concatenate the current digits at each leaf. Leading zeros have no place value.",
    "0",
    `if (a[i] < 0 || a[i] > 9) throw Error("Use digits 0–9")
  if (leaf) answer += Number(path.join(""))`,
    [
      [[1, 2, 3, 4], 137],
      [[0, 5], 5],
      [[], 0],
    ],
    "a:tree",
    "O(n log n)",
  ),
  path(
    "leaf-sequence",
    "Match a path",
    "Is target exactly the value sequence of a complete root-to-leaf path?",
    "Both length and values must agree. A root prefix alone does not reach a leaf.",
    "false",
    "if (leaf && target.length === path.length && path.every((v,j) => v === target[j])) answer = true",
    [
      [sample, [6, 2, 1], true],
      [sample, [6, 9], false],
      [[], [], false],
    ],
    "a:tree target:nums",
    "O(n log n)",
  ),
  path(
    "downward",
    "Downward sums",
    "Count nonempty paths totaling t that move only from parent to child, starting anywhere.",
    "Every path ending at this node is a suffix of its current call stack.",
    "0",
    `let suffix = 0
  for (let j = path.length - 1; j >= 0; j--) {
    suffix += path[j]
    if (suffix === t) answer++
    trace("compare", "Check the suffix starting at depth " + (j+1), {vars:{suffix,answer,t}}, 2)
  }`,
    [
      [[1, 2, 3, 1, 0], 3, 4],
      [[0, 0], 0, 3],
      [[], 0, 0],
    ],
    undefined,
    "O(n log n)",
  ),
  ...([false, true] as const).map((weighted) =>
    dfs(
      weighted ? "max-path" : "diameter",
      weighted ? "Maximum path sum" : "Tree diameter",
      weighted
        ? "Find the maximum value sum of a nonempty simple path. Use null for an empty tree."
        : "Count nodes on the longest simple path, returning 0 on empty input.",
      weighted
        ? "Only positive child gains help. Combine both sides locally, but return one side to the parent."
        : "Join the two heights at their common parent and return only the taller branch.",
      "O(n)",
      `let best = ${weighted ? "null" : "0"}
const path = [], visited = []
function gain(i) {
  if (i >= n) return 0
  path.push(i)
  trace("call", "Descend before combining child results", {stack:path,current:[i]}, 2)
  const left = Math.max(0, gain(2*i+1))
  const right = Math.max(0, gain(2*i+2))
  const own = ${weighted ? "a[i]" : "1"}
  const through = own + left + right
  best = best === null ? through : Math.max(best, through)
  const up = own + Math.max(left, right)
  path.pop()
  visited.push(i)
  trace("return", "Keep one branch for the parent", {current:[i],visited,stack:path,vars:{left,right,through,best,up}}, 2)
  return up
}
gain(0)
return best`,
      weighted
        ? [
            [[-5, 6, 7, 4, 3], 13],
            [[-8, -2], -2],
            [[], null],
          ]
        : [
            [sample, 5],
            [[0], 1],
            [[], 0],
          ],
    ),
  ),
];

// The adjacency list preserves input order. A head cursor avoids shifting a
// queue on every visit, and queue/stack copies are used only in trace hooks.
const graphFields = "n:k edges:pairs";
function graph(directed: boolean) {
  return `if (n > 12) throw Error("Use 1 to 12 vertices")
const nodes = Array.from({length:n}, (_,i) => i)
const adj = nodes.map(() => [])
for (const [u,v] of edges) {
  if (Math.min(u,v) < 0 || Math.max(u,v) >= n || u === v) throw Error("Use edges between distinct indices 0 to n−1")
  adj[u].push(v)
  ${directed ? "" : "adj[v].push(u)"}
}
trace("build", "Build ${directed ? "directed" : "undirected"} adjacency lists", {nodes,edges,directed:${directed}}, 1)
`;
}
const undirected = family(12, "canvas", graphFields, "sequence", graph(false));
const directed = family(12, "canvas", graphFields, "sequence", graph(true));
const graphSize = "O(V + E)";
const startFields = graphFields + " start:count";
const startCode = `if (start >= n) throw Error("Select a start index below n")
`;
const diamond = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
];
const breadth = `const queue = [start], discovered = new Set([start])
for (let head = 0; head < queue.length; head++) {
  const u = queue[head]
  trace("visit", "Expand the oldest vertex", {current:[u],visited:queue.slice(0,head+1),queue:queue.slice(head+1)}, 2)
  for (const v of adj[u]) {
    if (discovered.has(v)) continue
    discovered.add(v)
    queue.push(v)
    trace("enqueue", "Mark on discovery to prevent duplicate entries", {current:[u,v],queue:queue.slice(head+1),vars:{parent:u,child:v}}, 2)
  }
}
`;
const depthFirst = `const seen = new Set(), stack = []
function walk(u) {
  seen.add(u)
  stack.push(u)
  trace("call", "Enter a fresh vertex", {current:[u],stack,visited:[...seen]}, 2)
  for (const v of adj[u]) if (!seen.has(v)) walk(v)
  stack.pop()
  trace("return", "All neighbors have been explored", {current:stack.slice(-1),stack}, 2)
}
`;
const kahn = `const indegree = nodes.map(() => 0)
for (const [,v] of edges) indegree[v]++
const idsByIndex = nodes.map((_,i) => i)
const queue = idsByIndex.filter(i => !indegree[i])
const order = []
let unique = true
for (let head = 0; head < queue.length; head++) {
  if (queue.length - head > 1) unique = false
  const u = queue[head]
  order.push(u)
  trace("take", "Take the oldest available source", {current:[u],queue:queue.slice(head+1),visited:order,vars:{indegree,order,unique}}, 2)
  for (const v of adj[u]) {
    if (--indegree[v] === 0) queue.push(v)
    trace("release", "Clear one prerequisite of " + v, {current:[u,v],queue:queue.slice(head+1),vars:{indegree,order,unique}}, 2)
  }
}
if (order.length < n) trace("blocked", "A cycle holds the remaining vertices", {current: idsByIndex.filter(i => indegree[i])}, 2)
`;
const simple =
  "Use 1–12 vertices numbered from 0 and edges between distinct vertices. ";
const graphs = [
  undirected(
    "graph-bfs",
    "Breadth-first search",
    simple +
      "List vertices reached from start through undirected edges, breaking ties in edge order.",
    "Mark each neighbor as soon as it is queued. Only the oldest vertex is expanded next.",
    graphSize,
    startCode + breadth + "return queue",
    [
      [4, diamond, 0, [0, 1, 2, 3]],
      [3, [[0, 2]], 1, [1]],
      [1, [], 0, [0]],
    ],
    startFields,
    graphSize,
  ),
  undirected(
    "graph-dfs",
    "Depth-first search",
    simple +
      "Return discovery order from start in an undirected graph, following edges in input order.",
    "Branch into each unseen neighbor immediately and resume the caller after that subtree.",
    graphSize,
    startCode + depthFirst + "walk(start)\nreturn [...seen]",
    [
      [4, diamond, 0, [0, 1, 3, 2]],
      [3, [[1, 2]], 2, [2, 1]],
      [1, [], 0, [0]],
    ],
    startFields,
    graphSize,
  ),
  undirected(
    "connected",
    "Reachability",
    simple +
      "Can you travel from start to end along undirected edges? Staying still counts.",
    "A complete frontier search visits exactly the connected component containing start.",
    graphSize,
    startCode +
      `if (end >= n) throw Error("Select an end index below n")
` +
      breadth +
      "return discovered.has(end)",
    [
      [4, diamond, 0, 3, true],
      [3, [[0, 2]], 1, 0, false],
      [1, [], 0, 0, true],
    ],
    startFields + " end:count",
    graphSize,
  ),
  undirected(
    "provinces",
    "Province count by traversal",
    simple +
      "How many connected regions do the undirected roads create, counting isolated towns?",
    "Every fresh depth-first search exhausts one component. Share the visited set between searches.",
    graphSize,
    depthFirst +
      `let count = 0
for (const u of nodes) if (!seen.has(u)) {
  count++
  trace("seed", "Begin a new region", {current:[u],vars:{count}}, 2)
  walk(u)
}
return count`,
    [
      [5, diamond, 2],
      [3, [], 3],
      [1, [], 1],
    ],
    undefined,
    graphSize,
  ),
  directed(
    "dag-sources",
    "Starting vertices",
    simple +
      "Find the smallest sorted set of starts that reaches a directed acyclic graph. Return null on cycles.",
    "Every source requires a start. Following predecessors backward in a DAG always ends at a source.",
    graphSize,
    `const incoming = new Set(edges.map(e => e[1]))
const starts = nodes.filter(i => !incoming.has(i))
trace("seed", "Record all vertices without incoming edges", {current:starts,vars:{starts}}, 2)
` +
      kahn +
      "return order.length === n ? starts : null",
    [
      [
        4,
        [
          [0, 2],
          [1, 2],
          [2, 3],
        ],
        [0, 1],
      ],
      [1, [], [0]],
      [
        2,
        [
          [0, 1],
          [1, 0],
        ],
        null,
      ],
    ],
    undefined,
    graphSize,
  ),
];
const topo = family(24, "canvas", graphFields, "sequence", graph(true));
const cyclic = [
  [0, 1],
  [1, 0],
];
const orders = [
  topo(
    "topological",
    "Topological sorting",
    simple +
      "Order directed vertices by reverse DFS finishing time. Start roots by index, follow edges in input order and return null for a cycle.",
    "An edge to a vertex on the active path closes a cycle. Finish each vertex only after its successors.",
    graphSize,
    `const state = nodes.map(() => 0), stack = [], done = []
function finish(u) {
  if (state[u] === 1) {
    trace("cycle", "A back edge reaches an active ancestor", {current:[u], stack}, 2)
    return false
  }
  if (state[u] === 2) return true
  stack.push(u)
  state[u] = 1
  trace("call", "Explore outgoing dependencies", {current:[u],stack}, 2)
  for (const v of adj[u]) if (!finish(v)) return false
  stack.pop()
  done.push(u)
  state[u] = 2
  trace("finish", "All dependents placed first in reverse order", {current:[u],stack,visited:done,vars:{done}}, 2)
  return true
}
return nodes.every(finish) ? done.reverse() : null`,
    [
      [4, diamond, [0, 2, 1, 3]],
      [2, cyclic, null],
      [1, [], [0]],
    ],
    undefined,
    graphSize,
  ),
  topo(
    "schedule-ok",
    "Can all tasks finish?",
    simple + "An edge [u,v] requires u before v. Can every task finish?",
    "After removing all available tasks, any unfinished tasks imply a cycle.",
    graphSize,
    kahn + "return order.length === n",
    [
      [4, diamond, true],
      [2, cyclic, false],
      [1, [], true],
    ],
    undefined,
    graphSize,
  ),
  topo(
    "schedule-order",
    "Schedule with a queue",
    simple +
      "Schedule u before v for every [u,v]. Queue initial sources by index, then newly ready tasks in edge order. Return [] if impossible.",
    "Each completed task releases its outgoing constraints. A zero count means a new task is ready.",
    graphSize,
    kahn + "return order.length === n ? order : []",
    [
      [4, diamond, [0, 1, 2, 3]],
      [2, cyclic, []],
      [1, [], [0]],
    ],
    undefined,
    graphSize,
  ),
  topo(
    "all-orders",
    "All legal schedules",
    "Use 1–5 tasks numbered from 0. List every ordering where each distinct pair [u,v] requires u before v. Try smaller available indices first.",
    "Choose each legal next task in turn, then restore all counts to try the next branch.",
    "O(V! · (V + E))",
    `if (n > 5) throw Error("Use 1 to 5 tasks to enumerate orders")
const remaining = nodes.map(() => 0)
for (const [,v] of edges) remaining[v]++
const schedules = [], prefix = [], used = new Set()
function extend() {
  if (prefix.length === n) {
    schedules.push(prefix.slice())
    trace("record", "Save this complete ordering", {vars:{found:schedules.length,order:prefix}}, 2)
    return
  }
  const ready = nodes.filter(i => !used.has(i) && !remaining[i])
  for (const u of ready) {
    used.add(u)
    prefix.push(u)
    for (const v of adj[u]) remaining[v]--
    trace("choose", "Try one available task", {current:[u],stack:prefix,visited:prefix,vars:{ready,remaining}}, 2)
    extend()
    for (const v of adj[u]) remaining[v]++
    prefix.pop()
    used.delete(u)
    trace("undo", "Restore the prerequisites", {current:[],stack:prefix,visited:prefix,vars:{remaining}}, 2)
  }
}
extend()
return schedules`,
    [
      [
        4,
        diamond,
        [
          [0, 1, 2, 3],
          [0, 2, 1, 3],
        ],
      ],
      [2, cyclic, []],
      [1, [], [[0]]],
    ],
    undefined,
    "O(V + E + output)",
  ),
  topo(
    "unique-sequence",
    "Unique sequence reconstruction",
    simple +
      "Each edge fixes a relative order. Is target the only possible ordering of all indices?",
    "A second ready vertex allows another ordering in an acyclic graph. Also check completeness and exact target equality.",
    graphSize,
    kahn +
      "return order.length === n && unique && target.length === n && order.every((v,i) => target[i] === v)",
    [
      [
        3,
        [
          [1, 2],
          [0, 1],
        ],
        [0, 1, 2],
        true,
      ],
      [4, diamond, [0, 1, 2, 3], false],
      [1, [], [], false],
      [2, cyclic, [0, 1], false],
    ],
    graphFields + " target:nums",
    graphSize,
  ),
  family(24, "canvas", "words:words")(
    "alphabet",
    "Recover a dictionary alphabet",
    "Infer an alphabet for a sorted word list with ≤12 distinct letters. Use a FIFO queue seeded in first-seen order. Release ties in comparison order. Return null for impossible input.",
    "Only the first mismatch between adjacent words constrains their letters. A longer word before its own prefix is impossible.",
    "O(characters + V + E)",
    `const nodes = [...new Set(words.join(""))], n = nodes.length
if (n > 12) throw Error("Use at most 12 different letters")
const ids = new Map(nodes.map((c,i) => [c,i]))
const adj = nodes.map(() => []), edges = []
trace("build", "Collect letters in first-seen order", {nodes,directed:true}, 1)
for (let i = 1; i < words.length; i++) {
  const a = words[i-1], b = words[i]
  let j = 0
  while (j < a.length && a[j] === b[j]) j++
  if (j === a.length) continue
  if (j === b.length) {
    trace("conflict", "A word cannot precede its own proper prefix", {vars:{a,b}}, 2)
    return null
  }
  const u = ids.get(a[j]), v = ids.get(b[j])
  adj[u].push(v)
  edges.push([u,v])
  trace("precede", "The first mismatch orders these letters", {edges,current:[u,v],vars:{a,b,j}}, 2)
}
` +
      kahn +
      "return order.length === n ? order.map(i => nodes[i]).join('') : null",
    [
      [["aa", "ab", "cb"], "abc"],
      [["abc", "ab"], null],
      [[], ""],
      [["a", "b", "a"], null],
    ],
    undefined,
    graphSize,
  ),
  family(24, "canvas", graphFields, "sequence", graph(false))(
    "min-roots",
    "Minimum-height roots",
    simple +
      "Given an undirected tree, list all root indices minimizing its height in ascending order. Return [] for invalid trees.",
    "Peel all current leaves together. Each layer shortens both ends of a longest path, preserving its center.",
    graphSize,
    `if (edges.length !== n-1) return []
const degree = adj.map(a => a.length), remaining = new Set(nodes), removed = []
let leaves = nodes.filter(i => degree[i] === 1)
while (remaining.size > 2) {
  if (!leaves.length) return []
  const next = []
  for (const u of leaves) {
    remaining.delete(u)
    removed.push(u)
    for (const v of adj[u]) if (remaining.has(v) && --degree[v] === 1) next.push(v)
  }
  trace("peel", "Remove the outside layer together", {current:leaves,visited:removed,queue:next,vars:{degree}}, 2)
  leaves = next
}
const roots = [...remaining]
if (roots.length === 2 && adj[roots[0]].filter(v => v === roots[1]).length !== 1) return []
trace("center", "Only the central roots remain", {current:roots}, 2)
return roots`,
    [
      [
        4,
        [
          [0, 1],
          [1, 2],
          [2, 3],
        ],
        [1, 2],
      ],
      [1, [], [0]],
      [3, [], []],
      [
        4,
        [
          [0, 1],
          [0, 2],
          [0, 3],
        ],
        [0],
      ],
    ],
    undefined,
    graphSize,
  ),
];

const gridSetup = `const h = grid.length, w = grid[0].length
const dirs = [[-1,0],[0,1],[1,0],[0,-1]]
const valid = (r,c) => r >= 0 && c >= 0 && r < h && c < w
trace("build", "Read the grid with zero-based coordinates", {board:grid,cols:grid[0].map((_,i) => i)}, 1)
`;
const grid = family(13, "canvas", "grid:grid", "board", gridSetup);
const islandScan = `if (grid.some(row => row.some(x => x !== 1 && x !== 0))) throw Error("Use 1 for land and 0 for water")
const seen = new Set(), explored = []
const islands = []
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (!grid[y][x] || seen.has(y*w+x)) continue
  const queue = [y*w+x]
  seen.add(queue[0])
  let border = false, coast = 0
  trace("seed", "Begin a new island", {current:[],active:[queue[0]],queue,vars:{y,x}}, 2)
  for (let head = 0; head < queue.length; head++) {
    const id = queue[head], r = Math.floor(id/w), c = id%w
    explored.push(id)
    for (const [dr,dc] of dirs) {
      const a = r+dr, b = c+dc
      if (!valid(a,b)) border = true
      if (!valid(a,b) || !grid[a][b]) {
        coast++
      } else if (!seen.has(a*w+b)) {
        seen.add(a*w+b)
        queue.push(a*w+b)
      }
    }
    trace("visit", "Explore orthogonal neighbors of (" + r + ", " + c + ")", {active:[id],fixed:explored,queue:queue.slice(head+1),vars:{border,coast,area:head+1}}, 2)
  }
  islands.push({border,coast,area:queue.length,shape:queue.map(i => i - queue[0]).join(",")})
  trace("close", "Finish island " + islands.length, {active:queue,vars:{border,coast,area:queue.length}}, 2)
}
`;
const patchwork = [
    [1, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
  ],
  pond = [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ];
const rc = "O(rows × columns)";
function island(
  id: string,
  name: string,
  question: string,
  rule: string,
  expression: string,
  examples: Cases,
) {
  return grid(
    id,
    name,
    "Land is 1 and water is 0. Only shared sides connect. " + question,
    rule,
    rc,
    islandScan + "return " + expression,
    examples,
    undefined,
    rc,
  );
}
const islands = [
  island(
    "islands",
    "Count islands",
    "Count separate islands.",
    "One frontier reaches an entire component. Start another only on unvisited land.",
    "islands.length",
    [
      [patchwork, 3],
      [[[0]], 0],
      [
        [
          [1, 0],
          [0, 1],
        ],
        2,
      ],
    ],
  ),
  island(
    "largest-island",
    "Largest island",
    "Return the largest connected area or 0.",
    "The number of cells enqueued by one flood is the area of its island.",
    "islands.reduce((best,i) => Math.max(best,i.area), 0)",
    [
      [patchwork, 2],
      [[[0]], 0],
      [
        [
          [1, 1],
          [1, 0],
        ],
        3,
      ],
    ],
  ),
  island(
    "closed-islands",
    "Enclosed islands",
    "Count islands that avoid every boundary of the map.",
    "One neighbor beyond the grid is enough to disqualify an entire component.",
    "islands.filter(i => !i.border).length",
    [
      [pond, 1],
      [patchwork, 0],
      [[[1]], 0],
    ],
  ),
  island(
    "perimeter",
    "Coastline",
    "How many land sides face water or the edge of the map? Include holes.",
    "Count missing land neighbors, not boundary cells. Corners can expose several sides.",
    "islands.reduce((total,i) => total+i.coast, 0)",
    [
      [patchwork, 16],
      [[[0]], 0],
      [
        [
          [1, 1],
          [1, 1],
        ],
        8,
      ],
    ],
  ),
  island(
    "island-shapes",
    "Distinct footprints",
    "Count shapes up to translation. Keep rotations and reflections separate unless already identical.",
    "Anchor a fixed-direction BFS at its first land cell. Relative flat offsets encode the whole shape at this grid width.",
    "new Set(islands.map(i => i.shape)).size",
    [
      [patchwork, 3],
      [[[1, 1, 0, 1, 1]], 1],
      [[[0]], 0],
    ],
  ),
  grid(
    "recolor",
    "Flood fill",
    "Repaint the region sharing the starting color at (row,col) with paint. Stay within the grid and move by shared sides.",
    "Mark cells when scheduled. A separate visited set also works when old and new colors match.",
    rc,
    `if (!valid(row,col)) throw Error("Select coordinates inside the grid")
const old = grid[row][col]
const queue = [row*w+col], seen = new Set(queue)
for (let head = 0; head < queue.length; head++) {
  const id = queue[head], r = Math.floor(id/w), c = id%w
  grid[r][c] = paint
  for (const [dr,dc] of dirs) {
    const a = r+dr, b = c+dc
    if (valid(a,b) && grid[a][b] === old && !seen.has(a*w+b)) {
      seen.add(a*w+b)
      queue.push(a*w+b)
    }
  }
  trace("paint", "Repaint one reachable cell", {board:grid,active:[id],fixed:queue.slice(0,head),queue:queue.slice(head+1),vars:{old,paint,r,c}}, 2)
}
return grid`,
    [
      [
        patchwork,
        0,
        0,
        5,
        [
          [5, 5, 0],
          [0, 0, 1],
          [1, 0, 1],
        ],
      ],
      [[[9]], 0, 0, 9, [[9]]],
      [
        [
          [1, 0],
          [0, 1],
        ],
        1,
        1,
        -1,
        [
          [1, 0],
          [0, -1],
        ],
      ],
    ],
    "grid:grid row:count col:count paint:num",
    rc,
  ),
  grid(
    "grid-cycle",
    "Same-color cycle",
    "Does any loop of at least four cells have a single value? Move between side neighbors without revisiting a cell except to close the loop.",
    "Ignore the edge used to arrive. Any other edge to a discovered neighbor closes a loop in the undirected grid.",
    rc,
    `const parent = Array(h*w).fill(-1), explored = []
for (let seed = 0; seed < h*w; seed++) {
  if (parent[seed] !== -1) continue
  const queue = [seed]
  parent[seed] = seed
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i], r = Math.floor(id/w), c = id%w
    explored.push(id)
    for (const [dr,dc] of dirs) {
      const a = r+dr, b = c+dc, v = a*w+b
      if (!valid(a,b) || grid[a][b] !== grid[r][c] || v === parent[id]) continue
      if (parent[v] !== -1) {
        trace("cycle", "This edge rejoins a discovered cell", {active:[id,v],fixed:explored,vars:{id,v}}, 2)
        return true
      }
      parent[v] = id
      queue.push(v)
    }
    trace("visit", "Ignore the edge back to the parent", {active:[id],fixed:explored,queue:queue.slice(i+1),vars:{id,parent:parent[id]}}, 2)
  }
}
return false`,
    [
      [
        [
          [0, 2, 2],
          [0, 2, 2],
        ],
        true,
      ],
      [patchwork, false],
      [[[4, 4]], false],
    ],
    undefined,
    rc,
  ),
];
function unionSetup(size: string) {
  return `const parent = Array.from({length:${size}}, (_,i) => i)
const size = parent.map(() => 1)
function root(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]]
    x = parent[x]
  }
  return x
}
function join(u,v) {
  let a = root(u), b = root(v)
  if (a === b) return false
  if (size[a] < size[b]) [a,b] = [b,a]
  parent[b] = a
  size[a] += size[b]
  return true
}
`;
}
const union = family(
  25,
  "canvas",
  graphFields,
  "sequence",
  graph(false) + unionSetup("n"),
);
const unionTime = "O(V + E α(V))";
const unions = [
  union(
    "redundant",
    "First redundant link",
    simple +
      "Return the first undirected edge whose endpoints already share a component, or [].",
    "Attach the smaller root to the larger root. A failed join means the endpoints already have a path.",
    unionTime,
    `const selected = []
for (let i = 0; i < edges.length; i++) {
  const [u,v] = edges[i]
  if (!join(u,v)) {
    trace("reject", "The endpoints already communicate", {rejected:[i],current:[u,v],vars:{parent}}, 2)
    return edges[i]
  }
  selected.push(i)
  trace("merge", "Connect the two components", {selected,current:[u,v],vars:{parent}}, 2)
}
return []`,
    [
      [4, diamond, [2, 3]],
      [1, [], []],
      [
        2,
        [
          [0, 1],
          [1, 0],
        ],
        [1, 0],
      ],
    ],
    undefined,
    graphSize,
  ),
  union(
    "union-count",
    "Province count by union",
    "Given undirected links, count disjoint groups including singletons. " +
      simple,
    "Each successful union reduces the number of independent components by exactly one.",
    unionTime,
    `let count = n
const selected = [], rejected = []
for (let i = 0; i < edges.length; i++) {
  const [u,v] = edges[i]
  const merged = join(u,v)
  if (merged) {
    count--
    selected.push(i)
  } else rejected.push(i)
  trace(merged ? "merge" : "skip", merged ? "Two groups become one" : "This link is internal", {current:[u,v],selected,rejected,vars:{parent,count}}, 2)
}
return count`,
    [
      [5, diamond, 2],
      [3, [], 3],
      [
        2,
        [
          [0, 1],
          [1, 0],
        ],
        1,
      ],
    ],
    undefined,
    graphSize,
  ),
  family(
    25,
    "canvas",
    graphFields,
    "sequence",
    graph(false) + unionSetup("2*n"),
  )(
    "bipartite",
    "Bipartition with opposite sets",
    simple + "Can every undirected link cross between two teams?",
    "Index u+n represents the opposite of u. Join each endpoint with its neighbor’s opposite and reject a forced same-team edge.",
    unionTime,
    `const selected = []
for (let i = 0; i < edges.length; i++) {
  const [u,v] = edges[i]
  if (root(u) === root(v)) {
    trace("conflict", "These endpoints are already on the same team", {current:[u,v],rejected:[i],vars:{parent}}, 2)
    return false
  }
  join(u,v+n)
  join(v,u+n)
  selected.push(i)
  trace("merge", "Match each vertex with the other’s opposite", {current:[u,v],selected,vars:{parent,offset:n}}, 2)
}
return true`,
    [
      [4, diamond, true],
      [
        3,
        [
          [0, 1],
          [1, 2],
          [0, 2],
        ],
        false,
      ],
      [1, [], true],
    ],
    undefined,
    graphSize,
  ),
  family(25, "canvas", "grid:grid", "board", gridSetup + unionSetup("h*w"))(
    "least-effort",
    "Minimum effort crossing",
    "Travel from top left to bottom right by shared sides. Minimize the largest absolute difference between consecutive heights.",
    "Open neighboring links in increasing cost. The first connecting threshold is feasible, and every smaller threshold failed.",
    "O(RC log(RC))",
    `const links = []
for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
  for (const [a,b] of [[r+1,c],[r,c+1]]) {
    if (valid(a,b)) links.push([Math.abs(grid[r][c]-grid[a][b]),r*w+c,a*w+b])
  }
}
links.sort((a,b) => a[0]-b[0])
for (const [cost,u,v] of links) {
  const merged = join(u,v)
  const connected = root(0) === root(h*w-1)
  trace(merged ? "merge" : "skip", connected ? "The corners now connect" : "Consider the next cheapest edge", {active:[u,v],vars:{cost,parent,connected}}, 2)
  if (connected) return cost
}
return 0`,
    [
      [
        [
          [1, 2, 2],
          [3, 8, 2],
          [5, 3, 5],
        ],
        2,
      ],
      [[[-3]], 0],
      [[[-1, 4]], 5],
    ],
    undefined,
    rc,
  ),
];
const parallel = family(27, "canvas", "a:tree", "tree", tree);
const model = "Deterministic concurrency model, simulated on one thread. ";
const forks = `const jobs = n ? [0] : []
for (let head = 0; head < jobs.length; head++) {
  const i = jobs[head]
  const pending = [2*i+1,2*i+2].filter(j => j < n)
  jobs.push(...pending)
  trace("fork", "Queue independent child tasks for node " + i, {current:[i],queue:jobs.slice(head+1),vars:{pending}}, 2)
}
const finished = []
while (jobs.length) {
  const i = jobs.pop()
  finished.push(i)
`;
const concurrency = [
  parallel(
    "fork-same",
    "Parallel tree comparison",
    model +
      "Do a and b have equal shape and equal values? Use complete level order.",
    "Fork comparisons at matching indices. A parent joins only after both child results are available.",
    "O(n + m)",
    `if (n !== b.length) {
  trace("mismatch", "The tree sizes differ", {vars:{sizeA:n,sizeB:b.length}}, 2)
  return false
}
const results = []
` +
      forks +
      `  const left = 2*i+1, right = 2*i+2
  const same = a[i] === b[i]
  results[i] = same && (results[left] ?? true) && (results[right] ?? true)
  trace("join", "Combine both child verdicts and the local comparison", {current:[i],visited:finished,queue:jobs,aux:b,vars:{i,same,subtree:results[i]}}, 2)
}
return results[0] ?? true`,
    [
      [[2, 4, 9], [2, 4, 9], true],
      [[2, 5], [2, 6], false],
      [[1], [], false],
      [[], [], true],
    ],
    "a:tree b:tree",
  ),
  parallel(
    "fork-mirror",
    "Parallel tree inversion",
    model +
      "Mirror every branch and return preorder values of the resulting tree, visiting the new left branch first.",
    "Child tasks work in separate subtrees. Once they finish, exchange their positions at the parent.",
    "O(n)",
    `const children = a.map((_,i) => [2*i+1,2*i+2].filter(j => j < n))
` +
      forks +
      `  children[i].reverse()
  trace("join", "Exchange left and right subtrees at node " + i, {
    current:[i],visited:finished,queue:jobs,edges:children.flatMap((kids,j) => kids.map(k => [j,k])),
    vars:{leftChild:2*i+2 < n ? 2*i+2 : null,rightChild:2*i+1 < n ? 2*i+1 : null}
  }, 2)
}
const out = []
function visit(i) {
  out.push(a[i])
  trace("visit", "Read the mirrored tree in preorder", {current:[i],vars:{out}}, 2)
  children[i].forEach(visit)
}
if (n) visit(0)
return out`,
    [
      [
        [1, 2, 3, 4, 5, 6, 7],
        [1, 3, 7, 6, 2, 5, 4],
      ],
      [
        [9, 1],
        [9, 1],
      ],
      [[], []],
    ],
  ),
  parallel(
    "bst-stream",
    "BST iterator with a bounded buffer",
    model +
      "For a strict binary search tree in complete level order, return values consumed in ascending order from a two-slot FIFO.",
    "A producer saves the left spine for inorder traversal. A consumer frees capacity whenever the queue fills, then drains the tail.",
    "O(n)",
    `const stack = [], output = [], buffer = [], consumed = []
function consume() {
  const i = buffer.shift()
  consumed.push(i)
  output.push(a[i])
  trace("consume", "Free a slot by taking the oldest index", {current:[i],visited:consumed,queue:buffer,vars:{output}}, 2)
}
let i = 0, previous = null
while (i < n || stack.length) {
  while (i < n) {
    stack.push(i)
    trace("descend", "Save the next left ancestor", {current:[i],stack}, 2)
    i = 2*i+1
  }
  i = stack.pop()
  if (previous !== null && a[i] <= previous) throw Error("Expected a strict BST with increasing inorder values")
  previous = a[i]
  buffer.push(i)
  trace("produce", "Publish the next inorder index", {current:[i],stack,queue:buffer,vars:{previous}}, 2)
  if (buffer.length === 2) consume()
  i = 2*i+2
}
while (buffer.length) consume()
return output`,
    [
      [
        [5, 2, 7, 1, 4, 6],
        [1, 2, 4, 5, 6, 7],
      ],
      [[0], [0]],
      [[], []],
    ],
  ),
];
export const canvases = [
  ...levels,
  ...depth,
  ...graphs,
  ...islands,
  ...orders,
  ...unions,
  ...concurrency,
];
