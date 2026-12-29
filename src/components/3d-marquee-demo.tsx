"use client";
import { ThreeDMarquee, type MarqueeItem } from "@/components/ui/3d-marquee";

export default function ThreeDMarqueeDemo() {
  // Algoground's own artwork (public/marquee/*.svg): generated algorithm
  // visuals in the site palette. Every tile opens the matching lab, lesson
  // or experiment so the wall is a working index, not decoration.
  const items: MarqueeItem[] = [
    { src: "/marquee/sorting-bars.svg", href: "#sorting/merge", label: "Open sorting visualizations" },
    { src: "/marquee/graph-routes.svg", href: "#studio/dijkstra", label: "Open the Dijkstra graph editor" },
    { src: "/marquee/stack.svg", href: "#lab/stack", label: "Open the stack visualization" },
    { src: "/marquee/growth-curves.svg", href: "#complexity", label: "Open the complexity explorer" },
    { src: "/marquee/sieve.svg", href: "#sieve", label: "Open the sieve of Eratosthenes lab" },
    { src: "/marquee/union-find.svg", href: "#studio/dsu", label: "Open the union-find experiment" },
    { src: "/marquee/shortest-route.svg", href: "#shortest", label: "Open shortest paths" },
    { src: "/marquee/matrix-blocks.svg", href: "#dp", label: "Open dynamic programming tables" },
    { src: "/marquee/binary-tree.svg", href: "#tree", label: "Open the tree lab" },
    { src: "/marquee/dp-table.svg", href: "#studio/coins", label: "Open the coin-change DP experiment" },
    { src: "/marquee/queue.svg", href: "#lab/queue", label: "Open the queue visualization" },
    { src: "/marquee/bfs-layers.svg", href: "#graph", label: "Open graph traversal" },
    { src: "/marquee/knapsack.svg", href: "#knapsack", label: "Open the knapsack lab" },
    { src: "/marquee/two-pointers.svg", href: "#lesson/pair", label: "Open the two-pointers lesson" },
    { src: "/marquee/segment-tree.svg", href: "#segment", label: "Open the segment tree lab" },
    { src: "/marquee/radix-buckets.svg", href: "#sorting/radix", label: "Open radix sort" },
    { src: "/marquee/linked-list.svg", href: "#linkedlist", label: "Open the linked-list lab" },
    {src: "/marquee/hash-table.svg", href: "#hash", label: "Open the hash table lab" },
    { src: "/marquee/weighted-rays.svg", href: "#studio/bellman", label: "Open Bellman-Ford" },
    { src: "/marquee/edit-distance.svg", href: "#edit-distance", label: "Open edit distance" },
    { src: "/marquee/sliding-window.svg", href: "#lesson/window", label: "Open the sliding-window lesson" },
    { src: "/marquee/max-heap.svg", href: "#sorting/heap", label: "Open heap sort" },
    { src: "/marquee/topo-layers.svg", href: "#studio/kahn", label: "Open topological sort" },
    { src: "/marquee/call-stack.svg", href: "#recursion", label: "Open the recursion lab" },
  ];
  return (
    <div className="mx-auto my-10 max-w-7xl rounded-3xl bg-black p-2 ring-1 ring-neutral-800">
      <ThreeDMarquee items={items} />
    </div>
  );
}
