import { MODEL_REFRESH_MS } from "./config.js";
import { newChat, refreshView, sendMessage, stopGeneration } from "./chat/conversations.js";
import { initLocale, onLocaleChange } from "./i18n/index.js";
import { startGpuPolling } from "./services/gpu.js";
import { loadConversations } from "./services/storage.js";
import { initUpdateService } from "./services/update.js";
import { state } from "./state/store.js";
import { initCodeCopy } from "./ui/chat-view.js";
import { initComposer } from "./ui/composer.js";
import { els } from "./ui/dom.js";
import { initGpuChip, refreshGpuChip } from "./ui/gpu-chip.js";
import { initGpuModal } from "./ui/gpu-modal.js";
import { initLanguageSelect } from "./ui/language.js";
import { initModals, openModal } from "./ui/modal.js";
import { initModelPicker } from "./ui/model-picker.js";
import { initScrollButton } from "./ui/scroll-bottom.js";
import { initRawModal } from "./ui/raw-modal.js";
import { closeSidebar, openSidebar } from "./ui/sidebar.js";
import { initTheme, refreshThemeLabel } from "./ui/theme.js";
import { initTopbar, refreshModels, refreshStatus } from "./ui/topbar.js";
import { initUpdateBanner, refreshUpdateUI } from "./ui/update-banner.js";

function init() {
  initLocale();
  state.conversations = loadConversations();

  initModals();
  initTheme();
  initTopbar();
  initUpdateService();
  initUpdateBanner();
  initModelPicker();
  initLanguageSelect();
  initRawModal();
  initGpuChip();
  initGpuModal();
  initCodeCopy();
  initComposer({ onSend: sendMessage, onStop: stopGeneration });
  initScrollButton();

  onLocaleChange(() => {
    refreshThemeLabel();
    refreshStatus();
    refreshGpuChip();
    refreshUpdateUI();
    refreshView();
  });

  els.settingsBtn.addEventListener("click", () => openModal("settingsModal"));
  els.newChatBtn.addEventListener("click", newChat);
  els.openSidebarBtn.addEventListener("click", openSidebar);
  els.closeSidebarBtn.addEventListener("click", closeSidebar);
  els.sidebarBackdrop.addEventListener("click", closeSidebar);

  newChat();
  refreshModels();
  setInterval(refreshModels, MODEL_REFRESH_MS);
  startGpuPolling();
}

init();
