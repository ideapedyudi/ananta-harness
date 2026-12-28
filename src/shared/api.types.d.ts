// Tipe bersama antara main process, preload, dan renderer.
// File deklarasi (.d.ts) ini tidak menghasilkan JavaScript saat kompilasi.

export interface GpuStats {
  name: string;
  utilization: number | null;
  memoryUsed: number | null;
  memoryTotal: number | null;
  temperature: number | null;
  power: number | null;
  source: string;
}

export interface OllamaMessageChunk {
  role?: string;
  content?: string;
  thinking?: string;
}

export interface OllamaChatChunk {
  model?: string;
  message?: OllamaMessageChunk;
  done?: boolean;
  eval_count?: number;
  eval_duration?: number;
  error?: string;
  [key: string]: unknown;
}

export interface OllamaChatMessage {
  role: string;
  content: string;
}

export interface OllamaChatRequestBody {
  model: string;
  messages: OllamaChatMessage[];
  stream: boolean;
  think: boolean;
  options: {
    temperature: number;
    num_ctx: number;
  };
}

export interface OllamaEventMessage {
  requestId: string;
  type: "chunk" | "done" | "aborted" | "error";
  chunk?: OllamaChatChunk;
  message?: string;
}

export interface AnantaAIApi {
  ollama: {
    listModels(): Promise<string[]>;
    chat(
      requestId: string,
      body: OllamaChatRequestBody,
      onChunk: (chunk: OllamaChatChunk) => void,
    ): Promise<string>;
    abort(requestId: string): Promise<void>;
  };
  gpu: {
    stats(): Promise<GpuStats | null>;
  };
}

declare global {
  interface Window {
    anantaai: AnantaAIApi;
  }
}
