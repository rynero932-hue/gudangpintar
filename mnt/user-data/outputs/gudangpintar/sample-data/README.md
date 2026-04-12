# Sample Data untuk GudangPintar

Folder ini berisi data sample yang bisa digunakan untuk testing dan demo aplikasi.

## 📁 Files

### products.csv
File CSV berisi 40 produk sample dari berbagai kategori:
- **Sembako** - 8 produk (beras, minyak, gula, tepung)
- **Bumbu** - 4 produk (kecap, saus)
- **Minuman** - 10 produk (teh, susu, air mineral, kopi)
- **Makanan Instant** - 3 produk (mie instan)
- **Snack** - 9 produk (biskuit, wafer, keripik, permen, coklat)
- **Kebersihan** - 11 produk (sabun, pasta gigi, shampo, tisu, dll)

**Total:** 40 produk dengan stok dan harga realistis

## 🚀 Cara Menggunakan

### Import ke Aplikasi

1. Buka GudangPintar
2. Masuk ke menu **Inventaris**
3. Klik tombol **"Import CSV"**
4. Pilih file `products.csv`
5. Data akan otomatis ter-import!

### Format CSV

File menggunakan format standar:
```
ID,Nama,Kategori,Stok,Unit,Harga Beli,Harga Jual,SKU,Supplier,Min Stok
```

**Catatan:**
- Separator: Comma (`,`)
- Encoding: UTF-8
- Header: Baris pertama

## ✏️ Customization

Anda bisa edit file CSV ini dengan:
- Microsoft Excel
- Google Sheets
- LibreOffice Calc
- Text editor (VS Code, Notepad++)

### Tips Edit CSV:
1. Jangan ubah header (baris pertama)
2. Pastikan semua kolom terisi
3. Harga dalam angka (tanpa "Rp" atau titik)
4. SKU harus unik
5. Save as CSV UTF-8

## 📊 Statistik Sample Data

- **Total Produk:** 40
- **Total Kategori:** 6
- **Total Stok:** 2,890 unit
- **Total Nilai (Jual):** Rp 39,870,000
- **Total Nilai (Beli):** Rp 33,160,000
- **Estimasi Profit:** Rp 6,710,000 (20.2%)

## 🎯 Use Case Testing

Data ini cocok untuk testing:
- ✅ Import/Export CSV
- ✅ Multi-kategori filtering
- ✅ Search functionality
- ✅ Low stock alerts (beberapa produk < min stock)
- ✅ POS transactions
- ✅ Analytics & reporting
- ✅ Inventory turnover analysis

## 🔄 Generate More Data

Untuk generate data lebih banyak, Anda bisa:

1. **Duplikasi & Edit Manual**
   - Copy paste baris
   - Edit nama dan SKU
   - Adjust stok dan harga

2. **Gunakan Excel Formula**
   ```excel
   =CONCATENATE(A2, " - ", B2)  // Generate nama variant
   ```

3. **Online Tools**
   - [Mockaroo](https://www.mockaroo.com/)
   - [GenerateData](https://www.generatedata.com/)

## 💡 Pro Tips

1. **Realistic Testing**
   - Adjust stok mendekati kondisi nyata
   - Variasi harga buy/sell
   - Mix produk fast-moving & slow-moving

2. **Low Stock Testing**
   - Set beberapa produk dengan stok < min
   - Test notifikasi system

3. **Category Testing**
   - Pastikan setiap kategori ada minimal 3 produk
   - Test filter dan analytics per kategori

4. **SKU Pattern**
   - Format: `[CAT]-[PRO]-[NUM]`
   - CAT: 3 huruf kategori
   - PRO: 3 huruf produk
   - NUM: 3 digit number

## 🆘 Troubleshooting

**Import gagal?**
- Check format CSV (comma-separated)
- Pastikan encoding UTF-8
- Hapus baris kosong
- Check semua kolom terisi

**Data tidak muncul?**
- Refresh halaman
- Check browser console
- Clear localStorage jika perlu

**Duplikat SKU?**
- SKU harus unique
- Edit SKU yang duplikat
- Re-import

## 📝 Notes

- Data ini untuk **demo/testing** saja
- Harga bersifat **ilustrasi**
- Supplier **fiktif**
- Adjust sesuai kebutuhan bisnis Anda

---

**Happy Testing!** 🚀
