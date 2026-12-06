import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Scale,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  VERIFIED_REGISTRY,
  type RegistryPassport,
} from '../data/verifiedRegistry';
import { cn, toSafeExternalUrl } from '../lib/utils';
import { GROUP_META } from './SignalMetric';

export default function PassportDrillDownModal({
  passport,
  onSelectCode,
  onClose,
}: {
  passport: RegistryPassport | null;
  onSelectCode: (code: string) => void;
  onClose: () => void;
}) {
  if (!passport) return null;

  const meta = GROUP_META[passport.group];
  const Icon = meta.icon;
  const passesTenPct = passport.unverifiedWeightPct <= 10;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-modal-title"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="max-w-3xl w-full rounded-xl border border-[#0E4D63]/35 dark:border-[#C9B36A]/45 bg-[#FBF8F1] dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#0E4D63]/20 dark:border-[#C9B36A]/25 bg-[#E9DEC9]/65 dark:bg-[#092836]/75 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-semibold tracking-wider',
                  meta.accentTextClass
                )}
              >
                <Icon size={13} aria-hidden="true" />
                {meta.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#0B3A4D] dark:text-[#E8DCA8]">
                {passport.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#1C5A52] dark:text-[#4CA496]">
                {passesTenPct ? (
                  <CheckCircle2 size={12} aria-hidden="true" />
                ) : (
                  <AlertTriangle size={12} aria-hidden="true" />
                )}
                {passport.status} ({passport.unverifiedWeightPct}% припущень)
              </span>
            </div>
            <h2 id="passport-modal-title" className="text-lg font-bold text-[#07161E] dark:text-[#F2EADB]">
              {passport.plainLanguageTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити паспорт джерела"
            className="p-1.5 rounded-lg border border-[#0E4D63]/25 dark:border-[#C9B36A]/35 text-[#4E4639] dark:text-[#D9C9A8] hover:text-[#07161E] dark:hover:text-white shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* 15-Second Plain-Language Block */}
        <div className="px-6 py-4 bg-[#F2EADB]/70 dark:bg-[#0B2422]/60 border-b border-[#0E4D63]/15 dark:border-[#C9B36A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1C5A52] dark:text-[#4CA496]">
              Пояснення за 15 секунд
            </div>
            <p className="text-sm text-[#07161E] dark:text-[#F2EADB] leading-relaxed">
              {passport.plainLanguageSummary}
            </p>
          </div>
          <div className="shrink-0 sm:text-right border-t sm:border-t-0 sm:border-l border-[#0E4D63]/20 dark:border-[#C9B36A]/25 pt-3 sm:pt-0 sm:pl-5">
            <div className="text-2xl font-bold tabular-nums text-[#0B3A4D] dark:text-[#FFCB4D]">
              {passport.displayValue}
            </div>
            <div className="text-xs text-[#4E4639] dark:text-[#D9C9A8]">{passport.unit}</div>
          </div>
        </div>

        {/* Complete 8-Field Attribution Passport */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0B3A4D] dark:text-[#E8DCA8]">
            <span className="inline-flex items-center gap-1.5">
              <FileText size={14} aria-hidden="true" />
              Повний 8-польний паспорт атрибуції (Anti-Haltura Protocol)
            </span>
            <span className="text-[11px] font-normal text-[#4E4639] dark:text-[#C9B591]">
              {passport.name}
            </span>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                1. Першоджерело
              </dt>
              <dd className="text-[#07161E] dark:text-[#F2EADB] leading-relaxed">{passport.origin}</dd>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                2. Назва методології вимірювання
              </dt>
              <dd className="text-[#07161E] dark:text-[#F2EADB] leading-relaxed">
                {passport.methodology}
              </dd>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                3. Пряме посилання (URL)
              </dt>
              <dd className="break-all">
                {toSafeExternalUrl(passport.sourceUrl) ? (
                  <a
                    href={toSafeExternalUrl(passport.sourceUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0B3A4D] dark:text-[#42A4C2] underline hover:opacity-80"
                  >
                    <span>{passport.sourceUrl}</span>
                    <ExternalLink size={12} className="shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-[#4E4639] dark:text-[#C9B591]">Недійсний URL джерела</span>
                )}
              </dd>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                4. Сторінка / Таблиця / Локатор
              </dt>
              <dd className="text-[#07161E] dark:text-[#F2EADB] leading-relaxed">
                {passport.pageLocator}
              </dd>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                5. Одиниці виміру · 6. Період
              </dt>
              <dd className="text-[#07161E] dark:text-[#F2EADB] leading-relaxed">
                <strong>Одиниці:</strong> {passport.unit}
                <br />
                <strong>Період:</strong> {passport.period}
              </dd>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/80 dark:bg-[#092836]/40 p-3">
              <dt className="font-semibold text-[#4E4639] dark:text-[#C9B591] mb-1">
                7. Формула розрахунку
              </dt>
              <dd className="font-mono text-[11px] text-[#07161E] dark:text-[#F2EADB] leading-relaxed">
                {passport.formula}
              </dd>
            </div>
          </dl>

          <div className="rounded-lg border border-[#1C5A52]/30 dark:border-[#2C6E64]/45 bg-[#E9F5F0]/70 dark:bg-[#0B2422]/70 p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Scale size={14} className="text-[#1C5A52] dark:text-[#4CA496] shrink-0" aria-hidden="true" />
              <span>
                <strong>8. Контроль припущень:</strong> {passport.unverifiedWeightPct}% впливу (ліміт прийняття ≤ 10%, цільовий ≤ 5%).{' '}
                <span className="text-[#4E4639] dark:text-[#C9B591]">{passport.connectedness}</span>
              </span>
            </div>
          </div>

          {/* Quick Passport Switcher */}
          <div className="pt-2 border-t border-[#0E4D63]/15 dark:border-[#C9B36A]/20">
            <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591] mb-2">
              Перейти до іншого паспорта реєстру:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VERIFIED_REGISTRY.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onSelectCode(item.code)}
                  className={cn(
                    'px-2 py-1 rounded text-[11px] font-mono transition-colors',
                    item.code === passport.code
                      ? 'bg-[#0E4D63] text-white dark:bg-[#E8DCA8] dark:text-[#07161E] font-bold'
                      : 'bg-[#E9DEC9]/70 dark:bg-[#0B2422] text-[#07161E] dark:text-[#D9C9A8] hover:bg-[#D9C9A8] dark:hover:bg-[#123C3A]'
                  )}
                >
                  {item.code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
