"use client";
import { useState } from "react";
import { experiment, experiments } from "./studio/registry";
import { get } from "./course";
import { MotionConfig, motion, type Variants } from "motion/react";

const titles: Record<string, string> = {
  graph: "Graph traversal",
  tree: "Binary search trees",
  dp: "Subsequences",
  segment: "Segment sums",
  recursion: "Recursive calls",
  queens: "N-Queens",
  languages: "Languages",
  intervals: "Interval scheduling",
  linkedlist: "Linked lists",
  hash: "Hashing",
};
function title(href: string) {
  const [section, slug] = href.slice(1).split("/");
  return section === "lesson"
    ? get(slug).name
    : section === "studio"
      ? experiment(slug)?.name
      : (titles[section] ?? section);
}
export function Dependencies() {
  const [id, select] = useState("dijkstra");
  const item = experiment(id)!;
  const targets = experiments.filter((x) =>
    x.prerequisites.includes("#studio/" + id),
  );
  const options = targets.length
    ? targets
    : experiments
        .filter((x) => x.category === item.category && x !== item)
        .slice(0, 4);
  const chainContainer: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } },
  };
  const chainItem: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };
  return (
    <MotionConfig reducedMotion="user">
    <section className="panel inset">
      <div className="wrap">
        <strong>Concept dependencies</strong>
        <select
          aria-label="Explore a concept"
          value={id}
          onChange={(e) => select(e.target.value)}
        >
          {experiments.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </div>
      <motion.div
          key={id}
          className="mapchain"
          variants={chainContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
        >
        <motion.div variants={chainItem}>
          <small>BUILD ON</small>
          {item.prerequisites.map((h) => (
            <a className="secondary" key={h} href={h}>
              {title(h)}
            </a>
          ))}
        </motion.div>
        <motion.b variants={chainItem}>→</motion.b>
        <motion.div variants={chainItem}>
          <a className="primary" href={"#studio/" + id}>
            {item.name} ↗
          </a>
          <p>{item.description}</p>
        </motion.div>
        <motion.b variants={chainItem}>→</motion.b>
        <motion.div variants={chainItem}>
          <small>{targets.length ? "UNLOCKS" : "EXPLORE ALONGSIDE"}</small>
          {options.map((x) => (
            <button
              key={x.id}
              className="secondary"
              onClick={() => select(x.id)}
            >
              {x.name}
            </button>
          ))}
        </motion.div>
      </motion.div>
    </section>
    </MotionConfig>
  );
}
const tiers = [
  [
    "Bronze",
    "Variables, loops and arrays",
    "Read many scores and count values strictly above a threshold. For 5, 8, 8 with threshold 5 the answer is 2. Keep only the count. In C++ disable stream synchronization before input and avoid flushing each line.",
    "ios::sync_with_stdio(false);\ncin.tie(nullptr);\nint n,t,x,c=0; cin>>n>>t;\nwhile(n-- && cin>>x) c += x>t;\ncout<<c;",
    "count",
    "gcd factors factorial",
    "Explain why equality contributes zero and use constant auxiliary memory.",
  ],
  [
    "Silver",
    "Sorting, STL and prefix sums",
    "For a static range [l,r], subtract the balance at l from the balance after r. For [4,−2,7] and indices 1…2 that is 9−4=5. A vector with an extra slot avoids a special case for l=0.",
    "vector<long long> p(n+1);\nfor(int i=0;i<n;i++) p[i+1]=p[i]+a[i];\nauto sum=p[r+1]-p[l];",
    "prefix",
    "answer fenwick choose",
    "Prove the range formula and handle negative values. Explain when updates invalidate it.",
  ],
  [
    "Gold",
    "Greedy choice, DP and shortest paths",
    "A direct edge costing 8 loses to two edges costing 2 and 3. Settle vertices by smallest current cost. A stale priority-queue entry must not trigger an extra expansion.",
    "using P=pair<long long,int>;\npriority_queue<P, vector<P>, greater<P>> q;\nq.push({0,source});\n// After pop, skip if cost != dist[u].",
    "binary",
    "dijkstra bellman coins lis dagdp kmp",
    "Construct a negative-edge counterexample to Dijkstra and choose an alternative.",
  ],
  [
    "Platinum",
    "Rooted trees, bit operations and range queries",
    "After a depth difference of 13, climb jumps of 8, 4 and 1. With equal depths move both vertices together. Split general paths into heavy chains and use a range structure to combine their sums.",
    "for(int j=LOG-1;j>=0;--j)\n  if(diff & (1LL<<j)) u=up[j][u];",
    "lower",
    "lca heavy lazy sparse cuts tarjan",
    "Trace one deferred update by hand and justify why a light edge at least halves subtree size.",
  ],
  [
    "Advanced exploration",
    "State compression, geometry and modular arithmetic",
    "A used-job mask 101 leaves job 1 available and identifies worker 2. Replace a permutation tree with one state per mask. For counting variants reduce each addition modulo M. Avoid overflow before reduction.",
    "for(int mask=0;mask<(1<<n);++mask){\n  int i=__builtin_popcount(mask);\n  for(int j=0;j<n;++j) if(!(mask>>j&1)) {\n    int next=mask|(1<<j);\n    dp[next]=min(dp[next],dp[mask]+cost[i][j]);\n  }\n}",
    "fib",
    "mask digit matrix hull closest manacher power",
    "Estimate the state count before coding. Find an input where pruning fails and explain the worst case.",
  ],
];
export function Ladder() {
  const [level, set] = useState(0);
  const [name, prereq, example, code, practice, ids, goal] = tiers[level];
  return (
    <div className="ladder">
      <div className="wrap">
        {tiers.map(([x], i) => (
          <button
            className={level === i ? "primary" : "secondary"}
            key={x}
            onClick={() => set(i)}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="split">
        <article>
          <h2>{name}</h2>
          <small>PREREQUISITES</small>
          <p>{prereq}</p>
          <h3>Worked example</h3>
          <p>{example}</p>
          <pre>{code}</pre>
          <small>C++17 fragment · supply surrounding declarations</small>
        </article>
        <article>
          <h2>Checkpoint</h2>
          <p>{goal}</p>
          <a className="link" href={"#solve/" + practice}>
            Warm-up · {get(practice).name} →
          </a>
          <div className="list">
            {ids.split(" ").map((id) => (
              <a href={"#studio/" + id} key={id}>
                <span className="grow">{experiment(id)?.name}</span>
                <small>Trace ↗</small>
              </a>
            ))}
          </div>
          <a className="secondary" href={"#challenge/" + ids.split(" ")[0]}>
            Take the coding challenge →
          </a>
        </article>
      </div>
    </div>
  );
}
