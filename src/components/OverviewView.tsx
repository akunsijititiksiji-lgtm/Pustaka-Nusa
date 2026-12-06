import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Layers,
  Library,
  Plus,
} from 'lucide-react';
import type { Book, DailyQuote, LoanRecord, Member } from '../types/library.ts';
import {
  formatDateId,
  getDaysOverdue,
  type QuotePayload,
} from '../api/libraryApi.ts';
import { AppLogoMark } from './AppLogoMark.tsx';
import { BookCoverThumb } from './BookCoverThumb.tsx';
import { DailyQuoteCard } from './DailyQuoteCard.tsx';

interface OverviewViewProps {
  books: Book[];
  members: Member[];
  loans: LoanRecord[];
  quotes: DailyQuote[];
  quoteIndex: number;
  onNextQuote: () => void;
  onCreateQuote: (payload: QuotePayload) => Promise<void>;
  onDeleteQuote: (quoteId: string) => Promise<void>;
  onNavigate: (tab: 'catalog' | 'loans' | 'members' | 'comparison' | 'ai') => void;
  onSelectBook: (book: Book) => void;
  onOpenNewLoan: () => void;
  onOpenNewBook: () => void;
  onReturnLoan: (loanId: string) => Promise<void>;
}

export function OverviewView({
  books,
  members,
  loans,
  quotes,
  quoteIndex,
  onNextQuote,
  onCreateQuote,
  onDeleteQuote,
  onNavigate,
  onSelectBook,
  onOpenNewLoan,
  onOpenNewBook,
  onReturnLoan,
}: OverviewViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [busyLoanId, setBusyLoanId] = useState<string | null>(null);

  const totalTitles = books.length;
  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
  const activeLoans = loans.filter((l) => l.status === 'Dipinjam');
  const overdueLoans = activeLoans.filter((l) => getDaysOverdue(l) > 0);
  const activeMembers = members.filter((m) => m.status === 'Aktif').length;

  const sortedActiveLoans = [...activeLoans].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );

  const handleReturn = async (loanId: string) => {
    setBusyLoanId(loanId);
    try {
      await onReturnLoan(loanId);
    } finally {
      setBusyLoanId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Hero 2-column split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <AppLogoMark size="md" />
              <p className="text-xs font-medium text-[#5E1724]">
                Pustaka Nusa · Digitalisasi Anak Penghayat · Beranda Admin
              </p>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#241418] leading-tight text-balance">
              Kelola ratusan koleksi buku, sirkulasi anggota, dan kutipan harian perpustakaan.
            </h1>
            <p className="text-sm text-[#6E585C] leading-relaxed max-w-xl">
              Pantau koleksi Fiksi, Ilmiah, Jurnal Kesehatan, Romantis, Komik/Donghua/Manga, dan Perjalanan Spiritual dalam satu meja kerja pengelola yang bebas denda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenNewLoan}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#5E1724] rounded-xl hover:bg-[#49101B] transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Catat Peminjaman</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewBook}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl hover:bg-[#F4EAE1] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Buku Baru</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#5E1724] bg-[#F4EAE1] border border-[#E8DDD3] rounded-xl hover:bg-[#ECDCCF] transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Tanya Pustaka AI</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('comparison')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#6E585C] hover:text-[#241418] transition-colors whitespace-nowrap shrink-0"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Bandingkan Beranda</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-[#F4EAE1]">
          {!imgFailed ? (
            <img
              src="/src/assets/images/library_reading_room_1796511409257.jpg"
              alt="Ruang baca perpustakaan modern Pustaka Nusa dengan rak buku kayu dan cahaya alami"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-[#6E585C] bg-gradient-to-br from-[#F4EAE1] to-[#E8DDD3]">
              <Library className="w-10 h-10 mb-2 text-[#5E1724]" />
              <p className="text-xs font-medium text-[#241418]">
                Pustaka Nusa · Digitalisasi Anak Penghayat
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Quote Harian with Admin Management */}
      <DailyQuoteCard
        quotes={quotes}
        activeIndex={quoteIndex}
        role="admin"
        onNextQuote={onNextQuote}
        onCreateQuote={onCreateQuote}
        onDeleteQuote={onDeleteQuote}
      />

      {/* Full-width 4-column Admin KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6E585C]">Total Judul Koleksi</p>
          <p className="text-2xl font-semibold text-[#241418] tabular-nums mt-1.5">
            {totalTitles}
          </p>
          <p className="text-xs text-[#6E585C] mt-1 tabular-nums">
            {totalCopies} total eksemplar fisik
          </p>
        </div>

        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6E585C]">Eksemplar di Rak</p>
          <p className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1.5">
            {availableCopies}
          </p>
          <p className="text-xs text-[#6E585C] mt-1 tabular-nums">
            Siap dipinjam bebas denda
          </p>
        </div>

        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6E585C]">Peminjaman Aktif</p>
          <p className="text-2xl font-semibold text-[#5E1724] tabular-nums mt-1.5">
            {activeLoans.length}
          </p>
          <p
            className={`text-xs mt-1 tabular-nums ${
              overdueLoans.length > 0 ? 'text-[#B45309] font-medium' : 'text-[#6E585C]'
            }`}
          >
            {overdueLoans.length > 0
              ? `${overdueLoans.length} perlu diingatkan kembali`
              : 'Seluruh pinjaman dalam batas waktu'}
          </p>
        </div>

        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6E585C]">Anggota Aktif</p>
          <p className="text-2xl font-semibold text-[#241418] tabular-nums mt-1.5">
            {activeMembers}
          </p>
          <p className="text-xs text-[#6E585C] mt-1 tabular-nums">
            Dari {members.length} anggota terdaftar
          </p>
        </div>
      </section>

      {/* 2-column operational panels */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8DDD3] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#241418]">
                Antrean Sirkulasi Semua Anggota
              </h2>
              <p className="text-xs text-[#6E585C] mt-0.5">
                Diurutkan berdasarkan batas tanggal kembali terdekat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('loans')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5E1724] hover:text-[#49101B] whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {sortedActiveLoans.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <CheckCircle2 className="w-7 h-7 text-[#15803D] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#241418]">
                Tidak ada peminjaman aktif saat ini
              </p>
              <p className="text-xs text-[#6E585C] mt-1">
                Semua koleksi telah kembali ke rak perpustakaan.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8DDD3]">
              {sortedActiveLoans.slice(0, 6).map((loan) => {
                const overdue = getDaysOverdue(loan);
                return (
                  <div
                    key={loan.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF5F0]/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#6E585C]">
                        <span className="font-mono">{loan.loanCode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{loan.memberName}</span>
                      </div>
                      <p className="text-sm font-medium text-[#241418] truncate">
                        {loan.bookTitle}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        {overdue > 0 ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#B45309]">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              Melewati batas kembali {overdue} hari (tanpa denda)
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#5E1724] font-medium">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              Batas kembali {formatDateId(loan.dueDate)}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busyLoanId === loan.id}
                      onClick={() => handleReturn(loan.id)}
                      className="px-3 py-1.5 text-xs font-medium text-[#5E1724] bg-[#FAF5F0] border border-[#5E1724]/25 rounded-lg hover:bg-[#F4EAE1] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      {busyLoanId === loan.id ? 'Memproses...' : 'Kembalikan'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8DDD3] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#241418]">
                Sorotan Koleksi Terbaru
              </h2>
              <p className="text-xs text-[#6E585C] mt-0.5">
                Klik judul untuk menyunting atau meminjamkan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5E1724] hover:text-[#49101B] whitespace-nowrap shrink-0"
            >
              <span>Katalog ({books.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {books.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-medium text-[#241418]">
                Katalog masih kosong
              </p>
              <button
                type="button"
                onClick={onOpenNewBook}
                className="mt-3 px-3.5 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B]"
              >
                Tambah Buku Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8DDD3]">
              {books.slice(0, 5).map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="w-full px-5 py-3 flex items-center gap-3.5 text-left hover:bg-[#FAF5F0] transition-colors"
                >
                  <BookCoverThumb
                    title={book.title}
                    author={book.author}
                    callNumber={book.callNumber}
                    tone={book.coverTone}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#241418] truncate">
                      {book.title}
                    </p>
                    <p className="text-xs text-[#6E585C] truncate mt-0.5">
                      {book.author} · {book.category}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-semibold tabular-nums ${
                        book.availableCopies > 0
                          ? 'text-[#15803D]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {book.availableCopies}/{book.totalCopies}
                    </p>
                    <p className="text-[11px] text-[#6E585C]">tersedia</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
