# GudangPintar - Sistem Manajemen Stok Toko

GudangPintar adalah aplikasi Single Page Application (SPA) berbasis React dan Vite yang digunakan untuk melacak dan mengelola inventaris toko secara efisien. Aplikasi ini mendukung fitur Point of Sale (POS) cepat, pencadangan data, analitik lanjutan, dan sistem peringatan stok otomatis.

## Fitur Utama

- **Manajemen Inventaris**: Tambah, edit, dan hapus barang dengan mudah.
- **Kasir (POS) Cepat**: Memproses penjualan secara offline maupun pesanan online.
- **Notifikasi Otomatis**: Peringatan untuk barang yang stoknya sudah menipis.
- **Laporan & Analitik Visual**: Menyediakan rasio perputaran stok (turnover), barang paling menguntungkan, serta jam puncak penjualan menggunakan Recharts.
- **Export & Import CSV**: Manipulasi data gudang dalam format spreadsheet.
- **Backup Data Lokal**: Amankan informasi dalam format JSON.

## Prasyarat Lingkungan

Pastikan Anda telah menginstal `Node.js` (minimal versi 18 atau 20) dan package manager seperti `npm` atau `yarn`.

## Menjalankan secara Lokal (Development)

1. **Install dependensi**
   ```bash
   npm install
   ```
2. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser pada alamat yang tertera (biasanya `http://localhost:3000` atau `http://localhost:5173`).

## Panduan Deployment (Production)

Karena aplikasi ini dibangun menggunakan Vite (SPA React statis), Anda dapat men-deploy-nya di platform web hosting statis apa pun seperti Vercel, Netlify, GitHub Pages, atau shared hosting (cPanel).

1. **Build aplikasi**
   ```bash
   npm run build
   ```
2. **Hasil Build**
   Setelah perintah dijalankan, Vite akan menghasilkan sebuah folder `dist/` (atau `build/`). Folder ini bersisikan file-file `.html`, `.js`, dan `.css` terkompresi.
3. **Upload ke Hosting**
   Cukup unggah seluruh isi folder `dist/` tersebut ke root direktori web server Anda (contoh: folder `public_html` di cPanel) atau hubungkan ke platform serverless deployment favorit Anda.

## Basis Data

GudangPintar versi awal ini dirancang tanpa backend khusus untuk memudahkan pengetesan di berbagai lingkungan. Seluruh data disimpan dan diproses secara native pada penyimpanan peramban (`localStorage`). Gunakan fitur **Backup Data** dan simpan file `.json` Anda agar data penting toko tidak hilang saat pengguna membersihkan riwayat dan cache browser.
