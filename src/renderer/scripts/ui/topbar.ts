import { t } from "../i18n/index.js";
import { listModels } from "../services/ollama.js";
import { els } from "./dom.js";
import { setModelList } from "./model-picker.js";

interface StatusState {
  kind: string;
  key: string;
}

let status: StatusState = { kind: "", key: "status.checking" };

function renderStatus(): void {
  els.statusText.textContent = t(status.key);
}

export function setStatus(kind: string, key: string): void {
  status = { kind, key };
  renderStatus();
}

export function refreshStatus(): void {
  renderStatus();
}

export async function refreshModels(): Promise<void> {
  try {
    const names = await listModels();
    setModelList(names);

    setStatus("ok", "status.connected");
  } catch {
    setStatus("err", "status.disconnected");
  }
}

export function initTopbar(): void {
  renderStatus();
}
