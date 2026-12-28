import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  crtStates,
  mergeTwo,
  directTerms,
  gcd,
  lcm,
  modInverse,
  extGcd,
} from "../src/app/crt-engine.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const final = (list) => crtStates(list).at(-1);

test("crt: article example 2 mod 3, 3 mod 5, 2 mod 7 solves to 23 mod 105", () => {
  const s = final([
    { a: 2, m: 3 },
    { a: 3, m: 5 },
    { a: 2, m: 7 },
  ]);
  assert.equal(s.phase, "complete");
  assert.equal(s.solution, 23);
  assert.equal(s.modulus, 105);
  assert.equal(s.solution % 3, 2);
  assert.equal(s.solution % 5, 3);
  assert.equal(s.solution % 7, 2);
});

test("crt: two-moduli merge matches the article's Bézout construction", () => {
  const merged = mergeTwo({ a: 2, m: 3 }, { a: 3, m: 5 });
  assert.ok(merged.ok);
  assert.deepEqual(merged.combined, { a: 8, m: 15 });
  assert.equal(merged.g, 1);
  // n1·m1 + n2·m2 = 1 with n1 ≡ m1⁻¹ (mod m2), n2 ≡ m2⁻¹ (mod m1)
  assert.equal(modInverse(3, 5), 2);
  assert.equal(modInverse(5, 3), 2);
  assert.equal(2 * 3 + 2 * 5 - 15, 1); // representatives of the Bézout pair
  const [g, x, y] = extGcd(3, 5);
  assert.equal(g, 1);
  assert.equal(x * 3 + y * 5, 1);
});

test("crt: non-coprime but consistent system solves modulo the lcm", () => {
  const s = final([
    { a: 3, m: 10 },
    { a: 5, m: 12 },
  ]);
  assert.equal(s.phase, "complete");
  assert.equal(s.solution, 53);
  assert.equal(s.modulus, 60);
  // The gcd-check step is exercised before the merge.
  assert.ok(crtStates([{ a: 3, m: 10 }, { a: 5, m: 12 }]).some((x) => x.phase === "gcd" && x.gcd === 2));
});

test("crt: inconsistent system is detected at the gcd check", () => {
  const states = crtStates([
    { a: 1, m: 4 },
    { a: 2, m: 6 },
  ]);
  const s = states.at(-1);
  assert.equal(s.phase, "inconsistent");
  assert.equal(s.consistent, false);
  assert.equal(s.solution, null);
  assert.match(s.message, /No number can satisfy both|no solution/i);
  const merged = mergeTwo({ a: 1, m: 4 }, { a: 2, m: 6 });
  assert.equal(merged.ok, false);
});

test("crt: every complete solution satisfies all congruences; steps are ordered", () => {
  const list = [
    { a: 4, m: 9 },
    { a: 7, m: 12 },
    { a: 1, m: 5 },
  ];
  const states = crtStates(list);
  assert.equal(states[0].phase, "start");
  const s = states.at(-1);
  assert.equal(s.phase, "complete");
  for (const c of list) assert.equal(s.solution % c.m, ((c.a % c.m) + c.m) % c.m);
  assert.equal(s.modulus, lcm(lcm(9, 12), 5));
  const phases = states.map((x) => x.phase);
  assert.ok(phases.indexOf("focus") < phases.indexOf("gcd"));
  assert.ok(phases.indexOf("gcd") < phases.indexOf("solve"));
  assert.ok(phases.indexOf("solve") < phases.indexOf("combined"));
});

test("crt: direct construction terms sum to the solution (coprime case)", () => {
  const list = [
    { a: 2, m: 3 },
    { a: 3, m: 5 },
    { a: 2, m: 7 },
  ];
  const terms = directTerms(list);
  assert.ok(terms);
  const M = 105;
  const sum = terms.reduce((acc, t) => acc + t.term, 0) % M;
  assert.equal(sum, 23);
  for (const t of terms) assert.equal((t.Mi * t.Ni) % 1, 0);
  assert.equal(directTerms([{ a: 3, m: 10 }, { a: 5, m: 12 }]), null);
});

test("crt: validation rejects bad moduli and counts", () => {
  assert.throws(() => crtStates([{ a: 1, m: 3 }]), /2 to 4 congruences/);
  assert.throws(() => crtStates([{ a: 1, m: 1 }, { a: 2, m: 5 }]), /between 2 and/);
  assert.throws(() => crtStates([{ a: 1.5, m: 3 }, { a: 2, m: 5 }]), /integers/);
  assert.equal(gcd(12, 18), 6);
  assert.equal(lcm(4, 6), 12);
});

test("crt: the lab is routed and embedded in the cp-algorithms article", () => {
  const page = readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.ok(page.includes('page === "crt"'), "page.tsx should route #crt");
  assert.ok(page.includes("./crt-lab"), "page.tsx should load the CRT lab");
  const collections = readFileSync(path.join(root, "src", "app", "collections.tsx"), "utf8");
  assert.ok(
    collections.includes("chinese-remainder-theorem.md"),
    "collections.tsx should embed the visualiser in the CRT article",
  );
  assert.ok(collections.includes("CrtLab"), "collections.tsx should render CrtLab");
  const vendorMd = readFileSync(path.join(root, "src", "app", "vendor-md.tsx"), "utf8");
  assert.ok(vendorMd.includes("normalizeVendoredMath"), "vendored math normalisation missing");
  assert.ok(vendorMd.includes("aligned"), "align→aligned mapping missing");
});
