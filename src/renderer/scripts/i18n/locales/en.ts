export const en = {
  "sidebar.close": "Close sidebar",
  "sidebar.open": "Open sidebar",
  "sidebar.newChat": "New chat",
  "sidebar.thinking": "Thinking mode",
  "sidebar.thinkingHint": "Enable Qwen3 thinking mode (smarter, slower)",
  "sidebar.language": "Language",
  "sidebar.languageHint": "Choose interface language",
  "sidebar.themeHint": "Switch light/dark theme",
  "sidebar.empty": "No conversations yet",
  "sidebar.untitled": "New chat",
  "sidebar.delete": "Delete conversation",

  "theme.dark": "Dark",
  "theme.light": "Light",

  "settings.title": "Settings",
  "settings.theme": "Theme",
  "sidebar.settings": "Settings",

  "update.title": "Updates",
  "update.hint": "Check for the latest version on GitHub",
  "update.check": "Check",
  "update.checking": "Checking for updates…",
  "update.available": "Version {version} is available",
  "update.download": "Download",
  "update.downloading": "Downloading update… {percent}%",
  "update.downloaded": "Version {version} is ready to install",
  "update.installRestart": "Install & restart",
  "update.later": "Later",
  "update.upToDate": "You're on the latest version ({version})",
  "update.failed": "Failed to check for updates",
  "update.unsupported": "Updates are unavailable in development mode",

  "gpu.detecting": "Detecting GPU…",
  "gpu.notFound": "No GPU detected",
  "gpu.clickHint": "Click for GPU statistics",
  "gpu.hint": "Updated every 2 seconds · last 2 minutes",
  "gpu.utilization": "Utilization",
  "gpu.vram": "VRAM",
  "gpu.temperature": "Temperature",
  "gpu.power": "Power",

  "model.pick": "Choose model",

  "status.title": "Ollama connection status",
  "status.checking": "Checking…",
  "status.connected": "Connected",
  "status.disconnected": "Not connected",

  "composer.placeholder": "Ask anything…",
  "composer.send": "Send",
  "composer.stop": "Stop",

  "chat.scrollBottom": "Jump to latest message",

  "foot.note": "Ananta Harness can make mistakes. Double-check important information.",

  "empty.title": "How can I help you today?",
  "empty.desc": "Ask anything, from ideas and writing to programming. Your conversations are saved on this device.",
  "suggestions": [
    "Explain what machine learning is in simple terms.",
    "Write a Python function to check whether a number is prime, with an explanation.",
    "Write a short poem about sunset at the beach.",
    "What is the difference between RAM and SSD?",
  ],
  "systemPrompt":
    "You are Ananta Harness, a helpful, friendly and accurate AI assistant. " +
    "Answer clearly and concisely in the same language as the user's question.",

  "msg.thinking": "Thinking process",
  "msg.noAnswer": "(no answer)",
  "msg.thinkingOnly": "(model only produced a thinking process)",
  "msg.tokens": "{count} tokens",
  "msg.response": "response",
  "msg.viewRaw": "Click to view the original Ollama response (JSON)",
  "msg.copy": "Copy",
  "msg.copied": "Copied",
  "msg.failed": "Failed",

  "code.label": "code",

  "modal.title": "Original Ollama response",
  "modal.subDone": "POST /api/chat · final (done) response from Ollama",
  "modal.subLegacy": "The original response was not saved for this older message — showing the available data",
  "modal.fallbackNote": "The original response is not available for this message (saved before this feature existed).",
  "modal.close": "Close",
  "modal.copyJson": "Copy JSON",
  "modal.copied": "Copied ✓",

  "error.connect": "Failed to reach Ollama",
  "error.hint":
    "Make sure Ollama is running. Open a terminal and run <code>ollama serve</code>, " +
    "and make sure the model is downloaded (<code>ollama pull qwen3:1.7b</code>).",
};
