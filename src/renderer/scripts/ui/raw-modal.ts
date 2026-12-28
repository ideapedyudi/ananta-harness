import { t } from "../i18n/index.js";
import { openModal } from "./modal.js";

function $<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

const pre = $<HTMLPreElement>("rawModalPre");
const sub = $<HTMLDivElement>("rawModalSub");
const copyBtn = $<HTMLButtonElement>("rawModalCopy");

let jsonText = "";

export function openRawModal(data: unknown, isRaw: boolean): void {
  jsonText = JSON.stringify(data, null, 2);
  pre.textContent = jsonText;
  sub.textContent = t(isRaw ? "modal.subDone" : "modal.subLegacy");
  openModal("rawModal");
}

export function initRawModal(): void {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      copyBtn.textContent = t("modal.copied");
      setTimeout(() => {
        copyBtn.textContent = t("modal.copyJson");
      }, 1500);
    } catch {
      copyBtn.textContent = t("msg.failed");
    }
  });
}
