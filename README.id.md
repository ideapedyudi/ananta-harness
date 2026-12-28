# AnantaAI Harness

[English](README.md) | **Bahasa Indonesia**

<p align="center">
  <img src="src/renderer/assets/logo.png" alt="Logo AnantaAI Harness" width="120">
</p>

AnantaAI Harness adalah aplikasi desktop chat AI yang berjalan sepenuhnya lokal lewat [Ollama](https://ollama.com), dibangun dengan Electron. Tanpa internet dan tanpa API key. Semua percakapan tersimpan di perangkatmu.

<p align="center">
  <img src="assets/screenshot.png" alt="Layar chat AnantaAI Harness" width="900">
</p>

## Fitur

- Chat dengan model Ollama lokal, jawaban tampil secara streaming
- Pilihan model dari yang terpasang di Ollama (diperbarui otomatis tiap 15 detik)
- Blok kode dengan pewarnaan sintaks dan tombol salin
- Mode berpikir (thinking) untuk model yang mendukung, mis. Qwen3
- Riwayat percakapan tersimpan lokal, bisa dibuka dan dihapus
- Tombol ke pesan terakhir muncul otomatis saat kamu scroll menjauhi bagian bawah chat
- Antarmuka tersedia dalam English dan Bahasa Indonesia (Bahasa Indonesia sebagai default di aplikasi)
- Tema terang dan gelap
- Statistik GPU: nama GPU yang dipakai, utilisasi, VRAM, suhu, dan daya, lengkap dengan grafik 2 menit terakhir
- Lihat respons asli Ollama (JSON) dari setiap jawaban

## Persiapan

1. Install [Node.js](https://nodejs.org) versi LTS terbaru.
2. Install [Ollama](https://ollama.com), lalu jalankan dan unduh model:

   ```bash
   ollama serve
   ollama pull qwen3:1.7b
   ```

   Model lain bisa dipakai asalkan sudah diunduh, misalnya `ollama pull llama3.2`.

## Menjalankan

```bash
npm install
npm start
```

## Build installer (Windows)

```bash
npm run dist
```

Hasil installer (NSIS) ada di folder `dist/`.

## Struktur project

```
anantaai-chat/
├── package.json              # Konfigurasi app dan build (electron-builder)
├── build/
│   ├── icon.ico              # Icon aplikasi untuk installer Windows
│   └── icon.png              # Icon aplikasi ukuran besar (1024px)
└── src/
    ├── main/                 # Proses utama Electron (Node.js, CommonJS)
    │   ├── index.js          # Entry point dan lifecycle aplikasi
    │   ├── config.js         # Konstanta: nama app, path, alamat Ollama
    │   ├── window.js         # Pembuatan BrowserWindow dan keamanan navigasi
    │   ├── protocol.js       # Scheme app:// untuk memuat file renderer
    │   ├── ipc/
    │   │   ├── ollama.js     # Handler IPC chat ke Ollama (streaming)
    │   │   └── gpu.js        # Handler IPC statistik GPU
    │   └── services/
    │       ├── ollama.js     # Client HTTP ke Ollama (/api/tags, /api/chat)
    │       └── gpu.js        # Baca statistik GPU (nvidia-smi / WMI Windows)
    ├── preload/
    │   └── index.js          # Bridge aman: window.anantaai.ollama & window.anantaai.gpu
    └── renderer/             # UI — modul TypeScript yang dikompilasi di tempat ke JavaScript
        ├── index.html
        ├── assets/
        │   └── logo.png      # Logo aplikasi
        ├── styles/           # CSS per bagian, variabel tema di tokens.css
        │   ├── tokens.css  base.css  layout.css  sidebar.css
        │   ├── chat.css    composer.css  modal.css  responsive.css
        └── scripts/
            ├── main.ts       # Entry point renderer
            ├── config.js     # Pengaturan UI: model default, bahasa, interval
            ├── icons.js      # Kumpulan ikon SVG
            ├── i18n/         # Sistem bahasa dan kamus id.js + en.js
            ├── chat/         # Logika percakapan (kirim, buka, hapus, stop)
            ├── state/        # State aplikasi (percakapan dan GPU)
            ├── services/     # Akses storage lokal dan bridge ke main process
            ├── lib/          # Utilitas (render markdown, escape HTML, pewarnaan sintaks)
            └── ui/           # Komponen tampilan (sidebar, topbar, popup, dll.)
```

## Konfigurasi

| Kebutuhan | Lokasi |
| --- | --- |
| Alamat server Ollama | `src/main/config.js` → `OLLAMA_BASE_URL` (default `http://localhost:11434`) |
| Model default | `src/renderer/scripts/config.js` → `DEFAULT_MODEL` (default `qwen3:1.7b`) |
| Bahasa default | `src/renderer/scripts/config.js` → `DEFAULT_LOCALE` (default `id`) |
| Parameter chat (temperature, context) | `src/renderer/scripts/config.js` → `CHAT_OPTIONS` |
| Teks antarmuka | `src/renderer/scripts/i18n/locales/id.js` dan `en.js` |

Pilihan bahasa, tema, dan riwayat percakapan disimpan di `localStorage` (origin `app://renderer`), jadi tetap ada saat aplikasi dibuka lagi.

## Statistik GPU

Nama GPU ditampilkan di topbar. Klik untuk membuka popup statistik.

- GPU NVIDIA dibaca lewat `nvidia-smi` (biasanya ikut terpasang bersama driver).
- GPU lain (AMD/Intel) di Windows dibaca lewat counter WMI. Suhu dan daya tidak tersedia di jalur ini, dan total VRAM bisa tidak akurat untuk GPU di atas 4 GB.
- Nilai yang tidak tersedia ditampilkan sebagai `N/A`.

## Keamanan

- `contextIsolation` aktif, `nodeIntegration` mati, `sandbox` aktif.
- Renderer tidak mengakses jaringan, file, atau Node.js secara langsung; semua lewat preload bridge.
- Semua request ke Ollama dilakukan main process.
- Content Security Policy dibatasi ke `self`, dan tautan eksternal dibuka di browser bawaan.

## Troubleshooting

- **Status "Tidak terhubung" / jawaban gagal:** pastikan Ollama berjalan dengan `ollama serve`, lalu cek model sudah terunduh dengan `ollama pull qwen3:1.7b`.
- **Model pilihan kosong:** tunggu beberapa detik, daftar model diperbarui otomatis. Pastikan model memang sudah diunduh.
- **GPU tidak terdeteksi:** untuk NVIDIA, pastikan `nvidia-smi` bisa dijalankan dari terminal.
