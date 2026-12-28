export interface ChatStats {
  tokens: number;
  tps: number;
}

export interface ChatMessage {
  role: string;
  content: string;
  thinking?: string;
  stats?: ChatStats | null;
  raw?: unknown;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

interface AppState {
  conversations: Conversation[];
  currentId: string | null;
  busy: boolean;
  requestId: string | null;
}

export const state: AppState = {
  conversations: [],
  currentId: null,
  busy: false,
  requestId: null,
};

export function currentConversation(): Conversation | null {
  return state.conversations.find((c) => c.id === state.currentId) || null;
}

export function createConversation(firstMessage: string): Conversation {
  const now = Date.now();
  return {
    id: "c" + now.toString(36) + Math.random().toString(36).slice(2, 6),
    title: firstMessage.length > 44 ? firstMessage.slice(0, 44) + "…" : firstMessage,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}
