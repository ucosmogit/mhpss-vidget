import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  Database,
  ExternalLink,
  Layers,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { cn, toSafeExternalUrl } from '../lib/utils';
import { GroupCard, InlineBloombergMetric, GROUP_META, type SemanticGroup } from './SignalMetric';

type TabKey = 'landscape' | 'digital_bus' | 'simulation' | 'dli_tracker' | 'audit_docs';

const gdpByYear: Record<'2023' | '2024' | '2025', { val: number; yoyNote: string }> = {
  '2023': { val: 5139.6, yoyNote: 'базовий рік ряду (World Bank WDI)' },
  '2024': { val: 5391.62, yoyNote: '+4,90% номінально vs 2023 (менше населення у знаменнику)' },
  '2025': { val: 5865.88, yoyNote: '+8,79% номінально vs 2024 (інфляція + менше населення)' },
};

export function SimulationTab({
  onDrillDown,
  onNavigateTab,
}: {
  onDrillDown: (code: string) => void;
  onNavigateTab?: (tab: TabKey) => void;
}) {
  const [cohortSize, setCohortSize] = useState<number>(10000);
  const [supervisionMode, setSupervisionMode] = useState<'local' | 'international'>('local');
  const [selectedGdpYear, setSelectedGdpYear] = useState<'2023' | '2024' | '2025'>('2025');
  const [assumptionAdjustmentPct, setAssumptionAdjustmentPct] = useState<number>(0);

  const calc = useMemo(() => {
    const safeCohort = Number.isFinite(cohortSize) && cohortSize > 0 ? cohortSize : 0;
    const unitCostUsd = supervisionMode === 'local' ? 35.04 : 163.14;
    const icerPerHadsUsd = supervisionMode === 'local' ? 6 : 28;
    const totalCostUsd = safeCohort * unitCostUsd;
    const baseRoiUsd = totalCostUsd * 4;

    const clampedAdjustment = Math.max(0, Math.min(25, assumptionAdjustmentPct));
    const adjustedRoiUsd = baseRoiUsd * (1 + clampedAdjustment / 100);
    const assumptionImpactPct = clampedAdjustment;
    const gateStatus =
      assumptionImpactPct > 10
        ? 'REJECTED_OVER_10_PCT'
        : assumptionImpactPct > 5
          ? 'WARN_5_TO_10_PCT'
          : 'VERIFIED_PASS';

    return {
      safeCohort,
      unitCostUsd,
      icerPerHadsUsd,
      totalCostUsd,
      baseRoiUsd,
      adjustedRoiUsd,
      assumptionImpactPct,
      gateStatus,
      gdpInfo: gdpByYear[selectedGdpYear],
      savingsVsIntlUsd: safeCohort * (163.14 - 35.04),
    };
  }, [cohortSize, supervisionMode, selectedGdpYear, assumptionAdjustmentPct]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-5"
    >
      {/* 15-Second Visual Comparison Strip (Replaces dense 3-paragraph wall) */}
      <GroupCard group="PROVIDERS" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
              Чому вибір супервізора змінює бюджет у 4,66 раза (15-сек порівняння)
            </h2>
            <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] mt-0.5">
              <strong>Чесне застереження (DATA-9):</strong> ціни $35,04 та $163,14 взяті з РКД у Пакистані (Hamdani 2020, PKR 3 645 / 16 967) — в Україні власний тариф PM+ ще не порахований.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onDrillDown('R-011')}
            className="text-xs font-semibold text-[#0B3A4D] dark:text-[#4CA496] underline whitespace-nowrap shrink-0"
          >
            Як це пораховано? (R-011 / R-012)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Local Supervisor Visual Bar */}
          <button
            type="button"
            onClick={() => setSupervisionMode('local')}
            className={cn(
              'text-left rounded-xl border p-4 transition-all space-y-2.5',
              supervisionMode === 'local'
                ? 'border-[#2C6E64] bg-[#E9F5F0]/80 dark:bg-[#0B2422] ring-1 ring-[#2C6E64]'
                : 'border-[#1C5A52]/25 bg-[#F2EADB]/60 dark:bg-[#07161E]/75 hover:border-[#2C6E64]'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#123C3A] dark:text-[#4CA496]">
                1. Місцевий супервізор (свій наставник)
              </span>
              <span className="text-[10px] font-mono font-semibold text-[#9E6E08] dark:text-[#FFCB4D]">
                Бенчмарк Пакистану (DATA-9)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-2xl sm:text-3xl font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                $35,04
              </span>
              <span className="text-xs text-[#4E4639] dark:text-[#D9C9A8] tabular-nums">
                PKR 3 645 · 5 сесій / особу
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
              <div className="h-full bg-[#2C6E64] rounded-full" style={{ width: '21.5%' }} />
            </div>
            <div className="text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8]">
              Місцевий психолог-наставник працює без перельотів і добових · ICER $6/бал HADS.
            </div>
          </button>

          {/* International Supervisor Visual Bar */}
          <button
            type="button"
            onClick={() => setSupervisionMode('international')}
            className={cn(
              'text-left rounded-xl border p-4 transition-all space-y-2.5',
              supervisionMode === 'international'
                ? 'border-[#D35F1E] bg-[#FDF6F0] dark:bg-[#1D120B] ring-1 ring-[#D35F1E]'
                : 'border-[#D35F1E]/30 bg-[#F2EADB]/60 dark:bg-[#07161E]/75 hover:border-[#D35F1E]'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#B5481A] dark:text-[#FB9826]">
                2. Міжнародний супервізор (запрошений експерт)
              </span>
              <span className="text-[11px] font-mono font-bold text-[#B81818] dark:text-[#FF5A52]">
                у 4,66× дорожче
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-2xl sm:text-3xl font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                $163,14
              </span>
              <span className="text-xs text-[#4E4639] dark:text-[#D9C9A8] tabular-nums">
                PKR 16 967 · 5 сесій / особу
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
              <div className="h-full bg-[#D35F1E] rounded-full" style={{ width: '100%' }} />
            </div>
            <div className="text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8]">
              Клінічний ефект той самий, але +$128,10 на кожній людині через валютні гонорари й логістику.
            </div>
          </button>
        </div>
      </GroupCard>

      {/* Main Interactive Economic Calculator (World Panel Gold-B for ROI) */}
      <GroupCard
        group="WORLD PANEL"
        title="Симулятор бюджету (N × ціна курсу) та віддачі (×4,0)"
        registryCode="R-013"
        onDrillDown={() => onDrillDown('R-013')}
        className="space-y-5"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-4 bg-[#F2EADB]/75 dark:bg-[#07161E]/85 border border-[#C8901A]/40 rounded-lg p-4">
            <div>
              <label htmlFor="sim-cohort" className="block text-xs font-semibold text-[#07161E] dark:text-[#E9DEC9] mb-1.5">
                Скільки людей проходять курс (N, осіб)
              </label>
              <input
                id="sim-cohort"
                type="number"
                min={100}
                max={1000000}
                step={500}
                value={cohortSize}
                onChange={(e) => setCohortSize(Number(e.target.value))}
                className="w-full bg-white dark:bg-[#0B212B] border border-[#0E4D63]/40 dark:border-[#1C6E86]/60 rounded-lg px-3 py-2 text-sm text-[#07161E] dark:text-white tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#07161E] dark:text-[#E9DEC9]">
                  ВВП на душу України (WDI)
                </span>
                <button
                  type="button"
                  onClick={() => onDrillDown('R-015')}
                  className="font-mono text-[11px] text-[#0B3A4D] dark:text-[#42A4C2] underline"
                >
                  R-015
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#E9DEC9] dark:bg-[#0B212B] rounded-lg">
                {(['2023', '2024', '2025'] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setSelectedGdpYear(y)}
                    className={cn(
                      'py-1.5 text-xs font-medium rounded-md tabular-nums',
                      selectedGdpYear === y ? 'bg-[#0E4D63] text-white' : 'text-[#3A2F1D] dark:text-[#D9C9A8]'
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>
              <div className="mt-2 space-y-1">
                <InlineBloombergMetric
                  value={`$${calc.gdpInfo.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                  bars={3}
                  barColor="#1C6E86"
                  weightLabel="макро-база WDI"
                  direction="up"
                  polarity="neutral"
                  deltaLabel="USD / особу (номінал)"
                />
                <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591] leading-snug">
                  {calc.gdpInfo.yoyNote}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#C8901A]/25 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="assumption-slider" className="font-semibold text-[#07161E] dark:text-[#E9DEC9]">
                  Тест гейту припущень (≤10%)
                </label>
                <span className="font-mono font-bold text-[#9E6E08] dark:text-[#FFCB4D]">
                  {calc.assumptionImpactPct.toFixed(1)}%
                </span>
              </div>
              <input
                id="assumption-slider"
                type="range"
                min={0}
                max={20}
                step={1}
                value={assumptionAdjustmentPct}
                onChange={(e) => setAssumptionAdjustmentPct(Number(e.target.value))}
                className="w-full accent-[#C8901A]"
              />
              <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                0% = суворо верифіковані формули. Понад 10% модель блокується (GATE-01).
              </p>
            </div>
          </div>

          {/* Outputs Column — Spacious, Zero Clipping */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => onDrillDown(supervisionMode === 'local' ? 'R-011' : 'R-012')}
                className="text-left bg-[#F2EADB]/75 dark:bg-[#07161E]/85 border border-[#C8901A]/40 hover:border-[#C8901A] rounded-lg p-4 space-y-2 transition-colors"
              >
                <div className="text-xs font-semibold text-[#4E4639] dark:text-[#D9C9A8]">
                  Бюджет курсу (C)
                </div>
                <div className="text-2xl font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                  ${calc.totalCostUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-xs text-[#1C5A52] dark:text-[#4CA496] font-medium">
                  ${calc.unitCostUsd.toFixed(2)} / особу (Пакистан DATA-9)
                </div>
                <div className="text-[11px] text-[#0B3A4D] dark:text-[#42A4C2] underline">
                  Паспорт {supervisionMode === 'local' ? 'R-011' : 'R-012'} →
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDrillDown(supervisionMode === 'local' ? 'R-011' : 'R-012')}
                className="text-left bg-[#F2EADB]/75 dark:bg-[#07161E]/85 border border-[#C8901A]/40 hover:border-[#C8901A] rounded-lg p-4 space-y-2 transition-colors"
              >
                <div className="text-xs font-semibold text-[#4E4639] dark:text-[#D9C9A8]">
                  Ціна 1 балу HADS (ICER)
                </div>
                <div className="text-2xl font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                  ${calc.icerPerHadsUsd}
                </div>
                <div className="text-xs text-[#4E4639] dark:text-[#D9C9A8] font-medium">
                  {supervisionMode === 'local' ? 'PKR 588 / 1 бал покращення' : 'PKR 2 957 / 1 бал покращення'}
                </div>
                <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                  Вартість зниження тривоги/депресії
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDrillDown('R-013')}
                className="text-left bg-[#F2EADB]/75 dark:bg-[#07161E]/85 border border-[#C8901A]/75 dark:border-[#F5A300]/70 rounded-lg p-4 space-y-2 transition-colors"
              >
                <div className="text-xs text-[#9E6E08] dark:text-[#FFCB4D] font-semibold">
                  Очікувана віддача (ROI)
                </div>
                {calc.gateStatus === 'REJECTED_OVER_10_PCT' ? (
                  <div className="text-sm font-bold text-[#B81818] dark:text-[#FF5A52] py-2">
                    ЗАБЛОКОВАНО (&gt;10% припущень)
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold tabular-nums text-[#9E6E08] dark:text-[#FFCB4D]">
                      ${calc.adjustedRoiUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </div>
                    <div className="text-xs text-[#9E6E08] dark:text-[#FFCB4D] font-medium">
                      ▲ 4,0× (модель ВООЗ OneHealth)
                    </div>
                  </>
                )}
                <div className="text-[11px] text-[#0B3A4D] dark:text-[#FFCB4D] underline">
                  Паспорт R-013 (Lancet 2016) →
                </div>
              </button>
            </div>

            <div
              className={cn(
                'rounded-lg border p-4 text-xs flex flex-wrap items-center justify-between gap-3',
                calc.gateStatus === 'REJECTED_OVER_10_PCT'
                  ? 'bg-[#FDF0EE] dark:bg-[#1F0B0B] border-[#C0391A] text-[#7F1D1D] dark:text-[#FFD6D2]'
                  : calc.gateStatus === 'WARN_5_TO_10_PCT'
                    ? 'bg-[#FDF8EC] dark:bg-[#1D120B] border-[#F5A300] text-[#07161E] dark:text-[#FFE3A3]'
                    : 'bg-[#F2EADB]/85 dark:bg-[#07161E]/85 border-[#1C5A52]/40 text-[#07161E] dark:text-[#E9DEC9]'
              )}
            >
              <div className="flex items-start gap-2.5 max-w-2xl leading-relaxed">
                {calc.gateStatus === 'REJECTED_OVER_10_PCT' ? (
                  <AlertTriangle size={16} className="shrink-0 mt-0.5 text-[#B81818] dark:text-[#FF5A52]" />
                ) : (
                  <BookOpen size={16} className="shrink-0 mt-0.5 text-[#1C5A52] dark:text-[#4CA496]" />
                )}
                <div>
                  {calc.gateStatus === 'REJECTED_OVER_10_PCT' ? (
                    <>
                      <strong>Розрахунок не прийнято:</strong> вплив припущення ({calc.assumptionImpactPct}%) перевищує 10% (GATE-01).
                    </>
                  ) : (
                    <>
                      <strong>Головний висновок для України:</strong> абсолютні суми в USD потребують заміни на тариф НСЗУ, але співвідношення <strong>4,66×</strong> доводить економію <strong>${calc.savingsVsIntlUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}</strong> (на {calc.safeCohort.toLocaleString('uk-UA')} осіб) при підготовці місцевих супервізорів.
                    </>
                  )}
                </div>
              </div>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('dli_tracker')}
                  className="font-semibold text-[#0B3A4D] dark:text-[#FFCB4D] hover:underline whitespace-nowrap shrink-0"
                >
                  Крок 4: DLI &amp; Бенчмарки →
                </button>
              )}
            </div>
          </div>
        </div>
      </GroupCard>
    </motion.div>
  );
}

export function DigitalBusTab({
  onDrillDown,
  onNavigateTab,
}: {
  onDrillDown: (code: string) => void;
  onNavigateTab?: (tab: TabKey) => void;
}) {
  const [mockReferrals, setMockReferrals] = useState<
    Array<{
      tokenizedReferralId: string;
      sourceMis: string;
      targetRegistry: string;
      interventionProtocol: string;
      syncStatus: string;
      isMockup: boolean;
      note: string;
    }>
  >([]);
  const [loading, setLoading] = useState(false);

  const loadMockBus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/mock/ecoz/referrals');
      const data = await res.json();
      setMockReferrals(Array.isArray(data.referrals) ? data.referrals : []);
    } catch {
      setMockReferrals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMockBus();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GroupCard
          group="OPERATIONAL"
          title="Архітектура шини даних (MIS → Шлюз токенізації → ЕСОЗ / НСЗУ)"
          registryCode="R-004"
          onDrillDown={() => onDrillDown('R-004')}
          className="lg:col-span-7 space-y-4"
        >
          <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed">
            Державні дані первинної ланки (<strong>&gt;260 000 пацієнтів у ЕСОЗ за 2025 рік</strong>) та гуманітарна звітність (<strong>ActivityInfo / KoBo / 4W</strong>) не мають спільного шлюзу. Через це ми бачимо дві окремі колонки цифр, але не знаємо скільки людей пораховано двічі.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-[#D35F1E]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3.5 space-y-1">
              <div className="font-bold text-[#B5481A] dark:text-[#FB9826]">1. Джерела партнерів</div>
              <p className="text-[#3A2F1D] dark:text-[#D9C9A8]">
                ActivityInfo, KoBoToolbox, офлайн-пакети мобільних команд (PM+ / WET).
              </p>
            </div>

            <div className="rounded-lg border border-[#0E4D63]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3.5 space-y-1">
              <div className="font-bold text-[#0B3A4D] dark:text-[#42A4C2] inline-flex items-center gap-1">
                <span>2. Digital Bus Шлюз</span>
                <ArrowRight size={12} aria-hidden="true" />
              </div>
              <p className="text-[#3A2F1D] dark:text-[#D9C9A8]">
                Токенізований хеш ID (без ПІБ), дедуплікація та валідація кодів ролей.
              </p>
            </div>

            <div className="rounded-lg border border-[#1C5A52]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3.5 space-y-1">
              <div className="font-bold text-[#123C3A] dark:text-[#4CA496]">3. ЕСОЗ / НСЗУ</div>
              <p className="text-[#3A2F1D] dark:text-[#D9C9A8]">
                Звірка з пакетом mhGAP (&gt;2 000 закладів) і оцінкою якості.
              </p>
            </div>
          </div>

          {onNavigateTab && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigateTab('simulation')}
                className="text-xs font-semibold text-[#0B3A4D] dark:text-[#FFCB4D] hover:underline"
              >
                Крок 3: Порахувати бюджет у Симуляції →
              </button>
            </div>
          )}
        </GroupCard>

        <GroupCard group="COLLISION" title="Чи запрацює це на відкритих даних сьогодні?" className="lg:col-span-5 space-y-3">
          <InlineBloombergMetric
            value="Лише частково"
            bars={2}
            barColor={GROUP_META.COLLISION.accent}
            weightLabel="немає публічної звірки ID"
            direction="flat"
            polarity="bad"
            deltaLabel="закриті реєстри"
            large
          />
          <ul className="text-xs text-[#3A2F1D] dark:text-[#E9DEC9] space-y-1.5 leading-relaxed">
            <li>• <strong>Відкриті дані є:</strong> агрегати ЕСОЗ ПМД, звіти World Bank HEAL та бюлетені WHO 4W.</li>
            <li>• <strong>Чого немає у відкритому доступі:</strong> токенізованого перетину пацієнтів MIS ↔ ЕСОЗ, клінічної динаміки до/після та українського мікрокостингу PM+.</li>
          </ul>
        </GroupCard>
      </section>

      {/* Live Contract Mockup Bus Preview */}
      <GroupCard
        group="ANALYTICAL"
        title="Контракт Mockup Bus для тестування інтеграції (/api/v1/mock/ecoz/referrals)"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs text-[#B5481A] dark:text-[#FB9826] font-semibold">
            <AlertTriangle size={14} aria-hidden="true" />
            <span>
              ДЕМОНСТРАЦІЙНИЙ КОНТРАКТ (isMockup: true) — схема передачі пакетів, не клінічна статистика
            </span>
          </div>
          <button
            type="button"
            onClick={() => void loadMockBus()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#2E6B5C]/40 text-[#1C4A42] dark:text-[#A7C4A0]"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Оновити з API
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockReferrals.map((refItem) => (
            <div
              key={refItem.tokenizedReferralId}
              className="rounded-lg border border-[#2E6B5C]/35 bg-[#F2EADB]/75 dark:bg-[#07161E]/85 p-4 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#0B3A4D] dark:text-[#4CA496]">
                  {refItem.tokenizedReferralId}
                </span>
                <span className="font-mono text-[11px] text-[#B5481A] dark:text-[#FB9826]">
                  {refItem.syncStatus} · MOCKUP
                </span>
              </div>
              <div className="text-[#07161E] dark:text-[#F2EADB]">
                <strong>Маршрут:</strong> {refItem.sourceMis} → {refItem.targetRegistry}
              </div>
              <div className="text-[#4E4639] dark:text-[#D9C9A8]">
                <strong>Протокол:</strong> {refItem.interventionProtocol}
              </div>
              <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">{refItem.note}</div>
            </div>
          ))}
        </div>
      </GroupCard>
    </motion.div>
  );
}

interface BenchmarkItem {
  id: string;
  org: 'World Bank' | 'McKinsey Health Institute';
  group: SemanticGroup;
  product: string;
  compositeStructure: string[];
  methodology: string;
  sourceUrl: string;
  pageLocator: string;
  metricValue: string;
  bars: 1 | 2 | 3 | 4 | 5;
  direction: 'up' | 'down' | 'flat';
  polarity: 'good' | 'bad' | 'roi' | 'neutral';
  deltaLabel: string;
  openDataAvailability: 'Покрито агрегатами' | 'Частково відкрито' | 'Відсутнє у відкритих даних';
  whatUkraineHas: string;
  whatIsMissing: string;
  drillCode: string;
}

const externalBenchmarkMatrix: BenchmarkItem[] = [
  {
    id: 'wb-heal',
    org: 'World Bank',
    group: 'DONORS',
    product: 'HEAL Ukraine (P180245) Results Framework & PBCs',
    compositeStructure: [
      'Component 1: Первинна допомога та MHPSS ($100M IBRD)',
      'Performance-Based Conditions (PBC): етапи виплат прив’язані до факту надання послуг',
      'PDO Indicator: кількість отримувачів послуг ментального здоров’я (500k → 540k → 655k+)',
    ],
    methodology: 'World Bank IPF Results Measurement / Disbursement PBC milestones',
    sourceUrl: 'https://documents.worldbank.org/curated/en/099155012092231772',
    pageLocator: 'Results Framework & Component 1 (PAD5232 + ISR)',
    metricValue: '655 000+',
    bars: 5,
    direction: 'up',
    polarity: 'good',
    deltaLabel: 'з 500k таргету',
    openDataAvailability: 'Покрито агрегатами',
    whatUkraineHas: 'Публічні звіти ISR та PAD5232 (R-001..R-003) доступні відкрито.',
    whatIsMissing: 'Розбивка якості клінічного результату (до/після лікування) на рівні громад.',
    drillCode: 'R-003',
  },
  {
    id: 'wb-phcpi',
    org: 'World Bank',
    group: 'DONORS',
    product: 'PHCPI & Vital Signs Profile (Progression Model)',
    compositeStructure: [
      'Financing: частка фінансування ПМД та захист від неформальних доплат',
      'Capacity: укомплектованість кадрами, інфраструктура, цифрові системи',
      'Performance & Equity: якість діагностики, доступність для ВПО/сіл',
    ],
    methodology: 'Рубрикована оцінка 4 стовпів у 33 субдоменах (шкала готовності 1–4)',
    sourceUrl: 'https://improvingphc.org/',
    pageLocator: 'PHC Progression Model Assessment Guide (33 Subdomains)',
    metricValue: '33 субдомени',
    bars: 4,
    direction: 'flat',
    polarity: 'neutral',
    deltaLabel: '4 стовпи готовності',
    openDataAvailability: 'Частково відкрито',
    whatUkraineHas: 'НСЗУ публікує контракти >2 000 закладів ПМД та >260k пацієнтів (R-004).',
    whatIsMissing: 'Немає регіональної матриці готовності по всіх 33 субдоменах (особливо кадри й equity).',
    drillCode: 'R-004',
  },
  {
    id: 'wb-sdi',
    org: 'World Bank',
    group: 'PROVIDERS',
    product: 'Service Delivery Indicators (SDI — Health)',
    compositeStructure: [
      'Module 1: Оголошений візит — наявність обладнання, ліків і протоколів у клініці',
      'Module 2: Неоголошений візит — фактична присутність лікарів (absenteeism rate)',
      'Module 3: Клінічні віньєтки — перевірка know-do gap (чи правильно лікар веде депресію/ПТСР)',
    ],
    methodology: '2-візитний польовий аудит закладів + стандартизовані клінічні сценарії',
    sourceUrl: 'https://www.sdindicators.org/',
    pageLocator: 'SDI Health Survey Methodology & Vignettes Protocol',
    metricValue: '2 візити',
    bars: 4,
    direction: 'up',
    polarity: 'good',
    deltaLabel: 'know-do gap аудит',
    openDataAvailability: 'Відсутнє у відкритих даних',
    whatUkraineHas: 'Дані ЕСОЗ фіксують сам факт кодування візиту mhGAP.',
    whatIsMissing: 'У відкритих даних немає вимірювання реальної клінічної точності (know-do gap) лікарів ПМД.',
    drillCode: 'R-004',
  },
  {
    id: 'wb-hefpi',
    org: 'World Bank',
    group: 'OPERATIONAL',
    product: 'HEFPI (Health Equity & Financial Protection)',
    compositeStructure: [
      'Catastrophic Health Spending (10% / 25% пороги доходу домогосподарства)',
      'Out-of-Pocket (OOP): прямі витрати з кишені на ліки та психологів',
      'Income Quintiles: нерівність доступу між найбіднішими 20% і найбагатшими 20%',
    ],
    methodology: 'Гармонізація >1 600 національних опитувань домогосподарств (DHS / MICS / LSMS)',
    sourceUrl: 'https://datatopics.worldbank.org/health-equity-and-financial-protection/',
    pageLocator: 'HEFPI DataBank Methodology (~200 країн)',
    metricValue: '>1 600 опит.',
    bars: 3,
    direction: 'flat',
    polarity: 'neutral',
    deltaLabel: 'захист від витрат',
    openDataAvailability: 'Відсутнє у відкритих даних',
    whatUkraineHas: 'Номінальний ВВП/душу WDI (R-015) як макро-орієнтир.',
    whatIsMissing: 'Немає відкритих панельних даних про витрати родин ВПО та ветеранів «з кишені» на неформальних психологів.',
    drillCode: 'R-015',
  },
  {
    id: 'mhi-ehp',
    org: 'McKinsey Health Institute',
    group: 'OPERATIONAL',
    product: 'Employee Health Platform (WEF/MHI Thriving Workplaces, 2025)',
    compositeStructure: [
      'Holistic Health Score: фізичне, психічне, соціальне, духовне благополуччя (57% у світі)',
      'Presenteeism Index: втрата продуктивності працівника на робочому місці без лікарняного',
      'Organizational Enablers: навантаження, психологічна безпека, гнучкість',
    ],
    methodology: 'Глобальне опитування n > 30 000 працівників у 30 країнах + індекс презентеїзму',
    sourceUrl: 'https://www.mckinsey.com/mhi/our-insights/thriving-workplaces-how-employers-can-improve-productivity-and-change-lives',
    pageLocator: 'Executive Summary & Findings, стор. 4–8 (43 стор.)',
    metricValue: '57%',
    bars: 3,
    direction: 'down',
    polarity: 'bad',
    deltaLabel: '43% дефіцит у світі',
    openDataAvailability: 'Відсутнє у відкритих даних',
    whatUkraineHas: 'Глобальний орієнтир R-016 (57%) і модель ROI 4:1 (R-013).',
    whatIsMissing: 'Держстат та ЕСОЗ бачать лише лікарняні, а не приховані втрати презентеїзму на підприємствах України.',
    drillCode: 'R-016',
  },
  {
    id: 'mhi-bcd',
    org: 'McKinsey Health Institute',
    group: 'ANALYTICAL',
    product: 'Global Brain Capital Dashboard & Healthspan Model',
    compositeStructure: [
      'Pillar 1 — Brain Health: тягар психічних та неврологічних розладів (DALY / функціонування)',
      'Pillar 2 — Brain Skills: когнітивна стійкість, перекваліфікація, цифрові навички',
      'Pillar 3 — Drivers: освіта, робоче середовище, соціальна підтримка (>100 індикаторів)',
    ],
    methodology: '3 стовпи · >60–100 гармонізованих індикаторів · EMEA / OECD NIPI + IHME DALY',
    sourceUrl: 'https://research.euromed-economists.org/brain-capital-dashboard/',
    pageLocator: 'Global Brain Capital Dashboard Pillars Documentation',
    metricValue: '100+ інд.',
    bars: 5,
    direction: 'up',
    polarity: 'good',
    deltaLabel: 'Health + Brain Skills',
    openDataAvailability: 'Частково відкрито',
    whatUkraineHas: 'Клінічний доказ відновлення працездатності WHODAS 2.0 (R-009: −4,17 бала).',
    whatIsMissing: 'Немає інтеграції між медичними картками ЕСОЗ та програмами перекваліфікації ветеранів/ВПО.',
    drillCode: 'R-009',
  },
];

export function DliTrackerTab({
  onDrillDown,
  onNavigateTab,
}: {
  onDrillDown: (code: string) => void;
  onNavigateTab?: (tab: TabKey) => void;
}) {
  const [selectedBenchmark, setSelectedBenchmark] = useState<BenchmarkItem | null>(
    externalBenchmarkMatrix[0]
  );

  const milestones = [
    {
      code: 'R-001',
      title: 'Стартовий таргет HEAL Component 1 (Mental Health)',
      value: '500 000 осіб',
      pct: 76.3,
      note: 'Затверджено у Project Appraisal Document PAD5232',
    },
    {
      code: 'R-002',
      title: 'Проміжний факт реалізації (2024)',
      value: '540 000 осіб',
      pct: 82.4,
      note: '+40 000 понад стартовий таргет',
    },
    {
      code: 'R-003',
      title: 'Кумулятивне охоплення MHPSS (ISR 2025/2026)',
      value: '655 000+ осіб',
      pct: 100,
      note: '+31% до базового плану Component 1 ($100M IBRD)',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* HEAL DLI / PBC Milestones */}
      <GroupCard
        group="DONORS"
        title="DLI / PBC Трекер: World Bank HEAL Ukraine (P180245)"
        registryCode="R-003"
        onDrillDown={() => onDrillDown('R-003')}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {milestones.map((m) => (
            <button
              key={m.code}
              type="button"
              onClick={() => onDrillDown(m.code)}
              className="text-left rounded-lg border border-[#0E4D63]/30 dark:border-[#1C6E86]/45 bg-[#F2EADB]/75 dark:bg-[#07161E]/85 p-4 hover:border-[#C8901A] transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-[#0B3A4D] dark:text-[#42A4C2]">{m.code}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1C5A52] dark:text-[#4CA496]">
                  <ShieldCheck size={12} aria-hidden="true" /> verified
                </span>
              </div>
              <div className="text-lg font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                {m.value}
              </div>
              <div className="text-xs font-medium text-[#07161E] dark:text-[#E9DEC9]">{m.title}</div>
              <div className="h-2 rounded-full bg-[#E9DEC9] dark:bg-[#092836] overflow-hidden">
                <div className="h-full bg-[#1C6E86]" style={{ width: `${m.pct}%` }} />
              </div>
              <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">{m.note}</div>
            </button>
          ))}
        </div>
      </GroupCard>

      {/* Benchmark Comparability: Explicit WHO-vs-WHOM + Dedicated Breakdown Page per Composite Product */}
      <GroupCard
        group="ANALYTICAL"
        title="Бенчмарк: Наш дашборд MHPSS України VS 6 композитних індексів World Bank і McKinsey"
        className="space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <p className="text-[#4E4639] dark:text-[#D9C9A8] leading-relaxed max-w-3xl">
            Кожен із 6 зовнішніх продуктів — це окремий композитний індекс. Оберіть будь-який нижче, щоб відкрити його <strong>окрему картку-розбір</strong>: із чого складається індекс, що Україна вже має на відкритих даних, а яких датасетів бракує.
          </p>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('audit_docs')}
              className="font-semibold text-[#0B3A4D] dark:text-[#FFCB4D] hover:underline whitespace-nowrap shrink-0"
            >
              Крок 5: Фільтр джерел у Аудиті →
            </button>
          )}
        </div>

        {/* Selector Cards for Each of the 6 Composite Benchmarks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {externalBenchmarkMatrix.map((item) => {
            const gMeta = GROUP_META[item.group];
            const isSelected = selectedBenchmark?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedBenchmark(item)}
                className={cn(
                  'text-left rounded-lg border p-3.5 transition-all space-y-2',
                  isSelected
                    ? 'border-[#C8901A] bg-[#F2EADB] dark:bg-[#092836] ring-1 ring-[#C8901A]'
                    : 'border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-white/80 dark:bg-[#07161E]/75 hover:border-[#C8901A]'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className={cn('inline-flex items-center gap-1 font-semibold', gMeta.accentTextClass)}>
                    {item.org === 'World Bank' ? <Building2 size={12} /> : <Briefcase size={12} />}
                    {item.org}
                  </span>
                  <span
                    className={cn(
                      'font-mono font-semibold',
                      item.openDataAvailability === 'Покрито агрегатами'
                        ? 'text-[#1C5A52] dark:text-[#4CA496]'
                        : item.openDataAvailability === 'Частково відкрито'
                          ? 'text-[#9E6E08] dark:text-[#FFCB4D]'
                          : 'text-[#B81818] dark:text-[#FF5A52]'
                    )}
                  >
                    {item.openDataAvailability}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#07161E] dark:text-[#F2EADB] leading-snug">
                  {item.product}
                </div>
                <InlineBloombergMetric
                  value={item.metricValue}
                  bars={item.bars}
                  barColor={gMeta.accent}
                  weightLabel="композитний масштаб"
                  direction={item.direction}
                  polarity={item.polarity}
                  deltaLabel={item.deltaLabel}
                />
              </button>
            );
          })}
        </div>

        {/* Dedicated Composite Benchmark Breakdown Panel (Separate sub-page view for each composite metric) */}
        {selectedBenchmark && (
          <div className="rounded-xl border border-[#C8901A]/50 bg-[#F2EADB]/85 dark:bg-[#07161E]/90 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0E4D63]/15 dark:border-[#C9B36A]/25 pb-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E6E08] dark:text-[#FFCB4D]">
                  <Layers size={13} aria-hidden="true" />
                  <span>Паспорт композитного бенчмарка · {selectedBenchmark.org}</span>
                </div>
                <h3 className="text-base font-bold text-[#07161E] dark:text-[#F2EADB]">
                  {selectedBenchmark.product}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {toSafeExternalUrl(selectedBenchmark.sourceUrl) && (
                  <a
                    href={toSafeExternalUrl(selectedBenchmark.sourceUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0E4D63] text-white hover:bg-[#0B3A4D]"
                  >
                    Першоджерело <ExternalLink size={12} aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onDrillDown(selectedBenchmark.drillCode)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#C8901A]/60 text-[#07161E] dark:text-[#FFCB4D]"
                >
                  <Database size={12} aria-hidden="true" />
                  Пов’язаний код {selectedBenchmark.drillCode}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              <div className="rounded-lg border border-[#0E4D63]/20 dark:border-[#1C6E86]/35 bg-white/85 dark:bg-[#092836]/55 p-3.5 space-y-2">
                <div className="font-bold text-[#0B3A4D] dark:text-[#42A4C2]">
                  1. Структура композитного індексу
                </div>
                <ul className="space-y-1.5 text-[#3A2F1D] dark:text-[#E9DEC9] leading-relaxed">
                  {selectedBenchmark.compositeStructure.map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
                <div className="pt-1 text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                  <strong>Локатор:</strong> {selectedBenchmark.pageLocator}
                </div>
              </div>

              <div className="rounded-lg border border-[#1C5A52]/25 dark:border-[#2C6E64]/45 bg-[#E9F5F0]/75 dark:bg-[#0B2422]/70 p-3.5 space-y-2">
                <div className="font-bold text-[#123C3A] dark:text-[#4CA496]">
                  2. Що ми ВЖЕ маємо в Україні (відкриті дані)
                </div>
                <p className="text-[#07161E] dark:text-[#E9DEC9] leading-relaxed">
                  {selectedBenchmark.whatUkraineHas}
                </p>
                <div className="text-[11px] text-[#4E4639] dark:text-[#C9B591]">
                  <strong>Методологія:</strong> {selectedBenchmark.methodology}
                </div>
              </div>

              <div className="rounded-lg border border-[#C0391A]/30 dark:border-[#E50914]/40 bg-[#FDF6F5] dark:bg-[#1F0B0B]/75 p-3.5 space-y-2">
                <div className="font-bold text-[#B81818] dark:text-[#FF5A52]">
                  3. Чого БРАКУЄ в датасеті України
                </div>
                <p className="text-[#07161E] dark:text-[#FFD6D2] leading-relaxed">
                  {selectedBenchmark.whatIsMissing}
                </p>
                <div className="text-[11px] font-semibold text-[#7F1D1D] dark:text-[#FF8A80]">
                  Статус відкритих даних: {selectedBenchmark.openDataAvailability}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-[#1C5A52] dark:text-[#4CA496] pt-1">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>
            Порівняння України проти 6 глобальних індексів WB та MHI: 1 індекс покритий агрегатами, 2 — частково, 3 потребують нового збору даних.
          </span>
        </div>
      </GroupCard>
    </motion.div>
  );
}
