import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Plus,
  Search,
  Table as TableIcon,
} from 'lucide-react';
import { BOOK_CATEGORIES } from '../types/library.ts';
import type { Book, BookCategory, UserRole } from '../types/library.ts';
import { BookCoverThumb } from './BookCoverThumb.tsx';

interface CatalogViewProps {
  books: Book[];
  role: UserRole;
  initialCategory?: 'Semua' | BookCategory;
  onSelectBook: (book: Book) => void;
  onBorrowBook: (book: Book) => void;
  onOpenNewBook: () => void;
}

type AvailabilityFilter = 'Semua' | 'Tersedia' | 'Habis';
type ViewMode = 'table' | 'grid';

const PAGE_SIZE = 24;

export function CatalogView({
  books,
  role,
  initialCategory = 'Semua',
  onSelectBook,
  onBorrowBook,
  onOpenNewBook,
}: CatalogViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | BookCategory>(
    initialCategory
  );
  const [availability, setAvailability] = useState<AvailabilityFilter>('Semua');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (selectedCategory !== 'Semua' && book.category !== selectedCategory) {
        return false;
      }
      if (availability === 'Tersedia' && book.availableCopies <= 0) {
        return false;
      }
      if (availability === 'Habis' && book.availableCopies > 0) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.callNumber.toLowerCase().includes(q) ||
        book.rack.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q)
      );
    });
  }, [books, query, selectedCategory, availability]);

  useEffect(() => {
    setPage(1);
  }, [query, selectedCategory, availability]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedBooks = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredBooks.slice(start, start + PAGE_SIZE);
  }, [filteredBooks, safePage]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('Semua');
    setAvailability('Semua');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar & Filters */}
      <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6E585C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul, penulis, donghua, manga, jurnal, ISBN, atau rak..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-1 bg-[#F4EAE1] rounded-xl">
              {(['Semua', 'Tersedia', 'Habis'] as AvailabilityFilter[]).map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAvailability(opt)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      availability === opt
                        ? 'bg-[#FFFDFB] text-[#241418] shadow-sm'
                        : 'text-[#6E585C] hover:text-[#241418]'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>

            <div className="inline-flex items-center p-1 bg-[#F4EAE1] rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Tampilan rak kartu"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'grid'
                    ? 'bg-[#FFFDFB] text-[#241418] shadow-sm'
                    : 'text-[#6E585C] hover:text-[#241418]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Rak Kartu</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Tampilan tabel"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'table'
                    ? 'bg-[#FFFDFB] text-[#241418] shadow-sm'
                    : 'text-[#6E585C] hover:text-[#241418]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Tabel</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('Semua')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              selectedCategory === 'Semua'
                ? 'bg-[#5E1724] text-white border-[#5E1724]'
                : 'bg-[#FAF5F0] text-[#6E585C] border-[#E8DDD3] hover:bg-[#F4EAE1] hover:text-[#241418]'
            }`}
          >
            Semua Kategori ({books.length})
          </button>
          {BOOK_CATEGORIES.map((category) => {
            const count = books.filter((b) => b.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  selectedCategory === category
                    ? 'bg-[#5E1724] text-white border-[#5E1724]'
                    : 'bg-[#FAF5F0] text-[#6E585C] border-[#E8DDD3] hover:bg-[#F4EAE1] hover:text-[#241418]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E585C] px-1">
        <span className="tabular-nums">
          Menampilkan {pagedBooks.length} dari {filteredBooks.length} judul (total katalog {books.length})
        </span>
        {(query || selectedCategory !== 'Semua' || availability !== 'Semua') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#5E1724] hover:text-[#49101B] font-medium whitespace-nowrap"
          >
            Atur ulang filter
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredBooks.length === 0 ? (
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-[#241418]">
            Tidak ada buku yang sesuai dengan pencarian
          </p>
          <p className="text-sm text-[#6E585C] mt-1 max-w-md mx-auto">
            {role === 'admin'
              ? 'Ubah kata kunci pencarian, pilih kategori lain, atau tambahkan judul buku baru ke dalam katalog perpustakaan.'
              : 'Ubah kata kunci pencarian atau pilih kategori lain untuk menemukan koleksi bacaan.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1]"
            >
              Reset Pencarian
            </button>
            {role === 'admin' && (
              <button
                type="button"
                onClick={onOpenNewBook}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Buku</span>
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8DDD3] bg-[#FAF5F0] text-xs font-semibold text-[#6E585C]">
                  <th className="py-3 px-4">Judul &amp; Penulis</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">No. Panggil · Rak</th>
                  <th className="py-3 px-4 text-right">Tahun</th>
                  <th className="py-3 px-4">Ketersediaan</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD3] text-sm">
                {pagedBooks.map((book) => (
                  <tr
                    key={book.id}
                    className="hover:bg-[#FAF5F0]/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="flex items-center gap-3 text-left group min-w-[220px]"
                      >
                        <BookCoverThumb
                          title={book.title}
                          author={book.author}
                          callNumber={book.callNumber}
                          tone={book.coverTone}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#241418] group-hover:text-[#5E1724] transition-colors truncate max-w-[280px]">
                            {book.title}
                          </p>
                          <p className="text-xs text-[#6E585C] truncate max-w-[280px]">
                            {book.author} · <span className="font-mono">{book.isbn}</span>
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6E585C] whitespace-nowrap">
                      {book.category}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6E585C] whitespace-nowrap">
                      <span className="font-mono text-[#241418]">{book.callNumber}</span>
                      <span className="mx-1.5 text-[#C8B8AC]" aria-hidden="true">
                        ·
                      </span>
                      <span>{book.rack}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#6E585C] tabular-nums whitespace-nowrap">
                      {book.year}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {book.availableCopies > 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Tersedia ({book.availableCopies}/{book.totalCopies})
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] tabular-nums">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Habis (0/{book.totalCopies})</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectBook(book)}
                          className="px-2.5 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] transition-colors"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          disabled={book.availableCopies <= 0}
                          onClick={() => onBorrowBook(book)}
                          className="px-2.5 py-1.5 text-xs font-medium text-[#5E1724] bg-white border border-[#5E1724]/30 rounded-lg hover:bg-[#F4EAE1] disabled:opacity-40 transition-colors"
                        >
                          Pinjam
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pagedBooks.map((book) => (
            <article
              key={book.id}
              className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#D5C3B5] transition-colors"
            >
              <div className="flex gap-4 items-start">
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="shrink-0"
                  aria-label={`Buka detail ${book.title}`}
                >
                  <BookCoverThumb
                    title={book.title}
                    author={book.author}
                    callNumber={book.callNumber}
                    tone={book.coverTone}
                    size="md"
                  />
                </button>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs text-[#6E585C] truncate">
                    {book.category} · {book.year}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="text-left block w-full"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#241418] hover:text-[#5E1724] transition-colors line-clamp-2 leading-snug">
                      {book.title}
                    </h3>
                  </button>
                  <p className="text-xs font-medium text-[#4A383E] truncate">
                    {book.author}
                  </p>
                  <p className="text-xs text-[#6E585C] font-mono truncate">
                    {book.rack} · {book.isbn}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0E6DC] flex items-center justify-between gap-3">
                {book.availableCopies > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] tabular-nums">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Tersedia {book.availableCopies}/{book.totalCopies}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] tabular-nums">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Dipinjam semua</span>
                  </span>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#6E585C] hover:text-[#241418]"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    disabled={book.availableCopies <= 0}
                    onClick={() => onBorrowBook(book)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Pinjam</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl px-4 py-3 flex items-center justify-between gap-4">
          <span className="text-xs text-[#6E585C] tabular-nums">
            Halaman {safePage} dari {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] disabled:opacity-40 whitespace-nowrap"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

