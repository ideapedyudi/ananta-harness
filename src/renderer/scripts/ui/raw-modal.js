import { t } from "../i18n/index.js";
import { openModal } from "./modal.js";

const pre = document.getElementById("rawModalPre");
const sub = document.getElementById("rawModalSub");
const copyBtn = document.getElementById("rawModalCopy");

let jsonText = "";

export function openRawModal(data, isRaw) {
  jsonText = JSON.stringify(data, null, 2);
  pre.textContent = jsonText;
  sub.textContent = t(isRaw ? "modal.subDone" : "modal.subLegacy");
  openModal("rawModal");
}

export function initRawModal() {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      copyBtn.textContent = t("modal.copied");
      setTimeout(() => { copyBtn.textContent = t("modal.copyJson"); }, 1500);
    } catch {
      copyBtn.textContent = t("msg.failed");
    }
  });
}
