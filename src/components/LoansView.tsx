import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
} from 'lucide-react';
import type { LoanRecord, UserRole } from '../types/library.ts';
import { formatDateId, getDaysOverdue } from '../api/libraryApi.ts';

interface LoansViewProps {
  loans: LoanRecord[];
  role: UserRole;
  activeMemberId: string | null;
  onOpenNewLoan: () => void;
  onReturnLoan: (loanId: string) => Promise<void>;
  onExtendLoan: (loanId: string) => Promise<void>;
}

type LoanFilter = 'Semua' | 'Dipinjam' | 'Lewat Waktu' | 'Dikembalikan';

export function LoansView({
  loans,
  role,
  activeMemberId,
  onOpenNewLoan,
  onReturnLoan,
  onExtendLoan,
}: LoansViewProps) {
  const [filter, setFilter] = useState<LoanFilter>('Semua');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const scopedLoans = useMemo(() => {
    if (role === 'member' && activeMemberId) {
      return loans.filter((l) => l.memberId === activeMemberId);
    }
    return loans;
  }, [loans, role, activeMemberId]);

  const counts = useMemo(() => {
    const active = scopedLoans.filter((l) => l.status === 'Dipinjam');
    const overdue = active.filter((l) => getDaysOverdue(l) > 0);
    const returned = scopedLoans.filter((l) => l.status === 'Dikembalikan');
    return {
      all: scopedLoans.length,
      active: active.length,
      overdue: overdue.length,
      returned: returned.length,
    };
  }, [scopedLoans]);

  const filteredLoans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedLoans.filter((loan) => {
      const overdueDays = getDaysOverdue(loan);
      if (filter === 'Dipinjam' && loan.status !== 'Dipinjam') return false;
      if (
        filter === 'Lewat Waktu' &&
        !(loan.status === 'Dipinjam' && overdueDays > 0)
      ) {
        return false;
      }
      if (filter === 'Dikembalikan' && loan.status !== 'Dikembalikan') return false;

      if (!q) return true;
      return (
        loan.loanCode.toLowerCase().includes(q) ||
        loan.bookTitle.toLowerCase().includes(q) ||
        loan.memberName.toLowerCase().includes(q)
      );
    });
  }, [scopedLoans, filter, query]);

  const handleAction = async (
    loanId: string,
    action: (id: string) => Promise<void>
  ) => {
    setBusyId(loanId);
    try {
      await action(loanId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Strip (No Fines) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#6E585C]">Sedang Dipinjam</p>
          <p className="text-xl font-semibold text-[#241418] tabular-nums mt-1">
            {counts.active} buku
          </p>
        </div>
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#6E585C]">
            Melewati Batas Kembali
          </p>
          <p
            className={`text-xl font-semibold tabular-nums mt-1 ${
              counts.overdue > 0 ? 'text-[#B45309]' : 'text-[#241418]'
            }`}
          >
            {counts.overdue} buku
          </p>
        </div>
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#6E585C]">
            Selesai Dikembalikan
          </p>
          <p className="text-xl font-semibold text-[#15803D] tabular-nums mt-1">
            {counts.returned} transaksi
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['Semua', counts.all],
              ['Dipinjam', counts.active],
              ['Lewat Waktu', counts.overdue],
              ['Dikembalikan', counts.returned],
            ] as [LoanFilter, number][]
          ).map(([label, count]) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilter(label)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filter === label
                  ? 'bg-[#5E1724] text-white border-[#5E1724]'
                  : 'bg-[#FAF5F0] text-[#6E585C] border-[#E8DDD3] hover:bg-[#F4EAE1] hover:text-[#241418]'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6E585C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                role === 'member'
                  ? 'Cari kode atau judul buku...'
                  : 'Cari kode, buku, atau peminjam...'
              }
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenNewLoan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {role === 'member' ? 'Pinjam Buku' : 'Catat Peminjaman'}
            </span>
          </button>
        </div>
      </div>

      {/* Loans Table */}
      {filteredLoans.length === 0 ? (
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-[#241418]">
            Tidak ada catatan peminjaman ditemukan
          </p>
          <p className="text-sm text-[#6E585C] mt-1">
            {role === 'member'
              ? 'Anda dapat meminjam buku dari katalog atau mengubah filter status.'
              : 'Catat peminjaman baru atau ubah filter status transaksi.'}
          </p>
        </div>
      ) : (
        <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8DDD3] bg-[#FAF5F0] text-xs font-semibold text-[#6E585C]">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Judul Buku</th>
                  {role === 'admin' && <th className="py-3 px-4">Peminjam</th>}
                  <th className="py-3 px-4">Tgl Pinjam</th>
                  <th className="py-3 px-4">Batas Kembali</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD3] text-sm">
                {filteredLoans.map((loan) => {
                  const overdueDays = getDaysOverdue(loan);
                  const isBusy = busyId === loan.id;

                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-[#FAF5F0]/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[#4A383E] whitespace-nowrap">
                        {loan.loanCode}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#241418] max-w-[260px] truncate">
                          {loan.bookTitle}
                        </p>
                        {loan.notes && (
                          <p className="text-xs text-[#6E585C] max-w-[260px] truncate">
                            {loan.notes}
                          </p>
                        )}
                      </td>
                      {role === 'admin' && (
                        <td className="py-3 px-4 text-xs font-medium text-[#4A383E] whitespace-nowrap">
                          {loan.memberName}
                        </td>
                      )}
                      <td className="py-3 px-4 text-xs text-[#6E585C] tabular-nums whitespace-nowrap">
                        {formatDateId(loan.borrowedAt)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#6E585C] tabular-nums whitespace-nowrap">
                        {formatDateId(loan.dueDate)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {loan.status === 'Dikembalikan' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              Dikembalikan ({formatDateId(loan.returnedAt)})
                            </span>
                          </span>
                        ) : overdueDays > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              Perlu dikembalikan (+{overdueDays} hari)
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E1724]">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>Sedang dipinjam</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {loan.status === 'Dipinjam' ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(loan.id, onExtendLoan)}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] disabled:opacity-50 transition-colors"
                            >
                              +7 Hari
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(loan.id, onReturnLoan)}
                              className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B] disabled:opacity-50 transition-colors"
                            >
                              {isBusy ? 'Proses...' : 'Kembalikan'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#9D8780]">Selesai</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
