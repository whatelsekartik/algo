"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { INTERVAL_MAX, INTERVAL_MAX_TIME, intervalStates, validateIntervals, type Interval } from "./interval-engine";

const palette = ["#4f8ef7", "#35cdb2", "#e8a33d", "#c084fc", "#f87171", "#38bdf8", "#a3e635", "#fb923c"];
const defaultInput: Interval[] = [
  { id: 0, start: 0, end: 4 },
  { id: 1, start: 3, end: 6 },
  { id: 2, start: 4, end: 7 },
  { id: 3, start: 1, end: 3 },
  { id: 4, start: 6, end: 9 },
  { id: 5, start: 8, end: 10 },
  { id: 6, start: 9, end: 12 },
];

export default function IntervalLab() {
  const [draft, setDraft] = useState(defaultInput.map(i => `${i.start} ${i.end}`).join("\n"));
  const [intervals, setIntervals] = useState<Interval[]>(defaultInput);
  const [error, setError] = useState("");
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const states = useMemo(() => {
    try {
      return { value: intervalStates(intervals), error: "" };
    } catch (err) {
      return { value: null, error: err instanceof Error ? err.message : "Could not trace this input." };
    }
  }, [intervals]);
  const allStates = states.value;
  const last = allStates ? allStates.length - 1 : 0;
  const state = allStates?.[Math.min(position, last)];
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const lines = draft.split("\n").map(s => s.trim()).filter(Boolean);
    const parsed: Interval[] = [];
    for (const [i, line] of lines.entries()) {
      const parts = line.split(/[\s,-]+/).map(Number);
      if (parts.length !== 2 || parts.some(n => !Number.isFinite(n))) { setError(`Line ${i + 1}: use “start end” per line.`); return; }
      parsed.push({ id: i, start: parts[0], end: parts[1] });
    }
    const message = validateIntervals(parsed);
    if (message) { setError(message); return; }
    setError(""); setIntervals(parsed); setPosition(0); setPlaying(false);
  }
  function randomize() {
    const seed = Math.floor(Math.random() * 1e9);
    let s = seed >>> 0;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
    const parsed: Interval[] = [];
    for (let i = 0; i < 6; i++) {
      const start = Math.floor(rand() * 14);
      const len = 1 + Math.floor(rand() * 5);
      parsed.push({ id: i, start, end: Math.min(start + len, INTERVAL_MAX_TIME) });
    }
    setDraft(parsed.map(i => `${i.start} ${i.end}`).join("\n"));
    setIntervals(parsed); setError(""); setPosition(0); setPlaying(false);
  }
  useEffect(() => {
    if (!playing || !allStates || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); if (position + 1 === last) setPlaying(false); }, 900 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, allStates, speed]);
  function seek(n: number) { setPlaying(false); setPosition(Math.max(0, Math.min(last, n))); }
  const ordered = state?.ordered ?? [];
  const chosenIds = state ? state.chosen.map(i => ordered[i]?.id) : [];
  const chosenIntervals = ordered.filter(iv => chosenIds.includes(iv.id));
  return <div className="workspace interval-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Greedy algorithms</div><div className="graph-intro"><div><small>VISUAL LAB / GREEDY ALGORITHMS</small><h1>Activity selection</h1><p>Sort by end time, take what fits. The earliest-finishing choice can never block more than it enables — the exchange argument behind it is two sentences long.</p></div><a className="secondary" href="#patterns">Pattern library →</a></div>
    <form className="panel dp-input" onSubmit={apply}><small>INTERVALS</small><p>One per line: <code>start end</code>, times 0–{INTERVAL_MAX_TIME}, at most {INTERVAL_MAX}.</p><label>Intervals<textarea rows={7} value={draft} onChange={e => setDraft(e.target.value)} /></label>{error && <p role="alert" className="error">{error}</p>}<button className="primary">Apply input</button><button type="button" className="secondary" onClick={randomize}>Random example</button></form>
    {!allStates || !state ? (
      <section className="panel"><p role="alert" className="error">{states.error}</p></section>
    ) : (
      <>
        <div className="panel interval-board">
          <svg viewBox={`0 0 640 ${ordered.length * 46 + 40}`} role="img" aria-label={`Interval timeline. ${state.message}`}>
            {Array.from({ length: INTERVAL_MAX_TIME / 2 + 1 }, (_, i) => i * 2).map(t => {
              const x = 130 + (t / INTERVAL_MAX_TIME) * 480;
              return <g key={t}><line x1={x} y1={18} x2={x} y2={ordered.length * 46 + 22} className="interval-gridline" /><text x={x} y={12} textAnchor="middle" className="interval-axis">{t}</text></g>;
            })}
            {ordered.map((iv, i) => {
              const x = 130 + (iv.start / INTERVAL_MAX_TIME) * 480;
              const w = ((iv.end - iv.start) / INTERVAL_MAX_TIME) * 480;
              const y = 26 + i * 46;
              const isChosen = state.chosen.includes(i);
              const isSkipped = state.skipped.includes(i);
              const isCurrent = state.current === i;
              const color = palette[iv.id % palette.length];
              const cls = "interval-bar" + (isChosen ? " chosen" : "") + (isSkipped ? " skipped" : "") + (isCurrent ? " current" : "");
              return <g key={iv.id} className={cls}><text x={0} y={y + 15} className="interval-name">{`[${iv.start}, ${iv.end})`}</text><rect x={x} y={y} width={w} height={26} rx={6} fill={color} fillOpacity={isChosen ? 1 : isSkipped ? 0.18 : 0.55} stroke={isCurrent ? "#ffffff" : color} strokeWidth={isCurrent ? 2.5 : 1} />{isChosen && <text x={x + w / 2} y={y + 17} textAnchor="middle" className="interval-tick">✓</text>}{isSkipped && <text x={x + w / 2} y={y + 17} textAnchor="middle" className="interval-tick muted">skip</text>}</g>;
            })}
          </svg>
          <p className="help">Intervals are shown in the order the greedy algorithm considers them (by end time). Solid = chosen, faded with “skip” = rejected, white outline = under consideration. ✓ count: {chosenIntervals.length}</p>
        </div>
        <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); } setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Step {position} / {last}</span></div><input aria-label="Activity selection timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
      </>
    )}
    <article className="graph-explain"><h2>Why the earliest end wins</h2><p>Take the interval that finishes first. Any optimal set of activities must also contain an activity ending no later than it — otherwise swapping that activity in for the earliest-finishing one never creates a conflict and never shrinks the set. Repeat the argument on the remaining suffix: the greedy choice is safe at every step. The input must be sorted by end time first; unsorted input breaks the guarantee.</p><p>Sorting costs O(n log n); the scan is O(n). This lab implements classic activity selection only — weighted interval scheduling (different values per interval) needs dynamic programming, not this greedy rule. Chosen set: {chosenIntervals.length ? chosenIntervals.map(iv => `[${iv.start}, ${iv.end})`).join(", ") : "none yet"}.</p><p className="help">This is a deterministic reference execution, not a trace of edited source code.</p><p aria-live="polite"><strong>{state?.message}</strong></p><details><summary>Reference pseudocode</summary><pre>{"sort intervals by end time\nlastEnd = -∞\nfor interval in order:\n  if interval.start >= lastEnd:\n    take(interval); lastEnd = interval.end"}</pre></details></article>
  </div>;
}
