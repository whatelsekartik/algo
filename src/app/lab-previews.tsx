"use client";
import { motion, useReducedMotion } from "motion/react";

const mint = "var(--accent)";
const orange = "var(--blue)";
const neutral = "var(--line2)";
const ink = "var(--ink)";
const paper = "var(--bg)";

const previews = [
  [
    "#studio/dijkstra",
    "Graphs",
    "Edit a weighted graph",
    () => <NetworkPreview tree={false} />,
  ],
  ["#studio/coins", "Dynamic programming", "Trace a dependency", Dependency],
  ["#studio/avl", "Trees", "Rotate an AVL tree", () => <NetworkPreview tree />],
  ["#sorting/merge", "Sorting", "Merge two sorted runs", Merge],
  ["#lab/binary", "Searching", "Halve a search range", Search],
  ["#studio/p-reverse", "Linked lists", "Reverse the links", Links],
  [
    "#studio/p-window-sum",
    "Sliding window",
    "Find the largest window sum",
    WindowSum,
  ],
  ["#studio/p-brackets", "Stacks", "Match nested brackets", Brackets],
  ["#queens", "Backtracking", "Place queens safely", Queens],
  ["#sieve", "Number theory", "Sieve the primes", Sieve],
] as const;

export function LabPreviews() {
  const reduce = useReducedMotion();
  return (
    <div className="featured labPreviews">
      {previews.map(([href, category, title, Diagram], i) => (
        <motion.a
          key={href}
          href={href}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduce ? 0 : 0.4,
            delay: reduce ? 0 : (i % 3) * 0.06,
          }}
        >
          <svg
            viewBox="0 0 240 98"
            aria-hidden="true"
            fill="none"
            fontFamily="monospace"
            fontSize="14"
            textAnchor="middle"
            fontWeight="600"
          >
            <Diagram />
          </svg>
          <small>
            {String(i + 1).padStart(2, "0")}　/　{category.toUpperCase()}
          </small>
          <strong>
            {title}{" "}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              style={{ display: "inline", width: "0.9em", height: "0.9em", margin: 0 }}
            >
              <path d="M2 14 14 2M5 2h9v9" fill="none" stroke="currentColor" />
            </svg>
          </strong>
        </motion.a>
      ))}
    </div>
  );
}

function Dependency() {
  return (
    <>
      {Array.from({ length: 18 }, (_, j) => (
        <rect
          key={j}
          x={18 + 34 * (j % 6)}
          y={9 + 29 * Math.floor(j / 6)}
          width="28"
          height="23"
          rx="4"
          className="labReveal"
          style={{ animationDelay: j * 0.03 + "s" }}
          fill={
            [0, 2, 7, 10, 15].includes(j) ? mint : j === 16 ? orange : neutral
          }
        />
      ))}
    </>
  );
}
function NetworkPreview({ tree }: { tree: boolean }) {
  const nodes = tree
    ? [
        [120, 16],
        [60, 50],
        [180, 50],
        [30, 83],
        [90, 83],
        [150, 83],
        [210, 83],
      ]
    : [
        [20, 50],
        [92, 16],
        [148, 77],
        [211, 50],
      ];
  return (
    <>
      <path
        className="labStroke"
        pathLength="1"
        d={
          tree
            ? "M60 50L120 16L180 50M30 83L60 50L90 83M150 83L180 50L210 83"
            : "M20 50L92 16L148 77L20 50M92 16L211 50L148 77"
        }
        stroke={neutral}
        strokeWidth="3"
      />
      {nodes.map(([cx, cy], j) => (
        <circle
          className="labReveal"
          key={j}
          cx={cx}
          cy={cy}
          r="10"
          fill={j % 3 ? orange : mint}
          style={{ animationDelay: j * 0.07 + "s" }}
        />
      ))}
    </>
  );
}

function Merge() {
  // Two sorted runs, [1,4,5] and [2,3,6], move into their final slots.
  return (
    <>
      {[1, 4, 5, 2, 3, 6].map((v, i) => (
        <g key={v} transform={"translate(" + (21 + (v - 1) * 34) + " 0)"}>
          <rect
            className="labMerge"
            style={
              {
                "--from": (i - v + 1) * 34 + "px",
                animationDelay: v * 0.1 + "s",
              } as React.CSSProperties
            }
            y={87 - v * 12}
            width="26"
            height={v * 12}
            rx="4"
            fill={i < 3 ? mint : orange}
          />
        </g>
      ))}
    </>
  );
}

function Search() {
  return (
    <>
      {[2, 4, 6, 8, 9, 12, 17].map((v, i) => (
        <g key={v} transform={"translate(" + (15 + 30 * i) + " 0)"}>
          <rect
            y="34"
            width="26"
            height="30"
            rx="4"
            fill={v === 12 ? mint : neutral}
          />
          <text x="13" y="54" fill={v === 12 ? paper : ink}>
            {v}
          </text>
        </g>
      ))}
      <path className="labProbe" d="M171 16h14l-7 10Z" fill={orange} />
      <path d="M135 71v5h86v-5" stroke={mint} strokeWidth="2" />
    </>
  );
}

function Links() {
  return (
    <>
      {[7, 3, 8, 5].map((v, i) => (
        <g key={v} transform={"translate(" + (33 + 58 * i) + " 49)"}>
          <rect x="-17" y="-17" width="34" height="34" rx="7" fill={neutral} />
          <text y="5" fill={ink}>
            {v}
          </text>
          {i < 3 && (
            <path
              className="labFlip"
              style={{ animationDelay: i * 0.25 + "s" }}
              d="M37 0H21m6 -6L21 0l6 6"
              stroke={i === 1 ? orange : mint}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </>
  );
}

function WindowSum() {
  return (
    <>
      {[5, 2, 4, 8, 7, 1].map((v, i) => (
        <g key={v} transform={"translate(" + (35 + i * 34) + " 49)"}>
          <rect x="-14" y="-15" width="28" height="30" rx="4" fill={neutral} />
          <text y="5" fill={ink}>
            {v}
          </text>
        </g>
      ))}
      <g className="labSlide">
        <rect
          x="83"
          y="28"
          width="108"
          height="42"
          rx="7"
          stroke={mint}
          strokeWidth="2.5"
        />
        <circle cx="103" cy="78" r="3" fill={orange} />
        <circle cx="171" cy="78" r="3" fill={orange} />
      </g>
    </>
  );
}

function Brackets() {
  return (
    <>
      <path
        d="M31 17v66h68V17"
        stroke={neutral}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {["(", "[", "{"].map((c, i) => (
        <g key={c} transform={"translate(65 " + (69 - i * 24) + ")"}>
          <g className="labPush" style={{ animationDelay: i * 0.2 + "s" }}>
            <rect
              x="-26"
              y="-10"
              width="52"
              height="20"
              rx="4"
              fill={i === 2 ? orange : mint}
            />
            <text y="5" fill={paper}>
              {c}
            </text>
          </g>
        </g>
      ))}
      <path
        className="labStroke"
        pathLength="1"
        d="M105 22Q153 14 147 49M140 42L147 49L154 42"
        stroke={orange}
        strokeWidth="2.5"
      />
      <text x="177" y="70" fill={ink} fontSize="23" letterSpacing="7">
        {"}])"}
      </text>
    </>
  );
}

function Queens() {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={74 + (i % 4) * 24}
          y={2 + Math.floor(i / 4) * 24}
          width="21"
          height="21"
          rx="3"
          fill={neutral}
          opacity={((i % 4) + Math.floor(i / 4)) % 2 ? 0.45 : 1}
        />
      ))}
      {[1, 3, 0, 2].map((col, row) => (
        <g
          key={row}
          transform={
            "translate(" + (84.5 + 24 * col) + " " + (12.5 + 24 * row) + ")"
          }
        >
          <path
            className="labReveal"
            style={{ animationDelay: row * 0.22 + "s" }}
            d="M-8 -5L-4 -1L0 -7L4 -1L8 -5L6 4H-6ZM-6 6H6V8H-6Z"
            fill={row === 3 ? orange : mint}
          />
        </g>
      ))}
    </>
  );
}

function Sieve() {
  return (
    <>
      {Array.from({ length: 18 }, (_, i) => {
        const n = i + 2,
          x = 35 + 34 * (i % 6),
          y = 20 + 29 * Math.floor(i / 6);
        const prime = [2, 3, 5, 7, 11, 13, 17, 19].includes(n);
        return (
          <g key={n}>
            <circle cx={x} cy={y} r="12" fill={prime ? mint : neutral} />
            <text x={x} y={y + 4} fontSize="12" fill={prime ? paper : ink}>
              {n}
            </text>
            {!prime && (
              <path
                className="labStroke"
                pathLength="1"
                style={{ animationDelay: (n % 2 ? 0.55 : 0) + n * 0.018 + "s" }}
                d={"M" + (x - 9) + " " + (y + 9) + "l18 -18"}
                stroke={orange}
                strokeWidth="2.5"
              />
            )}
          </g>
        );
      })}
    </>
  );
}
