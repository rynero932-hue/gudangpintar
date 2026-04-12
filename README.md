# 📦 GudangPintar - Sistem Manajemen Stok Toko

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![React](https://img.shields.io/badge/React-19.0-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![License](https://img.shields.io/badge/license-MIT-green)

GudangPintar adalah aplikasi **Single Page Application (SPA)** modern berbasis **React 19**, **TypeScript**, dan **Vite** yang dirancang untuk mengelola inventaris toko secara **efisien** dan **praktis**. Aplikasi ini cocok untuk UMKM, toko retail, minimarket, dan bisnis yang membutuhkan sistem manajemen stok yang simple namun powerful.

## ✨ Fitur Utama

### 🎯 Dashboard Interaktif
- **Statistik Real-time**: Lihat total produk, nilai inventaris, penjualan, dan profit dalam satu layar
- **Grafik Analitik**: Visualisasi pendapatan 7 hari terakhir dengan chart interaktif
- **Produk Terlaris**: Monitoring produk dengan penjualan tertinggi
- **Aktivitas Terakhir**: Timeline transaksi terbaru

### 📦 Manajemen Inventaris Lengkap
- **CRUD Produk**: Tambah, edit, dan hapus produk dengan form yang user-friendly
- **Auto-Generate SKU**: Generate kode SKU otomatis berdasarkan kategori dan nama
- **Multi-kategori**: Kelompokkan produk berdasarkan kategori
- **Pencarian Cepat**: Cari produk by nama atau SKU
- **Filter Kategori**: Filter produk berdasarkan kategori
- **Stock Status Indicator**: Visual indicator untuk status stok (danger, warning, success)
- **Export/Import CSV**: Backup dan restore data dalam format spreadsheet

### 💰 Point of Sale (POS) Modern
- **Antarmuka Kasir Intuitif**: Proses transaksi dengan cepat dan mudah
- **Mode Penjualan**: Support untuk transaksi offline dan online
- **Keranjang Belanja**: Tambah/kurangi quantity dengan mudah
- **Multi Payment Method**: Cash, Transfer Bank, Kartu Kredit, dan QRIS
- **Cetak Struk**: Auto-generate struk pembayaran yang bisa dicetak
- **Customer Name**: Catat nama pelanggan untuk tracking

### 📊 Analitik & Laporan Bisnis
- **Key Performance Metrics**: Total pendapatan, profit, margin, dan rata-rata transaksi
- **Analisis per Kategori**: Pie chart pendapatan berdasarkan kategori produk
- **Payment Method Analysis**: Bar chart metode pembayaran yang paling sering digunakan
- **Peak Hours**: Identifikasi jam-jam puncak penjualan
- **Top Profitable Products**: Daftar 10 produk paling menguntungkan
- **Inventory Turnover**: Rasio perputaran stok untuk identifikasi fast-moving vs slow-moving items

### 🔔 Notifikasi & Alert
- **Low Stock Alert**: Notifikasi otomatis untuk produk dengan stok menipis
- **Custom Threshold**: Atur sendiri batas minimum stok untuk setiap produk
- **Visual Notifications**: Badge counter untuk alert yang belum dilihat

### ⚙️ Pengaturan Fleksibel
- **Informasi Toko**: Kelola nama toko, alamat, dan nomor telepon
- **Regional Settings**: Pilih mata uang dan bahasa
- **Inventory Settings**: Konfigurasi threshold stok minimum
- **Receipt Customization**: Custom footer struk dan pengaturan pajak
- **Data Management**: Backup dan restore semua data dalam format JSON

## 🚀 Teknologi yang Digunakan

- **React 19** - Library UI modern dengan performance optimal
- **TypeScript** - Type safety untuk development yang lebih robust
- **Vite** - Build tool super cepat dengan HMR
- **Tailwind CSS 4** - Utility-first CSS framework
- **Recharts** - Library untuk visualisasi data dan grafik
- **Lucide React** - Icon library yang modern dan customizable
- **LocalStorage API** - Persistent storage tanpa backend

## 📋 Prasyarat

Pastikan sistem Anda telah menginstal:
- **Node.js** versi 18.x atau lebih tinggi
- **npm** atau **yarn** sebagai package manager

## 🛠️ Instalasi & Setup

### 1. Clone atau Download Repository
```bash
git clone https://github.com/yourusername/gudangpintar.git
cd gudangpintar
```

### 2. Install Dependencies
```bash
npm install
# atau
yarn install
```

### 3. Jalankan Development Server
```bash
npm run dev
# atau
yarn dev
```

Aplikasi akan berjalan di `http://localhost:3000` (atau port yang tersedia)

### 4. Build untuk Production
```bash
npm run build
# atau
yarn build
```

File production akan tersimpan di folder `dist/`

## 📁 Struktur Folder

```
gudangpintar/
├── src/
│   ├── components/          # Reusable React components
│   │   └── ProductForm.tsx  # Form untuk tambah/edit produk
│   ├── pages/               # Halaman utama aplikasi
│   │   ├── Dashboard.tsx    # Dashboard & statistik
│   │   ├── Inventory.tsx    # Manajemen inventaris
│   │   ├── POS.tsx          # Point of Sale / Kasir
│   │   ├── Analytics.tsx    # Laporan & analitik
│   │   └── SettingsPage.tsx # Pengaturan aplikasi
│   ├── utils/               # Utility functions
│   │   └── dataUtils.ts     # Helper functions untuk data operations
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   ├── types.ts             # TypeScript type definitions
│   └── index.css            # Global styles
├── index.html               # HTML template
├── package.json             # Dependencies & scripts
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite configuration
└── README.md                # Dokumentasi ini
```

## 🎨 Screenshot & Demo

### Dashboard
Lihat statistik bisnis Anda dalam satu layar dengan grafik interaktif.

### Inventaris
Kelola produk dengan mudah, lengkap dengan pencarian dan filter.

### Kasir (POS)
Interface kasir yang intuitif untuk transaksi cepat.

### Analitik
Dapatkan insights mendalam tentang performa bisnis Anda.

## 🌐 Deployment

### Vercel (Recommended)
1. Push code ke GitHub
2. Import project di [Vercel](https://vercel.com)
3. Deploy otomatis!

### Netlify
1. Jalankan `npm run build`
2. Drag & drop folder `dist/` ke [Netlify Drop](https://app.netlify.com/drop)

### cPanel / Shared Hosting
1. Jalankan `npm run build`
2. Upload isi folder `dist/` ke `public_html/`
3. Selesai!

## 💾 Penyimpanan Data

**GudangPintar menggunakan LocalStorage** untuk menyimpan semua data secara lokal di browser. Ini berarti:

✅ **Kelebihan:**
- Tidak perlu server/backend
- Gratis dan cepat
- Privacy terjaga (data tidak dikirim ke server)
- Bekerja offline

⚠️ **Catatan Penting:**
- Data akan hilang jika browser cache dibersihkan
- Tidak bisa diakses dari device/browser lain
- **Pastikan selalu backup data secara berkala!**

### Cara Backup Data
1. Buka menu Pengaturan
2. Klik tombol "Backup"
3. Simpan file `.json` di tempat aman (Google Drive, email, dll)

### Cara Restore Data
1. Klik tombol "Restore"
2. Pilih file backup `.json`
3. Data akan ter-restore otomatis

## 🔒 Keamanan

- Semua data tersimpan lokal di browser pengguna
- Tidak ada transmisi data ke server eksternal
- Tidak ada tracking atau analytics pihak ketiga
- Source code terbuka dan bisa diaudit

## 🤝 Kontribusi

Kontribusi sangat diterima! Silakan:
1. Fork repository ini
2. Buat branch baru (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📝 Roadmap

- [ ] Multi-user support dengan authentication
- [ ] Backend API integration (optional)
- [ ] Mobile app (React Native)
- [ ] Barcode scanner support
- [ ] Integration dengan marketplace (Tokopedia, Shopee)
- [ ] WhatsApp notification integration
- [ ] Advanced reporting (PDF export)
- [ ] Multi-warehouse support

## 📄 Lisensi

MIT License - Bebas digunakan untuk keperluan komersial maupun personal.

## 👨‍💻 Developer

Dikembangkan dengan ❤️ untuk membantu UMKM Indonesia berkembang.

## 🆘 Support

Jika ada pertanyaan atau masalah:
- Buat issue di GitHub
- Email: support@gudangpintar.com
- WhatsApp: 0812-xxxx-xxxx

---

**GudangPintar** - Kelola Stok, Tingkatkan Profit! 🚀
