import { UPDATE_CHECK_DELAY_MS } from "../config.js";
import type { UpdateEventMessage } from "../../../shared/api.types.js";

// Renderer-side update state; checking and downloading happen in the main process.
export type UpdateState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available"; version: string }
  | { status: "not-available"; version: string }
  | { status: "downloading"; version: string; percent: number }
  | { status: "downloaded"; version: string }
  | { status: "error" }
  | { status: "unsupported" };

type Listener = () => void;

let state: UpdateState = { status: "idle" };
let currentVersion = "";
let latestVersion = "";
const listeners = new Set<Listener>();

function setState(next: UpdateState): void {
  state = next;
  listeners.forEach((fn) => fn());
}

export function getUpdateState(): UpdateState {
  return state;
}

export function getCurrentVersion(): string {
  return currentVersion;
}

export function onUpdateStateChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function handleEvent(event: UpdateEventMessage): void {
  switch (event.type) {
    case "checking":
      setState({ status: "checking" });
      break;
    case "available":
      latestVersion = event.version ?? latestVersion;
      setState({ status: "available", version: latestVersion });
      break;
    case "not-available":
      setState({ status: "not-available", version: event.version ?? currentVersion });
      break;
    case "download-progress":
      setState({ status: "downloading", version: latestVersion, percent: event.percent ?? 0 });
      break;
    case "downloaded":
      latestVersion = event.version ?? latestVersion;
      setState({ status: "downloaded", version: latestVersion });
      break;
    case "error":
      setState({ status: "error" });
      break;
  }
}

export async function checkForUpdates(): Promise<void> {
  setState({ status: "checking" });
  try {
    const info = await window.anantaai.update.check();
    currentVersion = info.currentVersion;
    if (!info.supported) {
      setState({ status: "unsupported" });
      return;
    }
    if (state.status === "checking") {
      setState({ status: "not-available", version: currentVersion });
    }
  } catch {
    setState({ status: "error" });
  }
}

export async function downloadUpdate(): Promise<void> {
  setState({ status: "downloading", version: latestVersion, percent: 0 });
  try {
    await window.anantaai.update.download();
  } catch {
    setState({ status: "error" });
  }
}

export function quitAndInstall(): void {
  void window.anantaai.update.quitAndInstall().catch(() => undefined);
}

export function initUpdateService(): void {
  window.anantaai.update.onEvent(handleEvent);
  setTimeout(() => {
    void checkForUpdates();
  }, UPDATE_CHECK_DELAY_MS);
}
