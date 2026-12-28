import { renderMarkdown } from "../lib/markdown.js";
import { escapeHtml } from "../lib/html.js";
import { ICONS, LOGO_HTML } from "../icons.js";
import { t } from "../i18n/index.js";
import type { ChatStats } from "../state/store.js";
import type { OllamaChatChunk } from "../../../shared/api.types.js";
import { els, scrollToBottom } from "./dom.js";
import { openRawModal } from "./raw-modal.js";
import { getCurrentModel } from "./model-picker.js";

function buildRawForModal(raw: OllamaChatChunk, contentText: string, thinkText: string): OllamaChatChunk {
  return {
    ...raw,
    message: {
      ...(raw.message || {}),
      role: "assistant",
      content: contentText,
      ...(thinkText ? { thinking: thinkText } : {}),
    },
  };
}

function buildFallbackRaw(
  stats: ChatStats | null,
  contentText: string,
  thinkText: string,
): Record<string, unknown> {
  return {
    note: t("modal.fallbackNote"),
    model: getCurrentModel(),
    message: {
      role: "assistant",
      content: contentText,
      ...(thinkText ? { thinking: thinkText } : {}),
    },
    ...(stats ? { eval_count: stats.tokens, tokens_per_second: Number(stats.tps.toFixed(2)) } : {}),
  };
}

export interface AssistantMessageView {
  appendThinking(text: string): void;
  appendContent(text: string): void;
  getText(): string;
  getThinking(): string;
  finish(stats: ChatStats | null, raw: OllamaChatChunk | null): void;
  fail(message: string): void;
}

export function createAssistantMessage(): AssistantMessageView {
  const msg = document.createElement("div");
  msg.className = "msg assistant";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.innerHTML = LOGO_HTML;

  const body = document.createElement("div");
  body.className = "body";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';

  body.appendChild(bubble);
  msg.append(avatar, body);
  els.chatInner.appendChild(msg);
  scrollToBottom(true);

  let thinkDetails: HTMLDetailsElement | null = null;
  let thinkBody: HTMLDivElement | null = null;
  let contentEl: HTMLDivElement | null = null;
  let thinkText = "";
  let contentText = "";
  let paintScheduled = false;

  function ensureContent(): void {
    if (contentEl) return;
    bubble.innerHTML = "";
    contentEl = document.createElement("div");
    contentEl.className = "content";
    bubble.appendChild(contentEl);
  }

  function ensureThink(): void {
    if (thinkDetails) return;
    thinkDetails = document.createElement("details");
    thinkDetails.className = "think";
    thinkDetails.open = true;
    const summary = document.createElement("summary");
    summary.textContent = t("msg.thinking");
    thinkBody = document.createElement("div");
    thinkBody.className = "think-body";
    thinkDetails.append(summary, thinkBody);
    bubble.insertBefore(thinkDetails, bubble.firstChild);
  }

  function paint(): void {
    paintScheduled = false;
    if (thinkText) {
      ensureThink();
      if (thinkBody) thinkBody.textContent = thinkText;
    }
    if (contentText) {
      ensureContent();
      if (contentEl) contentEl.innerHTML = renderMarkdown(contentText);
    }
    scrollToBottom();
  }

  function schedulePaint(): void {
    if (!paintScheduled) {
      paintScheduled = true;
      requestAnimationFrame(paint);
    }
  }

  function buildMeta(stats: ChatStats | null, raw: OllamaChatChunk | null): HTMLDivElement {
    const meta = document.createElement("div");
    meta.className = "meta";

    const parts: string[] = [];
    if (stats && stats.tokens) parts.push(t("msg.tokens", { count: stats.tokens }));
    if (stats && stats.tps) parts.push(`${stats.tps.toFixed(1)} tok/s`);

    const info = document.createElement("button");
    info.type = "button";
    info.className = "meta-info";
    info.title = t("msg.viewRaw");
    info.innerHTML = `<span>${escapeHtml(parts.join(" · ") || t("msg.response"))}</span><span class="json-tag">JSON</span>`;
    info.addEventListener("click", () => {
      if (raw) openRawModal(buildRawForModal(raw, contentText, thinkText), true);
      else openRawModal(buildFallbackRaw(stats, contentText, thinkText), false);
    });

    const copy = document.createElement("button");
    copy.className = "copy-btn";
    copy.innerHTML = ICONS.copy + `<span>${escapeHtml(t("msg.copy"))}</span>`;
    copy.addEventListener("click", async () => {
      const label = copy.querySelector<HTMLSpanElement>("span");
      try {
        await navigator.clipboard.writeText(contentText);
        if (label) label.textContent = t("msg.copied");
        setTimeout(() => {
          if (label) label.textContent = t("msg.copy");
        }, 1500);
      } catch {
        if (label) label.textContent = t("msg.failed");
      }
    });

    meta.append(info, copy);
    return meta;
  }

  return {
    appendThinking(text: string): void {
      thinkText += text;
      schedulePaint();
    },
    appendContent(text: string): void {
      contentText += text;
      schedulePaint();
    },
    getText(): string {
      return contentText;
    },
    getThinking(): string {
      return thinkText;
    },

    finish(stats: ChatStats | null, raw: OllamaChatChunk | null): void {
      paint();
      if (thinkDetails) thinkDetails.open = false;

      if (!contentText && !thinkText) {
        ensureContent();
        if (contentEl) contentEl.innerHTML = `<p><em>${t("msg.noAnswer")}</em></p>`;
      } else if (!contentText) {
        ensureContent();
        if (contentEl) contentEl.innerHTML = `<p><em>${t("msg.thinkingOnly")}</em></p>`;
      }

      bubble.appendChild(buildMeta(stats, raw));
      scrollToBottom();
    },

    fail(message: string): void {
      bubble.classList.add("error-box");
      bubble.innerHTML =
        `<p>⚠️ ${escapeHtml(message)}</p>` +
        `<div class="hint">${t("error.hint")}</div>`;
      scrollToBottom();
    },
  };
}
