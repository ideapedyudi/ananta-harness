import { DEFAULT_LOCALE, STORAGE_KEYS } from "../config.js";

export function loadConversations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.conversations) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations) {
  try {
    localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
  } catch {}
}

export function loadTheme() {
  try {
    return localStorage.getItem(STORAGE_KEYS.theme) || "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {}
}

export function loadLocale() {
  try {
    return localStorage.getItem(STORAGE_KEYS.locale) || DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function saveLocale(locale) {
  try {
    localStorage.setItem(STORAGE_KEYS.locale, locale);
  } catch {}
}
