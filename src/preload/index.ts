import { contextBridge, ipcRenderer } from "electron";
import type {
  AnantaAIApi,
  OllamaChatChunk,
  OllamaChatRequestBody,
  OllamaEventMessage,
  UpdateEventMessage,
} from "../shared/api.types";

const OLLAMA_EVENT_CHANNEL = "ollama:event";
const UPDATE_EVENT_CHANNEL = "update:event";

function chat(
  requestId: string,
  body: OllamaChatRequestBody,
  onChunk: (chunk: OllamaChatChunk) => void,
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const listener = (_event: unknown, msg: OllamaEventMessage): void => {
      if (msg.requestId !== requestId) return;

      if (msg.type === "chunk") {
        if (msg.chunk) onChunk(msg.chunk);
        return;
      }

      ipcRenderer.removeListener(OLLAMA_EVENT_CHANNEL, listener);
      if (msg.type === "error") reject(new Error(msg.message || "Ollama error"));
      else resolve(msg.type);
    };

    ipcRenderer.on(OLLAMA_EVENT_CHANNEL, listener);
    ipcRenderer.invoke("ollama:chat", { requestId, body }).catch((err: unknown) => {
      ipcRenderer.removeListener(OLLAMA_EVENT_CHANNEL, listener);
      reject(err instanceof Error ? err : new Error(String(err)));
    });
  });
}

function onUpdateEvent(callback: (event: UpdateEventMessage) => void): () => void {
  const listener = (_event: unknown, msg: UpdateEventMessage): void => {
    callback(msg);
  };
  ipcRenderer.on(UPDATE_EVENT_CHANNEL, listener);
  return () => {
    ipcRenderer.removeListener(UPDATE_EVENT_CHANNEL, listener);
  };
}

const api: AnantaAIApi = {
  ollama: {
    listModels: () => ipcRenderer.invoke("ollama:list-models"),
    chat,
    abort: (requestId: string) => ipcRenderer.invoke("ollama:abort", requestId),
  },
  gpu: {
    stats: () => ipcRenderer.invoke("gpu:stats"),
  },
  update: {
    check: () => ipcRenderer.invoke("update:check"),
    download: () => ipcRenderer.invoke("update:download"),
    quitAndInstall: () => ipcRenderer.invoke("update:quit-and-install"),
    onEvent: onUpdateEvent,
  },
};

contextBridge.exposeInMainWorld("anantaai", api);
