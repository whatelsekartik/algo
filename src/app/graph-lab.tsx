"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { bfs, dfs, describeGraphEvent, graphSnapshots, type Graph } from "./graph-engine";

const example: Graph = { nodes: ["A", "B", "C", "D", "E", "F"], edges: [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "E"], ["E", "F"]], directed: false };

function GraphRun({ graph, start, mode }: { graph: Graph; start: string; mode: "bfs" | "dfs" }) {
  const events = useMemo(() => mode === "bfs" ? bfs(graph, start) : dfs(graph, start), [graph, start, mode]);
  const states = useMemo(() => graphSnapshots(events), [events]);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [destination, setDestination] = useState(graph.nodes[graph.nodes.length - 1]);
  const state = states[position], last = events.length;
  const path: string[] = [];
  if (state.visited.includes(destination)) {
    let node: string | null = destination;
    while (node !== null) { path.unshift(node); node = state.parents[node]; }
  }
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => {
      setPosition(position + 1);
      if (position + 1 === last) setPlaying(false);
    }, 850 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setPosition(Math.max(0, Math.min(last, n))); }
  const points = graph.nodes.map((_, i) => {
    const angle = (2 * Math.PI * i) / graph.nodes.length - Math.PI / 2;
    return { x: 250 + 165 * Math.cos(angle), y: 170 + 125 * Math.sin(angle) };
  });
  return <div className="graph-run">
    <div className="graph-canvas">
      <svg viewBox="0 0 500 340" role="img" aria-label={`Graph traversal. ${describeGraphEvent(events[position - 1], mode)}`}>
        <defs><marker id="graph-arrow" viewBox="0 0 10 10" refX="25" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" /></marker></defs>
        {graph.edges.map(([from, to], i) => {
          const a = points[graph.nodes.indexOf(from)], b = points[graph.nodes.indexOf(to)];
          const active = state.edge && ((state.edge[0] === from && state.edge[1] === to) || (!graph.directed && state.edge[0] === to && state.edge[1] === from));
          const hasReverse = graph.directed && graph.edges.some(([x, y]) => x === to && y === from);
          const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
          const cx = (a.x + b.x) / 2 - (hasReverse ? 22 * dy / length : 0);
          const cy = (a.y + b.y) / 2 + (hasReverse ? 22 * dx / length : 0);
          return <path key={i} d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`} fill="none" className={active ? "graph-edge active" : "graph-edge"} markerEnd={graph.directed ? "url(#graph-arrow)" : undefined} />;
        })}
        {graph.nodes.map((node, i) => <g key={node} className={"graph-node " + (state.current === node ? "current" : state.visited.includes(node) ? "visited" : "")}>
          <circle cx={points[i].x} cy={points[i].y} r="22" /><text x={points[i].x} y={points[i].y} textAnchor="middle" dominantBaseline="central">{node}</text>
        </g>)}
      </svg>
      <div className="graph-legend"><span className="current-key">●</span> Current　 <span className="visited-key">●</span> Discovered　 ○ Not reached</div>
    </div>
    <div className="graph-inspector">
      <small>EXECUTION STATE</small>
      <p className="graph-message" aria-live="polite">{describeGraphEvent(events[position - 1], mode)}</p>
      <dl><dt>{mode === "bfs" ? "Queue · front → rear" : "Call stack · bottom → top"}</dt><dd>{(mode === "bfs" ? state.queue : state.stack).join(" → ") || "Empty"}</dd>
        <dt>Visit order</dt><dd>{state.order.join(" → ") || "None yet"}</dd>
        <dt>Parents</dt><dd>{state.visited.length ? state.visited.map(n => `${n}: ${state.parents[n] ?? "start"}`).join(" · ") : "None yet"}</dd>
        <dt>Unreachable / undiscovered</dt><dd>{graph.nodes.filter(n => !state.visited.includes(n)).join(", ") || "None"}</dd>
        <dt><label htmlFor="graph-destination">Path destination</label></dt><dd><select id="graph-destination" value={destination} onChange={e => setDestination(e.target.value)}>{graph.nodes.map(n => <option key={n} value={n}>{n}</option>)}</select></dd>
        <dt>{mode === "bfs" ? "Shortest path (unweighted)" : "DFS tree path"}</dt><dd>{path.length ? path.join(" → ") : state.complete ? "Not reachable" : "Not discovered yet"}</dd></dl>
    </div>
    <div className="graph-controls">
      <div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" onClick={() => seek(position - 1)} disabled={position === 0}>← Step</button><button className="primary" onClick={() => { if (position === last) setPosition(0); setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" onClick={() => seek(position + 1)} disabled={position === last}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button>
        <label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(v => <option value={v} key={v}>{v}×</option>)}</select></label><span>Event {position} / {last}</span></div>
      <input aria-label="Graph execution timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} />
      <details><summary>Execution history</summary><ol>{events.map((event, i) => <li key={i}><button onClick={() => seek(i + 1)}>{i + 1}. {describeGraphEvent(event, mode)}</button></li>)}</ol></details>
    </div>
  </div>;
}

export default function GraphLab() {
  const [mode, setMode] = useState<"bfs" | "dfs">("bfs");
  const [graph, setGraph] = useState(example);
  const [start, setStart] = useState("A");
  const [nodes, setNodes] = useState(example.nodes.join(", "));
  const [edges, setEdges] = useState(example.edges.map(e => e.join(" ")).join("\n"));
  const [directed, setDirected] = useState(false);
  const [startInput, setStartInput] = useState("A");
  const [error, setError] = useState("");
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const ns = nodes.split(/[,\s]+/).filter(Boolean);
    const lines = edges.split(/\n/).map(line => line.trim()).filter(Boolean);
    const es = lines.map(line => line.split(/[\s,]+/));
    if (!ns.length || ns.length > 12 || ns.some(n => !/^[A-Za-z0-9]{1,4}$/.test(n)) || new Set(ns).size !== ns.length) return setError("Use 1–12 unique vertex labels, each 1–4 letters or digits.");
    if (es.length > 30 || es.some(edge => edge.length !== 2 || !ns.includes(edge[0]) || !ns.includes(edge[1]) || edge[0] === edge[1])) return setError("Use up to 30 edges, one pair of existing, distinct vertices per line.");
    const edgeKeys = es.map(([a, b]) => directed ? `${a}:${b}` : [a, b].sort().join(":"));
    if (new Set(edgeKeys).size !== edgeKeys.length) return setError("Remove duplicate edges.");
    if (!ns.includes(startInput.trim())) return setError("The starting vertex must be in the vertex list.");
    setGraph({ nodes: ns, edges: es as [string, string][], directed });
    setStart(startInput.trim()); setError("");
  }
  function reset() { setGraph(example); setStart("A"); setNodes(example.nodes.join(", ")); setEdges(example.edges.map(e => e.join(" ")).join("\n")); setStartInput("A"); setDirected(false); setError(""); }
  return <div className="workspace graph-page">
    <div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Graph exploration</div>
    <div className="graph-intro"><div><small>VISUAL LAB / GRAPHS</small><h1>{mode === "bfs" ? "Breadth-first search" : "Depth-first search"}</h1><p>{mode === "bfs" ? "Explore a graph one layer at a time. The queue remembers which discovered vertices still need to be examined." : "Follow a path until it ends, then return to the previous call and explore another branch."}</p></div><div className="wrap"><a className="secondary" href="#shortest">Weighted shortest paths →</a><a className="secondary" href={mode === "bfs" ? "#lesson/queue" : "#lesson/stack"}>Explore {mode === "bfs" ? "queues" : "stacks"} →</a></div></div>
    <div className="graph-mode" role="group" aria-label="Graph algorithm"><button className={mode === "bfs" ? "primary" : "secondary"} aria-pressed={mode === "bfs"} onClick={() => setMode("bfs")}>Breadth-first</button><button className={mode === "dfs" ? "primary" : "secondary"} aria-pressed={mode === "dfs"} onClick={() => setMode("dfs")}>Depth-first</button></div>
    <div className="graph-layout"><div><GraphRun key={JSON.stringify([graph, start, mode])} graph={graph} start={start} mode={mode} />
      <article className="graph-explain"><h2>{mode === "bfs" ? "Why the queue matters" : "Why the call stack matters"}</h2>{mode === "bfs" ? <p>BFS discovers all vertices one edge away before those two edges away. Mark a vertex when it is enqueued, not when it is removed, so multiple neighbors cannot add it twice. In an unweighted graph, parent links reconstruct a shortest path in number of edges.</p> : <p>DFS explores one neighbor completely before moving on. Each recursive call stays on the stack until its neighbors have been examined; a return event shows the algorithm backtracking. The parent links form a traversal tree, but do not necessarily give shortest paths.</p>}<p>With an adjacency list, traversing reachable vertices takes O(V + E) time and O(V) auxiliary space. Edge order controls the traversal. Disconnected vertices are not reached from this start.</p><details><summary>Reference pseudocode</summary><pre>{mode === "bfs" ? "mark start; enqueue start\nwhile queue is not empty:\n  v = dequeue\n  for each neighbor u of v:\n    if u is not discovered:\n      mark u; parent[u] = v\n      enqueue u" : "visit(v):\n  mark v\n  for each neighbor u of v:\n    if u is not discovered:\n      parent[u] = v\n      visit(u)\n  return"}</pre></details></article></div>
      <form className="graph-editor panel" onSubmit={apply}><small>GRAPH INPUT</small><h2>Build an example</h2><p>Edit the vertices and edges, then apply. Edge order determines neighbor order.</p><label>Vertices <span>comma or space separated</span><input value={nodes} onChange={e => setNodes(e.target.value)} /></label><label>Edges <span>one pair per line, e.g. A B</span><textarea rows={8} value={edges} onChange={e => setEdges(e.target.value)} /></label><label>Starting vertex<input value={startInput} onChange={e => setStartInput(e.target.value)} /></label><label className="graph-check"><input type="checkbox" checked={directed} onChange={e => setDirected(e.target.checked)} /> Directed edges</label>{error && <p className="error" role="alert">{error}</p>}<div className="wrap"><button className="primary" type="submit">Apply graph</button><button className="secondary" type="button" onClick={reset}>Default</button></div><p className="help">Up to 12 vertices and 30 edges. Vertices without edges are welcome.</p></form>
    </div>
  </div>;
}
