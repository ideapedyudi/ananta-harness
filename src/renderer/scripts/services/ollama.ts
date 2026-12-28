import type { OllamaChatChunk, OllamaChatRequestBody } from "../../../shared/api.types.js";

// The only place the renderer talks to Ollama, via the preload bridge.
const api = () => window.anantaai.ollama;

export const listModels = (): Promise<string[]> => api().listModels();

export const streamChat = (
  requestId: string,
  body: OllamaChatRequestBody,
  onChunk: (chunk: OllamaChatChunk) => void,
): Promise<string> => api().chat(requestId, body, onChunk);

export const abortChat = (requestId: string): Promise<void> => api().abort(requestId);
