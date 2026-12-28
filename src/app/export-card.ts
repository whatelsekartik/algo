// One-click Export Card PNG: a crisp monochrome editorial card drawn on
// Canvas (1200x630, 2x for sharpness) — title, the head-to-head metric
// comparison, a compact trace visual (ops/value series as hairline bars)
// and the Algoground URL watermark. Client-only; no server rendering.

export type ExportCardData = {
  title: string;
  subtitle?: string;
  /** Left lane: label, headline metric, series for the mini trace visual. */
  left: { label: string; metric: string; series: number[] };
  right: { label: string; metric: string; series: number[] };
  footer?: string[];
};

const W = 1200;
const H = 630;

function seriesBars(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  series: number[],
  invert: boolean,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = "#111";
  ctx.fillStyle = "#111";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  if (series.length) {
    const max = Math.max(...series, 1);
    const bw = w / series.length;
    series.forEach((v, i) => {
      const bh = Math.max(2, (Math.abs(v) / max) * (h - 8));
      const bx = x + i * bw + 0.5;
      const by = invert ? y + 4 : y + h - 4 - bh;
      ctx.fillStyle = invert ? "#fff" : "#111";
      ctx.strokeStyle = "#111";
      ctx.fillRect(bx, by, Math.max(1, bw - 1), bh);
      if (invert) ctx.strokeRect(bx, by, Math.max(1, bw - 1), bh);
    });
  }
  ctx.restore();
}

export function drawExportCard(data: ExportCardData): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);

  // Paper + ink frame (editorial B/W blueprint).
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.fillStyle = "#111";
  ctx.textBaseline = "alphabetic";
  ctx.font = "600 15px ui-monospace, monospace";
  ctx.fillText("ALGOGROUND · PATTERN ARENA / STUDIO", 52, 66);
  ctx.font = "700 52px Georgia, serif";
  ctx.fillText(data.title.slice(0, 42), 50, 132);
  if (data.subtitle) {
    ctx.font = "400 22px ui-monospace, monospace";
    ctx.fillStyle = "#444";
    ctx.fillText(data.subtitle.slice(0, 96), 52, 168);
    ctx.fillStyle = "#111";
  }

  const lanes = [
    { ...data.left, x: 52, invert: false },
    { ...data.right, x: W / 2 + 24, invert: true },
  ];
  for (const lane of lanes) {
    ctx.font = "600 19px ui-monospace, monospace";
    ctx.fillText(lane.label.slice(0, 40), lane.x, 232);
    ctx.font = "700 44px Georgia, serif";
    ctx.fillText(lane.metric.slice(0, 24), lane.x, 288);
    seriesBars(ctx, lane.x, 316, W / 2 - 76, 170, lane.series, lane.invert);
    ctx.font = "400 15px ui-monospace, monospace";
    ctx.fillStyle = "#555";
    ctx.fillText(
      lane.invert
        ? "inverted = optimal / second lane"
        : "solid = brute force / first lane",
      lane.x,
      522,
    );
    ctx.fillStyle = "#111";
  }
  ctx.beginPath();
  ctx.moveTo(W / 2, 200);
  ctx.lineTo(W / 2, 516);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = "400 17px ui-monospace, monospace";
  (data.footer ?? []).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line.slice(0, 110), 52, 556 + i * 24);
  });
  ctx.font = "600 16px ui-monospace, monospace";
  const url = "algoground.in";
  ctx.fillText(url, W - 52 - ctx.measureText(url).width, H - 44);
  return canvas;
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename.endsWith(".png") ? filename : filename + ".png";
  a.click();
}

/** Ops series sampled from a race lane's steps (compact trace visual). */
export function opsSeries(ops: number[], cap = 48): number[] {
  if (ops.length <= cap) return ops;
  const out: number[] = [];
  for (let i = 0; i < cap; i++)
    out.push(ops[Math.floor((i * ops.length) / cap)] ?? 0);
  return out;
}
