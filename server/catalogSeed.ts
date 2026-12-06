import type { Book, BookCategory, CoverTone } from '../src/types/library.ts';
import { COVER_TONES } from '../src/types/library.ts';

interface SeedBookInput {
  id: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  category: BookCategory;
  rack: string;
  isbn: string;
  callNumber: string;
  synopsis: string;
  totalCopies?: number;
  tone?: CoverTone;
}

function makeBook(item: SeedBookInput, idx: number, baseDate: string): Book {
  const totalCopies = item.totalCopies ?? (idx % 3 === 0 ? 4 : 3);
  return {
    id: item.id,
    isbn: item.isbn,
    callNumber: item.callNumber,
    title: item.title,
    author: item.author,
    publisher: item.publisher,
    year: item.year,
    category: item.category,
    rack: item.rack,
    totalCopies,
    availableCopies: totalCopies,
    coverTone: item.tone ?? COVER_TONES[idx % COVER_TONES.length],
    synopsis: item.synopsis,
    createdAt: baseDate,
  };
}

export function buildExpandedCatalog(baseDate: string): Book[] {
  const spiritual: SeedBookInput[] = [
    {
      id: 'bk-bumi-tereliye',
      title: 'Bumi',
      author: 'Tere Liye',
      publisher: 'Gramedia Pustaka Utama',
      year: 2014,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-01',
      isbn: '978-602-03-0112-9',
      callNumber: '899.221 TER b',
      totalCopies: 4,
      tone: 'indigo',
      synopsis:
        'Awal perjalanan Raib, Seli, dan Ali menembus dunia paralel tentang jati diri, persahabatan sejati, dan kebijaksanaan menjaga keseimbangan semesta.',
    },
    {
      id: 'bk-komet-tereliye',
      title: 'Komet',
      author: 'Tere Liye',
      publisher: 'Gramedia Pustaka Utama',
      year: 2018,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-01',
      isbn: '978-602-03-8591-4',
      callNumber: '899.221 TER k',
      totalCopies: 3,
      tone: 'teal',
      synopsis:
        'Petualangan batin di Klan Komet tentang pengorbanan, kesabaran menundukkan ego, serta memercayai ketulusan hati di tengah ujian berat.',
    },
    {
      id: 'bk-bulan-tereliye',
      title: 'Bulan',
      author: 'Tere Liye',
      publisher: 'Gramedia Pustaka Utama',
      year: 2015,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-01',
      isbn: '978-602-03-1410-5',
      callNumber: '899.221 TER bu',
      totalCopies: 3,
      tone: 'slate',
      synopsis:
        'Kelanjutan perjalanan spiritual dan persahabatan menuju Klan Matahari yang mengajarkan arti empati, pengampunan, dan keberanian moral.',
    },
    {
      id: 'bk-matahari-tereliye',
      title: 'Matahari',
      author: 'Tere Liye',
      publisher: 'Gramedia Pustaka Utama',
      year: 2016,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-01',
      isbn: '978-602-03-3211-6',
      callNumber: '899.221 TER m',
      totalCopies: 3,
      tone: 'amber',
      synopsis:
        'Perjalanan batin menembus Klan Bintang yang menyingkap kekuatan pengendalian diri dan kesadaran akan tanggung jawab terhadap kehidupan.',
    },
    {
      id: 'bk-sang-alkemis',
      title: 'Sang Alkemis (The Alchemist)',
      author: 'Paulo Coelho',
      publisher: 'Gramedia Pustaka Utama',
      year: 2015,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-02',
      isbn: '978-602-03-1990-2',
      callNumber: '869.3 COE s',
      totalCopies: 3,
      tone: 'amber',
      synopsis:
        'Perjalanan rohani Santiago melintasi padang gurun demi mengejar Legenda Pribadinya dan menemukan harta karun sejati di dalam hati yang sadar.',
    },
    {
      id: 'bk-siddhartha',
      title: 'Siddhartha',
      author: 'Hermann Hesse',
      publisher: 'Kepustakaan Populer Gramedia',
      year: 2019,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-02',
      isbn: '978-602-481-312-3',
      callNumber: '833.912 HES s',
      totalCopies: 2,
      tone: 'emerald',
      synopsis:
        'Renungan mendalam tentang pencarian pencerahan batin dengan mendengar suara sungai kehidupan dan melepaskan keterikatan duniawi.',
    },
    {
      id: 'bk-dibawah-kabah',
      title: 'Di Bawah Lindungan Ka’bah',
      author: 'Buya Hamka',
      publisher: 'Balai Pustaka',
      year: 1938,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-03',
      isbn: '978-979-418-044-0',
      callNumber: '899.221 HAM d',
      totalCopies: 3,
      tone: 'stone',
      synopsis:
        'Karya klasik sastra Indonesia tentang ketulusan jiwa Hamid yang menemukan ketenangan dan kepasrahan suci dalam doa.',
    },
    {
      id: 'bk-memayu-hayuning-diri',
      title: 'Memayu Hayuning Diri: Menjaga Kesucian Jiwa',
      author: 'Dewan Kebudayaan Anak Penghayat',
      publisher: 'Pustaka Nusa Press',
      year: 2024,
      category: 'Perjalanan Spiritual',
      rack: 'Rak S-03',
      isbn: '978-623-880-011-4',
      callNumber: '299.93 ANK m',
      totalCopies: 4,
      tone: 'teal',
      synopsis:
        'Kumpulan renungan budi pekerti Nusantara tentang memelihara kedamaian batin, berbicara lembut kepada diri sendiri, dan harmoni dengan sesama.',
    },
  ];

  // 52 Buku Fiksi
  const fiksiRaw: [string, string, string, number, string][] = [
    ['Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 'Kisah perjuangan sepuluh anak di Belitung mempertahankan sekolah mereka lewat mimpi besar.'],
    ['Sang Pemimpi', 'Andrea Hirata', 'Bentang Pustaka', 2006, 'Perjalanan masa remaja Ikal, Arai, dan Jimbron mengejar beasiswa ke Eropa.'],
    ['Edensor', 'Andrea Hirata', 'Bentang Pustaka', 2007, 'Petualangan intelektual dan kultural mahasiswa Indonesia menjelajahi Eropa.'],
    ['Maryamah Karpov', 'Andrea Hirata', 'Bentang Pustaka', 2008, 'Penutup tetralogi Laskar Pelangi tentang kepulangan dan keteguhan harapan.'],
    ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1980, 'Roman sejarah Minke menghadapi ketidakadilan zaman kolonial Hindia Belanda.'],
    ['Anak Semua Bangsa', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1980, 'Kesadaran kebangsaan dan kemanusiaan Minke yang kian meluas.'],
    ['Jejak Langkah', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1985, 'Perjuangan merintis organisasi pers dan pergerakan modern pribumi.'],
    ['Rumah Kaca', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1988, 'Catatan pengawasan kolonial atas suara pemikiran kaum pergerakan.'],
    ['Laut Bercerita', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2017, 'Fiksi sejarah tentang perjuangan aktivis muda dan ketabahan keluarga yang menanti.'],
    ['Pulang', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2012, 'Kisah eksil politik Indonesia di Paris yang merindukan aroma tanah air.'],
    ['Cantik Itu Luka', 'Eka Kurniawan', 'Gramedia Pustaka Utama', 2002, 'Epik keluarga berbalut realisme magis dari masa kolonial hingga pascareformasi.'],
    ['Lelaki Harimau', 'Eka Kurniawan', 'Gramedia Pustaka Utama', 2004, 'Drama psikologis pedesaan tentang luka batin keluarga dan amarah yang terpendam.'],
    ['Seperti Dendam, Rindu Harus Dibayar Tuntas', 'Eka Kurniawan', 'Gramedia Pustaka Utama', 2014, 'Kisah Ajo Kawir yang mencari arti keberanian dan kasih sayang sejati.'],
    ['Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2009, 'Semangat Man Jadda Wajada enam sahabat dari berbagai daerah di pesantren.'],
    ['Ranah 3 Warna', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2011, 'Ujian kesabaran Alif Fikri menempuh pendidikan hingga Kanada dan Yordania.'],
    ['Rantau 1 Muara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2013, 'Pencarian makna pengabdian setelah menyelesaikan perjalanan merantau.'],
    ['Ronggeng Dukuh Paruk', 'Ahmad Tohari', 'Gramedia Pustaka Utama', 1982, 'Tragedi budaya dan kemanusiaan penari ronggeng Srintil di desa terpencil.'],
    ['Orang-Orang Bloomington', 'Budi Darma', 'Noura Books', 1980, 'Kumpulan cerita pendek tentang kesunyian manusia di kota kecil Amerika.'],
    ['Gadis Kretek', 'Ratih Kumala', 'Gramedia Pustaka Utama', 2012, 'Penelusuran sejarah keluarga industri kretek Jawa lintas tiga generasi.'],
    ['Amba', 'Laksmi Pamuntjak', 'Gramedia Pustaka Utama', 2012, 'Pencarian cinta dan ingatan sejarah yang terinspirasi kisah epos Mahabharata.'],
    ['Burung-Burung Manyar', 'Y.B. Mangunwijaya', 'Penerbit Buku Kompas', 1981, 'Pergolakan batin Teto dan Larasati di masa revolusi kemerdekaan Indonesia.'],
    ['Siti Nurbaya', 'Marah Rusli', 'Balai Pustaka', 1922, 'Karya klasik perbenturan tradisi adat dan kebebasan memilih jalan hidup.'],
    ['Salah Asuhan', 'Abdul Muis', 'Balai Pustaka', 1928, 'Pergulatan identitas Hanafi di persimpangan budaya Timur dan Barat.'],
    ['Atheis', 'Achdiat Karta Mihardja', 'Balai Pustaka', 1949, 'Konflik pemikiran Hasan antara nilai tradisi religius dan rasionalisme modern.'],
    ['Saman', 'Ayu Utami', 'Kepustakaan Populer Gramedia', 1998, 'Kisah keberanian aktivis, persahabatan empat perempuan, dan kebebasan berekspresi.'],
    ['Larung', 'Ayu Utami', 'Kepustakaan Populer Gramedia', 2001, 'Kelanjutan narasi Saman tentang sejarah keluarga dan luka masa lalu.'],
    ['Para Priyayi', 'Umar Kayam', 'Pustaka Utama Grafiti', 1992, 'Potret dinamika keluarga priyayi Jawa dari masa kolonial hingga republik.'],
    ['Olenka', 'Budi Darma', 'Balai Pustaka', 1983, 'Eksplorasi kesepian, seni, dan kegelisahan eksistensial seorang penulis.'],
    ['5 cm', 'Donny Dhirgantoro', 'Grasindo', 2005, 'Persahabatan lima anak muda menaklukkan puncak Mahameru demi menyalakan mimpi.'],
    ['Sabtu Bersama Bapak', 'Adhitya Mulya', 'GagasMedia', 2014, 'Pesan kehidupan seorang ayah melalui rekaman video untuk kedua anaknya.'],
    ['9 Summers 10 Autumns', 'Iwan Setyawan', 'Gramedia Pustaka Utama', 2011, 'Perjalanan anak sopir angkot dari Kota Batu hingga meniti karier di New York.'],
    ['Rindu', 'Tere Liye', 'Republika Penerbit', 2014, 'Lima kisah perjalanan kapal uap Blitar Holland menuju Tanah Suci tahun 1938.'],
    ['Hujan', 'Tere Liye', 'Gramedia Pustaka Utama', 2016, 'Kisah Lail menghadapi bencana besar, ingatan, dan makna merelakan di masa depan.'],
    ['Tentang Kamu', 'Tere Liye', 'Republika Penerbit', 2016, 'Investigasi warisan Sri Ningsih yang menyingkap ketabahan hidup luar biasa.'],
    ['Negeri Para Bedebah', 'Tere Liye', 'Gramedia Pustaka Utama', 2012, 'Thriller finansial tentang Thomas menyelamatkan bank keluarga dari konspirasi.'],
    ['Negeri di Ujung Tanduk', 'Tere Liye', 'Gramedia Pustaka Utama', 2013, 'Lanjutan aksi Thomas menghadapi jaringan penguasa bayangan lintas negara.'],
    ['Pulang (Tereliye)', 'Tere Liye', 'Republika Penerbit', 2015, 'Perjalanan Bujang menapaki dunia ekonomi bayangan hingga kembali menemukan jati diri.'],
    ['Pergi', 'Tere Liye', 'Republika Penerbit', 2018, 'Pencarian arti keberanian dan rumah sejati di balik bayang-bayang masa lalu.'],
    ['Filosofi Kopi', 'Dewi Lestari', 'Bentang Pustaka', 2006, 'Kumpulan prosa dan cerita tentang pencarian kopi sempurna bernama Tiwus.'],
    ['Supernova: Ksatria, Puteri, dan Bintang Jatuh', 'Dewi Lestari', 'Bentang Pustaka', 2001, 'Perpaduan fiksi sastra, sains fisika, dan refleksi eksistensial manusia modern.'],
    ['Madre', 'Dewi Lestari', 'Bentang Pustaka', 2011, 'Kumpulan cerita tentang warisan adonan roti kuno dan kehangatan keluarga.'],
    ['Kambing Jantan', 'Raditya Dika', 'GagasMedia', 2005, 'Catatan harian komedi mahasiswa Indonesia yang berkuliah di Adelaide.'],
    ['Marmut Merah Jambu', 'Raditya Dika', 'Bukune', 2010, 'Kumpulan kisah komedi romantis masa sekolah dan refleksi persahabatan.'],
    ['Koala Kumal', 'Raditya Dika', 'GagasMedia', 2015, 'Cerita jenaka tentang patah hati, kedewasaan, dan berdamai dengan perubahan.'],
    ['Hafalan Shalat Delisa', 'Tere Liye', 'Republika Penerbit', 2005, 'Kisah ketegaran gadis kecil di Aceh pascatsunami 2004.'],
    ['Bidadari-Bidadari Surga', 'Tere Liye', 'Republika Penerbit', 2008, 'Pengorbanan Kak Laisa membesarkan keempat adiknya di Lembah Lahambay.'],
    ['Sang Pangeran Kecil (Le Petit Prince)', 'Antoine de Saint-Exupéry', 'Gramedia Pustaka Utama', 2011, 'Fabel puitis tentang pangeran kecil dari asteroid B-612 dan arti persahabatan.'],
    ['Lelaki Tua dan Laut', 'Ernest Hemingway', 'Serambi Ilmu Semesta', 2010, 'Perjuangan nelayan tua Santiago menghadapi ikan marlin raksasa di lautan lepas.'],
    ['Animal Farm (Edisi Indonesia)', 'George Orwell', 'Bentang Pustaka', 2016, 'Satire politik klasik tentang perubahan kekuasaan di sebuah peternakan.'],
    ['1984 (Edisi Indonesia)', 'George Orwell', 'Bentang Pustaka', 2016, 'Fiksi distopia tentang pengawasan totaliter dan perjuangan mempertahankan kebenaran.'],
    ['Seribu Kunang-Kunang di Manhattan', 'Umar Kayam', 'Pustaka Utama Grafiti', 1972, 'Kumpulan cerpen tentang kesunyian manusia di tengah hiruk pikuk kota metropolitan.'],
    ['Pasung Jiwa', 'Okky Madasari', 'Gramedia Pustaka Utama', 2013, 'Kisah pencarian kebebasan berekspresi di tengah tekanan norma sosial.'],
  ];

  // 22 Buku Ilmiah
  const ilmiahRaw: [string, string, string, number, string][] = [
    ['Sapiens: Riwayat Singkat Umat Manusia', 'Yuval Noah Harari', 'Kepustakaan Populer Gramedia', 2017, 'Tinjauan sejarah evolusi manusia dari pemburu-pengumpul hingga era modern.'],
    ['Homo Deus: Masa Depan Umat Manusia', 'Yuval Noah Harari', 'Pustaka Alvabet', 2018, 'Analisis ilmiah proyeksi masa depan bioteknologi dan kecerdasan buatan.'],
    ['Cosmos (Edisi Indonesia)', 'Carl Sagan', 'Kepustakaan Populer Gramedia', 2016, 'Eksplorasi astronomi, asal-usul kehidupan, dan tempat manusia di alam semesta.'],
    ['Sejarah Singkat Waktu', 'Stephen Hawking', 'Gramedia Pustaka Utama', 2013, 'Penjelasan populer kosmologi, lubang hitam, dan teori relativitas umum.'],
    ['The Selfish Gene (Edisi Terjemahan)', 'Richard Dawkins', 'Kepustakaan Populer Gramedia', 2017, 'Kajian biologi evolusioner tentang peran gen dalam perilaku organisme.'],
    ['Guns, Germs, and Steel (Edisi Indonesia)', 'Jared Diamond', 'Kepustakaan Populer Gramedia', 2013, 'Studi geografis dan ekologis mengenai perkembangan peradaban manusia.'],
    ['Berpikir Cepat dan Lambat', 'Daniel Kahneman', 'Gramedia Pustaka Utama', 2019, 'Riset psikologi kognitif mengenai dua sistem pengambilan keputusan manusia.'],
    ['Filosofi Teras', 'Henry Manampiring', 'Penerbit Buku Kompas', 2018, 'Kajian filsafat Stoisisme klasik dalam kerangka psikologi modern Indonesia.'],
    ['Sejarah Lengkap Nusantara', 'M.C. Ricklefs', 'Serambi Ilmu Semesta', 2008, 'Sejarah komprehensif kepulauan Nusantara sejak abad ke-13 hingga modern.'],
    ['Nusantara: Sejarah Indonesia', 'Bernard H.M. Vlekke', 'Kepustakaan Populer Gramedia', 2008, 'Telaah historis kerajaan maritim Nusantara dan dinamika perdagangan rempah.'],
    ['Merancang Aplikasi Berbasis Data', 'Martin Kleppmann', 'O’Reilly Media (Terjemahan)', 2017, 'Prinsip rekayasa sistem terdistribusi yang andal dan mudah dipelihara.'],
    ['The Psychology of Money (Edisi Indonesia)', 'Morgan Housel', 'Baca', 2021, 'Studi perilaku manusia terhadap pengelolaan keuangan dan risiko jangka panjang.'],
    ['Algoritma dan Struktur Data Modern', 'Rinaldi Munir', 'Informatika Bandung', 2020, 'Buku ajar ilmiah perancangan algoritma efisien dan analisis kompleksitas.'],
    ['Pengantar Kecerdasan Buatan Terapan', 'Suyanto', 'Informatika Bandung', 2021, 'Dasar-dasar pembelajaran mesin, jaringan saraf tiruan, dan pemrosesan bahasa alami.'],
    ['Antropologi Budaya Nusantara', 'Koentjaraningrat', 'Rineka Cipta', 2015, 'Kajian etnografi mengenai keberagaman adat, bahasa, dan sistem kekerabatan Indonesia.'],
    ['Ekologi Hutan Tropis Indonesia', 'Soerianegara & Indrawan', 'IPB Press', 2018, 'Penelitian ilmiah keanekaragaman hayati dan konservasi ekosistem tropis.'],
    ['Filsafat Ilmu: Sebuah Pengantar Populer', 'Jujun S. Suriasumantri', 'Pustaka Sinar Harapan', 2017, 'Pembahasan ontologi, epistemologi, dan aksiologi metode keilmuan.'],
    ['Metode Penelitian Kualitatif & Kuantitatif', 'Sugiyono', 'Alfabeta', 2022, 'Panduan metodologi riset akademik untuk ilmu sosial dan terapan.'],
    ['Fisika Kuantum untuk Sains Modern', 'Mikrajuddin Abdullah', 'ITB Press', 2019, 'Landasan mekanika kuantum, fungsi gelombang, dan aplikasinya pada material.'],
    ['Ekonomi Pembangunan Berkelanjutan', 'Mudrajad Kuncoro', 'UPP STIM YKPN', 2020, 'Analisis kebijakan ekonomi daerah, pemerataan, dan pembangunan hijau.'],
    ['Arsitektur Vernakular Nusantara', 'Josef Prijotomo', 'Wastu Lanas Grafika', 2018, 'Studi struktur kayu tahan gempa dan kearifan iklim tropis rumah adat.'],
    ['Sosiologi Masyarakat Digital Indonesia', 'Agus Sudibyo', 'Kepustakaan Populer Gramedia', 2021, 'Kajian dampak algoritma media sosial terhadap ruang publik dan literasi.'],
  ];

  // 12 Jurnal Kesehatan
  const jurnalRaw: [string, string, string, number, string][] = [
    ['Jurnal Kesehatan Masyarakat Nusantara Vol. 14', 'Tim Riset FKM Indonesia', 'Pusat Kajian Kesehatan', 2024, 'Kumpulan penelitian sanitasi komunitas, pencegahan stunting, dan layanan puskesmas.'],
    ['Jurnal Gizi Klinik dan Pangan Fungsional', 'Dr. Ratna Puspita, dkk.', 'Perhimpunan Ahli Gizi', 2024, 'Studi nutrisi seimbang berbasis pangan lokal Nusantara dan indeks glikemik.'],
    ['Jurnal Epidemiologi Penyakit Tropis', 'Lembaga Biologi Molekuler', 'Penerbit Medika Nasional', 2023, 'Analisis surveilans demam berdarah, malaria, dan pengendalian vektor tropis.'],
    ['Jurnal Psikiatri dan Kesehatan Jiwa', 'Ikatan Kedokteran Jiwa', 'Pustaka Medika', 2024, 'Riset intervensi mindfulness, manajemen stres kerja, dan kesehatan mental remaja.'],
    ['Jurnal Farmakologi Herbal Nusantara', 'Prof. Hendra Wijaya, dkk.', 'Balai Riset Jamu', 2023, 'Uji fitokimia kunyit, temulawak, dan sambiloto dalam terapi pendukung modern.'],
    ['Jurnal Kesehatan Ibu dan Anak Terpadu', 'Asosiasi Kebidanan Indonesia', 'Penerbit Medika Nasional', 2024, 'Evaluasi gizi kehamilan, kesehatan perinatal, dan tumbuh kembang balita.'],
    ['Jurnal Kardiologi dan Gaya Hidup Sehat', 'Perhimpunan Dokter Jantung', 'Pusat Riset Kardiovaskular', 2024, 'Studi korelasi aktivitas fisik harian dan pola makan rendah natrium.'],
    ['Jurnal Imunologi dan Vaksinologi Modern', 'Dr. Bambang Suryanto', 'Pustaka Medika', 2023, 'Tinjauan mekanisme respons imun adaptif dan efektivitas imunisasi berkala.'],
    ['Jurnal Kesehatan Lingkungan & Air Bersih', 'Balai Teknik Kesehatan Lingkungan', 'Penerbit Ekologi Sehat', 2024, 'Monitoring kualitas air minum rumah tangga dan pengolahan limbah ramah lingkungan.'],
    ['Jurnal Fisioterapi dan Rehabilitasi Medik', 'Ikatan Fisioterapi Indonesia', 'Pustaka Medika', 2023, 'Protokol pemulihan cedera muskuloskeletal dan postur ergonomis pekerja.'],
    ['Jurnal Neurosains, Tidur & Pemulihan', 'Dr. Nadia Laksmi, dkk.', 'Pusat Kajian Otak', 2024, 'Penelitian ritme sirkadian, kualitas tidur dalam, dan daya ingat manusia.'],
    ['Jurnal Kedokteran Preventif & Geriatri', 'Tim Geriatri Nasional', 'Penerbit Medika Nasional', 2024, 'Panduan ilmiah menjaga kebugaran kognitif dan mobilitas lansia secara mandiri.'],
  ];

  // 32 Buku Romantis
  const romantisRaw: [string, string, string, number, string][] = [
    ['Dilan: Dia adalah Dilanku Tahun 1990', 'Pidi Baiq', 'Pastel Books', 2014, 'Kisah cinta masa SMA di Bandung tahun 1990 dengan pendekatan puitis dan jenaka.'],
    ['Dilan Bagian Kedua: Tahun 1991', 'Pidi Baiq', 'Pastel Books', 2015, 'Lanjutan dinamika hubungan Dilan dan Milea menghadapi ujian kedewasaan.'],
    ['Milea: Suara dari Dilan', 'Pidi Baiq', 'Pastel Books', 2016, 'Sudut pandang Dilan atas kenangan indah dan perpisahan yang mendewasakan.'],
    ['Critical Eleven', 'Ika Natassa', 'Gramedia Pustaka Utama', 2015, 'Pertemuan Ale dan Anya selama sebelas menit krusial di dalam pesawat.'],
    ['Antologi Rasa', 'Ika Natassa', 'Gramedia Pustaka Utama', 2011, 'Kisah persahabatan dan cinta terpendam di antara empat bankir muda Jakarta.'],
    ['Sunshine Becomes You', 'Ilana Tan', 'Gramedia Pustaka Utama', 2012, 'Pianis berbakat dan penari kontemporer di New York yang saling menyembuhkan luka.'],
    ['Winter in Tokyo', 'Ilana Tan', 'Gramedia Pustaka Utama', 2008, 'Kisah cinta lembut di bawah salju musim dingin Tokyo antara Keiko dan Kazuto.'],
    ['Autumn in Paris', 'Ilana Tan', 'Gramedia Pustaka Utama', 2007, 'Pertemuan Tara dan Tatsuya di musim gugur Paris yang menyimpan rahasia masa lalu.'],
    ['Spring in London', 'Ilana Tan', 'Gramedia Pustaka Utama', 2010, 'Kisah Naomi dan Danny di lokasi syuting London tentang keberanian memaafkan.'],
    ['Summer in Seoul', 'Ilana Tan', 'Gramedia Pustaka Utama', 2006, 'Pertemuan tak terduga Sandy dan Jung Tae-Woo di musim panas Korea Selatan.'],
    ['Ayat-Ayat Cinta', 'Habiburrahman El Shirazy', 'Republika Penerbit', 2004, 'Romansa bernuansa keteduhan moral mahasiswa Indonesia di Kairo, Mesir.'],
    ['Ketika Cinta Bertasbih', 'Habiburrahman El Shirazy', 'Republika Penerbit', 2007, 'Kisah Azam menjaga kehormatan cinta dan kerja keras di negeri piramida.'],
    ['Cinta di Dalam Gelas', 'Andrea Hirata', 'Bentang Pustaka', 2010, 'Upaya Ikal membantu Maryamah memenangkan pertandingan catur demi harga diri.'],
    ['Perahu Kertas', 'Dewi Lestari', 'Bentang Pustaka', 2009, 'Kisah Kugy dan Keenan mengejar mimpi seni serta cinta yang saling menanti.'],
    ['Garis Waktu', 'Fiersa Besari', 'Mediakita', 2016, 'Kumpulan surat dan catatan puitis tentang pertemuan, perjuangan, dan keikhlasan.'],
    ['Konspirasi Alam Semesta', 'Fiersa Besari', 'Mediakita', 2017, 'Kisah Juang dan Ana yang dipertemukan oleh semesta di tengah lika-liku hidup.'],
    ['Catatan Juang', 'Fiersa Besari', 'Mediakita', 2017, 'Kisah Suar menemukan buku catatan merah penuh pesan keberanian dan cinta.'],
    ['Arah Langkah', 'Fiersa Besari', 'Mediakita', 2018, 'Catatan perjalanan keliling Indonesia yang menyembuhkan luka hati dan rasa sepi.'],
    ['Mariposa', 'Luluk HF', 'Coconut Books', 2018, 'Kisah Acha mengejar hati Iqbal yang dingin bagai kupu-kupu yang sulit ditangkap.'],
    ['Dikta & Hukum', 'Dhia’an Farah', 'Asoka Aksara', 2021, 'Kisah kasih sayang tulus Dikta dan Nadhira yang diuji batas waktu.'],
    ['Hujan Bulan Juni', 'Sapardi Djoko Damono', 'Gramedia Pustaka Utama', 2015, 'Romansa puitis Sarwono dan Pingkan yang berakar pada kesabaran dan ketulusan.'],
    ['Sepotong Senja untuk Pacarku', 'Seno Gumira Ajidarma', 'Gramedia Pustaka Utama', 2002, 'Surat cinta surealis Sukab yang memotong senja demi kekasihnya Alina.'],
    ['Senja, Hujan, dan Cerita yang Telah Usai', 'Boy Candra', 'Mediakita', 2015, 'Refleksi puitis tentang kenangan, merelakan masa lalu, dan membuka lembaran baru.'],
    ['Jingga dan Senja', 'Esti Kinasih', 'Gramedia Pustaka Utama', 2010, 'Pertemuan Tari dan Ari dengan nama kembar senja yang penuh dinamika remaja.'],
    ['Refrain', 'Winna Efendi', 'GagasMedia', 2009, 'Persahabatan masa kecil Nata dan Niki yang perlahan tumbuh menjadi cinta sejati.'],
    ['Cinta Brontosaurus', 'Raditya Dika', 'GagasMedia', 2006, 'Kumpulan cerita komedi tentang pencarian makna cinta yang tak pernah kedaluwarsa.'],
    ['Cinta Tak Pernah Tepat Waktu', 'Puthut EA', 'Buku Mojok', 2016, 'Pergulatan batin seorang penulis menghadapi penantian cinta dan keluarga.'],
    ['Surat Kecil untuk Tuhan', 'Agnes Davonar', 'Inandra Published', 2008, 'Kisah kasih sayang keluarga dan sahabat menemani perjuangan Gita Kanda.'],
    ['Rasa yang Tertinggal di Ujung Senja', 'Rintik Sedu', 'GagasMedia', 2020, 'Kumpulan prosa hangat tentang kejujuran perasaan dan ketenangan melepaskan.'],
    ['Matahari di Atas Gili', 'Okta Dwi', 'Bukune', 2022, 'Pertemuan dua pelukis di pesisir Lombok yang saling menginspirasi karya.'],
    ['Pride and Prejudice (Edisi Indonesia)', 'Jane Austen', 'Gramedia Pustaka Utama', 2014, 'Karya klasik Elizabeth Bennet dan Tuan Darcy tentang prasangka dan cinta sejati.'],
    ['Me Before You (Edisi Indonesia)', 'Jojo Moyes', 'Gramedia Pustaka Utama', 2014, 'Kisah Louisa Clark mengembalikan semangat hidup Will Traynor lewat kehangatan hati.'],
  ];

  // 44 Komik, Donghua & Manga (termasuk Manhua/"mangga")
  const komikRaw: [string, string, string, number, string][] = [
    ['Si Juki: Lika-Liku Anak Kos', 'Faza Meonk', 'Bukune', 2014, 'Komik komedi Indonesia tentang kehidupan mahasiswa kos yang absurd dan jenaka.'],
    ['Si Juki: Jalan-Jalan Nusantara', 'Faza Meonk', 'Elex Media Komputindo', 2018, 'Petualangan komik Si Juki mengenal kuliner dan budaya daerah Indonesia.'],
    ['Garudayana Saga Vol. 1', 'Is Yuniarto', 'Koloni m&c!', 2009, 'Komik fantasi aksi yang memadukan kisah pewayangan Jawa dengan gaya modern.'],
    ['Sri Asih: Sang Dewi Keadilan', 'R.A. Kosasih & Bumilangit', 'Bumilangit Komik', 2019, 'Komik klasik adisatria Nusantara yang membela kebenaran dan keadilan rakyat.'],
    ['Gundala: Putra Petir Edisi Klasik', 'Hasmi', 'Bumilangit Komik', 2019, 'Kisah Sancaka sang peneliti yang memperoleh kekuatan petir pembela kebenaran.'],
    ['Panji Tengkorak: Pendekar Pengelana', 'Hans Jaladara', 'Pustaka Silat Nusantara', 2017, 'Komik silat legendaris Indonesia tentang perjalanan penebusan sang pendekar.'],
    ['Si Buta dari Gua Hantu: Mata Malaikat', 'Ganes TH', 'Bumilangit Komik', 2018, 'Petualangan Barda Mandrawata dan monyet setianya Wanara membela kaum lemah.'],
    ['Tahilalats: Kumpulan Strip Jenaka', 'Nurfadli Mursyid', 'Bukune', 2017, 'Komik strip populer penuh kejutan tak terduga tentang keseharian anak muda.'],
    ['Pasutri Gaje Vol. 1', 'Annisa Nisfihani', 'Falcon Publishing', 2019, 'Komik romansa komedi keluarga muda Indonesia yang hangat dan menghibur.'],
    ['Next G: Sahabat di Perpustakaan', 'Tim Kreator Kecil', 'Muffin Graphics', 2021, 'Komik anak Nusantara tentang kejujuran, kerja sama, dan kegemaran membaca.'],
    ['Douluo Dalu (Soul Land) Vol. 1', 'Tang Jia San Shao & Mu Fengchun', 'Donghua & Manhua Press', 2019, 'Adaptasi manhua & donghua populer tentang Tang San menempuh jalan roh bela diri.'],
    ['Douluo Dalu II: Unrivaled Tang Sect', 'Tang Jia San Shao', 'Donghua & Manhua Press', 2020, 'Generasi baru Akademi Shrek dalam semesta donghua Benua Douluo.'],
    ['Battle Through the Heavens (Doupo Cangqiong)', 'Tian Can Tu Dou', 'Manhua Asia', 2019, 'Perjuangan Xiao Yan bangkit dari kegagalan lewat tekad latihan yang gigih.'],
    ['Mo Dao Zu Shi (Grandmaster of Demonic Cultivation)', 'Mo Xiang Tong Xiu', 'Donghua Editions', 2020, 'Kisah misteri donghua dan manhua tentang persahabatan Wei Wuxian dan Lan Wangji.'],
    ['Tian Guan Ci Fu (Heaven Official’s Blessing)', 'Mo Xiang Tong Xiu', 'Donghua Editions', 2021, 'Manhua donghua puitis tentang keteguhan Xie Lian menjaga kebaikan selama 800 tahun.'],
    ['Wu Dong Qian Kun (Martial Universe)', 'Tian Can Tu Dou', 'Manhua Asia', 2020, 'Perjalanan Lin Dong menemukan jimat batu misterius dan melindungi keluarganya.'],
    ['Quan Zhi Gao Shou (The King’s Avatar)', 'Butterfly Blue', 'Donghua Editions', 2019, 'Kisah Ye Xiu memulai kembali karier e-sports dari nol dengan keahlian taktis.'],
    ['Link Click (Shiguang Dailiren) Anthology', 'Studio LAN', 'Donghua Editions', 2022, 'Komik donghua misteri perjalanan waktu lewat foto di Studio Waktu.'],
    ['Tales of Demons and Gods Vol. 1', 'Mad Snail', 'Manhua Asia', 2019, 'Kisah Nie Li kembali ke masa muda untuk menyelamatkan Kota Glory bersama sahabat.'],
    ['Feng Shen Ji: Kronik Langit', 'Zheng Jian He', 'Manhua Asia', 2018, 'Manhua epik Tiongkok tentang keberanian manusia menentukan nasibnya sendiri.'],
    ['A Record of a Mortal’s Journey to Immortality', 'Wang Yu', 'Donghua Editions', 2021, 'Kisah Han Li yang sederhana menapaki jalan ketekunan di dunia kultivasi donghua.'],
    ['Swallowed Star (Tunshi Xingkong)', 'I Eat Tomatoes', 'Donghua Editions', 2021, 'Manhua fiksi ilmiah donghua tentang Luo Feng melindungi bumi masa depan.'],
    ['Fog Hill of Five Elements: Komik & Seni', 'Lin Hun', 'Samsara Art Press', 2022, 'Karya donghua bergaya lukisan tinta tradisional Tiongkok penuh aksi elegan.'],
    ['White Snake: Legenda Ular Putih', 'Light Chaser Studio', 'Donghua Editions', 2020, 'Adaptasi manhua donghua kisah rakyat klasik tentang pengorbanan dan kesetiaan.'],
    ['Nezha Reborn: Kronik Teratai', 'Light Chaser Studio', 'Donghua Editions', 2021, 'Interpretasi modern kisah legenda donghua tentang jati diri dan tanggung jawab.'],
    ['One Piece Vol. 1: Romance Dawn', 'Eiichiro Oda', 'Elex Media Komputindo', 2002, 'Awal pelayaran Monkey D. Luffy mencari harta karun dan sahabat sejati.'],
    ['Naruto Vol. 1: Uzumaki Naruto', 'Masashi Kishimoto', 'Elex Media Komputindo', 2003, 'Perjuangan ninja muda Konoha meraih pengakuan warga desa melalui tekad pantang menyerah.'],
    ['Attack on Titan Vol. 1', 'Hajime Isayama', 'Level Comics', 2013, 'Kisah umat manusia bertahan di balik tembok raksasa demi kebebasan.'],
    ['Demon Slayer: Kimetsu no Yaiba Vol. 1', 'Koyoharu Gotouge', 'Elex Media Komputindo', 2020, 'Perjalanan penuh kasih sayang Tanjiro untuk menyembuhkan adiknya Nezuko.'],
    ['Jujutsu Kaisen Vol. 1', 'Gege Akutami', 'Elex Media Komputindo', 2021, 'Kisah Yuji Itadori belajar mengendalikan energi kutukan demi melindungi sesama.'],
    ['Spy x Family Vol. 1', 'Tatsuya Endo', 'Elex Media Komputindo', 2021, 'Komedi hangat keluarga dadakan demi misi menjaga perdamaian dunia.'],
    ['Fullmetal Alchemist Vol. 1', 'Hiromu Arakawa', 'Elex Media Komputindo', 2006, 'Perjalanan kakak beradik Elric mencari Batu Bertuah dengan hukum pertukaran setara.'],
    ['Death Note Vol. 1', 'Tsugumi Ohba & Takeshi Obata', 'm&c!', 2007, 'Pertarungan kecerdasan antara Light Yagami dan detektif jenius L.'],
    ['Slam Dunk Vol. 1', 'Takehiko Inoue', 'Elex Media Komputindo', 2003, 'Komik olahraga basket legendaris tentang kerja keras Hanamichi Sakuragi.'],
    ['Vagabond Vol. 1', 'Takehiko Inoue', 'Level Comics', 2012, 'Manga filosofis tentang perjalanan spiritual samurai Miyamoto Musashi mencari arti kuat.'],
    ['Frieren: Beyond Journey’s End Vol. 1', 'Kanehito Yamada & Tsukasa Abe', 'm&c!', 2022, 'Kisah reflektif penyihir Frieren memahami makna waktu dan kenangan bersama manusia.'],
    ['Haikyu!! Vol. 1', 'Haruichi Furudate', 'm&c!', 2016, 'Semangat tim bola voli SMA Karasuno menembus turnamen nasional.'],
    ['Detective Conan Vol. 1', 'Gosho Aoyama', 'Elex Media Komputindo', 2001, 'Detektif SMA Shinichi Kudo memecahkan misteri dalam tubuh anak kecil.'],
    ['Doraemon Petualangan: Negeri Awan', 'Fujiko F. Fujio', 'Elex Media Komputindo', 2004, 'Petualangan Nobita dan Doraemon membangun kerajaan damai di atas awan.'],
    ['One-Punch Man Vol. 1', 'ONE & Yusuke Murata', 'Elex Media Komputindo', 2016, 'Komik aksi satir tentang Saitama sang pahlawan yang terlalu kuat.'],
    ['Blue Lock Vol. 1', 'Muneyuki Kaneshiro & Yusuke Nomura', 'Elex Media Komputindo', 2022, 'Kompetisi sengit melahirkan penyerang terbaik untuk tim sepak bola nasional.'],
    ['Your Name (Kimi no Na wa) Manga Vol. 1', 'Makoto Shinkai & Ranmaru Kotone', 'm&c!', 2018, 'Kisah puitis pertukaran jiwa Taki dan Mitsuha melampaui batas waktu.'],
    ['Nausicaä of the Valley of the Wind Vol. 1', 'Hayao Miyazaki', 'Ghibli Library Press', 2015, 'Manga ekologi tentang keberanian Putri Nausicaä mendamaikan manusia dan alam.'],
    ['Vinland Saga Vol. 1', 'Makoto Yukimura', 'm&c!', 2020, 'Perjalanan Thorfinn meninggalkan dendam menuju tanah damai tanpa perang.'],
  ];

  const referensi: SeedBookInput[] = [
    {
      id: 'bk-kbbi-vi',
      title: 'Kamus Besar Bahasa Indonesia Edisi VI',
      author: 'Badan Pengembangan dan Pembinaan Bahasa',
      publisher: 'Kemendikbudristek',
      year: 2023,
      category: 'Referensi',
      rack: 'Rak R-01',
      isbn: '978-602-437-198-2',
      callNumber: '499.22103 BAD k',
      totalCopies: 3,
      tone: 'stone',
      synopsis:
        'Kamus baku resmi bahasa Indonesia memuat lebih dari seratus ribu entri kosakata mutakhir beserta contoh kalimat.',
    },
    {
      id: 'bk-ensiklopedia-aksara',
      title: 'Ensiklopedia Budaya & Aksara Nusantara',
      author: 'Balai Pelestarian Aksara Daerah',
      publisher: 'Pustaka Nusa Press',
      year: 2024,
      category: 'Referensi',
      rack: 'Rak R-02',
      isbn: '978-623-880-022-0',
      callNumber: '039.992 BAL e',
      totalCopies: 2,
      tone: 'teal',
      synopsis:
        'Referensi lengkap sejarah aksara Jawa, Sunda, Lontara, Batak, Bali, dan manuskrip penghayat Nusantara.',
    },
  ];

  const books: Book[] = [];
  let seq = 0;

  for (const s of spiritual) {
    books.push(makeBook(s, seq++, baseDate));
  }

  fiksiRaw.forEach(([title, author, publisher, year, synopsis], i) => {
    const slug = `bk-fiksi-${String(i + 1).padStart(2, '0')}`;
    books.push(
      makeBook(
        {
          id: slug,
          title,
          author,
          publisher,
          year,
          category: 'Fiksi',
          rack: `Rak F-${String(Math.floor(i / 10) + 1).padStart(2, '0')}`,
          isbn: `978-602-100-${String(100 + i)}-${(i + 3) % 10}`,
          callNumber: `899.221 FIK ${String(i + 1).padStart(2, '0')}`,
          synopsis,
        },
        seq++,
        baseDate
      )
    );
  });

  ilmiahRaw.forEach(([title, author, publisher, year, synopsis], i) => {
    const slug = `bk-ilmiah-${String(i + 1).padStart(2, '0')}`;
    books.push(
      makeBook(
        {
          id: slug,
          title,
          author,
          publisher,
          year,
          category: 'Ilmiah',
          rack: `Rak I-${String(Math.floor(i / 8) + 1).padStart(2, '0')}`,
          isbn: `978-602-200-${String(200 + i)}-${(i + 5) % 10}`,
          callNumber: `500.1 ILM ${String(i + 1).padStart(2, '0')}`,
          synopsis,
        },
        seq++,
        baseDate
      )
    );
  });

  jurnalRaw.forEach(([title, author, publisher, year, synopsis], i) => {
    const slug = `bk-jurnal-${String(i + 1).padStart(2, '0')}`;
    books.push(
      makeBook(
        {
          id: slug,
          title,
          author,
          publisher,
          year,
          category: 'Jurnal Kesehatan',
          rack: `Rak K-${String(Math.floor(i / 6) + 1).padStart(2, '0')}`,
          isbn: `ISSN-2654-${String(3000 + i)}`,
          callNumber: `610.5 KES ${String(i + 1).padStart(2, '0')}`,
          synopsis,
        },
        seq++,
        baseDate
      )
    );
  });

  romantisRaw.forEach(([title, author, publisher, year, synopsis], i) => {
    const slug = `bk-romantis-${String(i + 1).padStart(2, '0')}`;
    books.push(
      makeBook(
        {
          id: slug,
          title,
          author,
          publisher,
          year,
          category: 'Romantis',
          rack: `Rak M-${String(Math.floor(i / 8) + 1).padStart(2, '0')}`,
          isbn: `978-602-300-${String(400 + i)}-${(i + 7) % 10}`,
          callNumber: `899.223 ROM ${String(i + 1).padStart(2, '0')}`,
          synopsis,
        },
        seq++,
        baseDate
      )
    );
  });

  komikRaw.forEach(([title, author, publisher, year, synopsis], i) => {
    const slug = `bk-komik-${String(i + 1).padStart(2, '0')}`;
    books.push(
      makeBook(
        {
          id: slug,
          title,
          author,
          publisher,
          year,
          category: 'Komik, Donghua & Manga',
          rack: `Rak D-${String(Math.floor(i / 10) + 1).padStart(2, '0')}`,
          isbn: `978-602-400-${String(500 + i)}-${(i + 9) % 10}`,
          callNumber: `741.5 KOM ${String(i + 1).padStart(2, '0')}`,
          synopsis,
        },
        seq++,
        baseDate
      )
    );
  });

  for (const r of referensi) {
    books.push(makeBook(r, seq++, baseDate));
  }

  return books;
}
