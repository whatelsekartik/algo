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

// ---------- Bellman–Ford (negative edges allowed in directed graphs) ----------
export type BellmanFordEvent =
  | { type: "start"; node: string }
  | { type: "round"; round: number }
  | { type: "inspect"; round: number; from: string; to: string; weight: number; candidate: number; improves: boolean }
  | { type: "relax"; round: number; node: string; parent: string; distance: number }
  | { type: "negative-cycle"; nodes: string[] }
  | { type: "complete"; roundsUsed: number };
export type BellmanFordState = {
  distances: Record<string, number | null>;
  parents: Record<string, string | null>;
  round: number;
  relaxedThisRound: number;
  edge: [string, string] | null;
  cycleNodes: string[];
  message: string;
  complete: boolean;
};

/**
 * Reference Bellman–Ford. Unlike Dijkstra this tolerates negative directed edges;
 * a relaxation possible in round V means a negative cycle reachable from the start.
 * Undirected graphs with negative edges are rejected (each such edge is a 2-cycle).
 */
export function bellmanFordEvents(graph: WeightedGraph, start: string): BellmanFordEvent[] {
  if (!graph.nodes.includes(start)) throw new Error("The start must be a vertex.");
  if (graph.edges.some(e => !graph.nodes.includes(e.from) || !graph.nodes.includes(e.to) || !Number.isFinite(e.weight)))
    throw new Error("Edges need existing endpoints and finite weights.");
  if (!graph.directed && graph.edges.some(e => e.weight < 0))
    throw new Error("Negative edges need a directed graph: an undirected negative edge is a cycle by itself.");
  if (graph.directed && graph.edges.some(e => !Number.isInteger(e.weight) || e.weight < -99 || e.weight > 99))
    throw new Error("Weights must be integers from −99 to 99.");
  const allEdges: WeightedEdge[] = [];
  for (const edge of graph.edges) {
    allEdges.push(edge);
    if (!graph.directed && edge.from !== edge.to) allEdges.push({ from: edge.to, to: edge.from, weight: edge.weight });
  }
  const distances = new Map(graph.nodes.map(node => [node, Infinity]));
  const parents = new Map(graph.nodes.map(node => [node, null as string | null]));
  distances.set(start, 0);
  const events: BellmanFordEvent[] = [{ type: "start", node: start }];
  const rounds = graph.nodes.length - 1;
  let roundsUsed = rounds;
  for (let round = 1; round <= rounds; round++) {
    events.push({ type: "round", round });
    let relaxed = 0;
    for (const edge of allEdges) {
      const fromDistance = distances.get(edge.from)!;
      if (fromDistance === Infinity) continue;
      const candidate = fromDistance + edge.weight;
      const improves = candidate < distances.get(edge.to)!;
      events.push({ type: "inspect", round, from: edge.from, to: edge.to, weight: edge.weight, candidate, improves });
      if (improves) {
        distances.set(edge.to, candidate);
        parents.set(edge.to, edge.from);
        relaxed++;
        events.push({ type: "relax", round, node: edge.to, parent: edge.from, distance: candidate });
      }
    }
    if (relaxed === 0) { roundsUsed = round; break; }
  }
  // One more relaxation pass detects reachable negative cycles.
  const cycleNodes: string[] = [];
  for (const edge of allEdges) {
    const fromDistance = distances.get(edge.from)!;
    if (fromDistance !== Infinity && fromDistance + edge.weight < distances.get(edge.to)!) cycleNodes.push(edge.to);
  }
  if (cycleNodes.length) events.push({ type: "negative-cycle", nodes: [...new Set(cycleNodes)] });
  else events.push({ type: "complete", roundsUsed });
  return events;
}
export function bellmanFordStates(graph: WeightedGraph, events: BellmanFordEvent[]): BellmanFordState[] {
  let state: BellmanFordState = { distances: Object.fromEntries(graph.nodes.map(n => [n, null])), parents: Object.fromEntries(graph.nodes.map(n => [n, null])), round: 0, relaxedThisRound: 0, edge: null, cycleNodes: [], message: "Ready to relax every edge repeatedly.", complete: false };
  const states = [state];
  for (const event of events) {
    switch (event.type) {
      case "start": state = { ...state, distances: { ...state.distances, [event.node]: 0 }, message: `Start at ${event.node} with distance 0.` }; break;
      case "round": state = { ...state, round: event.round, relaxedThisRound: 0, edge: null, message: `Round ${event.round} of at most ${graph.nodes.length - 1}: scan every edge once.` }; break;
      case "inspect": state = { ...state, edge: [event.from, event.to], message: `Inspect ${event.from} → ${event.to}: candidate ${event.candidate} (weight ${event.weight})${event.improves ? " — improves" : " — no gain"}.` }; break;
      case "relax": state = { ...state, distances: { ...state.distances, [event.node]: event.distance }, parents: { ...state.parents, [event.node]: event.parent }, relaxedThisRound: state.relaxedThisRound + 1, message: `Improve ${event.node} to ${event.distance} via ${event.parent}.` }; break;
      case "negative-cycle": state = { ...state, cycleNodes: event.nodes, edge: null, message: `Negative cycle reachable from the start: relaxation never stabilises for ${event.nodes.join(", ")}. Shortest distances are undefined.`, complete: true }; break;
      case "complete": state = { ...state, edge: null, complete: true, message: `Stable after round ${event.roundsUsed}. No edge improves, so every recorded distance is final.` }; break;
    }
    states.push(state);
  }
  return states;
}
