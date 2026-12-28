import { t, tList } from "../i18n/index.js";
import { escapeHtml } from "../lib/html.js";
import { LOGO_HTML } from "../icons.js";
import type { Conversation } from "../state/store.js";
import { els, scrollToBottom } from "./dom.js";
import { createAssistantMessage } from "./assistant-message.js";

export function renderEmpty(onSuggest: (question: string) => void | Promise<void>): void {
  els.chatInner.innerHTML = "";

  const suggestions = tList("suggestions");
  const empty = document.createElement("div");
  empty.className = "empty";
  empty.innerHTML =
    `<div class="empty-logo">${LOGO_HTML}</div>` +
    `<h1>${escapeHtml(t("empty.title"))}</h1>` +
    `<p>${t("empty.desc")}</p>` +
    `<div class="chips">` +
    suggestions
      .map((q) => `<button class="chip" data-q="${escapeHtml(q)}">${escapeHtml(q.length > 34 ? q.slice(0, 32) + "…" : q)}</button>`)
      .join("") +
    `</div>`;

  empty.querySelectorAll<HTMLButtonElement>(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      void onSuggest(chip.dataset.q ?? "");
    });
  });
  els.chatInner.appendChild(empty);
}

export function appendUserMessage(text: string): void {
  const msg = document.createElement("div");
  msg.className = "msg user";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  msg.appendChild(bubble);
  els.chatInner.appendChild(msg);
  scrollToBottom(true);
}

export function renderConversation(conv: Conversation): void {
  els.chatInner.innerHTML = "";
  for (const m of conv.messages) {
    if (m.role === "user") {
      appendUserMessage(m.content);
    } else {
      const ui = createAssistantMessage();
      if (m.thinking) ui.appendThinking(m.thinking);
      if (m.content) ui.appendContent(m.content);
      ui.finish(m.stats || null, (m.raw as Parameters<typeof ui.finish>[1]) ?? null);
    }
  }
  scrollToBottom(true);
}

export function initCodeCopy(): void {
  els.chatInner.addEventListener("click", async (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>(".code-copy");
    if (!btn) return;
    const code = btn.closest(".code-block")?.querySelector("pre code")?.textContent || "";
    try {
      await navigator.clipboard.writeText(code);
      btn.textContent = t("msg.copied");
      setTimeout(() => {
        btn.textContent = t("msg.copy");
      }, 1500);
    } catch {
      btn.textContent = t("msg.failed");
    }
  });
}
