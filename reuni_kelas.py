#!/usr/bin/env python3
"""
Aplikasi Reuni Kelas
- 3 Tingkatan (Tingkat 1, 2, 3)
- Masing-masing 12 kelas
- Mengurutkan pasangan yang paling sering sekelas
"""

from itertools import combinations
from collections import defaultdict


class ReuniKelas:
    def __init__(self):
        # Data siswa: {nama: [kelas_tingkat1, kelas_tingkat2, kelas_tingkat3]}
        self.siswa = {}
    
    def tambah_siswa(self, nama: str, kelas_t1: int, kelas_t2: int, kelas_t3: int):
        """Tambah siswa dengan kelas di setiap tingkatan (1-12)"""
        if not (1 <= kelas_t1 <= 12 and 1 <= kelas_t2 <= 12 and 1 <= kelas_t3 <= 12):
            print("❌ Kelas harus antara 1-12!")
            return False
        self.siswa[nama] = [kelas_t1, kelas_t2, kelas_t3]
        print(f"✅ {nama} ditambahkan: T1={kelas_t1}, T2={kelas_t2}, T3={kelas_t3}")
        return True
    
    def hapus_siswa(self, nama: str):
        """Hapus siswa dari daftar"""
        if nama in self.siswa:
            del self.siswa[nama]
            print(f"✅ {nama} dihapus")
            return True
        print(f"❌ {nama} tidak ditemukan")
        return False
    
    def hitung_pasangan_sekelas(self):
        """Hitung berapa kali setiap pasangan sekelas"""
        pasangan_count = []
        
        # Iterasi semua kombinasi pasangan siswa
        for (nama1, kelas1), (nama2, kelas2) in combinations(self.siswa.items(), 2):
            tingkat_sama = []
            for t in range(3):
                if kelas1[t] == kelas2[t]:
                    tingkat_sama.append(t + 1)
            
            if tingkat_sama:
                pasangan_count.append({
                    'siswa1': nama1,
                    'siswa2': nama2,
                    'jumlah': len(tingkat_sama),
                    'tingkat': tingkat_sama,
                    'kelas': [kelas1[t-1] for t in tingkat_sama]
                })
        
        # Urutkan dari yang paling sering sekelas
        pasangan_count.sort(key=lambda x: x['jumlah'], reverse=True)
        return pasangan_count
    
    def tampilkan_ranking(self):
        """Tampilkan ranking pasangan yang sering sekelas"""
        pasangan = self.hitung_pasangan_sekelas()
        
        if not pasangan:
            print("\n📭 Belum ada pasangan yang sekelas")
            return
        
        print("\n" + "="*60)
        print("🏆 RANKING PASANGAN PALING SERING SEKELAS")
        print("="*60)
        
        medali = {0: "🥇", 1: "🥈", 2: "🥉"}
        
        for i, p in enumerate(pasangan):
            icon = medali.get(i, "👫")
            tingkat_str = ", ".join([f"T{t}(Kelas {p['kelas'][j]})" 
                                      for j, t in enumerate(p['tingkat'])])
            
            # Highlight yang selalu sekelas (3x)
            if p['jumlah'] == 3:
                print(f"\n{icon} ⭐ {p['siswa1']} & {p['siswa2']} ⭐")
                print(f"   SELALU SEKELAS! ({p['jumlah']}x)")
            else:
                print(f"\n{icon} {p['siswa1']} & {p['siswa2']}")
                print(f"   Sekelas {p['jumlah']}x")
            print(f"   📍 {tingkat_str}")
    
    def tampilkan_per_tingkat(self, tingkat: int):
        """Tampilkan pembagian kelas per tingkatan"""
        if not 1 <= tingkat <= 3:
            print("❌ Tingkat harus 1, 2, atau 3!")
            return
        
        print(f"\n{'='*50}")
        print(f"📚 TINGKAT {tingkat} - Pembagian Kelas")
        print("="*50)
        
        kelas_dict = defaultdict(list)
        for nama, kelas_list in self.siswa.items():
            kelas_dict[kelas_list[tingkat-1]].append(nama)
        
        for k in sorted(kelas_dict.keys()):
            siswa_list = kelas_dict[k]
            print(f"\n🏫 Kelas {k} ({len(siswa_list)} siswa):")
            for nama in sorted(siswa_list):
                print(f"   • {nama}")
    
    def tampilkan_semua_siswa(self):
        """Tampilkan semua siswa"""
        if not self.siswa:
            print("\n📭 Belum ada siswa terdaftar")
            return
        
        print(f"\n{'='*50}")
        print(f"👥 DAFTAR SISWA ({len(self.siswa)} orang)")
        print("="*50)
        print(f"{'Nama':<15} {'Tingkat 1':<10} {'Tingkat 2':<10} {'Tingkat 3':<10}")
        print("-"*50)
        
        for nama, kelas in sorted(self.siswa.items()):
            print(f"{nama:<15} Kelas {kelas[0]:<4} Kelas {kelas[1]:<4} Kelas {kelas[2]:<4}")
    
    def statistik(self):
        """Tampilkan statistik"""
        pasangan = self.hitung_pasangan_sekelas()
        selalu_sekelas = len([p for p in pasangan if p['jumlah'] == 3])
        
        print(f"\n{'='*50}")
        print("📊 STATISTIK")
        print("="*50)
        print(f"👥 Total Siswa      : {len(self.siswa)}")
        print(f"👫 Total Pasangan   : {len(pasangan)}")
        print(f"⭐ Selalu Sekelas   : {selalu_sekelas} pasangan")
        print(f"📚 Total Tingkatan  : 3")
        print(f"🏫 Kelas/Tingkatan  : 12")
    
    def tambah_data_sample(self):
        """Tambah data sample untuk demo"""
        sample_data = [
            ("Ahmad", 1, 3, 5),
            ("Budi", 1, 3, 5),
            ("Citra", 1, 2, 5),
            ("Dewi", 2, 3, 5),
            ("Eko", 1, 3, 4),
            ("Fitri", 2, 4, 6),
            ("Gilang", 1, 3, 5),
            ("Hani", 3, 5, 7),
            ("Irfan", 1, 2, 3),
            ("Jasmine", 2, 4, 6),
            ("Kevin", 1, 3, 5),
            ("Lisa", 4, 6, 8),
            ("Maya", 2, 4, 6),
            ("Nanda", 5, 7, 9),
            ("Oscar", 1, 3, 5),
        ]
        
        for nama, t1, t2, t3 in sample_data:
            self.siswa[nama] = [t1, t2, t3]
        
        print(f"✅ {len(sample_data)} siswa sample ditambahkan!")


def main():
    app = ReuniKelas()
    
    print("\n" + "="*60)
    print("🎓 APLIKASI REUNI KELAS")
    print("   3 Tingkatan × 12 Kelas")
    print("="*60)
    
    while True:
        print("\n📋 MENU:")
        print("1. Tambah Siswa")
        print("2. Hapus Siswa")
        print("3. Lihat Semua Siswa")
        print("4. Lihat Ranking Pasangan Sekelas")
        print("5. Lihat Pembagian Kelas Per Tingkat")
        print("6. Statistik")
        print("7. Tambah Data Sample")
        print("0. Keluar")
        
        pilihan = input("\n👉 Pilih menu (0-7): ").strip()
        
        if pilihan == "1":
            print("\n--- TAMBAH SISWA ---")
            nama = input("Nama siswa: ").strip()
            if not nama:
                print("❌ Nama tidak boleh kosong!")
                continue
            try:
                t1 = int(input("Kelas Tingkat 1 (1-12): "))
                t2 = int(input("Kelas Tingkat 2 (1-12): "))
                t3 = int(input("Kelas Tingkat 3 (1-12): "))
                app.tambah_siswa(nama, t1, t2, t3)
            except ValueError:
                print("❌ Masukkan angka yang valid!")
        
        elif pilihan == "2":
            print("\n--- HAPUS SISWA ---")
            nama = input("Nama siswa yang akan dihapus: ").strip()
            app.hapus_siswa(nama)
        
        elif pilihan == "3":
            app.tampilkan_semua_siswa()
        
        elif pilihan == "4":
            app.tampilkan_ranking()
        
        elif pilihan == "5":
            print("\n--- LIHAT PER TINGKAT ---")
            try:
                tingkat = int(input("Pilih tingkat (1/2/3): "))
                app.tampilkan_per_tingkat(tingkat)
            except ValueError:
                print("❌ Masukkan angka yang valid!")
        
        elif pilihan == "6":
            app.statistik()
        
        elif pilihan == "7":
            app.tambah_data_sample()
        
        elif pilihan == "0":
            print("\n👋 Terima kasih! Sampai jumpa di reuni!")
            break
        
        else:
            print("❌ Pilihan tidak valid!")


if __name__ == "__main__":
    main()
