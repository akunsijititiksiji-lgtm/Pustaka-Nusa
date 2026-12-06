import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Slash,
  Trash2,
  X,
} from 'lucide-react';
import type { LoanRecord, Member, MemberStatus } from '../types/library.ts';
import { formatDateId } from '../api/libraryApi.ts';

interface MembersViewProps {
  members: Member[];
  loans: LoanRecord[];
  onOpenNewMember: () => void;
  onEditMember: (member: Member) => void;
  onDeleteMember: (memberId: string) => Promise<void>;
}

type StatusFilter = 'Semua' | MemberStatus;

export function MembersView({
  members,
  loans,
  onOpenNewMember,
  onEditMember,
  onDeleteMember,
}: MembersViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== 'Semua' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
      );
    });
  }, [members, query, statusFilter]);

  const activeLoanCountByMember = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loan of loans) {
      if (loan.status === 'Dipinjam') {
        counts.set(loan.memberId, (counts.get(loan.memberId) ?? 0) + 1);
      }
    }
    return counts;
  }, [loans]);

  const selectedMemberLoans = useMemo(() => {
    if (!selectedMember) return [];
    return loans.filter((l) => l.memberId === selectedMember.id);
  }, [loans, selectedMember]);

  const handleDelete = async (id: string) => {
    setError(null);
    setDeletingId(id);
    try {
      await onDeleteMember(id);
      setConfirmDeleteId(null);
      if (selectedMember?.id === id) {
        setSelectedMember(null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus anggota.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(['Semua', 'Aktif', 'Ditangguhkan'] as StatusFilter[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[#5E1724] text-white border-[#5E1724]'
                  : 'bg-[#FAF5F0] text-[#6E585C] border-[#E8DDD3] hover:bg-[#F4EAE1] hover:text-[#241418]'
              }`}
            >
              {st}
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
              placeholder="Cari nama, kode, atau email..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenNewMember}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Anggota</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-[#991B1B] hover:text-[#7F1D1D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selectedMember ? 'lg:col-span-8' : 'lg:col-span-12'
          } bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl overflow-hidden`}
        >
          {filteredMembers.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#241418]">
                Belum ada anggota yang sesuai
              </p>
              <p className="text-sm text-[#6E585C] mt-1">
                Tambahkan anggota baru atau ubah kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8DDD3] bg-[#FAF5F0] text-xs font-semibold text-[#6E585C]">
                    <th className="py-3 px-4">Kode</th>
                    <th className="py-3 px-4">Nama &amp; Kontak</th>
                    <th className="py-3 px-4">Terdaftar</th>
                    <th className="py-3 px-4 text-right">Dipinjam</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DDD3] text-sm">
                  {filteredMembers.map((member) => {
                    const activeCount =
                      activeLoanCountByMember.get(member.id) ?? 0;
                    const isSelected = selectedMember?.id === member.id;
                    return (
                      <tr
                        key={member.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#F4EAE1]/70' : 'hover:bg-[#FAF5F0]/80'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs text-[#4A383E] whitespace-nowrap">
                          {member.memberCode}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => setSelectedMember(member)}
                            className="text-left group"
                          >
                            <p className="font-medium text-[#241418] group-hover:text-[#5E1724] transition-colors">
                              {member.name}
                            </p>
                            <p className="text-xs text-[#6E585C]">
                              {member.email} · {member.phone}
                            </p>
                          </button>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#6E585C] tabular-nums whitespace-nowrap">
                          {formatDateId(member.joinedAt)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-[#241418] tabular-nums whitespace-nowrap">
                          {activeCount} buku
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {member.status === 'Aktif' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Aktif</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]">
                              <Slash className="w-3.5 h-3.5 shrink-0" />
                              <span>Ditangguhkan</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {confirmDeleteId === member.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-[#241418] bg-white border border-[#E8DDD3] rounded"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === member.id}
                                onClick={() => handleDelete(member.id)}
                                className="px-2 py-1 text-xs font-medium text-white bg-[#B91C1C] rounded hover:bg-[#991B1B]"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onEditMember(member)}
                                aria-label={`Ubah ${member.name}`}
                                className="p-1.5 text-[#6E585C] hover:text-[#241418] hover:bg-[#FAF5F0] rounded-lg transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(member.id)}
                                aria-label={`Hapus ${member.name}`}
                                className="p-1.5 text-[#6E585C] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedMember && (
          <aside className="lg:col-span-4 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#6E585C]">
                  {selectedMember.memberCode}
                </p>
                <h3 className="text-base font-semibold text-[#241418] mt-0.5">
                  {selectedMember.name}
                </h3>
                <p className="text-xs text-[#6E585C] mt-0.5">
                  {selectedMember.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Tutup riwayat anggota"
                className="p-1.5 text-[#6E585C] hover:text-[#241418] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#E8DDD3] space-y-2.5">
              <h4 className="text-xs font-semibold text-[#4A383E]">
                Riwayat Peminjaman ({selectedMemberLoans.length})
              </h4>
              {selectedMemberLoans.length === 0 ? (
                <p className="text-xs text-[#6E585C]">
                  Anggota ini belum memiliki riwayat peminjaman.
                </p>
              ) : (
                <div className="divide-y divide-[#E8DDD3] border border-[#E8DDD3] rounded-lg">
                  {selectedMemberLoans.map((loan) => (
                    <div key={loan.id} className="p-3 text-xs space-y-1">
                      <p className="font-medium text-[#241418]">
                        {loan.bookTitle}
                      </p>
                      <div className="flex items-center justify-between text-[#6E585C]">
                        <span className="font-mono">{loan.loanCode}</span>
                        <span
                          className={
                            loan.status === 'Dipinjam'
                              ? 'text-[#B45309] font-medium'
                              : 'text-[#15803D] font-medium'
                          }
                        >
                          {loan.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
