import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { Book, LoanRecord, UserRole } from '../types/library.ts';
import { BookCoverThumb } from './BookCoverThumb.tsx';
import { formatDateId } from '../api/libraryApi.ts';

interface BookDetailDrawerProps {
  book: Book | null;
  loans: LoanRecord[];
  role: UserRole;
  onClose: () => void;
  onEdit: (book: Book) => void;
  onBorrow: (book: Book) => void;
  onDelete: (bookId: string) => Promise<void>;
}

export function BookDetailDrawer({
  book,
  loans,
  role,
  onClose,
  onEdit,
  onBorrow,
  onDelete,
}: BookDetailDrawerProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!book) return null;

  const activeLoans = loans.filter(
    (l) => l.bookId === book.id && l.status === 'Dipinjam'
  );
  const pastLoans = loans.filter(
    (l) => l.bookId === book.id && l.status === 'Dikembalikan'
  );

  const handleConfirmDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await onDelete(book.id);
      setConfirmDelete(false);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus buku.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#241418]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-book-title"
    >
      <div className="w-full max-w-lg bg-[#FFFDFB] h-full border-l border-[#E8DDD3] shadow-xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DDD3]">
          <span className="text-xs font-medium text-[#6E585C]">
            Detail Koleksi · {book.rack}
          </span>
          <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              setError(null);
              onClose();
            }}
            aria-label="Tutup panel detail buku"
            className="p-2 text-[#6E585C] hover:text-[#241418] hover:bg-[#FAF5F0] rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="flex gap-5 items-start">
            <BookCoverThumb
              title={book.title}
              author={book.author}
              callNumber={book.callNumber}
              tone={book.coverTone}
              size="lg"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs text-[#6E585C]">
                {book.category} · {book.year}
              </p>
              <h2
                id="drawer-book-title"
                className="font-serif text-2xl font-semibold text-[#241418] leading-snug"
              >
                {book.title}
              </h2>
              <p className="text-sm font-medium text-[#4A383E]">{book.author}</p>
              <p className="text-xs text-[#6E585C]">{book.publisher}</p>

              <div className="pt-2 flex items-center gap-2">
                {book.availableCopies > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      Tersedia {book.availableCopies} dari {book.totalCopies} eksemplar
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      Stok habis (0/{book.totalCopies} tersedia)
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E8DDD3] text-sm">
            <div>
              <p className="text-xs text-[#6E585C]">ISBN</p>
              <p className="font-mono text-[#241418] mt-0.5">{book.isbn}</p>
            </div>
            <div>
              <p className="text-xs text-[#6E585C]">Nomor Panggil</p>
              <p className="font-mono text-[#241418] mt-0.5">{book.callNumber}</p>
            </div>
            <div>
              <p className="text-xs text-[#6E585C]">Lokasi Rak</p>
              <p className="text-[#241418] font-medium mt-0.5">{book.rack}</p>
            </div>
            <div>
              <p className="text-xs text-[#6E585C]">Tanggal Input</p>
              <p className="text-[#241418] tabular-nums mt-0.5">
                {formatDateId(book.createdAt)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#4A383E] mb-1.5">
              Sinopsis
            </h3>
            <p className="text-sm text-[#6E585C] leading-relaxed">
              {book.synopsis || 'Belum ada sinopsis untuk koleksi ini.'}
            </p>
          </div>

          {role === 'admin' && (
            <>
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-[#4A383E]">
                  Peminjam Aktif ({activeLoans.length})
                </h3>
                {activeLoans.length === 0 ? (
                  <p className="text-xs text-[#6E585C]">
                    Seluruh eksemplar berada di rak saat ini.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E8DDD3] border border-[#E8DDD3] rounded-lg">
                    {activeLoans.map((loan) => (
                      <div
                        key={loan.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#241418] truncate">
                            {loan.memberName}
                          </p>
                          <p className="text-[#6E585C] font-mono">{loan.loanCode}</p>
                        </div>
                        <span className="text-[#6E585C] tabular-nums whitespace-nowrap">
                          Jatuh tempo {formatDateId(loan.dueDate)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pastLoans.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#4A383E]">
                    Riwayat Sirkulasi Terakhir
                  </h3>
                  <div className="divide-y divide-[#E8DDD3] border border-[#E8DDD3] rounded-lg">
                    {pastLoans.slice(0, 3).map((loan) => (
                      <div
                        key={loan.id}
                        className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs text-[#6E585C]"
                      >
                        <span className="truncate">{loan.memberName}</span>
                        <span className="tabular-nums whitespace-nowrap">
                          Kembali {formatDateId(loan.returnedAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E8DDD3] bg-[#FAF5F0] space-y-3">
          {role === 'admin' && confirmDelete ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#991B1B]">
                Hapus buku ini secara permanen?
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#241418] bg-white border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] whitespace-nowrap"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-[#B91C1C] rounded-lg hover:bg-[#991B1B] disabled:opacity-50 whitespace-nowrap"
                >
                  {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              {role === 'admin' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(book)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#241418] bg-white border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#991B1B] bg-white border border-[#E8DDD3] rounded-lg hover:bg-[#FEF2F2] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs text-[#6E585C]">
                  Pinjam gratis tanpa biaya denda
                </span>
              )}

              <button
                type="button"
                disabled={book.availableCopies <= 0}
                onClick={() => onBorrow(book)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{role === 'member' ? 'Pinjam Sekarang' : 'Pinjam Buku'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
