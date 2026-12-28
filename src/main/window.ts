import { BrowserWindow, shell } from "electron";
import { APP_ICON_PATH, APP_NAME, APP_ORIGIN, APP_URL, PRELOAD_PATH } from "./config";

function openExternal(url: string): void {
  if (/^https?:\/\//.test(url)) shell.openExternal(url);
}

export function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 380,
    minHeight: 500,
    title: APP_NAME,
    icon: APP_ICON_PATH,
    backgroundColor: "#ffffff",
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once("ready-to-show", () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(APP_ORIGIN)) {
      event.preventDefault();
      openExternal(url);
    }
  });

  win.loadURL(APP_URL);
  return win;
}
