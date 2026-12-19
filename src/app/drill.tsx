import { useState } from "react";
import { get } from "./course";
const signals = [
  [
    "A dashboard asks for totals over thousands of different date ranges. The daily totals never change. Which pattern makes each query constant time?",
    "prefix",
    "Store the balance at each day boundary once. Subtracting two balances answers any one range; a sliding window would still have to move between unrelated ranges.",
  ],
  [
    "Find the loudest contiguous five seconds of a long recording, measured by total energy in five consecutive samples. Which approach can reuse four samples at a time with constant extra storage?",
    "window",
    "Each shift drops one sample and adds one. A prefix array would work too, but it stores every boundary instead of one running total.",
  ],
  [
    "A sorted list contains item prices. In one linear pass, can two different items use your budget exactly?",
    "pair",
    "The cheapest and most expensive remaining prices bound the possible sums. If their sum is too high, even the cheapest partner cannot help the expensive item.",
  ],
  [
    "Events have sorted timestamps, including duplicates. Find the first event at or after noon in logarithmic time.",
    "lower",
    "The test “at or after noon” changes from false to true only once. Lower bound locates that transition even if no event happened exactly at noon.",
  ],
];
export default function Drill() {
  const [i, change] = useState(0),
    [guess, pick] = useState("");
  const [prompt, key, why] = signals[i];
  return (
    <details className="drill panel">
      <summary>
        Pattern recognition · {i + 1} / {signals.length}
      </summary>
      <p>{prompt}</p>
      <div className="wrap">
        {["window", "lower", "pair", "prefix"].map((k) => (
          <button
            className={guess === k ? "primary" : "secondary"}
            key={k}
            onClick={() => pick(k)}
          >
            {get(k).name}
          </button>
        ))}
      </div>
      {guess && (
        <>
          <p>
            <strong>
              {guess === key
                ? "Correct. "
                : `Consider ${get(key).name} instead. `}
            </strong>
            {why}
          </p>
          <div className="wrap">
            <a className="link grow" href={"#lesson/" + key}>
              Explore {get(key).name} →
            </a>
            <button
              className="secondary"
              onClick={() => {
                change((i + 1) % signals.length);
                pick("");
              }}
            >
              Next question
            </button>
          </div>
        </>
      )}
    </details>
  );
}
