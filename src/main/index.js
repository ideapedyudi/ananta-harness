const { app, BrowserWindow } = require("electron");
const { createMainWindow } = require("./window");
const { registerAppScheme, registerAppProtocol } = require("./protocol");
const { registerOllamaHandlers } = require("./ipc/ollama");
const { registerGpuHandlers } = require("./ipc/gpu");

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
