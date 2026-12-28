import { t } from "../i18n/index.js";
import { gpuState, onGpuUpdate } from "../state/gpu.js";
import { els } from "./dom.js";
import { openGpuModal } from "./gpu-modal.js";

export function refreshGpuChip() {
  const { ready, latest } = gpuState;
  const hasUtil = latest && latest.utilization != null;

  els.gpuName.textContent = ready ? latest?.name || t("gpu.notFound") : t("gpu.detecting");
  els.gpuUtil.textContent = hasUtil ? `${Math.round(latest.utilization)}%` : "";
}

export function initGpuChip() {
  onGpuUpdate(refreshGpuChip);
  els.gpuChip.addEventListener("click", openGpuModal);
  refreshGpuChip();
}
