import { t } from "../i18n/index.js";
import { gpuState, onGpuUpdate } from "../state/gpu.js";
import { els } from "./dom.js";
import { openGpuModal } from "./gpu-modal.js";

export function refreshGpuChip(): void {
  const { ready, latest } = gpuState;
  const utilization = latest?.utilization;

  els.gpuName.textContent = ready ? latest?.name || t("gpu.notFound") : t("gpu.detecting");
  els.gpuUtil.textContent = utilization != null ? `${Math.round(utilization)}%` : "";
}

export function initGpuChip(): void {
  onGpuUpdate(refreshGpuChip);
  els.gpuChip.addEventListener("click", openGpuModal);
  refreshGpuChip();
}
