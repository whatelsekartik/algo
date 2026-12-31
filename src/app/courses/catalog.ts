// Existing hash routes double as stable activity IDs. Keep the original lesson,
// editor and studio responsible for validating their own work.
export type Activity = {
  route: `${"languages" | "lesson" | "studio" | "solve" | "challenge"}/${string}`;
  title: string;
  goal: string;
};
function step(route: Activity["route"], title: string, goal: string): Activity {
  return { route, title, goal };
}

export type Course = {
  id: string;
  title: string;
  subject: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  outcome: string;
  steps: Activity[];
  example: {
    title: string;
    explanation: string;
    question: string;
    options: [string, string, string];
    correct: 0 | 1 | 2;
    hint: string;
    solution: string;
  };
};

export const courses: Course[] = [
  {
    id: "first-light",
    title: "First Light",
    subject: "Programming fundamentals",
    level: "Beginner",
    outcome:
      "Write a function that processes a list of scores. Decide what to keep, update a running total and return the result.",
    steps: [
      step(
        "languages/values",
        "Store a value",
        "Change a variable and predict which expressions see the new value.",
      ),
      step(
        "lesson/add",
        "Evaluate an expression",
        "Walk through an addition and distinguish the input from the return value.",
      ),
      step(
        "languages/decisions",
        "Choose a branch",
        "Try a value exactly on the threshold. Compare > with ≥.",
      ),
      step(
        "languages/loops",
        "Repeat a calculation",
        "Follow the accumulator before and after every iteration.",
      ),
      step(
        "languages/functions",
        "Define a function",
        "Identify its parameters and the point where execution returns to the caller.",
      ),
      step(
        "lesson/sum",
        "Trace a running total",
        "Start at zero so an empty input has an answer too.",
      ),
      step(
        "lesson/count",
        "Count qualifying scores",
        "Decide how many times the condition runs as the list grows.",
      ),
      step(
        "solve/count",
        "Build a score filter",
        "Return the number of values strictly above the target. Test equality, negatives and empty input.",
      ),
    ],
    example: {
      title: "One pass through a score list",
      explanation:
        "Start a counter at zero. For each score above 5, add one. After reading 3 and 8, the counter is 1. The next score is exactly 5.",
      question:
        "With the rule score > 5, what is the final count for [3, 8, 5, 7]?",
      options: ["1", "2", "3"],
      correct: 1,
      hint: "A tie does not pass a strict comparison. Check the last value too.",
      solution: "Only 8 and 7 pass. The counter after each step is 0, 1, 1, 2.",
    },
  },
  {
    id: "under-the-hood",
    title: "Under the Hood",
    subject: "Arrays, lists and memory",
    level: "Beginner",
    outcome:
      "Choose between indexing and following links. Explain why editing one variable can change what another variable sees.",
    steps: [
      step(
        "languages/arrays",
        "Index a sequence",
        "Find the last valid index and decide which index would fall outside the array.",
      ),
      step(
        "lesson/array",
        "Keep the largest so far",
        "Start with an actual element so a list of negatives works.",
      ),
      step(
        "languages/copying",
        "Copy or share?",
        "Compare a shared reference with a separate copy before changing an element.",
      ),
      step(
        "studio/dynamic",
        "Watch capacity grow",
        "Count the old values moved when appending forces a resize.",
      ),
      step(
        "lesson/linear",
        "Find the first match",
        "Stop as soon as the earliest matching index is known.",
      ),
      step(
        "studio/p-reverse",
        "Reverse a linked list",
        "Save the next link before redirecting it, or you lose the unvisited tail.",
      ),
      step(
        "solve/linear",
        "Build a lookup function",
        "Return the first matching index, even with duplicates. Return −1 on a miss.",
      ),
    ],
    example: {
      title: "Insert at the front",
      explanation:
        "An array stores values in adjacent slots. To insert 7 before 4, 9 and 2, move the last value first. Working backwards keeps unread entries safe.",
      question: "With one free slot at the end, how many existing values move?",
      options: ["1", "2", "3"],
      correct: 2,
      hint: "Exclude the write of 7. Count the old entries whose index changes.",
      solution:
        "All three move one slot. Prepending to a linked list with a known head would only require updating links.",
    },
  },
  {
    id: "split-second",
    title: "Split Second",
    subject: "Sorting and binary search",
    level: "Beginner",
    outcome:
      "Turn a slow lookup into a sequence of smaller decisions. Locate the first or last occurrence of a repeated value.",
    steps: [
      step(
        "languages/complexity",
        "Estimate the work",
        "Count the iterations of nested loops before assigning a growth rate.",
      ),
      step(
        "lesson/bubble",
        "Swap adjacent values",
        "Watch the largest unsorted value settle at the right edge.",
      ),
      step(
        "lesson/selection",
        "Select a minimum",
        "Compare the number of scans and swaps with bubble sort.",
      ),
      step(
        "lesson/insertion",
        "Insert into a sorted prefix",
        "Track which values shift when the next item is out of order.",
      ),
      step(
        "lesson/binary",
        "Discard half the candidates",
        "Explain why this is only safe when the input is ordered.",
      ),
      step(
        "lesson/lower",
        "Find the first valid position",
        "Keep equal values as candidates while searching to their left.",
      ),
      step(
        "lesson/upper",
        "Step beyond the last match",
        "Change a single comparison to skip the entire run of duplicates.",
      ),
      step(
        "solve/lower",
        "Build a sorted insertion point",
        "Handle duplicates, a target above the maximum and an empty array.",
      ),
    ],
    example: {
      title: "A run of equal keys",
      explanation:
        "In [1, 4, 4, 4, 8], lower bound finds index 1. Upper bound finds the first value strictly greater than 4. Both searches use zero-based indexes.",
      question: "What index does upper bound return for 4?",
      options: ["4", "3", "5"],
      correct: 0,
      hint: "The final 4 is still equal to the target. Move one position farther.",
      solution:
        "8 is at index 4. Subtracting the lower bound gives 4 − 1 = 3 copies of the target.",
    },
  },
  {
    id: "moving-targets",
    title: "Moving Targets",
    subject: "Pointers, windows and hashing",
    level: "Intermediate",
    outcome:
      "Replace repeated scans with a running sum, a pair of indexes or a frequency map. Know which information to keep when a range moves.",
    steps: [
      step(
        "languages/strings",
        "Traverse text",
        "Walk through a string by position and inspect the current character.",
      ),
      step(
        "languages/frequency",
        "Count occurrences",
        "Distinguish an unseen key from a key whose count has reached zero.",
      ),
      step(
        "languages/sets",
        "Detect duplicates",
        "Use membership when only presence matters.",
      ),
      step(
        "lesson/pair",
        "Converge on a sum",
        "For sorted inputs, justify which endpoint can be discarded after each comparison.",
      ),
      step(
        "lesson/prefix",
        "Precompute range totals",
        "Use an initial zero so a range starting at index zero needs no special case.",
      ),
      step(
        "lesson/window",
        "Slide a fixed range",
        "Subtract the departing value before adding the new one.",
      ),
      step(
        "studio/p-no-repeat",
        "Repair a variable window",
        "Track the last occurrence of each character. Never move the left edge backwards.",
      ),
      step(
        "solve/window",
        "Find the best three-day total",
        "Compute the best sum of three consecutive entries, including all-negative cases.",
      ),
    ],
    example: {
      title: "Reuse yesterday’s work",
      explanation:
        "The first three values of [2, 5, 1, 6] sum to 8. Shifting one place keeps 5 and 1, so only the endpoints change.",
      question: "What is the sum after sliding one slot to the right?",
      options: ["14", "12", "9"],
      correct: 1,
      hint: "Start at 8. Remove 2 before you add 6.",
      solution:
        "8 − 2 + 6 = 12. Every shift takes constant work, even when the window is large.",
    },
  },
  {
    id: "rabbit-hole",
    title: "Down the Rabbit Hole",
    subject: "Stacks, recursion and backtracking",
    level: "Intermediate",
    outcome:
      "Trace suspended calls, stop at a base case and undo choices while exploring a decision tree. Write a generator that skips impossible branches.",
    steps: [
      step(
        "lesson/stack",
        "Read the top of a stack",
        "Compare the order of pushes with the order of pops.",
      ),
      step(
        "languages/scope",
        "Separate local variables",
        "Identify which names belong to one invocation of a function.",
      ),
      step(
        "languages/recursion",
        "Make the problem smaller",
        "State a base case and a quantity that shrinks on every call.",
      ),
      step(
        "studio/factorial",
        "Follow a return value",
        "Trace how pending multiplications resume as calls return.",
      ),
      step(
        "studio/p-brackets",
        "Match delimiters",
        "Check the most recent unmatched opener before accepting a closing bracket.",
      ),
      step(
        "studio/subsets",
        "Explore include and exclude",
        "Follow both decisions for one item. Restore the path before visiting its sibling.",
      ),
      step(
        "challenge/p-balanced",
        "Generate balanced parentheses",
        "Build all valid strings for n pairs. Prune a prefix as soon as it closes more pairs than it opens.",
      ),
    ],
    example: {
      title: "Prune a decision tree",
      explanation:
        "For three pairs, a partial string can use at most three openers. At every prefix the number of closers must stay at or below the number of openers.",
      question: "Which prefix can still become a valid string of three pairs?",
      options: ["())", "((((", "(()"],
      correct: 2,
      hint: "Count both symbols in each prefix. Four openers already exceed your budget.",
      solution:
        "(() has two openers and one closer. Appending ()) gives (()()). No later symbol can repair the early extra closer in ()).",
    },
  },
  {
    id: "root-access",
    title: "Root Access",
    subject: "Queues, trees and heaps",
    level: "Intermediate",
    outcome:
      "Choose an order for visiting nodes. Use a queue for breadth, recursion for depth and a heap when the next item must have the best priority.",
    steps: [
      step(
        "lesson/queue",
        "Serve the earliest arrival",
        "Track the front and rear while entries arrive and depart.",
      ),
      step(
        "studio/p-levels",
        "Visit a tree level by level",
        "Capture the queue length at the start of a level before adding children.",
      ),
      step(
        "studio/p-leaf-sum",
        "Follow one branch",
        "Pass a remaining target to each child and test it at the leaf.",
      ),
      step(
        "studio/avl",
        "Restore search order and balance",
        "Compare the in-order sequence before and after a rotation.",
      ),
      step(
        "studio/heap",
        "Update a priority",
        "Follow a value as it moves between the array and tree views.",
      ),
      step(
        "challenge/p-join-ropes",
        "Minimize joining cost",
        "Join the two smallest lengths and put their sum back. Add the cost of every join.",
      ),
    ],
    example: {
      title: "Pay for each merge",
      explanation:
        "When joining ropes, the cost equals their combined length. That combined rope may be charged again. Joining 2 and 3 first costs 5 and leaves lengths 5 and 8.",
      question: "What is the total cost to finish joining [2, 3, 8] this way?",
      options: ["18", "13", "24"],
      correct: 0,
      hint: "The final rope has length 13, but you already paid for the first join.",
      solution:
        "The two charges are 5 and 13. Total cost is 18. Joining 3 and 8 first would cost 11 + 13 = 24.",
    },
  },
  {
    id: "six-degrees",
    title: "Six Degrees",
    subject: "Graph traversal and shortest paths",
    level: "Intermediate",
    outcome:
      "Model roads and prerequisites as edges. Decide whether a question asks for reachability, fewest hops, minimum cost or a valid ordering.",
    steps: [
      step(
        "studio/bfs",
        "Find the fewest hops",
        "Use the queue to explore one distance layer at a time.",
      ),
      step(
        "studio/dfs",
        "Explore a connected region",
        "Follow one route until it runs out, then return to the last branch.",
      ),
      step(
        "studio/dijkstra",
        "Find the cheapest route",
        "Relax nonnegative edges and compare a direct journey with a cheaper detour.",
      ),
      step(
        "studio/dsu",
        "Merge connected groups",
        "Compare roots before merging and watch path compression shorten the next lookup.",
      ),
      step(
        "studio/kahn",
        "Schedule prerequisites",
        "Process tasks with no incoming edges and subtract each dependency exactly once.",
      ),
      step(
        "challenge/p-schedule-ok",
        "Detect a scheduling deadlock",
        "Decide whether every task can finish. Include isolated tasks in your count.",
      ),
    ],
    example: {
      title: "Fewest stops or cheapest fare?",
      explanation:
        "A bus goes from A to C for 9. A second route costs 2 from A to B and 3 from B to C. BFS prefers one hop when every edge counts equally.",
      question: "What is the minimum fare from A to C?",
      options: ["3", "5", "9"],
      correct: 1,
      hint: "Compare the direct edge against the sum of both edges through B.",
      solution:
        "Going through B costs 2 + 3 = 5. Fewer edges only guarantees a cheaper path when the edge costs are equal and positive.",
    },
  },
  {
    id: "deja-vu",
    title: "Déjà Vu",
    subject: "Dynamic programming",
    level: "Advanced",
    outcome:
      "Define a state, choose base cases and compute each overlapping subproblem once. Reconstruct decisions from a completed table.",
    steps: [
      step(
        "lesson/fib",
        "Identify repeated calls",
        "Draw the two branches of F(5) and find the duplicated work.",
      ),
      step(
        "studio/memo",
        "Cache a subproblem",
        "Separate a cache hit from a recursive call that computes a new value.",
      ),
      step(
        "studio/grid",
        "Order dependent cells",
        "Count paths from above and left while assigning zero paths to obstacles.",
      ),
      step(
        "studio/coins",
        "Beat the greedy choice",
        "Compare a largest-coin strategy with the best result for each smaller amount.",
      ),
      step(
        "studio/pack",
        "Use an item at most once",
        "Choose between skipping an item and taking it from the previous row.",
      ),
      step(
        "studio/lis",
        "Track the best ending",
        "Only extend a subsequence whose last value is strictly smaller.",
      ),
      step(
        "challenge/p-partition",
        "Split a set into equal totals",
        "Reject an odd total, then decide whether a subset can reach half the sum.",
      ),
    ],
    example: {
      title: "Make change for six",
      explanation:
        "With unlimited coins of 1, 3 and 4, picking the biggest coin first leaves 2. Two ones finish that path in three coins. Try a different first choice.",
      question: "How many coins does the optimal solution use for 6?",
      options: ["3", "1", "2"],
      correct: 2,
      hint: "Can you make the target with two equal coins?",
      solution:
        "Two threes make 6. No single coin is worth 6. The recurrence adds one to the cheapest reachable remainder.",
    },
  },
  {
    id: "signal-hunt",
    title: "Signal Hunt",
    subject: "Strings and prefix indexes",
    level: "Advanced",
    outcome:
      "Search text without losing overlapping matches. Compare preprocessing one pattern with indexing a whole dictionary of prefixes.",
    steps: [
      step(
        "studio/naive",
        "Try each start position",
        "Trace repeated comparisons when the pattern almost matches.",
      ),
      step(
        "studio/kmp",
        "Reuse a matched prefix",
        "After a mismatch, retain the longest proper prefix that is also a suffix of the matched text.",
      ),
      step(
        "studio/z",
        "Compare suffixes with the prefix",
        "Reuse a previously matched interval and extend it only where needed.",
      ),
      step(
        "studio/trie",
        "Share dictionary prefixes",
        "Distinguish reaching a node from reaching a complete word.",
      ),
      step(
        "studio/p-trie",
        "Test exact membership",
        "Check the terminal marker when a query ends halfway through a longer key.",
      ),
      step(
        "challenge/p-matches",
        "Find overlapping dictionary spans",
        "Start a lookup at every position. Record every terminal match, even when a longer one is possible.",
      ),
    ],
    example: {
      title: "Keep an overlapping match",
      explanation:
        "In ababa, the first aba occupies positions 0 through 2. Its last a can start the next match. Jumping forward by the entire pattern would skip it.",
      question: "At which zero-based index does the second aba begin?",
      options: ["2", "3", "1"],
      correct: 0,
      hint: "Reuse the final character of the first match.",
      solution:
        "Positions 2, 3 and 4 spell aba. The shared prefix and suffix has length one, so a shift of two is enough.",
    },
  },
  {
    id: "range-shift",
    title: "Range Shift",
    subject: "Advanced trees and indexing",
    level: "Advanced",
    outcome:
      "Choose between static, dynamic and versioned indexes. Identify which nodes change after a point update.",
    steps: [
      step(
        "studio/redblack",
        "Repair a search tree",
        "Inspect recoloring and compare the height with an ordinary BST.",
      ),
      step(
        "studio/treap",
        "Balance by priority",
        "Predict which rotations restore heap order without breaking key order.",
      ),
      step(
        "studio/lca",
        "Meet at an ancestor",
        "Lift the deeper node before moving both nodes together.",
      ),
      step(
        "studio/heavy",
        "Split a path",
        "Identify where the chain head changes on a tree query.",
      ),
      step(
        "challenge/persistent",
        "Keep the old version",
        "Copy changed paths and share untouched subtrees.",
      ),
    ],
    example: {
      title: "One update, two versions",
      explanation:
        "A balanced segment tree stores four leaves. Change one leaf and copy only nodes on its path up to and including the root.",
      question: "How many new nodes are needed?",
      options: ["2", "3", "7"],
      correct: 1,
      hint: "Count the leaf as well.",
      solution:
        "The leaf, its parent and the root change. The other four nodes are shared.",
    },
  },
  {
    id: "pressure-test",
    title: "Pressure Test",
    subject: "Interview patterns",
    level: "Advanced",
    outcome:
      "Recognize a cycle, find a duplicate and schedule overlapping meetings. Explain your invariant before you code. Follow up with a timed Top 100 drill.",
    steps: [
      step(
        "studio/p-cycle",
        "Race two pointers",
        "Explain why a fast pointer must catch a slow one in a cycle.",
      ),
      step(
        "studio/p-duplicate",
        "Turn values into links",
        "Identify the input bounds that allow pointer chasing.",
      ),
      step(
        "studio/p-window-sum",
        "Maintain a rolling total",
        "Subtract the departing value before adding the next one.",
      ),
      step(
        "challenge/p-rooms",
        "Minimize meeting rooms",
        "Decide how to handle equal start and finish times.",
      ),
    ],
    example: {
      title: "Reuse a room",
      explanation:
        "Bookings run from 1 to 4, 2 to 5 and 4 to 6. A room is free as soon as a booking ends.",
      question: "How many rooms are necessary?",
      options: ["1", "2", "3"],
      correct: 1,
      hint: "Check the instant just before 4.",
      solution: "The first two overlap. The third reuses the first room at 4.",
    },
  },
  {
    id: "final-round",
    title: "The Final Round",
    subject: "Competitive programming",
    level: "Advanced",
    outcome:
      "Use constraints to choose an algorithm under contest conditions. Handle changing ranges, compress states and search for the smallest feasible limit.",
    steps: [
      step(
        "studio/sparse",
        "Answer static minimum queries",
        "Precompute ranges of power-of-two length. Explain why overlap is harmless for a minimum.",
      ),
      step(
        "studio/fenwick",
        "Handle point updates",
        "Follow a changed value through the prefix sums that depend on it.",
      ),
      step(
        "studio/lazy",
        "Defer a range update",
        "Accumulate pending changes on covered intervals before descending into their children.",
      ),
      step(
        "studio/mask",
        "Encode a set of choices",
        "Use a bit per assigned job and count set bits to find the next worker.",
      ),
      step(
        "studio/answer",
        "Search a feasible limit",
        "Separate the yes-or-no capacity test from the search for the first feasible value.",
      ),
      step(
        "challenge/p-least-effort",
        "Cross a height map",
        "Minimize the largest jump along a path. Try testing reachability for a proposed maximum jump.",
      ),
    ],
    example: {
      title: "Minimize the worst jump",
      explanation:
        "A path’s effort is its largest absolute height change. From the upper-left cell of [[1, 8], [3, 5]], reach the lower-right cell by moving between adjacent sides.",
      question: "What is the smallest possible effort?",
      options: ["4", "2", "7"],
      correct: 1,
      hint: "Consider going down first. Compare the larger of the two jumps with the cost of going right first.",
      solution:
        "The route 1 → 3 → 5 has jumps of 2 and 2. Going right starts with a jump of 7. A limit below 2 leaves the starting cell isolated.",
    },
  },
];
