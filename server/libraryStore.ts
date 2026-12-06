import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  AuthStatusResponse,
  AuthUser,
  Book,
  BookCategory,
  CoverTone,
  DailyQuote,
  DemoMemberOption,
  LibrarySnapshot,
  LoanRecord,
  Member,
  MemberStatus,
} from '../src/types/library.ts';
import { BOOK_CATEGORIES, COVER_TONES } from '../src/types/library.ts';
import { buildExpandedCatalog } from './catalogSeed.ts';
import {
  hashPassword,
  verifyConstantTimeSecret,
  verifyPassword,
} from './auth.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'library-db.json');
const CURRENT_SCHEMA_VERSION = 3;
const SEEDED_DEMO_MEMBER_IDS = new Set([
  'mem-ratna',
  'mem-budi',
  'mem-nadia',
  'mem-farhan',
]);

interface StoredLibraryDb extends LibrarySnapshot {
  adminPasswordHash?: string;
  memberCredentials?: Record<string, string>;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function formatDateYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysYmd(baseYmd: string, days: number): string {
  const [y, m, d] = baseYmd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function normalizeCategory(raw: unknown): BookCategory {
  if (typeof raw === 'string' && BOOK_CATEGORIES.includes(raw as BookCategory)) {
    return raw as BookCategory;
  }
  switch (raw) {
    case 'Fiksi & Sastra':
      return 'Fiksi';
    case 'Sejarah & Budaya':
    case 'Filsafat & Psikologi':
    case 'Sains & Teknologi':
    case 'Bisnis & Ekonomi':
      return 'Ilmiah';
    default:
      return 'Fiksi';
  }
}

function createInitialQuotes(today: string): DailyQuote[] {
  return [
    {
      id: 'qt-01',
      text: 'Kekuatan terbesar tidak datang dari luar, melainkan dari hati yang tenang dan kata-kata lembut kepada diri sendiri.',
      author: 'Anak Penghayat',
      source: 'Memayu Hayuning Diri',
      createdAt: addDaysYmd(today, -10),
    },
    {
      id: 'qt-02',
      text: 'Membaca adalah perjalanan sunyi yang memperluas ruang batin, jauh melampaui batas jarak dan waktu.',
      author: 'Pustaka Nusa',
      source: 'Digitalisasi Anak Penghayat',
      createdAt: addDaysYmd(today, -9),
    },
    {
      id: 'qt-03',
      text: 'Bukan seberapa jauh kaki melangkah menuju komet di langit, melainkan seberapa dalam kita mengenali kejujuran hati sendiri.',
      author: 'Inspirasi Seri Bumi',
      source: 'Refleksi Perjalanan',
      createdAt: addDaysYmd(today, -8),
    },
    {
      id: 'qt-04',
      text: 'Orang boleh pandai setinggi langit, tetapi selama ia tidak menulis dan membaca dengan nurani, ia akan hilang dari sejarah.',
      author: 'Pramoedya Ananta Toer',
      source: 'Rumah Kaca',
      createdAt: addDaysYmd(today, -7),
    },
    {
      id: 'qt-05',
      text: 'Ketika engkau menginginkan sesuatu dengan tulus, seluruh semesta bekerja sama membantu langkahmu mencapainya.',
      author: 'Paulo Coelho',
      source: 'Sang Alkemis',
      createdAt: addDaysYmd(today, -6),
    },
    {
      id: 'qt-06',
      text: 'Sungai mengajarkan bahwa kebijaksanaan tidak lahir dari ketergesaan, melainkan dari kesediaan mendengar dengan hening.',
      author: 'Hermann Hesse',
      source: 'Siddhartha',
      createdAt: addDaysYmd(today, -5),
    },
  ];
}

function createInitialSnapshot(): LibrarySnapshot {
  const today = formatDateYmd(new Date());
  const books = buildExpandedCatalog(addDaysYmd(today, -14));

  const members: Member[] = [
    {
      id: 'mem-ratna',
      memberCode: 'ANG-2026-001',
      name: 'Ratna Sari Dewi',
      email: 'ratna.dewi@pustakanusa.id',
      phone: '0812-8410-2219',
      status: 'Aktif',
      joinedAt: addDaysYmd(today, -120),
    },
    {
      id: 'mem-budi',
      memberCode: 'ANG-2026-002',
      name: 'Budi Santoso',
      email: 'budi.santoso@pustakanusa.id',
      phone: '0813-7721-9045',
      status: 'Aktif',
      joinedAt: addDaysYmd(today, -95),
    },
    {
      id: 'mem-nadia',
      memberCode: 'ANG-2026-003',
      name: 'Nadia Kusuma',
      email: 'nadia.kusuma@pustakanusa.id',
      phone: '0856-9103-4482',
      status: 'Aktif',
      joinedAt: addDaysYmd(today, -72),
    },
    {
      id: 'mem-farhan',
      memberCode: 'ANG-2026-004',
      name: 'Farhan Hidayat',
      email: 'farhan.hidayat@pustakanusa.id',
      phone: '0821-3349-7810',
      status: 'Aktif',
      joinedAt: addDaysYmd(today, -48),
    },
    {
      id: 'mem-sinta',
      memberCode: 'ANG-2026-005',
      name: 'Sinta Maharani',
      email: 'sinta.maharani@pustakanusa.id',
      phone: '0819-5502-1190',
      status: 'Ditangguhkan',
      joinedAt: addDaysYmd(today, -180),
    },
  ];

  const loans: LoanRecord[] = [
    {
      id: 'ln-001',
      loanCode: 'PNJ-2026-0001',
      bookId: 'bk-fiksi-01',
      bookTitle: 'Laskar Pelangi',
      memberId: 'mem-ratna',
      memberName: 'Ratna Sari Dewi',
      borrowedAt: addDaysYmd(today, -3),
      dueDate: addDaysYmd(today, 4),
      returnedAt: null,
      status: 'Dipinjam',
      notes: 'Peminjaman reguler 7 hari',
    },
    {
      id: 'ln-002',
      loanCode: 'PNJ-2026-0002',
      bookId: 'bk-fiksi-05',
      bookTitle: 'Bumi Manusia',
      memberId: 'mem-budi',
      memberName: 'Budi Santoso',
      borrowedAt: addDaysYmd(today, -11),
      dueDate: addDaysYmd(today, -4),
      returnedAt: null,
      status: 'Dipinjam',
      notes: 'Referensi tugas kajian sastra',
    },
    {
      id: 'ln-003',
      loanCode: 'PNJ-2026-0003',
      bookId: 'bk-fiksi-09',
      bookTitle: 'Laut Bercerita',
      memberId: 'mem-nadia',
      memberName: 'Nadia Kusuma',
      borrowedAt: addDaysYmd(today, -5),
      dueDate: addDaysYmd(today, 2),
      returnedAt: null,
      status: 'Dipinjam',
      notes: '',
    },
    {
      id: 'ln-004',
      loanCode: 'PNJ-2026-0004',
      bookId: 'bk-bumi-tereliye',
      bookTitle: 'Bumi',
      memberId: 'mem-ratna',
      memberName: 'Ratna Sari Dewi',
      borrowedAt: addDaysYmd(today, -2),
      dueDate: addDaysYmd(today, 5),
      returnedAt: null,
      status: 'Dipinjam',
      notes: 'Bacaan perjalanan spiritual seri Bumi',
    },
    {
      id: 'ln-005',
      loanCode: 'PNJ-2026-0005',
      bookId: 'bk-sang-alkemis',
      bookTitle: 'Sang Alkemis (The Alchemist)',
      memberId: 'mem-farhan',
      memberName: 'Farhan Hidayat',
      borrowedAt: addDaysYmd(today, -4),
      dueDate: addDaysYmd(today, 3),
      returnedAt: null,
      status: 'Dipinjam',
      notes: '',
    },
    {
      id: 'ln-006',
      loanCode: 'PNJ-2026-0006',
      bookId: 'bk-ilmiah-08',
      bookTitle: 'Filosofi Teras',
      memberId: 'mem-ratna',
      memberName: 'Ratna Sari Dewi',
      borrowedAt: addDaysYmd(today, -18),
      dueDate: addDaysYmd(today, -11),
      returnedAt: addDaysYmd(today, -11),
      status: 'Dikembalikan',
      notes: 'Dikembalikan tepat waktu dalam kondisi baik',
    },
  ];

  syncBookAvailability(books, loans);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    books,
    members,
    loans,
    quotes: createInitialQuotes(today),
  };
}

function syncBookAvailability(books: Book[], loans: LoanRecord[]): void {
  const activeCountByBook = new Map<string, number>();
  for (const loan of loans) {
    if (loan.status === 'Dipinjam') {
      activeCountByBook.set(
        loan.bookId,
        (activeCountByBook.get(loan.bookId) ?? 0) + 1
      );
    }
  }
  for (const book of books) {
    const active = activeCountByBook.get(book.id) ?? 0;
    book.availableCopies = Math.max(0, book.totalCopies - active);
  }
}

class LibraryStore {
  private writeChain: Promise<void> = Promise.resolve();

  private async ensureInitialized(): Promise<void> {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialSnapshot();
      await this.writeSnapshotDirect(initial);
    }
  }

  private async writeSnapshotDirect(snapshot: StoredLibraryDb): Promise<void> {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = path.resolve(DATA_DIR, `library-db.${crypto.randomUUID()}.tmp`);
    await fs.promises.writeFile(tmpFile, JSON.stringify(snapshot, null, 2), 'utf8');
    await fs.promises.rename(tmpFile, DB_FILE);
  }

  private migrateSnapshotIfNeeded(rawParsed: Record<string, unknown>): {
    snapshot: StoredLibraryDb;
    changed: boolean;
  } {
    const today = formatDateYmd(new Date());
    const version =
      typeof rawParsed.schemaVersion === 'number' ? rawParsed.schemaVersion : 1;

    let books: Book[] = Array.isArray(rawParsed.books)
      ? (rawParsed.books as Array<Record<string, unknown>>).map((b) => ({
          id: String(b.id ?? ''),
          isbn: String(b.isbn ?? ''),
          callNumber: String(b.callNumber ?? ''),
          title: String(b.title ?? ''),
          author: String(b.author ?? ''),
          publisher: String(b.publisher ?? ''),
          year: Number(b.year ?? 2020),
          category: normalizeCategory(b.category),
          rack: String(b.rack ?? 'Rak Umum'),
          totalCopies: Number(b.totalCopies ?? 2),
          availableCopies: Number(b.availableCopies ?? 2),
          coverTone: optionalCoverTone(b.coverTone),
          synopsis: String(b.synopsis ?? ''),
          createdAt: String(b.createdAt ?? today),
        }))
      : [];

    const members: Member[] = Array.isArray(rawParsed.members)
      ? (rawParsed.members as Member[])
      : [];

    const rawLoans = Array.isArray(rawParsed.loans)
      ? (rawParsed.loans as Array<Record<string, unknown>>)
      : [];

    let quotes: DailyQuote[] = Array.isArray(rawParsed.quotes)
      ? (rawParsed.quotes as DailyQuote[])
      : [];

    const adminPasswordHash =
      typeof rawParsed.adminPasswordHash === 'string' &&
      rawParsed.adminPasswordHash.includes(':')
        ? rawParsed.adminPasswordHash
        : undefined;

    const rawCreds =
      typeof rawParsed.memberCredentials === 'object' &&
      rawParsed.memberCredentials !== null &&
      !Array.isArray(rawParsed.memberCredentials)
        ? (rawParsed.memberCredentials as Record<string, unknown>)
        : {};
    const memberCredentials: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawCreds)) {
      if (typeof v === 'string' && v.includes(':')) {
        memberCredentials[k] = v;
      }
    }

    let changed = false;

    const loans: LoanRecord[] = rawLoans.map((loan) => {
      if ('fineAmount' in loan) {
        changed = true;
      }
      return {
        id: String(loan.id ?? ''),
        loanCode: String(loan.loanCode ?? ''),
        bookId: String(loan.bookId ?? ''),
        bookTitle: String(loan.bookTitle ?? ''),
        memberId: String(loan.memberId ?? ''),
        memberName: String(loan.memberName ?? ''),
        borrowedAt: String(loan.borrowedAt ?? today),
        dueDate: String(loan.dueDate ?? today),
        returnedAt: loan.returnedAt ? String(loan.returnedAt) : null,
        status: loan.status === 'Dikembalikan' ? 'Dikembalikan' : 'Dipinjam',
        notes: typeof loan.notes === 'string' ? loan.notes : '',
      };
    });

    if (quotes.length === 0) {
      quotes = createInitialQuotes(today);
      changed = true;
    }

    if (version < CURRENT_SCHEMA_VERSION) {
      const expanded = buildExpandedCatalog(addDaysYmd(today, -14));
      const existingById = new Map(books.map((b) => [b.id, b]));
      const existingByTitle = new Set(
        books.map((b) => b.title.trim().toLowerCase())
      );

      for (const seedBook of expanded) {
        const titleKey = seedBook.title.trim().toLowerCase();
        if (!existingById.has(seedBook.id) && !existingByTitle.has(titleKey)) {
          books.push(seedBook);
          existingByTitle.add(titleKey);
        }
      }

      syncBookAvailability(books, loans);
      changed = true;
    }

    return {
      snapshot: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        books,
        members,
        loans,
        quotes,
        adminPasswordHash,
        memberCredentials,
      },
      changed,
    };
  }

  private async readSnapshot(): Promise<StoredLibraryDb> {
    await this.ensureInitialized();
    const raw = await fs.promises.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const { snapshot, changed } = this.migrateSnapshotIfNeeded(parsed);
    if (changed) {
      await this.writeSnapshotDirect(snapshot);
    }
    return snapshot;
  }

  private withMutation<T>(fn: (snapshot: StoredLibraryDb) => Promise<T> | T): Promise<T> {
    const task = this.writeChain.then(async () => {
      const snapshot = await this.readSnapshot();
      const result = await fn(snapshot);
      await this.writeSnapshotDirect(snapshot);
      return result;
    });
    this.writeChain = task.then(
      () => undefined,
      () => undefined
    );
    return task;
  }

  private toPublicSnapshot(
    db: StoredLibraryDb,
    authUser: AuthUser | null
  ): LibrarySnapshot {
    if (!authUser) {
      return {
        schemaVersion: db.schemaVersion,
        books: db.books,
        members: [],
        loans: [],
        quotes: db.quotes,
      };
    }

    if (authUser.role === 'member') {
      return {
        schemaVersion: db.schemaVersion,
        books: db.books,
        members: db.members.filter((m) => m.id === authUser.memberId),
        loans: db.loans.filter((l) => l.memberId === authUser.memberId),
        quotes: db.quotes,
      };
    }

    return {
      schemaVersion: db.schemaVersion,
      books: db.books,
      members: db.members,
      loans: db.loans,
      quotes: db.quotes,
    };
  }

  async getSnapshot(): Promise<LibrarySnapshot> {
    const db = await this.readSnapshot();
    return this.toPublicSnapshot(db, { role: 'admin', name: 'Admin' });
  }

  async getScopedSnapshot(authUser: AuthUser | null): Promise<LibrarySnapshot> {
    const db = await this.readSnapshot();
    return this.toPublicSnapshot(db, authUser);
  }

  async getAuthStatus(): Promise<AuthStatusResponse> {
    const db = await this.readSnapshot();
    const adminEnvConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const adminSetupRequired = !adminEnvConfigured && !db.adminPasswordHash;
    const demoMembers: DemoMemberOption[] = db.members
      .filter((m) => SEEDED_DEMO_MEMBER_IDS.has(m.id) && m.status === 'Aktif')
      .map((m) => ({
        id: m.id,
        memberCode: m.memberCode,
        name: m.name,
      }));
    return {
      adminEnvConfigured,
      adminSetupRequired,
      demoMembers,
    };
  }

  async claimAdminPassword(password: string): Promise<void> {
    const clean = requireString(password, 'Kata sandi admin', 6, 128);
    if (process.env.ADMIN_PASSCODE?.trim()) {
      throw new ApiError(
        409,
        'Kata sandi admin sudah dikelola melalui konfigurasi server.'
      );
    }
    await this.withMutation((db) => {
      if (db.adminPasswordHash) {
        throw new ApiError(
          409,
          'Kata sandi admin sudah dibuat sebelumnya. Silakan masuk dengan kata sandi tersebut.'
        );
      }
      db.adminPasswordHash = hashPassword(clean);
    });
  }

  async verifyAdminLogin(passcode: string): Promise<void> {
    const clean = requireString(passcode, 'Kata sandi admin', 1, 128);
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!verifyConstantTimeSecret(clean, envPasscode)) {
        throw new ApiError(401, 'Kata sandi admin tidak sesuai.');
      }
      return;
    }

    const db = await this.readSnapshot();
    if (!db.adminPasswordHash) {
      throw new ApiError(
        409,
        'Kata sandi admin belum dibuat. Silakan atur kata sandi admin pertama terlebih dahulu.'
      );
    }
    if (!verifyPassword(clean, db.adminPasswordHash)) {
      throw new ApiError(401, 'Kata sandi admin tidak sesuai.');
    }
  }

  async registerMember(input: Record<string, unknown>): Promise<Member> {
    const name = requireString(input.name, 'Nama lengkap', 2, 100);
    const email = requireString(input.email, 'Alamat email', 5, 120).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      throw new ApiError(400, 'Format alamat email tidak valid.');
    }
    const phone = requireString(input.phone, 'Nomor telepon', 6, 30);
    const password = requireString(input.password, 'Kata sandi', 6, 128);
    const passwordHash = hashPassword(password);

    return this.withMutation((db) => {
      const duplicateEmail = db.members.some(
        (m) => m.email.toLowerCase() === email
      );
      if (duplicateEmail) {
        throw new ApiError(
          409,
          'Email ini sudah terdaftar sebagai anggota. Silakan masuk menggunakan akun Anda.'
        );
      }

      const year = new Date().getFullYear();
      const nextNum = db.members.length + 1;
      let memberCode = `ANG-${year}-${String(nextNum).padStart(3, '0')}`;
      while (db.members.some((m) => m.memberCode === memberCode)) {
        memberCode = `ANG-${year}-${crypto.randomInt(100, 999)}`;
      }

      const member: Member = {
        id: `mem-${crypto.randomUUID().slice(0, 8)}`,
        memberCode,
        name,
        email,
        phone,
        status: 'Aktif',
        joinedAt: formatDateYmd(new Date()),
      };
      db.members.unshift(member);
      if (!db.memberCredentials) {
        db.memberCredentials = {};
      }
      db.memberCredentials[member.id] = passwordHash;
      return member;
    });
  }

  async authenticateMember(emailRaw: string, passwordRaw: string): Promise<Member> {
    const email = requireString(emailRaw, 'Email', 5, 120).toLowerCase();
    const password = requireString(passwordRaw, 'Kata sandi', 1, 128);
    const db = await this.readSnapshot();

    const member = db.members.find((m) => m.email.toLowerCase() === email);
    if (!member) {
      throw new ApiError(401, 'Email atau kata sandi anggota tidak cocok.');
    }
    if (member.status !== 'Aktif') {
      throw new ApiError(
        403,
        'Akun keanggotaan sedang ditangguhkan. Silakan hubungi pengelola perpustakaan.'
      );
    }

    const storedHash = db.memberCredentials?.[member.id];
    if (!storedHash || !verifyPassword(password, storedHash)) {
      throw new ApiError(401, 'Email atau kata sandi anggota tidak cocok.');
    }
    return member;
  }

  async loginDemoMember(memberIdRaw: string): Promise<Member> {
    assertValidId(memberIdRaw, 'ID anggota demo');
    if (!SEEDED_DEMO_MEMBER_IDS.has(memberIdRaw)) {
      throw new ApiError(403, 'Masuk cepat hanya tersedia untuk akun contoh anggota.');
    }
    const db = await this.readSnapshot();
    const member = db.members.find((m) => m.id === memberIdRaw);
    if (!member || member.status !== 'Aktif') {
      throw new ApiError(404, 'Akun demo anggota aktif tidak ditemukan.');
    }
    return member;
  }

  async resetToDefault(): Promise<LibrarySnapshot> {
    return this.withMutation((snapshot) => {
      const fresh = createInitialSnapshot();
      snapshot.schemaVersion = CURRENT_SCHEMA_VERSION;
      snapshot.books = fresh.books;
      snapshot.members = fresh.members;
      snapshot.loans = fresh.loans;
      snapshot.quotes = fresh.quotes;
      return this.toPublicSnapshot(snapshot, { role: 'admin', name: 'Admin' });
    });
  }

  async createBook(input: Record<string, unknown>): Promise<Book> {
    const title = requireString(input.title, 'Judul buku', 2, 160);
    const author = requireString(input.author, 'Penulis', 2, 120);
    const isbn = requireString(input.isbn, 'ISBN', 5, 32);
    const callNumber =
      optionalString(input.callNumber, 'Nomor panggil', 40) || '000.000 PUST';
    const publisher =
      optionalString(input.publisher, 'Penerbit', 100) || 'Penerbit Umum';
    const rack = optionalString(input.rack, 'Lokasi rak', 40) || 'Rak Umum';
    const synopsis = optionalString(input.synopsis, 'Sinopsis', 1000);
    const year = requireInt(input.year, 'Tahun terbit', 1450, 2100);
    const totalCopies = requireInt(input.totalCopies, 'Jumlah eksemplar', 1, 500);
    const category = requireCategory(input.category);
    const coverTone = optionalCoverTone(input.coverTone);

    return this.withMutation((snapshot) => {
      const duplicateIsbn = snapshot.books.some(
        (b) => b.isbn.toLowerCase() === isbn.toLowerCase()
      );
      if (duplicateIsbn) {
        throw new ApiError(409, 'ISBN tersebut sudah terdaftar di katalog.');
      }

      const book: Book = {
        id: `bk-${crypto.randomUUID().slice(0, 8)}`,
        isbn,
        callNumber,
        title,
        author,
        publisher,
        year,
        category,
        rack,
        totalCopies,
        availableCopies: totalCopies,
        coverTone,
        synopsis,
        createdAt: formatDateYmd(new Date()),
      };
      snapshot.books.unshift(book);
      return book;
    });
  }

  async updateBook(id: string, input: Record<string, unknown>): Promise<Book> {
    assertValidId(id, 'ID buku');
    const title = requireString(input.title, 'Judul buku', 2, 160);
    const author = requireString(input.author, 'Penulis', 2, 120);
    const isbn = requireString(input.isbn, 'ISBN', 5, 32);
    const callNumber =
      optionalString(input.callNumber, 'Nomor panggil', 40) || '000.000 PUST';
    const publisher =
      optionalString(input.publisher, 'Penerbit', 100) || 'Penerbit Umum';
    const rack = optionalString(input.rack, 'Lokasi rak', 40) || 'Rak Umum';
    const synopsis = optionalString(input.synopsis, 'Sinopsis', 1000);
    const year = requireInt(input.year, 'Tahun terbit', 1450, 2100);
    const totalCopies = requireInt(input.totalCopies, 'Jumlah eksemplar', 1, 500);
    const category = requireCategory(input.category);
    const coverTone = optionalCoverTone(input.coverTone);

    return this.withMutation((snapshot) => {
      const idx = snapshot.books.findIndex((b) => b.id === id);
      if (idx === -1) {
        throw new ApiError(404, 'Buku tidak ditemukan.');
      }

      const duplicateIsbn = snapshot.books.some(
        (b) => b.id !== id && b.isbn.toLowerCase() === isbn.toLowerCase()
      );
      if (duplicateIsbn) {
        throw new ApiError(409, 'ISBN sudah dipakai buku lain.');
      }

      const activeLoanCount = snapshot.loans.filter(
        (l) => l.bookId === id && l.status === 'Dipinjam'
      ).length;

      if (totalCopies < activeLoanCount) {
        throw new ApiError(
          400,
          `Jumlah eksemplar tidak boleh kurang dari jumlah yang sedang dipinjam (${activeLoanCount} buku).`
        );
      }

      const updated: Book = {
        ...snapshot.books[idx],
        isbn,
        callNumber,
        title,
        author,
        publisher,
        year,
        category,
        rack,
        totalCopies,
        availableCopies: totalCopies - activeLoanCount,
        coverTone,
        synopsis,
      };
      snapshot.books[idx] = updated;

      for (const loan of snapshot.loans) {
        if (loan.bookId === id) {
          loan.bookTitle = title;
        }
      }

      return updated;
    });
  }

  async deleteBook(id: string): Promise<void> {
    assertValidId(id, 'ID buku');
    return this.withMutation((snapshot) => {
      const idx = snapshot.books.findIndex((b) => b.id === id);
      if (idx === -1) {
        throw new ApiError(404, 'Buku tidak ditemukan.');
      }
      const hasActiveLoans = snapshot.loans.some(
        (l) => l.bookId === id && l.status === 'Dipinjam'
      );
      if (hasActiveLoans) {
        throw new ApiError(
          409,
          'Buku masih memiliki peminjaman aktif. Selesaikan pengembalian terlebih dahulu.'
        );
      }
      snapshot.books.splice(idx, 1);
    });
  }

  async createMember(input: Record<string, unknown>): Promise<Member> {
    const name = requireString(input.name, 'Nama anggota', 2, 100);
    const email = requireString(input.email, 'Email', 5, 120).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      throw new ApiError(400, 'Format alamat email tidak valid.');
    }
    const phone = requireString(input.phone, 'Nomor telepon', 6, 30);
    const status = requireMemberStatus(input.status ?? 'Aktif');

    return this.withMutation((snapshot) => {
      const duplicateEmail = snapshot.members.some(
        (m) => m.email.toLowerCase() === email
      );
      if (duplicateEmail) {
        throw new ApiError(409, 'Email anggota tersebut sudah terdaftar.');
      }

      const year = new Date().getFullYear();
      const nextNum = snapshot.members.length + 1;
      let memberCode = `ANG-${year}-${String(nextNum).padStart(3, '0')}`;
      while (snapshot.members.some((m) => m.memberCode === memberCode)) {
        memberCode = `ANG-${year}-${crypto.randomInt(100, 999)}`;
      }

      const member: Member = {
        id: `mem-${crypto.randomUUID().slice(0, 8)}`,
        memberCode,
        name,
        email,
        phone,
        status,
        joinedAt: formatDateYmd(new Date()),
      };
      snapshot.members.unshift(member);
      return member;
    });
  }

  async updateMember(id: string, input: Record<string, unknown>): Promise<Member> {
    assertValidId(id, 'ID anggota');
    const name = requireString(input.name, 'Nama anggota', 2, 100);
    const email = requireString(input.email, 'Email', 5, 120).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      throw new ApiError(400, 'Format alamat email tidak valid.');
    }
    const phone = requireString(input.phone, 'Nomor telepon', 6, 30);
    const status = requireMemberStatus(input.status ?? 'Aktif');

    return this.withMutation((snapshot) => {
      const idx = snapshot.members.findIndex((m) => m.id === id);
      if (idx === -1) {
        throw new ApiError(404, 'Anggota tidak ditemukan.');
      }

      const duplicateEmail = snapshot.members.some(
        (m) => m.id !== id && m.email.toLowerCase() === email
      );
      if (duplicateEmail) {
        throw new ApiError(409, 'Email sudah digunakan oleh anggota lain.');
      }

      const updated: Member = {
        ...snapshot.members[idx],
        name,
        email,
        phone,
        status,
      };
      snapshot.members[idx] = updated;

      for (const loan of snapshot.loans) {
        if (loan.memberId === id) {
          loan.memberName = name;
        }
      }

      return updated;
    });
  }

  async deleteMember(id: string): Promise<void> {
    assertValidId(id, 'ID anggota');
    return this.withMutation((snapshot) => {
      const idx = snapshot.members.findIndex((m) => m.id === id);
      if (idx === -1) {
        throw new ApiError(404, 'Anggota tidak ditemukan.');
      }
      const hasActiveLoans = snapshot.loans.some(
        (l) => l.memberId === id && l.status === 'Dipinjam'
      );
      if (hasActiveLoans) {
        throw new ApiError(
          409,
          'Anggota masih memiliki buku yang belum dikembalikan.'
        );
      }
      snapshot.members.splice(idx, 1);
      if (snapshot.memberCredentials && snapshot.memberCredentials[id]) {
        delete snapshot.memberCredentials[id];
      }
    });
  }

  async createLoan(input: Record<string, unknown>): Promise<LoanRecord> {
    const bookId = requireString(input.bookId, 'Buku', 2, 64);
    const memberId = requireString(input.memberId, 'Anggota', 2, 64);
    assertValidId(bookId, 'ID buku');
    assertValidId(memberId, 'ID anggota');

    const today = formatDateYmd(new Date());
    const dueDateRaw = optionalString(input.dueDate, 'Tanggal jatuh tempo', 10);
    const dueDate = dueDateRaw || addDaysYmd(today, 7);
    if (!DATE_REGEX.test(dueDate)) {
      throw new ApiError(400, 'Format tanggal jatuh tempo tidak valid (YYYY-MM-DD).');
    }
    if (dueDate < today) {
      throw new ApiError(400, 'Tanggal jatuh tempo tidak boleh sebelum hari ini.');
    }

    const notes = optionalString(input.notes, 'Catatan', 240);

    return this.withMutation((snapshot) => {
      const book = snapshot.books.find((b) => b.id === bookId);
      if (!book) {
        throw new ApiError(404, 'Buku yang dipilih tidak ditemukan.');
      }
      if (book.availableCopies <= 0) {
        throw new ApiError(409, 'Stok buku ini sedang habis dipinjam.');
      }

      const member = snapshot.members.find((m) => m.id === memberId);
      if (!member) {
        throw new ApiError(404, 'Anggota yang dipilih tidak ditemukan.');
      }
      if (member.status !== 'Aktif') {
        throw new ApiError(
          403,
          'Status anggota sedang ditangguhkan dan tidak dapat meminjam buku.'
        );
      }

      const alreadyBorrowingSameBook = snapshot.loans.some(
        (l) => l.bookId === bookId && l.memberId === memberId && l.status === 'Dipinjam'
      );
      if (alreadyBorrowingSameBook) {
        throw new ApiError(
          409,
          'Anggota ini masih meminjam judul buku yang sama.'
        );
      }

      book.availableCopies -= 1;

      const year = new Date().getFullYear();
      const seq = snapshot.loans.length + 1;
      let loanCode = `PNJ-${year}-${String(seq).padStart(4, '0')}`;
      while (snapshot.loans.some((l) => l.loanCode === loanCode)) {
        loanCode = `PNJ-${year}-${crypto.randomInt(1000, 9999)}`;
      }

      const loan: LoanRecord = {
        id: `ln-${crypto.randomUUID().slice(0, 8)}`,
        loanCode,
        bookId: book.id,
        bookTitle: book.title,
        memberId: member.id,
        memberName: member.name,
        borrowedAt: today,
        dueDate,
        returnedAt: null,
        status: 'Dipinjam',
        notes,
      };
      snapshot.loans.unshift(loan);
      return loan;
    });
  }

  async returnLoan(id: string, actor?: AuthUser): Promise<LoanRecord> {
    assertValidId(id, 'ID peminjaman');
    return this.withMutation((snapshot) => {
      const loan = snapshot.loans.find((l) => l.id === id);
      if (!loan) {
        throw new ApiError(404, 'Data peminjaman tidak ditemukan.');
      }
      if (actor?.role === 'member' && loan.memberId !== actor.memberId) {
        throw new ApiError(
          403,
          'Anda hanya dapat mengembalikan buku dari pinjaman akun Anda sendiri.'
        );
      }
      if (loan.status === 'Dikembalikan') {
        throw new ApiError(409, 'Buku pada transaksi ini sudah dikembalikan.');
      }

      loan.status = 'Dikembalikan';
      loan.returnedAt = formatDateYmd(new Date());

      const book = snapshot.books.find((b) => b.id === loan.bookId);
      if (book && book.availableCopies < book.totalCopies) {
        book.availableCopies += 1;
      }

      return loan;
    });
  }

  async extendLoan(
    id: string,
    extraDays = 7,
    actor?: AuthUser
  ): Promise<LoanRecord> {
    assertValidId(id, 'ID peminjaman');
    return this.withMutation((snapshot) => {
      const loan = snapshot.loans.find((l) => l.id === id);
      if (!loan) {
        throw new ApiError(404, 'Data peminjaman tidak ditemukan.');
      }
      if (actor?.role === 'member' && loan.memberId !== actor.memberId) {
        throw new ApiError(
          403,
          'Anda hanya dapat memperpanjang pinjaman akun Anda sendiri.'
        );
      }
      if (loan.status !== 'Dipinjam') {
        throw new ApiError(409, 'Hanya peminjaman aktif yang dapat diperpanjang.');
      }
      const today = formatDateYmd(new Date());
      const base = loan.dueDate > today ? loan.dueDate : today;
      loan.dueDate = addDaysYmd(base, extraDays);
      return loan;
    });
  }

  async createQuote(input: Record<string, unknown>): Promise<DailyQuote> {
    const text = requireString(input.text, 'Isi kutipan', 6, 360);
    const author = requireString(input.author, 'Tokoh / Penulis', 2, 100);
    const source =
      optionalString(input.source, 'Sumber buku', 120) || 'Koleksi Pustaka Nusa';

    return this.withMutation((snapshot) => {
      const quote: DailyQuote = {
        id: `qt-${crypto.randomUUID().slice(0, 8)}`,
        text,
        author,
        source,
        createdAt: formatDateYmd(new Date()),
      };
      snapshot.quotes.unshift(quote);
      return quote;
    });
  }

  async deleteQuote(id: string): Promise<void> {
    assertValidId(id, 'ID kutipan');
    return this.withMutation((snapshot) => {
      if (snapshot.quotes.length <= 1) {
        throw new ApiError(400, 'Minimal harus tersisa satu kutipan harian.');
      }
      const idx = snapshot.quotes.findIndex((q) => q.id === id);
      if (idx === -1) {
        throw new ApiError(404, 'Kutipan tidak ditemukan.');
      }
      snapshot.quotes.splice(idx, 1);
    });
  }
}

function assertValidId(val: unknown, label: string): void {
  if (typeof val !== 'string' || !VALID_ID_REGEX.test(val)) {
    throw new ApiError(400, `${label} tidak valid.`);
  }
}

function requireString(
  val: unknown,
  label: string,
  minLen: number,
  maxLen: number
): string {
  if (typeof val !== 'string') {
    throw new ApiError(400, `${label} wajib diisi.`);
  }
  const trimmed = val.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new ApiError(
      400,
      `${label} harus antara ${minLen} hingga ${maxLen} karakter.`
    );
  }
  return trimmed;
}

function optionalString(val: unknown, label: string, maxLen: number): string {
  if (val === undefined || val === null) return '';
  if (typeof val !== 'string') {
    throw new ApiError(400, `${label} harus berupa teks.`);
  }
  const trimmed = val.trim();
  if (trimmed.length > maxLen) {
    throw new ApiError(400, `${label} maksimal ${maxLen} karakter.`);
  }
  return trimmed;
}

function requireInt(val: unknown, label: string, min: number, max: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new ApiError(400, `${label} harus bilangan bulat antara ${min} dan ${max}.`);
  }
  return num;
}

function requireCategory(val: unknown): BookCategory {
  if (typeof val === 'string' && BOOK_CATEGORIES.includes(val as BookCategory)) {
    return val as BookCategory;
  }
  throw new ApiError(400, 'Kategori buku tidak valid.');
}

function optionalCoverTone(val: unknown): CoverTone {
  if (typeof val === 'string' && COVER_TONES.includes(val as CoverTone)) {
    return val as CoverTone;
  }
  return 'teal';
}

function requireMemberStatus(val: unknown): MemberStatus {
  if (val === 'Aktif' || val === 'Ditangguhkan') {
    return val;
  }
  throw new ApiError(400, 'Status anggota harus Aktif atau Ditangguhkan.');
}

export const libraryStore = new LibraryStore();
