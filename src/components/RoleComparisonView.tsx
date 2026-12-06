import { ArrowRight, Check, Minus, Shield, User } from 'lucide-react';
import type { UserRole } from '../types/library.ts';

interface RoleComparisonViewProps {
  currentRole: UserRole;
  onSwitchAccount: () => void;
}

const COMPARISON_ROWS: {
  aspek: string;
  admin: string;
  anggota: string;
  memberAccess: boolean;
}[] = [
  {
    aspek: 'Tampilan Beranda (Home)',
    admin:
      'Pusat kendali pengelola Pustaka Nusa: 4 metrik koleksi & anggota, antrean sirkulasi seluruh anggota, sorotan koleksi, dan manajemen Quote Harian.',
    anggota:
      'Ruang baca editorial bergaya Readwell: Cerita Pilihan, 4 ubin kategori cepat, Pilihan Untukmu, Lanjutkan Membaca dengan progres, serta pemutar suara Quote Harian.',
    memberAccess: true,
  },
  {
    aspek: 'Katalog Buku (170+ Judul)',
    admin:
      'Tambah buku baru, ubah metadata/stok, hapus buku, serta lihat daftar peminjam aktif pada setiap judul di kategori Fiksi, Ilmiah, Jurnal Kesehatan, Romantis, dan Komik/Donghua/Manga.',
    anggota:
      'Cari & saring ratusan koleksi lintas kategori (Fiksi, Ilmiah, Jurnal Kesehatan, Romantis, Komik/Donghua/Manga, Perjalanan Spiritual), baca sinopsis, dan pinjam mandiri.',
    memberAccess: true,
  },
  {
    aspek: 'Pustaka AI (Asisten Interaksi)',
    admin:
      'Membantu pengelola mencarikan rekomendasi bacaan untuk pengunjung serta mengecek ketersediaan rak secara cepat.',
    anggota:
      'Asisten pribadi untuk bertanya seputar isi buku, meminta saran bacaan sesuai minat dan pinjaman aktifnya, lalu meminjam langsung dari kartu rekomendasi.',
    memberAccess: true,
  },
  {
    aspek: 'Sirkulasi & Peminjaman',
    admin:
      'Melihat dan mengelola transaksi peminjaman seluruh anggota, mencatat peminjaman untuk anggota mana pun, perpanjang, atau kembalikan.',
    anggota:
      'Hanya melihat riwayat dan pinjaman aktif milik sendiri, perpanjang masa baca +7 hari, atau lakukan pengembalian mandiri.',
    memberAccess: true,
  },
  {
    aspek: 'Manajemen Anggota',
    admin:
      'Menu khusus untuk mendaftarkan anggota baru, mengubah status Aktif/Ditangguhkan, dan melihat riwayat tiap anggota.',
    anggota:
      'Tidak tersedia demi privasi data anggota lain; anggota mendaftar mandiri atau masuk menggunakan akunnya masing-masing.',
    memberAccess: false,
  },
  {
    aspek: 'Quote Harian & Kebijakan',
    admin:
      'Menambah/menghapus Quote Harian; seluruh sirkulasi berjalan bebas denda keterlambatan.',
    anggota:
      'Membaca, mendengarkan suara kutipan, & mengganti Quote Harian untuk inspirasi membaca, dengan peminjaman gratis bebas denda.',
    memberAccess: true,
  },
];

export function RoleComparisonView({
  currentRole,
  onSwitchAccount,
}: RoleComparisonViewProps) {
  return (
    <div className="space-y-6">
      <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-6 space-y-2">
        <p className="text-xs font-medium text-[#5E1724]">
          Pustaka Nusa · Digitalisasi Anak Penghayat
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#241418]">
          Perbedaan Beranda &amp; Fitur Admin vs Anggota
        </h1>
        <p className="text-sm text-[#6E585C] max-w-2xl">
          Setiap peran memiliki halaman beranda dan hak akses yang terpisah demi keamanan data dan kenyamanan membaca.
        </p>
      </div>

      {/* Side-by-side Home Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className={`bg-[#FFFDFB] rounded-2xl p-6 flex flex-col justify-between gap-5 border ${
            currentRole === 'admin' ? 'border-[#5E1724]' : 'border-[#E8DDD3]'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#241418]">
                <Shield className="w-4 h-4 text-[#5E1724]" />
                <span>Home Admin (Pengelola)</span>
              </span>
              {currentRole === 'admin' && (
                <span className="text-xs font-medium text-[#5E1724]">
                  Sedang Aktif
                </span>
              )}
            </div>
            <p className="text-sm text-[#6E585C] leading-relaxed">
              Dirancang untuk pustakawan atau pengelola operasional harian Pustaka Nusa.
            </p>
            <ul className="space-y-2 text-xs text-[#4A383E] pt-1">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Statistik global: total judul, total eksemplar di rak, seluruh peminjaman aktif, dan jumlah anggota aktif.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Aksi cepat menambah buku, mencatat peminjaman anggota mana saja, dan mengelola Quote Harian.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Antrean sirkulasi seluruh anggota serta panel manajemen keanggotaan penuh.
                </span>
              </li>
            </ul>
          </div>

          {currentRole !== 'admin' && (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] transition-colors whitespace-nowrap"
            >
              <span>Keluar &amp; Masuk sebagai Admin</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </section>

        <section
          className={`bg-[#FFFDFB] rounded-2xl p-6 flex flex-col justify-between gap-5 border ${
            currentRole === 'member' ? 'border-[#5E1724]' : 'border-[#E8DDD3]'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#241418]">
                <User className="w-4 h-4 text-[#5E1724]" />
                <span>Home Anggota (Pembaca)</span>
              </span>
              {currentRole === 'member' && (
                <span className="text-xs font-medium text-[#5E1724]">
                  Sedang Aktif
                </span>
              )}
            </div>
            <p className="text-sm text-[#6E585C] leading-relaxed">
              Dirancang khusus untuk kenyamanan pembaca menelusuri koleksi, berkonsultasi dengan Pustaka AI, dan mengelola pinjaman pribadi.
            </p>
            <ul className="space-y-2 text-xs text-[#4A383E] pt-1">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Sorotan Cerita Pilihan, 4 ubin kategori cepat, dan kartu Pilihan Untukmu bernuansa hangat.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Hanya menampilkan buku yang sedang dipinjam sendiri, progres waktu baca, dan riwayat pribadi.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                <span>
                  Pemutar suara Quote Harian dan akses cepat Tanya Pustaka AI.
                </span>
              </li>
            </ul>
          </div>

          {currentRole !== 'member' && (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#5E1724] bg-[#F4EAE1] border border-[#E8DDD3] rounded-full hover:bg-[#ECDCCF] transition-colors whitespace-nowrap"
            >
              <span>Keluar &amp; Masuk sebagai Anggota</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </section>
      </div>

      {/* Detailed Feature Matrix */}
      <section className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8DDD3]">
          <h2 className="text-base font-semibold text-[#241418]">
            Matriks Perbandingan Hak Akses &amp; Fitur
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8DDD3] bg-[#FAF5F0] text-xs font-semibold text-[#6E585C]">
                <th className="py-3 px-4 w-48">Fitur / Halaman</th>
                <th className="py-3 px-4">Mode Admin</th>
                <th className="py-3 px-4">Mode Anggota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DDD3] text-xs sm:text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.aspek} className="align-top">
                  <td className="py-3.5 px-4 font-semibold text-[#241418]">
                    {row.aspek}
                  </td>
                  <td className="py-3.5 px-4 text-[#6E585C] leading-relaxed">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D] mb-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Tersedia penuh</span>
                    </span>
                    <p>{row.admin}</p>
                  </td>
                  <td className="py-3.5 px-4 text-[#6E585C] leading-relaxed">
                    {row.memberAccess ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#5E1724] mb-1">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Tersedia (terfokus pembaca)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#6E585C] mb-1">
                        <Minus className="w-3.5 h-3.5 shrink-0" />
                        <span>Dibatasi (khusus Admin)</span>
                      </span>
                    )}
                    <p>{row.anggota}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

