import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import { z } from 'zod';
import mockRouter from './src/api/mockRouter.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createAuditAnnotation,
  createAuditExport,
  getAuditHistory,
} from './src/db/auditRepository.ts';
import { VERIFIED_REGISTRY } from './src/data/verifiedRegistry.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '1mb' }));

// Static registry CSV assets accessible in both dev & prod
app.use(
  '/assets/aistudio',
  express.static(path.join(__dirname, 'public', 'assets', 'aistudio'))
);

// Read-Only Registry & Mockup Bus API
app.use('/api/v1/mock', mockRouter);

// Cloud SQL Audit API validation schemas
const createExportSchema = z.object({
  exportType: z.enum(['csv_download', 'google_drive_csv', 'google_sheets', 'google_slides']),
  title: z.string().trim().min(1).max(200),
  registryCodeCount: z.number().int().min(1).max(500),
  unverifiedImpactPct: z.number().min(0).max(100),
  externalResourceId: z.string().trim().max(255).nullable().optional(),
  externalUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('https://'), 'URL must use HTTPS')
    .nullable()
    .optional(),
});

const createAnnotationSchema = z.object({
  registryCode: z.string().trim().regex(/^R-\d{3}$/),
  note: z.string().trim().min(2).max(1000),
});

app.get('/api/audit/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const history = await getAuditHistory(uid);
    res.json(history);
  } catch (error: unknown) {
    console.error('Audit history error:', error);
    res.status(500).json({ error: 'Failed to load audit history' });
  }
});

app.post('/api/audit/exports', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createExportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid export payload', issues: parsed.error.issues });
    return;
  }
  if (parsed.data.unverifiedImpactPct > 10) {
    res.status(422).json({
      error: 'Rejected by Anti-Haltura threshold: unverifiedImpactPct exceeds 10% limit.',
    });
    return;
  }

  try {
    if (!req.dbUserId) {
      res.status(401).json({ error: 'User profile not synchronized' });
      return;
    }
    const created = await createAuditExport({
      userId: req.dbUserId,
      exportType: parsed.data.exportType,
      title: parsed.data.title,
      registryCodeCount: parsed.data.registryCodeCount,
      unverifiedImpactPct: parsed.data.unverifiedImpactPct.toFixed(2),
      externalResourceId: parsed.data.externalResourceId ?? null,
      externalUrl: parsed.data.externalUrl ?? null,
    });
    res.status(201).json({ export: created });
  } catch (error: unknown) {
    console.error('Audit export error:', error);
    res.status(500).json({ error: 'Failed to record audit export' });
  }
});

app.post('/api/audit/annotations', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createAnnotationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid annotation payload', issues: parsed.error.issues });
    return;
  }
  const knownCode = VERIFIED_REGISTRY.some((r) => r.code === parsed.data.registryCode);
  if (!knownCode) {
    res.status(400).json({ error: `Unknown registry code: ${parsed.data.registryCode}` });
    return;
  }

  try {
    if (!req.dbUserId) {
      res.status(401).json({ error: 'User profile not synchronized' });
      return;
    }
    const created = await createAuditAnnotation({
      userId: req.dbUserId,
      registryCode: parsed.data.registryCode,
      note: parsed.data.note,
    });
    res.status(201).json({ annotation: created });
  } catch (error: unknown) {
    console.error('Audit annotation error:', error);
    res.status(500).json({ error: 'Failed to save annotation' });
  }
});

// Vite dev middleware or production static serving
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distDir = path.join(__dirname, 'dist');
  app.use(express.static(distDir));
  app.all(/.*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
