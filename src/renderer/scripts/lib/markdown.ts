import { t } from "../i18n/index.js";
import { escapeHtml } from "./html.js";
import { highlightCode } from "./highlight.js";

function inlineFormat(s: string): string {
  s = s.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}

export function renderMarkdown(src: string): string {
  const blocks: string[] = [];
  let text = src.replace(/\r\n/g, "\n");

  // Code blocks are split out of the raw text first, then syntax-highlighted.
  // The remaining text is escaped afterwards, so these placeholders stay untouched.
  text = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_: string, lang: string, code: string) => {
    const i = blocks.length;
    const cleanCode = code.replace(/\n$/, "");
    blocks.push(
      `<div class="code-block"><div class="code-head"><span>${escapeHtml(lang || t("code.label"))}</span><button class="code-copy" type="button">${escapeHtml(t("msg.copy"))}</button></div><pre><code>${highlightCode(cleanCode, lang)}</code></pre></div>`
    );
    return `\n\u0000B${i}\u0000\n`;
  });

  text = escapeHtml(text);

  const lines = text.split("\n");
  const out: string[] = [];
  let para: string[] = [];
  let list: { type: string; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) {
      out.push("<p>" + para.map(inlineFormat).join("<br>") + "</p>");
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      out.push(`<${list.type}>` + list.items.map((it) => `<li>${inlineFormat(it)}</li>`).join("") + `</${list.type}>`);
      list = null;
    }
  };

  for (const raw of lines) {
    const trimmed = raw.trim();
    const codeMatch = trimmed.match(/^\u0000B(\d+)\u0000$/);
    if (codeMatch) {
      flushPara(); flushList();
      out.push(blocks[Number(codeMatch[1])] ?? "");
      continue;
    }
    if (!trimmed) { flushPara(); flushList(); continue; }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushPara(); flushList();
      const level = heading[1].length;
      out.push(`<h${level}>${inlineFormat(heading[2] ?? "")}</h${level}>`);
      continue;
    }

    const ul = trimmed.match(/^[-*+]\s+(.*)$/);
    const ol = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      const type = ul ? "ul" : "ol";
      if (!list || list.type !== type) { flushList(); list = { type, items: [] }; }
      list.items.push((ul ? ul[1] : ol?.[1]) ?? "");
      continue;
    }

    // Continuation line (indented) belonging to the previous list item
    if (list && /^\s+/.test(raw)) {
      list.items[list.items.length - 1] += " " + trimmed;
      continue;
    }

    flushList();
    para.push(trimmed);
  }
  flushPara(); flushList();
  return out.join("");
}
