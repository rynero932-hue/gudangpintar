# ❓ FAQ & Troubleshooting

Pertanyaan yang sering ditanyakan tentang GudangPintar.

---

## 📱 Penggunaan Aplikasi

### Bagaimana cara menambah produk baru?
1. Buka menu **Inventaris**
2. Klik tombol **"Tambah Produk"**
3. Isi form dengan lengkap:
   - Nama produk (wajib)
   - Kategori (wajib)
   - SKU (bisa auto-generate)
   - Stok awal
   - Harga beli dan harga jual
   - Informasi lainnya (opsional)
4. Klik **"Tambah Produk"**

### Bagaimana cara melakukan transaksi penjualan?
1. Buka menu **Kasir**
2. Cari produk dengan search box
3. Klik produk untuk menambahkan ke keranjang
4. Atur jumlah quantity jika perlu
5. Isi nama pelanggan (opsional)
6. Pilih metode pembayaran
7. Klik **"Proses & Cetak Struk"**

### Bagaimana cara melihat laporan penjualan?
1. Buka menu **Dashboard** untuk overview singkat
2. Buka menu **Analitik** untuk laporan lengkap:
   - Grafik pendapatan per kategori
   - Metode pembayaran yang sering dipakai
   - Jam puncak penjualan
   - Produk paling profitable
   - Inventory turnover

### Bagaimana cara export data ke Excel/CSV?
1. Buka menu **Inventaris**
2. Klik tombol **"Export CSV"**
3. File akan otomatis terdownload
4. Buka dengan Excel, Google Sheets, atau aplikasi spreadsheet lainnya

### Bagaimana cara import data dari CSV?
1. Siapkan file CSV dengan format yang benar
2. Buka menu **Inventaris**
3. Klik tombol **"Import CSV"**
4. Pilih file CSV Anda
5. Data akan otomatis ter-import

**Format CSV yang benar:**
```
ID,Nama,Kategori,Stok,Unit,Harga Beli,Harga Jual,SKU,Supplier,Min Stok
1,Beras Premium 5kg,Sembako,50,pcs,65000,75000,SEM-BER-001,PT Pangan Jaya,10
```

---

## 💾 Data & Backup

### Dimana data saya disimpan?
Data disimpan secara **lokal di browser** Anda menggunakan **localStorage**. Ini berarti:
- Data hanya ada di browser/device yang Anda gunakan
- Data tidak dikirim ke server manapun
- Privasi Anda terjaga

### Bagaimana cara backup data?
1. Klik tombol **"Backup"** di header aplikasi
2. File JSON akan terdownload
3. Simpan file ini di tempat aman:
   - Google Drive
   - Dropbox
   - Email ke diri sendiri
   - USB flash drive

**Penting:** Lakukan backup secara berkala!

### Bagaimana cara restore data?
1. Klik tombol **"Restore"** di header aplikasi
2. Pilih file backup JSON yang sudah Anda simpan
3. Data akan ter-restore otomatis
4. Refresh halaman jika perlu

### Apakah data saya aman?
Ya! Data Anda:
- ✅ Tersimpan lokal di browser (tidak ke server)
- ✅ Tidak dikirim ke pihak ketiga
- ✅ Tidak ada tracking atau analytics
- ⚠️ Akan hilang jika cache browser dihapus

**Tips:** Selalu backup data Anda!

---

## 🔔 Notifikasi & Alert

### Bagaimana cara mengatur peringatan stok menipis?
1. Buka menu **Pengaturan**
2. Di bagian **"Pengaturan Inventaris"**
3. Atur **"Batas Minimum Stok"**
4. Aktifkan **"Notifikasi stok menipis"**

Atau atur per produk:
1. Saat menambah/edit produk
2. Isi field **"Minimum Stok"**

### Kenapa saya tidak menerima notifikasi?
Pastikan:
- Notifikasi diaktifkan di Settings
- Minimum stok sudah diatur
- Stok produk benar-benar di bawah minimum

---

## 🖨️ Cetak Struk

### Bagaimana cara cetak struk?
Struk akan otomatis muncul setelah transaksi selesai. Anda akan ditanya: "Cetak struk pembayaran?"
- Klik **OK** untuk cetak
- Klik **Cancel** untuk skip

### Bagaimana cara custom footer struk?
1. Buka menu **Pengaturan**
2. Scroll ke **"Pengaturan Struk"**
3. Isi **"Teks Footer Struk"**
4. Contoh: "Terima kasih atas kunjungan Anda"

### Struk tidak muncul saat dicetak?
Pastikan:
- Browser Anda mengizinkan popup
- Printer terkoneksi (untuk physical printer)
- Coba gunakan browser lain

---

## ⚙️ Pengaturan

### Bagaimana cara mengganti nama toko?
1. Buka menu **Pengaturan**
2. Edit field **"Nama Toko"**
3. Klik **"Simpan Pengaturan"**

### Bagaimana cara mengganti mata uang?
1. Buka menu **Pengaturan**
2. Di **"Pengaturan Regional"**
3. Pilih mata uang yang diinginkan
4. Simpan

### Bagaimana cara reset semua data?
⚠️ **HATI-HATI!** Tindakan ini tidak bisa dibatalkan!

1. Backup data terlebih dahulu!
2. Buka menu **Pengaturan**
3. Scroll ke bawah
4. Klik **"Reset Semua Data"**
5. Konfirmasi

Semua produk, penjualan, dan pengaturan akan terhapus.

---

## 🐛 Troubleshooting

### Data saya hilang!
**Kemungkinan penyebab:**
- Cache browser dibersihkan
- Menggunakan browser/device berbeda
- Mode incognito/private browsing

**Solusi:**
- Gunakan file backup untuk restore
- Pastikan tidak menggunakan mode incognito
- Jangan clear browser data tanpa backup

### Aplikasi lambat atau lag
**Solusi:**
1. Clear cache browser
2. Refresh halaman (Ctrl/Cmd + R)
3. Tutup tab browser lain
4. Restart browser
5. Cek koneksi internet (untuk load assets)

### Produk tidak muncul di POS
**Kemungkinan:**
- Stok produk = 0
- Produk tidak cocok dengan pencarian

**Solusi:**
- Cek stok produk di menu Inventaris
- Pastikan ejaan pencarian benar
- Gunakan SKU untuk pencarian akurat

### Grafik tidak muncul
**Solusi:**
1. Pastikan ada data penjualan
2. Refresh halaman
3. Clear browser cache
4. Coba browser lain

### Error saat import CSV
**Kemungkinan:**
- Format CSV salah
- Ada data yang tidak valid

**Solusi:**
1. Pastikan format CSV sesuai contoh
2. Cek semua kolom terisi dengan benar
3. Hapus baris kosong
4. Pastikan harga dalam angka, bukan text

### Cetak struk tidak bekerja
**Solusi:**
1. Allow popup di browser
2. Pastikan printer connected
3. Test dengan "Save as PDF" dulu
4. Coba browser lain (Chrome/Edge recommended)

### Tidak bisa akses di mobile
**Solusi:**
- Aplikasi responsive, seharusnya bisa
- Gunakan browser mobile yang modern (Chrome, Safari)
- Refresh halaman
- Clear cache mobile

---

## 💡 Tips & Tricks

### 1. Keyboard Shortcuts
- **Tab** - Navigate form fields
- **Enter** - Submit form
- **Esc** - Close modal/popup
- **Ctrl/Cmd + F** - Search (browser default)

### 2. Efisiensi Kasir
- Gunakan **search by barcode** jika produk punya barcode
- Set produk favorit di kategori yang mudah diakses
- Gunakan **SKU singkat** untuk pencarian cepat

### 3. Monitoring Stok
- Set **minimum stok** untuk setiap produk
- Cek **Dashboard** setiap hari untuk alert
- Gunakan **Analytics** untuk lihat fast-moving items

### 4. Backup Rutin
- Backup **setiap hari** untuk bisnis aktif
- Backup **setiap minggu** untuk bisnis kecil
- Simpan backup di **multiple locations**

### 5. Optimasi Performa
- Jangan simpan ribuan produk (limit ~1000)
- Hapus data penjualan lama yang tidak diperlukan
- Export data lama ke CSV untuk archive

---

## 📞 Masih Ada Masalah?

Jika masalah Anda belum terjawab:

1. **Cek GitHub Issues**
   - https://github.com/username/gudangpintar/issues
   - Mungkin orang lain punya masalah yang sama

2. **Buat Issue Baru**
   - Jelaskan masalah dengan detail
   - Sertakan screenshot jika perlu
   - Mention browser & OS yang digunakan

3. **Kontak Support**
   - Email: support@gudangpintar.com
   - WhatsApp: 0812-xxxx-xxxx

---

## 🎓 Tutorial Video

Coming soon! Subscribe untuk update:
- YouTube: @gudangpintar
- Instagram: @gudangpintar

---

**Happy managing!** 🎉
