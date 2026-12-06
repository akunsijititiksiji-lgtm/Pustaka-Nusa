import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError, libraryStore } from './server/libraryStore.ts';
import { askLibraryAssistant } from './server/libraryAi.ts';
import { signAuthToken, verifyAuthToken } from './server/auth.ts';
import type { AiChatHistoryItem, AuthUser } from './src/types/library.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
}

function asyncRoute(
  handler: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req as AuthenticatedRequest, res, next)).catch(next);
  };
}

function parseBearerUser(req: Request): AuthUser | null {
  const header = req.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return verifyAuthToken(token);
}

function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = parseBearerUser(req);
  if (!user) {
    next(
      new ApiError(
        401,
        'Sesi login Anda belum aktif atau sudah berakhir. Silakan masuk terlebih dahulu.'
      )
    );
    return;
  }
  (req as AuthenticatedRequest).authUser = user;
  next();
}

function requireAdminRole(req: Request, _res: Response, next: NextFunction) {
  const user = parseBearerUser(req);
  if (!user) {
    next(
      new ApiError(
        401,
        'Silakan masuk sebagai Admin Perpustakaan untuk melakukan tindakan ini.'
      )
    );
    return;
  }
  if (user.role !== 'admin') {
    next(
      new ApiError(
        403,
        'Tindakan ini hanya tersedia untuk Admin Perpustakaan.'
      )
    );
    return;
  }
  (req as AuthenticatedRequest).authUser = user;
  next();
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get(
    '/api/library/auth/status',
    asyncRoute(async (_req, res) => {
      const status = await libraryStore.getAuthStatus();
      res.json(status);
    })
  );

  app.post(
    '/api/library/auth/register',
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const member = await libraryStore.registerMember(body);
      const user: AuthUser = {
        role: 'member',
        memberId: member.id,
        name: member.name,
        memberCode: member.memberCode,
      };
      const token = signAuthToken(user);
      res.status(201).json({ token, user });
    })
  );

  app.post(
    '/api/library/auth/member-login',
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const member = await libraryStore.authenticateMember(
        typeof body.email === 'string' ? body.email : '',
        typeof body.password === 'string' ? body.password : ''
      );
      const user: AuthUser = {
        role: 'member',
        memberId: member.id,
        name: member.name,
        memberCode: member.memberCode,
      };
      const token = signAuthToken(user);
      res.json({ token, user });
    })
  );

  app.post(
    '/api/library/auth/member-demo',
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const memberId =
        typeof body.memberId === 'string' ? body.memberId : 'mem-ratna';
      const member = await libraryStore.loginDemoMember(memberId);
      const user: AuthUser = {
        role: 'member',
        memberId: member.id,
        name: member.name,
        memberCode: member.memberCode,
      };
      const token = signAuthToken(user);
      res.json({ token, user });
    })
  );

  app.post(
    '/api/library/auth/admin-claim',
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const password = typeof body.password === 'string' ? body.password : '';
      await libraryStore.claimAdminPassword(password);
      const user: AuthUser = {
        role: 'admin',
        name: 'Pengelola Pustaka Nusa',
      };
      const token = signAuthToken(user);
      res.status(201).json({ token, user });
    })
  );

  app.post(
    '/api/library/auth/admin-login',
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const passcode = typeof body.password === 'string' ? body.password : '';
      await libraryStore.verifyAdminLogin(passcode);
      const user: AuthUser = {
        role: 'admin',
        name: 'Pengelola Pustaka Nusa',
      };
      const token = signAuthToken(user);
      res.json({ token, user });
    })
  );

  app.get(
    '/api/library',
    asyncRoute(async (req, res) => {
      const authUser = parseBearerUser(req);
      const snapshot = await libraryStore.getScopedSnapshot(authUser);
      res.json(snapshot);
    })
  );

  app.post(
    '/api/library/reset',
    requireAdminRole,
    asyncRoute(async (_req, res) => {
      const snapshot = await libraryStore.resetToDefault();
      res.json(snapshot);
    })
  );

  app.post(
    '/api/library/books',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const book = await libraryStore.createBook(body);
      res.status(201).json(book);
    })
  );

  app.put(
    '/api/library/books/:id',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const book = await libraryStore.updateBook(String(req.params.id ?? ''), body);
      res.json(book);
    })
  );

  app.delete(
    '/api/library/books/:id',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      await libraryStore.deleteBook(String(req.params.id ?? ''));
      res.status(204).end();
    })
  );

  app.post(
    '/api/library/members',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const member = await libraryStore.createMember(body);
      res.status(201).json(member);
    })
  );

  app.put(
    '/api/library/members/:id',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const member = await libraryStore.updateMember(String(req.params.id ?? ''), body);
      res.json(member);
    })
  );

  app.delete(
    '/api/library/members/:id',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      await libraryStore.deleteMember(String(req.params.id ?? ''));
      res.status(204).end();
    })
  );

  app.post(
    '/api/library/loans',
    requireAuth,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? { ...req.body } : {};
      if (req.authUser?.role === 'member' && req.authUser.memberId) {
        body.memberId = req.authUser.memberId;
      }
      const loan = await libraryStore.createLoan(body);
      res.status(201).json(loan);
    })
  );

  app.post(
    '/api/library/loans/:id/return',
    requireAuth,
    asyncRoute(async (req, res) => {
      const loan = await libraryStore.returnLoan(
        String(req.params.id ?? ''),
        req.authUser
      );
      res.json(loan);
    })
  );

  app.post(
    '/api/library/loans/:id/extend',
    requireAuth,
    asyncRoute(async (req, res) => {
      const loan = await libraryStore.extendLoan(
        String(req.params.id ?? ''),
        7,
        req.authUser
      );
      res.json(loan);
    })
  );

  app.post(
    '/api/library/quotes',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const quote = await libraryStore.createQuote(body);
      res.status(201).json(quote);
    })
  );

  app.delete(
    '/api/library/quotes/:id',
    requireAdminRole,
    asyncRoute(async (req, res) => {
      await libraryStore.deleteQuote(String(req.params.id ?? ''));
      res.status(204).end();
    })
  );

  app.post(
    '/api/library/ai/chat',
    requireAuth,
    asyncRoute(async (req, res) => {
      const body = isPlainObject(req.body) ? req.body : {};
      const message =
        typeof body.message === 'string' ? body.message.trim() : '';
      if (!message || message.length > 1000) {
        throw new ApiError(
          400,
          'Pertanyaan untuk Pustaka AI harus antara 1 hingga 1.000 karakter.'
        );
      }

      const authUser = req.authUser!;
      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: AiChatHistoryItem[] = rawHistory
        .filter(
          (item): item is AiChatHistoryItem =>
            isPlainObject(item) &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.text === 'string'
        )
        .slice(-8)
        .map((item) => ({
          role: item.role,
          text: item.text.slice(0, 1000),
        }));

      const snapshot = await libraryStore.getScopedSnapshot(authUser);
      const result = await askLibraryAssistant({
        message,
        history,
        role: authUser.role,
        memberId: authUser.role === 'member' ? authUser.memberId : undefined,
        snapshot,
      });
      res.json(result);
    })
  );

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ApiError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('Library API error:', err);
    const msg =
      err instanceof Error && err.message
        ? err.message
        : 'Terjadi kesalahan pada server perpustakaan.';
    res.status(500).json({ error: msg });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pustaka Nusa server running on http://0.0.0.0:${PORT}`);
  });
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
