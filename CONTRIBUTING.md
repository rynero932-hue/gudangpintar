# Contributing to GudangPintar

Terima kasih atas minat Anda untuk berkontribusi pada GudangPintar! 🎉

## Cara Berkontribusi

### 1. Fork Repository
Klik tombol "Fork" di pojok kanan atas halaman GitHub.

### 2. Clone Repository
```bash
git clone https://github.com/username-anda/gudangpintar.git
cd gudangpintar
```

### 3. Buat Branch Baru
```bash
git checkout -b feature/nama-fitur-anda
```

Gunakan naming convention:
- `feature/` untuk fitur baru
- `fix/` untuk bug fixes
- `docs/` untuk dokumentasi
- `refactor/` untuk refactoring

### 4. Install Dependencies
```bash
npm install
```

### 5. Lakukan Perubahan
- Pastikan code mengikuti style guide yang ada
- Tambahkan comment untuk code yang kompleks
- Update dokumentasi jika diperlukan

### 6. Test Perubahan
```bash
npm run dev
# Test manual di browser
npm run build
# Pastikan build berhasil
```

### 7. Commit Changes
```bash
git add .
git commit -m "feat: deskripsi singkat perubahan"
```

Gunakan conventional commits:
- `feat:` untuk fitur baru
- `fix:` untuk bug fixes
- `docs:` untuk perubahan dokumentasi
- `style:` untuk formatting
- `refactor:` untuk refactoring code
- `test:` untuk menambah tests
- `chore:` untuk maintenance tasks

### 8. Push ke GitHub
```bash
git push origin feature/nama-fitur-anda
```

### 9. Create Pull Request
- Buka repository Anda di GitHub
- Klik "New Pull Request"
- Isi deskripsi perubahan dengan jelas
- Submit PR

## Code Style Guide

### TypeScript
- Gunakan TypeScript untuk semua file baru
- Define types yang jelas untuk props dan state
- Hindari `any` sebisa mungkin

### React Components
- Gunakan functional components dengan hooks
- Extract reusable logic ke custom hooks
- Keep components focused (single responsibility)
- Props destructuring di parameter

## Areas untuk Kontribusi

### High Priority
- Integration dengan backend API
- Authentication & multi-user support
- Barcode scanner
- Mobile app (React Native)

### Medium Priority
- Advanced reporting (PDF export)
- WhatsApp notification integration
- Multi-warehouse support
- Integration dengan marketplace

### Good First Issues
- Improve error handling
- Add loading states
- Improve accessibility
- Add unit tests
- Translate to English

## Questions?

Feel free to open an issue or reach out to the maintainers.

Thank you for contributing! 🙏
