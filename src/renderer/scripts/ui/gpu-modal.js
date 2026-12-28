import { t } from "../i18n/index.js";
import { HISTORY_SIZE, gpuState, onGpuUpdate } from "../state/gpu.js";
import { renderChart } from "./chart.js";
import { openModal } from "./modal.js";

const GB = 1024 ** 3;
const $ = (id) => document.getElementById(id);

const percent = (v) => (v == null ? "N/A" : `${Math.round(v)}%`);
const celsius = (v) => (v == null ? "N/A" : `${v}°C`);

function vramPercent(sample) {
  return sample.memoryTotal ? (sample.memoryUsed / sample.memoryTotal) * 100 : null;
}

function renderModal() {
  const { ready, latest, history } = gpuState;
  const stats = latest || {};

  $("gpuModalName").textContent = ready ? latest?.name || t("gpu.notFound") : t("gpu.detecting");

  $("gpuStatUtil").textContent = percent(stats.utilization);
  $("gpuStatVram").textContent = stats.memoryTotal
    ? `${(stats.memoryUsed / GB).toFixed(1)} / ${(stats.memoryTotal / GB).toFixed(1)} GB`
    : "N/A";
  $("gpuStatTemp").textContent = celsius(stats.temperature);
  $("gpuStatPower").textContent = stats.power == null ? "N/A" : `${Math.round(stats.power)} W`;

  renderChart($("gpuChartUtil"), history.map((s) => s.utilization), { max: 100, slots: HISTORY_SIZE });
  renderChart($("gpuChartVram"), history.map(vramPercent), { max: 100, slots: HISTORY_SIZE });
  renderChart($("gpuChartTemp"), history.map((s) => s.temperature), { max: 100, slots: HISTORY_SIZE });

  $("gpuNowUtil").textContent = percent(stats.utilization);
  $("gpuNowVram").textContent = percent(vramPercent(stats));
  $("gpuNowTemp").textContent = celsius(stats.temperature);
}

export function openGpuModal() {
  renderModal();
  openModal("gpuModal");
}

export function initGpuModal() {
  onGpuUpdate(() => {
    if ($("gpuModal").classList.contains("show")) renderModal();
  });
}
