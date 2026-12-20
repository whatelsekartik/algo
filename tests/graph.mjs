import { test } from "node:test";
import assert from "node:assert/strict";
import { bfs, graphSnapshots, initialGraphState, reduceGraph } from "../src/app/graph-engine.ts";

test("BFS emits reproducible events with FIFO order and shortest-path parents", () => {
  const graph = { nodes: ["A", "B", "C", "D", "X"], edges: [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"]], directed: false };
  const events = bfs(graph, "A");
  assert.deepEqual(events, bfs(graph, "A"));
  const states = graphSnapshots(events);
  assert.deepEqual(states[0], initialGraphState());
  assert.deepEqual(states[1].queue, ["A"]);
  assert.deepEqual(states[2].order, ["A"]);
  const end = states.at(-1);
  assert.deepEqual(end.order, ["A", "B", "C", "D"]);
  assert.deepEqual(end.parents, { A: null, B: "A", C: "A", D: "B" });
  assert.deepEqual(end.queue, []);
  assert.equal(end.complete, true);
  assert.equal(events.filter(e => e.type === "discover" && e.node === "D").length, 1);
  for (let i = 0; i < events.length; i++) assert.deepEqual(reduceGraph(states[i], events[i]), states[i + 1]);
});

test("directed edges, isolated vertices, cycles and missing start", () => {
  const graph = { nodes: ["A", "B", "C"], edges: [["A", "B"], ["B", "A"]], directed: true };
  assert.deepEqual(graphSnapshots(bfs(graph, "A")).at(-1).order, ["A", "B"]);
  assert.deepEqual(graphSnapshots(bfs(graph, "C")).at(-1).order, ["C"]);
  assert.deepEqual(graphSnapshots(bfs({ ...graph, edges: [["A", "B"]] }, "B")).at(-1).order, ["B"]);
  assert.throws(() => bfs(graph, "Z"), /starting vertex/);
  assert.throws(() => bfs({ ...graph, edges: [["A", "Z"]] }, "A"), /existing vertices/);
});

test("an undirected edge works from either endpoint", () => {
  const graph = { nodes: ["A", "B"], edges: [["A", "B"]], directed: false };
  const final = graphSnapshots(bfs(graph, "B")).at(-1);
  assert.deepEqual(final.order, ["B", "A"]);
  assert.equal(final.parents.A, "B");
});

test("DFS traces calls, returns and parent stack in adjacency order", async () => {
  const { dfs } = await import("../src/app/graph-engine.ts");
  const graph = { nodes: ["A", "B", "C", "D", "X"], edges: [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"]], directed: false };
  const events = dfs(graph, "A"), states = graphSnapshots(events);
  assert.deepEqual(events, dfs(graph, "A"));
  assert.deepEqual(states.at(-1).order, ["A", "B", "D", "C"]);
  assert.deepEqual(states.at(-1).parents, { A: null, B: "A", D: "B", C: "D" });
  assert.deepEqual(states.at(-1).stack, []);
  assert.deepEqual(states.at(-1).finished, ["C", "D", "B", "A"]);
  const enteredD = events.findIndex(e => e.type === "enter" && e.node === "D");
  assert.deepEqual(states[enteredD + 1].stack, ["A", "B", "D"]);
  const returnedC = events.findIndex(e => e.type === "return" && e.node === "C");
  assert.equal(states[returnedC + 1].current, "D");
  assert.deepEqual(states[returnedC + 1].stack, ["A", "B", "D"]);
  assert.deepEqual(graphSnapshots(dfs(graph, "X")).at(-1).order, ["X"]);
  assert.deepEqual(graphSnapshots(dfs({ ...graph, edges: [["A", "B"]], directed: true }, "B")).at(-1).order, ["B"]);
  assert.throws(() => dfs(graph, "Z"), /starting vertex/);
  for (let i = 0; i < events.length; i++) assert.deepEqual(reduceGraph(states[i], events[i]), states[i + 1]);
});
