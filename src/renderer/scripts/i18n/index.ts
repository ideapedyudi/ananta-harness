import { DEFAULT_LOCALE } from "../config.js";
import { loadLocale, saveLocale } from "../services/storage.js";
import { en } from "./locales/en.js";
import { id } from "./locales/id.js";

type Dictionary = Record<string, string | string[]>;
type LocaleName = string;
type LocaleListener = (locale: LocaleName) => void;

const LOCALES: Record<LocaleName, Dictionary> = { id, en };
const listeners = new Set<LocaleListener>();
let current: LocaleName = DEFAULT_LOCALE;

export const SUPPORTED_LOCALES: LocaleName[] = Object.keys(LOCALES);

export function getLocale(): LocaleName {
  return current;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const value = LOCALES[current]?.[key] ?? LOCALES[DEFAULT_LOCALE]?.[key] ?? key;
  const text = Array.isArray(value) ? value.join("\n") : String(value);
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function tList(key: string): string[] {
  const value = LOCALES[current]?.[key] ?? LOCALES[DEFAULT_LOCALE]?.[key] ?? [];
  return Array.isArray(value) ? value : [];
}

export function applyStaticTranslations(): void {
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n ?? "");
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle ?? "");
  });
  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder ?? "");
  });
}

export function initLocale(): void {
  const saved = loadLocale();
  current = SUPPORTED_LOCALES.includes(saved) ? saved : DEFAULT_LOCALE;
  document.documentElement.lang = current;
  applyStaticTranslations();
}

export function setLocale(locale: LocaleName): void {
  if (!SUPPORTED_LOCALES.includes(locale) || locale === current) return;
  current = locale;
  saveLocale(locale);
  document.documentElement.lang = locale;
  applyStaticTranslations();
  listeners.forEach((fn) => fn(locale));
}

export function onLocaleChange(fn: LocaleListener): void {
  listeners.add(fn);
}
