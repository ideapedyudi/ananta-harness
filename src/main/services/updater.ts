import { app, BrowserWindow } from "electron";
import { autoUpdater } from "electron-updater";
import type { ProgressInfo, UpdateInfo } from "electron-updater";
import type { UpdateCheckInfo, UpdateEventMessage } from "../../shared/api.types";

const EVENT_CHANNEL = "update:event";

let configured = false;

function emit(event: UpdateEventMessage): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.webContents.isDestroyed()) {
      win.webContents.send(EVENT_CHANNEL, event);
    }
  }
}

function emitError(err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  emit({ type: "error", message });
}

// Wire electron-updater exactly once. Updates are downloaded manually
// (autoDownload off) and installed only when the user confirms the restart.
export function setupUpdater(): void {
  if (configured) return;
  configured = true;

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowPrerelease = false;

  autoUpdater.on("checking-for-update", () => emit({ type: "checking" }));
  autoUpdater.on("update-available", (info: UpdateInfo) =>
    emit({ type: "available", version: info.version }),
  );
  autoUpdater.on("update-not-available", (info: UpdateInfo) =>
    emit({ type: "not-available", version: info.version }),
  );
  autoUpdater.on("download-progress", (progress: ProgressInfo) =>
    emit({ type: "download-progress", percent: Math.round(progress.percent) }),
  );
  autoUpdater.on("update-downloaded", (info: UpdateInfo) =>
    emit({ type: "downloaded", version: info.version }),
  );
  autoUpdater.on("error", emitError);
}

// The updater is only active in packaged builds; in development it stays inert.
export function isUpdateSupported(): boolean {
  setupUpdater();
  return autoUpdater.isUpdaterActive();
}

export async function checkForUpdates(): Promise<UpdateCheckInfo> {
  setupUpdater();
  const supported = autoUpdater.isUpdaterActive();
  if (supported) {
    try {
      await autoUpdater.checkForUpdates();
    } catch (err) {
      emitError(err);
    }
  }
  return { supported, currentVersion: app.getVersion() };
}

export async function downloadUpdate(): Promise<void> {
  setupUpdater();
  if (!autoUpdater.isUpdaterActive()) return;
  try {
    await autoUpdater.downloadUpdate();
  } catch (err) {
    emitError(err);
  }
}

export function quitAndInstall(): void {
  setupUpdater();
  if (autoUpdater.isUpdaterActive()) autoUpdater.quitAndInstall();
}
