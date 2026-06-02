# ARCHANA PHOTOBOOTH

Aplikasi desktop Photo Booth berbasis Electron.js + React.js dengan fitur lengkap untuk event photobooth.

![ARCHANA PHOTOBOOTH](assets/logo/logo.png)

## ✨ Fitur Utama

- 🎫 **Payment Gate** - Halaman pembayaran manual dengan pilihan paket
- 🖼️ **Template Selection** - 8 template bawaan (4R, Strip, Wedding, Birthday, dll)
- 📸 **Webcam Capture** - Preview kamera live dengan countdown animasi
- 🎨 **Photo Rendering** - Gabungkan foto dengan template menggunakan Sharp
- 🖨️ **Print** - Cetak hasil foto langsung ke printer
- ⚙️ **Admin Panel** - Kelola template, pengaturan, dan laporan harian
- 💾 **SQLite Database** - Simpan data sesi, template, dan pengaturan
- 🔒 **PIN Admin** - Akses admin panel dengan PIN (default: 1234)

## 🚀 Cara Install

### Prasyarat
- [Node.js](https://nodejs.org/) v18 atau lebih baru
- Windows 10/11
- Webcam (untuk capture foto)

### Langkah Install

```bash
# 1. Clone atau download project
cd archana-photobooth

# 2. Install dependencies
npm install

# 3. Jalankan dalam mode development
npm run dev
```

## 💻 Cara Menjalankan

### Mode Development
```bash
npm run dev
```
Ini akan menjalankan Vite dev server dan Electron secara bersamaan. Aplikasi akan terbuka dalam mode windowed dengan DevTools.

### Mode Production (tanpa build)
```bash
npm run build
npm start
```

## 📦 Cara Build Aplikasi Windows

```bash
# Build menjadi installer .exe
npm run package
```

Hasil build akan tersimpan di folder `release/`.

## 🖼️ Cara Menambah Template Baru

### Via Admin Panel
1. Buka aplikasi
2. Klik "Admin Mode" di halaman utama
3. Masukkan PIN: `1234`
4. Pilih tab "Template"
5. Isi form "Tambah Template Baru"
6. Klik "Tambah Template"

### Via File Manual
1. Buat file overlay PNG (transparan) dengan ukuran sesuai canvas
2. Simpan di `assets/templates/nama_template.png`
3. Buat thumbnail dan simpan di `assets/thumbnails/nama_template.png`
4. Tambahkan data template di Admin Panel

### Format Photo Slots JSON
```json
[
  { "x": 60, "y": 60, "width": 1080, "height": 1440 }
]
```
- `x`, `y`: posisi foto dalam canvas (piksel dari kiri atas)
- `width`, `height`: ukuran slot foto

### Contoh Template Multi-Foto (Strip 2x6)
```json
[
  { "x": 30, "y": 30, "width": 540, "height": 390 },
  { "x": 30, "y": 450, "width": 540, "height": 390 },
  { "x": 30, "y": 870, "width": 540, "height": 390 },
  { "x": 30, "y": 1290, "width": 540, "height": 390 }
]
```

## 🖨️ Cara Mengatur Printer

### Via Admin Panel
1. Buka Admin Panel (PIN: `1234`)
2. Tab "Pengaturan"
3. Pilih printer dari dropdown "Printer Default"
4. Aktifkan "Auto Print" jika ingin cetak tanpa dialog

### Catatan
- Pastikan printer sudah terinstall di Windows
- Untuk auto print, printer harus dipilih terlebih dahulu
- Jika auto print dimatikan, akan muncul print dialog Windows

## 🔐 Cara Masuk Admin Panel

1. Di halaman utama (Payment Gate), klik tombol "⚙️ Admin Mode" di pojok kanan bawah
2. Masukkan PIN: **1234** (default)
3. PIN dapat diubah di tab "Pengaturan"

### Fitur Admin Panel
- **Dashboard**: Statistik sesi dan cetak hari ini
- **Template**: Kelola template (tambah, hapus, aktif/nonaktif)
- **Pengaturan**: Brand name, PIN, countdown, printer, dll
- **Laporan**: Detail semua sesi hari ini

## 📁 Struktur Folder

```
archana-photobooth/
├── package.json          # Konfigurasi project
├── vite.config.js        # Konfigurasi Vite
├── index.html            # Entry HTML
├── electron/
│   ├── main.js           # Electron main process
│   ├── preload.js        # Context bridge
│   ├── database.js       # SQLite setup & queries
│   ├── printHandler.js   # Print handler
│   └── renderHandler.js  # Sharp image composition
├── src/
│   ├── main.jsx          # React entry
│   ├── App.jsx           # Route definitions
│   ├── App.css           # Design system & styles
│   ├── pages/
│   │   ├── PaymentGate.jsx
│   │   ├── TemplateSelect.jsx
│   │   ├── CameraCapture.jsx
│   │   ├── Preview.jsx
│   │   ├── AdminLogin.jsx
│   │   └── AdminPanel.jsx
│   ├── components/
│   │   ├── Button.jsx
│   │   ├── PackageCard.jsx
│   │   ├── TemplateCard.jsx
│   │   ├── Countdown.jsx
│   │   └── CameraView.jsx
│   ├── services/
│   │   ├── database.js
│   │   ├── printService.js
│   │   ├── renderService.js
│   │   ├── cameraService.js
│   │   ├── sessionService.js
│   │   └── paymentService.js
│   └── data/
│       ├── defaultTemplates.js
│       └── defaultPackages.js
├── assets/
│   ├── templates/        # Overlay PNG files
│   ├── thumbnails/       # Template thumbnails
│   └── logo/             # Brand logo
├── output/
│   ├── raw/              # Raw webcam captures
│   └── final/            # Final composited images
└── database/
    └── photobooth.sqlite # SQLite database (auto-created)
```

## 🔧 Pengembangan Selanjutnya

### Payment Gateway (Midtrans/QRIS)
File `src/services/paymentService.js` sudah disiapkan dengan fungsi:
- `createPayment()` - Buat request pembayaran
- `checkPaymentStatus()` - Cek status pembayaran
- `unlockSession()` - Buka sesi setelah pembayaran dikonfirmasi

### Integrasi Kamera DSLR
File `src/services/cameraService.js` sudah disiapkan dengan fungsi:
- `connectDSLR()` - Koneksi ke kamera DSLR
- `captureDSLR()` - Ambil foto dari DSLR

## 📝 Lisensi

ARCHANA PHOTOBOOTH © 2025. All rights reserved.
