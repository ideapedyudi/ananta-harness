import { ipcMain } from "electron";
import {
  checkForUpdates,
  downloadUpdate,
  quitAndInstall,
  setupUpdater,
} from "../services/updater";

export function registerUpdateHandlers(): void {
  setupUpdater();
  ipcMain.handle("update:check", () => checkForUpdates());
  ipcMain.handle("update:download", () => downloadUpdate());
  ipcMain.handle("update:quit-and-install", () => quitAndInstall());
}
