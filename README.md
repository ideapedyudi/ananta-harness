# AnantaAI Harness

**English** | [Bahasa Indonesia](README.id.md)

<p align="center">
  <img src="src/renderer/assets/logo.png" alt="AnantaAI Harness logo" width="120">
</p>

AnantaAI Harness is a local-first desktop AI chat app built with Electron and powered by [Ollama](https://ollama.com). No internet and no API key needed. All conversations are stored on your device.

<p align="center">
  <img src="assets/screenshot.png" alt="AnantaAI Harness chat screen" width="900">
</p>

## Features

- Chat with local Ollama models, with streamed responses
- Model picker populated from your installed Ollama models (auto-refreshed every 15 seconds)
- Syntax-highlighted code blocks with a copy button
- Thinking mode for supported models, e.g. Qwen3
- Local conversation history you can reopen and delete
- A scroll-to-bottom button appears whenever you scroll away from the latest message
- Interface available in English and Bahasa Indonesia (Indonesian by default in the app)
- Light and dark themes
- GPU statistics: the GPU in use with utilization, VRAM, temperature, and power, plus a chart of the last 2 minutes
- Inspect the raw Ollama response (JSON) for every answer

## Requirements

1. Install the latest LTS release of [Node.js](https://nodejs.org).
2. Install [Ollama](https://ollama.com), then run it and download a model:

   ```bash
   ollama serve
   ollama pull qwen3:1.7b
   ```

   Any other downloaded model works too, for example `ollama pull llama3.2`.

## Run

```bash
npm install
npm start
```

## Build the installer (Windows)

```bash
npm run dist
```

The NSIS installer is written to the `dist/` folder.

## Project structure

```
anantaai-chat/
├── package.json              # App and build configuration (electron-builder)
├── build/
│   ├── icon.ico              # App icon for the Windows installer
│   └── icon.png              # Large app icon (1024px)
└── src/
    ├── main/                 # Electron main process (Node.js, CommonJS)
    │   ├── index.js          # Entry point and app lifecycle
    │   ├── config.js         # Constants: app name, paths, Ollama address
    │   ├── window.js         # BrowserWindow creation and navigation security
    │   ├── protocol.js       # app:// scheme that serves renderer files
    │   ├── ipc/
    │   │   ├── ollama.js     # IPC handlers for Ollama chat (streaming)
    │   │   └── gpu.js        # IPC handler for GPU statistics
    │   └── services/
    │       ├── ollama.js     # HTTP client for Ollama (/api/tags, /api/chat)
    │       └── gpu.js        # GPU stats reader (nvidia-smi / Windows WMI)
    ├── preload/
    │   └── index.js          # Safe bridge: window.anantaai.ollama & window.anantaai.gpu
    └── renderer/             # UI — plain HTML, CSS, JavaScript modules (no build step)
        ├── index.html
        ├── assets/
        │   └── logo.png      # App logo
        ├── styles/           # CSS per area, theme variables in tokens.css
        │   ├── tokens.css  base.css  layout.css  sidebar.css
        │   ├── chat.css    composer.css  modal.css  responsive.css
        └── scripts/
            ├── main.js       # Renderer entry point
            ├── config.js     # UI settings: default model, language, intervals
            ├── icons.js      # SVG icon collection
            ├── i18n/         # Language system and id.js + en.js dictionaries
            ├── chat/         # Conversation logic (send, open, delete, stop)
            ├── state/        # App state (conversations and GPU)
            ├── services/     # Local storage access and bridge to the main process
            ├── lib/          # Utilities (markdown rendering, HTML escaping, syntax highlighting)
            └── ui/           # View components (sidebar, topbar, popups, etc.)
```

## Configuration

| Setting | Location |
| --- | --- |
| Ollama server address | `src/main/config.js` → `OLLAMA_BASE_URL` (default `http://localhost:11434`) |
| Default model | `src/renderer/scripts/config.js` → `DEFAULT_MODEL` (default `qwen3:1.7b`) |
| Default language | `src/renderer/scripts/config.js` → `DEFAULT_LOCALE` (default `id`) |
| Chat parameters (temperature, context) | `src/renderer/scripts/config.js` → `CHAT_OPTIONS` |
| Interface texts | `src/renderer/scripts/i18n/locales/id.js` and `en.js` |

Language choice, theme, and conversation history are kept in `localStorage` (origin `app://renderer`), so they persist across launches.

## GPU statistics

The GPU in use is shown in the topbar. Click it to open the statistics popup.

- NVIDIA GPUs are read through `nvidia-smi` (usually installed together with the driver).
- Other GPUs (AMD/Intel) on Windows are read through WMI performance counters. Temperature and power are unavailable on this path, and total VRAM may be inaccurate for GPUs above 4 GB.
- Unavailable values are shown as `N/A`.

## Security

- `contextIsolation` on, `nodeIntegration` off, `sandbox` on.
- The renderer never touches the network, the filesystem, or Node.js directly; everything goes through the preload bridge.
- All Ollama requests are made by the main process.
- The Content Security Policy is restricted to `self`, and external links open in your default browser.

## Troubleshooting

- **"Not connected" status / failed answers:** make sure Ollama is running with `ollama serve`, then check the model is downloaded with `ollama pull qwen3:1.7b`.
- **Empty model list:** wait a few seconds — the model list refreshes automatically. Make sure the model has actually been downloaded.
- **GPU not detected:** for NVIDIA, check that `nvidia-smi` runs from a terminal.
