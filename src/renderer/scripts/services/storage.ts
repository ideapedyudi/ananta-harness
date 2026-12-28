import { DEFAULT_LOCALE, STORAGE_KEYS } from "../config.js";
import type { Conversation } from "../state/store.js";

export function loadConversations(): Conversation[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.conversations) || "[]");
    return Array.isArray(data) ? (data as Conversation[]) : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
  } catch {}
}

export function loadTheme(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.theme) || "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {}
}

export function loadLocale(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.locale) || DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function saveLocale(locale: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.locale, locale);
  } catch {}
}
