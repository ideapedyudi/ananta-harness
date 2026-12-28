import { DEFAULT_MODEL } from "../config.js";
import { ICONS } from "../icons.js";
import { els } from "./dom.js";

let models: string[] = [DEFAULT_MODEL];
let currentModel: string = DEFAULT_MODEL;

export function getCurrentModel(): string {
  return currentModel;
}

function renderMenu(): void {
  els.modelMenuList.innerHTML = "";

  for (const name of models) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "model-item" + (name === currentModel ? " selected" : "");
    item.dataset.value = name;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(name === currentModel));
    item.title = name;

    const check = document.createElement("span");
    check.className = "check";
    check.innerHTML = ICONS.check;

    const label = document.createElement("span");
    label.className = "item-name";
    label.textContent = name;

    item.append(check, label);
    item.addEventListener("click", () => selectModel(name));
    els.modelMenuList.appendChild(item);
  }
}

function renderButton(): void {
  els.modelName.textContent = currentModel;
  els.modelBtn.title = currentModel;
}

export function setModelList(names: string[]): void {
  models = names.length ? [...names] : [DEFAULT_MODEL];

  if (!models.includes(currentModel)) {
    currentModel = models.includes(DEFAULT_MODEL) ? DEFAULT_MODEL : (models[0] ?? DEFAULT_MODEL);
  }

  renderButton();
  renderMenu();
}

function isOpen(): boolean {
  return !els.modelMenu.hidden;
}

function setOpen(open: boolean): void {
  els.modelMenu.hidden = !open;
  els.modelWrap.classList.toggle("open", open);
  els.modelBtn.setAttribute("aria-expanded", String(open));
}

function toggleMenu(): void {
  setOpen(!isOpen());
}

function selectModel(name: string): void {
  currentModel = name;
  renderButton();
  renderMenu();
  setOpen(false);
  els.modelBtn.focus();
}

export function initModelPicker(): void {
  renderButton();
  renderMenu();

  els.modelBtn.addEventListener("click", (e: MouseEvent) => {
    e.stopPropagation();
    toggleMenu();
  });

  document.addEventListener("click", (e: MouseEvent) => {
    const inside = e.target instanceof Node && els.modelWrap.contains(e.target);
    if (isOpen() && !inside) setOpen(false);
  });

  document.addEventListener("keydown", (e: KeyboardEvent) => {
    if (!isOpen()) return;

    if (e.key === "Escape") {
      setOpen(false);
      els.modelBtn.focus();
      return;
    }

    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

    const items = [...els.modelMenuList.querySelectorAll<HTMLButtonElement>(".model-item")];
    if (!items.length) return;

    e.preventDefault();
    const activeIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    const nextIndex =
      e.key === "ArrowDown" ? Math.min(activeIndex + 1, items.length - 1) : Math.max(activeIndex - 1, 0);
    (items[nextIndex === -1 ? 0 : nextIndex] ?? items[0])?.focus();
  });
}
