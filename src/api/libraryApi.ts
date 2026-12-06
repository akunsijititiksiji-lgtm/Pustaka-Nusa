import type {
  AiChatHistoryItem,
  AiChatResponse,
  AuthSessionResponse,
  AuthStatusResponse,
  Book,
  BookCategory,
  CoverTone,
  DailyQuote,
  LibrarySnapshot,
  LoanRecord,
  Member,
  MemberStatus,
  UserRole,
} from '../types/library.ts';

export interface BookPayload {
  isbn: string;
  callNumber: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  category: BookCategory;
  rack: string;
  totalCopies: number;
  coverTone: CoverTone;
  synopsis: string;
}

export interface MemberPayload {
  name: string;
  email: string;
  phone: string;
  status: MemberStatus;
}

export interface LoanPayload {
  bookId: string;
  memberId: string;
  dueDate: string;
  notes: string;
}

export interface QuotePayload {
  text: string;
  author: string;
  source: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

async function requestJson<T>(
  url: string,
  token: string | null = null,
  options?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    headers,
    ...options,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Permintaan gagal diproses oleh server.');
  }

  return data as T;
}

export const libraryApi = {
  fetchAuthStatus: () => requestJson<AuthStatusResponse>('/api/library/auth/status'),
  registerMember: (payload: RegisterPayload) =>
    requestJson<AuthSessionResponse>('/api/library/auth/register', null, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginMember: (email: string, password: string) =>
    requestJson<AuthSessionResponse>('/api/library/auth/member-login', null, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  loginDemoMember: (memberId: string) =>
    requestJson<AuthSessionResponse>('/api/library/auth/member-demo', null, {
      method: 'POST',
      body: JSON.stringify({ memberId }),
    }),
  claimAdminPassword: (password: string) =>
    requestJson<AuthSessionResponse>('/api/library/auth/admin-claim', null, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  loginAdmin: (password: string) =>
    requestJson<AuthSessionResponse>('/api/library/auth/admin-login', null, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  fetchSnapshot: (token: string | null) =>
    requestJson<LibrarySnapshot>('/api/library', token),
  resetSnapshot: (token: string) =>
    requestJson<LibrarySnapshot>('/api/library/reset', token, { method: 'POST' }),
  createBook: (payload: BookPayload, token: string) =>
    requestJson<Book>('/api/library/books', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBook: (id: string, payload: BookPayload, token: string) =>
    requestJson<Book>(`/api/library/books/${encodeURIComponent(id)}`, token, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBook: (id: string, token: string) =>
    requestJson<void>(`/api/library/books/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  createMember: (payload: MemberPayload, token: string) =>
    requestJson<Member>('/api/library/members', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMember: (id: string, payload: MemberPayload, token: string) =>
    requestJson<Member>(`/api/library/members/${encodeURIComponent(id)}`, token, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteMember: (id: string, token: string) =>
    requestJson<void>(`/api/library/members/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  createLoan: (payload: LoanPayload, token: string) =>
    requestJson<LoanRecord>('/api/library/loans', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  returnLoan: (id: string, token: string) =>
    requestJson<LoanRecord>(
      `/api/library/loans/${encodeURIComponent(id)}/return`,
      token,
      {
        method: 'POST',
      }
    ),
  extendLoan: (id: string, token: string) =>
    requestJson<LoanRecord>(
      `/api/library/loans/${encodeURIComponent(id)}/extend`,
      token,
      {
        method: 'POST',
      }
    ),
  createQuote: (payload: QuotePayload, token: string) =>
    requestJson<DailyQuote>('/api/library/quotes', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteQuote: (id: string, token: string) =>
    requestJson<void>(`/api/library/quotes/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  askAssistant: (
    params: {
      message: string;
      history: AiChatHistoryItem[];
      role: UserRole;
      memberId?: string;
    },
    token: string
  ) =>
    requestJson<AiChatResponse>('/api/library/ai/chat', token, {
      method: 'POST',
      body: JSON.stringify(params),
    }),
};

export function todayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysFromTodayYmd(days: number): string {
  const now = new Date();
  const utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return new Date(utc).toISOString().slice(0, 10);
}

export function diffDaysYmd(fromYmd: string, toYmd: string): number {
  const [fy, fm, fd] = fromYmd.split('-').map(Number);
  const [ty, tm, td] = toYmd.split('-').map(Number);
  return Math.floor(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000
  );
}

export function getDaysOverdue(loan: LoanRecord): number {
  if (loan.status === 'Dikembalikan') {
    if (!loan.returnedAt) return 0;
    return Math.max(0, diffDaysYmd(loan.dueDate, loan.returnedAt));
  }
  return Math.max(0, diffDaysYmd(loan.dueDate, todayYmd()));
}

const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agt',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDateId(ymd: string | null): string {
  if (!ymd) return '—';
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  return `${d} ${BULAN_ID[m - 1] ?? m} ${y}`;
}

export function getDailyQuoteIndex(total: number): number {
  if (total <= 0) return 0;
  const now = new Date();
  const dayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  return dayNumber % total;
}
