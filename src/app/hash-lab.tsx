"use client";
import { SvgPathMorphing } from "@/components/ui/svg-path-morphing";
import { useEffect, useMemo, useState } from "react";
import { HASH_CAPACITY, HASH_MAX_KEY, HASH_MAX_KEYS, insertStates } from "./hash-engine";

export default function HashLab() {
  const [draft, setDraft] = useState("25, 50, 77, 20, 96, 15, 40, 63");
  const [keys, setKeys] = useState<number[]>([25, 50, 77, 20, 96, 15, 40, 63]);
  const [error, setError] = useState("");
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const states = useMemo(() => insertStates(keys), [keys]);
  const last = states.length - 1;
  const state = states[position];
  function apply(e: React.FormEvent) {
    e.preventDefault();
    const parsed = draft.trim() ? draft.split(/[,\s]+/).filter(Boolean).map(Number) : [];
    if (!parsed.length) { setError("Enter at least one key."); return; }
    if (parsed.length > HASH_MAX_KEYS) { setError(`Use at most ${HASH_MAX_KEYS} keys so buckets stay readable.`); return; }
    if (parsed.some(k => !Number.isInteger(k) || k < 0 || k > HASH_MAX_KEY)) { setError(`Keys must be integers from 0 to ${HASH_MAX_KEY}.`); return; }
    setError(""); setKeys(parsed); setPlaying(false); setPosition(0);
  }
  function randomize() {
    const picks = new Set<number>();
    while (picks.size < 7) picks.add(Math.floor(Math.random() * 90));
    const values = [...picks];
    setDraft(values.join(", ")); setKeys(values); setError(""); setPlaying(false); setPosition(0);
  }
  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = setTimeout(() => { setPosition(position + 1); if (position + 1 === last) setPlaying(false); }, 500 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, last, speed]);
  function seek(n: number) { setPlaying(false); setPosition(Math.max(0, Math.min(last, n))); }
  return <div className="workspace hash-page"><div className="crumb"><a href="#lab/bubble">Visual Lab</a> / Hash tables</div><div className="graph-intro"><div><small>VISUAL LAB / HASH TABLES</small><h1>Hash table with linear probing</h1><p>Watch collisions happen and resolve. No rehashing, no trees — just key mod 11 and probe forward until an empty bucket appears.</p></div><a className="secondary" href="#lab/bubble">Back to arrays →</a></div>
    <form className="panel dp-input wrap" onSubmit={apply}><label>Keys (comma separated, ≤{HASH_MAX_KEYS})<input value={draft} onChange={e => setDraft(e.target.value)} /></label><button className="primary">Apply keys</button><button type="button" className="secondary" onClick={randomize}>Random example</button>{error && <p role="alert" className="error">{error}</p>}</form>
    <div className="panel hash-table-wrap"><div className="hash-table" role="table" aria-label={`Hash table with ${HASH_CAPACITY} buckets. ${state.message}`}>
      {state.buckets.map((value, i) => {
        const occupied = state.occupied[i];
        const active = state.activeBucket === i;
        const colliding = state.colliding.includes(i);
        const cls = "hash-bucket" + (occupied ? " filled" : "") + (active ? " active" : "") + (colliding ? " colliding" : "");
        return <div key={i} role="cell" className={cls} aria-label={`Bucket ${i}: ${value === null ? "empty" : value}`}><small>{i}</small><strong>{value === null ? "·" : value}</strong>{occupied && value !== null && <em>{value} mod {HASH_CAPACITY} = {value % HASH_CAPACITY}</em>}</div>;
      })}
    </div><p className="help">Load factor = keys inserted / buckets = {(state.inserts / HASH_CAPACITY).toFixed(2)}. Orange = bucket being probed, red = collision, blue = active placement. Duplicate keys land in the same bucket and are shown once.</p></div>
    <div className="panel dp-controls"><div className="wrap"><button className="secondary" onClick={() => seek(0)}>Restart</button><button className="secondary" disabled={!position} onClick={() => seek(position - 1)}>← Step</button><button className="primary" onClick={() => { if (position === last) { setPosition(0); } setPlaying(!playing); }}><span className="flex items-center gap-2"><SvgPathMorphing bare size={15} strokeWidth={2.4} playing={playing} />{playing ? "Pause" : "Play"}</span></button><button className="secondary" disabled={position === last} onClick={() => seek(position + 1)}>Step →</button><button className="secondary" onClick={() => seek(last)}>End</button><label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>{[0.5, 1, 2, 4].map(v => <option key={v} value={v}>{v}×</option>)}</select></label><span>Event {position} / {last}</span></div><input aria-label="Hash table timeline" type="range" min={0} max={last} value={position} onChange={e => seek(Number(e.target.value))} /></div>
    <article className="graph-explain"><h2>Why probing degrades</h2><p>Linear probing checks bucket h(k), then h(k)+1, h(k)+2, … (wrapping around) until an empty bucket appears. It keeps all entries in one flat array — great for cache locality — but as the table fills, runs of occupied buckets grow and new insertions probe long chains, which is clustering. Other strategies fix this differently: separate chaining keeps a linked list per bucket, and double hashing uses a second hash function for the stride.</p><p>Lookup must probe the same sequence as insertion: it stops at the key, at an empty bucket (not present), or after a full cycle. Deletions need care — a removed slot breaks the chain, so real tables mark it “deleted” rather than clear it, or rehash.</p><p className="help">This reference execution shows insertions only. Load factor above ~0.7 usually triggers a resize with a new hash, which this lab does not simulate. Deterministic reference execution, not a trace of edited source code.</p><p aria-live="polite"><strong>{state.message}</strong></p><details><summary>Reference pseudocode</summary><pre>{"index = hash(key) mod capacity\nwhile buckets[index] is occupied and buckets[index] != key:\n  index = (index + 1) mod capacity\nbuckets[index] = key"}</pre></details></article>
  </div>;
}
