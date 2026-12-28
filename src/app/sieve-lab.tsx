"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { sieveStates, SIEVE_MAX } from "./sieve-engine";

export default function SieveLab() {
  const [draft, setDraft] = useState("60");
  const [limit, setLimit] = useState(60);
  const [error, setError] = useState("");
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(draft);
    if (!Number.isInteger(n) || n < 2 || n > SIEVE_MAX) { setError(`Use an integer from 2 to ${SIEVE_MAX}.`); return; }
    setError(""); setLimit(n); setPlaying(false); setPosition(0);
  }
  const states = useMemo(() => sieveStates(limit), [limit]);
  const last = states.length - 1;
  const state = states[position];
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); if (position + 1 === last) setPlaying(false); }, 120 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setPosition(Math.max(0, Math.min(last, n))); }
  const cells = useMemo(() => Array.from({ length: limit - 1 }, (_, k) => k + 2), [limit]);
  return <div className="workspace sieve-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Number theory</div><div className="graph-intro"><div><small>VISUAL LAB / NUMBER THEORY</small><h1>Sieve of Eratosthenes</h1><p>Strike the multiples of every remaining candidate and watch primes fall out. The only prime you can miss has a square above the limit.</p></div><a className="secondary" href="#lab/bubble">Back to arrays →</a></div>
    <form className="panel dp-input wrap" onSubmit={apply}><label>Limit (2–{SIEVE_MAX})<input inputMode="numeric" value={draft} onChange={e => setDraft(e.target.value)} /></label><button className="primary">Apply input</button>{error && <p role="alert" className="error">{error}</p>}<span className="help">Strikes this run: {state.eliminations}</span></form>
    <div className="panel sieve-board-wrap"><div className="sieve-board" role="grid" aria-label={`Numbers 2 to ${limit}. ${state.message}`}>
      {cells.map(n => {
        const eliminated = state.eliminated[n];
        const by = state.eliminatedBy[n];
        const isPrime = state.complete && !eliminated;
        const active = state.activePrime === n;
        const marking = state.activeMark === n;
        const cls = "sieve-cell" + (isPrime ? " prime" : "") + (eliminated ? " out" : "") + (active ? " active-prime" : "") + (marking ? " marking" : "");
        return <div key={n} role="gridcell" className={cls} title={eliminated ? `Struck as a multiple of ${by}` : isPrime ? "Prime" : "Candidate"}><span>{n}</span>{eliminated && by !== null && <small>×{by}</small>}</div>;
      })}
    </div><p className="help">Cell legend: candidate · struck (with the prime that struck it) · green = prime found. The active prime is outlined; the number being struck is pulsing.</p></div>
    <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); } setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[1, 2, 4, 8, 16].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Event {position} / {last}</span></div><input aria-label="Sieve timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
    <article className="graph-explain"><h2>Why p² to start?</h2><p>When the sieve reaches prime p, every multiple below p² has already been struck by a smaller prime factor: m = p·k with k &lt; p has a prime factor ≤ k &lt; p, and that factor’s pass struck m. So striking begins at p². Once p² exceeds the limit, only candidates remain and they are all prime.</p><p>The sieve eliminates each composite once per distinct prime factor, costing O(n log log n) time and O(n) space. It is the right tool when you need <em>all</em> primes up to n; for a single primality test, trial division or Miller–Rabin is cheaper. This is a deterministic reference execution, not a trace of edited source code.</p><p aria-live="polite"><strong>{state.message}</strong></p>{state.complete && <p>Primes found ({state.primes.length}): {state.primes.join(", ")}</p>}<details><summary>Reference pseudocode</summary><pre>{"for p in 2..n:\n  if struck[p]: continue\n  if p*p > n: break\n  for m in p*p, p*p+p, … ≤ n:\n    struck[m] = true"}</pre></details></article>
  </div>;
}
