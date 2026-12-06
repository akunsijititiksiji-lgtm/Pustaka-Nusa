import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Member, MemberStatus } from '../types/library.ts';
import type { MemberPayload } from '../api/libraryApi.ts';

interface MemberModalProps {
  isOpen: boolean;
  initialMember: Member | null;
  onClose: () => void;
  onSubmit: (payload: MemberPayload, existingId?: string) => Promise<void>;
}

export function MemberModal({
  isOpen,
  initialMember,
  onClose,
  onSubmit,
}: MemberModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<MemberStatus>('Aktif');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialMember) {
      setName(initialMember.name);
      setEmail(initialMember.email);
      setPhone(initialMember.phone);
      setStatus(initialMember.status);
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setStatus('Aktif');
    }
  }, [isOpen, initialMember]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Nama, email, dan nomor telepon wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          status,
        },
        initialMember?.id
      );
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan data anggota.'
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
      aria-labelledby="member-modal-title"
    >
      <div className="w-full max-w-md bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DDD3]">
          <div>
            <h2
              id="member-modal-title"
              className="text-lg font-semibold text-[#241418]"
            >
              {initialMember ? 'Ubah Data Anggota' : 'Daftarkan Anggota Baru'}
            </h2>
            <p className="text-xs text-[#6E585C] mt-0.5">
              Nomor kartu anggota dibuat otomatis saat pendaftaran.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir anggota"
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
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Andi Pratama"
              className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              Alamat Email
            </label>
            <input
              type="email"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="andi@pustaka.id"
              className="w-full px-3 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              Nomor Telepon / WhatsApp
            </label>
            <input
              type="text"
              required
              maxLength={30}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812-3456-7890"
              className="w-full px-3 py-2 text-sm font-mono bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#5E1724]/15 focus:border-[#5E1724]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#241418] mb-1.5">
              Status Keanggotaan
            </label>
            <div className="flex gap-2">
              {(['Aktif', 'Ditangguhkan'] as MemberStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    status === st
                      ? 'bg-[#5E1724] text-white border-[#5E1724]'
                      : 'bg-[#FAF5F0] text-[#241418] border-[#E8DDD3] hover:bg-[#F4EAE1]'
                  }`}
                >
                  {st}
                </button>
              ))}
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
                : initialMember
                  ? 'Simpan Perubahan'
                  : 'Daftarkan Anggota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
