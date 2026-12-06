export type UserRole = 'admin' | 'member';

export type BookCategory =
  | 'Perjalanan Spiritual'
  | 'Fiksi'
  | 'Ilmiah'
  | 'Jurnal Kesehatan'
  | 'Romantis'
  | 'Komik, Donghua & Manga'
  | 'Referensi';

export type CoverTone = 'teal' | 'slate' | 'amber' | 'stone' | 'indigo' | 'emerald';

export interface Book {
  id: string;
  isbn: string;
  callNumber: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  category: BookCategory;
  rack: string;
  totalCopies: number;
  availableCopies: number;
  coverTone: CoverTone;
  synopsis: string;
  createdAt: string;
}

export type MemberStatus = 'Aktif' | 'Ditangguhkan';

export interface Member {
  id: string;
  memberCode: string;
  name: string;
  email: string;
  phone: string;
  status: MemberStatus;
  joinedAt: string;
}

export type LoanStatus = 'Dipinjam' | 'Dikembalikan';

export interface LoanRecord {
  id: string;
  loanCode: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  status: LoanStatus;
  notes: string;
}

export interface DailyQuote {
  id: string;
  text: string;
  author: string;
  source: string;
  createdAt: string;
}

export interface LibrarySnapshot {
  schemaVersion?: number;
  books: Book[];
  members: Member[];
  loans: LoanRecord[];
  quotes: DailyQuote[];
}

export interface AiChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiChatResponse {
  reply: string;
  recommendedBooks: Book[];
}

export interface DemoMemberOption {
  id: string;
  memberCode: string;
  name: string;
}

export interface AuthUser {
  role: UserRole;
  memberId?: string;
  name: string;
  memberCode?: string;
}

export interface AuthStatusResponse {
  adminEnvConfigured: boolean;
  adminSetupRequired: boolean;
  demoMembers: DemoMemberOption[];
}

export interface AuthSessionResponse {
  token: string;
  user: AuthUser;
}

export const BOOK_CATEGORIES: BookCategory[] = [
  'Perjalanan Spiritual',
  'Fiksi',
  'Ilmiah',
  'Jurnal Kesehatan',
  'Romantis',
  'Komik, Donghua & Manga',
  'Referensi',
];

export const COVER_TONES: CoverTone[] = [
  'teal',
  'slate',
  'amber',
  'stone',
  'indigo',
  'emerald',
];

