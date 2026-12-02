<p align="center">
  <img src="src/assets/brand/logo-full.png" alt="Mamoru Logo" width="210" />
</p>

<h1 align="center">Mamoru-FE — Frontend Web Application</h1>

<p align="center">
  Aplikasi web interaktif <strong>Mamoru</strong> untuk bermain fisik terpandu anak usia 3–6 tahun, lengkap dengan Dashboard Orang Tua, Peta Tumbuh Kembang 4 Pilar, Kunci PIN Orang Tua, dan 3 Permainan Layar Penuh.
</p>

<p align="center">
  <a href="https://maamoru.my.id">Live Demo (maamoru.my.id)</a> ·
  <a href="https://youtu.be/e2guijHJPCM">Video Demo (YouTube)</a> ·
  <a href="https://github.com/Maamoru">Organisasi Maamoru</a> ·
  <a href="https://github.com/Maamoru/Mamoru-BE">Backend</a> ·
  <a href="https://github.com/Maamoru/Mamoru-Game-1-2">IoT Game 1 &amp; 2</a> ·
  <a href="https://github.com/Maamoru/Mamoru-Game-3">IoT Game 3</a>
</p>

---

## Fitur Utama

### 1. Halaman Publik & Autentikasi
- **Landing Page Responsif:** Penjelasan konsep *guided physical play*, 4 pilar stimulasi, showcase permainan, FAQ, Tentang Kami, dan form Kontak.
- **Autentikasi Aman:** Login & Registrasi berbasis **Better Auth** (Email/Password + Google OAuth) dengan *session cookie* lintas subdomain.

### 2. Dashboard Ramah Anak & Kontrol Orang Tua
- **Multi-Profil Anak:** Tambah & kelola beberapa profil anak dengan pilihan maskot (**Jerapah**, **Dino**, **Koala**).
- **PIN Orang Tua 4 Digit:** Mengunci akses ke tab **Daftar Anak**, **Ganti Profil Anak**, **Tambah Anak**, **Settings**, dan **Logout** menggunakan modal PIN bergambar Maskot Koala Gembok.
- **Batas Durasi Bermain Harian:** Pengaturan target waktu bermain harian (*screen time limit*) serta toggle terpisah untuk Efek Suara & Panduan Suara Anak.
- **Peta Tumbuh Kembang & Catatan Observasi:** Visualisasi progres 4 pilar (**Motorik Halus**, **Atensi & Fokus**, **Kognisi Warna**, **Sinkronisasi**), daftar lencana, riwayat sesi bermain, dan catatan observasi orang tua.
- **Leaderboard Bintang:** Peringkat mingguan, bulanan, dan sepanjang waktu untuk mengapresiasi konsistensi bermain harian anak.

### 3. Tiga Permainan Interaktif Layar Penuh
- **Kedai Teaji (`PRESS`):** Menahan tombol warna untuk menuang minuman boba hingga tepat di garis target across 5 ronde (30 detik/ronde, 5 ekspresi maskot, suara tuang & narasi anak ElevenLabs).
- **Pesta Makan (`SELECT`):** Memilih tombol warna makanan (**Daging**, **Air**, **Pisang**, **Daun**) untuk **Jerapah**, **Dino**, dan **Koala** across 3 ronde × 5 permintaan dengan 4 efek suara makan spesifik.
- **Gerbong Warna (`MOVE`):** Memasukkan bola warna (Merah, Hijau, Biru) ke 5 gerbong kereta berjalan across 3 kereta dengan suara mesin idling & klakson kereta.

---

## Mode Runtime (`VITE_APP_MODE`)

Aplikasi dapat berpindah antara mode simulasi dan mode perangkat IoT nyata hanya dengan mengubah 1 environment variable:

| `VITE_APP_MODE` | Perilaku |
| --- | --- |
| `demo` *(default)* | Mode evaluasi & demo online tanpa hardware. Koneksi perangkat otomatis siap, auto-demo aktif (bisa langsung diambil alih dengan klik/keyboard), dan ketiga game (**Kedai Teaji**, **Pesta Makan**, **Gerbong Warna**) dapat dimainkan penuh. |
| `production` | Mode operasional dengan perangkat IoT nyata. **Kedai Teaji** & **Pesta Makan** memantau status perangkat fisik secara real-time (`GET /api/game/device-status`) dan menerima input tombol fisik ESP32 melalui SSE (`/api/game/events`). **Gerbong Warna** dikunci dengan status *Segera Hadir* hingga modul fisik Game 3 selesai dikembangkan. |

---

## Tech Stack

- **Framework:** React 19 + TypeScript 5 + Vite 7
- **Styling & Animasi:** Tailwind CSS v4 + Framer Motion
- **State & Data Fetching:** TanStack Query v5 + Axios
- **Routing:** React Router v7
- **Audio:** ElevenLabs Indonesian Kids Voiceovers & Custom Game SFX (`/public/audio/*.mp3`)
- **Hardware Real-Time Stream:** `EventSource` (Server-Sent Events) ke `Mamoru-BE`

---

## Struktur Direktori

```text
src/
├── api/                 # TanStack Query hooks (auth, child, game, leaderboard, setting, contact)
├── assets/              # Brand logo, maskot, ikon dashboard, aset 3 game
├── components/          # Komponen umum & layout publik/auth
├── config/              # api-client, react-query, routes, runtime (VITE_APP_MODE), seo
├── constants/           # API endpoint constants
├── hooks/game/          # useHardwareButtonEvents (SSE listener untuk ESP32)
├── pages/
│   ├── dashboard/       # DashboardPage, Sidebar, GamesScreen, ChildrenScreen, Leaderboard, Settings
│   ├── play/            # TeajiPlayPage, FeedMascotPlayPage, ColorTrainPlayPage, GameSessionControls
│   ├── home/            # Landing page sections
│   └── ...              # about, faq, contact, login, register
├── types/               # TypeScript interfaces
└── utils/sound.ts       # Audio controller (SFX, looping pour/train idle, voiceover)
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** `>= 20`
- **Mamoru-BE** berjalan di `http://localhost:4001` (atau arahkan `VITE_API_URL` ke `https://api.maamoru.my.id`)

### Langkah Instalasi

```bash
# 1. Clone repository
git clone https://github.com/Maamoru/Mamoru-FE.git
cd Mamoru-FE

# 2. Install dependensi
npm install

# 3. Salin file environment
cp .env.example .env
```

Isi `.env`:
```env
VITE_API_URL=http://localhost:4001
VITE_APP_MODE=demo
```
*(Ubah `VITE_APP_MODE=production` jika ingin menghubungkan langsung dengan kontroler fisik ESP32 melalui MQTT → Backend SSE.)*

```bash
# 4. Jalankan development server
npm run dev

# 5. Lint & production build
npm run lint
npm run build
```

---

## Deployment

Frontend di-deploy menggunakan **Coolify** (auto-deploy dari branch `main`) dan dapat diakses secara publik di **[https://maamoru.my.id](https://maamoru.my.id)**.
