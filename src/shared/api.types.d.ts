// Types shared between the main process, preload, and renderer.
// This declaration file (.d.ts) emits no JavaScript when compiled.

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

export type UpdateEventType =
  | "checking"
  | "available"
  | "not-available"
  | "download-progress"
  | "downloaded"
  | "error";

export interface UpdateEventMessage {
  type: UpdateEventType;
  version?: string;
  percent?: number;
  message?: string;
}

export interface UpdateCheckInfo {
  supported: boolean;
  currentVersion: string;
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
  update: {
    check(): Promise<UpdateCheckInfo>;
    download(): Promise<void>;
    quitAndInstall(): Promise<void>;
    onEvent(callback: (event: UpdateEventMessage) => void): () => void;
  };
}

declare global {
  interface Window {
    anantaai: AnantaAIApi;
  }
}
