import { app, BrowserWindow } from "electron";
import { createMainWindow } from "./window";
import { registerAppProtocol, registerAppScheme } from "./protocol";
import { registerGpuHandlers } from "./ipc/gpu";
import { registerOllamaHandlers } from "./ipc/ollama";

registerAppScheme();

app.whenReady().then(() => {
  registerAppProtocol();
  registerOllamaHandlers();
  registerGpuHandlers();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
