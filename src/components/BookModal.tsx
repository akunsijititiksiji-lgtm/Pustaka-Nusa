import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import { BOOK_CATEGORIES, COVER_TONES } from '../types/library.ts';
import type { Book, BookCategory, CoverTone } from '../types/library.ts';
import type { BookPayload } from '../api/libraryApi.ts';

interface BookModalProps {
  isOpen: boolean;
  initialBook: Book | null;
  onClose: () => void;
  onSubmit: (payload: BookPayload, existingId?: string) => Promise<void>;
}

const TONE_LABELS: Record<CoverTone, string> = {
  teal: 'Merah Marun',
  slate: 'Tinta Espresso',
  amber: 'Cokelat Amber',
  stone: 'Abu Batu',
  indigo: 'Biru Malam',
  emerald: 'Hijau Hutan',
};

export function BookModal({
  isOpen,
  initialBook,
  onClose,
  onSubmit,
}: BookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [callNumber, setCallNumber] = useState('');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState('2024');
  const [category, setCategory] = useState<BookCategory>('Fiksi');
  const [rack, setRack] = useState('Rak A-01');
  const [totalCopies, setTotalCopies] = useState('2');
  const [coverTone, setCoverTone] = useState<CoverTone>('teal');
  const [synopsis, setSynopsis] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialBook) {
      setTitle(initialBook.title);
      setAuthor(initialBook.author);
      setIsbn(initialBook.isbn);
      setCallNumber(initialBook.callNumber);
      setPublisher(initialBook.publisher);
      setYear(String(initialBook.year));
      setCategory(initialBook.category);
      setRack(initialBook.rack);
      setTotalCopies(String(initialBook.totalCopies));
      setCoverTone(initialBook.coverTone);
      setSynopsis(initialBook.synopsis);
    } else {
      setTitle('');
      setAuthor('');
      setIsbn('');
      setCallNumber('');
      setPublisher('');
      setYear(String(new Date().getFullYear()));
      setCategory('Fiksi');
      setRack('Rak A-01');
      setTotalCopies('2');
      setCoverTone('teal');
      setSynopsis('');
    }
  }, [isOpen, initialBook]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedYear = Number(year);
    const parsedCopies = Number(totalCopies);
    if (!title.trim() || !author.trim() || !isbn.trim()) {
      setError('Judul, penulis, dan ISBN wajib diisi.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1450 || parsedYear > 2100) {
      setError('Tahun terbit harus berupa angka valid (1450–2100).');
      return;
    }
    if (!Number.isInteger(parsedCopies) || parsedCopies < 1 || parsedCopies > 500) {
      setError('Jumlah eksemplar minimal 1 dan maksimal 500.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: title.trim(),
          author: author.trim(),
          isbn: isbn.trim(),
          callNumber: callNumber.trim() || '000.000 PUST',
          publisher: publisher.trim() || 'Penerbit Umum',
          year: parsedYear,
          category,
          rack: rack.trim() || 'Rak Umum',
          totalCopies: parsedCopies,
          coverTone,
          synopsis: synopsis.trim(),
        },
        initialBook?.id
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data buku.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241418]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DDD3]">
          <div>
            <h2
              id="book-modal-title"
              className="text-lg font-semibold text-[#241418]"
            >
              {initialBook ? 'Ubah Data Buku' : 'Tambah Buku ke Katalog'}
            </h2>
            <p className="text-xs text-[#6E585C] mt-0.5">
              Lengkapi metadata bibliografi dan lokasi penyimpanan rak.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir buku"
            className="p-2 text-[#6E585C] hover:text-[#241418] hover:bg-[#FAF5F0] rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Judul Buku
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Bumi Manusia"
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Penulis / Pengarang
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Contoh: Pramoedya Ananta Toer"
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Penerbit
              </label>
              <input
                type="text"
                maxLength={100}
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Contoh: Lentera Dipantara"
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                ISBN
              </label>
              <input
                type="text"
                required
                maxLength={32}
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-602-..."
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Nomor Panggil (DDC)
              </label>
              <input
                type="text"
                maxLength={40}
                value={callNumber}
                onChange={(e) => setCallNumber(e.target.value)}
                placeholder="899.221 TOE b"
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Kategori Koleksi
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              >
                {BOOK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Lokasi Rak
              </label>
              <input
                type="text"
                maxLength={40}
                value={rack}
                onChange={(e) => setRack(e.target.value)}
                placeholder="Rak A-01"
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Tahun Terbit
              </label>
              <input
                type="number"
                required
                min={1450}
                max={2100}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Total Eksemplar
              </label>
              <input
                type="number"
                required
                min={1}
                max={500}
                value={totalCopies}
                onChange={(e) => setTotalCopies(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Warna Sampul Arsip
              </label>
              <div className="flex flex-wrap gap-2">
                {COVER_TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => setCoverTone(tone)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      coverTone === tone
                        ? 'bg-[#5E1724] text-white border-[#5E1724]'
                        : 'bg-[#FAF5F0] text-[#241418] border-[#E8DDD3] hover:bg-[#F4EAE1]'
                    }`}
                  >
                    {TONE_LABELS[tone]}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#241418] mb-1.5">
                Sinopsis Singkat
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Ringkasan isi atau catatan katalog buku..."
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DDD3]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-full hover:bg-[#F4EAE1] transition-colors whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {submitting
                ? 'Menyimpan...'
                : initialBook
                  ? 'Simpan Perubahan'
                  : 'Simpan ke Katalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
