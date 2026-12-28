import { sequences } from "./sequences.ts";
import { buffers } from "./buffers.ts";
import { links } from "./links.ts";
import { canvases } from "./canvases.ts";
import { decisions } from "./decisions.ts";
import { prefixes } from "./prefixes.ts";
import { families, type Pack } from "./define.ts";

const catalog: Pack[] = [
  ...sequences,
  ...buffers,
  ...links,
  ...canvases,
  ...decisions,
  ...prefixes,
];
export const packs = families.flatMap((category) => {
  const family = catalog.filter((item) => item.category === category);
  return family.map((item, i) => ({
    ...item,
    related: [...family.slice(i + 1), ...family.slice(0, i)]
      .slice(0, 2)
      .map((s) => "#studio/" + s.id),
  }));
});
