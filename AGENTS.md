# AGENTS.md

Panduan untuk agen dan pengembang yang bekerja di repo ini. Baca file ini sebelum mengubah kode.

## Ringkasan project

Ananta Harness adalah aplikasi desktop chat AI lokal: Electron shell + renderer HTML/CSS/JS murni (tanpa framework, tanpa bundler) yang terhubung ke server Ollama di `http://localhost:11434`. Entry point Electron adalah `src/main/index.js` (lihat `package.json` → `main`).

## Perintah

```powershell
npm install     # pasang dependensi (devDependencies: electron, electron-builder, typescript, @types/node)
npm run build   # kompilasi TypeScript ke JavaScript di tempat (tsc, dua project)
npm start       # build dulu, lalu jalankan aplikasi (electron .)
npm run dist    # build dulu, lalu build installer Windows (NSIS) ke folder dist/
```

- Semua kode aplikasi adalah TypeScript (`.ts`). `tsc` menghasilkan file `.js` di sebelah sumbernya; file hasil kompilasi itu diabaikan git (`src/**/*.js` di `.gitignore`) dan dibuat ulang oleh `npm run build`. Jangan edit file `.js` hasil kompilasi — edit file `.ts` sumbernya.
- Konfigurasi compiler: `tsconfig.main.json` (main process + preload, CommonJS), `tsconfig.renderer.json` (renderer, ES modules), dan `tsconfig.json` sebagai solution references untuk editor. Tipe bersama antara proses ada di `src/shared/api.types.d.ts`.
- Tidak ada test suite, linter, atau formatter. File di `src/` dikirim apa adanya ke installer (`build.files: src/**/*`), termasuk sumber `.ts` dan hasil `.js`.
- Verifikasi perubahan minimal:
  - `node --check <file.js>` untuk setiap file JS yang diubah.
  - Jalankan `npm start` dan cek tidak ada error di console renderer.
  - Untuk inspect renderer saat berjalan, jalankan electron dengan `--remote-debugging-port=9333`, lalu buka `http://127.0.0.1:9333/json` untuk mendapatkan URL WebSocket target halaman.
- Environment pengembangan saat ini adalah Windows + PowerShell. Perintah shell memakai sintaks PowerShell.

## Arsitektur

Tiga lapisan, jangan dicampur:

1. **`src/main/`** (proses utama, Node.js, CommonJS)
   - `index.js` — lifecycle app; urutan: `registerAppScheme()` sebelum `app.whenReady()`, lalu protocol + IPC handlers + window.
   - `config.js` — satu-satunya sumber konstanta main process, termasuk `OLLAMA_BASE_URL`. Jangan hardcode alamat Ollama di file lain.
   - `window.js` — BrowserWindow dengan `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. Link eksternal dibuka lewat `shell.openExternal`, navigasi keluar origin `app://renderer` diblokir.
   - `protocol.js` — scheme khusus `app://renderer` memuat `src/renderer/`; ada guard anti path traversal.
   - `services/ollama.js` — satu-satunya tempat `fetch` ke Ollama (`/api/tags`, `/api/chat` streaming).
   - `services/gpu.js` — statistik GPU: coba `nvidia-smi` dulu (hasil "tidak ada" di-cache), fallback counter WMI Windows. Field yang tidak tersedia boleh `null` (UI menampilkan `N/A`).
   - `ipc/` — handler tipis di atas services.

2. **`src/preload/index.ts`** (bridge)
   - Mengekspos `window.anantaai.ollama` (`listModels`, `chat`, `abort`) dan `window.anantaai.gpu` (`stats`) lewat `contextBridge`.
   - Streaming chat dari main process ke renderer lewat event `ollama:event` dengan `requestId`; preload mengubahnya menjadi Promise yang resolve `done`/`aborted` atau reject saat error.
   - Renderer tidak boleh memakai `require`, `ipcRenderer`, atau Node API secara langsung. Tambah fitur baru selalu lewat pola ini: service main → handler IPC → preload → service renderer.

3. **`src/renderer/`** (UI, ES modules — `<script type="module">`)
   - `scripts/main.ts` — entry point; semua `init*()` dipanggil dari sini.
   - `scripts/config.ts` — konstanta UI: `DEFAULT_MODEL` (`qwen3:1.7b`), `DEFAULT_LOCALE` (`id`), interval refresh model (15 dtk) dan polling GPU (2 dtk), `CHAT_OPTIONS`, `STORAGE_KEYS`.
   - `scripts/chat/conversations.js` — logika percakapan: kirim/stop streaming, buka/hapus percakapan, penyimpanan.
   - `scripts/state/` — `store.js` (state percakapan) dan `gpu.js` (state + riwayat GPU, maks. 60 sampel).
   - `scripts/services/` — `ollama.js` + `gpu.js` (wrapper tipis atas bridge), `storage.js` (localStorage).
   - `scripts/ui/` — satu file per komponen tampilan (sidebar, topbar, composer, modal, dst.). UI baru ditaruh di sini dan diinisialisasi dari `main.js`.
   - `scripts/lib/` — utilitas murni: `markdown.ts`, `html.ts` (escaping), `highlight.ts` (pewarnaan sintaks blok kode).
   - `index.html` — struktur statis saja. Dilarang script/style inline (CSP hanya mengizinkan `'self'`).
   - `styles/` — satu file per area; variabel tema di `tokens.css`, tema gelap lewat `[data-theme="dark"]`. Warna, radius, dan shadow baru harus memakai variabel yang ada bila memungkinkan.

### Saluran IPC

| Channel | Arah | Peran |
| --- | --- | --- |
| `ollama:list-models` | renderer → main | Daftar nama model dari Ollama |
| `ollama:chat` | renderer → main | Mulai streaming chat (`{ requestId, body }`) |
| `ollama:event` | main → renderer | Chunk/done/aborted/error per `requestId` |
| `ollama:abort` | renderer → main | Batalkan request yang sedang berjalan |
| `gpu:stats` | renderer → main | Snapshot statistik GPU saat ini (atau `null`) |

## Aturan yang wajib diikuti

### Bahasa antarmuka (i18n)

- Semua teks yang terlihat pengguna **wajib** lewat `t()` / `tList()` dari `scripts/i18n/index.js`. Jangan menambah string hardcode di JavaScript UI.
- Setiap kunci baru harus ditambahkan ke **kedua** file kamus: `locales/id.js` dan `locales/en.js`. Bahasa default adalah `id`.
- Teks statis di `index.html` memakai atribut `data-i18n` (isi teks), `data-i18n-title` (atribut `title`), atau `data-i18n-placeholder` (placeholder). Setelah mengganti bahasa, komponen yang render ulang teksnya (mis. daftar riwayat, label tema, status) harus ikut menyegarkan diri — lihat pola `onLocaleChange()` di `main.js` dan `refreshView()` di `chat/conversations.js`.
- System prompt model adalah kunci `systemPrompt` di kamus; jangan hardcode prompt di tempat lain.

### Pemilih model

- Model yang dipilih dikelola `scripts/ui/model-picker.ts`: pakai `getCurrentModel()` untuk membaca dan `setModelList(names)` untuk memperbarui daftar dari hasil `/api/tags`. Jangan mengembalikan `<select id="modelSelect">` lama.
- Jika daftar kosong atau model saat ini hilang, fallback ke `DEFAULT_MODEL`.

### Penyimpanan

- Kunci di `STORAGE_KEYS` (`anantaai_conversations_v1`, `anantaai_theme`, `anantaai_locale`). Mengganti kunci berarti data pengguna lama hilang — hanya lakukan bila disengaja dan disebutkan ke pengguna.
- Semua akses localStorage lewat `scripts/services/storage.js` (sudah dibungkus try/catch).

### Keamanan

- Jangan mengaktifkan `nodeIntegration`, jangan mematikan `sandbox`, jangan melonggarkan CSP di `index.html` tanpa alasan kuat.
- Jangan biarkan renderer memanggil `fetch` ke Ollama atau URL eksternal secara langsung; `connect-src 'self'` memang sudah memblokirnya.
- Teks dari model harus selalu di-escape/dirender aman (`lib/markdown.js` + `lib/html.js` adalah pola yang dipakai; pertahankan).

### Gaya kode

- Ikuti gaya file di sekitarnya: 2 spasi indentasi, titik koma, komentar singkat berbahasa Inggris, identifier bahasa Inggris.
- Semua komentar kode (JS/TS, CSS, HTML, YAML) wajib berbahasa Inggris; jangan menambah komentar berbahasa Indonesia. Aturan ini hanya berlaku untuk komentar — teks yang terlihat pengguna tetap lewat i18n (`locales/id.js` + `locales/en.js`).
- File kecil dengan satu tanggung jawab. Jangan menggemukkan `main.js` renderer dengan logika; taruh di modulnya masing-masing (`ui/`, `chat/`, `services/`, `state/`, `lib/`).
- Konstanta bersama selalu di file `config.js` (main atau renderer), bukan nilai ajaib yang tersebar.

## Hal yang mudah mengejutkan

- **Ollama adalah proses terpisah.** Aplikasi tidak menjalankan atau memasang Ollama; pengguna harus menjalankan `ollama serve` sendiri dan mengunduh model. Tanpa itu, status menampilkan "Tidak terhubung" dan pengiriman pesan gagal dengan petunjuk.
- **Riwayat percakapan bersifat per profil Electron** (origin `app://renderer`). Menghapus data aplikasi akan mengosongkan riwayat, tema, dan pilihan bahasa.
- **GPU di luar NVIDIA** (jalur WMI Windows): suhu dan daya selalu `null`; total VRAM dari `AdapterRAM` tidak akurat untuk GPU di atas 4 GB. Di Windows, nama counter WMI tidak bergantung bahasa Windows — jangan ganti ke nama counter yang terlokalisasi.
- **`services/gpu.js` di main process** menjalankan script PowerShell lewat `-EncodedCommand` (UTF-16LE + base64). Pola ini disengaja agar tidak rusak oleh encoding; bila mengubah script-nya, pertahankan caranya.
- **Tidak ada reload otomatis saat pengembangan.** Setelah mengubah file di `src/`, restart `npm start`.
- **Jangan edit** `node_modules/`, `dist/`, atau `package-lock.json` secara manual. Perbarui dependensi hanya lewat `npm install`.

## Sebelum menyelesaikan perubahan

1. Jalankan `npm run build` dan pastikan tidak ada error TypeScript.
2. Jalankan aplikasi dan pastikan: tidak ada error console, daftar model terisi, dan (bila Ollama berjalan) satu pesan berhasil streaming sampai selesai.
3. Bila menyentuh i18n, ganti bahasa ID → EN → ID dan pastikan tidak ada teks yang tertinggal dalam bahasa sebelumnya.
4. Bila menyentuh popup/modal, pastikan popup tetap bisa ditutup lewat tombol ×, klik di luar popup, dan `Esc`.
