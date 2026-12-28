const $ = (id) => document.getElementById(id);

export const els = {
  sidebar: $("sidebar"),
  sidebarBackdrop: $("sidebarBackdrop"),
  newChatBtn: $("newChatBtn"),
  openSidebarBtn: $("openSidebarBtn"),
  closeSidebarBtn: $("closeSidebarBtn"),
  settingsBtn: $("settingsBtn"),
  historyList: $("historyList"),
  thinkToggle: $("thinkToggle"),
  langSelect: $("langSelect"),
  themeBtn: $("themeBtn"),
  themeLabel: $("themeLabel"),
  themeIcon: $("themeIcon"),
  modelWrap: $("modelWrap"),
  modelBtn: $("modelBtn"),
  modelName: $("modelName"),
  modelMenu: $("modelMenu"),
  modelMenuList: $("modelMenuList"),
  gpuChip: $("gpuChip"),
  gpuName: $("gpuName"),
  gpuUtil: $("gpuUtil"),
  statusDot: $("statusDot"),
  statusText: $("statusText"),
  chatScroll: $("chatScroll"),
  scrollBottomBtn: $("scrollBottomBtn"),
  chatInner: $("chatInner"),
  input: $("input"),
  sendBtn: $("sendBtn"),
};

export function scrollToBottom(force = false) {
  const { chatScroll } = els;
  const nearBottom = chatScroll.scrollHeight - chatScroll.scrollTop - chatScroll.clientHeight < 180;
  if (force || nearBottom) chatScroll.scrollTop = chatScroll.scrollHeight;
}
