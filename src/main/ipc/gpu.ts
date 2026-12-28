import { ipcMain } from "electron";
import { getGpuStats } from "../services/gpu";

export function registerGpuHandlers(): void {
  ipcMain.handle("gpu:stats", () => getGpuStats());
}
