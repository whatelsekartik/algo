"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import {
  CRT_MAX_COUNT,
  CRT_MAX_MODULUS,
  CRT_PRESETS,
  crtStates,
  directTerms,
  lcm,
  type Congruence,
} from "./crt-engine";

const BOARD_CAP = 240;

export default function CrtLab({ embedded = false }: { embedded?: boolean }) {
  const [draft, setDraft] = useState<Congruence[]>(CRT_PRESETS[0].list);
  const [applied, setApplied] = useState<Congruence[]>(CRT_PRESETS[0].list);
  const [preset, setPreset] = useState(0);
  const [error, setError] = useState("");
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);

  const states = useMemo(() => {
    try {
      return crtStates(applied);
    } catch {
      return crtStates(CRT_PRESETS[0].list);
    }
  }, [applied]);
  const last = states.length - 1;
  const state = states[Math.min(position, last)];

  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(
      () => {
        setPosition(position + 1);
        if (position + 1 === last) setPlaying(false);
      },
      700 / speed,
    );
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);

  function seek(n: number) {
    setPlaying(false);
    setPosition(Math.max(0, Math.min(last, n)));
  }
  function applyPreset(i: number) {
    setPreset(i);
    setDraft(CRT_PRESETS[i].list.map((c) => ({ ...c })));
    setApplied(CRT_PRESETS[i].list);
    setError("");
    setPlaying(false);
    setPosition(0);
  }
  function apply(e: React.FormEvent) {
    e.preventDefault();
    try {
      crtStates(draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the congruences.");
      return;
    }
    setError("");
    setApplied(draft.map((c) => ({ ...c })));
    setPlaying(false);
    setPosition(0);
  }
  function setRow(i: number, patch: Partial<Congruence>) {
    setDraft(draft.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  }

  const fullModulus = applied.reduce((acc, c) => lcm(acc, c.m), 1);
  const boardLimit = Math.min(fullModulus, BOARD_CAP);
  const cells = useMemo(
    () => Array.from({ length: boardLimit }, (_, n) => n),
    [boardLimit],
  );
  const terms = useMemo(() => {
    try {
      return directTerms(applied);
    } catch {
      return null;
    }
  }, [applied]);
  const focusCongruence = state.focus >= 0 ? applied[state.focus] : null;
  const solution = state.phase === "complete" ? state.solution : null;

  const board = (
    <>
      <div className="panel crt-board-wrap">
        <div
          className="crt-board"
          role="grid"
          aria-label={`Numbers 0 to ${boardLimit - 1}. ${state.message}`}
        >
          {cells.map((n) => {
            const hitCombined =
              state.combined !== null && n % state.combined.m === state.combined.a;
            const hitFocus =
              focusCongruence !== null &&
              n % focusCongruence.m === focusCongruence.a;
            const isSolution = state.phase === "complete" && n === state.solution;
            const cls =
              "crt-cell" +
              (hitCombined ? " hit" : "") +
              (hitFocus ? " next" : "") +
              (isSolution ? " sol" : "");
            const title = [
              state.combined
                ? `${n} ${n % state.combined.m === state.combined.a ? "satisfies" : "misses"} x ≡ ${state.combined.a} (mod ${state.combined.m})`
                : null,
              focusCongruence
                ? `${n} ${n % focusCongruence.m === focusCongruence.a ? "satisfies" : "misses"} x ≡ ${focusCongruence.a} (mod ${focusCongruence.m})`
                : null,
            ]
              .filter(Boolean)
              .join("; ");
            return (
              <div key={n} role="gridcell" className={cls} title={title}>
                <span>{n}</span>
              </div>
            );
          })}
        </div>
        <p className="help">
          Board shows 0…{boardLimit - 1}
          {fullModulus > BOARD_CAP
            ? ` — the pattern repeats every ${fullModulus}, so only the first ${BOARD_CAP} numbers are shown`
            : ` (one full period modulo ${fullModulus})`}
          . Filled cells satisfy the congruence merged so far; outlined cells
          satisfy the next congruence being merged; the green cell is the
          solution.
        </p>
        <p className="crt-system">
          {applied.map((c, i) => (
            <span
              key={i}
              className={"crt-chip" + (state.focus === i ? " active" : "")}
            >
              x ≡ {c.a} (mod {c.m})
            </span>
          ))}
          {state.combined && (
            <span className="crt-chip combined">
              merged: x ≡ {state.combined.a} (mod {state.combined.m})
            </span>
          )}
        </p>
      </div>
      <div className="panel dp-controls">
        <div className="wrap">
          <button className="secondary" onClick={() => seek(0)}>
            Restart
          </button>
          <button
            className="secondary"
            disabled={!position}
            onClick={() => seek(position - 1)}
          >
            ← Step
          </button>
          <button
            className="primary"
            onClick={() => {
              if (position === last) setPosition(0);
              setPlaying(!playing);
            }}
          >
            <span className="flex items-center gap-2">
              <SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />
              {playing ? "Pause" : "Play"}
            </span>
          </button>
          <button
            className="secondary"
            disabled={position === last}
            onClick={() => seek(position + 1)}
          >
            Step →
          </button>
          <button className="secondary" onClick={() => seek(last)}>
            End
          </button>
          <label>
            Speed{" "}
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {[1, 2, 4, 8].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </label>
          <span>
            Event {position} / {last}
          </span>
        </div>
        <input
          aria-label="CRT timeline"
          type="range"
          min={0}
          max={last}
          value={position}
          onChange={(e) => seek(Number(e.target.value))}
        />
      </div>
    </>
  );

  const explain = (
    <article className="graph-explain">
      <h2>How the merge works</h2>
      <p>
        To merge x ≡ r<sub>1</sub> (mod m<sub>1</sub>) with x ≡ r
        <sub>2</sub> (mod m<sub>2</sub>), let g = gcd(m<sub>1</sub>, m
        <sub>2</sub>
        ). The merge is consistent exactly when r<sub>1</sub> ≡ r<sub>2</sub>{" "}
        (mod g); the merged modulus is lcm(m<sub>1</sub>, m<sub>2</sub>). Write
        x = r<sub>1</sub> + m<sub>1</sub>·t and solve m<sub>1</sub>·t ≡ r
        <sub>2</sub> − r<sub>1</sub> (mod m<sub>2</sub>) — after dividing by g
        this is one modular inverse (extended Euclidean algorithm), exactly
        the two-moduli construction in the article. Coprime moduli are the
        special case g = 1; induction on the number of congruences gives the
        general case.
      </p>
      {solution !== null && (
        <p aria-live="polite">
          <strong>
            Solution: x ≡ {solution} (mod {state.modulus}) — i.e. x = {solution} +{" "}
            {state.modulus}·k.
          </strong>{" "}
          Check:{" "}
          {applied.map((c) => `${solution} mod ${c.m} = ${solution % c.m} ✓`).join(" · ")}
        </p>
      )}
      {state.phase === "inconsistent" && (
        <p aria-live="polite">
          <strong>No solution.</strong> {state.message}
        </p>
      )}
      {state.phase !== "complete" && state.phase !== "inconsistent" && (
        <p aria-live="polite">
          <strong>{state.message}</strong>
        </p>
      )}
      <details>
        <summary>Direct construction (pairwise coprime case)</summary>
        {terms ? (
          <>
            <p>
              With M = ∏ m<sub>i</sub> = {applied.reduce((a, c) => a * c.m, 1)},
              M<sub>i</sub> = M / m<sub>i</sub> and N<sub>i</sub> = M
              <sub>i</sub>
              <sup>−1</sup> mod m<sub>i</sub>, the solution is Σ a<sub>i</sub>M
              <sub>i</sub>N<sub>i</sub>:
            </p>
            <pre>
              {terms
                .map(
                  (t, i) =>
                    `i=${i + 1}: a=${applied[i].a}, Mᵢ=${t.Mi}, Nᵢ=${t.Ni}, term=${t.term}`,
                )
                .join("\n")}
            </pre>
            <p>
              Sum of terms ≡ solution (mod M) — each term is 0 modulo every
              other modulus and a<sub>i</sub> modulo m<sub>i</sub>.
            </p>
          </>
        ) : (
          <p>
            These moduli are not pairwise coprime, so the direct formula does
            not apply — the pairwise merge above (with the gcd consistency
            check) is the general method, and the solution is unique modulo
            the lcm.
          </p>
        )}
      </details>
      <details>
        <summary>Reference pseudocode</summary>
        <pre>
          {`x, M = a₁, m₁
for each next (aᵢ, mᵢ):
  g = gcd(M, mᵢ)
  if (aᵢ − x) % g ≠ 0: no solution
  t = ((aᵢ − x)/g · (M/g)⁻¹) mod (mᵢ/g)
  x = x + M·t;  M = lcm(M, mᵢ)`}
        </pre>
      </details>
    </article>
  );

  const form = (
    <form className="panel dp-input wrap" onSubmit={apply}>
      <label>
        Preset{" "}
        <select
          aria-label="CRT preset"
          value={preset}
          onChange={(e) => applyPreset(Number(e.target.value))}
        >
          {CRT_PRESETS.map((p, i) => (
            <option key={p.name} value={i}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {draft.map((c, i) => (
        <span className="crt-row" key={i}>
          <label>
            x ≡{" "}
            <input
              aria-label={`Residue ${i + 1}`}
              inputMode="numeric"
              value={c.a}
              onChange={(e) => setRow(i, { a: Number(e.target.value) })}
            />
          </label>
          <label>
            (mod{" "}
            <input
              aria-label={`Modulus ${i + 1}`}
              inputMode="numeric"
              value={c.m}
              onChange={(e) => setRow(i, { m: Number(e.target.value) })}
            />
            )
          </label>
          <button
            type="button"
            className="secondary"
            disabled={draft.length <= 2}
            aria-label={`Remove congruence ${i + 1}`}
            onClick={() => setDraft(draft.filter((_, k) => k !== i))}
          >
            ×
          </button>
        </span>
      ))}
      <button
        type="button"
        className="secondary"
        disabled={draft.length >= CRT_MAX_COUNT}
        onClick={() => setDraft([...draft, { a: 1, m: draft.length + 4 }])}
      >
        + Congruence
      </button>
      <button className="primary">Apply input</button>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <span className="help">
        Moduli 2–{CRT_MAX_MODULUS}, up to {CRT_MAX_COUNT} congruences.
      </span>
    </form>
  );

  if (embedded)
    return (
      <section className="crt-embedded" aria-label="Chinese Remainder Theorem visualiser">
        <div className="graph-intro">
          <div>
            <small>INTERACTIVE VISUALISER</small>
            <h2>Watch the congruences merge</h2>
            <p>
              Step through the inductive merge from this article: each number
              on the board lights up when it satisfies the congruence merged
              so far, and the final green cell is the CRT solution.
            </p>
          </div>
          <a className="secondary" href="#crt">
            Open full lab ↗
          </a>
        </div>
        {form}
        {board}
        {explain}
      </section>
    );

  return (
    <div className="workspace sieve-page">
      <div className="crumb">
        <a href="#lab/bubble">Visual Lab</a> / Number theory
      </div>
      <div className="graph-intro">
        <div>
          <small>VISUAL LAB / NUMBER THEORY</small>
          <h1>Chinese Remainder Theorem</h1>
          <p>
            Merge congruences one at a time and watch the surviving residue
            class shrink — from a third of the board, to the unique solution
            modulo the lcm. Works for non-coprime moduli too, and shows exactly
            why inconsistent systems fail.
          </p>
        </div>
        <a
          className="secondary"
          href={
            "#cp-algorithms/" +
            encodeURIComponent("src/algebra/chinese-remainder-theorem.md")
          }
        >
          Read the article →
        </a>
      </div>
      {form}
      {board}
      {explain}
    </div>
  );
}
