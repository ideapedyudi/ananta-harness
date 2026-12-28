import { ICONS } from "../icons.js";
import { t } from "../i18n/index.js";
import { els } from "./dom.js";

export function renderHistory(conversations, currentId, { onOpen, onDelete }) {
  const { historyList } = els;
  historyList.innerHTML = "";

  if (!conversations.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = t("sidebar.empty");
    historyList.appendChild(empty);
    return;
  }

  const sorted = [...conversations].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  for (const conv of sorted) {
    const item = document.createElement("div");
    item.className = "history-item" + (conv.id === currentId ? " active" : "");

    const open = document.createElement("button");
    open.className = "history-open";
    open.textContent = conv.title || t("sidebar.untitled");
    open.title = conv.title || "";
    open.addEventListener("click", () => onOpen(conv.id));

    const del = document.createElement("button");
    del.className = "history-del";
    del.title = t("sidebar.delete");
    del.innerHTML = ICONS.trash;
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      onDelete(conv.id);
    });

    item.append(open, del);
    historyList.appendChild(item);
  }
}

export function openSidebar() {
  els.sidebar.classList.add("open");
  els.sidebarBackdrop.classList.add("show");
}

export function closeSidebar() {
  els.sidebar.classList.remove("open");
  els.sidebarBackdrop.classList.remove("show");
}
