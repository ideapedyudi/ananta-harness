import { getLocale, setLocale } from "../i18n/index.js";
import { els } from "./dom.js";

export function initLanguageSelect() {
  els.langSelect.value = getLocale();
  els.langSelect.addEventListener("change", () => setLocale(els.langSelect.value));
}
