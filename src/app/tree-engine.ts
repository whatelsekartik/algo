export type TreeNode = { value: number; left: TreeNode | null; right: TreeNode | null };
export type TreeStep = { root: TreeNode | null; active: number[]; message: string; done: boolean };
export type TreeOperation = "insert" | "search" | "delete";

function copy(root: TreeNode | null): TreeNode | null {
  return root ? { value: root.value, left: copy(root.left), right: copy(root.right) } : null;
}

/** Produces immutable snapshots of actual BST operations; keys are unique. */
export function treeTrace(initial: TreeNode | null, operation: TreeOperation, value: number): TreeStep[] {
  let root = copy(initial);
  const steps: TreeStep[] = [];
  function emit(message: string, active: number[] = [], done = false) {
    steps.push({ root: copy(root), active, message, done });
  }
  emit(`${operation[0].toUpperCase() + operation.slice(1)} ${value}: begin at the root.`);
  let node = root, parent: TreeNode | null = null;
  while (node && node.value !== value) {
    emit(`${value} ${value < node.value ? "<" : ">"} ${node.value}: go ${value < node.value ? "left" : "right"}.`, [node.value]);
    parent = node;
    node = value < node.value ? node.left : node.right;
  }
  if (operation === "search") {
    emit(node ? `Found ${value}.` : `${value} is not in the tree.`, node ? [value] : [], true);
  } else if (operation === "insert") {
    if (node) emit(`${value} already exists. This tree stores unique keys.`, [value], true);
    else {
      const added: TreeNode = { value, left: null, right: null };
      if (!parent) root = added;
      else if (value < parent.value) parent.left = added;
      else parent.right = added;
      emit(`Insert ${value} at the empty position.`, [value], true);
    }
  } else if (!node) emit(`${value} is not in the tree; nothing changes.`, [], true);
  else {
    emit(`Found ${value}. ${node.left && node.right ? "Two children: find the smallest key in the right subtree." : "Replace it with its only child, or an empty link."}`, [value]);
    if (node.left && node.right) {
      let successorParent = node, successor = node.right;
      emit(`Inspect right child ${successor.value}.`, [node.value, successor.value]);
      while (successor.left) {
        successorParent = successor;
        successor = successor.left;
        emit(`Move left to ${successor.value}; the successor is the smallest key on this path.`, [node.value, successor.value]);
      }
      const replacement = successor.value;
      if (successorParent === node) successorParent.right = successor.right;
      else successorParent.left = successor.right;
      node.value = replacement;
      emit(`Replace ${value} with successor ${replacement}, then remove the successor from its old position.`, [replacement], true);
    } else {
      const replacement = node.left || node.right;
      if (!parent) root = replacement;
      else if (parent.left === node) parent.left = replacement;
      else parent.right = replacement;
      emit(`Remove ${value} and reconnect its parent to ${replacement ? replacement.value : "an empty link"}.`, replacement ? [replacement.value] : [], true);
    }
  }
  return steps;
}

export function buildTree(values: number[]): TreeNode | null {
  let root: TreeNode | null = null;
  for (const value of values) root = treeTrace(root, "insert", value).at(-1)!.root;
  return root;
}
export function inorder(root: TreeNode | null): number[] {
  return root ? [...inorder(root.left), root.value, ...inorder(root.right)] : [];
}
