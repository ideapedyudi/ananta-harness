import * as path from "node:path";

export const APP_NAME = "AnantaAI Harness";
export const APP_SCHEME = "app";
export const APP_ORIGIN = `${APP_SCHEME}://renderer`;
export const APP_URL = `${APP_ORIGIN}/index.html`;

export const RENDERER_DIR = path.join(__dirname, "..", "renderer");
export const PRELOAD_PATH = path.join(__dirname, "..", "preload", "index.js");
export const APP_ICON_PATH = path.join(RENDERER_DIR, "assets", "logo.png");

export const OLLAMA_BASE_URL = "http://localhost:11434";
