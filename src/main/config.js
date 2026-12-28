const path = require("node:path");

const APP_NAME = "AnantaAI Harness";
const APP_SCHEME = "app";
const APP_ORIGIN = `${APP_SCHEME}://renderer`;
const APP_URL = `${APP_ORIGIN}/index.html`;

const RENDERER_DIR = path.join(__dirname, "..", "renderer");
const PRELOAD_PATH = path.join(__dirname, "..", "preload", "index.js");
const APP_ICON_PATH = path.join(RENDERER_DIR, "assets", "logo.png");

const OLLAMA_BASE_URL = "http://localhost:11434";

module.exports = {
  APP_NAME,
  APP_SCHEME,
  APP_ORIGIN,
  APP_URL,
  RENDERER_DIR,
  PRELOAD_PATH,
  APP_ICON_PATH,
  OLLAMA_BASE_URL,
};
