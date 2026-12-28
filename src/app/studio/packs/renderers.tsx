import { useId, useEffect, useRef, type ReactNode } from "react";
import { Network } from "../network";
import type { State, Scalar } from "../events";
import {
  canonicalKey,
  parseCallTag,
  type OverlapAnalysis,
} from "../overlap";
import type { View } from "./define";

const pointers = [
  "l",
  "r",
  "i",
  "j",
  "left",
  "right",
  "mid",
  "lo",
  "hi",
  "slow",
  "fast",
  "prev",
  "head",
  "node",
  "after",
  "read",
  "write",
  "tail",
  "start",
  "end",
];
function tags(s: State, i: number) {
  return pointers.filter((p) => s.vars[p] === i).join(" · ");
}
const format = (value: Scalar) => (value === null ? "∅" : String(value));
function Range({ s }: { s: State }) {
  const lo = s.vars.l ?? s.vars.left ?? s.vars.lo ?? s.vars.start;
  const hi = s.vars.r ?? s.vars.right ?? s.vars.hi ?? s.vars.end;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = ref.current;
    const focus = strip?.querySelector<HTMLElement>(".hot");
    if (
      strip &&
      focus &&
      (focus.offsetLeft < strip.scrollLeft ||
        focus.offsetLeft + focus.offsetWidth >
          strip.scrollLeft + strip.clientWidth)
    )
      strip.scrollLeft = focus.offsetLeft - 50;
  }, [s.event]);
  return (
    <div className="packRange" ref={ref}>
      {s.values.map((v, i) => (
        <div
          key={i}
          className={
            typeof lo === "number" &&
            typeof hi === "number" &&
            i >= lo &&
            i <= hi
              ? "inRange"
              : ""
          }
        >
          <small>{tags(s, i) || " "}</small>
          <b
            className={
              s.active.includes(i)
                ? "hot"
                : s.fixed.includes(i)
                  ? "fixedCell"
                  : ""
            }
          >
            {format(v)}
          </b>
          <small>{s.labels[i] ?? i}</small>
        </div>
      ))}
      {!s.values.length && <small>Empty sequence</small>}
    </div>
  );
}
function Tray({
  name,
  items,
  vertical = false,
}: {
  name: string;
  items: Scalar[];
  vertical?: boolean;
}) {
  if (!items.length) return null;
  return (
    <div className="packTray">
      <small>{name}</small>
      <div className={vertical ? "upright" : ""}>
        {items.map((v, i) => (
          <code key={i}>{format(v)}</code>
        ))}
      </div>
    </div>
  );
}
function BufferView({ s }: { s: State }) {
  return (
    <>
      <Range s={s} />
      <div className="packBins">
        <Tray
          vertical={s.stack.length < 9}
          name={
            s.stack.length < 9
              ? "Buffer · last at top"
              : "Buffer · last on right"
          }
          items={s.stack}
        />
        <Tray name="Queue / heap · front or root first" items={s.queue} />
        <Tray name="Work buffer" items={s.aux} />
      </div>
    </>
  );
}
function Chain({ s }: { s: State }) {
  const arrow = useId();
  const links = s.vars.next;
  const x = (i: number) => i * 99 + 54;
  if (!s.values.length) return <small>Empty list · head = ∅</small>;
  return (
    <div className="packChain">
      <svg
        width={s.values.length * 99 + 26}
        height="212"
        role="img"
        aria-label="List links by node index"
      >
        <defs>
          <marker
            id={arrow}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8Z" fill="var(--blue)" />
          </marker>
        </defs>
        {s.values.map((v, i) => {
          const j = Array.isArray(links)
            ? Number(links[i])
            : i + 1 < s.values.length
              ? i + 1
              : -1;
          const edge =
            j === i
              ? "M" + x(i) + " 82 c -48 -70 48 -70 7 -1"
              : Math.abs(j - i) === 1
                ? "M" +
                  (x(i) + Math.sign(j - i) * 29) +
                  " 106 H" +
                  (x(j) - Math.sign(j - i) * 32)
                : "M" +
                  x(i) +
                  " 131 Q" +
                  (x(i) + x(j)) / 2 +
                  " 257 " +
                  x(j) +
                  " 134";
          return (
            <g key={i}>
              <title>
                Node {i} points to {j < 0 ? "null" : j}
              </title>
              {j >= 0 && j < s.values.length ? (
                <path
                  key={j}
                  className="wire"
                  d={edge}
                  markerEnd={"url(#" + arrow + ")"}
                />
              ) : (
                <text x={x(i)} y={162}>
                  ∅
                </text>
              )}
              <rect
                x={x(i) - 28}
                y={83}
                width="56"
                height="46"
                rx="8"
                className={s.active.includes(i) ? "selectedLink" : ""}
              />
              <text x={x(i)} y={108}>
                {format(v)}
              </text>
              <text x={x(i)} y={70}>
                #{i}
              </text>
              <text x={x(i)} y={22}>
                {tags(s, i)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
function Canvas({
  s,
  mode,
  matrix,
}: {
  s: State;
  mode: string;
  matrix: ReactNode;
}) {
  if (s.board.length || s.rows.length) return matrix;
  if (s.nodes.length)
    return <Network s={s} layout={mode === "tree" ? "tree" : "circle"} />;
  return <Range s={s} />;
}
function Calls({
  s,
  matrix,
  overlap,
}: {
  s: State;
  matrix: ReactNode;
  overlap?: OverlapAnalysis;
}) {
  if (s.rows.length || s.board.length) return matrix;
  if (s.nodes.length)
    return (
      <Network
        s={s}
        layout="tree"
        marks={overlap ? new Map(overlap.nodeMarks) : undefined}
      />
    );
  return (
    <>
      <Range s={s} />
      <div className="packCalls">
        {s.stack.map((entry, i) => {
          const parsed =
            typeof entry === "string" ? parseCallTag(entry) : null;
          const status = parsed
            ? overlap?.byKey.get(canonicalKey(parsed.fn, parsed.args))
            : undefined;
          return (
            <code
              key={i}
              style={{ marginLeft: i * 14 }}
              className={status ? "ovl-" + status : undefined}
              title={status ? "subproblem: " + status : undefined}
            >
              {i > 0 ? "↳ " : ""}
              {format(entry)}
            </code>
          );
        })}
      </div>
    </>
  );
}
export function PatternScene({
  s,
  mode,
  view,
  matrix,
  overlap,
}: {
  s: State;
  mode: string;
  view: View;
  matrix: ReactNode;
  overlap?: OverlapAnalysis;
}) {
  return (
    <div data-view={view} className="packScene">
      {view === "strip" ? (
        <Range s={s} />
      ) : view === "buffer" ? (
        <BufferView s={s} />
      ) : view === "chain" ? (
        <Chain s={s} />
      ) : view === "canvas" ? (
        <Canvas s={s} mode={mode} matrix={matrix} />
      ) : (
        <Calls s={s} matrix={matrix} overlap={overlap} />
      )}
      {view !== "buffer" && <Tray name="Work buffer" items={s.aux} />}
    </div>
  );
}
