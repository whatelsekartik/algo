import { define, sampleGraph as g, type GraphInput } from "./model.ts";
const graph = define(
  "Graphs",
  "graph",
  "#graph #lesson/queue",
  "Vertices are numbered from 0. Edit the network or supply its JSON.",
);
const dag = { ...g, directed: true },
  split: GraphInput = {
    n: 3,
    start: 0,
    end: 2,
    directed: false,
    edges: [[0, 1, 2]],
  };
const cycle: GraphInput = {
  ...split,
  directed: true,
  edges: [
    [0, 1, 2],
    [1, 0, -3],
  ],
};
const header = `function solve({n, edges, start, end, directed}) {
  const nodes = Array.from({length:n}, (_,i)=>i)
  const adj = nodes.map(()=>[])
  edges.forEach(([u,v,w],i)=>{
    adj[u].push([v,w,i])
    if (!directed) adj[v].push([u,w,i])
  })
  trace("start","Build adjacency lists",{nodes,edges,directed,current:[start]},1)
`;
const path = `
  const path=[], selected=[]
  if (dist[end] !== Infinity) {
    for (let u=end; u!==-1; u=parent[u]) {
      path.unshift(u)
      if (via[u]!==-1) selected.push(via[u])
    }
  }
  trace("path", path.length ? "Follow parents back to the source" : "Destination unreachable",
    {selected,current:path,vars:{path,cost:dist[end]}},4)
  return dist[end]===Infinity ? null : dist[end]
}`;
const init = `
  const dist=nodes.map(()=>Infinity), parent=nodes.map(()=>-1), via=parent.slice()
  dist[start]=0
  const distances=()=>dist.map(d=>d===Infinity?"∞":d)
`;
const forest = `
  trace("finish","Forest complete",{selected,queue:[],current:[],vars:{cost,components:n-selected.length}},4)
  return cost
}`;
const mstCases: [[GraphInput, number], [GraphInput, number]] = [
  [g, 9],
  [split, 2],
];
export const graphs = [
  graph(
    "dijkstra",
    "Dijkstra · priority queue",
    "O((V+E) log(V+E))",
    "O(V+E)",
    "Find the cheapest route between two vertices with nonnegative fares.",
    "The min-heap exposes the smallest tentative distance. Any detour through an unsettled vertex adds a nonnegative amount, so the first current entry removed for a vertex is final. Keep old entries and discard them when popped.",
    "A cheaper path can arrive after a vertex is discovered. Settle on removal, never on insertion.",
    "Raise the cost of 1 → 4 to 9. Predict which parent of 5 changes.",
    "Build adjacency lists|Remove the cheapest live entry|Relax each outgoing edge|Trace the predecessor chain",
    header +
      init +
      `
  if (edges.some(e=>e[2]<0)) throw Error("Use Bellman–Ford for negative weights.")
  const heap=[], visited=[]
  function push(pair) {
    let i=heap.length
    while (i && heap[(i-1)>>1][0]>pair[0]) {
      heap[i]=heap[(i-1)>>1]; i=(i-1)>>1
    }
    heap[i]=pair
  }
  function pop() {
    const first=heap[0], tail=heap.pop()
    if (heap.length) {
      let i=0
      while (2*i+1<heap.length) {
        let j=2*i+1
        if (j+1<heap.length && heap[j+1][0]<heap[j][0]) j++
        if (heap[j][0]>=tail[0]) break
        heap[i]=heap[j]; i=j
      }
      heap[i]=tail
    }
    return first
  }
  const queue=()=>heap.map(([d,u])=>u+" @ "+d)
  push([0,start])
  trace("push","Seed the heap",{queue:queue(),labels:distances()},1)
  while (heap.length) {
    const [d,u]=pop()
    trace("pop",d!==dist[u]?"Skip stale cost "+d:"Minimum cost "+d+" is final",
      {queue:queue(),current:[u],selected:[],vars:{parent,u,d}},2)
    if (d!==dist[u]) continue
    visited.push(u)
    trace("settle","Finalize "+u,{visited},2)
    for (const [v,w,i] of adj[u]) {
      const old=dist[v], candidate=d+w
      if (candidate<old) {
        dist[v]=candidate; parent[v]=u; via[v]=i; push([candidate,v])
      }
      trace("relax",candidate<old?"Improve "+v+" via "+u:"Keep existing distance",
        {visited,current:[u,v],selected:[i],queue:queue(),labels:distances(),vars:{parent,candidate,old:String(old)}},3)
    }
  }` +
      path,
    [g, 7],
    [split, null],
  ),
  graph(
    "bellman",
    "Bellman–Ford",
    "O(VE+V)",
    "O(V+E)",
    "Allow negative fares and detect a reachable negative cycle.",
    "After k complete passes every path using at most k edges has had a chance to propagate. A simple path uses at most V−1 edges. Another improvement proves that a reachable cycle can reduce cost indefinitely.",
    "Ignore edges from unreachable sources. An undirected negative edge can be repeated in both directions.",
    "Create a disconnected negative cycle. Can it change the answer from the source?",
    "Seed the source|Scan all reachable edges|Relax or reject an extra pass|Rebuild the path",
    header +
      init +
      `
  for (let pass=1; pass<=n; pass++) {
    let changed=false
    for (const u of nodes) if (dist[u]!==Infinity)
      for (const [v,w,i] of adj[u]) {
        const candidate=dist[u]+w
        trace("inspect","Consider "+u+" → "+v,{selected:[i],current:[u,v],labels:distances(),vars:{pass,parent,candidate}},2)
        if (candidate>=dist[v]) continue
        if (pass===n) {
          trace("cycle","Still improving on pass V. A negative cycle is reachable.",{rejected:[i],selected:[]},3)
          return "negative cycle"
        }
        dist[v]=candidate; parent[v]=u; via[v]=i; changed=true
        trace("relax","Lower the bound for "+v,{labels:distances(),vars:{pass,parent,candidate}},3)
      }
    if (!changed) break
  }` +
      path,
    [g, 7],
    [cycle, "negative cycle"],
    [split, null],
  ),
  graph(
    "floyd",
    "Floyd–Warshall",
    "O(V³)",
    "O(V²)",
    "Find all pair distances by gradually permitting more intermediate vertices.",
    "At phase k, the best route either skips k or consists of two earlier routes meeting at k. This gives min(d[i,j], d[i,k]+d[k,j]). The outer loop must advance k before expanding the allowed set again.",
    "Start with zero on the diagonal. A negative diagonal after relaxation indicates a negative cycle.",
    "Compare the start-to-end entry to Bellman–Ford on a directed graph.",
    "Initialize direct distances|Allow one more intermediate|Replace a pair through k|Check the diagonal",
    header +
      `
  const d=nodes.map(i=>nodes.map(j=>i===j?0:Infinity))
  for (const i of nodes) for (const [j,w] of adj[i]) d[i][j]=w
  const board=()=>d.map(row=>row.map(x=>x===Infinity?"∞":x))
  trace("matrix","Direct edges only",{board:board(),rows:nodes,cols:nodes},1)
  for (const k of nodes) {
    trace("phase","Allow vertex "+k+" as an intermediate",{current:[k],active:[],vars:{k}},2)
    for (const i of nodes) for (const j of nodes) {
      const through=d[i][k]+d[k][j]
      if (through>=d[i][j]) continue
      d[i][j]=through
      trace("relax","Improve "+i+" → "+j+" via "+k,{board:board(),active:[i*n+j],fixed:[i*n+k,k*n+j],vars:{i,j,k,through}},3)
    }
  }
  const cycle=nodes.some(i=>d[i][i]<0)
  trace("finish",cycle?"Negative diagonal":"All pairs resolved",{active:[],fixed:[],current:[]},4)
  return cycle?"negative cycle":board()
}`,
    [
      split,
      [
        [0, 2, "∞"],
        [2, 0, "∞"],
        ["∞", "∞", 0],
      ],
    ],
    [cycle, "negative cycle"],
    [
      g,
      [
        [0, 3, 2, 8, 6, 7],
        [3, 0, 1, 5, 3, 4],
        [2, 1, 0, 6, 4, 5],
        [8, 5, 6, 0, 3, 2],
        [6, 3, 4, 3, 0, 1],
        [7, 4, 5, 2, 1, 0],
      ],
    ],
  ),
  graph(
    "kruskal",
    "Kruskal · union find",
    "O(E log E + V)",
    "O(V+E)",
    "Connect each component as cheaply as possible without closing a cycle.",
    "Sort edges by cost. The cheapest edge leaving a component is safe by the cut property. Link smaller sets below larger roots and compress find paths. The labels show immediate DSU parents.",
    "Use undirected edges. A disconnected graph yields a minimum spanning forest.",
    "Give two edges equal weights. Can you find another forest with the same cost?",
    "Order edges by weight|Find endpoint representatives|Join distinct roots or reject cycles|Sum the accepted weights",
    header +
      `
  if (directed) throw Error("Switch to undirected edges.")
  const parent=nodes.slice(), size=nodes.map(()=>1), selected=[], rejected=[]
  function root(i) {
    if (i!==parent[i]) parent[i]=root(parent[i])
    return parent[i]
  }
  const order=edges.map((_,i)=>i).sort((i,j)=>edges[i][2]-edges[j][2])
  let cost=0
  for (const [position,i] of order.entries()) {
    const [u,v,w]=edges[i]
    let a=root(u), b=root(v)
    trace("find","Compare roots "+a+" and "+b,{current:[u,v],labels:parent,
      queue:order.slice(position).map(j=>edges[j].join("/")),vars:{a,b,cost}},2)
    if (a===b) rejected.push(i)
    else {
      if (size[a]<size[b]) [a,b]=[b,a]
      parent[b]=a; size[a]+=size[b]; cost+=w; selected.push(i)
    }
    trace("union",a===b?"Reject cycle":"Join components",{selected,rejected,labels:parent,vars:{cost,parent,size}},3)
  }` +
      forest,
    ...mstCases,
  ),
  graph(
    "prim",
    "Prim · cut frontier",
    "O(VE + V²)",
    "O(V+E)",
    "Grow a cheap network from one seed at a time.",
    "Scan for edges crossing from reached to unreached vertices. Exchange the cheapest such edge into an optimal tree by removing a competing crossing edge from the resulting cycle. Restart when the frontier empties.",
    "Compare edge weights alone. Accumulated route cost would solve a different problem.",
    "Change the seed. Compare the forest cost to Kruskal.",
    "Start a component|Collect all crossing edges|Take a minimum crossing edge|Return forest cost",
    header +
      `
  if (directed) throw Error("Switch to undirected edges.")
  let cost=0
  const seen=new Set(), selected=[]
  for (const root of [start,...nodes]) {
    if (seen.has(root)) continue
    seen.add(root)
    while (true) {
      const cut=edges.map((_,i)=>i).filter(i=>seen.has(edges[i][0])!==seen.has(edges[i][1]))
      trace("cut","Only edges crossing the cut qualify",{current:[],visited:[...seen],queue:cut.map(i=>edges[i].join("/"))},2)
      if (!cut.length) break
      const i=cut.reduce((a,b)=>edges[a][2]<=edges[b][2]?a:b)
      const [u,v,w]=edges[i]
      selected.push(i); cost+=w; seen.add(u); seen.add(v)
      trace("take","Add cheapest crossing edge",{current:[u,v],visited:[...seen],selected,vars:{cost,w}},3)
    }
  }` +
      forest,
    ...mstCases,
  ),
  graph(
    "kahn",
    "Topological sort · Kahn",
    "O(V+E)",
    "O(V+E)",
    "Schedule jobs only after every dependency finishes.",
    "Indegree counts remaining prerequisites. Removing one ready job erases each of its outgoing edges exactly once. If the queue empties early, following incoming dependencies in the remainder eventually repeats a vertex.",
    "Several ready jobs may coexist. Different valid orders are possible.",
    "Add a dependency from 5 to 0 and locate the blocked jobs.",
    "Count incoming edges|Take a ready vertex|Release its children|Check for a cycle",
    header +
      `
  if (!directed) throw Error("Select directed edges for dependencies.")
  const degree=nodes.map(()=>0), visited=[]
  for (const [,v] of edges) degree[v]++
  const queue=nodes.filter(i=>!degree[i])
  for (let head=0; head<queue.length; head++) {
    const u=queue[head]
    visited.push(u)
    trace("pop","Schedule "+u,{current:[u],queue:queue.slice(head+1),visited,labels:degree},2)
    for (const [v,,i] of adj[u]) {
      if (!--degree[v]) queue.push(v)
      trace("release","Remove one dependency of "+v,{selected:[i],labels:degree,queue:queue.slice(head+1)},3)
    }
  }
  trace("check",visited.length===n?"All scheduled":"Blocked by cycle",{vars:{visited}},4)
  return visited.length===n ? visited : "cycle"
}`,
    [dag, [0, 2, 1, 3, 4, 5]],
    [cycle, "cycle"],
  ),
];
graphs.push(
  graph(
    "bfs",
    "Breadth-first search",
    "O(V+E)",
    "O(V+E)",
    "Reach the fewest-hop destinations first, ignoring weights.",
    "FIFO order drains each layer before the next. A vertex receives its first parent when enqueued, so no later route uses fewer edges.",
    "Mark on enqueue to prevent multiple discoveries.",
    "Compare hop count with the cheapest weighted path.",
    "Seed the queue|Remove the front|Discover unseen neighbors|Return discovery order",
    header +
      `
  const parent=nodes.map(()=>null), queue=[start], seen=new Set(queue)
  for (let h=0; h<queue.length; h++) {
    const u=queue[h]
    trace("dequeue","Expand "+u,{queue:queue.slice(h+1),visited:[...seen],current:[u],selected:[]},2)
    for (const [v,,i] of adj[u]) {
      const fresh=!seen.has(v)
      if (fresh) { parent[v]=u; seen.add(v); queue.push(v) }
      trace("examine",fresh?"Enqueue "+v:"Already discovered",{selected:[i],labels:parent,queue:queue.slice(h+1),visited:[...seen],vars:{parent}},3)
    }
  }
  trace("finish","Frontier exhausted",{current:[],selected:[],vars:{order:queue}},4)
  return queue
}`,
    [g, [0, 1, 2, 3, 4, 5]],
    [split, [0, 1]],
  ),
  graph(
    "dfs",
    "Depth-first search",
    "O(V+E)",
    "O(V+E)",
    "Follow one branch as far as possible before trying siblings.",
    "Each stack frame remembers the neighbor loop to resume on return. Mark before the recursive call to break cycles.",
    "Directed edges may leave some vertices unreachable.",
    "Reverse the input edge order and predict the new discovery order.",
    "Initialize adjacency|Push and mark|Follow unseen child|Pop and resume",
    header +
      `
  const seen=new Set(), stack=[], parent=nodes.map(()=>null)
  function visit(u) {
    stack.push(u); seen.add(u)
    trace("call","Enter "+u,{current:[u],stack,visited:[...seen],labels:parent},2)
    for (const [v,,i] of adj[u]) if (!seen.has(v)) {
      parent[v]=u
      trace("child","Descend to "+v,{selected:[i],vars:{parent}},3)
      visit(v)
    }
    stack.pop()
    trace("return","Leave "+u,{current:stack.slice(-1),stack,selected:[]},4)
  }
  visit(start)
  return [...seen]
}`,
    [g, [0, 1, 3, 5, 4, 2]],
    [split, [0, 1]],
  ),
  graph(
    "components",
    "Connected components",
    "O(V+E)",
    "O(V+E)",
    "Count isolated groups in an undirected network.",
    "Start a fresh traversal at each unlabelled vertex. Once a flood finishes, no edge can leave its component or the traversal would have crossed it.",
    "A vertex without any edges contributes one component.",
    "Delete all edges and count the seeds.",
    "Start with no labels|Seed an unvisited group|Flood its neighbors|Count groups",
    header +
      `
  if (directed) throw Error("Use undirected edges.")
  const labels=nodes.map(()=>0), stack=[]
  let count=0
  for (const root of nodes) if (!labels[root]) {
    labels[root]=++count; stack.push(root)
    trace("seed","Start component "+count,{labels,stack},2)
    while (stack.length) {
      const u=stack.pop()
      for (const [v] of adj[u]) if (!labels[v]) { labels[v]=count; stack.push(v) }
      trace("visit","Spread label "+count,{labels,stack,current:[u],vars:{count}},3)
    }
  }
  return count
}`,
    [split, 2],
    [g, 1],
  ),
  graph(
    "tarjan",
    "Tarjan · strongly connected components",
    "O(V+E)",
    "O(V+E)",
    "Partition a directed graph into mutually reachable groups in one DFS.",
    "An unfinished vertex stays on the component stack. Its low link records the earliest discovery reachable down the DFS tree and back to an open vertex. A root closes the stack suffix through itself.",
    "For an edge to an already discovered open vertex, use its discovery time. Ignore closed components.",
    "Add a return edge to the DAG and inspect the stack suffix.",
    "Initialize discovery times|Push vertex on discovery|Propagate low links|Pop a component at its root",
    header +
      `
  const ids=nodes.map(()=>-1), low=ids.slice(), open=new Set(), stack=[], groups=[]
  let clock=0
  function visit(u) {
    ids[u]=low[u]=clock++
    open.add(u); stack.push(u)
    trace("push","Discover "+u,{current:[u],stack,labels:low,vars:{ids}},2)
    for (const [v,,i] of adj[u]) {
      if (ids[v]<0) { visit(v); low[u]=Math.min(low[u],low[v]) }
      else if (open.has(v)) low[u]=Math.min(low[u],ids[v])
      trace("update","Update low link of "+u,{current:[u],selected:[i],labels:low,vars:{ids,low}},3)
    }
    if (low[u]===ids[u]) {
      const group=[]
      do {const v=stack.pop(); open.delete(v); group.push(v)} while(group.at(-1)!==u)
      groups.push(group)
      trace("pop","Close component "+group,{current:group,stack,selected:[],vars:{group}},4)
    }
  }
  for (const u of nodes) if (ids[u]<0) visit(u)
  return groups.length
}`,
    [dag, 6],
    [cycle, 2],
  ),
  graph(
    "cuts",
    "Bridges & articulation points",
    "O(V+E)",
    "O(V+E)",
    "Find single edge and vertex failures that disconnect an undirected network.",
    "A child with low greater than the parent discovery time cannot escape its subtree without the tree edge. Equality lets it reach the parent but cannot bypass that vertex.",
    "The DFS root is a cut vertex only with multiple DFS children.",
    "Connect two triangles with a single edge. Predict both cut vertices.",
    "Discover vertices|Track earliest reachable ancestor|Test the tree edge on return|Handle roots separately",
    header +
      `
  if (directed) throw Error("Use undirected edges.")
  let clock=0
  const ids=nodes.map(()=>-1), low=ids.slice(), bridges=[], cuts=new Set()
  function visit(u,parent=-1) {
    low[u]=ids[u]=clock++
    let children=0
    trace("call","Discover "+u,{current:[u],labels:low,vars:{ids}},1)
    for (const [v,,i] of adj[u]) if (i!==parent) {
      if (ids[v]>=0) low[u]=Math.min(low[u],ids[v])
      else {
        children++; visit(v,i)
        low[u]=Math.min(low[u],low[v])
        if (low[v]>ids[u]) bridges.push(i)
        if (parent>=0 && low[v]>=ids[u]) cuts.add(u)
        trace("test","Can "+v+" bypass "+u+"?",{selected:bridges,current:[u,v],labels:low,vars:{ids,low,cuts:[...cuts]}},3)
      }
      trace("low","Earliest reachable time",{labels:low,current:[u]},2)
    }
    if (parent<0 && children>1) cuts.add(u)
    trace("return","Finish "+u,{visited:[...cuts],vars:{children,cuts:[...cuts]}},4)
  }
  for (const u of nodes) if (ids[u]<0) visit(u)
  return {bridges,cuts:[...cuts]}
}`,
    [split, { bridges: [0], cuts: [] }],
    [g, { bridges: [], cuts: [] }],
  ),
);
graphs.push(
  graph(
    "kosaraju",
    "Kosaraju · strongly connected components",
    "O(V+E)",
    "O(V+E)",
    "Find groups with paths in both directions using a reversed graph.",
    "Finish times from the first DFS order the component DAG. Starting in decreasing finish order on reversed edges allows each second-pass traversal to consume exactly one component.",
    "Reverse every edge and clear visitation between passes.",
    "Compare the count with Tarjan after joining two cycles by a one-way edge.",
    "Traverse original edges|Record finish order|Reverse the network|Flood each unclaimed component",
    header +
      `
  const rev=nodes.map(()=>[]),order=[],stack=[],seen=new Set(),labels=nodes.map(()=>null)
  for(const u of nodes)for(const [v] of adj[u])rev[v].push([u])
  let group=0
  function dfs(u,graph){
    stack.push(u);seen.add(u)
    if(group)labels[u]=group
    trace("enter","Explore "+u,{stack,current:[u],visited:[...seen],labels},group?4:1)
    for(const [v] of graph[u])if(!seen.has(v))dfs(v,graph)
    stack.pop()
    if(!group)order.push(u)
    trace("finish","Finish "+u,{stack,vars:{order,group}},group?4:2)
  }
  for(const u of nodes)if(!seen.has(u))dfs(u,adj)
  seen.clear()
  trace("reverse","Reverse every arc",{edges:edges.map(([u,v,w])=>[v,u,w]),visited:[],current:[]},3)
  for(const u of order.reverse())if(!seen.has(u)){group++;dfs(u,rev)}
  return group
}`,
    [dag, 6],
    [cycle, 2],
  ),
  graph(
    "dagdp",
    "DAG paths · cycle detection",
    "O(V+E)",
    "O(V+E)",
    "Count distinct directed paths from source to goal.",
    "A topological queue ensures all incoming contributions arrive before expanding a node. Initialize only the source with one empty path. Counts add over incoming edges since the final edge uniquely partitions paths.",
    "A cycle invalidates this recurrence. The check covers the entire graph, even an unreachable cycle.",
    "Add a direct source-to-goal edge. Predict the change before running.",
    "Compute indegrees|Process ready nodes|Add path counts along each edge|Reject cycles",
    header +
      `
  if(!directed)throw Error("Use directed edges.")
  const degree=nodes.map(()=>0),counts=degree.slice()
  counts[start]=1
  for(const [,v] of edges)degree[v]++
  const queue=nodes.filter(u=>!degree[u])
  for(let i=0;i<queue.length;i++){
    const u=queue[i]
    trace("ready","Finalize paths to "+u,{current:[u],labels:counts,queue:queue.slice(i+1)},2)
    for(const [v,,j] of adj[u]){
      counts[v]+=counts[u]
      if(--degree[v]===0)queue.push(v)
      trace("add","Transfer "+counts[u]+" paths",{selected:[j],labels:counts,vars:{degree},queue:queue.slice(i+1)},3)
    }
  }
  const blocked=queue.length!==n
  trace("check",blocked?"Cycle detected":"Every vertex processed",{vars:{blocked}},4)
  return blocked?"cycle":counts[end]
}`,
    [dag, 5],
    [cycle, "cycle"],
  ),
);
