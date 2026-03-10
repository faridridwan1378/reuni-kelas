import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore'

// Types
interface Siswa {
  id: string
  nama: string
  kelas: [number, number, number] // Kelas di tingkat 1, 2, 3
}

interface Pasangan {
  siswa1: string
  siswa2: string
  jumlah: number
  tingkat: number[]
}

// Sample Data
const sampleData: Omit<Siswa, 'id'>[] = [
  { nama: 'Ahmad Rizki', kelas: [1, 3, 5] },
  { nama: 'Budi Santoso', kelas: [1, 3, 5] },
  { nama: 'Citra Dewi', kelas: [2, 4, 6] },
  { nama: 'Dewi Sartika', kelas: [2, 4, 6] },
  { nama: 'Eka Putra', kelas: [1, 2, 3] },
  { nama: 'Fitri Handayani', kelas: [3, 5, 7] },
  { nama: 'Gilang Ramadhan', kelas: [1, 3, 5] },
  { nama: 'Hana Pertiwi', kelas: [4, 6, 8] },
  { nama: 'Irfan Hakim', kelas: [2, 4, 6] },
  { nama: 'Jasmine Putri', kelas: [5, 7, 9] },
]

// Firestore collection reference
const SISWA_COLLECTION = 'siswa'

function App() {
  const [siswaList, setSiswaList] = useState<Siswa[]>([])
  const [activeTab, setActiveTab] = useState<'ranking' | 'siswa' | 'tambah' | 'kelas' | 'tutorial'>('ranking')
  const [nama, setNama] = useState('')
  const [kelasInput, setKelasInput] = useState<[number, number, number]>([1, 1, 1])
  const [selectedTingkat, setSelectedTingkat] = useState(1)
  const [showSuccess, setShowSuccess] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load data from Firestore with real-time sync
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, SISWA_COLLECTION), (snapshot) => {
      const siswaData: Siswa[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Siswa))
      setSiswaList(siswaData)
      setIsLoading(false)
    }, (error) => {
      console.error('Error fetching data:', error)
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Hitung pasangan sekelas
  const hitungPasangan = (): Pasangan[] => {
    const pasanganMap: Map<string, Pasangan> = new Map()

    for (let i = 0; i < siswaList.length; i++) {
      for (let j = i + 1; j < siswaList.length; j++) {
        const s1 = siswaList[i]
        const s2 = siswaList[j]
        const key = `${s1.id}-${s2.id}`
        const tingkatSama: number[] = []

        for (let t = 0; t < 3; t++) {
          if (s1.kelas[t] === s2.kelas[t]) {
            tingkatSama.push(t + 1)
          }
        }

        if (tingkatSama.length > 0) {
          pasanganMap.set(key, {
            siswa1: s1.nama,
            siswa2: s2.nama,
            jumlah: tingkatSama.length,
            tingkat: tingkatSama,
          })
        }
      }
    }

    return Array.from(pasanganMap.values()).sort((a, b) => b.jumlah - a.jumlah)
  }

  // Tambah siswa
  const tambahSiswa = async () => {
    if (!nama.trim()) return

    try {
      if (editId) {
        // Update existing document
        const docRef = doc(db, SISWA_COLLECTION, editId)
        await updateDoc(docRef, {
          nama: nama.trim(),
          kelas: kelasInput
        })
        setEditId(null)
      } else {
        // Add new document
        await addDoc(collection(db, SISWA_COLLECTION), {
          nama: nama.trim(),
          kelas: kelasInput
        })
      }

      setNama('')
      setKelasInput([1, 1, 1])
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2000)
    } catch (error) {
      console.error('Error saving data:', error)
      alert('Gagal menyimpan data. Silakan coba lagi.')
    }
  }

  // Hapus siswa
  const hapusSiswa = async (id: string) => {
    if (confirm('Hapus siswa ini?')) {
      try {
        const docRef = doc(db, SISWA_COLLECTION, id)
        await deleteDoc(docRef)
      } catch (error) {
        console.error('Error deleting data:', error)
        alert('Gagal menghapus data. Silakan coba lagi.')
      }
    }
  }

  // Edit siswa
  const editSiswa = (siswa: Siswa) => {
    setEditId(siswa.id)
    setNama(siswa.nama)
    setKelasInput([...siswa.kelas] as [number, number, number])
    setActiveTab('tambah')
  }

  // Load sample data
  const loadSampleData = async () => {
    if (confirm('Muat data contoh? Data lama akan diganti.')) {
      try {
        // First, delete all existing data
        const batch = siswaList.map(siswa => 
          deleteDoc(doc(db, SISWA_COLLECTION, siswa.id))
        )
        await Promise.all(batch)
        
        // Then add sample data
        for (const data of sampleData) {
          await addDoc(collection(db, SISWA_COLLECTION), data)
        }
      } catch (error) {
        console.error('Error loading sample data:', error)
        alert('Gagal memuat data contoh. Silakan coba lagi.')
      }
    }
  }

  // Get siswa per kelas
  const getSiswaPerKelas = (tingkat: number, kelas: number): Siswa[] => {
    return siswaList.filter(s => s.kelas[tingkat - 1] === kelas)
  }

  const pasanganList = hitungPasangan()
  const pasanganSelalu = pasanganList.filter(p => p.jumlah === 3).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/10 backdrop-blur-lg border-b border-white/20 safe-top">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white text-center">🎓 Reuni Kelas</h1>
          <p className="text-xs text-white/70 text-center">Temukan teman yang sering sekelas</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24 px-3 py-4">
        {/* Tab: Ranking */}
        {activeTab === 'ranking' && (
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <div className="text-2xl font-bold text-white">{siswaList.length}</div>
                <div className="text-xs text-white/80">Siswa</div>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <div className="text-2xl font-bold text-yellow-300">{pasanganSelalu}</div>
                <div className="text-xs text-white/80">Selalu Sekelas</div>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <div className="text-2xl font-bold text-white">{pasanganList.length}</div>
                <div className="text-xs text-white/80">Pasangan</div>
              </div>
            </div>

            {/* Ranking List */}
            <div className="bg-white/95 backdrop-blur rounded-3xl overflow-hidden shadow-xl">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 px-4 py-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  🏆 Ranking Pasangan Sekelas
                </h2>
              </div>

              {pasanganList.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-4xl mb-3">📭</div>
                  <p className="text-gray-500">Belum ada data</p>
                  <button
                    onClick={loadSampleData}
                    className="mt-4 px-4 py-2 bg-purple-500 text-white rounded-xl text-sm font-medium active:scale-95 transition"
                  >
                    Muat Data Contoh
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto">
                  {pasanganList.map((p, idx) => (
                    <div
                      key={idx}
                      className={`p-4 flex items-center gap-3 ${
                        p.jumlah === 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : ''
                      }`}
                    >
                      {/* Rank Badge */}
                      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center">
                        {idx === 0 ? (
                          <span className="text-3xl">🥇</span>
                        ) : idx === 1 ? (
                          <span className="text-3xl">🥈</span>
                        ) : idx === 2 ? (
                          <span className="text-3xl">🥉</span>
                        ) : (
                          <span className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
                            {idx + 1}
                          </span>
                        )}
                      </div>

                      {/* Names */}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-800 truncate">
                          {p.siswa1}
                        </div>
                        <div className="font-semibold text-gray-800 truncate">
                          &amp; {p.siswa2}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.tingkat.map(t => (
                            <span
                              key={t}
                              className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full"
                            >
                              T{t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Count Badge */}
                      <div className="flex-shrink-0">
                        <span
                          className={`px-3 py-1.5 rounded-full text-sm font-bold ${
                            p.jumlah === 3
                              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'
                              : p.jumlah === 2
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {p.jumlah}x
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Siswa */}
        {activeTab === 'siswa' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                👥 Daftar Siswa ({siswaList.length})
              </h2>
              {siswaList.length === 0 && (
                <button
                  onClick={loadSampleData}
                  className="px-3 py-1.5 bg-white/20 text-white rounded-lg text-sm font-medium active:scale-95 transition"
                >
                  + Contoh
                </button>
              )}
            </div>

            {siswaList.length === 0 ? (
              <div className="bg-white/95 rounded-3xl p-8 text-center">
                <div className="text-4xl mb-3">👤</div>
                <p className="text-gray-500">Belum ada siswa</p>
                <p className="text-gray-400 text-sm mt-1">Klik tab + untuk menambah</p>
              </div>
            ) : (
              <div className="space-y-2">
                {siswaList.map(siswa => (
                  <div
                    key={siswa.id}
                    className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {siswa.nama.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-800 truncate">
                          {siswa.nama}
                        </div>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {siswa.kelas.map((k, i) => (
                            <span
                              key={i}
                              className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full"
                            >
                              T{i + 1}: Kelas {k}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => editSiswa(siswa)}
                          className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center active:scale-90 transition"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => hapusSiswa(siswa.id)}
                          className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center active:scale-90 transition"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {siswaList.length > 0 && (
              <button
                onClick={async () => {
                  if (confirm('Hapus semua data siswa?')) {
                    try {
                      const batch = siswaList.map(siswa => 
                        deleteDoc(doc(db, SISWA_COLLECTION, siswa.id))
                      )
                      await Promise.all(batch)
                    } catch (error) {
                      console.error('Error deleting all data:', error)
                      alert('Gagal menghapus data. Silakan coba lagi.')
                    }
                  }
                }}
                className="w-full py-3 bg-red-500/20 text-red-200 rounded-xl font-medium active:scale-98 transition"
              >
                🗑️ Hapus Semua Data
              </button>
            )}
          </div>
        )}

        {/* Tab: Tambah */}
        {activeTab === 'tambah' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">
              {editId ? '✏️ Edit Siswa' : '➕ Tambah Siswa'}
            </h2>

            <div className="bg-white/95 backdrop-blur rounded-3xl p-5 shadow-xl space-y-5">
              {/* Nama Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Siswa
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={e => setNama(e.target.value)}
                  placeholder="Ketik nama..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-lg focus:border-purple-500 focus:outline-none transition"
                />
              </div>

              {/* Kelas Selection */}
              {[0, 1, 2].map(tingkat => (
                <div key={tingkat}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tingkat {tingkat + 1} - Kelas:
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(k => (
                      <button
                        key={k}
                        onClick={() => {
                          const newKelas = [...kelasInput] as [number, number, number]
                          newKelas[tingkat] = k
                          setKelasInput(newKelas)
                        }}
                        className={`h-11 rounded-xl font-semibold transition active:scale-90 ${
                          kelasInput[tingkat] === k
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Preview */}
              <div className="bg-purple-50 rounded-xl p-4">
                <div className="text-sm text-purple-600 font-medium mb-1">Preview:</div>
                <div className="text-gray-800 font-semibold">{nama || '(Nama siswa)'}</div>
                <div className="text-sm text-gray-600">
                  T1: Kelas {kelasInput[0]} → T2: Kelas {kelasInput[1]} → T3: Kelas {kelasInput[2]}
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={tambahSiswa}
                disabled={!nama.trim()}
                className={`w-full py-4 rounded-xl font-bold text-lg transition active:scale-98 ${
                  nama.trim()
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {editId ? '💾 Simpan Perubahan' : '✅ Tambah Siswa'}
              </button>

              {editId && (
                <button
                  onClick={() => {
                    setEditId(null)
                    setNama('')
                    setKelasInput([1, 1, 1])
                  }}
                  className="w-full py-3 bg-gray-100 rounded-xl font-medium text-gray-600"
                >
                  Batal Edit
                </button>
              )}
            </div>

            {/* Success Toast */}
            {showSuccess && (
              <div className="fixed top-20 left-4 right-4 bg-green-500 text-white py-3 px-4 rounded-xl text-center font-medium shadow-xl animate-pulse">
                ✅ {editId ? 'Data diperbarui!' : 'Siswa ditambahkan!'}
              </div>
            )}
          </div>
        )}

        {/* Tab: Kelas */}
        {activeTab === 'kelas' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">📚 Lihat Per Tingkatan</h2>

            {/* Tingkat Selector */}
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedTingkat(t)}
                  className={`py-3 rounded-xl font-bold transition active:scale-95 ${
                    selectedTingkat === t
                      ? 'bg-white text-purple-600 shadow-lg'
                      : 'bg-white/20 text-white'
                  }`}
                >
                  Tingkat {t}
                </button>
              ))}
            </div>

            {/* Kelas Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(kelas => {
                const siswaKelas = getSiswaPerKelas(selectedTingkat, kelas)
                return (
                  <div
                    key={kelas}
                    className="bg-white/95 backdrop-blur rounded-2xl overflow-hidden shadow-lg"
                  >
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-2">
                      <span className="font-bold text-white">Kelas {kelas}</span>
                      <span className="ml-2 text-white/80 text-sm">({siswaKelas.length})</span>
                    </div>
                    <div className="p-3 min-h-[60px]">
                      {siswaKelas.length === 0 ? (
                        <span className="text-gray-400 text-sm">Kosong</span>
                      ) : (
                        <div className="space-y-1">
                          {siswaKelas.map(s => (
                            <div
                              key={s.id}
                              className="text-sm text-gray-700 truncate"
                            >
                              • {s.nama}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab: Tutorial */}
        {activeTab === 'tutorial' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">📖 Tutorial Penggunaan</h2>

            <div className="bg-white/95 backdrop-blur rounded-3xl p-5 shadow-xl space-y-6">
              {/* Step 1 */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">1</span>
                  <h3 className="font-bold text-gray-800">Tambah Data Siswa</h3>
                </div>
                <p className="text-gray-600 text-sm ml-11">
                  Klik tab <span className="bg-purple-100 px-2 py-0.5 rounded">➕</span> di bawah, 
                  masukkan nama siswa, lalu pilih kelas untuk masing-masing tingkat (1-12).
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">2</span>
                  <h3 className="font-bold text-gray-800">Lihat Ranking</h3>
                </div>
                <p className="text-gray-600 text-sm ml-11">
                  Klik tab <span className="bg-purple-100 px-2 py-0.5 rounded">🏆</span> untuk melihat 
                  pasangan teman yang paling sering sekelas. Badge <span className="bg-yellow-400 text-white px-2 py-0.5 rounded text-xs">3x</span> artinya 
                  selalu sekelas di semua tingkat!
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">3</span>
                  <h3 className="font-bold text-gray-800">Kelola Siswa</h3>
                </div>
                <p className="text-gray-600 text-sm ml-11">
                  Klik tab <span className="bg-purple-100 px-2 py-0.5 rounded">👥</span> untuk melihat, 
                  edit ✏️, atau hapus 🗑️ data siswa.
                </p>
              </div>

              {/* Step 4 */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">4</span>
                  <h3 className="font-bold text-gray-800">Lihat Per Kelas</h3>
                </div>
                <p className="text-gray-600 text-sm ml-11">
                  Klik tab <span className="bg-purple-100 px-2 py-0.5 rounded">📚</span> untuk melihat 
                  pembagian siswa di setiap kelas per tingkat.
                </p>
              </div>

              <hr className="border-gray-200" />

              {/* Info */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="font-bold text-blue-800 mb-2">ℹ️ Informasi</h4>
                <ul className="text-sm text-blue-700 space-y-1">
<li>• Data tersimpan di Cloud (Firestore)</li>
                  <li>• Data sync secara real-time</li>
                  <li>• 3 Tingkatan (misal: Kelas 1-3 SMP)</li>
                  <li>• 12 Kelas per tingkatan</li>
                  <li>• Bisa muat data contoh untuk demo</li>
                </ul>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                <button
                  onClick={loadSampleData}
                  className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold active:scale-98 transition"
                >
                  📥 Muat Data Contoh (10 Siswa)
                </button>
                
                <button
                  onClick={() => setActiveTab('tambah')}
                  className="w-full py-3 bg-green-500 text-white rounded-xl font-bold active:scale-98 transition"
                >
                  ➕ Mulai Tambah Siswa
                </button>
              </div>
            </div>

            {/* Tech Info */}
            <div className="bg-white/20 backdrop-blur rounded-2xl p-4">
              <h4 className="font-bold text-white mb-2">🛠️ Teknologi</h4>
              <p className="text-white/80 text-sm">
                Aplikasi ini dibuat menggunakan React + TypeScript + Tailwind CSS. 
Bisa diakses dari browser HP atau komputer. Data disimpan di Firestore (Cloud).
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 safe-bottom z-50">
        <div className="grid grid-cols-5 h-16">
          {[
            { id: 'ranking', icon: '🏆', label: 'Ranking' },
            { id: 'siswa', icon: '👥', label: 'Siswa' },
            { id: 'tambah', icon: '➕', label: 'Tambah' },
            { id: 'kelas', icon: '📚', label: 'Kelas' },
            { id: 'tutorial', icon: '❓', label: 'Bantuan' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex flex-col items-center justify-center transition active:scale-90 ${
                activeTab === tab.id ? 'text-purple-600' : 'text-gray-400'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs mt-0.5 font-medium">{tab.label}</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-1 w-1 h-1 bg-purple-600 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default App
