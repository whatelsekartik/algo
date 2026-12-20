export type WeightedEdge = { from: string; to: string; weight: number };
export type WeightedGraph = { nodes: string[]; edges: WeightedEdge[]; directed: boolean };
export type DijkstraEvent =
  | { type: "start"; node: string }
  | { type: "settle"; node: string; distance: number }
  | { type: "inspect"; from: string; to: string; weight: number; candidate: number }
  | { type: "relax"; node: string; parent: string; distance: number }
  | { type: "complete" };
export type DijkstraState = { distances: Record<string, number | null>; parents: Record<string, string | null>; settled: string[]; current: string | null; edge: [string, string] | null; message: string; complete: boolean };

/** Simple O(V² + E) Dijkstra reference using a linear minimum scan, not a heap. */
export function dijkstraEvents(graph: WeightedGraph, start: string): DijkstraEvent[] {
  if (!graph.nodes.includes(start)) throw new Error("The start must be a vertex.");
  if (graph.edges.some(e => !graph.nodes.includes(e.from) || !graph.nodes.includes(e.to) || !Number.isFinite(e.weight) || e.weight < 0)) throw new Error("Edges need existing endpoints and nonnegative weights.");
  const adjacency = new Map(graph.nodes.map(node => [node, [] as { node: string; weight: number }[]]));
  for (const edge of graph.edges) {
    adjacency.get(edge.from)!.push({ node: edge.to, weight: edge.weight });
    if (!graph.directed && edge.from !== edge.to) adjacency.get(edge.to)!.push({ node: edge.from, weight: edge.weight });
  }
  const distances = new Map(graph.nodes.map(node => [node, Infinity]));
  const settled = new Set<string>();
  distances.set(start, 0);
  const events: DijkstraEvent[] = [{ type: "start", node: start }];
  for (;;) {
    let next: string | null = null;
    for (const node of graph.nodes) if (!settled.has(node) && distances.get(node)! < (next === null ? Infinity : distances.get(next)!)) next = node;
    if (next === null) break;
    const distance = distances.get(next)!;
    settled.add(next);
    events.push({ type: "settle", node: next, distance });
    for (const neighbor of adjacency.get(next)!) {
      const candidate = distance + neighbor.weight;
      events.push({ type: "inspect", from: next, to: neighbor.node, weight: neighbor.weight, candidate });
      if (!settled.has(neighbor.node) && candidate < distances.get(neighbor.node)!) {
        distances.set(neighbor.node, candidate);
        events.push({ type: "relax", node: neighbor.node, parent: next, distance: candidate });
      }
    }
  }
  events.push({ type: "complete" });
  return events;
}
export function dijkstraStates(graph: WeightedGraph, events: DijkstraEvent[]): DijkstraState[] {
  let state: DijkstraState = { distances: Object.fromEntries(graph.nodes.map(n => [n, null])), parents: Object.fromEntries(graph.nodes.map(n => [n, null])), settled: [], current: null, edge: null, message: "Ready to find shortest distances.", complete: false };
  const states = [state];
  for (const event of events) {
    switch (event.type) {
      case "start": state = { ...state, distances: { ...state.distances, [event.node]: 0 }, message: `Start at ${event.node} with distance 0.` }; break;
      case "settle": state = { ...state, current: event.node, edge: null, settled: [...state.settled, event.node], message: `Settle ${event.node}: ${event.distance} is the smallest unsettled distance.` }; break;
      case "inspect": state = { ...state, edge: [event.from, event.to], message: `Inspect ${event.from} → ${event.to}: candidate distance ${event.candidate} (edge weight ${event.weight}).` }; break;
      case "relax": state = { ...state, distances: { ...state.distances, [event.node]: event.distance }, parents: { ...state.parents, [event.node]: event.parent }, message: `Improve ${event.node} to ${event.distance} via ${event.parent}.` }; break;
      case "complete": state = { ...state, current: null, edge: null, complete: true, message: "No reachable unsettled vertices remain. Unreached vertices have no path from the start." }; break;
    }
    states.push(state);
  }
  return states;
}
