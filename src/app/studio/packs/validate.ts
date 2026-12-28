import { advance, initial, type Step } from "../events.ts";
import type { Run } from "../sandbox.ts";

// The worker boundary has already checked scalar types and patch keys.
// Validate references against the accumulated scene, including partial updates.
export function validateReplay(run: Run, source: string) {
  if (run.truncated)
    throw Error("Replay limit exceeded. Reduce input or record fewer events.");
  let scene = initial;
  const lines = source.split("\n").length;
  for (const [i, event] of run.events.entries()) {
    const reject = (reason: string): never => {
      throw Error("Frame " + (i + 1) + " · " + reason);
    };
    if (event.source > lines) reject("Unknown source line");
    if (event.cell) checkCell(event, scene, reject);
    scene = advance(scene, event);
    const n = scene.nodes.length;
    const length = scene.board.length
      ? scene.board.reduce((sum, row) => sum + row.length, 0)
      : scene.values.length;
    if ([...scene.active, ...scene.fixed].some((k) => k >= length))
      reject("Invalid highlighted index");
    if (
      scene.edges.some(([u, v]) => u >= n || v >= n) ||
      [...scene.current, ...scene.visited].some((k) => k >= n)
    )
      reject("Unknown vertex");
    if (
      [...scene.selected, ...scene.rejected].some(
        (k) => k >= scene.edges.length,
      )
    )
      reject("Unknown edge");
    if (
      Array.isArray(scene.vars.next) &&
      scene.vars.next.some(
        (j) => !Number.isInteger(j) || Number(j) < -1 || Number(j) >= length,
      )
    )
      reject("Invalid list link");
  }
}
function checkCell(
  event: Step,
  scene: typeof initial,
  reject: (s: string) => never,
) {
  const {
    at: [r, c],
    deps,
  } = event.cell!;
  if (
    r >= (event.patch.rows ?? scene.rows).length ||
    c >= (event.patch.cols ?? scene.cols).length
  )
    reject("Cell outside table");
  if (deps.some((dep) => !scene.cells.has(dep.join())))
    reject("Dependency has not been computed");
}
