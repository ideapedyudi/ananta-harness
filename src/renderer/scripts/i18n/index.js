import { DEFAULT_LOCALE } from "../config.js";
import { loadLocale, saveLocale } from "../services/storage.js";
import { en } from "./locales/en.js";
import { id } from "./locales/id.js";

const LOCALES = { id, en };
const listeners = new Set();
let current = DEFAULT_LOCALE;

export const SUPPORTED_LOCALES = Object.keys(LOCALES);

export function getLocale() {
  return current;
}

export function t(key, vars) {
  const value = LOCALES[current][key] ?? LOCALES[DEFAULT_LOCALE][key] ?? key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

export function tList(key) {
  return LOCALES[current][key] ?? LOCALES[DEFAULT_LOCALE][key] ?? [];
}

export function applyStaticTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

export function initLocale() {
  const saved = loadLocale();
  current = SUPPORTED_LOCALES.includes(saved) ? saved : DEFAULT_LOCALE;
  document.documentElement.lang = current;
  applyStaticTranslations();
}

export function setLocale(locale) {
  if (!SUPPORTED_LOCALES.includes(locale) || locale === current) return;
  current = locale;
  saveLocale(locale);
  document.documentElement.lang = locale;
  applyStaticTranslations();
  listeners.forEach((fn) => fn(locale));
}

export function onLocaleChange(fn) {
  listeners.add(fn);
}
