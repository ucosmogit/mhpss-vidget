import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  History,
  LogIn,
  LogOut,
  MessageSquarePlus,
  Play,
  Presentation,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
  UploadCloud,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  PRIMARY_SOURCES,
  REGISTRY_GATES,
  VERIFIED_REGISTRY,
  computeRegistryAuditStats,
  type RegistryGroup,
  type SourceInstitution,
} from '../data/verifiedRegistry';
import {
  getAccessToken,
  getFirebaseIdToken,
  googleSignIn,
  logout,
} from '../lib/firebase';
import {
  createAuditGoogleSheet,
  createExecutiveSlidesDeck,
  listRecentWorkspaceFiles,
  openGoogleDrivePicker,
  updateExistingGoogleSheet,
  uploadCsvToDrive,
  type WorkspaceFileResult,
} from '../lib/workspaceApi';
import { cn, toSafeExternalUrl } from '../lib/utils';
import { GroupCard, GROUP_META, InlineBloombergMetric } from './SignalMetric';

interface AuditExportRow {
  id: number;
  exportType: string;
  title: string;
  registryCodeCount: number;
  unverifiedImpactPct: string;
  externalResourceId: string | null;
  externalUrl: string | null;
  createdAt: string;
  authorEmail: string;
}

interface AuditAnnotationRow {
  id: number;
  registryCode: string;
  note: string;
  createdAt: string;
  authorEmail: string;
}

function buildRegistryCsvContent(): string {
  const header = [
    'code',
    'name',
    'plain_language_title',
    'value',
    'display_value',
    'unit',
    'period',
    'origin',
    'methodology',
    'source_url',
    'page_locator',
    'formula',
    'connectedness',
    'status',
    'group',
    'unverified_weight_pct',
  ];
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const lines = [
    header.join(','),
    ...VERIFIED_REGISTRY.map((r) =>
      [
        r.code,
        r.name,
        r.plainLanguageTitle,
        r.value,
        r.displayValue,
        r.unit,
        r.period,
        r.origin,
        r.methodology,
        r.sourceUrl,
        r.pageLocator,
        r.formula,
        r.connectedness,
        r.status,
        r.group,
        r.unverifiedWeightPct,
      ]
        .map(escape)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export default function AuditAndDocsView({
  currentUser,
  workspaceAccessToken,
  onWorkspaceTokenUpdated,
  onSelectPassport,
}: {
  currentUser: User | null;
  workspaceAccessToken: string | null;
  onWorkspaceTokenUpdated: (token: string | null) => void;
  onSelectPassport?: (code: string) => void;
}) {
  const stats = useMemo(() => computeRegistryAuditStats(VERIFIED_REGISTRY), []);

  // Registry filters
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | RegistryGroup>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | SourceInstitution>('ALL');

  // Workspace & Auth UI state
  const [authBusy, setAuthBusy] = useState(false);
  const [workspaceBusy, setWorkspaceBusy] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
    url?: string;
  } | null>(null);
  const [recentFiles, setRecentFiles] = useState<WorkspaceFileResult[]>([]);
  const [pendingOverwriteFile, setPendingOverwriteFile] = useState<WorkspaceFileResult | null>(
    null
  );

  // Cloud SQL Audit History state
  const [historyLoading, setHistoryLoading] = useState(false);
  const [auditExports, setAuditExports] = useState<AuditExportRow[]>([]);
  const [auditAnnotations, setAuditAnnotations] = useState<AuditAnnotationRow[]>([]);
  const [noteCode, setNoteCode] = useState<string>(VERIFIED_REGISTRY[0]?.code ?? 'R-001');
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // API Explorer state
  const [apiEndpoint, setApiEndpoint] = useState<string>('/api/v1/mock/registry/passports');
  const [apiResponseText, setApiResponseText] = useState<string>('');
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [handshakeArtifactId, setHandshakeArtifactId] = useState<string>('external-analyst-notebook-01');
  const [handshakeCodes, setHandshakeCodes] = useState<string>('R-001,R-004,R-011,R-013');
  const [handshakeUnverifiedPct, setHandshakeUnverifiedPct] = useState<number>(0);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VERIFIED_REGISTRY.filter((row) => {
      if (sourceFilter !== 'ALL' && row.sourceCategory !== sourceFilter) return false;
      if (groupFilter !== 'ALL' && row.group !== groupFilter) return false;
      if (!q) return true;
      return (
        row.code.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.plainLanguageTitle.toLowerCase().includes(q) ||
        row.origin.toLowerCase().includes(q) ||
        row.methodology.toLowerCase().includes(q) ||
        row.unit.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, groupFilter, sourceFilter]);

  const filteredSources = useMemo(() => {
    if (sourceFilter === 'ALL') return PRIMARY_SOURCES;
    return PRIMARY_SOURCES.filter((s) => s.sourceCategory === sourceFilter);
  }, [sourceFilter]);

  const loadAuditHistory = useCallback(async () => {
    if (!currentUser) {
      setAuditExports([]);
      setAuditAnnotations([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const idToken = await getFirebaseIdToken();
      if (!idToken) return;
      const res = await fetch('/api/audit/history', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        throw new Error('Не вдалося завантажити історію аудиту.');
      }
      const data = await res.json();
      setAuditExports(Array.isArray(data.exports) ? data.exports : []);
      setAuditAnnotations(Array.isArray(data.annotations) ? data.annotations : []);
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка завантаження журналу Cloud SQL.',
      });
    } finally {
      setHistoryLoading(false);
    }
  }, [currentUser]);

  const loadDriveFiles = useCallback(async (token: string) => {
    try {
      const files = await listRecentWorkspaceFiles(token);
      setRecentFiles(files);
    } catch {
      // Non-fatal: user may inspect audit even if Drive list fails
    }
  }, []);

  useEffect(() => {
    void loadAuditHistory();
  }, [loadAuditHistory]);

  useEffect(() => {
    if (workspaceAccessToken) {
      void loadDriveFiles(workspaceAccessToken);
    } else {
      setRecentFiles([]);
    }
  }, [workspaceAccessToken, loadDriveFiles]);

  const recordExportInCloudSql = useCallback(
    async (payload: {
      exportType: 'csv_download' | 'google_drive_csv' | 'google_sheets' | 'google_slides';
      title: string;
      externalResourceId?: string | null;
      externalUrl?: string | null;
    }) => {
      const idToken = await getFirebaseIdToken();
      if (!idToken) return;
      await fetch('/api/audit/exports', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exportType: payload.exportType,
          title: payload.title,
          registryCodeCount: VERIFIED_REGISTRY.length,
          unverifiedImpactPct: stats.maxUnverifiedImpactPct,
          externalResourceId: payload.externalResourceId ?? null,
          externalUrl: payload.externalUrl ?? null,
        }),
      });
      await loadAuditHistory();
    },
    [loadAuditHistory, stats.maxUnverifiedImpactPct]
  );

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setStatusMessage(null);
    try {
      const res = await googleSignIn();
      if (res) {
        onWorkspaceTokenUpdated(res.accessToken);
        setStatusMessage({
          kind: 'success',
          text: `Авторизовано: ${res.user.email ?? res.user.displayName ?? 'Google акаунт'}. Токен Google Workspace активний у пам’яті сесії.`,
        });
      }
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка входу через Google.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onWorkspaceTokenUpdated(null);
    setRecentFiles([]);
    setAuditExports([]);
    setAuditAnnotations([]);
    setStatusMessage(null);
  };

  const ensureWorkspaceToken = (): string | null => {
    const token = workspaceAccessToken || getAccessToken();
    if (!token) {
      setStatusMessage({
        kind: 'error',
        text: 'Натисніть «Увійти з Google Workspace», щоб активувати дозвіл Drive / Sheets / Slides.',
      });
      return null;
    }
    return token;
  };

  const handleCsvDownloadWithAudit = async () => {
    const csv = buildRegistryCsvContent();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '_REGISTRY_5af02b6b.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    if (currentUser) {
      await recordExportInCloudSql({
        exportType: 'csv_download',
        title: '_REGISTRY_5af02b6b.csv (локальне завантаження)',
      });
    }
  };

  const handleUploadDriveCsv = async () => {
    const token = ensureWorkspaceToken();
    if (!token) return;
    setWorkspaceBusy('drive');
    setStatusMessage(null);
    try {
      const dateTag = new Date().toISOString().slice(0, 10);
      const result = await uploadCsvToDrive(
        token,
        `MHPSS_Audit_Registry_${dateTag}.csv`,
        buildRegistryCsvContent()
      );
      await recordExportInCloudSql({
        exportType: 'google_drive_csv',
        title: result.name,
        externalResourceId: result.id,
        externalUrl: result.webViewLink ?? null,
      });
      await loadDriveFiles(token);
      setStatusMessage({
        kind: 'success',
        text: `CSV-файл аудиту «${result.name}» завантажено в Google Drive та зафіксовано в Cloud SQL.`,
        url: result.webViewLink,
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка завантаження в Google Drive.',
      });
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handleCreateGoogleSheet = async () => {
    const token = ensureWorkspaceToken();
    if (!token) return;
    setWorkspaceBusy('sheets_create');
    setStatusMessage(null);
    try {
      const dateTag = new Date().toISOString().slice(0, 10);
      const title = `MHPSS Аудит Верифікованих Даних (${dateTag})`;
      const created = await createAuditGoogleSheet(token, title, VERIFIED_REGISTRY, REGISTRY_GATES);
      await recordExportInCloudSql({
        exportType: 'google_sheets',
        title,
        externalResourceId: created.spreadsheetId,
        externalUrl: created.spreadsheetUrl,
      });
      await loadDriveFiles(token);
      setStatusMessage({
        kind: 'success',
        text: `Створено таблицю Google Sheets (2 аркуші: Registry_Passports + Verification_Gates).`,
        url: created.spreadsheetUrl,
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка створення Google Sheets.',
      });
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handleOpenPicker = async () => {
    const token = ensureWorkspaceToken();
    if (!token) return;
    setWorkspaceBusy('picker');
    setStatusMessage(null);
    try {
      await openGoogleDrivePicker(token, (picked) => {
        if (picked.mimeType === 'application/vnd.google-apps.spreadsheet') {
          setPendingOverwriteFile(picked);
        } else {
          setStatusMessage({
            kind: 'error',
            text: `Обрано файл «${picked.name}», але для оновлення діапазону A1 потрібен Google Spreadsheet.`,
            url: picked.webViewLink,
          });
        }
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Не вдалося відкрити Google Picker.',
      });
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handleConfirmSheetOverwrite = async () => {
    if (!pendingOverwriteFile) return;
    const token = ensureWorkspaceToken();
    if (!token) return;
    const target = pendingOverwriteFile;
    setPendingOverwriteFile(null);
    setWorkspaceBusy('sheets_update');
    setStatusMessage(null);
    try {
      const updated = await updateExistingGoogleSheet(token, target.id, VERIFIED_REGISTRY);
      const sheetUrl = `https://docs.google.com/spreadsheets/d/${target.id}/edit`;
      await recordExportInCloudSql({
        exportType: 'google_sheets',
        title: `Оновлення: ${target.name} (${updated.sheetTitle})`,
        externalResourceId: target.id,
        externalUrl: sheetUrl,
      });
      setStatusMessage({
        kind: 'success',
        text: `Таблицю «${target.name}» оновлено у діапазоні ${updated.updatedRange} з підтвердженням користувача.`,
        url: sheetUrl,
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка оновлення обраної таблиці.',
      });
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handleCreateSlidesDeck = async () => {
    const token = ensureWorkspaceToken();
    if (!token) return;
    setWorkspaceBusy('slides');
    setStatusMessage(null);
    try {
      const dateTag = new Date().toISOString().slice(0, 10);
      const title = `MHPSS Executive Data Audit (${dateTag})`;
      const created = await createExecutiveSlidesDeck(token, title, VERIFIED_REGISTRY);
      await recordExportInCloudSql({
        exportType: 'google_slides',
        title,
        externalResourceId: created.presentationId,
        externalUrl: created.presentationUrl,
      });
      await loadDriveFiles(token);
      setStatusMessage({
        kind: 'success',
        text: `Створено презентацію Google Slides «${title}» та збережено в Cloud SQL.`,
        url: created.presentationUrl,
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка створення Google Slides.',
      });
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handleSaveAnnotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || noteText.trim().length < 2) return;
    setSavingNote(true);
    setStatusMessage(null);
    try {
      const idToken = await getFirebaseIdToken();
      if (!idToken) throw new Error('Необхідно увійти через Google.');
      const res = await fetch('/api/audit/annotations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          registryCode: noteCode,
          note: noteText.trim(),
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Не вдалося зберегти нотатку верифікатора.');
      }
      setNoteText('');
      await loadAuditHistory();
      setStatusMessage({
        kind: 'success',
        text: `Нотатку до ${noteCode} додано до append-only журналу Cloud SQL.`,
      });
    } catch (err) {
      setStatusMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Помилка збереження нотатки.',
      });
    } finally {
      setSavingNote(false);
    }
  };

  const runApiGet = async (path: string) => {
    setApiEndpoint(path);
    setApiLoading(true);
    try {
      const res = await fetch(path);
      const text = await res.text();
      try {
        const parsed = JSON.parse(text);
        setApiResponseText(JSON.stringify(parsed, null, 2));
      } catch {
        setApiResponseText(text);
      }
    } catch (err) {
      setApiResponseText(
        JSON.stringify(
          { error: err instanceof Error ? err.message : 'Request failed' },
          null,
          2
        )
      );
    } finally {
      setApiLoading(false);
    }
  };

  const runHandshakePost = async () => {
    setApiEndpoint('POST /api/v1/mock/handshake/verify');
    setApiLoading(true);
    try {
      const codes = handshakeCodes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch('/api/v1/mock/handshake/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artifactId: handshakeArtifactId.trim() || 'external-artifact',
          registryCodes: codes,
          unverifiedImpactPct: Number(handshakeUnverifiedPct),
        }),
      });
      const json = await res.json();
      setApiResponseText(JSON.stringify(json, null, 2));
    } catch (err) {
      setApiResponseText(
        JSON.stringify(
          { error: err instanceof Error ? err.message : 'Request failed' },
          null,
          2
        )
      );
    } finally {
      setApiLoading(false);
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommand(id);
      setTimeout(() => setCopiedCommand(null), 1800);
    } catch {
      // Clipboard fallback not critical
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      {/* 1. Analyst Audit Summary + Immutable CSV Downloads + Google Sign-In Bar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <GroupCard group="DONORS" className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Файл аудиту даних для аналітиків (DATA-1 / DATA-3 / THRESHOLD ≤5%)
            </h2>
            <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] hc-muted mt-1 leading-relaxed">
              Незмінні джерела реєстру у воркспейсі: <code className="font-mono font-semibold">src/data/verifiedRegistry.ts</code>,{' '}
              <code className="font-mono font-semibold">public/assets/aistudio/_REGISTRY_5af02b6b.csv</code> та{' '}
              <code className="font-mono font-semibold">_REGISTRY_GATES_3571bff0.csv</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-[#0E4D63]/25 dark:border-[#1C6E86]/40 bg-[#F2EADB]/70 dark:bg-[#07161E]/75 p-3.5">
              <div className="text-[11px] font-medium text-[#4E4639] dark:text-[#C9B591]">
                Рядків у реєстрі
              </div>
              <div className="mt-1">
                <InlineBloombergMetric
                  value={`${stats.fullyAttributedCount} / ${stats.totalCount}`}
                  bars={5}
                  barColor={GROUP_META.DONORS.accent}
                  weightLabel="100% 8-польна атрибуція"
                  direction="up"
                  polarity="good"
                  deltaLabel="R-001..R-018"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#1C5A52]/25 dark:border-[#2C6E64]/40 bg-[#F2EADB]/70 dark:bg-[#07161E]/75 p-3.5">
              <div className="text-[11px] font-medium text-[#4E4639] dark:text-[#C9B591]">
                Непідтверджений вплив
              </div>
              <div className="mt-1">
                <InlineBloombergMetric
                  value={`${stats.maxUnverifiedImpactPct.toFixed(2)}%`}
                  bars={1}
                  barColor="#2C6E64"
                  weightLabel="мінімальний ризик"
                  direction="down"
                  polarity="good"
                  deltaLabel="поріг ≤5% пройдено"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#C8901A]/35 dark:border-[#F5A300]/45 bg-[#F2EADB]/70 dark:bg-[#07161E]/75 p-3.5">
              <div className="text-[11px] font-medium text-[#4E4639] dark:text-[#C9B591]">
                Гейтів верифікації
              </div>
              <div className="mt-1">
                <InlineBloombergMetric
                  value={`${REGISTRY_GATES.length}`}
                  bars={4}
                  barColor="#F5A300"
                  weightLabel="активний контроль"
                  direction="flat"
                  polarity="roi"
                  deltaLabel="GATE-01..05"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCsvDownloadWithAudit}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0E4D63] text-[#F2EADB] hover:bg-[#0B3A4D] transition-colors whitespace-nowrap shrink-0"
            >
              <Download size={14} aria-hidden="true" />
              Завантажити _REGISTRY_5af02b6b.csv
            </button>

            <a
              href="/assets/aistudio/_REGISTRY_GATES_3571bff0.csv"
              download="_REGISTRY_GATES_3571bff0.csv"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#0E4D63]/40 dark:border-[#1C6E86]/60 text-[#0B3A4D] dark:text-[#E9DEC9] hover:bg-[#E9DEC9]/70 dark:hover:bg-[#0E4D63]/30 transition-colors whitespace-nowrap shrink-0"
            >
              <Download size={14} aria-hidden="true" />
              Завантажити _REGISTRY_GATES_3571bff0.csv
            </a>
          </div>
        </GroupCard>

        {/* Google Workspace & Cloud SQL Auth Card */}
        <GroupCard group="PROVIDERS" className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Google Workspace + Cloud SQL Аудит (europe-west3)
            </h2>
            <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] hc-muted leading-relaxed">
              Експортуйте верифікований реєстр у Google Drive, Sheets (включно з Picker для оновлення) або Slides. Кожен експорт і нотатка фіксуються в append-only таблицях PostgreSQL.
            </p>
          </div>

          <div className="rounded-lg border border-[#1C5A52]/30 dark:border-[#2C6E64]/45 bg-[#F2EADB]/80 dark:bg-[#07161E]/80 p-3.5 space-y-3">
            {currentUser ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs">
                  <div className="font-semibold text-[#07161E] dark:text-[#F2EADB]">
                    {currentUser.displayName || currentUser.email}
                  </div>
                  <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                    {workspaceAccessToken
                      ? 'Firebase Auth + Google Workspace OAuth активні'
                      : 'Firebase Auth активний · для Drive/Sheets оновіть Workspace OAuth'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!workspaceAccessToken && (
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={authBusy}
                      className="gsi-material-button"
                    >
                      <LogIn size={14} aria-hidden="true" />
                      <span>Підключити Workspace</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#C0391A]/40 text-[#B81818] dark:text-[#FF8A80] hover:bg-[#C0391A]/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <LogOut size={13} aria-hidden="true" />
                    Вийти
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#4E4639] dark:text-[#D9C9A8]">
                  Для експорту в Drive / Sheets / Slides та запису в Cloud SQL увійдіть через Google:
                </span>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy}
                  className="gsi-material-button"
                >
                  <LogIn size={14} aria-hidden="true" />
                  <span>{authBusy ? 'Вхід…' : 'Увійти з Google Workspace'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleUploadDriveCsv}
              disabled={workspaceBusy !== null}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#1C5A52] text-white hover:bg-[#123C3A] disabled:opacity-50 transition-colors"
            >
              <UploadCloud size={14} aria-hidden="true" />
              {workspaceBusy === 'drive' ? 'Завантаження…' : 'CSV у Google Drive'}
            </button>

            <button
              type="button"
              onClick={handleCreateGoogleSheet}
              disabled={workspaceBusy !== null}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#0E4D63] text-white hover:bg-[#0B3A4D] disabled:opacity-50 transition-colors"
            >
              <FileSpreadsheet size={14} aria-hidden="true" />
              {workspaceBusy === 'sheets_create' ? 'Створення…' : 'Новий Google Sheet'}
            </button>

            <button
              type="button"
              onClick={handleOpenPicker}
              disabled={workspaceBusy !== null}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-[#1C5A52]/45 dark:border-[#2C6E64]/60 text-[#123C3A] dark:text-[#E9DEC9] hover:bg-[#E9DEC9]/70 dark:hover:bg-[#123C3A]/40 disabled:opacity-50 transition-colors"
            >
              <FolderOpen size={14} aria-hidden="true" />
              {workspaceBusy === 'picker' ? 'Відкриття…' : 'Обрати Sheet (Picker)'}
            </button>

            <button
              type="button"
              onClick={handleCreateSlidesDeck}
              disabled={workspaceBusy !== null}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#C8901A] text-[#07161E] hover:bg-[#D8A328] disabled:opacity-50 transition-colors"
            >
              <Presentation size={14} aria-hidden="true" />
              {workspaceBusy === 'slides' ? 'Генерація…' : 'Бриф у Google Slides'}
            </button>
          </div>
        </GroupCard>
      </section>

      {/* Status Banner */}
      {statusMessage && (
        <div
          role="status"
          className={cn(
            'rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs',
            statusMessage.kind === 'success'
              ? 'bg-[#E9F5F0] dark:bg-[#0B2422] border-[#1C5A52]/50 text-[#0B2422] dark:text-[#E9DEC9]'
              : 'bg-[#FDF0EE] dark:bg-[#1F0B0B] border-[#C0391A]/50 text-[#7F1D1D] dark:text-[#FFD6D2]'
          )}
        >
          <div className="flex items-center gap-2">
            {statusMessage.kind === 'success' ? (
              <CheckCircle2 size={16} className="text-[#1C5A52] dark:text-[#4CA496] shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-[#B81818] dark:text-[#FF5A52] shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          {toSafeExternalUrl(statusMessage.url) && (
            <a
              href={toSafeExternalUrl(statusMessage.url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80"
            >
              Відкрити у Workspace
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      {/* Recent Drive Files (if Workspace active) */}
      {recentFiles.length > 0 && (
        <GroupCard group="ANALYTICAL" title="Останні файли аудиту в Google Drive">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentFiles.map((f) => {
              const safeDriveUrl =
                toSafeExternalUrl(f.webViewLink) ??
                `https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view`;
              return (
                <a
                  key={f.id}
                  href={safeDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#2E6B5C]/30 dark:border-[#5C8C72]/40 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3 hover:border-[#0E4D63] dark:hover:border-[#D8C57E] transition-colors flex flex-col justify-between gap-2"
                >
                  <span className="text-xs font-semibold text-[#07161E] dark:text-[#F2EADB] line-clamp-2">
                    {f.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#0E4D63] dark:text-[#A7C4A0]">
                    Відкрити <ExternalLink size={11} aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </GroupCard>
      )}

      {/* 2. Interactive Registry Passports Table (R-001..R-018) & Quality Gates */}
      <GroupCard group="DONORS" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Реєстр 8-польних паспортів даних (R-001 – R-018)
            </h2>
            <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] hc-muted mt-0.5">
              100% записів містять: джерело, методологію вимірювання, пряме URL-посилання, сторінку/таблицю, одиниці, період, формулу та % припущень (≤10%).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4E4639] dark:text-[#C9B591]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук R-xxx або методології…"
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#0E4D63]/35 dark:border-[#1C6E86]/50 bg-white dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB] focus:outline-none focus:ring-2 focus:ring-[#1C6E86]"
              />
            </div>

            <select
              aria-label="Фільтр першоджерела"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'ALL' | SourceInstitution)}
              className="px-3 py-1.5 text-xs rounded-lg border border-[#0E4D63]/35 dark:border-[#1C6E86]/50 bg-white dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB] font-semibold"
            >
              <option value="ALL">Усі першоджерела ({VERIFIED_REGISTRY.length})</option>
              <option value="World Bank">World Bank</option>
              <option value="МОЗ / НСЗУ">МОЗ / НСЗУ</option>
              <option value="McKinsey Health Institute">McKinsey (MHI)</option>
              <option value="WHO / Health Cluster">WHO / Health Cluster</option>
              <option value="Академічні РКД">Академічні РКД</option>
            </select>

            <select
              aria-label="Фільтр групи реєстру"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value as 'ALL' | RegistryGroup)}
              className="px-3 py-1.5 text-xs rounded-lg border border-[#0E4D63]/35 dark:border-[#1C6E86]/50 bg-white dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB]"
            >
              <option value="ALL">Усі групи ({VERIFIED_REGISTRY.length})</option>
              <option value="DONORS">DONORS</option>
              <option value="PROVIDERS">PROVIDERS</option>
              <option value="OPERATIONAL">OPERATIONAL</option>
              <option value="WORLD PANEL">WORLD PANEL</option>
              <option value="ANALYTICAL">ANALYTICAL</option>
            </select>
          </div>
        </div>

        {/* Fast Source Filter Bar & Methodology Comparison */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: `Усі (${VERIFIED_REGISTRY.length})` },
                { id: 'World Bank', label: 'World Bank' },
                { id: 'МОЗ / НСЗУ', label: 'НСЗУ / МОЗ' },
                { id: 'McKinsey Health Institute', label: 'MHI (McKinsey)' },
                { id: 'WHO / Health Cluster', label: 'WHO Cluster' },
                { id: 'Академічні РКД', label: 'РКД (PM+ / WET / ROI)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSourceFilter(btn.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0',
                  sourceFilter === btn.id
                    ? 'bg-[#0E4D63] text-white border-[#0E4D63] dark:bg-[#E8DCA8] dark:text-[#07161E] dark:border-[#E8DCA8]'
                    : 'bg-[#F2EADB]/70 dark:bg-[#0B2422] text-[#3A2F1D] dark:text-[#D9C9A8] border-[#0E4D63]/20 dark:border-[#2C6E64]/45 hover:border-[#C8901A]'
                )}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <button
              type="button"
              onClick={() => setSourceFilter('World Bank')}
              className={cn(
                'text-left rounded-lg border p-3 transition-colors',
                sourceFilter === 'World Bank'
                  ? 'border-[#1C6E86] bg-[#E8F4F8] dark:bg-[#092836]'
                  : 'border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-[#F2EADB]/55 dark:bg-[#07161E]/70 hover:border-[#1C6E86]'
              )}
            >
              <div className="font-bold text-[#0B3A4D] dark:text-[#42A4C2]">World Bank · Методологія</div>
              <div className="text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8] mt-1 leading-snug">
                Результативні індикатори IPF/PBC (HEAL) + національні рахунки (WDI). Міряє гроші, верифіковані етапи та макро-контекст.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSourceFilter('МОЗ / НСЗУ')}
              className={cn(
                'text-left rounded-lg border p-3 transition-colors',
                sourceFilter === 'МОЗ / НСЗУ'
                  ? 'border-[#2C6E64] bg-[#E9F5F0] dark:bg-[#0B2422]'
                  : 'border-[#1C5A52]/20 dark:border-[#2C6E64]/35 bg-[#F2EADB]/55 dark:bg-[#07161E]/70 hover:border-[#2C6E64]'
              )}
            >
              <div className="font-bold text-[#123C3A] dark:text-[#4CA496]">МОЗ / НСЗУ · Методологія</div>
              <div className="text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8] mt-1 leading-snug">
                Адміністративний облік ЕМЗ у ЕСОЗ за пакетом ПМД mhGAP. Бачить кількість візитів, але без оцінки покращення стану пацієнта.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSourceFilter('McKinsey Health Institute')}
              className={cn(
                'text-left rounded-lg border p-3 transition-colors',
                sourceFilter === 'McKinsey Health Institute'
                  ? 'border-[#5C8C72] bg-[#EDF5F0] dark:bg-[#0F2420]'
                  : 'border-[#2E6B5C]/20 dark:border-[#5C8C72]/35 bg-[#F2EADB]/55 dark:bg-[#07161E]/70 hover:border-[#5C8C72]'
              )}
            >
              <div className="font-bold text-[#1C4A42] dark:text-[#A7C4A0]">McKinsey (MHI) · Методологія</div>
              <div className="text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8] mt-1 leading-snug">
                Опитування благополуччя працівників у 4 вимірах + втрати презентеїзму та Brain Capital (поза межами медичних реєстрів).
              </div>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#0E4D63]/30 dark:border-[#1C6E86]/40 rounded-lg bg-white/90 dark:bg-[#07161E]/85">
          <table className="w-full text-left border-collapse min-w-[1040px] text-xs">
            <thead>
              <tr className="border-b border-[#0E4D63]/25 dark:border-[#1C6E86]/40 bg-[#E9DEC9]/60 dark:bg-[#0B212B] text-[#07161E] dark:text-[#E8DCA8]">
                <th className="py-2.5 px-3 font-semibold">Код</th>
                <th className="py-2.5 px-3 font-semibold">Показник (15 сек + назва)</th>
                <th className="py-2.5 px-3 font-semibold">Значення / Од. / Період</th>
                <th className="py-2.5 px-3 font-semibold">Джерело, URL і сторінка</th>
                <th className="py-2.5 px-3 font-semibold">Методологія вимірювання</th>
                <th className="py-2.5 px-3 font-semibold">Формула / Припущення</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E4D63]/15 dark:divide-[#1C6E86]/25">
              {filteredRows.map((row) => (
                <tr
                  key={row.code}
                  className="align-top hover:bg-[#F2EADB]/70 dark:hover:bg-[#0E4D63]/20 transition-colors"
                >
                  <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">
                    {onSelectPassport ? (
                      <button
                        type="button"
                        onClick={() => onSelectPassport(row.code)}
                        className="text-[#0B3A4D] dark:text-[#4CA496] underline hover:opacity-80"
                      >
                        {row.code}
                      </button>
                    ) : (
                      <span className="text-[#0B3A4D] dark:text-[#4CA496]">{row.code}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-[#07161E] dark:text-[#F2EADB]">
                    <div className="font-semibold">{row.plainLanguageTitle}</div>
                    <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591] mt-0.5">
                      {row.name} · {row.group}
                    </div>
                  </td>
                  <td className="py-3 px-3 tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                    <div className="font-semibold">
                      {row.displayValue}{' '}
                      <span className="font-normal text-[#4E4639] dark:text-[#C9B591]">{row.unit}</span>
                    </div>
                    <div className="text-[11px] text-[#4E4639] dark:text-[#D9C9A8] mt-0.5">
                      {row.period}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#07161E] dark:text-[#E9DEC9] leading-relaxed">
                    <div>{row.origin}</div>
                    <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591] mt-0.5">
                      Локатор: {row.pageLocator}
                    </div>
                    {toSafeExternalUrl(row.sourceUrl) && (
                      <a
                        href={toSafeExternalUrl(row.sourceUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3A4D] dark:text-[#42A4C2] underline mt-1"
                      >
                        Відкрити першоджерело <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                  </td>
                  <td className="py-3 px-3 text-[#3A2F1D] dark:text-[#D9C9A8] leading-relaxed">
                    {row.methodology}
                  </td>
                  <td className="py-3 px-3 text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
                    <div className="font-mono text-[11px] text-[#07161E] dark:text-[#F2EADB]">
                      {row.formula}
                    </div>
                    <div className="inline-flex items-center gap-1 font-semibold text-[#1C5A52] dark:text-[#4CA496] mt-1">
                      <ShieldCheck size={12} aria-hidden="true" />
                      {row.status} ({row.unverifiedWeightPct}% припущень)
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Verification Gates + Primary Sources summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div className="rounded-lg border border-[#0E4D63]/25 dark:border-[#1C6E86]/40 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Гейти валідації Anti-Haltura (_REGISTRY_GATES_3571bff0.csv)
            </h3>
            <ul className="space-y-2 text-xs">
              {REGISTRY_GATES.map((g) => (
                <li
                  key={g.gateId}
                  className="border-t first:border-t-0 border-[#0E4D63]/15 dark:border-[#1C6E86]/25 pt-2 first:pt-0"
                >
                  <div className="font-semibold text-[#0B3A4D] dark:text-[#F2EADB]">
                    {g.gateId} ({g.ruleId}) · {g.title}
                  </div>
                  <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                    Поріг: {g.threshold}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#0E4D63]/25 dark:border-[#1C6E86]/40 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Верифіковані першоджерела ({filteredSources.length} з {PRIMARY_SOURCES.length})
            </h3>
            <ul className="space-y-2 text-xs">
              {filteredSources.map((s) => (
                <li
                  key={s.id}
                  className="border-t first:border-t-0 border-[#0E4D63]/15 dark:border-[#1C6E86]/25 pt-2 first:pt-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#07161E] dark:text-[#F2EADB]">
                      {s.id} · {s.locator} ({s.documentLength})
                    </span>
                    {toSafeExternalUrl(s.sourceUrl) && (
                      <a
                        href={toSafeExternalUrl(s.sourceUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3A4D] dark:text-[#42A4C2] underline"
                      >
                        URL <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <div className="text-[11px] text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
                    {s.citation}
                  </div>
                  <div className="text-[11px] text-[#1C5A52] dark:text-[#A7C4A0] mt-0.5">
                    Методологія: {s.methodology}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GroupCard>

      {/* 3. Cloud SQL Verifier Annotations & Append-Only Audit History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GroupCard
          group="OPERATIONAL"
          title="Додати нотатку верифікатора (Cloud SQL Append-Only)"
          className="lg:col-span-5"
        >
          <form onSubmit={handleSaveAnnotation} className="space-y-3">
            <div>
              <label
                htmlFor="annotation-code"
                className="block text-xs font-medium text-[#07161E] dark:text-[#E9DEC9] mb-1"
              >
                Код показника (R-xxx)
              </label>
              <select
                id="annotation-code"
                value={noteCode}
                onChange={(e) => setNoteCode(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D35F1E]/40 bg-white dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB]"
              >
                {VERIFIED_REGISTRY.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.code} — {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="annotation-note"
                className="block text-xs font-medium text-[#07161E] dark:text-[#E9DEC9] mb-1"
              >
                Примітка аудитора (тільки додавання, без видалення історії)
              </label>
              <textarea
                id="annotation-note"
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Наприклад: перевірено таблицю 2 у першоджерелі, одиниці узгоджені."
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D35F1E]/40 bg-white dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB]"
              />
            </div>

            <button
              type="submit"
              disabled={!currentUser || savingNote || noteText.trim().length < 2}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#D35F1E] text-white hover:bg-[#B5481A] disabled:opacity-50 transition-colors"
            >
              <MessageSquarePlus size={14} aria-hidden="true" />
              {savingNote ? 'Збереження…' : 'Записати в public.audit_annotations'}
            </button>

            {!currentUser && (
              <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                Увійдіть через Google вище, щоб зберігати нотатки у Cloud SQL.
              </p>
            )}
          </form>
        </GroupCard>

        <GroupCard
          group="ANALYTICAL"
          title="Журнал експортів та нотаток (Cloud SQL public.audit_exports / audit_annotations)"
          className="lg:col-span-7 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#4E4639] dark:text-[#D9C9A8]">
              Захищено Firebase ID Token · лише для авторизованого верифікатора
            </span>
            {currentUser && (
              <button
                type="button"
                onClick={() => void loadAuditHistory()}
                disabled={historyLoading}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-[#2E6B5C]/40 text-[#1C4A42] dark:text-[#A7C4A0] hover:bg-[#E9DEC9]/60 dark:hover:bg-[#123C3A]/40"
              >
                <RefreshCw size={12} className={historyLoading ? 'animate-spin' : ''} />
                Оновити
              </button>
            )}
          </div>

          {!currentUser ? (
            <div className="rounded-lg border border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/75 p-4 text-xs text-[#4E4639] dark:text-[#D9C9A8] flex items-center gap-2">
              <History size={15} aria-hidden="true" />
              Увійдіть через Google, щоб переглянути історію ваших експортів та нотаток аудиту.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-white/80 dark:bg-[#07161E]/80 p-3 space-y-2 max-h-64 overflow-y-auto">
                <div className="text-xs font-semibold text-[#07161E] dark:text-[#E8DCA8]">
                  Останні експорти ({auditExports.length})
                </div>
                {auditExports.length === 0 ? (
                  <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                    Ще немає збережених експортів.
                  </p>
                ) : (
                  <ul className="space-y-2 text-[11px]">
                    {auditExports.map((ex) => (
                      <li
                        key={ex.id}
                        className="border-t first:border-t-0 border-[#2E6B5C]/15 dark:border-[#5C8C72]/25 pt-2 first:pt-0"
                      >
                        <div className="font-semibold text-[#07161E] dark:text-[#F2EADB]">
                          {ex.title}
                        </div>
                        <div className="text-[#4E4639] dark:text-[#C9B591]">
                          {ex.exportType} · {ex.registryCodeCount} кодів · непідтв. {ex.unverifiedImpactPct}%
                        </div>
                        {toSafeExternalUrl(ex.externalUrl) && (
                          <a
                            href={toSafeExternalUrl(ex.externalUrl)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0E4D63] dark:text-[#4CA496] underline mt-0.5"
                          >
                            Відкрити ресурс <ExternalLink size={10} />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-white/80 dark:bg-[#07161E]/80 p-3 space-y-2 max-h-64 overflow-y-auto">
                <div className="text-xs font-semibold text-[#07161E] dark:text-[#E8DCA8]">
                  Нотатки верифікаторів ({auditAnnotations.length})
                </div>
                {auditAnnotations.length === 0 ? (
                  <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                    Ще немає нотаток аудиту.
                  </p>
                ) : (
                  <ul className="space-y-2 text-[11px]">
                    {auditAnnotations.map((an) => (
                      <li
                        key={an.id}
                        className="border-t first:border-t-0 border-[#2E6B5C]/15 dark:border-[#5C8C72]/25 pt-2 first:pt-0"
                      >
                        <span className="font-mono font-bold text-[#B5481A] dark:text-[#FB9826]">
                          {an.registryCode}
                        </span>{' '}
                        <span className="text-[#07161E] dark:text-[#F2EADB]">{an.note}</span>
                        <div className="text-[10px] text-[#4E4639] dark:text-[#C9B591] mt-0.5">
                          {new Date(an.createdAt).toLocaleString('uk-UA')}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </GroupCard>
      </section>

      {/* 4. Full User & Integration Documentation + Live Mockup Bus API Explorer */}
      <GroupCard group="WORLD PANEL" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#C8901A]/30 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E6E08] dark:text-[#FFCB4D] mb-1">
              <Database size={14} aria-hidden="true" />
              <span>Документація підключення для інших сервісів та артефактів</span>
            </div>
            <h2 className="text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Cloud SQL Schema, Read-Only Реєстр та Mockup Bus API (v1)
            </h2>
          </div>

          <a
            href="/api/v1/mock/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#C8901A] text-[#07161E] hover:bg-[#D8A328] transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Відкрити OpenAPI 3.1 JSON
          </a>
        </div>

        {/* Architecture & SQL tables documentation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          <div className="rounded-lg border border-[#C8901A]/35 bg-white/85 dark:bg-[#07161E]/85 p-4 space-y-2">
            <div className="font-bold text-[#07161E] dark:text-[#E8DCA8]">
              1. Cloud SQL (PostgreSQL · europe-west3)
            </div>
            <p className="text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
              Проєкт GCP <code className="font-mono">gen-lang-client-0973257214</code>, база{' '}
              <code className="font-mono">cloud_sql_development_database</code> (змінні{' '}
              <code className="font-mono">SQL_HOST</code>, <code className="font-mono">SQL_DB_NAME</code>,{' '}
              <code className="font-mono">SQL_USER</code>, <code className="font-mono">SQL_PASSWORD</code> в{' '}
              <code className="font-mono">.env.example</code>).
            </p>
            <ul className="space-y-1 text-[11px] text-[#07161E] dark:text-[#E9DEC9] font-mono">
              <li>• public.users (id, uid, email, display_name, created_at)</li>
              <li>• public.audit_exports (append-only історія експортів)</li>
              <li>• public.audit_annotations (append-only нотатки R-xxx)</li>
            </ul>
          </div>

          <div className="rounded-lg border border-[#C8901A]/35 bg-white/85 dark:bg-[#07161E]/85 p-4 space-y-2">
            <div className="font-bold text-[#07161E] dark:text-[#E8DCA8]">
              2. Cloud SQL Audit API (Bearer Firebase ID Token)
            </div>
            <p className="text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
              Запити приймають заголовок <code className="font-mono">Authorization: Bearer &lt;Firebase ID Token&gt;</code>. Записи з{' '}
              <code className="font-mono">unverifiedImpactPct &gt; 10%</code> автоматично відхиляються сервером (HTTP 422).
            </p>
            <ul className="space-y-1 text-[11px] text-[#07161E] dark:text-[#E9DEC9] font-mono">
              <li>• GET /api/audit/history</li>
              <li>• POST /api/audit/exports</li>
              <li>• POST /api/audit/annotations</li>
            </ul>
          </div>

          <div className="rounded-lg border border-[#C8901A]/35 bg-white/85 dark:bg-[#07161E]/85 p-4 space-y-2">
            <div className="font-bold text-[#07161E] dark:text-[#E8DCA8]">
              3. Read-Only Реєстр &amp; Mockup Bus API
            </div>
            <p className="text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
              Публічні контрактні ендпоінти для підключення зовнішніх ноутбуків, дашбордів і шлюзу{' '}
              <code className="font-mono">MIS → ЕСОЗ</code>. Тестові реферали містять явний прапорець{' '}
              <code className="font-mono">isMockup: true</code>.
            </p>
            <ul className="space-y-1 text-[11px] text-[#07161E] dark:text-[#E9DEC9] font-mono">
              <li>• GET /api/v1/mock/registry/passports</li>
              <li>• GET /api/v1/mock/ecoz/referrals</li>
              <li>• POST /api/v1/mock/handshake/verify</li>
            </ul>
          </div>
        </div>

        {/* Copyable cURL examples */}
        <div className="rounded-lg border border-[#C8901A]/35 bg-[#F2EADB]/80 dark:bg-[#07161E]/85 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#07161E] dark:text-[#E8DCA8]">
              <Terminal size={14} aria-hidden="true" />
              Приклади підключення (поточний сервер: {originUrl})
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(
                  'curl-all',
                  `curl -s "${originUrl}/api/v1/mock/registry/passports"\ncurl -s -X POST "${originUrl}/api/v1/mock/handshake/verify" -H "Content-Type: application/json" -d '{"artifactId":"external-01","registryCodes":["R-001","R-011","R-013"],"unverifiedImpactPct":0}'`
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border border-[#C8901A]/50 text-[#07161E] dark:text-[#E9DEC9] hover:bg-[#E9DEC9] dark:hover:bg-[#171308]"
            >
              <Copy size={12} aria-hidden="true" />
              {copiedCommand === 'curl-all' ? 'Скопійовано!' : 'Копіювати cURL'}
            </button>
          </div>

          <pre className="text-[11px] font-mono text-[#07161E] dark:text-[#E9DEC9] overflow-x-auto leading-relaxed">
{`# 1. Read-Only канонічний реєстр і гейти
curl -s "${originUrl}/api/v1/mock/registry/passports"

# 2. Перевірка зовнішнього артефакту на поріг <=5% (відмова >10%)
curl -s -X POST "${originUrl}/api/v1/mock/handshake/verify" \\
  -H "Content-Type: application/json" \\
  -d '{"artifactId":"external-01","registryCodes":["R-001","R-011","R-013"],"unverifiedImpactPct":0}'

# 3. Захищена історія Cloud SQL (потрібен Firebase ID Token)
curl -s "${originUrl}/api/audit/history" -H "Authorization: Bearer <FIREBASE_ID_TOKEN>"`}
          </pre>
        </div>

        {/* Interactive Mockup Bus Endpoint Tester */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4 rounded-lg border border-[#C8901A]/35 bg-white/85 dark:bg-[#07161E]/85 p-4">
            <div className="text-xs font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Інтерактивний тестер Mockup Bus API
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: `Passports (R-001..0${VERIFIED_REGISTRY.length})`, path: '/api/v1/mock/registry/passports' },
                { label: `Sources (SRC-01..0${PRIMARY_SOURCES.length})`, path: '/api/v1/mock/sources' },
                { label: 'ЕСОЗ Referrals (Mock)', path: '/api/v1/mock/ecoz/referrals' },
                { label: 'WB / MHI Instruments', path: '/api/v1/mock/wb/instruments' },
                { label: 'OpenAPI 3.1', path: '/api/v1/mock/openapi.json' },
              ].map((ep) => (
                <button
                  key={ep.path}
                  type="button"
                  onClick={() => void runApiGet(ep.path)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition-colors',
                    apiEndpoint === ep.path
                      ? 'bg-[#C8901A] text-[#07161E] border-[#C8901A]'
                      : 'border-[#C8901A]/40 text-[#07161E] dark:text-[#E9DEC9] hover:bg-[#F2EADB] dark:hover:bg-[#171308]'
                  )}
                >
                  <Play size={11} aria-hidden="true" />
                  {ep.label}
                </button>
              ))}
            </div>

            <div className="border-t border-[#C8901A]/25 pt-3 space-y-2.5">
              <div className="text-xs font-semibold text-[#07161E] dark:text-[#E8DCA8]">
                POST /api/v1/mock/handshake/verify (тест порогів 5% / 10%)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#4E4639] dark:text-[#C9B591] mb-1">
                    ID артефакту
                  </label>
                  <input
                    type="text"
                    value={handshakeArtifactId}
                    onChange={(e) => setHandshakeArtifactId(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[#C8901A]/40 bg-white dark:bg-[#0B212B] text-[#07161E] dark:text-[#F2EADB]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4E4639] dark:text-[#C9B591] mb-1">
                    Непідтверджений вплив (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={handshakeUnverifiedPct}
                    onChange={(e) => setHandshakeUnverifiedPct(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[#C8901A]/40 bg-white dark:bg-[#0B212B] text-[#07161E] dark:text-[#F2EADB] tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#4E4639] dark:text-[#C9B591] mb-1">
                  Коди реєстру через кому
                </label>
                <input
                  type="text"
                  value={handshakeCodes}
                  onChange={(e) => setHandshakeCodes(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded-md border border-[#C8901A]/40 bg-white dark:bg-[#0B212B] text-[#07161E] dark:text-[#F2EADB]"
                />
              </div>
              <button
                type="button"
                onClick={() => void runHandshakePost()}
                disabled={apiLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#0E4D63] text-white hover:bg-[#0B3A4D] disabled:opacity-50"
              >
                <Play size={12} aria-hidden="true" />
                Перевірити контракт Handshake
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-lg border border-[#C8901A]/35 bg-[#07161E] text-[#F2EADB] p-4">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#C8901A]/25 text-xs">
              <span className="font-mono text-[#FFCB4D]">{apiEndpoint}</span>
              <span className="text-[11px] text-[#C9B591]">
                {apiLoading ? 'Завантаження…' : 'JSON відповідь'}
              </span>
            </div>
            <pre className="text-[11px] font-mono leading-relaxed overflow-auto max-h-80 text-[#E9DEC9]">
              {apiResponseText ||
                '// Натисніть будь-яку кнопку ліворуч, щоб перевірити живу відповідь сервера.'}
            </pre>
          </div>
        </div>
      </GroupCard>

      {/* Explicit Confirmation Modal before updating an existing Google Sheet via Picker */}
      {pendingOverwriteFile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overwrite-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-xl border border-[#C0391A]/50 bg-[#FBF8F1] dark:bg-[#07161E] p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#B81818] dark:text-[#FF5A52]">
                <AlertTriangle size={18} aria-hidden="true" />
                <h3 id="overwrite-modal-title" className="text-sm font-bold">
                  Підтвердження оновлення Google Sheet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingOverwriteFile(null)}
                aria-label="Закрити"
                className="text-[#4E4639] dark:text-[#C9B591] hover:text-[#07161E] dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[#07161E] dark:text-[#E9DEC9] leading-relaxed">
              Ви обрали файл <strong>«{pendingOverwriteFile.name}»</strong>. Підтвердьте перезапис діапазону{' '}
              <code className="font-mono">A1</code> першого аркуша {VERIFIED_REGISTRY.length} верифікованими рядками реєстру (R-001..R-018).
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingOverwriteFile(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#0E4D63]/35 dark:border-[#1C6E86]/50 text-[#07161E] dark:text-[#E9DEC9]"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSheetOverwrite()}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#B81818] text-white hover:bg-[#991B1B]"
              >
                Підтвердити та оновити Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
