export type SegmentNode = { index: number; left: number; right: number; sum: number };
export type SegmentFrame = { nodes: SegmentNode[]; active: number[]; message: string; result?: number };
/** Range sums over inclusive bounds, with snapshots after each actual visit/update. */
export function segmentTrace(input: number[], operation: { type: "query"; left: number; right: number } | { type: "update"; index: number; value: number }): SegmentFrame[] {
  if (!input.length || input.length > 16 || input.some(v => !Number.isSafeInteger(v) || Math.abs(v) > 99)) throw new Error("Expected 1–16 integers between -99 and 99");
  if (operation.type === "query" && (!Number.isInteger(operation.left) || !Number.isInteger(operation.right) || operation.left < 0 || operation.right >= input.length || operation.left > operation.right)) throw new Error("Invalid query bounds");
  if (operation.type === "update" && (!Number.isInteger(operation.index) || operation.index < 0 || operation.index >= input.length || !Number.isSafeInteger(operation.value) || Math.abs(operation.value) > 99)) throw new Error("Invalid update");
  const tree: SegmentNode[] = [];
  function build(i: number, left: number, right: number): number {
    const mid = Math.floor((left + right) / 2);
    const sum = left === right ? input[left] : build(i * 2, left, mid) + build(i * 2 + 1, mid + 1, right);
    tree[i] = { index: i, left, right, sum }; return sum;
  }
  build(1, 0, input.length - 1);
  const frames: SegmentFrame[] = [];
  function emit(active: number[], message: string, result?: number) { frames.push({ nodes: tree.filter(Boolean).map(node => ({ ...node })), active, message, result }); }
  emit([], "The segment tree stores sums for inclusive ranges.");
  if (operation.type === "query") {
    const { left, right } = operation;
    function query(i: number): number {
      const node = tree[i];
      if (right < node.left || left > node.right) { emit([i], `Range [${node.left}, ${node.right}] is outside the query: contribute 0.`); return 0; }
      if (left <= node.left && node.right <= right) { emit([i], `Range [${node.left}, ${node.right}] is fully covered: contribute ${node.sum}.`); return node.sum; }
      emit([i], `Range [${node.left}, ${node.right}] partially overlaps; visit both children.`);
      const sum = query(i * 2) + query(i * 2 + 1);
      emit([i], `Combine children for [${node.left}, ${node.right}]: ${sum}.`); return sum;
    }
    const result = query(1); emit([], `Range sum is ${result}.`, result);
  } else {
    function update(i: number) {
      const node = tree[i]; emit([i], `Visit [${node.left}, ${node.right}].`);
      if (node.left === node.right) { node.sum = operation.type === "update" ? operation.value : node.sum; emit([i], `Set index ${node.left} to ${node.sum}.`); return; }
      const mid = Math.floor((node.left + node.right) / 2);
      update(operation.type === "update" && operation.index <= mid ? i * 2 : i * 2 + 1);
      node.sum = tree[i * 2].sum + tree[i * 2 + 1].sum;
      emit([i], `Recompute [${node.left}, ${node.right}]: ${node.sum}.`);
    }
    update(1); emit([], "Update complete; ancestors now reflect the new value.");
  }
  return frames;
}
