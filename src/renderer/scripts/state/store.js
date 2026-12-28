export const state = {
  conversations: [],
  currentId: null,
  busy: false,
  requestId: null,
};

export function currentConversation() {
  return state.conversations.find((c) => c.id === state.currentId) || null;
}

export function createConversation(firstMessage) {
  const now = Date.now();
  return {
    id: "c" + now.toString(36) + Math.random().toString(36).slice(2, 6),
    title: firstMessage.length > 44 ? firstMessage.slice(0, 44) + "…" : firstMessage,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}
