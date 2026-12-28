import { ICONS } from "../icons.js";
import { t } from "../i18n/index.js";
import { loadTheme, saveTheme } from "../services/storage.js";
import { els } from "./dom.js";

function isDark(): boolean {
  return document.documentElement.dataset.theme === "dark";
}

export function refreshThemeLabel(): void {
  els.themeLabel.textContent = t(isDark() ? "theme.dark" : "theme.light");
  els.themeIcon.innerHTML = isDark() ? ICONS.moon : ICONS.sun;
}

function applyTheme(theme: string): void {
  document.documentElement.dataset.theme = theme;
  saveTheme(theme);
  refreshThemeLabel();
}

export function initTheme(): void {
  applyTheme(loadTheme() === "dark" ? "dark" : "light");

  els.themeBtn.addEventListener("click", () => {
    applyTheme(isDark() ? "light" : "dark");
  });
}
