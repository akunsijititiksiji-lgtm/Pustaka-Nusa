import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  BookOpen,
  Bot,
  Loader2,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import type {
  AiChatHistoryItem,
  Book,
  Member,
  UserRole,
} from '../types/library.ts';
import { libraryApi } from '../api/libraryApi.ts';
import { BookCoverThumb } from './BookCoverThumb.tsx';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedBooks?: Book[];
}

interface LibraryAiAssistantProps {
  role: UserRole;
  authToken: string;
  activeMember: Member | null;
  onSelectBook: (book: Book) => void;
  onBorrowBook: (book: Book) => void;
}

const STARTER_PROMPTS = [
  'Rekomendasikan buku perjalanan spiritual seperti Komet dan Bumi yang tersedia.',
  'Saya ingin membaca novel romantis Indonesia yang masih ada di rak.',
  'Carikan komik, donghua, atau manga populer yang bisa saya pinjam sekarang.',
  'Apa saja jurnal kesehatan tentang gizi dan kesehatan jiwa di perpustakaan?',
  'Tolong pilihkan buku ilmiah dan novel fiksi terbaik untuk akhir pekan.',
];

export function LibraryAiAssistant({
  role,
  authToken,
  activeMember,
  onSelectBook,
  onBorrowBook,
}: LibraryAiAssistantProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        role === 'member' && activeMember
          ? `Halo ${activeMember.name}, saya Pustaka AI di Pustaka Nusa — Digitalisasi Anak Penghayat. Tanyakan apa saja tentang koleksi fiksi, buku ilmiah, jurnal kesehatan, novel romantis, komik, donghua, manga, hingga perjalanan spiritual untuk menemukan bacaan yang paling pas.`
          : 'Halo Pengelola Pustaka Nusa — Digitalisasi Anak Penghayat. Saya siap membantu mencarikan koleksi, merekomendasikan buku lintas kategori, atau meninjau ketersediaan rak bagi anggota.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;

    setError(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setInput('');
    setSending(true);

    try {
      const history: AiChatHistoryItem[] = nextTurns
        .filter((t) => t.id !== 'welcome')
        .slice(0, -1)
        .map((t) => ({ role: t.role, text: t.text }));

      const res = await libraryApi.askAssistant(
        {
          message: clean,
          history,
          role,
          memberId: role === 'member' ? activeMember?.id : undefined,
        },
        authToken
      );

      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          recommendedBooks: res.recommendedBooks,
        },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Pustaka AI sedang tidak dapat merespons. Silakan coba lagi.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setError(null);
    setTurns([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Percakapan baru dimulai. Silakan tanyakan rekomendasi buku, lokasi rak, atau topik bacaan yang sedang Anda cari.',
      },
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Chat Column */}
      <section className="lg:col-span-8 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden flex flex-col min-h-[600px] max-h-[760px]">
        <div className="px-5 py-4 border-b border-[#E8DDD3] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F4EAE1] border border-[#E8DDD3] flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-[#5E1724]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-semibold text-[#241418] truncate">
                Pustaka AI — Asisten Interaksi Anggota
              </h1>
              <p className="text-xs text-[#6E585C] truncate">
                Terhubung langsung dengan katalog Pustaka Nusa · Digitalisasi Anak Penghayat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6E585C] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] hover:text-[#241418] whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan</span>
          </button>
        </div>

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#FAF5F0]">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex gap-3 ${
                turn.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {turn.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-[#5E1724] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] space-y-3 ${
                  turn.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    turn.role === 'user'
                      ? 'bg-[#5E1724] text-white'
                      : 'bg-[#FFFDFB] border border-[#E8DDD3] text-[#241418]'
                  }`}
                >
                  {turn.text}
                </div>

                {turn.recommendedBooks && turn.recommendedBooks.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {turn.recommendedBooks.map((book) => (
                      <div
                        key={book.id}
                        className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-xl p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <BookCoverThumb
                            title={book.title}
                            author={book.author}
                            callNumber={book.callNumber}
                            tone={book.coverTone}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#6E585C] truncate">
                              {book.category} · {book.rack}
                            </p>
                            <button
                              type="button"
                              onClick={() => onSelectBook(book)}
                              className="text-left block w-full"
                            >
                              <p className="text-xs font-semibold text-[#241418] hover:text-[#5E1724] line-clamp-2">
                                {book.title}
                              </p>
                            </button>
                            <p className="text-[11px] text-[#6E585C] truncate">
                              {book.author}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#F0E6DC] flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-medium tabular-nums ${
                              book.availableCopies > 0
                                ? 'text-[#15803D]'
                                : 'text-[#B91C1C]'
                            }`}
                          >
                            {book.availableCopies > 0
                              ? `Tersedia ${book.availableCopies}`
                              : 'Habis'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectBook(book)}
                              className="px-2 py-1 text-[11px] font-medium text-[#6E585C] hover:text-[#241418]"
                            >
                              Detail
                            </button>
                            <button
                              type="button"
                              disabled={book.availableCopies <= 0}
                              onClick={() => onBorrowBook(book)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-40 whitespace-nowrap"
                            >
                              <BookOpen className="w-3 h-3" />
                              <span>Pinjam</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {turn.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-[#EADBD0] text-[#241418] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#5E1724] text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl inline-flex items-center gap-2 text-xs text-[#6E585C]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5E1724]" />
                <span>Pustaka AI sedang memeriksa koleksi katalog...</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mx-5 my-2 px-3.5 py-2.5 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 bg-[#FFFDFB] border-t border-[#E8DDD3] flex items-center gap-2.5"
        >
          <input
            type="text"
            maxLength={1000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanyakan rekomendasi buku, topik bacaan, atau lokasi rak..."
            className="flex-1 px-3.5 py-2.5 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#5E1724] rounded-xl hover:bg-[#49101B] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Kirim</span>
          </button>
        </form>
      </section>

      {/* Quick Prompts Side Panel */}
      <aside className="lg:col-span-4 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[#241418]">
            Pertanyaan Populer Anggota
          </h2>
          <p className="text-xs text-[#6E585C] mt-1">
            Klik salah satu pertanyaan di bawah untuk langsung berkonsultasi dengan Pustaka AI.
          </p>
        </div>

        <div className="space-y-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => void sendMessage(prompt)}
              className="w-full text-left px-3.5 py-2.5 text-xs text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl hover:bg-[#F4EAE1] hover:border-[#D5C3B5] transition-colors leading-relaxed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8DDD3] text-xs text-[#6E585C] space-y-1">
          <p className="font-medium text-[#241418]">Cakupan Pengetahuan AI</p>
          <p>
            Pustaka AI membaca seluruh kategori katalog termasuk Fiksi, Ilmiah, Jurnal Kesehatan, Romantis, Komik/Donghua/Manga, dan Perjalanan Spiritual serta memperhitungkan stok rak terkini.
          </p>
        </div>
      </aside>
    </div>
  );
}

