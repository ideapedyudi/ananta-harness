import { app, BrowserWindow } from "electron";
import { createMainWindow } from "./window";
import { registerAppProtocol, registerAppScheme } from "./protocol";
import { registerGpuHandlers } from "./ipc/gpu";
import { registerOllamaHandlers } from "./ipc/ollama";
import { registerUpdateHandlers } from "./ipc/updater";

registerAppScheme();

app.whenReady().then(() => {
  registerAppProtocol();
  registerOllamaHandlers();
  registerGpuHandlers();
  registerUpdateHandlers();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
