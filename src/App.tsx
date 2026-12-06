import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookCopy,
  BookOpen,
  Bot,
  Compass,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import type {
  AuthSessionResponse,
  Book,
  BookCategory,
  LibrarySnapshot,
  Member,
} from './types/library.ts';
import {
  diffDaysYmd,
  formatDateId,
  getDailyQuoteIndex,
  getDaysOverdue,
  libraryApi,
  todayYmd,
  type BookPayload,
  type LoanPayload,
  type MemberPayload,
  type QuotePayload,
} from './api/libraryApi.ts';
import { AppLogoMark } from './components/AppLogoMark.tsx';
import { AuthScreen } from './components/AuthScreen.tsx';
import { OverviewView } from './components/OverviewView.tsx';
import { MemberHomeView } from './components/MemberHomeView.tsx';
import { RoleComparisonView } from './components/RoleComparisonView.tsx';
import { LibraryAiAssistant } from './components/LibraryAiAssistant.tsx';
import { CatalogView } from './components/CatalogView.tsx';
import { LoansView } from './components/LoansView.tsx';
import { MembersView } from './components/MembersView.tsx';
import { BookModal } from './components/BookModal.tsx';
import { BookDetailDrawer } from './components/BookDetailDrawer.tsx';
import { LoanModal } from './components/LoanModal.tsx';
import { MemberModal } from './components/MemberModal.tsx';

type NavTab =
  | 'overview'
  | 'catalog'
  | 'loans'
  | 'members'
  | 'ai'
  | 'comparison';

export default function App() {
  const [session, setSession] = useState<AuthSessionResponse | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [catalogInitialCategory, setCatalogInitialCategory] = useState<
    'Semua' | BookCategory
  >('Semua');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [snapshot, setSnapshot] = useState<LibrarySnapshot>({
    books: [],
    members: [],
    loans: [],
    quotes: [],
  });
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [preselectedLoanBookId, setPreselectedLoanBookId] = useState<
    string | null
  >(null);

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const headerMenusRef = useRef<HTMLDivElement | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerMenusRef.current &&
        !headerMenusRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const loadSnapshotWithToken = useCallback(
    async (token: string | null, silent = false) => {
      if (!silent) {
        setLoading(true);
        setLoadError(null);
      }
      try {
        const data = await libraryApi.fetchSnapshot(token);
        setSnapshot(data);
        if (!silent) {
          setQuoteIndex(getDailyQuoteIndex(data.quotes.length));
        }
        setSelectedBook((prev) =>
          prev ? (data.books.find((b) => b.id === prev.id) ?? null) : null
        );
      } catch (err: unknown) {
        if (!silent) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Tidak dapat memuat data perpustakaan.'
          );
        } else {
          throw err;
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadSnapshotWithToken(null, false);
  }, [loadSnapshotWithToken]);

  const role = session?.user.role ?? 'member';
  const authToken = session?.token ?? '';

  const activeMember = useMemo<Member | null>(() => {
    if (!session || session.user.role !== 'member') return null;
    const matched = snapshot.members.find(
      (m) => m.id === session.user.memberId
    );
    if (matched) return matched;
    if (!session.user.memberId) return null;
    return {
      id: session.user.memberId,
      memberCode: session.user.memberCode ?? 'ANGGOTA',
      name: session.user.name,
      email: '',
      phone: '',
      status: 'Aktif',
      joinedAt: todayYmd(),
    };
  }, [session, snapshot.members]);

  const handleAuthenticated = async (nextSession: AuthSessionResponse) => {
    setSession(nextSession);
    setActiveTab('overview');
    setCatalogInitialCategory('Semua');
    setSelectedBook(null);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setNotice(null);
    await loadSnapshotWithToken(nextSession.token, false);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSession(null);
    setActiveTab('overview');
    setCatalogInitialCategory('Semua');
    setSelectedBook(null);
    setBookModalOpen(false);
    setLoanModalOpen(false);
    setMemberModalOpen(false);
    setConfirmReset(false);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setNotice(null);
    void loadSnapshotWithToken(null, true).catch(() => {});
  };

  const refreshSilently = useCallback(async () => {
    await loadSnapshotWithToken(session?.token ?? null, true);
  }, [loadSnapshotWithToken, session?.token]);

  const handleSaveBook = async (payload: BookPayload, existingId?: string) => {
    if (!authToken) return;
    if (existingId) {
      await libraryApi.updateBook(existingId, payload, authToken);
      await refreshSilently();
      showNotice('Data buku berhasil diperbarui.');
    } else {
      await libraryApi.createBook(payload, authToken);
      await refreshSilently();
      showNotice('Buku baru berhasil ditambahkan ke katalog.');
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!authToken) return;
    await libraryApi.deleteBook(bookId, authToken);
    await refreshSilently();
    showNotice('Buku berhasil dihapus dari katalog.');
  };

  const handleSaveMember = async (
    payload: MemberPayload,
    existingId?: string
  ) => {
    if (!authToken) return;
    if (existingId) {
      await libraryApi.updateMember(existingId, payload, authToken);
      await refreshSilently();
      showNotice('Data anggota berhasil diperbarui.');
    } else {
      await libraryApi.createMember(payload, authToken);
      await refreshSilently();
      showNotice('Anggota baru berhasil didaftarkan.');
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!authToken) return;
    await libraryApi.deleteMember(memberId, authToken);
    await refreshSilently();
    showNotice('Data anggota berhasil dihapus.');
  };

  const handleCreateLoan = async (payload: LoanPayload) => {
    if (!authToken) return;
    await libraryApi.createLoan(payload, authToken);
    await refreshSilently();
    showNotice('Peminjaman buku berhasil dicatat (bebas denda).');
  };

  const handleReturnLoan = async (loanId: string) => {
    if (!authToken) return;
    await libraryApi.returnLoan(loanId, authToken);
    await refreshSilently();
    showNotice('Pengembalian buku berhasil dicatat dan stok diperbarui.');
  };

  const handleExtendLoan = async (loanId: string) => {
    if (!authToken) return;
    await libraryApi.extendLoan(loanId, authToken);
    await refreshSilently();
    showNotice('Masa pinjam berhasil diperpanjang 7 hari.');
  };

  const handleCreateQuote = async (payload: QuotePayload) => {
    if (!authToken) return;
    await libraryApi.createQuote(payload, authToken);
    await refreshSilently();
    setQuoteIndex(0);
    showNotice('Quote harian baru berhasil disimpan.');
  };

  const handleDeleteQuote = async (quoteId: string) => {
    if (!authToken) return;
    await libraryApi.deleteQuote(quoteId, authToken);
    await refreshSilently();
    setQuoteIndex(0);
    showNotice('Quote harian berhasil dihapus.');
  };

  const handleResetDemo = async () => {
    if (!authToken) return;
    setResetting(true);
    try {
      const data = await libraryApi.resetSnapshot(authToken);
      setSnapshot(data);
      setQuoteIndex(getDailyQuoteIndex(data.quotes.length));
      setSelectedBook(null);
      setConfirmReset(false);
      showNotice('Koleksi awal perpustakaan berhasil dipulihkan.');
    } finally {
      setResetting(false);
    }
  };

  const openNewBookModal = () => {
    if (role !== 'admin') return;
    setEditingBook(null);
    setBookModalOpen(true);
  };

  const openEditBookModal = (book: Book) => {
    if (role !== 'admin') return;
    setSelectedBook(null);
    setEditingBook(book);
    setBookModalOpen(true);
  };

  const openBorrowForBook = (book?: Book) => {
    setSelectedBook(null);
    setPreselectedLoanBookId(book?.id ?? null);
    setLoanModalOpen(true);
  };

  const scopedActiveLoans = useMemo(() => {
    if (role === 'member' && activeMember) {
      return snapshot.loans.filter(
        (l) => l.memberId === activeMember.id && l.status === 'Dipinjam'
      );
    }
    return snapshot.loans.filter((l) => l.status === 'Dipinjam');
  }, [snapshot.loans, role, activeMember]);

  const loanAlerts = useMemo(() => {
    const today = todayYmd();
    return scopedActiveLoans
      .map((loan) => {
        const overdue = getDaysOverdue(loan);
        const daysLeft = diffDaysYmd(today, loan.dueDate);
        return { loan, overdue, daysLeft };
      })
      .filter((item) => item.overdue > 0 || item.daysLeft <= 3)
      .sort((a, b) => b.overdue - a.overdue || a.daysLeft - b.daysLeft);
  }, [scopedActiveLoans]);

  const selectTab = (tab: NavTab) => {
    if (tab === 'catalog') {
      setCatalogInitialCategory('Semua');
    }
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  };

  const handleBrowseCategory = (category: BookCategory) => {
    setCatalogInitialCategory(category);
    setActiveTab('catalog');
    setMobileMenuOpen(false);
  };

  if (!session) {
    return (
      <AuthScreen
        totalBooksCount={snapshot.books.length}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const navItems: {
    id: NavTab;
    label: string;
    count?: number;
    icon: typeof LayoutDashboard;
  }[] =
    role === 'admin'
      ? [
          { id: 'overview', label: 'Beranda Admin', icon: LayoutDashboard },
          {
            id: 'catalog',
            label: 'Katalog Buku',
            count: snapshot.books.length,
            icon: BookCopy,
          },
          {
            id: 'loans',
            label: 'Sirkulasi',
            count: scopedActiveLoans.length,
            icon: BookOpen,
          },
          {
            id: 'members',
            label: 'Anggota',
            count: snapshot.members.length,
            icon: Users,
          },
          {
            id: 'ai',
            label: 'Pustaka AI',
            icon: Bot,
          },
          {
            id: 'comparison',
            label: 'Perbedaan Peran',
            icon: Layers,
          },
        ]
      : [
          { id: 'overview', label: 'Beranda Anggota', icon: Home },
          {
            id: 'catalog',
            label: 'Jelajah Katalog',
            count: snapshot.books.length,
            icon: Compass,
          },
          {
            id: 'loans',
            label: 'Pinjaman Saya',
            count: scopedActiveLoans.length,
            icon: BookOpen,
          },
          {
            id: 'ai',
            label: 'Tanya Pustaka AI',
            icon: Bot,
          },
          {
            id: 'comparison',
            label: 'Perbedaan Peran',
            icon: Layers,
          },
        ];

  const tabTitle =
    navItems.find((item) => item.id === activeTab)?.label ?? 'Beranda';

  return (
    <div className="min-h-screen bg-[#FAF5F0] text-[#241418] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#241418]/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (256px) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#FFFDFB] border-r border-[#E8DDD3] flex flex-col justify-between transition-transform duration-150 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-[#E8DDD3]">
            <div className="flex items-center gap-2.5 min-w-0">
              <AppLogoMark size="md" />
              <div className="min-w-0">
                <p className="font-serif text-lg font-semibold leading-tight text-[#241418] truncate">
                  Pustaka Nusa
                </p>
                <p className="text-[11px] text-[#6E585C] truncate">
                  Digitalisasi Anak Penghayat
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup navigasi"
              className="lg:hidden p-1.5 text-[#6E585C] hover:text-[#241418] rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Authenticated Session Card */}
          <div className="p-3.5 border-b border-[#E8DDD3] space-y-2.5 bg-[#FAF5F0]/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#5E1724] text-white flex items-center justify-center shrink-0">
                {role === 'admin' ? (
                  <Shield className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#241418] truncate">
                  {session.user.name}
                </p>
                <p className="text-[11px] text-[#6E585C] truncate">
                  {role === 'admin'
                    ? 'Pengelola (Admin)'
                    : `Anggota · ${session.user.memberCode ?? 'Aktif'}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E1724] bg-[#FFFDFB] border border-[#E8DDD3] rounded-lg hover:bg-[#F4EAE1] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar / Ganti Akun</span>
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Menu Perpustakaan">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F4EAE1] text-[#5E1724]'
                      : 'text-[#6E585C] hover:bg-[#FAF5F0] hover:text-[#241418]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#5E1724]' : 'text-[#8D767A]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="font-mono text-xs tabular-nums text-[#6E585C]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E8DDD3] space-y-3">
          {role === 'admin' ? (
            confirmReset ? (
              <div className="space-y-2">
                <p className="text-xs text-[#6E585C]">
                  Kembalikan koleksi buku, anggota, dan pinjaman ke contoh awal?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-1.5 text-xs font-medium text-[#241418] bg-[#FFFDFB] border border-[#E8DDD3] rounded-lg hover:bg-[#FAF5F0]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleResetDemo}
                    className="flex-1 py-1.5 text-xs font-medium text-white bg-[#5E1724] rounded-lg hover:bg-[#49101B] disabled:opacity-50"
                  >
                    {resetting ? 'Reset...' : 'Pulihkan'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#6E585C] hover:text-[#241418] hover:bg-[#FAF5F0] border border-[#E8DDD3] rounded-xl transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pulihkan Data Awal</span>
              </button>
            )
          ) : (
            <p className="text-xs text-[#6E585C] leading-relaxed">
              Pustaka Nusa · Peminjaman gratis bebas denda &amp; asisten Pustaka AI siap membantu.
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Readwell style) */}
        <header className="h-14 sm:h-16 px-4 sm:px-6 lg:px-8 bg-[#FFFDFB]/95 backdrop-blur border-b border-[#E8DDD3] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka navigasi"
              className="lg:hidden p-2 text-[#5E1724] hover:bg-[#F4EAE1] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#6E585C] hidden sm:inline whitespace-nowrap">
                {role === 'admin' ? 'Admin Pustaka Nusa' : 'Ruang Anggota'}
              </span>
              <span className="text-[#D3C1B5] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#241418] truncate">
                {tabTitle}
              </span>
            </div>
          </div>

          <div
            ref={headerMenusRef}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 relative"
          >
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifikasi masa pinjam"
                className="relative p-2 text-[#5E1724] hover:bg-[#F4EAE1] rounded-full transition-colors"
              >
                <Bell className="w-4 h-4" />
                {loanAlerts.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#5E1724] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                    {loanAlerts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl shadow-[0_20px_40px_-20px_rgba(36,20,24,0.25)] p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#241418]">
                      Pengingat Pinjaman (Bebas Denda)
                    </p>
                    <span className="text-[11px] font-mono text-[#6E585C] tabular-nums">
                      {loanAlerts.length} item
                    </span>
                  </div>
                  {loanAlerts.length === 0 ? (
                    <p className="text-xs text-[#6E585C] py-2">
                      Semua peminjaman masih berada dalam masa baca normal.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {loanAlerts.slice(0, 5).map(({ loan, overdue, daysLeft }) => (
                        <button
                          key={loan.id}
                          type="button"
                          onClick={() => selectTab('loans')}
                          className="w-full text-left p-2.5 rounded-xl bg-[#FAF5F0] hover:bg-[#F4EAE1] transition-colors space-y-0.5"
                        >
                          <p className="text-xs font-semibold text-[#241418] truncate">
                            {loan.bookTitle}
                          </p>
                          <p className="text-[11px] text-[#6E585C] truncate">
                            {role === 'admin' ? `${loan.memberName} · ` : ''}
                            {overdue > 0
                              ? `Lewat ${overdue} hari (tanpa denda)`
                              : daysLeft === 0
                                ? 'Jatuh tempo hari ini'
                                : `Jatuh tempo ${formatDateId(loan.dueDate)}`}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Popover Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Profil akun"
                className="p-2 text-[#5E1724] hover:bg-[#F4EAE1] rounded-full transition-colors"
              >
                <User className="w-4 h-4" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl shadow-[0_20px_40px_-20px_rgba(36,20,24,0.25)] p-4 z-50 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-[#241418] truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-[#6E585C] truncate">
                      {role === 'admin'
                        ? 'Admin Perpustakaan'
                        : `${session.user.memberCode ?? 'Anggota'}${activeMember?.email ? ` · ${activeMember.email}` : ''}`}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#F0E6DC] space-y-1.5">
                    <button
                      type="button"
                      onClick={() => selectTab('comparison')}
                      className="w-full text-left px-3 py-1.5 text-xs font-medium text-[#241418] hover:bg-[#FAF5F0] rounded-lg"
                    >
                      Lihat Perbedaan Peran
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg inline-flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar / Ganti Akun</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {role === 'admin' ? (
              <>
                <button
                  type="button"
                  onClick={() => openBorrowForBook()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#241418] bg-[#FAF5F0] border border-[#E8DDD3] rounded-full hover:bg-[#F4EAE1] transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Catat Pinjam</span>
                </button>
                <button
                  type="button"
                  onClick={openNewBookModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Buku</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openBorrowForBook()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B] transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Pinjam Buku</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 max-w-[1320px] w-full mx-auto">
          {notice && (
            <div
              role="status"
              className="mb-5 px-4 py-3 text-sm text-[#5E1724] bg-[#F4EAE1] border border-[#E8DDD3] rounded-2xl flex items-center justify-between gap-3"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Tutup pemberitahuan"
                className="text-[#5E1724] hover:text-[#241418]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="h-44 bg-[#FFFDFB] border border-[#E8DDD3] rounded-3xl animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-24 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-64 bg-[#FFFDFB] border border-[#E8DDD3] rounded-2xl animate-pulse" />
            </div>
          ) : loadError ? (
            <div className="bg-[#FFFDFB] border border-[#FECACA] rounded-2xl p-8 text-center">
              <p className="text-base font-semibold text-[#241418]">
                Gagal terhubung ke server perpustakaan
              </p>
              <p className="text-sm text-[#991B1B] mt-1">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadSnapshotWithToken(session.token, false)}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#5E1724] rounded-full hover:bg-[#49101B]"
              >
                Coba Muat Ulang
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && role === 'admin' && (
                <OverviewView
                  books={snapshot.books}
                  members={snapshot.members}
                  loans={snapshot.loans}
                  quotes={snapshot.quotes}
                  quoteIndex={quoteIndex}
                  onNextQuote={() => setQuoteIndex((i) => i + 1)}
                  onCreateQuote={handleCreateQuote}
                  onDeleteQuote={handleDeleteQuote}
                  onNavigate={selectTab}
                  onSelectBook={setSelectedBook}
                  onOpenNewLoan={() => openBorrowForBook()}
                  onOpenNewBook={openNewBookModal}
                  onReturnLoan={handleReturnLoan}
                />
              )}

              {activeTab === 'overview' && role === 'member' && (
                <MemberHomeView
                  activeMember={activeMember}
                  books={snapshot.books}
                  loans={snapshot.loans}
                  quotes={snapshot.quotes}
                  quoteIndex={quoteIndex}
                  onNextQuote={() => setQuoteIndex((i) => i + 1)}
                  onNavigate={selectTab}
                  onBrowseCategory={handleBrowseCategory}
                  onSelectBook={setSelectedBook}
                  onBorrowBook={openBorrowForBook}
                  onReturnLoan={handleReturnLoan}
                  onExtendLoan={handleExtendLoan}
                />
              )}

              {activeTab === 'catalog' && (
                <CatalogView
                  books={snapshot.books}
                  role={role}
                  initialCategory={catalogInitialCategory}
                  onSelectBook={setSelectedBook}
                  onBorrowBook={openBorrowForBook}
                  onOpenNewBook={openNewBookModal}
                />
              )}

              {activeTab === 'loans' && (
                <LoansView
                  loans={snapshot.loans}
                  role={role}
                  activeMemberId={activeMember?.id ?? null}
                  onOpenNewLoan={() => openBorrowForBook()}
                  onReturnLoan={handleReturnLoan}
                  onExtendLoan={handleExtendLoan}
                />
              )}

              {activeTab === 'members' && role === 'admin' && (
                <MembersView
                  members={snapshot.members}
                  loans={snapshot.loans}
                  onOpenNewMember={() => {
                    setEditingMember(null);
                    setMemberModalOpen(true);
                  }}
                  onEditMember={(member) => {
                    setEditingMember(member);
                    setMemberModalOpen(true);
                  }}
                  onDeleteMember={handleDeleteMember}
                />
              )}

              {activeTab === 'ai' && (
                <LibraryAiAssistant
                  role={role}
                  authToken={authToken}
                  activeMember={activeMember}
                  onSelectBook={setSelectedBook}
                  onBorrowBook={openBorrowForBook}
                />
              )}

              {activeTab === 'comparison' && (
                <RoleComparisonView
                  currentRole={role}
                  onSwitchAccount={handleLogout}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Readwell-style Compact Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#FFFDFB]/95 backdrop-blur border-t border-[#E8DDD3] grid grid-cols-4"
      >
        {(
          [
            ['overview', 'Home', Home],
            ['catalog', 'Katalog', Compass],
            ['loans', 'Pinjaman', BookOpen],
            ['ai', 'Pustaka AI', Bot],
          ] as [NavTab, string, typeof Home][]
        ).map(([tabId, label, Icon]) => {
          const isActive = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => selectTab(tabId)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#5E1724]' : 'text-[#8D767A]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Drawers & Modals */}
      <BookDetailDrawer
        book={selectedBook}
        loans={snapshot.loans}
        role={role}
        onClose={() => setSelectedBook(null)}
        onEdit={openEditBookModal}
        onBorrow={openBorrowForBook}
        onDelete={handleDeleteBook}
      />

      {role === 'admin' && (
        <>
          <BookModal
            isOpen={bookModalOpen}
            initialBook={editingBook}
            onClose={() => setBookModalOpen(false)}
            onSubmit={handleSaveBook}
          />

          <MemberModal
            isOpen={memberModalOpen}
            initialMember={editingMember}
            onClose={() => setMemberModalOpen(false)}
            onSubmit={handleSaveMember}
          />
        </>
      )}

      <LoanModal
        isOpen={loanModalOpen}
        role={role}
        activeMember={activeMember}
        books={snapshot.books}
        members={snapshot.members}
        preselectedBookId={preselectedLoanBookId}
        onClose={() => setLoanModalOpen(false)}
        onSubmit={handleCreateLoan}
      />
    </div>
  );
}
