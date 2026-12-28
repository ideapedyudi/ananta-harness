import { ipcMain } from "electron";
import type { IpcMainInvokeEvent } from "electron";
import * as ollama from "../services/ollama";
import type { OllamaChatRequestBody, OllamaEventMessage } from "../../shared/api.types";

const EVENT_CHANNEL = "ollama:event";
const activeRequests = new Map<string, AbortController>();

interface ChatPayload {
  requestId: string;
  body: OllamaChatRequestBody;
}

export function registerOllamaHandlers(): void {
  ipcMain.handle("ollama:list-models", () => ollama.listModels());

  ipcMain.handle("ollama:chat", (event: IpcMainInvokeEvent, { requestId, body }: ChatPayload) => {
    const controller = new AbortController();
    activeRequests.set(requestId, controller);

    const emit = (payload: Omit<OllamaEventMessage, "requestId">): void => {
      if (!event.sender.isDestroyed()) {
        event.sender.send(EVENT_CHANNEL, { requestId, ...payload });
      }
    };

    ollama
      .streamChat({
        body,
        signal: controller.signal,
        onChunk: (chunk) => emit({ type: "chunk", chunk }),
      })
      .then(() => emit({ type: "done" }))
      .catch((err: unknown) => {
        const error = err instanceof Error ? err : new Error("Failed to reach Ollama");
        if (error.name === "AbortError") emit({ type: "aborted" });
        else emit({ type: "error", message: error.message || "Failed to reach Ollama" });
      })
      .finally(() => {
        activeRequests.delete(requestId);
      });
  });

  ipcMain.handle("ollama:abort", (_event: IpcMainInvokeEvent, requestId: string) => {
    activeRequests.get(requestId)?.abort();
  });
}
