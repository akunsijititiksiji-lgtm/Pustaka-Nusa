import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronRight,
  Compass,
  FlaskConical,
  Heart,
  Layers,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import type {
  Book,
  BookCategory,
  DailyQuote,
  LoanRecord,
  Member,
} from '../types/library.ts';
import { diffDaysYmd, formatDateId, getDaysOverdue, todayYmd } from '../api/libraryApi.ts';
import { BookCoverThumb } from './BookCoverThumb.tsx';

interface MemberHomeViewProps {
  activeMember: Member | null;
  books: Book[];
  loans: LoanRecord[];
  quotes: DailyQuote[];
  quoteIndex: number;
  onNextQuote: () => void;
  onNavigate: (tab: 'catalog' | 'loans' | 'comparison' | 'ai') => void;
  onBrowseCategory: (category: BookCategory) => void;
  onSelectBook: (book: Book) => void;
  onBorrowBook: (book: Book) => void;
  onReturnLoan: (loanId: string) => Promise<void>;
  onExtendLoan: (loanId: string) => Promise<void>;
}

const WAVE_BARS = [28, 52, 74, 42, 86, 60, 92, 46, 78, 55, 84, 38, 66, 48, 72, 34];

function computeLoanProgress(loan: LoanRecord): number {
  const total = Math.max(1, diffDaysYmd(loan.borrowedAt, loan.dueDate));
  const elapsed = Math.max(0, diffDaysYmd(loan.borrowedAt, todayYmd()));
  return Math.min(100, Math.max(12, Math.round((elapsed / total) * 100)));
}

export function MemberHomeView({
  activeMember,
  books,
  loans,
  quotes,
  quoteIndex,
  onNextQuote,
  onNavigate,
  onBrowseCategory,
  onSelectBook,
  onBorrowBook,
  onReturnLoan,
  onExtendLoan,
}: MemberHomeViewProps) {
  const [busyLoanId, setBusyLoanId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNote, setSpeechNote] = useState<string | null>(null);

  const myLoans = activeMember
    ? loans.filter((l) => l.memberId === activeMember.id)
    : loans;
  const myActiveLoans = myLoans
    .filter((l) => l.status === 'Dipinjam')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const spiritualBooks = books.filter(
    (b) => b.category === 'Perjalanan Spiritual'
  );
  const featuredBook =
    spiritualBooks.find((b) => b.id === 'bk-bumi-tereliye') ??
    spiritualBooks[0] ??
    books[0] ??
    null;

  const curatedBooks = [
    spiritualBooks.find((b) => b.id === 'bk-komet-tereliye') ?? spiritualBooks[1],
    books.find((b) => b.category === 'Romantis'),
    books.find((b) => b.category === 'Fiksi' && b.id !== featuredBook?.id),
  ].filter((b): b is Book => Boolean(b));

  const activeQuote =
    quotes.length > 0 ? quotes[quoteIndex % quotes.length] : null;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeechNote(null);
  }, [activeQuote?.id]);

  const toggleQuoteAudio = () => {
    if (!activeQuote) return;
    setSpeechNote(null);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNote('Peramban Anda belum mendukung pemutar suara kutipan.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${activeQuote.text}. Oleh ${activeQuote.author}.`
    );
    utterance.lang = 'id-ID';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleAction = async (
    loanId: string,
    action: (id: string) => Promise<void>
  ) => {
    setBusyLoanId(loanId);
    try {
      await action(loanId);
    } finally {
      setBusyLoanId(null);
    }
  };

  const discoverTiles: {
    label: string;
    category: BookCategory;
    count: number;
    icon: typeof BookOpen;
  }[] = [
    {
      label: 'Fiksi',
      category: 'Fiksi',
      count: books.filter((b) => b.category === 'Fiksi').length,
      icon: BookOpen,
    },
    {
      label: 'Romantis',
      category: 'Romantis',
      count: books.filter((b) => b.category === 'Romantis').length,
      icon: Heart,
    },
    {
      label: 'Ilmiah',
      category: 'Ilmiah',
      count: books.filter((b) => b.category === 'Ilmiah').length,
      icon: FlaskConical,
    },
    {
      label: 'Spiritual',
      category: 'Perjalanan Spiritual',
      count: spiritualBooks.length,
      icon: Compass,
    },
  ];

  const curatedThemes = [
    {
      bg: 'from-[#8C5B65] via-[#68455A] to-[#3B2635]',
      accent: 'text-[#F8D8C8]',
      svg: (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="absolute inset-0 w-full h-full opacity-45"
          preserveAspectRatio="none"
        >
          <circle cx="176" cy="48" r="24" fill="#F6C8A0" opacity="0.65" />
          <path d="M0,110 Q60,82 120,104 T240,94 L240,160 L0,160 Z" fill="#2A1A24" opacity="0.55" />
          <path d="M0,126 Q90,114 160,130 T240,122 L240,160 L0,160 Z" fill="#1D1119" opacity="0.65" />
        </svg>
      ),
    },
    {
      bg: 'from-[#4B6B4F] via-[#3A5A40] to-[#213626]',
      accent: 'text-[#E3EED4]',
      svg: (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="absolute inset-0 w-full h-full opacity-45"
          preserveAspectRatio="none"
        >
          <circle cx="62" cy="44" r="20" fill="#FDE6A8" opacity="0.55" />
          <path d="M0,115 Q70,75 140,108 T240,92 L240,160 L0,160 Z" fill="#182B1D" opacity="0.6" />
          <circle cx="195" cy="122" r="28" fill="#5D8760" opacity="0.4" />
        </svg>
      ),
    },
    {
      bg: 'from-[#364F6B] via-[#283E56] to-[#172536]',
      accent: 'text-[#D6E4F0]',
      svg: (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="absolute inset-0 w-full h-full opacity-50"
          preserveAspectRatio="none"
        >
          <circle cx="190" cy="42" r="16" fill="#F4E4C1" opacity="0.7" />
          <path d="M0,118 Q65,92 130,116 T240,106 L240,160 L0,160 Z" fill="#0F1B29" opacity="0.7" />
          <path d="M150,112 L162,60 L170,60 L178,112 Z" fill="#F4E4C1" opacity="0.35" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      {/* 1. Readwell-style Featured Story Burgundy Hero */}
      <section className="relative bg-gradient-to-br from-[#681A28] via-[#5E1724] to-[#3B0C15] text-[#FAF5F0] rounded-3xl p-6 sm:p-8 lg:p-10 overflow-hidden shadow-[0_20px_50px_-24px_rgba(94,23,36,0.45)]">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#F3D8C0]">
              <span>Cerita Pilihan</span>
              <span aria-hidden="true">·</span>
              <span>
                Halo, {activeMember?.name ?? 'Sahabat Pustaka'} ({activeMember?.memberCode ?? 'Anggota'})
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.1] text-[#FFFDFB] text-balance">
              {featuredBook ? featuredBook.title : 'Memayu Hayuning Diri'}
            </h1>

            <p className="text-sm sm:text-base text-[#EFE2D9] leading-relaxed max-w-xl">
              {featuredBook
                ? featuredBook.synopsis
                : 'Kisah perjalanan batin dan ketenangan jiwa dari koleksi unggulan Pustaka Nusa — bebas denda untuk semua anggota.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {featuredBook && (
                <button
                  type="button"
                  onClick={() => onSelectBook(featuredBook)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#5E1724] bg-[#FAF5F0] hover:bg-white rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Baca Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FAF5F0] bg-white/10 hover:bg-white/20 border border-white/20 rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                <Bot className="w-4 h-4" />
                <span>Tanya Pustaka AI</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('comparison')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F3D8C0] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Bandingkan Beranda</span>
              </button>
            </div>
          </div>

          {/* Open Illuminated Book Artwork matching Readwell Hero */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 320 220"
              className="w-full max-w-[300px] h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)]"
            >
              {/* Floating autumn leaves */}
              <path
                d="M66,34 C72,22 82,22 86,32 C78,38 72,42 66,34 Z"
                fill="#D87D4A"
                opacity="0.9"
              />
              <path
                d="M254,158 C264,148 274,152 272,164 C264,168 256,164 254,158 Z"
                fill="#C96A3A"
                opacity="0.85"
              />
              {/* Hardcover dark burgundy base */}
              <path
                d="M42,88 L154,132 L274,78 L274,162 L154,198 L42,150 Z"
                fill="#440E18"
                stroke="#8E3846"
                strokeWidth="1.5"
              />
              {/* Gold ribbon bookmark */}
              <path
                d="M148,144 L164,144 L162,208 L154,198 L146,208 Z"
                fill="#E0AE56"
              />
              {/* Left open pages */}
              <path
                d="M52,72 Q108,58 154,122 L154,174 Q102,130 52,140 Z"
                fill="#FAF2E6"
                stroke="#DCCBBE"
                strokeWidth="1"
              />
              {/* Right open pages */}
              <path
                d="M154,122 Q204,48 264,62 L264,132 Q208,124 154,174 Z"
                fill="#FFFDF9"
                stroke="#DCCBBE"
                strokeWidth="1"
              />
              {/* Page curve shadows */}
              <path
                d="M154,122 Q186,62 246,72"
                fill="none"
                stroke="#E8D8C8"
                strokeWidth="1.5"
              />
              <path
                d="M154,134 Q188,80 248,88"
                fill="none"
                stroke="#EFE3D6"
                strokeWidth="1.2"
              />
              {/* Botanical illustration inside right page */}
              <circle cx="212" cy="96" r="14" fill="#EBD8C3" opacity="0.6" />
              <path
                d="M182,118 Q212,102 242,114"
                fill="none"
                stroke="#8B6F5C"
                strokeWidth="1.5"
              />
              <path
                d="M206,110 L206,94 M200,98 Q206,86 212,98"
                fill="none"
                stroke="#7A5E4B"
                strokeWidth="1.5"
              />
              {/* Gold embossed leaf on left cover */}
              <path
                d="M84,158 Q96,144 112,150 Q100,164 84,158 Z"
                fill="#D4A253"
                opacity="0.85"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* 2. Discover Books 4-Tile Strip (Readwell style) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold text-[#241418]">
            Jelajahi Koleksi
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#5E1724] hover:text-[#49101B] whitespace-nowrap shrink-0"
          >
            <span>Lihat Semua ({books.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {discoverTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.category}
                type="button"
                onClick={() => onBrowseCategory(tile.category)}
                className="bg-[#F4EAE1] hover:bg-[#ECDCCF] border border-[#E8DDD3] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FFFDFB] border border-[#E8DDD3] flex items-center justify-center text-[#5E1724]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#241418]">
                    {tile.label}
                  </p>
                  <p className="text-[11px] text-[#6E585C] tabular-nums">
                    {tile.count} judul
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick secondary chips for Komik/Donghua/Manga & Jurnal Kesehatan */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => onBrowseCategory('Komik, Donghua & Manga')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#5E1724] bg-[#FFFDFB] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] transition-colors whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              Komik, Donghua &amp; Manga (
              {books.filter((b) => b.category === 'Komik, Donghua & Manga').length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => onBrowseCategory('Jurnal Kesehatan')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#5E1724] bg-[#FFFDFB] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              Jurnal Kesehatan (
              {books.filter((b) => b.category === 'Jurnal Kesehatan').length})
            </span>
          </button>
        </div>
      </section>

      {/* 3. Curated for You — 3 Atmospheric Illustrated Book Cards */}
      {curatedBooks.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#241418]">
              Pilihan Untukmu
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5E1724] hover:text-[#49101B] whitespace-nowrap shrink-0"
            >
              <span>Jelajah Katalog</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {curatedBooks.map((book, idx) => {
              const theme = curatedThemes[idx % curatedThemes.length];
              return (
                <article
                  key={book.id}
                  className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className={`relative h-44 w-full text-left bg-gradient-to-br ${theme.bg} p-5 flex flex-col justify-between overflow-hidden`}
                  >
                    {theme.svg}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />

                    <span className={`relative z-10 text-[11px] font-medium ${theme.accent}`}>
                      {book.category} · {book.year}
                    </span>

                    <div className="relative z-10 space-y-1">
                      <h3 className="font-serif text-2xl font-semibold text-white leading-tight line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-white/85 truncate">{book.author}</p>
                    </div>
                  </button>

                  <div className="p-4 flex items-center justify-between gap-3">
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        book.availableCopies > 0
                          ? 'text-[#15803D]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {book.availableCopies > 0
                        ? `Tersedia ${book.availableCopies} eksemplar`
                        : 'Dipinjam semua'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="px-2.5 py-1.5 text-xs font-medium text-[#6E585C] hover:text-[#241418]"
                      >
                        Sinopsis
                      </button>
                      <button
                        type="button"
                        disabled={book.availableCopies <= 0}
                        onClick={() => onBorrowBook(book)}
                        className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-40 whitespace-nowrap"
                      >
                        Pinjam
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Split Row: Continue Reading (Pinjaman Aktif) + Listen Now (Quote Harian Audio) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Continue Reading */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#241418]">
              Lanjutkan Membaca
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('loans')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5E1724] hover:text-[#49101B] whitespace-nowrap shrink-0"
            >
              <span>Pinjaman ({myActiveLoans.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {myActiveLoans.length === 0 ? (
            <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-7 text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 text-[#15803D] mx-auto" />
              <p className="text-sm font-semibold text-[#241418]">
                Belum ada buku yang sedang dipinjam
              </p>
              <p className="text-xs text-[#6E585C]">
                Pilih bacaan dari rak pilihan atau minta saran Pustaka AI. Peminjaman gratis tanpa denda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myActiveLoans.slice(0, 3).map((loan) => {
                const matchedBook = books.find((b) => b.id === loan.bookId);
                const progress = computeLoanProgress(loan);
                const overdue = getDaysOverdue(loan);
                const isBusy = busyLoanId === loan.id;

                return (
                  <div
                    key={loan.id}
                    className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <BookCoverThumb
                          title={loan.bookTitle}
                          author={matchedBook?.author ?? 'Pustaka Nusa'}
                          callNumber={matchedBook?.callNumber ?? loan.loanCode}
                          tone={matchedBook?.coverTone ?? 'teal'}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-sm font-semibold text-[#241418] truncate">
                            {loan.bookTitle}
                          </p>
                          <p
                            className={`text-xs tabular-nums ${
                              overdue > 0 ? 'text-[#B45309] font-medium' : 'text-[#6E585C]'
                            }`}
                          >
                            {overdue > 0
                              ? `Melewati batas ${overdue} hari (tanpa denda)`
                              : `Batas kembali ${formatDateId(loan.dueDate)}`}
                          </p>
                          <div className="flex items-center gap-2.5 pt-0.5">
                            <div className="flex-1 h-1.5 bg-[#F0E5DA] rounded-full overflow-hidden">
                              <div
                                style={{ width: `${progress}%` }}
                                className="h-full bg-[#5E1724] rounded-full"
                              />
                            </div>
                            <span className="text-[11px] font-mono text-[#6E585C] tabular-nums">
                              {progress}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {matchedBook && (
                        <button
                          type="button"
                          onClick={() => onSelectBook(matchedBook)}
                          aria-label={`Buka detail ${loan.bookTitle}`}
                          className="w-9 h-9 rounded-full bg-[#5E1724] text-white flex items-center justify-center hover:bg-[#49101B] transition-colors shrink-0"
                        >
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        </button>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-[#F0E6DC] flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(loan.id, onExtendLoan)}
                        className="px-3 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] disabled:opacity-50 whitespace-nowrap"
                      >
                        Perpanjang +7 Hari
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(loan.id, onReturnLoan)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B] disabled:opacity-50 whitespace-nowrap"
                      >
                        {isBusy ? 'Proses...' : 'Kembalikan'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Listen Now — Quote Harian Audio & Waveform Card */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#241418]">
              Dengarkan Sekarang
            </h2>
            <button
              type="button"
              onClick={onNextQuote}
              disabled={quotes.length <= 1}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E1724] hover:text-[#49101B] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Kutipan Lainnya</span>
            </button>
          </div>

          {activeQuote ? (
            <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#5E1724] to-[#2C1419] text-[#FAF5F0] flex items-center justify-center shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#241418] truncate">
                      {activeQuote.source || 'Refleksi Harian'}
                    </p>
                    <p className="text-xs text-[#6E585C] truncate">
                      Quote Harian · {activeQuote.author}
                    </p>
                  </div>
                </div>

                {/* Audio Waveform + Play Button matching Readwell */}
                <div className="flex items-center gap-3 shrink-0">
                  <div aria-hidden="true" className="hidden sm:flex items-center gap-0.5 h-7">
                    {WAVE_BARS.map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${
                            isSpeaking ? Math.max(25, (h + ((i * 19) % 40)) % 96) : h
                          }%`,
                        }}
                        className={`w-[3px] rounded-full transition-all duration-150 ${
                          isSpeaking ? 'bg-[#5E1724]' : 'bg-[#D3C1B5]'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={toggleQuoteAudio}
                    aria-label={isSpeaking ? 'Hentikan suara kutipan' : 'Putar suara kutipan'}
                    className="w-10 h-10 rounded-full bg-[#5E1724] text-white flex items-center justify-center hover:bg-[#49101B] transition-colors shrink-0"
                  >
                    {isSpeaking ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                </div>
              </div>

              <blockquote className="font-serif italic text-xl text-[#241418] leading-relaxed pt-2 border-t border-[#F0E6DC]">
                “{activeQuote.text}”
              </blockquote>

              {speechNote && (
                <p className="text-xs text-[#B45309]">{speechNote}</p>
              )}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
