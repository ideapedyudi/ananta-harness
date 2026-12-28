// Satu-satunya tempat renderer bicara dengan Ollama, lewat bridge preload.
const api = () => window.anantaai.ollama;

export const listModels = () => api().listModels();

export const streamChat = (requestId, body, onChunk) => api().chat(requestId, body, onChunk);

export const abortChat = (requestId) => api().abort(requestId);
