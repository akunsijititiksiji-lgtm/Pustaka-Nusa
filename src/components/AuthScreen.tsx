import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  Library,
  Shield,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { AuthSessionResponse, AuthStatusResponse } from '../types/library.ts';
import { libraryApi } from '../api/libraryApi.ts';
import { AppLogoMark } from './AppLogoMark.tsx';

type AuthMode = 'welcome' | 'login' | 'register' | 'admin';

interface AuthScreenProps {
  totalBooksCount: number;
  onAuthenticated: (session: AuthSessionResponse) => void;
}

export function AuthScreen({
  totalBooksCount,
  onAuthenticated,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('welcome');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [selectedDemoId, setSelectedDemoId] = useState<string>('mem-ratna');
  const [photoFailed, setPhotoFailed] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);

  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showAdminPw, setShowAdminPw] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    libraryApi
      .fetchAuthStatus()
      .then((res) => {
        if (!active) return;
        setAuthStatus(res);
        if (res.demoMembers.length > 0) {
          setSelectedDemoId(res.demoMembers[0].id);
        }
      })
      .catch(() => {
        // Keep defaults if status check briefly fails
      });
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const handleDemoMemberLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const session = await libraryApi.loginDemoMember(selectedDemoId);
      onAuthenticated(session);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Gagal masuk sebagai anggota contoh.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMemberLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const session = await libraryApi.loginMember(loginEmail, loginPassword);
      onAuthenticated(session);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Email atau kata sandi tidak cocok.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regPassword.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    setSubmitting(true);
    try {
      const session = await libraryApi.registerMember({
        name: regName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
      });
      onAuthenticated(session);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Pendaftaran anggota gagal diproses.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (authStatus?.adminSetupRequired) {
        if (adminPassword.length < 6) {
          setError('Kata sandi admin minimal 6 karakter.');
          setSubmitting(false);
          return;
        }
        if (adminPassword !== adminConfirmPassword) {
          setError('Konfirmasi kata sandi admin belum sesuai.');
          setSubmitting(false);
          return;
        }
        const session = await libraryApi.claimAdminPassword(adminPassword);
        onAuthenticated(session);
      } else {
        const session = await libraryApi.loginAdmin(adminPassword);
        onAuthenticated(session);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Gagal masuk ke mode Admin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const demoMembers = authStatus?.demoMembers ?? [];
  const activeDemoMember =
    demoMembers.find((m) => m.id === selectedDemoId) ?? demoMembers[0] ?? null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7EFE7] via-[#FAF5F0] to-[#EAD6C3] text-[#241418] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white rounded-[28px] border border-[#E8DDD3] shadow-[0_24px_60px_-24px_rgba(94,23,36,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left / Top Cozy Library Artwork Panel with Readora-inspired Drip Transition */}
        <div className="lg:col-span-5 relative bg-[#3C141B] flex flex-col justify-between min-h-[270px] lg:min-h-[620px] overflow-hidden">
          {!photoFailed ? (
            <img
              src="/src/assets/images/library_reading_room_1796511409257.jpg"
              alt="Sudut baca hangat Pustaka Nusa dengan rak buku kayu"
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#5E1724] to-[#2F0D14]" />
          )}

          {/* Warm editorial scrim */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#241418]/75 via-[#241418]/35 to-[#241418]/80" />

          {/* Top crest over photo */}
          <div className="relative z-10 p-6 sm:p-8 flex items-center gap-3">
            <AppLogoMark size="md" />
            <div>
              <p className="font-serif text-xl font-semibold tracking-wide text-white leading-none">
                PUSTAKA NUSA
              </p>
              <p className="text-[11px] text-[#F4D9C1] mt-1">
                Digitalisasi Anak Penghayat
              </p>
            </div>
          </div>

          {/* Bottom poetic highlight over photo */}
          <div className="relative z-10 px-6 sm:px-8 pb-14 lg:pb-10 space-y-2.5 text-white">
            <p className="text-xs font-medium text-[#F2BA88]">
              Koleksi Terkurasi · Bebas Denda
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug text-balance">
              {totalBooksCount > 0 ? `${totalBooksCount}+` : '170+'} karya fiksi, ilmiah, jurnal, komik, dan perjalanan spiritual.
            </h2>
            <p className="text-xs text-[#EFE5DC] leading-relaxed">
              Dilengkapi asisten Pustaka AI serta kutipan harian bernuansa tenang untuk menemani setiap sesi membaca.
            </p>
          </div>

          {/* Organic Readora-style white liquid drip transition on mobile bottom */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 58"
            preserveAspectRatio="none"
            className="lg:hidden absolute -bottom-px left-0 w-full h-12 z-20 text-white fill-current"
          >
            <path d="M0,12 C22,12 24,42 36,42 C48,42 46,16 64,16 C82,16 80,52 94,52 C108,52 108,20 128,20 C148,20 144,46 158,46 C172,46 172,14 196,14 C220,14 218,54 234,54 C250,54 250,18 274,18 C298,18 296,44 312,44 C328,44 330,14 352,14 C374,14 374,40 388,40 C395,40 398,28 400,24 L400,58 L0,58 Z" />
          </svg>

          {/* Subtle organic curved edge on desktop right border */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 400"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-0 -right-px h-full w-8 z-20 text-white fill-current"
          >
            <path d="M36,0 L36,400 L14,400 C6,355 24,315 16,275 C8,235 28,200 18,160 C8,120 26,80 14,40 C8,20 12,8 18,0 Z" />
          </svg>
        </div>

        {/* Right / Bottom Interactive Auth Surface */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
          {/* Segmented Navigation Tabs */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1 p-1 bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl overflow-x-auto max-w-full">
              {(
                [
                  ['welcome', 'Beranda Masuk'],
                  ['login', 'Masuk Anggota'],
                  ['register', 'Daftar Baru'],
                  ['admin', 'Admin'],
                ] as [AuthMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchMode(id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    mode === id
                      ? 'bg-[#5E1724] text-white shadow-sm'
                      : 'text-[#6E585C] hover:text-[#241418]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="px-4 py-3 text-xs sm:text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl"
            >
              {error}
            </div>
          )}

          {/* Mode: Welcome (mirrors the READORA card) */}
          {mode === 'welcome' && (
            <div className="my-auto py-2 text-center max-w-md mx-auto space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#FAF5F0] border border-[#E8DDD3]">
                  <AppLogoMark size="lg" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#241418] text-balance">
                    SELAMAT DATANG DI{' '}
                    <span className="text-[#D88C51]">PUSTAKA NUSA</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[#6E585C] leading-relaxed">
                    Buku adalah pintu, dan setiap pembaca memegang kuncinya. Masuklah, jelajahi dunia tak terbatas, dan temukan ketenangan dalam keajaiban kata.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {demoMembers.length > 0 && (
                  <div className="space-y-2">
                    {demoMembers.length > 1 && (
                      <select
                        aria-label="Pilih akun anggota contoh"
                        value={selectedDemoId}
                        onChange={(e) => setSelectedDemoId(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs bg-[#FAF5F0] border border-[#E8DDD3] rounded-full text-[#241418] text-center focus:outline-none focus:border-[#5E1724]"
                      >
                        {demoMembers.map((m) => (
                          <option key={m.id} value={m.id}>
                            Akun Demo: {m.name} ({m.memberCode})
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleDemoMemberLogin()}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-full hover:bg-[#F3E8DD] disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <UserCheck className="w-4 h-4 text-[#5E1724] shrink-0" />
                      <span>
                        {submitting
                          ? 'Memproses...'
                          : `Lanjutkan sebagai ${activeDemoMember?.name ?? 'Anggota'}`}
                      </span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#DF9556] hover:bg-[#CA7E40] rounded-full shadow-sm transition-colors whitespace-nowrap"
                >
                  <span>Mulai Membaca · Daftar Anggota</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-2 space-y-2 text-xs text-[#6E585C]">
                <p>
                  Sudah punya akun anggota?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#D88C51] hover:text-[#5E1724] underline underline-offset-4"
                  >
                    Masuk di sini
                  </button>
                </p>
                <p>
                  Pengelola perpustakaan?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('admin')}
                    className="font-semibold text-[#5E1724] hover:underline underline-offset-4"
                  >
                    Masuk Mode Admin
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Mode: Member Login */}
          {mode === 'login' && (
            <form
              onSubmit={handleMemberLogin}
              className="my-auto max-w-md mx-auto w-full space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#5E1724] inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Akses Ruang Baca Anggota</span>
                </p>
                <h1 className="font-serif text-3xl font-semibold text-[#241418]">
                  Masuk ke Akun Anda
                </h1>
                <p className="text-xs text-[#6E585C]">
                  Gunakan email yang Anda daftarkan atau pilih masuk cepat anggota contoh.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1.5">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@pustakanusa.id"
                  className="w-full px-4 py-2.5 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-4 pr-10 py-2.5 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E585C] hover:text-[#241418]"
                  >
                    {showLoginPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-semibold text-white bg-[#5E1724] hover:bg-[#49101B] rounded-full disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Memeriksa...' : 'Masuk Sekarang'}
              </button>

              {demoMembers.length > 0 && (
                <div className="pt-2 border-t border-[#E8DDD3] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#6E585C]">
                    Ingin langsung mencoba?
                  </span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleDemoMemberLogin()}
                    className="text-xs font-semibold text-[#D88C51] hover:text-[#5E1724] whitespace-nowrap"
                  >
                    Masuk Demo ({activeDemoMember?.name ?? 'Anggota'})
                  </button>
                </div>
              )}

              <p className="text-center text-xs text-[#6E585C]">
                Belum terdaftar?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-[#D88C51] hover:text-[#5E1724] underline underline-offset-4"
                >
                  Buat Akun Anggota Baru
                </button>
              </p>
            </form>
          )}

          {/* Mode: Member Registration */}
          {mode === 'register' && (
            <form
              onSubmit={handleRegister}
              className="my-auto max-w-md mx-auto w-full space-y-3.5"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#D88C51] inline-flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Pendaftaran Anggota Gratis</span>
                </p>
                <h1 className="font-serif text-3xl font-semibold text-[#241418]">
                  Buat Kartu Anggota Baru
                </h1>
                <p className="text-xs text-[#6E585C]">
                  Nomor kartu anggota dibuat otomatis dan seluruh pinjaman bebas denda.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Contoh: Kirana Sekar"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="kirana@email.id"
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1">
                    No. Telepon / WA
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1">
                  Kata Sandi (min. 6 karakter)
                </label>
                <div className="relative">
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat kata sandi pribadi"
                    className="w-full pl-3.5 pr-10 py-2 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E585C] hover:text-[#241418]"
                  >
                    {showRegPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-semibold text-white bg-[#DF9556] hover:bg-[#CA7E40] rounded-full disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Mendaftarkan...' : 'Daftar & Masuk Perpustakaan'}
              </button>

              <p className="text-center text-xs text-[#6E585C]">
                Sudah memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#5E1724] underline underline-offset-4"
                >
                  Masuk Anggota
                </button>
              </p>
            </form>
          )}

          {/* Mode: Admin Login / First-Run Claim */}
          {mode === 'admin' && (
            <form
              onSubmit={handleAdminSubmit}
              className="my-auto max-w-md mx-auto w-full space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#5E1724] inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Akses Pengelola Perpustakaan</span>
                </p>
                <h1 className="font-serif text-3xl font-semibold text-[#241418]">
                  {authStatus?.adminSetupRequired
                    ? 'Atur Kata Sandi Admin Pertama'
                    : 'Masuk sebagai Admin'}
                </h1>
                <p className="text-xs text-[#6E585C] leading-relaxed">
                  {authStatus?.adminSetupRequired
                    ? 'Belum ada kata sandi admin tersimpan. Buat kata sandi pengelola untuk mengaktifkan ruang kendali katalog, anggota, dan kutipan harian.'
                    : 'Masukkan kata sandi pengelola Pustaka Nusa untuk mengelola katalog, sirkulasi seluruh anggota, dan Quote Harian.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#241418] mb-1.5">
                  {authStatus?.adminSetupRequired
                    ? 'Kata Sandi Admin Baru (min. 6 karakter)'
                    : 'Kata Sandi Admin'}
                </label>
                <div className="relative">
                  <input
                    type={showAdminPw ? 'text' : 'password'}
                    required
                    minLength={authStatus?.adminSetupRequired ? 6 : 1}
                    maxLength={128}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Masukkan kata sandi pengelola"
                    className="w-full pl-4 pr-10 py-2.5 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPw((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi admin"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E585C] hover:text-[#241418]"
                  >
                    {showAdminPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {authStatus?.adminSetupRequired && (
                <div>
                  <label className="block text-xs font-medium text-[#241418] mb-1.5">
                    Konfirmasi Kata Sandi Admin
                  </label>
                  <input
                    type={showAdminPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi admin"
                    className="w-full px-4 py-2.5 text-sm bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl text-[#241418] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-[#5E1724] hover:bg-[#49101B] rounded-full disabled:opacity-50 transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Memverifikasi...'
                    : authStatus?.adminSetupRequired
                      ? 'Simpan & Masuk sebagai Admin'
                      : 'Masuk Ruang Admin'}
                </span>
              </button>
            </form>
          )}

          {/* Quiet Footer Note */}
          <div className="pt-4 border-t border-[#F0E6DC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E585C]">
            <span className="inline-flex items-center gap-1.5">
              <Library className="w-3.5 h-3.5 text-[#5E1724]" />
              <span>Pustaka Nusa · Digitalisasi Anak Penghayat</span>
            </span>
            <span>Peminjaman gratis bebas denda</span>
          </div>
        </div>
      </div>
    </div>
  );
}
