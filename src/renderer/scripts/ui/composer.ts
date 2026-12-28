import { ICONS } from "../icons.js";
import { t } from "../i18n/index.js";
import { state } from "../state/store.js";
import { els } from "./dom.js";

function autoGrow(): void {
  els.input.style.height = "auto";
  els.input.style.height = Math.min(els.input.scrollHeight, 180) + "px";
}

export function setBusyUI(isBusy: boolean): void {
  els.sendBtn.title = t(isBusy ? "composer.stop" : "composer.send");
  els.sendBtn.innerHTML = isBusy ? ICONS.stop : ICONS.send;
  els.langSelect.disabled = isBusy;
}

export function clearInput(): void {
  els.input.value = "";
  autoGrow();
}

export function focusInput(): void {
  els.input.focus();
}

interface ComposerHandlers {
  onSend: (text: string) => void | Promise<void>;
  onStop: () => void;
}

export function initComposer({ onSend, onStop }: ComposerHandlers): void {
  els.sendBtn.addEventListener("click", () => {
    if (state.busy) onStop();
    else void onSend(els.input.value);
  });

  els.input.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!state.busy) void onSend(els.input.value);
    }
  });

  els.input.addEventListener("input", autoGrow);
}
