import { execFile } from "node:child_process";
import type { GpuStats } from "../../shared/api.types";

const MIB = 1024 * 1024;
const NVIDIA_FIELDS = "name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw";

// Uses WMI classes (their names do not depend on the Windows display language, unlike Get-Counter)
const WINDOWS_SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
$controllers = @(Get-CimInstance Win32_VideoController | ForEach-Object { [pscustomobject]@{ name = $_.Name; ram = $_.AdapterRAM } })
$engines = @(Get-CimInstance Win32_PerfFormattedData_GPUPerfCntrs_GPUEngine | ForEach-Object { [pscustomobject]@{ n = $_.Name; v = $_.UtilizationPercentage } })
$memory = @(Get-CimInstance Win32_PerfFormattedData_GPUPerfCntrs_GPUAdapterMemory | ForEach-Object { [pscustomobject]@{ n = $_.Name; v = $_.DedicatedUsage } })
[pscustomobject]@{ controllers = $controllers; engines = $engines; memory = $memory } | ConvertTo-Json -Depth 4 -Compress
`;
const WINDOWS_ENCODED_SCRIPT = Buffer.from(WINDOWS_SCRIPT, "utf16le").toString("base64");

let nvidiaSmiMissing = false;

interface WmiRow {
  n: string;
  v: number;
}

interface WmiController {
  name: string;
  ram?: number;
}

interface WmiData {
  controllers?: WmiController[];
  engines?: WmiRow[];
  memory?: WmiRow[];
}

function run(file: string, args: string[]): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    execFile(file, args, { timeout: 8000, windowsHide: true }, (err, stdout) => {
      if (err) reject(err);
      else resolve(stdout);
    });
  });
}

function toNumber(value: string | undefined): number | null {
  if (value === undefined) return null;
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : null;
}

function toBytes(value: string | undefined): number | null {
  const n = toNumber(value);
  return n === null ? null : n * MIB;
}

async function queryNvidia(): Promise<GpuStats | null> {
  const stdout = await run("nvidia-smi", [`--query-gpu=${NVIDIA_FIELDS}`, "--format=csv,noheader,nounits"]);
  const line = stdout.trim().split(/\r?\n/)[0];
  if (!line) return null;

  const [name, utilization, used, total, temperature, power] = line.split(",").map((s) => s.trim());
  return {
    name: name ?? "",
    utilization: toNumber(utilization),
    memoryUsed: toBytes(used),
    memoryTotal: toBytes(total),
    temperature: toNumber(temperature),
    power: toNumber(power),
    source: "nvidia-smi",
  };
}

function adapterIndex(instanceName: string): number {
  const match = /phys_(\d+)/.exec(instanceName || "");
  return match ? Number(match[1]) : 0;
}

function sumByAdapter(rows: WmiRow[]): Map<number, number> {
  const totals = new Map<number, number>();
  for (const row of rows) {
    const key = adapterIndex(row.n);
    totals.set(key, (totals.get(key) || 0) + (Number(row.v) || 0));
  }
  return totals;
}

async function queryWindows(): Promise<GpuStats | null> {
  const stdout = await run("powershell.exe", [
    "-NoProfile",
    "-NonInteractive",
    "-ExecutionPolicy",
    "Bypass",
    "-EncodedCommand",
    WINDOWS_ENCODED_SCRIPT,
  ]);
  const data = JSON.parse(stdout) as WmiData;
  const controllers = data.controllers || [];
  if (!controllers.length) return null;

  const engines = sumByAdapter(data.engines || []);
  const memory = sumByAdapter(data.memory || []);
  const indexes = [...new Set([...engines.keys(), ...memory.keys()])];
  const busiest = indexes.reduce(
    (best, idx) => ((engines.get(idx) || 0) > (engines.get(best) || 0) ? idx : best),
    indexes[0] ?? 0,
  );

  const controller =
    controllers[busiest] ||
    controllers.find((c) => !/basic display/i.test(c.name)) ||
    controllers[0];
  const ram = Number(controller?.ram) || 0;

  return {
    name: controller?.name ?? "",
    utilization: indexes.length ? Math.min(100, engines.get(busiest) || 0) : null,
    memoryUsed: memory.get(busiest) ?? null,
    memoryTotal: ram > 0 ? ram : null,
    temperature: null,
    power: null,
    source: "windows",
  };
}

export async function getGpuStats(): Promise<GpuStats | null> {
  if (!nvidiaSmiMissing) {
    try {
      const stats = await queryNvidia();
      if (stats) return stats;
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") {
        nvidiaSmiMissing = true;
      }
    }
  }

  if (process.platform !== "win32") return null;
  try {
    return await queryWindows();
  } catch {
    return null;
  }
}
