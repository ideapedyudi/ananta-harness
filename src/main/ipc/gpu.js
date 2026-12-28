const { ipcMain } = require("electron");
const { getGpuStats } = require("../services/gpu");

function registerGpuHandlers() {
  ipcMain.handle("gpu:stats", () => getGpuStats());
}

module.exports = { registerGpuHandlers };
