const WIDTH = 300;
const HEIGHT = 100;

type Point = [number, number];

export function renderChart(
  svg: SVGSVGElement,
  values: Array<number | null>,
  { max, slots }: { max: number; slots: number },
): void {
  const step = slots > 1 ? WIDTH / (slots - 1) : WIDTH;
  const offset = slots - values.length;

  const points: Array<Point | null> = values.map((v, i) => {
    if (v == null) return null;
    const clamped = Math.min(Math.max(v, 0), max);
    return [(offset + i) * step, HEIGHT - (clamped / max) * HEIGHT];
  });

  // Pisahkan jadi segmen supaya sampel kosong (null) tampil sebagai celah
  const runs: Point[][] = [];
  let run: Point[] = [];
  for (const p of points) {
    if (p) {
      run.push(p);
    } else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);

  const fmt = ([x, y]: Point): string => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const linePath = runs.map((r) => "M" + r.map(fmt).join(" L")).join(" ");
  const areaPath = runs
    .map((r) => {
      const first = r[0]?.[0].toFixed(1) ?? "0";
      const last = r[r.length - 1]?.[0].toFixed(1) ?? "0";
      return `M${first} ${HEIGHT} L${r.map(fmt).join(" L")} L${last} ${HEIGHT} Z`;
    })
    .join(" ");

  svg.setAttribute("viewBox", `0 0 ${WIDTH} ${HEIGHT}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML =
    `<line class="grid" x1="0" x2="${WIDTH}" y1="0.5" y2="0.5"></line>` +
    `<line class="grid" x1="0" x2="${WIDTH}" y1="${HEIGHT / 2}" y2="${HEIGHT / 2}"></line>` +
    `<line class="grid" x1="0" x2="${WIDTH}" y1="${HEIGHT - 0.5}" y2="${HEIGHT - 0.5}"></line>` +
    `<path class="area" d="${areaPath}"></path>` +
    `<path class="line" d="${linePath}"></path>`;
}
