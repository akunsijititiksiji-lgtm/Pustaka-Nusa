import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Book, Member, UserRole } from '../types/library.ts';
import {
  addDaysFromTodayYmd,
  todayYmd,
  type LoanPayload,
} from '../api/libraryApi.ts';

interface LoanModalProps {
  isOpen: boolean;
  role: UserRole;
  activeMember: Member | null;
  books: Book[];
  members: Member[];
  preselectedBookId?: string | null;
  onClose: () => void;
  onSubmit: (payload: LoanPayload) => Promise<void>;
}

export function LoanModal({
  isOpen,
  role,
  activeMember,
  books,
  members,
  preselectedBookId,
  onClose,
  onSubmit,
}: LoanModalProps) {
  const availableBooks = books.filter((b) => b.availableCopies > 0);
  const activeMembers = members.filter((m) => m.status === 'Aktif');

  const [bookId, setBookId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [dueDate, setDueDate] = useState(addDaysFromTodayYmd(7));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    const defaultBook =
      (preselectedBookId &&
        availableBooks.find((b) => b.id === preselectedBookId)?.id) ||
      availableBooks[0]?.id ||
      '';
    setBookId(defaultBook);
    if (role === 'member' && activeMember) {
      setMemberId(activeMember.id);
    } else {
      setMemberId(activeMembers[0]?.id || '');
    }
    setDueDate(addDaysFromTodayYmd(7));
    setNotes('');
  }, [isOpen, preselectedBookId, books, members, role, activeMember]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const targetMemberId =
      role === 'member' && activeMember ? activeMember.id : memberId;
    if (!bookId || !targetMemberId) {
      setError('Pilih buku yang tersedia dan anggota aktif terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        bookId,
        memberId: targetMemberId,
        dueDate,
        notes: notes.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Gagal mencatat peminjaman buku.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241418]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loan-modal-title"
    >
      <div className="w-full max-w-lg bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DDD3]">
          <div>
            <h2
              id="loan-modal-title"
              className="text-lg font-semibold text-[#241418]"
            >
              {role === 'member' ? 'Pinjam Buku' : 'Catat Peminjaman Baru'}
            </h2>
            <p className="text-xs text-[#6E585C] mt-0.5">
              Peminjaman bebas denda keterlambatan · stok otomatis diperbarui.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir peminjaman"
            className="p-2 text-[#6E585C] hover:text-[#241418] hover:bg-[#FAF5F0] rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
            >
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              Pilih Buku ({availableBooks.length} judul tersedia)
            </label>
            <select
              required
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            >
              {availableBooks.length === 0 ? (
                <option value="">Tidak ada buku tersedia</option>
              ) : (
                availableBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} (Sisa {b.availableCopies})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              {role === 'member'
                ? 'Akun Peminjam'
                : `Anggota Peminjam (${activeMembers.length} anggota aktif)`}
            </label>
            {role === 'member' && activeMember ? (
              <div className="px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418]">
                {activeMember.name} ·{' '}
                <span className="font-mono text-xs text-[#6E585C]">
                  {activeMember.memberCode}
                </span>
              </div>
            ) : (
              <select
                required
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
              >
                {activeMembers.length === 0 ? (
                  <option value="">Belum ada anggota aktif</option>
                ) : (
                  activeMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.memberCode})
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#241418]">
                Tanggal Rencana Kembali
              </label>
              <div className="flex items-center gap-1.5">
                {[7, 14, 21].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDueDate(addDaysFromTodayYmd(days))}
                    className="px-2 py-0.5 text-[11px] font-medium text-[#5E1724] bg-[#F4EAE1] hover:bg-[#ECDCCF] rounded transition-colors whitespace-nowrap"
                  >
                    +{days} Hari
                  </button>
                ))}
              </div>
            </div>
            <input
              type="date"
              required
              min={todayYmd()}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bacaan akhir pekan atau referensi studi"
              className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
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
              disabled={
                submitting ||
                availableBooks.length === 0 ||
                (role === 'admin' ? activeMembers.length === 0 : !activeMember)
              }
              className="px-4 py-2 text-sm font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {submitting ? 'Memproses...' : 'Konfirmasi Pinjaman'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
