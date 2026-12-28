import { t } from "../i18n/index.js";
import { listModels } from "../services/ollama.js";
import { els } from "./dom.js";
import { setModelList } from "./model-picker.js";

let status = { kind: "", key: "status.checking" };

function renderStatus() {
  els.statusDot.className = "dot " + status.kind;
  els.statusText.textContent = t(status.key);
}

export function setStatus(kind, key) {
  status = { kind, key };
  renderStatus();
}

export function refreshStatus() {
  renderStatus();
}

export async function refreshModels() {
  try {
    const names = await listModels();
    setModelList(names);

    setStatus("ok", "status.connected");
  } catch {
    setStatus("err", "status.disconnected");
  }
}

export function initTopbar() {
  renderStatus();
}
