export type LoopFrame = { processed: number; sum: number; next: number | null; prefix: number[] };
/** Frames immediately before each loop check and after the final iteration. */
export function sumInvariantTrace(input: number[]): LoopFrame[] {
  let sum = 0;
  const frames: LoopFrame[] = [{ processed: 0, sum: 0, next: input[0] ?? null, prefix: [] }];
  for (let i = 0; i < input.length; i++) {
    sum += input[i];
    frames.push({ processed: i + 1, sum, next: input[i + 1] ?? null, prefix: input.slice(0, i + 1) });
  }
  return frames;
}
