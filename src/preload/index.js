const { contextBridge, ipcRenderer } = require("electron");

const OLLAMA_EVENT_CHANNEL = "ollama:event";

function chat(requestId, body, onChunk) {
  return new Promise((resolve, reject) => {
    const listener = (_event, msg) => {
      if (msg.requestId !== requestId) return;

      if (msg.type === "chunk") {
        onChunk(msg.chunk);
        return;
      }

      ipcRenderer.removeListener(OLLAMA_EVENT_CHANNEL, listener);
      if (msg.type === "error") reject(new Error(msg.message));
      else resolve(msg.type);
    };

    ipcRenderer.on(OLLAMA_EVENT_CHANNEL, listener);
    ipcRenderer.invoke("ollama:chat", { requestId, body }).catch((err) => {
      ipcRenderer.removeListener(OLLAMA_EVENT_CHANNEL, listener);
      reject(err);
    });
  });
}

contextBridge.exposeInMainWorld("anantaai", {
  ollama: {
    listModels: () => ipcRenderer.invoke("ollama:list-models"),
    chat,
    abort: (requestId) => ipcRenderer.invoke("ollama:abort", requestId),
  },
  gpu: {
    stats: () => ipcRenderer.invoke("gpu:stats"),
  },
});
