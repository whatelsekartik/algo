"use client";
import { ThreeDMarquee } from "@/components/ui/3d-marquee";

export default function ThreeDMarqueeDemo() {
  // Algoground's own artwork (public/marquee/*.svg): generated algorithm
  // visuals in the site palette, replacing the upstream demo screenshots.
  const images = [
    "/marquee/sorting-bars.svg",
    "/marquee/graph-routes.svg",
    "/marquee/stack.svg",
    "/marquee/growth-curves.svg",
    "/marquee/sieve.svg",
    "/marquee/union-find.svg",
    "/marquee/shortest-route.svg",
    "/marquee/matrix-blocks.svg",
    "/marquee/binary-tree.svg",
    "/marquee/dp-table.svg",
    "/marquee/queue.svg",
    "/marquee/bfs-layers.svg",
    "/marquee/knapsack.svg",
    "/marquee/two-pointers.svg",
    "/marquee/segment-tree.svg",
    "/marquee/radix-buckets.svg",
    "/marquee/linked-list.svg",
    "/marquee/hash-table.svg",
    "/marquee/weighted-rays.svg",
    "/marquee/edit-distance.svg",
    "/marquee/sliding-window.svg",
    "/marquee/max-heap.svg",
    "/marquee/topo-layers.svg",
    "/marquee/call-stack.svg",
  ];
  return (
    <div className="relative left-1/2 my-10 w-screen max-w-none -translate-x-1/2 bg-gray-950/5 p-2 ring-1 ring-neutral-700/10 dark:bg-neutral-800">
      <ThreeDMarquee images={images} />
    </div>
  );
}
