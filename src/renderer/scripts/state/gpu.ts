import type { GpuStats } from "../../../shared/api.types.js";

export const HISTORY_SIZE = 60;

export interface GpuSample {
  utilization: number | null;
  memoryUsed: number | null;
  memoryTotal: number | null;
  temperature: number | null;
  power: number | null;
}

export interface GpuState {
  ready: boolean;
  latest: GpuStats | null;
  history: GpuSample[];
}

type GpuListener = (state: GpuState) => void;

export const gpuState: GpuState = {
  ready: false,
  latest: null,
  history: [],
};

const listeners = new Set<GpuListener>();

export function onGpuUpdate(fn: GpuListener): void {
  listeners.add(fn);
}

export function pushGpuStats(stats: GpuStats | null): void {
  gpuState.ready = true;
  gpuState.latest = stats;
  gpuState.history.push({
    utilization: stats?.utilization ?? null,
    memoryUsed: stats?.memoryUsed ?? null,
    memoryTotal: stats?.memoryTotal ?? null,
    temperature: stats?.temperature ?? null,
    power: stats?.power ?? null,
  });
  if (gpuState.history.length > HISTORY_SIZE) gpuState.history.shift();
  listeners.forEach((fn) => fn(gpuState));
}
