export const HISTORY_SIZE = 60;

export const gpuState = {
  ready: false,
  latest: null,
  history: [],
};

const listeners = new Set();

export function onGpuUpdate(fn) {
  listeners.add(fn);
}

export function pushGpuStats(stats) {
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
