import { motion } from "motion/react";

export const colors = ["#548fff", "#a77aff", "#3ddbc1", "#ff9b50"];
export function Art({ i }: { i: number }) {
  const color = colors[i];
  const nodes = [
    [122, 19],
    [71, 58],
    [174, 55],
    [37, 102],
    [102, 111],
    [154, 97],
    [211, 94],
  ];
  function cube(x: number, y: number, k: number) {
    return (
      <g transform={`translate(${x} ${y})`} key={k}>
        <path d="M0 0l21 -11 21 11v24L21 35 0 24Z" fill="#291b16" />
        <path d="M0 0l21 -11 21 11-21 11Z" fill={`url(#g${i})`} />
        <path d="M0 0l21 11v24L0 24Z" fill={color} fillOpacity=".32" />
        <path d="M42 0L21 11v24L42 24Z" fill={color} fillOpacity=".08" />
      </g>
    );
  }
  return (
    <svg
      className="art"
      viewBox="0 0 244 136"
      fill="none"
      stroke={color}
      strokeWidth="1.2"
      strokeLinejoin="round"
      aria-hidden
    >
      <defs>
        <linearGradient id={"g" + i} x2="1" y2="1">
          <stop stopColor={color} stopOpacity=".67" />
          <stop offset="1" stopColor={color} stopOpacity=".09" />
        </linearGradient>
        <radialGradient id={"n" + i} cx=".3" cy=".2" r=".86">
          <stop stopColor="#b8ffee" />
          <stop offset=".38" stopColor={color} />
          <stop offset="1" stopColor="#085950" />
        </radialGradient>
      </defs>
      <g strokeOpacity=".24" strokeWidth=".9">
        {Array.from({ length: 11 }, (_, j) => (
          <path
            key={j}
            d={`M-40 ${j * 22 - 120}l325 164M-40 ${j * 22 + 44}l325 -164`}
          />
        ))}
      </g>
      <path
        d="M10 68h33m157 0h34M122 0v136"
        strokeDasharray="3 5"
        opacity=".4"
      />
      {i === 0 ? (
        <g transform="translate(57 32) skewY(-10)">
          <rect x="-7" y="-4" width="124" height="91" rx="8" fill="#163478" />
          <rect width="125" height="91" rx="8" fill="#0c1934" />
          <rect width="125" height="91" rx="8" fill="url(#g0)" opacity=".6" />
          <path d="M0 19H125" />
          {[10, 18, 26].map((x) => (
            <circle cx={x} cy="10" r="1.8" fill={color} key={x} />
          ))}
          <path
            d="M43 40L27 54l16 14m38-28 16 14-16 14M69 34L55 74"
            strokeLinecap="round"
            strokeWidth="5"
            stroke="#99c7ff"
          />
        </g>
      ) : i === 1 ? (
        [2, 1, 0].map((k) => (
          <g key={k} transform={`translate(122 ${43 + k * 22})`}>
            <path d="M-66 0V7L0 40 66 7V0" fill="#442088" />
            <path d="M-66 0L0 -33 66 0 0 33Z" fill="#201442" />
            <path d="M-66 0L0 -33 66 0 0 33Z" fill="url(#g1)" />
            <path d="M0 33v7M-66 0L0 33 66 0" stroke="#cbabff" />
          </g>
        ))
      ) : i === 2 ? (
        <g strokeWidth="2.3">
          {nodes.slice(1).map(([x, y], j) => (
            <path
              key={x}
              d={`M${nodes[Math.floor(j / 2)].join(" ")}L${x} ${y}`}
            />
          ))}
          {nodes.map(([x, y], k) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={k === 0 ? 12 : k < 3 ? 10 : 8}
              fill="url(#n2)"
              stroke="#71ffe4"
              strokeWidth="1"
            />
          ))}
        </g>
      ) : (
        <g>
          {[
            [100, 35],
            [75, 48],
            [125, 48],
            [50, 61],
            [100, 61],
            [150, 61],
            [75, 74],
            [125, 74],
            [100, 87],
            [100, 32],
            [100, 5],
          ].map(([x, y], k) => cube(x, y + 6, k))}
        </g>
      )}
    </svg>
  );
}
export function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <motion.path
        d="M1 29 14 5q3-5 6 0l13 24h-8L17 13 9 29Z"
        fill="#ff602c"
        initial={{ pathLength: 0, opacity: 0.25 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: "easeInOut" }}
      />
      <motion.path
        d="m12 29 5-10 5 10Z"
        fill="currentColor"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.4 }}
      />
    </svg>
  );
}
