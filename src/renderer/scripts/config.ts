export const DEFAULT_MODEL = "qwen3:1.7b";
export const DEFAULT_LOCALE = "id";
export const MODEL_REFRESH_MS = 15000;
export const GPU_POLL_MS = 2000;
export const UPDATE_CHECK_DELAY_MS = 3000;

export const CHAT_OPTIONS = { temperature: 0.7, num_ctx: 4096 };

export const STORAGE_KEYS = {
  conversations: "anantaai_conversations_v1",
  theme: "anantaai_theme",
  locale: "anantaai_locale",
};
