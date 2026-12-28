import { renderMarkdown } from "../lib/markdown.js";
import { escapeHtml } from "../lib/html.js";
import { ICONS, LOGO_HTML } from "../icons.js";
import { t } from "../i18n/index.js";
import { els, scrollToBottom } from "./dom.js";
import { openRawModal } from "./raw-modal.js";
import { getCurrentModel } from "./model-picker.js";

function buildRawForModal(raw, contentText, thinkText) {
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

function buildFallbackRaw(stats, contentText, thinkText) {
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

export function createAssistantMessage() {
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

  let thinkDetails = null;
  let thinkBody = null;
  let contentEl = null;
  let thinkText = "";
  let contentText = "";
  let paintScheduled = false;

  function ensureContent() {
    if (contentEl) return;
    bubble.innerHTML = "";
    contentEl = document.createElement("div");
    contentEl.className = "content";
    bubble.appendChild(contentEl);
  }

  function ensureThink() {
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

  function paint() {
    paintScheduled = false;
    if (thinkText) {
      ensureThink();
      thinkBody.textContent = thinkText;
    }
    if (contentText) {
      ensureContent();
      contentEl.innerHTML = renderMarkdown(contentText);
    }
    scrollToBottom();
  }

  function schedulePaint() {
    if (!paintScheduled) {
      paintScheduled = true;
      requestAnimationFrame(paint);
    }
  }

  function buildMeta(stats, raw) {
    const meta = document.createElement("div");
    meta.className = "meta";

    const parts = [];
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
      const label = copy.querySelector("span");
      try {
        await navigator.clipboard.writeText(contentText);
        label.textContent = t("msg.copied");
        setTimeout(() => { label.textContent = t("msg.copy"); }, 1500);
      } catch {
        label.textContent = t("msg.failed");
      }
    });

    meta.append(info, copy);
    return meta;
  }

  return {
    appendThinking(text) { thinkText += text; schedulePaint(); },
    appendContent(text) { contentText += text; schedulePaint(); },
    getText() { return contentText; },
    getThinking() { return thinkText; },

    finish(stats, raw) {
      paint();
      if (thinkDetails) thinkDetails.open = false;

      if (!contentText && !thinkText) {
        ensureContent();
        contentEl.innerHTML = `<p><em>${t("msg.noAnswer")}</em></p>`;
      } else if (!contentText) {
        ensureContent();
        contentEl.innerHTML = `<p><em>${t("msg.thinkingOnly")}</em></p>`;
      }

      bubble.appendChild(buildMeta(stats, raw));
      scrollToBottom();
    },

    fail(message) {
      bubble.classList.add("error-box");
      bubble.innerHTML =
        `<p>⚠️ ${escapeHtml(message)}</p>` +
        `<div class="hint">${t("error.hint")}</div>`;
      scrollToBottom();
    },
  };
}
