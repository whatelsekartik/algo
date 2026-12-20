export type ListNode = { id: number; value: number; next: number | null };
export type ListState = { head: number | null; nodes: ListNode[]; current: number | null; previous: number | null; message: string; done: boolean };
export type ListOperation = { kind: "insert"; index: number; value: number } | { kind: "delete"; index: number } | { kind: "reverse" };
export function listFromValues(values: number[]): ListState {
  return { head: values.length ? 0 : null, nodes: values.map((value, id) => ({ id, value, next: id + 1 < values.length ? id + 1 : null })), current: null, previous: null, message: "List ready. Choose an operation.", done: true };
}
export function listTrace(initial: ListState, operation: ListOperation): ListState[] {
  const nodes = initial.nodes.map(n => ({ ...n }));
  let head = initial.head, current: number | null = null, previous: number | null = null;
  const steps: ListState[] = [];
  const lookup = (id: number) => { const node = nodes.find(n => n.id === id); if (!node) throw Error("Invalid pointer"); return node; };
  function emit(message: string, done = false) { steps.push({ head, nodes: nodes.map(n => ({ ...n })), current, previous, message, done }); }
  emit(`Begin ${operation.kind}.`);
  if (operation.kind === "reverse") {
    current = head;
    emit("Start with previous = null and current = head.");
    while (current !== null) {
      const node = lookup(current);
      const next: number | null = node.next;
      emit(`Save the next pointer of node #${current}: ${next === null ? "null" : `#${next}`}.`);
      node.next = previous;
      emit(`Point node #${current} back to ${previous === null ? "null" : `#${previous}`}.`);
      previous = current;
      current = next;
      emit("Advance previous and current. The old head is not updated until reversal finishes.");
    }
    head = previous; previous = null;
    emit("Set head to the last visited node. The list is reversed.", true);
    return steps;
  }
  if (!Number.isInteger(operation.index) || operation.index < 0) throw Error("Invalid index");
  current = head;
  for (let i = 0; i < operation.index; i++) {
    if (current === null) throw Error("Index out of range");
    previous = current; current = lookup(current).next;
    emit(`Move to index ${i + 1}.`);
  }
  if (operation.kind === "insert") {
    const id = nodes.reduce((max, n) => Math.max(max, n.id), -1) + 1;
    nodes.push({ id, value: operation.value, next: current });
    emit(`Create node #${id} and point it at ${current === null ? "null" : `#${current}`}.`);
    if (previous === null) head = id; else lookup(previous).next = id;
    current = id;
    emit(`Connect ${previous === null ? "head" : `node #${previous}`} to node #${id}.`, true);
  } else {
    if (current === null) throw Error("Index out of range");
    const removed = current, successor = lookup(removed).next;
    emit(`Node #${removed} is the node to remove.`);
    if (previous === null) head = successor; else lookup(previous).next = successor;
    emit(`Bypass node #${removed}; ${previous === null ? "head" : `node #${previous}`} now points to ${successor === null ? "null" : `#${successor}`}.`);
    nodes.splice(nodes.findIndex(n => n.id === removed), 1);
    current = successor;
    emit(`Remove the detached node #${removed}.`, true);
  }
  return steps;
}
