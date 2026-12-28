import { ICONS } from "../icons.js";
import { t } from "../i18n/index.js";
import { state } from "../state/store.js";
import { els } from "./dom.js";

function autoGrow() {
  els.input.style.height = "auto";
  els.input.style.height = Math.min(els.input.scrollHeight, 180) + "px";
}

export function setBusyUI(isBusy) {
  els.sendBtn.title = t(isBusy ? "composer.stop" : "composer.send");
  els.sendBtn.innerHTML = isBusy ? ICONS.stop : ICONS.send;
  els.langSelect.disabled = isBusy;
}

export function clearInput() {
  els.input.value = "";
  autoGrow();
}

export function focusInput() {
  els.input.focus();
}

export function initComposer({ onSend, onStop }) {
  els.sendBtn.addEventListener("click", () => {
    if (state.busy) onStop();
    else onSend(els.input.value);
  });

  els.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!state.busy) onSend(els.input.value);
    }
  });

  els.input.addEventListener("input", autoGrow);
}
