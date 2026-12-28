const { ipcMain } = require("electron");
const ollama = require("../services/ollama");

const EVENT_CHANNEL = "ollama:event";
const activeRequests = new Map();

function registerOllamaHandlers() {
  ipcMain.handle("ollama:list-models", () => ollama.listModels());

  ipcMain.handle("ollama:chat", (event, { requestId, body }) => {
    const controller = new AbortController();
    activeRequests.set(requestId, controller);

    const emit = (payload) => {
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
      .catch((err) => {
        if (err.name === "AbortError") emit({ type: "aborted" });
        else emit({ type: "error", message: err.message || "Failed to reach Ollama" });
      })
      .finally(() => activeRequests.delete(requestId));
  });

  ipcMain.handle("ollama:abort", (_event, requestId) => {
    activeRequests.get(requestId)?.abort();
  });
}

module.exports = { registerOllamaHandlers };
