import { packs } from "./packs/index.ts";
import { foundations } from "./foundations.ts";
import { reconstruction } from "./reconstruction.ts";
import { graphs } from "./graphs.ts";
import { tables } from "./tables.ts";
import { structures } from "./structures.ts";
import { explore } from "./explore.ts";
import { boards } from "./boards.ts";
import { advanced } from "./advanced.ts";
import { ranges } from "./ranges.ts";
export const experiments = [
  ...graphs,
  ...tables,
  ...structures,
  ...explore,
  ...boards,
  ...advanced,
  ...ranges,
  ...foundations,
  ...reconstruction,
];
export const allExperiments = [...experiments, ...packs];
export const experiment = (id: string) =>
  allExperiments.find((x) => x.id === id);

// Links that have a more specific prerequisite than their family default.
const depends: Record<string, string[]> = {
  dijkstra: ["#studio/heap", "#studio/bfs"],
  bellman: ["#studio/dijkstra"],
  floyd: ["#studio/bellman", "#dp"],
  prim: ["#studio/dijkstra"],
  kruskal: ["#studio/dsu"],
  cuts: ["#studio/dfs"],
  tarjan: ["#studio/dfs"],
  kosaraju: ["#studio/dfs"],
  dagdp: ["#studio/kahn", "#lesson/fib"],
  heavy: ["#studio/lca", "#segment"],
  lazy: ["#segment"],
  mask: ["#studio/subset"],
  digit: ["#recursion", "#lesson/fib"],
  hull: ["#studio/orientation"],
  kmp: ["#studio/naive"],
  rabin: ["#studio/naive"],
  answer: ["#lesson/binary", "#lesson/lower"],
  unbounded: ["#studio/coins"],
  rod: ["#studio/unbounded"],
  huffman: ["#studio/heap"],
  lca: ["#tree", "#studio/dfs"],
};
for (const x of experiments) {
  x.prerequisites = depends[x.id] ?? x.prerequisites;
  x.related = experiments
    .filter(
      (y) =>
        y !== x &&
        y.category === x.category &&
        !x.prerequisites.includes("#studio/" + y.id),
    )
    .slice(0, 2)
    .map((y) => "#studio/" + y.id);
}
