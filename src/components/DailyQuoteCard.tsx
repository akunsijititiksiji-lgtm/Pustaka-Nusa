import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Pause, Play, Plus, Quote, RefreshCw, Trash2, X } from 'lucide-react';
import type { DailyQuote, UserRole } from '../types/library.ts';
import type { QuotePayload } from '../api/libraryApi.ts';
import { formatDateId, todayYmd } from '../api/libraryApi.ts';

interface DailyQuoteCardProps {
  quotes: DailyQuote[];
  activeIndex: number;
  role: UserRole;
  onNextQuote: () => void;
  onCreateQuote?: (payload: QuotePayload) => Promise<void>;
  onDeleteQuote?: (quoteId: string) => Promise<void>;
}

const WAVE_HEIGHTS = [35, 62, 48, 85, 54, 92, 68, 42, 78, 56, 88, 45, 70, 52, 64, 38];

export function DailyQuoteCard({
  quotes,
  activeIndex,
  role,
  onNextQuote,
  onCreateQuote,
  onDeleteQuote,
}: DailyQuoteCardProps) {
  const [manageOpen, setManageOpen] = useState(false);
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [source, setSource] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeQuote =
    quotes.length > 0 ? quotes[activeIndex % quotes.length] : null;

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
  }, [activeQuote?.id]);

  const toggleSpeak = () => {
    if (!activeQuote) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Peramban Anda belum mendukung pemutar suara kutipan.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${activeQuote.text}. Kutipan dari ${activeQuote.author}.`
    );
    utterance.lang = 'id-ID';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onCreateQuote) return;
    setError(null);
    if (!text.trim() || !author.trim()) {
      setError('Isi kutipan dan nama tokoh wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateQuote({
        text: text.trim(),
        author: author.trim(),
        source: source.trim() || 'Koleksi Pustaka Nusa',
      });
      setText('');
      setAuthor('');
      setSource('');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Gagal menambahkan kutipan.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!onDeleteQuote) return;
    setError(null);
    try {
      await onDeleteQuote(id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus kutipan.');
    }
  };

  return (
    <section className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#5E1724]">
          <Quote className="w-4 h-4 shrink-0" />
          <span>Quote Harian · {formatDateId(todayYmd())}</span>
        </div>

        <div className="flex items-center gap-2">
          {activeQuote && (
            <button
              type="button"
              onClick={toggleSpeak}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E1724] bg-[#F4EAE1] border border-[#E8DDD3] rounded-lg hover:bg-[#ECDCCF] transition-colors whitespace-nowrap shrink-0"
            >
              {isSpeaking ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Hentikan Suara</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Dengarkan</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onNextQuote}
            disabled={quotes.length <= 1}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Kutipan Lainnya</span>
          </button>

          {role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                setManageOpen((prev) => !prev);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E1724] bg-white border border-[#5E1724]/30 rounded-lg hover:bg-[#F4EAE1]/60 transition-colors whitespace-nowrap shrink-0"
            >
              {manageOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Tutup Kelola</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Kelola Quote</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {activeQuote ? (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-4xl">
            <blockquote className="font-serif italic text-xl sm:text-2xl text-[#241418] leading-relaxed">
              “{activeQuote.text}”
            </blockquote>
            <p className="text-xs text-[#6E585C]">
              — <span className="font-medium text-[#241418]">{activeQuote.author}</span>
              {activeQuote.source ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{activeQuote.source}</span>
                </>
              ) : null}
            </p>
          </div>

          {/* Subtle waveform indicator matching Readwell Listen Now */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-1 h-8 px-3 rounded-xl bg-[#FAF5F0] border border-[#E8DDD3] shrink-0"
          >
            {WAVE_HEIGHTS.map((h, i) => (
              <span
                key={i}
                style={{ height: `${isSpeaking ? Math.max(25, (h + ((i * 17) % 35)) % 95) : h}%` }}
                className={`w-1 rounded-full transition-all duration-200 ${
                  isSpeaking ? 'bg-[#5E1724]' : 'bg-[#C8B2A6]'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-[#6E585C]">
          Belum ada kutipan harian yang tersimpan.
        </p>
      )}

      {role === 'admin' && manageOpen && (
        <div className="pt-4 border-t border-[#E8DDD3] space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <input
                type="text"
                required
                maxLength={360}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tulis kutipan inspiratif baru..."
                className="w-full px-3 py-2 text-xs bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
              />
            </div>
            <div className="sm:col-span-3">
              <input
                type="text"
                required
                maxLength={100}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Penulis / Tokoh"
                className="w-full px-3 py-2 text-xs bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <input
                type="text"
                maxLength={120}
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Judul buku"
                className="w-full min-w-0 px-3 py-2 text-xs bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-3 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {submitting ? '...' : 'Simpan'}
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#E8DDD3] border border-[#E8DDD3] rounded-lg max-h-48 overflow-y-auto">
            {quotes.map((q) => (
              <div
                key={q.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="text-[#241418] truncate">“{q.text}”</p>
                  <p className="text-[#6E585C] mt-0.5">
                    {q.author} · {q.source}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={quotes.length <= 1}
                  onClick={() => handleDelete(q.id)}
                  aria-label="Hapus kutipan"
                  className="p-1.5 text-[#6E585C] hover:text-[#991B1B] disabled:opacity-30 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
