function $<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export const els = {
  sidebar: $<HTMLElement>("sidebar"),
  sidebarBackdrop: $<HTMLDivElement>("sidebarBackdrop"),
  newChatBtn: $<HTMLButtonElement>("newChatBtn"),
  openSidebarBtn: $<HTMLButtonElement>("openSidebarBtn"),
  closeSidebarBtn: $<HTMLButtonElement>("closeSidebarBtn"),
  settingsBtn: $<HTMLButtonElement>("settingsBtn"),
  historyList: $<HTMLDivElement>("historyList"),
  thinkToggle: $<HTMLInputElement>("thinkToggle"),
  langSelect: $<HTMLSelectElement>("langSelect"),
  themeBtn: $<HTMLButtonElement>("themeBtn"),
  themeLabel: $<HTMLSpanElement>("themeLabel"),
  themeIcon: $<HTMLSpanElement>("themeIcon"),
  updateBanner: $<HTMLDivElement>("updateBanner"),
  updateBannerText: $<HTMLSpanElement>("updateBannerText"),
  updateDownloadBtn: $<HTMLButtonElement>("updateDownloadBtn"),
  updateInstallBtn: $<HTMLButtonElement>("updateInstallBtn"),
  updateDismissBtn: $<HTMLButtonElement>("updateDismissBtn"),
  updateCheckBtn: $<HTMLButtonElement>("updateCheckBtn"),
  updateStatusText: $<HTMLDivElement>("updateStatusText"),
  modelWrap: $<HTMLDivElement>("modelWrap"),
  modelBtn: $<HTMLButtonElement>("modelBtn"),
  modelName: $<HTMLSpanElement>("modelName"),
  modelMenu: $<HTMLDivElement>("modelMenu"),
  modelMenuList: $<HTMLDivElement>("modelMenuList"),
  gpuChip: $<HTMLButtonElement>("gpuChip"),
  gpuName: $<HTMLSpanElement>("gpuName"),
  gpuUtil: $<HTMLSpanElement>("gpuUtil"),
  statusText: $<HTMLSpanElement>("statusText"),
  chatScroll: $<HTMLDivElement>("chatScroll"),
  scrollBottomBtn: $<HTMLButtonElement>("scrollBottomBtn"),
  chatInner: $<HTMLDivElement>("chatInner"),
  input: $<HTMLTextAreaElement>("input"),
  sendBtn: $<HTMLButtonElement>("sendBtn"),
};

export function scrollToBottom(force = false): void {
  const { chatScroll } = els;
  const nearBottom = chatScroll.scrollHeight - chatScroll.scrollTop - chatScroll.clientHeight < 180;
  if (force || nearBottom) chatScroll.scrollTop = chatScroll.scrollHeight;
}
