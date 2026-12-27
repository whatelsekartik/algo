"use client";
import { useState } from "react";
export function Operations({
  id,
  raw,
  change,
}: {
  id: string;
  raw: string;
  change: (v: unknown) => void;
}) {
  const [value, set] = useState(11),
    [index, choose] = useState(id === "fenwick" ? 1 : 0);
  if (!["heap", "avl", "ring", "fenwick", "redblack", "chaining"].includes(id))
    return null;
  let x;
  try {
    x = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!x || typeof x !== "object") return null;
  const values =
    id === "avl"
      ? x.insert
      : id === "heap" || id === "fenwick"
        ? x.a
        : id === "ring"
          ? x.ops
          : x;
  if (!Array.isArray(values)) return null;
  const ready = Number.isInteger(value) && Math.abs(value) <= 999;
  return (
    <div className="wrap toolbar">
      <label>
        Value{" "}
        <input
          aria-label="Operation value"
          type="number"
          style={{ width: 75 }}
          value={value}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {id === "avl" ? (
        <>
          <button
            disabled={!ready || values.length >= 16}
            onClick={() =>
              change({ insert: [...values, value], search: null, remove: null })
            }
          >
            Insert
          </button>
          <button
            disabled={!ready}
            onClick={() => change({ ...x, search: value, remove: null })}
          >
            Search
          </button>
          <button
            disabled={!ready}
            onClick={() => change({ ...x, search: null, remove: value })}
          >
            Delete
          </button>
          <small>
            Each run builds the insert sequence, then applies one query or
            deletion.
          </small>
        </>
      ) : id === "heap" || id === "fenwick" ? (
        <>
          <label>
            Index{" "}
            <input
              aria-label="Operation index"
              type="number"
              min={id === "heap" ? 0 : 1}
              max={values.length}
              style={{ width: 65 }}
              value={index}
              onChange={(e) => choose(+e.target.value)}
            />
          </label>
          {id === "heap" ? (
            <>
              <button
                disabled={!ready}
                onClick={() =>
                  change({ ...x, change: [index, value], extract: 0 })
                }
              >
                Change priority
              </button>
              <button onClick={() => change({ ...x, extract: 1 })}>
                Extract {x.min ? "min" : "max"}
              </button>
              <button
                onClick={() =>
                  change({ ...x, min: !x.min, extract: 0, change: null })
                }
              >
                Switch to {x.min ? "max" : "min"}
              </button>
            </>
          ) : (
            <button
              disabled={!ready || index < 1 || index > values.length}
              onClick={() => change({ ...x, index, delta: value })}
            >
              Apply delta
            </button>
          )}
        </>
      ) : id === "ring" ? (
        <>
          <button
            disabled={!ready}
            onClick={() => change({ ...x, ops: [...values, value] })}
          >
            Enqueue
          </button>
          <button onClick={() => change({ ...x, ops: [...values, null] })}>
            Dequeue
          </button>
        </>
      ) : (
        <button disabled={!ready} onClick={() => change([...values, value])}>
          Insert
        </button>
      )}
    </div>
  );
}
