import type { Course } from "./catalog.ts";

// The drawing and the prompt share the same inputs. Leave the result for the learner.
export function Diagram({ course }: { course: Course }) {
  const ink = "var(--ink)",
    green = "var(--accent)",
    hot = "var(--blue)",
    faint = "var(--line2)";
  function node(x: number, y: number, value: string, color = green) {
    return (
      <g key={x + "-" + y}>
        <circle
          cx={x}
          cy={y}
          r={17}
          fill="var(--bg)"
          stroke={color}
          strokeWidth={2}
        />
        <text x={x} y={y + 5} fill={color}>
          {value}
        </text>
      </g>
    );
  }
  function row(values: string[], y: number, focus: number[] = [], offset = 0) {
    const start = (288 - 42 * values.length) / 2 + offset;
    return values.map((v, i) => (
      <g key={i} transform={`translate(${start + i * 42},${y})`}>
        <rect
          width="37"
          height="37"
          rx="6"
          stroke={focus.includes(i) ? hot : faint}
          fill={focus.includes(i) ? "var(--tint)" : "var(--bg)"}
        />
        <text x="18.5" y="24" fill={focus.includes(i) ? hot : ink}>
          {v}
        </text>
      </g>
    ));
  }
  function draw() {
    switch (course.id) {
      case "first-light":
        return (
          <>
            {row(["3", "8", "5", "7"], 45, [2])}
            <text x="143" y="28" fill={green}>
              score &gt; 5
            </text>
            <text x="143" y="110">
              count = 1 so far
            </text>
          </>
        );
      case "under-the-hood":
        return (
          <>
            {row(["4", "9", "2", ""], 15, [2])}
            {row(["7", "4", "9", "2"], 81, [0])}
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M${78 + 42 * i} 55l38 23h-8m8 0-3-8`}
                stroke={green}
                fill="none"
              />
            ))}
          </>
        );
      case "split-second":
        return (
          <>
            {row(["1", "4", "4", "4", "8"], 49, [1, 2, 3])}
            <text x="144" y="27" fill={green}>
              upper_bound(4)
            </text>
            {[0, 1, 2, 3, 4].map((i) => (
              <text key={i} x={58 + 42 * i} y="108" fill="var(--dim)">
                {i}
              </text>
            ))}
          </>
        );
      case "moving-targets":
        return (
          <>
            {row(["2", "5", "1", "6"], 47, [0, 3])}
            <path
              d="M60 39v-9h121v9M102 93v9h121v-9"
              stroke={green}
              strokeWidth="2"
              fill="none"
            />
            <text x="120" y="21">
              8
            </text>
            <text x="162" y="122">
              ?
            </text>
          </>
        );
      case "rabbit-hole":
        return (
          <>
            <path
              d="M144 22l-58 43m58-43 58 43M86 65l-36 42m36-42 36 42"
              stroke={faint}
              strokeWidth="2"
            />
            {node(144, 22, "(")}
            {node(86, 65, "((")}
            {node(202, 65, "()")}
            {node(50, 107, "(((")}
            {node(122, 107, "(()", hot)}
          </>
        );
      case "root-access":
        return (
          <>
            <path
              d="M60 104l46-42 46 42M106 62l66-40 61 40"
              stroke={faint}
              strokeWidth="2"
              fill="none"
            />
            {node(60, 104, "2")}
            {node(152, 104, "3")}
            {node(106, 62, "5", hot)}
            {node(233, 62, "8")}
            {node(172, 22, "?", hot)}
          </>
        );
      case "six-degrees":
        return (
          <>
            <path
              d="M50 93L144 24 238 93Z"
              stroke={faint}
              strokeWidth="2"
              fill="none"
            />
            {node(50, 93, "A")}
            {node(144, 24, "B", hot)}
            {node(238, 93, "C")}
            <text x="84" y="48">
              2
            </text>
            <text x="204" y="48">
              3
            </text>
            <text x="144" y="114">
              9
            </text>
          </>
        );
      case "deja-vu":
        return (
          <>
            {[1, 3, 4].map((v, i) => node(88 + 56 * i, 38, String(v)))}
            <text x="144" y="91" fill={hot}>
              4 + 1 + 1 = 6
            </text>
            <text x="144" y="115">
              Can you use fewer?
            </text>
          </>
        );
      case "signal-hunt":
        return (
          <>
            {row([..."ababa"], 47, [2])}
            <path
              d="M39 38v-9h121v9m-37 55v9h121v-9"
              stroke={green}
              strokeWidth="2"
              fill="none"
            />
            <text x="100" y="21">
              aba
            </text>
            <text x="184" y="121">
              aba
            </text>
          </>
        );
      case "final-round":
        return (
          <>
            <path
              d="M86 32H202V98H86Z"
              stroke={faint}
              strokeWidth="2"
              fill="none"
            />
            {node(86, 32, "1", hot)}
            {node(202, 32, "8")}
            {node(86, 98, "3")}
            {node(202, 98, "5", hot)}
            <text x="37" y="37">
              Start
            </text>
            <text x="249" y="103">
              End
            </text>
          </>
        );
    }
  }
  return (
    <svg
      viewBox="0 0 288 130"
      aria-hidden="true"
      textAnchor="middle"
      fontFamily="monospace"
      fontSize="14"
      fill={ink}
    >
      {draw()}
    </svg>
  );
}
