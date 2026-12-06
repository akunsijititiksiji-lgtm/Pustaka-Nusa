import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AiChatHistoryItem,
  AiChatResponse,
  Book,
  LibrarySnapshot,
  UserRole,
} from '../src/types/library.ts';

function getAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function selectRelevantBooks(
  books: Book[],
  query: string,
  maxItems = 35
): Book[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);

  const scored = books.map((book) => {
    const haystack = [
      book.title,
      book.author,
      book.category,
      book.synopsis,
      book.rack,
      book.publisher,
    ]
      .join(' ')
      .toLowerCase();

    let score = book.availableCopies > 0 ? 1 : 0;
    for (const token of tokens) {
      if (book.title.toLowerCase().includes(token)) score += 6;
      if (book.category.toLowerCase().includes(token)) score += 5;
      if (book.author.toLowerCase().includes(token)) score += 4;
      if (haystack.includes(token)) score += 2;
    }
    return { book, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxItems).map((s) => s.book);
}

export async function askLibraryAssistant(params: {
  message: string;
  history: AiChatHistoryItem[];
  role: UserRole;
  memberId?: string;
  snapshot: LibrarySnapshot;
}): Promise<AiChatResponse> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY belum tersedia di server. Silakan periksa pengaturan Secrets.'
    );
  }

  const { message, history, role, memberId, snapshot } = params;

  const categorySummary = snapshot.books.reduce<Record<string, number>>(
    (acc, book) => {
      acc[book.category] = (acc[book.category] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const relevantBooks = selectRelevantBooks(snapshot.books, message, 36);
  const catalogContext = relevantBooks
    .map(
      (b) =>
        `[${b.id}] "${b.title}" oleh ${b.author} (${b.category}, ${b.year}, ${b.rack}, tersedia ${b.availableCopies}/${b.totalCopies}) — ${b.synopsis}`
    )
    .join('\n');

  const activeMember = memberId
    ? snapshot.members.find((m) => m.id === memberId)
    : undefined;
  const memberActiveLoans = activeMember
    ? snapshot.loans.filter(
        (l) => l.memberId === activeMember.id && l.status === 'Dipinjam'
      )
    : [];

  const memberContext = activeMember
    ? `Pengguna saat ini adalah anggota "${activeMember.name}" (${activeMember.memberCode}). Pinjaman aktifnya (${memberActiveLoans.length} buku): ${
        memberActiveLoans.length > 0
          ? memberActiveLoans
              .map((l) => `"${l.bookTitle}" (batas kembali ${l.dueDate})`)
              .join('; ')
          : 'belum ada'
      }.`
    : 'Pengguna sedang berada pada mode Admin Perpustakaan.';

  const systemInstruction = [
    'Kamu adalah Pustaka AI, asisten pustakawan ramah di perpustakaan digital "Pustaka Nusa — Digitalisasi Anak Penghayat".',
    'Aturan utama perpustakaan: Peminjaman buku GRATIS dan BEBAS DENDA keterlambatan.',
    'Selalu jawab dalam Bahasa Indonesia yang hangat, sopan, ringkas, dan jelas (maksimal 3-4 paragraf pendek).',
    `Ringkasan jumlah koleksi saat ini: total ${snapshot.books.length} judul (${Object.entries(
      categorySummary
    )
      .map(([cat, count]) => `${cat}: ${count}`)
      .join(', ')}).`,
    `Mode akses: ${role === 'admin' ? 'Admin Pengelola' : 'Anggota Pembaca'}. ${memberContext}`,
    'Gunakan HANYA buku dari daftar katalog berikut ketika merekomendasikan judul, sebutkan lokasi rak dan ketersediaannya secara akurat, serta masukkan ID buku yang benar pada field recommendedBookIds (maksimal 4 ID). Jangan mengarang buku yang tidak ada di daftar.',
    'Daftar buku relevan dari katalog:\n' + catalogContext,
  ].join('\n\n');

  const recentHistory = history
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Anggota' : 'Pustaka AI'}: ${h.text}`)
    .join('\n');

  const prompt = recentHistory
    ? `Riwayat percakapan singkat:\n${recentHistory}\n\nPertanyaan terbaru:\n${message}`
    : message;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description:
              'Jawaban ramah dalam Bahasa Indonesia untuk membantu anggota atau admin.',
          },
          recommendedBookIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Daftar hingga 4 ID buku (misalnya bk-komet-tereliye) dari konteks katalog yang paling relevan.',
          },
        },
        required: ['reply', 'recommendedBookIds'],
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  let parsed: { reply?: unknown; recommendedBookIds?: unknown } = {};
  try {
    parsed = JSON.parse(rawText) as {
      reply?: unknown;
      recommendedBookIds?: unknown;
    };
  } catch {
    parsed = { reply: rawText, recommendedBookIds: [] };
  }

  const reply =
    typeof parsed.reply === 'string' && parsed.reply.trim()
      ? parsed.reply.trim()
      : 'Maaf, saya belum dapat merangkum jawaban saat ini. Silakan ajukan pertanyaan lain seputar koleksi buku kami.';

  const idSet = Array.isArray(parsed.recommendedBookIds)
    ? parsed.recommendedBookIds.filter((id): id is string => typeof id === 'string')
    : [];

  const recommendedBooks = idSet
    .map((id) => snapshot.books.find((b) => b.id === id))
    .filter((b): b is Book => Boolean(b))
    .slice(0, 4);

  return {
    reply,
    recommendedBooks,
  };
}
