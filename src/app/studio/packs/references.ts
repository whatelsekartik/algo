// Reference problems and curated cross-links per pack family.
//
// Provenance: the pattern -> problem assignment follows the topic index in
// dipjul/Grokking-the-Coding-Interview-Patterns-for-Coding-Questions (MIT).
// Problem names and LeetCode slugs are facts; statements stay on LeetCode
// (linked, never reproduced). Where the index lists no LeetCode links for a
// family (Merge intervals, Bitwise XOR, Multi-threading, Miscellaneous) or
// only off-LeetCode sources, well-known LeetCode problems for that pattern
// were added. Algorithm Visualizer links point at that project's MIT
// `algorithms` repository folders (its site has no stable deep links).

export type ReferenceProblem = { name: string; url: string };
export type CrossLink = { label: string; url: string; source: string };

export const REFERENCE_PROBLEMS: Record<string, ReferenceProblem[]> = {
  "Two pointers": [
    { name: "Pair with Target Sum", url: "https://leetcode.com/problems/two-sum/" },
    { name: "Remove Duplicates", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list/" },
    { name: "Remove Duplicates From Sorted List II", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/" },
    { name: "Remove Duplicates From Sorted Array II", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/" },
    { name: "Find The Duplicate Number", url: "https://leetcode.com/problems/find-the-duplicate-number/" },
    { name: "Duplicate Zeros", url: "https://leetcode.com/problems/duplicate-zeros/" },
    { name: "Squaring a Sorted Array", url: "https://leetcode.com/problems/squares-of-a-sorted-array/" },
    { name: "Triplet Sum to Zero", url: "https://leetcode.com/problems/3sum/" },
  ],
  "Fast & slow pointers": [
    { name: "LinkedList Cycle", url: "https://leetcode.com/problems/linked-list-cycle/" },
    { name: "Start of LinkedList Cycle", url: "https://leetcode.com/problems/linked-list-cycle-ii/" },
    { name: "Happy Number", url: "https://leetcode.com/problems/happy-number/" },
    { name: "Middle of the LinkedList", url: "https://leetcode.com/problems/middle-of-the-linked-list/" },
    { name: "Problem Challenge 1: Palindrome LinkedList", url: "https://leetcode.com/problems/palindrome-linked-list/" },
    { name: "Problem Challenge 2: Rearrange a LinkedList", url: "https://leetcode.com/problems/reorder-list/" },
    { name: "Problem Challenge 3: Cycle in a Circular Array", url: "https://leetcode.com/problems/circular-array-loop/" },
  ],
  "Sliding window": [
    { name: "Fruits into Baskets", url: "https://leetcode.com/problems/fruit-into-baskets/" },
    { name: "No-repeat Substring", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
    { name: "Longest Substring with Same Letters after Replacement", url: "https://leetcode.com/problems/longest-repeating-character-replacement/" },
    { name: "Longest Subarray with Ones after Replacement", url: "https://leetcode.com/problems/max-consecutive-ones-iii/" },
    { name: "Problem Challenge 1: Permutation in a String", url: "https://leetcode.com/problems/permutation-in-string/" },
    { name: "Problem Challenge 2: String Anagrams", url: "https://leetcode.com/problems/find-all-anagrams-in-a-string/" },
    { name: "Problem Challenge 3: Smallest Window containing Substring", url: "https://leetcode.com/problems/minimum-window-substring/" },
    { name: "Problem Challenge 4: Words Concatenation", url: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/" },
  ],
  "Merge intervals": [
    { name: "Merge Intervals", url: "https://leetcode.com/problems/merge-intervals/" },
    { name: "Insert Interval", url: "https://leetcode.com/problems/insert-interval/" },
    { name: "Meeting Rooms II", url: "https://leetcode.com/problems/meeting-rooms-ii/" },
    { name: "Non-overlapping Intervals", url: "https://leetcode.com/problems/non-overlapping-intervals/" },
    { name: "Minimum Number of Arrows to Burst Balloons", url: "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/" },
    { name: "Interval List Intersections", url: "https://leetcode.com/problems/interval-list-intersections/" },
  ],
  "Cyclic sort": [
    { name: "Find the Missing Number", url: "https://leetcode.com/problems/missing-number/" },
    { name: "Find all Missing Numbers", url: "https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/" },
    { name: "Find the Duplicate Number", url: "https://leetcode.com/problems/find-the-duplicate-number/" },
    { name: "Find all Duplicate Numbers", url: "https://leetcode.com/problems/find-all-duplicates-in-an-array/" },
    { name: "Problem Challenge 2: Find the Smallest Missing Positive Number", url: "https://leetcode.com/problems/first-missing-positive/" },
  ],
  "In-place list reversal": [
    { name: "Reverse a LinkedList", url: "https://leetcode.com/problems/reverse-linked-list/" },
    { name: "Reverse a Sub-list", url: "https://leetcode.com/problems/reverse-linked-list-ii/" },
    { name: "Reverse every K-element Sub-list", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/" },
    { name: "Problem Challenge 2: Rotate a LinkedList", url: "https://leetcode.com/problems/rotate-list/" },
  ],
  "Stack": [
    { name: "Balanced Parentheses", url: "https://leetcode.com/problems/valid-parentheses/" },
    { name: "Next Greater Element", url: "https://leetcode.com/problems/next-greater-element-i/" },
    { name: "Next Greater Element II", url: "https://leetcode.com/problems/next-greater-element-ii/" },
    { name: "Next Greater Element IV", url: "https://leetcode.com/problems/next-greater-element-iv/" },
    { name: "Simplify Path", url: "https://leetcode.com/problems/simplify-path/" },
  ],
  "Monotonic stack": [
    { name: "Next Greater Element", url: "https://leetcode.com/problems/next-greater-element-i/" },
    { name: "Next Greater Element II", url: "https://leetcode.com/problems/next-greater-element-ii/" },
    { name: "Next Greater Element IV", url: "https://leetcode.com/problems/next-greater-element-iv/" },
    { name: "Daily Temperatures", url: "https://leetcode.com/problems/daily-temperatures/" },
    { name: "Remove Nodes From Linked List", url: "https://leetcode.com/problems/remove-nodes-from-linked-list/" },
    { name: "Remove All Adjacent Duplicates In String", url: "https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/" },
    { name: "Remove All Adjacent Duplicates in String II", url: "https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string-ii/" },
    { name: "Remove K Digits", url: "https://leetcode.com/problems/remove-k-digits/" },
  ],
  "Hash maps": [
    { name: "First Non-repeating Character", url: "https://leetcode.com/problems/first-unique-character-in-a-string/" },
    { name: "Maximum Number of Balloons", url: "https://leetcode.com/problems/maximum-number-of-balloons/" },
    { name: "Longest Palindrome", url: "https://leetcode.com/problems/longest-palindrome/" },
    { name: "Ransom Note", url: "https://leetcode.com/problems/ransom-note/" },
    { name: "Group Anagrams", url: "https://leetcode.com/problems/group-anagrams/" },
    { name: "Valid Anagram", url: "https://leetcode.com/problems/valid-anagram/" },
    { name: "Contains Duplicate", url: "https://leetcode.com/problems/contains-duplicate/" },
  ],
  "Tree BFS": [
    { name: "Binary Tree Level Order Traversal", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
    { name: "Reverse Level Order Traversal", url: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/" },
    { name: "Zigzag Traversal", url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/" },
    { name: "Level Averages in a Binary Tree", url: "https://leetcode.com/problems/average-of-levels-in-binary-tree/" },
    { name: "Minimum Depth of a Binary Tree", url: "https://leetcode.com/problems/minimum-depth-of-binary-tree/" },
    { name: "Maximum Depth of a Binary Tree", url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
    { name: "Connect Level Order Siblings", url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/" },
    { name: "Problem Challenge 2: Right View of a Binary Tree", url: "https://leetcode.com/problems/binary-tree-right-side-view/" },
  ],
  "Tree DFS": [
    { name: "Binary Tree Path Sum", url: "https://leetcode.com/problems/path-sum/" },
    { name: "All Paths for a Sum", url: "https://leetcode.com/problems/path-sum-iii/" },
    { name: "Sum of Path Numbers", url: "https://leetcode.com/problems/sum-root-to-leaf-numbers/" },
    { name: "Problem Challenge 1: Tree Diameter", url: "https://leetcode.com/problems/diameter-of-binary-tree/" },
    { name: "Problem Challenge 2: Path with Maximum Sum", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/" },
    { name: "Validate Binary Search Tree", url: "https://leetcode.com/problems/validate-binary-search-tree/" },
    { name: "Lowest Common Ancestor of a Binary Tree", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/" },
  ],
  "Graphs": [
    { name: "Find if Path Exists in Graph", url: "https://leetcode.com/problems/find-if-path-exists-in-graph/" },
    { name: "Number of Provinces", url: "https://leetcode.com/problems/number-of-provinces/" },
    { name: "Minimum Number of Vertices to Reach All Nodes", url: "https://leetcode.com/problems/minimum-number-of-vertices-to-reach-all-nodes/" },
    { name: "Clone Graph", url: "https://leetcode.com/problems/clone-graph/" },
    { name: "Network Delay Time", url: "https://leetcode.com/problems/network-delay-time/" },
  ],
  "Islands": [
    { name: "Number of Islands", url: "https://leetcode.com/problems/number-of-islands/" },
    { name: "Flood Fill", url: "https://leetcode.com/problems/flood-fill/" },
    { name: "Number of Closed Islands", url: "https://leetcode.com/problems/number-of-closed-islands/" },
    { name: "Max Area of Island", url: "https://leetcode.com/problems/max-area-of-island/" },
    { name: "Surrounded Regions", url: "https://leetcode.com/problems/surrounded-regions/" },
    { name: "Pacific Atlantic Water Flow", url: "https://leetcode.com/problems/pacific-atlantic-water-flow/" },
  ],
  "Two heaps": [
    { name: "Find the Median of a Number Stream", url: "https://leetcode.com/problems/find-median-from-data-stream/" },
    { name: "Sliding Window Median", url: "https://leetcode.com/problems/sliding-window-median/" },
    { name: "Maximize Capital", url: "https://leetcode.com/problems/ipo/" },
  ],
  "Subsets": [
    { name: "Subsets", url: "https://leetcode.com/problems/subsets/" },
    { name: "Subsets II", url: "https://leetcode.com/problems/subsets-ii/" },
    { name: "Permutations", url: "https://leetcode.com/problems/permutations/" },
    { name: "Permutations II", url: "https://leetcode.com/problems/permutations-ii/" },
    { name: "Combinations", url: "https://leetcode.com/problems/combinations/" },
    { name: "Palindrome Partitioning", url: "https://leetcode.com/problems/palindrome-partitioning/" },
    { name: "Unique Generalized Abbreviations", url: "https://leetcode.com/problems/generalized-abbreviation/" },
  ],
  "Modified binary search": [
    { name: "Next Letter", url: "https://leetcode.com/problems/find-smallest-letter-greater-than-target/" },
    { name: "Number Range", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/" },
    { name: "Problem Challenge 1: Search Bitonic Array", url: "https://leetcode.com/problems/find-in-mountain-array/" },
    { name: "Problem Challenge 2: Search in Rotated Array", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
    { name: "Search a 2D Matrix", url: "https://leetcode.com/problems/search-a-2d-matrix/" },
    { name: "Minimum Number of Days to Make m Bouquets", url: "https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/" },
    { name: "Koko Eating Bananas", url: "https://leetcode.com/problems/koko-eating-bananas/" },
    { name: "Capacity To Ship Packages Within D Days", url: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/" },
  ],
  "Bitwise XOR": [
    { name: "Single Number", url: "https://leetcode.com/problems/single-number/" },
    { name: "Single Number II", url: "https://leetcode.com/problems/single-number-ii/" },
    { name: "Single Number III", url: "https://leetcode.com/problems/single-number-iii/" },
    { name: "Number of 1 Bits", url: "https://leetcode.com/problems/number-of-1-bits/" },
    { name: "Counting Bits", url: "https://leetcode.com/problems/counting-bits/" },
    { name: "Hamming Distance", url: "https://leetcode.com/problems/hamming-distance/" },
  ],
  "Top K": [
    { name: "Top K Frequent Elements", url: "https://leetcode.com/problems/top-k-frequent-elements/" },
    { name: "Kth Largest Element in an Array", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
    { name: "Top K Frequent Words", url: "https://leetcode.com/problems/top-k-frequent-words/" },
    { name: "Find K Pairs with Smallest Sums", url: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/" },
    { name: "'K' Closest Points to the Origin", url: "https://leetcode.com/problems/k-closest-points-to-origin/" },
    { name: "Kth Largest Number in a Stream", url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/" },
  ],
  "K-way merge": [
    { name: "Merge K Sorted Lists", url: "https://leetcode.com/problems/merge-k-sorted-lists/" },
    { name: "Smallest Number Range", url: "https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/" },
    { name: "Merge Two Sorted Lists", url: "https://leetcode.com/problems/merge-two-sorted-lists/" },
    { name: "Kth Smallest Element in a Sorted Matrix", url: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/" },
  ],
  "Greedy": [
    { name: "Valid Palindrome II", url: "https://leetcode.com/problems/valid-palindrome-ii/" },
    { name: "Maximum Length of Pair Chain", url: "https://leetcode.com/problems/maximum-length-of-pair-chain/" },
    { name: "Minimum Add to Make Parentheses Valid", url: "https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/" },
    { name: "Remove Duplicate Letters", url: "https://leetcode.com/problems/remove-duplicate-letters/" },
    { name: "Largest Palindromic Number", url: "https://leetcode.com/problems/largest-palindromic-number/" },
    { name: "Removing Minimum and Maximum From Array", url: "https://leetcode.com/problems/removing-minimum-and-maximum-from-array/" },
  ],
  "0/1 knapsack": [
    { name: "Equal Subset Sum Partition", url: "https://leetcode.com/problems/partition-equal-subset-sum/" },
    { name: "Target Sum", url: "https://leetcode.com/problems/target-sum/" },
    { name: "Coin Change", url: "https://leetcode.com/problems/coin-change/" },
    { name: "Word Break", url: "https://leetcode.com/problems/word-break/" },
    { name: "House Robber", url: "https://leetcode.com/problems/house-robber/" },
    { name: "Combination Sum IV", url: "https://leetcode.com/problems/combination-sum-iv/" },
  ],
  "Backtracking": [
    { name: "Combination Sum", url: "https://leetcode.com/problems/combination-sum/" },
    { name: "Combination Sum II", url: "https://leetcode.com/problems/combination-sum-ii/" },
    { name: "Combination Sum III", url: "https://leetcode.com/problems/combination-sum-iii/" },
    { name: "Combination Sum IV", url: "https://leetcode.com/problems/combination-sum-iv/" },
    { name: "Word Search", url: "https://leetcode.com/problems/word-search/" },
    { name: "Word Search II", url: "https://leetcode.com/problems/word-search-ii/" },
    { name: "Sudoku Solver", url: "https://leetcode.com/problems/sudoku-solver/" },
    { name: "Factor Combinations", url: "https://leetcode.com/problems/factor-combinations/" },
  ],
  "Trie": [
    { name: "Implement Trie", url: "https://leetcode.com/problems/implement-trie-prefix-tree/" },
    { name: "Index Pairs of a String", url: "https://leetcode.com/problems/index-pairs-of-a-string/" },
    { name: "Design Add and Search Words Data Structure", url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/" },
    { name: "Extra Characters in a String", url: "https://leetcode.com/problems/extra-characters-in-a-string/" },
    { name: "Search Suggestions System", url: "https://leetcode.com/problems/search-suggestions-system/" },
  ],
  "Topological sort": [
    { name: "Tasks Scheduling", url: "https://leetcode.com/problems/course-schedule/" },
    { name: "All Tasks Scheduling Orders", url: "https://leetcode.com/problems/course-schedule-ii/" },
    { name: "Alien Dictionary", url: "https://leetcode.com/problems/alien-dictionary/" },
    { name: "Problem Challenge 1: Reconstructing a Sequence", url: "https://leetcode.com/problems/sequence-reconstruction/" },
    { name: "Problem Challenge 2: Minimum Height Trees", url: "https://leetcode.com/problems/minimum-height-trees/" },
  ],
  "Union find": [
    { name: "Redundant Connection", url: "https://leetcode.com/problems/redundant-connection/" },
    { name: "Redundant Connection II", url: "https://leetcode.com/problems/redundant-connection-ii/" },
    { name: "Number of Provinces", url: "https://leetcode.com/problems/number-of-provinces/" },
    { name: "Is Graph Bipartite?", url: "https://leetcode.com/problems/is-graph-bipartite/" },
    { name: "Path With Minimum Effort", url: "https://leetcode.com/problems/path-with-minimum-effort/" },
  ],
  "Ordered set": [
    { name: "Merge Similar Items", url: "https://leetcode.com/problems/merge-similar-items/" },
    { name: "132 Pattern", url: "https://leetcode.com/problems/132-pattern/" },
    { name: "My Calendar I", url: "https://leetcode.com/problems/my-calendar-i/" },
    { name: "My Calendar II", url: "https://leetcode.com/problems/my-calendar-ii/" },
    { name: "My Calendar III", url: "https://leetcode.com/problems/my-calendar-iii/" },
  ],
  "Multi-threading": [
    { name: "Print In Order", url: "https://leetcode.com/problems/print-in-order/" },
    { name: "Print FooBar Alternately", url: "https://leetcode.com/problems/print-foobar-alternately/" },
    { name: "Print Zero Even Odd", url: "https://leetcode.com/problems/print-zero-even-odd/" },
    { name: "Fizz Buzz Multithreaded", url: "https://leetcode.com/problems/fizz-buzz-multithreaded/" },
  ],
  "Miscellaneous": [
    { name: "Kth Largest Element in an Array", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
    { name: "Majority Element", url: "https://leetcode.com/problems/majority-element/" },
    { name: "Top K Frequent Elements", url: "https://leetcode.com/problems/top-k-frequent-elements/" },
  ],
  "Prefix sums": [
    { name: "Find Pivot Index", url: "https://leetcode.com/problems/find-pivot-index/" },
    { name: "Range Sum Query - Immutable", url: "https://leetcode.com/problems/range-sum-query-immutable/" },
    { name: "Subarray Sum Equals K", url: "https://leetcode.com/problems/subarray-sum-equals-k/" },
    { name: "Number of Subarrays With Odd Sum", url: "https://leetcode.com/problems/number-of-subarrays-with-odd-sum/" },
  ],
  "Queue": [
    { name: "Implement Queue Using Stacks", url: "https://leetcode.com/problems/implement-queue-using-stacks/" },
    { name: "Design Circular Queue", url: "https://leetcode.com/problems/design-circular-queue/" },
    { name: "Design Circular Deque", url: "https://leetcode.com/problems/design-circular-deque/" },
    { name: "Implement Stack Using Queues", url: "https://leetcode.com/problems/implement-stack-using-queues/" },
  ],
};

export const CROSS_LINKS: Record<string, CrossLink[]> = {
  "Subsets": [
    { label: "Algorithm Visualizer — Sum of Subsets", url: "https://github.com/algorithm-visualizer/algorithms/tree/master/Backtracking/Sum%20of%20subsets", source: "Algorithm Visualizer" },
  ],
  "Modified binary search": [
    { label: "Algorithm Visualizer — Divide and Conquer", url: "https://github.com/algorithm-visualizer/algorithms/tree/master/Divide%20and%20Conquer", source: "Algorithm Visualizer" },
  ],
  "Greedy": [
    { label: "Algorithm Visualizer — Job Scheduling Problem", url: "https://github.com/algorithm-visualizer/algorithms/tree/master/Greedy/Job%20Scheduling%20Problem", source: "Algorithm Visualizer" },
  ],
  "0/1 knapsack": [
    { label: "Algorithm Visualizer — Knapsack Problem", url: "https://github.com/algorithm-visualizer/algorithms/tree/master/Dynamic%20Programming/Knapsack%20Problem", source: "Algorithm Visualizer" },
  ],
  "Backtracking": [
    { label: "Algorithm Visualizer — N-Queens Problem", url: "https://github.com/algorithm-visualizer/algorithms/tree/master/Backtracking/N-Queens%20Problem", source: "Algorithm Visualizer" },
  ],
};
