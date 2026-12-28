import { t } from "../i18n/index.js";
import { HISTORY_SIZE, gpuState, onGpuUpdate } from "../state/gpu.js";
import type { GpuSample } from "../state/gpu.js";
import { renderChart } from "./chart.js";
import { openModal } from "./modal.js";

const GB = 1024 ** 3;

function $<T extends Element>(id: string): T {
  return document.getElementById(id) as unknown as T;
}

const percent = (v: number | null | undefined): string => (v == null ? "N/A" : `${Math.round(v)}%`);
const celsius = (v: number | null | undefined): string => (v == null ? "N/A" : `${Math.round(v)}°C`);

interface VramLike {
  memoryUsed: number | null;
  memoryTotal: number | null;
}

function vramPercent(sample: VramLike | null | undefined): number | null {
  if (!sample || !sample.memoryTotal || sample.memoryUsed == null) return null;
  return (sample.memoryUsed / sample.memoryTotal) * 100;
}

function renderModal(): void {
  const { ready, latest, history } = gpuState;
  const stats = latest;

  $("gpuModalName").textContent = ready ? latest?.name || t("gpu.notFound") : t("gpu.detecting");

  $("gpuStatUtil").textContent = percent(stats?.utilization);
  $("gpuStatVram").textContent =
    stats?.memoryTotal && stats.memoryUsed != null
      ? `${(stats.memoryUsed / GB).toFixed(1)} / ${(stats.memoryTotal / GB).toFixed(1)} GB`
      : "N/A";
  $("gpuStatTemp").textContent = celsius(stats?.temperature);
  $("gpuStatPower").textContent = stats?.power == null ? "N/A" : `${Math.round(stats.power)} W`;

  renderChart($<SVGSVGElement>("gpuChartUtil"), history.map((s: GpuSample) => s.utilization), { max: 100, slots: HISTORY_SIZE });
  renderChart($<SVGSVGElement>("gpuChartVram"), history.map((s: GpuSample) => vramPercent(s)), { max: 100, slots: HISTORY_SIZE });
  renderChart($<SVGSVGElement>("gpuChartTemp"), history.map((s: GpuSample) => s.temperature), { max: 100, slots: HISTORY_SIZE });

  $("gpuNowUtil").textContent = percent(stats?.utilization);
  $("gpuNowVram").textContent = percent(vramPercent(stats));
  $("gpuNowTemp").textContent = celsius(stats?.temperature);
}

export function openGpuModal(): void {
  renderModal();
  openModal("gpuModal");
}

export function initGpuModal(): void {
  onGpuUpdate(() => {
    if ($("gpuModal").classList.contains("show")) renderModal();
  });
}
