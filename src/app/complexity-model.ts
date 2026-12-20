export type GrowthRow = { id: string; name: string; operations: number; growth: string; meaning: string };
/** Abstract operation counts for specifically described examples, not timings. */
export function growthCounts(n: number): GrowthRow[] {
  if (!Number.isInteger(n) || n < 0 || n > 16) throw new Error("Input size must be an integer from 0 to 16.");
  return [
    { id: "constant", name: "One lookup", operations: n ? 1 : 0, growth: "O(1)", meaning: "Read one item if the input is nonempty." },
    { id: "binary", name: "Binary search · worst case", operations: n ? Math.floor(Math.log2(n)) + 1 : 0, growth: "O(log n)", meaning: "Maximum value comparisons for the inclusive-bound binary search on n sorted entries." },
    { id: "linear", name: "Linear scan", operations: n, growth: "O(n)", meaning: "Visit every entry once." },
    { id: "bubble", name: "Bubble sort comparisons", operations: n ? n * (n - 1) / 2 : 0, growth: "O(n²)", meaning: "The fixed-pass version compares adjacent pairs, even when already sorted." },
    { id: "nested", name: "All ordered pairs", operations: n * n, growth: "O(n²)", meaning: "Run n inner operations for each of n outer iterations." },
    { id: "subsets", name: "Subsets", operations: 2 ** n, growth: "O(2ⁿ)", meaning: "Count the possible subsets of n distinguishable positions, including the empty subset." },
  ];
}
