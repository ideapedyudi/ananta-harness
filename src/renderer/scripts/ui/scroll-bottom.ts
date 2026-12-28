import { onLocaleChange, t } from "../i18n/index.js";
import { els } from "./dom.js";

const SHOW_AFTER_PX = 180;

function update() {
  const scroller = els.chatScroll;
  const hasMessages = els.chatInner.querySelector(".msg") !== null;
  const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
  const shouldShow = hasMessages && distance > SHOW_AFTER_PX;

  els.scrollBottomBtn.classList.toggle("show", shouldShow);
  els.scrollBottomBtn.tabIndex = shouldShow ? 0 : -1;
}

function syncLabel() {
  const label = t("chat.scrollBottom");
  els.scrollBottomBtn.title = label;
  els.scrollBottomBtn.setAttribute("aria-label", label);
}

export function initScrollButton() {
  syncLabel();
  onLocaleChange(syncLabel);

  els.scrollBottomBtn.addEventListener("click", () => {
    els.chatScroll.scrollTo({ top: els.chatScroll.scrollHeight, behavior: "smooth" });
  });

  els.chatScroll.addEventListener("scroll", update, { passive: true });

  // ResizeObserver also catches changes when new messages arrive
  // (especially while streaming), which grow the distance from the bottom without scrolling.
  const observer = new ResizeObserver(update);
  observer.observe(els.chatInner);
  observer.observe(els.chatScroll);

  update();
}
