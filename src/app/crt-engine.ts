export type Congruence = { a: number; m: number };

export type CrtState = {
  congruences: Congruence[];
  /** Accumulated congruence after the merges shown so far (null before any merge). */
  combined: Congruence | null;
  /** Index of the next congruence being merged in (-1 when none is active). */
  focus: number;
  gcd: number | null;
  diff: number | null;
  /** t solving (m1/g)·t ≡ (diff/g) (mod m2/g) for the active merge. */
  t: number | null;
  inv: number | null;
  lcm: number | null;
  phase: "start" | "focus" | "gcd" | "solve" | "combined" | "inconsistent" | "complete";
  consistent: boolean;
  message: string;
  solution: number | null;
  modulus: number | null;
};

export const CRT_MAX_MODULUS = 60;
export const CRT_MAX_COUNT = 4;

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

/** Extended Euclidean algorithm: returns [g, x, y] with x·a + y·b = g. */
export function extGcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [Math.abs(a), a >= 0 ? 1 : -1, 0];
  const [g, x1, y1] = extGcd(b, a % b);
  return [g, y1, x1 - Math.floor(a / b) * y1];
}

/** Multiplicative inverse of a modulo mod (requires gcd(a, mod) = 1, mod > 1). */
export function modInverse(a: number, mod: number): number {
  const [g, x] = extGcd(((a % mod) + mod) % mod, mod);
  if (g !== 1) throw new Error(`${a} has no inverse modulo ${mod} (gcd = ${g}).`);
  return ((x % mod) + mod) % mod;
}

const mod = (a: number, m: number) => ((a % m) + m) % m;

export function validateCongruences(list: Congruence[]): Congruence[] {
  if (list.length < 2 || list.length > CRT_MAX_COUNT)
    throw new Error(`Use 2 to ${CRT_MAX_COUNT} congruences.`);
  return list.map(({ a, m }, i) => {
    if (!Number.isInteger(a) || !Number.isInteger(m))
      throw new Error(`Congruence ${i + 1} needs integers.`);
    if (m < 2 || m > CRT_MAX_MODULUS)
      throw new Error(`Modulus ${i + 1} must be between 2 and ${CRT_MAX_MODULUS}.`);
    return { a: mod(a, m), m };
  });
}

/**
 * Merge x ≡ r1 (mod m1) with x ≡ r2 (mod m2) — the generalised CRT step.
 * Consistent iff r1 ≡ r2 (mod gcd(m1, m2)); the merged modulus is lcm(m1, m2).
 */
export function mergeTwo(
  c1: Congruence,
  c2: Congruence,
):
  | { ok: true; combined: Congruence; g: number; diff: number; t: number; inv: number | null }
  | { ok: false; g: number; diff: number } {
  const g = gcd(c1.m, c2.m);
  const diff = c2.a - c1.a;
  if (mod(diff, g) !== 0) return { ok: false, g, diff };
  const m2g = c2.m / g;
  const lcmValue = lcm(c1.m, c2.m);
  if (m2g === 1) return { ok: true, combined: { a: c1.a, m: lcmValue }, g, diff, t: 0, inv: null };
  const inv = modInverse(c1.m / g, m2g);
  const t = mod((diff / g) * inv, m2g);
  return { ok: true, combined: { a: mod(c1.a + c1.m * t, lcmValue), m: lcmValue }, g, diff, t, inv };
}

/** Direct-construction terms for pairwise-coprime systems: a_i·M_i·N_i (mod M). */
export function directTerms(list: Congruence[]): { Mi: number; Ni: number; term: number }[] | null {
  const cs = validateCongruences(list);
  for (let i = 0; i < cs.length; i++)
    for (let j = i + 1; j < cs.length; j++)
      if (gcd(cs[i].m, cs[j].m) !== 1) return null;
  const M = cs.reduce((acc, c) => acc * c.m, 1);
  return cs.map((c) => {
    const Mi = M / c.m;
    const Ni = modInverse(Mi, c.m);
    return { Mi, Ni, term: mod(c.a * Mi * Ni, M) };
  });
}

/**
 * Step-by-step reference execution: start → (focus → gcd check → solve for t
 * → combined) per added congruence → complete / inconsistent. Merging is the
 * inductive method from the cp-algorithms article, generalised to moduli
 * that need not be coprime.
 */
export function crtStates(input: Congruence[]): CrtState[] {
  const congruences = validateCongruences(input);
  const base: CrtState = {
    congruences,
    combined: null,
    focus: -1,
    gcd: null,
    diff: null,
    t: null,
    inv: null,
    lcm: null,
    phase: "start",
    consistent: true,
    message: `Solve ${congruences.map((c) => `x ≡ ${c.a} (mod ${c.m})`).join(", ")} by merging one congruence at a time.`,
    solution: null,
    modulus: null,
  };
  const states: CrtState[] = [base];
  let combined: Congruence = congruences[0];
  const describe = (c: Congruence) => `x ≡ ${c.a} (mod ${c.m})`;

  for (let i = 1; i < congruences.length; i++) {
    const next = congruences[i];
    states.push({
      ...base,
      combined: { ...combined },
      focus: i,
      phase: "focus",
      message: `Merge ${describe(combined)} with ${describe(next)}.`,
    });
    const merged = mergeTwo(combined, next);
    if (!merged.ok) {
      states.push({
        ...base,
        combined: { ...combined },
        focus: i,
        gcd: merged.g,
        diff: merged.diff,
        phase: "inconsistent",
        consistent: false,
        message:
          `Contradiction: gcd(${combined.m}, ${next.m}) = ${merged.g}, but the residues differ by ${merged.diff}, ` +
          `which is not divisible by ${merged.g}. No number can satisfy both — the system has no solution.`,
      });
      return states;
    }
    states.push({
      ...base,
      combined: { ...combined },
      focus: i,
      gcd: merged.g,
      diff: merged.diff,
      phase: "gcd",
      message:
        merged.g === 1
          ? `gcd(${combined.m}, ${next.m}) = 1 — coprime, so a solution always exists and is unique modulo ${combined.m * next.m}.`
          : `gcd(${combined.m}, ${next.m}) = ${merged.g} and the residue difference ${merged.diff} is divisible by ${merged.g} — consistent; the merged modulus will be lcm = ${merged.combined.m}.`,
    });
    states.push({
      ...base,
      combined: { ...combined },
      focus: i,
      gcd: merged.g,
      diff: merged.diff,
      t: merged.t,
      inv: merged.inv,
      lcm: merged.combined.m,
      phase: "solve",
      message:
        merged.inv === null
          ? `The new modulus ${next.m} divides the combined modulus, so it adds no restriction beyond consistency — t = 0.`
          : `Solve ${combined.m}·t ≡ ${merged.diff} (mod ${next.m}): divide by gcd ${merged.g}, multiply by the inverse ${(combined.m / merged.g)}⁻¹ ≡ ${merged.inv} (mod ${next.m / merged.g}), giving t = ${merged.t}. Then x = ${combined.a} + ${combined.m}·${merged.t} = ${merged.combined.a} (mod ${merged.combined.m}).`,
    });
    combined = merged.combined;
    states.push({
      ...base,
      combined: { ...combined },
      focus: i,
      gcd: merged.g,
      diff: merged.diff,
      t: merged.t,
      inv: merged.inv,
      lcm: merged.combined.m,
      phase: "combined",
      message: `Combined: ${describe(combined)} — every solution of the first ${i + 1} congruences, and no others.`,
    });
  }

  states.push({
    ...base,
    combined: { ...combined },
    focus: -1,
    phase: "complete",
    consistent: true,
    solution: combined.a,
    modulus: combined.m,
    message: `x ≡ ${combined.a} (mod ${combined.m}). Every solution is ${combined.a} + ${combined.m}·k for integer k.`,
  });
  return states;
}

export const CRT_PRESETS: { name: string; list: Congruence[] }[] = [
  {
    name: "Article example · 2 mod 3, 3 mod 5, 2 mod 7",
    list: [
      { a: 2, m: 3 },
      { a: 3, m: 5 },
      { a: 2, m: 7 },
    ],
  },
  {
    name: "Two moduli · 2 mod 3, 3 mod 5",
    list: [
      { a: 2, m: 3 },
      { a: 3, m: 5 },
    ],
  },
  {
    name: "Non-coprime, consistent · 3 mod 10, 5 mod 12",
    list: [
      { a: 3, m: 10 },
      { a: 5, m: 12 },
    ],
  },
  {
    name: "Inconsistent · 1 mod 4, 2 mod 6",
    list: [
      { a: 1, m: 4 },
      { a: 2, m: 6 },
    ],
  },
];
