import { GPU_POLL_MS } from "../config.js";
import { pushGpuStats } from "../state/gpu.js";

let busy = false;

async function poll() {
  if (busy) return;
  busy = true;
  try {
    pushGpuStats(await window.anantaai.gpu.stats());
  } catch {
    pushGpuStats(null);
  } finally {
    busy = false;
  }
}

export function startGpuPolling() {
  poll();
  setInterval(poll, GPU_POLL_MS);
}
