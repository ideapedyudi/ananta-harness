import { CHAT_OPTIONS } from "../config.js";
import { t } from "../i18n/index.js";
import { createConversation, currentConversation, state } from "../state/store.js";
import type { Conversation } from "../state/store.js";
import type { OllamaChatChunk, OllamaChatMessage } from "../../../shared/api.types.js";
import { abortChat, streamChat } from "../services/ollama.js";
import { saveConversations } from "../services/storage.js";
import { els } from "../ui/dom.js";
import { appendUserMessage, renderConversation, renderEmpty } from "../ui/chat-view.js";
import { createAssistantMessage } from "../ui/assistant-message.js";
import { closeSidebar, renderHistory } from "../ui/sidebar.js";
import { clearInput, focusInput, setBusyUI } from "../ui/composer.js";
import { setStatus } from "../ui/topbar.js";
import { getCurrentModel } from "../ui/model-picker.js";

function persist(): void {
  saveConversations(state.conversations);
}

function touch(conv: Conversation): void {
  conv.updatedAt = Date.now();
}

function buildMessages(conv: Conversation): OllamaChatMessage[] {
  return [
    { role: "system", content: t("systemPrompt") },
    ...conv.messages.map(({ role, content }) => ({ role, content })),
  ];
}

function buildRawResponse(
  finalChunk: OllamaChatChunk | null,
  answer: string,
  thinking: string,
): OllamaChatChunk | null {
  if (!finalChunk) return null;
  return {
    ...finalChunk,
    message: {
      role: "assistant",
      content: answer,
      ...(thinking ? { thinking } : {}),
    },
  };
}

function cancelActiveRequest(): void {
  if (state.busy && state.requestId) void abortChat(state.requestId);
}

function showEmpty(): void {
  renderEmpty(sendMessage);
}

function showCurrent(): void {
  const conv = currentConversation();
  if (!conv || !conv.messages.length) showEmpty();
  else renderConversation(conv);
}

export function refreshHistory(): void {
  renderHistory(state.conversations, state.currentId, {
    onOpen: (id: string) => {
      openConversation(id);
      closeSidebar();
    },
    onDelete: deleteConversation,
  });
}

export function refreshView(): void {
  refreshHistory();
  if (!state.busy) showCurrent();
}

export function openConversation(id: string): void {
  cancelActiveRequest();
  state.currentId = id;
  showCurrent();
  refreshHistory();
}

export function deleteConversation(id: string): void {
  if (state.busy && state.currentId === id) cancelActiveRequest();
  state.conversations = state.conversations.filter((c) => c.id !== id);
  if (state.currentId === id) {
    state.currentId = null;
    showEmpty();
  }
  persist();
  refreshHistory();
}

export function newChat(): void {
  cancelActiveRequest();
  state.currentId = null;
  showEmpty();
  refreshHistory();
  closeSidebar();
  focusInput();
}

export function stopGeneration(): void {
  cancelActiveRequest();
}

export async function sendMessage(rawText: string): Promise<void> {
  const text = rawText.trim();
  if (!text || state.busy) return;

  let conv = currentConversation();
  if (!conv) {
    conv = createConversation(text);
    state.conversations.unshift(conv);
    state.currentId = conv.id;
  }

  state.busy = true;
  setBusyUI(true);
  clearInput();

  if (els.chatInner.querySelector(".empty")) els.chatInner.innerHTML = "";
  appendUserMessage(text);
  conv.messages.push({ role: "user", content: text });
  touch(conv);
  persist();
  refreshHistory();

  const ui = createAssistantMessage();
  const requestId = crypto.randomUUID();
  const stats = { tokens: 0, tps: 0 };
  let finalChunk: OllamaChatChunk | null = null;
  state.requestId = requestId;

  try {
    const outcome = await streamChat(
      requestId,
      {
        model: getCurrentModel(),
        messages: buildMessages(conv),
        stream: true,
        think: els.thinkToggle.checked,
        options: CHAT_OPTIONS,
      },
      (chunk: OllamaChatChunk) => {
        const message = chunk.message || {};
        if (message.thinking) ui.appendThinking(message.thinking);
        if (message.content) ui.appendContent(message.content);

        if (chunk.done) {
          finalChunk = chunk;
          stats.tokens = chunk.eval_count || 0;
          if (chunk.eval_count && chunk.eval_duration) {
            stats.tps = chunk.eval_count / (chunk.eval_duration / 1e9);
          }
        }
      },
    );

    const aborted = outcome === "aborted";
    const answer = ui.getText();
    const thinking = ui.getThinking();
    const raw = aborted ? null : buildRawResponse(finalChunk, answer, thinking);

    if (answer || thinking) {
      conv.messages.push({
        role: "assistant",
        content: answer,
        thinking,
        stats: !aborted && stats.tokens ? stats : null,
        raw,
      });
      touch(conv);
      persist();
    }

    ui.finish(aborted ? null : stats, raw);
    if (!aborted) setStatus("ok", "status.connected");
  } catch (err) {
    conv.messages.pop();
    if (!conv.messages.length) {
      state.conversations = state.conversations.filter((c) => c.id !== conv.id);
      state.currentId = null;
    }
    persist();
    refreshHistory();
    const message = err instanceof Error ? err.message : "";
    ui.fail(message || t("error.connect"));
    setStatus("err", "status.disconnected");
  } finally {
    state.busy = false;
    state.requestId = null;
    setBusyUI(false);
    focusInput();
  }
}
