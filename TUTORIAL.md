# 🎓 Tutorial Aplikasi Reuni Kelas

## 📱 Tentang Aplikasi

Aplikasi **Reuni Kelas** membantu Anda menemukan teman-teman yang paling sering sekelas selama 3 tingkatan sekolah (masing-masing 12 kelas).

---

## 🚀 Cara Mengakses

### Opsi 1: Via Web (Sudah Online)
Buka URL aplikasi di browser HP atau komputer Anda.

### Opsi 2: Jalankan Lokal
```bash
# 1. Clone/download project
# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka di browser
# http://localhost:5173
```

### Opsi 3: Build untuk Production
```bash
# Build aplikasi
npm run build

# Preview hasil build
npm run preview
```

---

## 📖 Panduan Penggunaan

### 1️⃣ Tambah Siswa

1. Klik tab **➕ Tambah** di navigasi bawah
2. Ketik **nama siswa**
3. Pilih **kelas** untuk setiap tingkat (1-12):
   - Tingkat 1: Kelas berapa?
   - Tingkat 2: Kelas berapa?
   - Tingkat 3: Kelas berapa?
4. Klik tombol **✅ Tambah Siswa**

**Contoh:**
- Nama: Ahmad Rizki
- Tingkat 1: Kelas 5
- Tingkat 2: Kelas 3
- Tingkat 3: Kelas 7

### 2️⃣ Lihat Ranking Pasangan

1. Klik tab **🏆 Ranking**
2. Lihat daftar pasangan yang paling sering sekelas
3. Perhatikan badge:
   - 🥇🥈🥉 = Peringkat 1, 2, 3
   - **3x** (kuning) = Selalu sekelas di semua tingkat!
   - **2x** (ungu) = Sekelas 2 kali
   - **1x** (abu) = Sekelas 1 kali

### 3️⃣ Kelola Data Siswa

1. Klik tab **👥 Siswa**
2. Lihat semua siswa yang terdaftar
3. Klik **✏️** untuk edit
4. Klik **🗑️** untuk hapus

### 4️⃣ Lihat Pembagian Kelas

1. Klik tab **📚 Kelas**
2. Pilih tingkat (1, 2, atau 3)
3. Lihat siswa di setiap kelas

### 5️⃣ Muat Data Contoh

1. Klik tab **❓ Bantuan**
2. Klik **📥 Muat Data Contoh**
3. 10 siswa contoh akan dimuat

---

## 💡 Tips Penggunaan

### Di HP:
- Navigasi ada di **bawah layar** (mudah dijangkau jempol)
- Scroll vertikal untuk lihat ranking panjang
- Tombol besar dan mudah di-tap

### Penyimpanan Data:
- Data tersimpan **otomatis** di browser (localStorage)
- Data tidak hilang saat refresh halaman
- Data hilang jika clear browser data

---

## 🎯 Contoh Kasus Penggunaan

### Skenario: Reuni SMP

**Struktur:**
- Tingkat 1 = Kelas 7 (12 kelas)
- Tingkat 2 = Kelas 8 (12 kelas)
- Tingkat 3 = Kelas 9 (12 kelas)

**Langkah:**
1. Minta setiap teman mengisi data kelasnya
2. Buka tab Ranking untuk lihat siapa yang paling sering sekelas
3. Teman dengan badge **3x** = selalu sekelas dari kelas 7-9!

### Skenario: Reuni SMA

**Struktur:**
- Tingkat 1 = Kelas 10 (12 kelas)
- Tingkat 2 = Kelas 11 (12 kelas)
- Tingkat 3 = Kelas 12 (12 kelas)

---

## 🔧 Struktur Data

Setiap siswa menyimpan:
```javascript
{
  id: "unique-id",
  nama: "Ahmad Rizki",
  kelas: [5, 3, 7]  // Kelas di Tingkat 1, 2, 3
}
```

---

## 📊 Algoritma Ranking

1. **Ambil semua kombinasi pasangan** siswa
2. **Hitung berapa kali sekelas** di 3 tingkat
3. **Urutkan dari yang terbanyak**

```
Pasangan: Ahmad & Budi
- Tingkat 1: Ahmad kelas 5, Budi kelas 5 ✓ SEKELAS
- Tingkat 2: Ahmad kelas 3, Budi kelas 3 ✓ SEKELAS
- Tingkat 3: Ahmad kelas 7, Budi kelas 2 ✗ BEDA

Total: 2x sekelas → Badge ungu
```

---

## ❓ FAQ

**Q: Data saya hilang?**
A: Data disimpan di localStorage browser. Jika Anda clear browser data atau ganti browser, data hilang. Export data tidak tersedia di versi ini.

**Q: Bisa offline?**
A: Setelah halaman dimuat, aplikasi bisa digunakan offline. Tapi akses pertama butuh internet.

**Q: Maksimal berapa siswa?**
A: Tidak ada batasan, tapi performa mungkin menurun di atas 100 siswa.

**Q: Kelas 1-12, kalau sekolah saya cuma 6 kelas?**
A: Cukup gunakan kelas 1-6 saja, sisanya diabaikan.

---

## 🛠️ Tech Stack

- **React 18** - UI Framework
- **TypeScript** - Type Safety
- **Tailwind CSS** - Styling
- **Vite** - Build Tool
- **localStorage** - Data Storage

---

## 📝 Lisensi

Bebas digunakan untuk keperluan pribadi dan edukasi.

---

Made with ❤️ untuk Reuni Kelas
