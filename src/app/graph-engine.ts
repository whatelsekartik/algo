// Deterministic, serializable events for the graph laboratory.
export type Graph = { nodes: string[]; edges: [string, string][]; directed: boolean };
export type GraphEvent =
  | { type: "discover"; node: string; parent: string | null }
  | { type: "dequeue"; node: string }
  | { type: "enter"; node: string; parent: string | null }
  | { type: "return"; node: string }
  | { type: "examine"; from: string; to: string }
  | { type: "finish"; node: string }
  | { type: "complete" };
export type GraphState = {
  queue: string[];
  stack: string[];
  visited: string[];
  order: string[];
  parents: Record<string, string | null>;
  current: string | null;
  edge: [string, string] | null;
  finished: string[];
  complete: boolean;
};
export const initialGraphState = (): GraphState => ({
  queue: [], stack: [], visited: [], order: [], parents: {}, current: null, edge: null, finished: [], complete: false,
});

export function reduceGraph(state: GraphState, event: GraphEvent): GraphState {
  switch (event.type) {
    case "discover": return { ...state, queue: [...state.queue, event.node], visited: [...state.visited, event.node], parents: { ...state.parents, [event.node]: event.parent } };
    case "dequeue": return { ...state, queue: state.queue.slice(1), current: event.node, edge: null, order: [...state.order, event.node] };
    case "enter": return { ...state, stack: [...state.stack, event.node], visited: [...state.visited, event.node], order: [...state.order, event.node], parents: { ...state.parents, [event.node]: event.parent }, current: event.node, edge: null };
    case "return": {
      const stack = state.stack.slice(0, -1);
      return { ...state, stack, current: stack.at(-1) ?? null, edge: null, finished: [...state.finished, event.node] };
    }
    case "examine": return { ...state, edge: [event.from, event.to] };
    case "finish": return { ...state, finished: [...state.finished, event.node], edge: null };
    case "complete": return { ...state, current: null, edge: null, complete: true };
  }
}

function adjacencyList(graph: Graph, start: string) {
  if (!graph.nodes.includes(start)) throw new Error("Choose a starting vertex in the graph.");
  const adjacency = new Map(graph.nodes.map((node) => [node, [] as string[]]));
  for (const [from, to] of graph.edges) {
    if (!adjacency.has(from) || !adjacency.has(to)) throw new Error("Every edge must connect existing vertices.");
    adjacency.get(from)!.push(to);
    if (!graph.directed && from !== to) adjacency.get(to)!.push(from);
  }
  return adjacency;
}

export function bfs(graph: Graph, start: string): GraphEvent[] {
  const adjacency = adjacencyList(graph, start);
  const events: GraphEvent[] = [{ type: "discover", node: start, parent: null }];
  const seen = new Set([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    events.push({ type: "dequeue", node });
    for (const next of adjacency.get(node)!) {
      events.push({ type: "examine", from: node, to: next });
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
        events.push({ type: "discover", node: next, parent: node });
      }
    }
    events.push({ type: "finish", node });
  }
  events.push({ type: "complete" });
  return events;
}

/** Recursive DFS emits the actual calls and returns in adjacency order. */
export function dfs(graph: Graph, start: string): GraphEvent[] {
  const adjacency = adjacencyList(graph, start);
  const seen = new Set<string>();
  const events: GraphEvent[] = [];
  function visit(node: string, parent: string | null) {
    seen.add(node);
    events.push({ type: "enter", node, parent });
    for (const next of adjacency.get(node)!) {
      events.push({ type: "examine", from: node, to: next });
      if (!seen.has(next)) visit(next, node);
    }
    events.push({ type: "return", node });
  }
  visit(start, null);
  events.push({ type: "complete" });
  return events;
}

export function graphSnapshots(events: GraphEvent[]): GraphState[] {
  const states = [initialGraphState()];
  for (const event of events) states.push(reduceGraph(states[states.length - 1], event));
  return states;
}

export function describeGraphEvent(event?: GraphEvent, mode: "bfs" | "dfs" = "bfs"): string {
  if (!event) return "Ready: no vertices have been discovered.";
  switch (event.type) {
    case "discover": return event.parent === null ? `Discover ${event.node} and enqueue it.` : `Discover ${event.node} from ${event.parent}; record its parent and enqueue it.`;
    case "dequeue": return `Dequeue ${event.node} and examine its outgoing edges.`;
    case "enter": return `Enter ${event.node}${event.parent === null ? " as the start" : ` from ${event.parent}`} and push its call frame.`;
    case "return": return `Return from ${event.node}; backtrack to its caller.`;
    case "examine": return `Examine edge ${event.from} → ${event.to}. ${mode === "bfs" ? "Already discovered vertices are not enqueued again." : "Recurse only if the neighbor is undiscovered."}`;
    case "finish": return `Finished examining ${event.node}.`;
    case "complete": return mode === "bfs" ? "Queue empty: all vertices reachable from the start have been visited." : "Call stack empty: all vertices reachable from the start have been visited.";
  }
}
