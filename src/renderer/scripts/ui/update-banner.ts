import { t } from "../i18n/index.js";
import {
  checkForUpdates,
  downloadUpdate,
  getCurrentVersion,
  getUpdateState,
  onUpdateStateChange,
  quitAndInstall,
} from "../services/update.js";
import { els } from "./dom.js";

// Dismissing the banner only hides it for this session; a manual check re-shows it.
let dismissed = false;

function statusText(): string {
  const s = getUpdateState();
  switch (s.status) {
    case "checking":
      return t("update.checking");
    case "available":
      return t("update.available", { version: s.version });
    case "not-available":
      return t("update.upToDate", { version: s.version || getCurrentVersion() });
    case "downloading":
      return t("update.downloading", { percent: s.percent });
    case "downloaded":
      return t("update.downloaded", { version: s.version });
    case "error":
      return t("update.failed");
    case "unsupported":
      return t("update.unsupported");
    default:
      return t("update.hint");
  }
}

export function refreshUpdateUI(): void {
  const s = getUpdateState();
  const showBanner =
    !dismissed &&
    (s.status === "available" || s.status === "downloading" || s.status === "downloaded");
  els.updateBanner.hidden = !showBanner;
  if (showBanner && s.status === "available") {
    els.updateBannerText.textContent = t("update.available", { version: s.version });
  } else if (showBanner && s.status === "downloading") {
    els.updateBannerText.textContent = t("update.downloading", { percent: s.percent });
  } else if (showBanner && s.status === "downloaded") {
    els.updateBannerText.textContent = t("update.downloaded", { version: s.version });
  }
  els.updateDownloadBtn.hidden = s.status !== "available";
  els.updateDownloadBtn.textContent = t("update.download");
  els.updateInstallBtn.hidden = s.status !== "downloaded";
  els.updateInstallBtn.textContent = t("update.installRestart");
  els.updateStatusText.textContent = statusText();
  els.updateCheckBtn.disabled = s.status === "checking" || s.status === "downloading";
  els.updateCheckBtn.textContent = t("update.check");
}

export function initUpdateBanner(): void {
  onUpdateStateChange(refreshUpdateUI);
  els.updateDownloadBtn.addEventListener("click", () => {
    void downloadUpdate();
  });
  els.updateInstallBtn.addEventListener("click", quitAndInstall);
  els.updateDismissBtn.addEventListener("click", () => {
    dismissed = true;
    refreshUpdateUI();
  });
  els.updateCheckBtn.addEventListener("click", () => {
    dismissed = false;
    void checkForUpdates();
  });
  refreshUpdateUI();
}
