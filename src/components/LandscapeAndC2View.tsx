import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  Info,
  Network,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../lib/utils';
import { GroupCard, InlineBloombergMetric, KpiSignalTile, GROUP_META } from './SignalMetric';

const verifiedScaleBars = [
  {
    code: 'R-001',
    stage: 'Таргет HEAL PAD5232',
    beneficiaries: 500000,
    unitLabel: 'осіб (план)',
    fill: 'url(#gradDonors)',
  },
  {
    code: 'R-002',
    stage: 'Факт HEAL 2024',
    beneficiaries: 540000,
    unitLabel: 'осіб (2024)',
    fill: 'url(#gradDonorsBright)',
  },
  {
    code: 'R-003',
    stage: 'HEAL Кумулятивно',
    beneficiaries: 655000,
    unitLabel: 'осіб (усього)',
    fill: 'url(#gradGoldSuccess)',
  },
  {
    code: 'R-004',
    stage: 'ЕСОЗ ПМД (2025)',
    beneficiaries: 260000,
    unitLabel: 'пацієнтів / рік',
    fill: 'url(#gradProviders)',
  },
  {
    code: 'R-005',
    stage: 'Health Cluster (Пів року)',
    beneficiaries: 1400000,
    unitLabel: 'осіб (заг. меддопомога)',
    fill: 'url(#gradOperationalSpike)',
  },
];

const gdpTrendData = [
  { year: '2023', gdp: 5139.6, code: 'R-015' },
  { year: '2024', gdp: 5391.62, code: 'R-015' },
  { year: '2025', gdp: 5865.88, code: 'R-015' },
];

const rctDepressionComparison = [
  { stage: 'До старту (PM+)', rate: 94.2, code: 'R-006', fill: '#C0391A' },
  { stage: '3 міс. (Звич. допомога EUC)', rate: 58.9, code: 'R-008', fill: '#D35F1E' },
  { stage: '3 міс. (5 сесій PM+)', rate: 26.9, code: 'R-007', fill: '#2C6E64' },
];

const rctHadsData = [
  { scale: 'Тривожність (HADS-A)', baseline: 14.16, euc3m: 10.03, pmPlus3m: 7.25 },
  { scale: 'Депресія (HADS-D)', baseline: 12.67, euc3m: 9.27, pmPlus3m: 6.3 },
];

const healthClusterDonutData = [
  { name: 'Охоплено (1,40 млн · Січ–Лип 2024)', value: 36.84, fill: '#1C6E86' },
  { name: 'Залишок річного плану (2,40 млн)', value: 63.16, fill: '#D35F1E' },
];

const alertFeedItems = [
  {
    id: 'alert-gap',
    severity: 'СЛІПА ЗОНА · MIS → ЕСОЗ',
    headline: 'Відсутня публічна звірка гуманітарних та державних записів',
    detail: 'Статус: Немає даних (виключено фейкові оцінки перетину).',
    group: 'COLLISION' as const,
    code: 'R-004',
  },
  {
    id: 'alert-cost',
    severity: 'ЕКОНОМІЯ 4,66× · ЛОКАЛІЗАЦІЯ',
    headline: 'Місцевий супервізор ($35,04) vs Міжнародний ($163,14)',
    detail: 'Навчання українських наставників здешевлює курс у 4,66 раза.',
    group: 'WORLD PANEL' as const,
    code: 'R-011',
  },
  {
    id: 'alert-ptsd',
    severity: 'КЛІНІКА · ПТСР ПРОТОКОЛИ',
    headline: '5 сесій WET (VA/DoD) проти 8–12 сесій ТФ-КПТ (NICE NG116)',
    detail: 'Короткий курс підходить не всім: 9,1% мають помірні й тяжкі стани.',
    group: 'PROVIDERS' as const,
    code: 'R-018',
  },
  {
    id: 'alert-audit',
    severity: 'ВЕРОГІДНІСТЬ · 0% ПРИПУЩЕНЬ',
    headline: 'Усі 18 показників мають прямий URL, сторінку та методологію',
    detail: 'Автоматичний гейт блокує підсумки, якщо припущення > 10%.',
    group: 'DONORS' as const,
    code: 'R-003',
  },
];

export default function LandscapeAndC2View({
  isDark,
  onDrillDown,
  onNavigateTab,
}: {
  isDark: boolean;
  onDrillDown: (code: string) => void;
  onNavigateTab?: (tab: 'digital_bus' | 'simulation' | 'dli_tracker' | 'audit_docs') => void;
}) {
  const [chartTab, setChartTab] = useState<'scale' | 'clinical_trend' | 'severity_network'>('scale');

  const chartGridStroke = isDark ? 'rgba(217, 201, 168, 0.14)' : 'rgba(11, 58, 77, 0.14)';
  const chartAxisStroke = isDark ? '#C9B591' : '#5C5447';
  const chartTickFill = isDark ? '#E9DEC9' : '#0B2422';
  const tooltipStyle = isDark
    ? {
        backgroundColor: '#07161E',
        borderColor: '#C9B36A',
        borderRadius: '8px',
        fontSize: '12px',
        color: '#F2EADB',
      }
    : {
        backgroundColor: '#FBF8F1',
        borderColor: '#0E4D63',
        borderRadius: '8px',
        fontSize: '12px',
        color: '#07161E',
      };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* 1. Wireframe 4 Top KPI Strip (5 verified signals, 15s plain Ukrainian, click -> DrillDown) */}
      <section aria-label="Ключові верифіковані показники" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <KpiSignalTile
          group="DONORS"
          kicker="HEAL УКРАЇНА (WB)"
          value="655 000+"
          bars={5}
          weightLabel="основний донорський портфель"
          direction="up"
          polarity="good"
          deltaLabel="з 540k у 2024"
          summary15s="Скільки людей вже отримали допомогу за проєктом Світового банку."
          registryCode="R-003"
          onDrillDown={() => onDrillDown('R-003')}
        />
        <KpiSignalTile
          group="PROVIDERS"
          kicker="СІМЕЙНІ ЛІКАРІ (ЕСОЗ)"
          value=">260 000"
          bars={3}
          weightLabel="державна первинна ланка"
          direction="up"
          polarity="good"
          deltaLabel="за 2025 (17% діти)"
          summary15s="Пацієнти, які отримали підтримку у сімейного лікаря безкоштовно."
          registryCode="R-004"
          onDrillDown={() => onDrillDown('R-004')}
        />
        <KpiSignalTile
          group="OPERATIONAL"
          kicker="ГУМАНІТАРНИЙ ПЛАН"
          value="36,84%"
          bars={4}
          weightLabel="темп покриття за 7 міс."
          direction="down"
          polarity="bad"
          deltaLabel="1,4M із 3,8M мети"
          summary15s="Частка загального гуманітарного мед-охоплення (січень–липень 2024)."
          registryCode="R-005"
          onDrillDown={() => onDrillDown('R-005')}
        />
        <KpiSignalTile
          group="WORLD PANEL"
          kicker="ЕКОНОМІЧНА ВІДДАЧА (ROI)"
          value="4,0×"
          bars={5}
          weightLabel="головний орієнтир віддачі"
          direction="up"
          polarity="roi"
          deltaLabel="$4 на кожен $1"
          summary15s="Кожен $1 у лікування депресії та тривоги повертає $4 працею й здоров’ям."
          registryCode="R-013"
          onDrillDown={() => onDrillDown('R-013')}
        />
        <KpiSignalTile
          group="COLLISION"
          kicker="ПОТРЕБА У ЗОНІ ВІЙНИ"
          value="22,1%"
          bars={4}
          weightLabel="клінічне навантаження"
          direction="up"
          polarity="bad"
          deltaLabel="9,1% помірні/тяжкі"
          summary15s="Кожен п’ятий у зоні конфлікту має депресію, тривогу або ПТСР."
          registryCode="R-014"
          onDrillDown={() => onDrillDown('R-014')}
        />
      </section>

      {/* 2. Wireframe 4 Main 3-Zone Grid: Main C2 Chart (7 cols) + Donut/Gauge (3 cols) + Alert Feed (2 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Zone 1: Main Analytical Canvas with C2 Chart Switcher */}
        <GroupCard group="DONORS" className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#07161E] dark:text-[#E8DCA8]">
                {chartTab === 'scale' && 'Масштаби допомоги: Держава, Світовий банк і Кластер'}
                {chartTab === 'clinical_trend' && 'Економіка України (ВВП/душу) та ефект 5 сесій PM+'}
                {chartTab === 'severity_network' && 'Тяжкість станів та карта акторів системи (C2)'}
              </h2>
              <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] mt-0.5">
                Натисніть будь-який показник або кнопку «Паспорт», щоб перевірити першоджерело, методологію та формулу.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E9DEC9] dark:bg-[#07161E] border border-[#0E4D63]/30 dark:border-[#1C6E86]/40 self-start shrink-0">
              {[
                { id: 'scale', label: 'Охоплення' },
                { id: 'clinical_trend', label: 'Клініка і ВВП' },
                { id: 'severity_network', label: 'Мережа C2' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setChartTab(t.id as typeof chartTab)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                    chartTab === t.id
                      ? 'bg-[#0E4D63] text-white'
                      : 'text-[#3A2F1D] dark:text-[#D9C9A8] hover:text-[#07161E] dark:hover:text-white'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {chartTab === 'scale' && (
            <div className="space-y-3">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={verifiedScaleBars} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
                    <defs>
                      <linearGradient id="gradDonors" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1C6E86" />
                        <stop offset="100%" stopColor="#092836" />
                      </linearGradient>
                      <linearGradient id="gradDonorsBright" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#42A4C2" />
                        <stop offset="100%" stopColor="#0E4D63" />
                      </linearGradient>
                      <linearGradient id="gradGoldSuccess" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFCB4D" />
                        <stop offset="55%" stopColor="#1C6E86" />
                        <stop offset="100%" stopColor="#0B2422" />
                      </linearGradient>
                      <linearGradient id="gradProviders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4CA496" />
                        <stop offset="100%" stopColor="#123C3A" />
                      </linearGradient>
                      <linearGradient id="gradOperationalSpike" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FB9826" />
                        <stop offset="100%" stopColor="#902602" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
                    <XAxis dataKey="stage" stroke={chartAxisStroke} tick={{ fill: chartTickFill, fontSize: 10 }} />
                    <YAxis
                      stroke={chartAxisStroke}
                      tick={{ fill: chartTickFill, fontSize: 11 }}
                      tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
                    />
                    <RechartsTooltip
                      contentStyle={tooltipStyle}
                      formatter={(val: unknown, _name: unknown, item: { payload?: { unitLabel?: string; code?: string } }) => [
                        `${Number(val).toLocaleString('uk-UA')} ${item?.payload?.unitLabel ?? ''}`,
                        `Код ${item?.payload?.code ?? ''}`,
                      ]}
                    />
                    <Bar
                      dataKey="beneficiaries"
                      radius={[5, 5, 0, 0]}
                      onClick={(entry) => {
                        if (entry?.code) onDrillDown(String(entry.code));
                      }}
                      className="cursor-pointer"
                    >
                      {verifiedScaleBars.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0E4D63]/20 dark:border-[#1C6E86]/30 text-[11px] text-[#4E4639] dark:text-[#D9C9A8]">
                <span>
                  Важливо (CALC-2): стовпчики не сумуються напряму — «HEAL Кумулятивно» (весь період), «ЕСОЗ ПМД» (2025 рік) та «Health Cluster» (загальна гуманітарна меддопомога).
                </span>
                <button
                  type="button"
                  onClick={() => onDrillDown('R-005')}
                  className="font-semibold text-[#0B3A4D] dark:text-[#42A4C2] underline whitespace-nowrap"
                >
                  Перевірити R-005
                </button>
              </div>
            </div>
          )}

          {chartTab === 'clinical_trend' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Зниження депресії за 5 сесій PM+ (РКД)</span>
                  <button
                    type="button"
                    onClick={() => onDrillDown('R-007')}
                    className="text-[11px] font-mono text-[#0B3A4D] dark:text-[#4CA496] underline"
                  >
                    R-007
                  </button>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rctDepressionComparison} margin={{ top: 10, right: 10, left: -12, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
                      <XAxis dataKey="stage" stroke={chartAxisStroke} tick={{ fill: chartTickFill, fontSize: 10 }} />
                      <YAxis stroke={chartAxisStroke} domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: chartTickFill, fontSize: 10 }} />
                      <RechartsTooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${v}%`, 'Депресія']} />
                      <Bar dataKey="rate" radius={[4, 4, 0, 0]} onClick={(e) => e?.code && onDrillDown(String(e.code))} className="cursor-pointer">
                        {rctDepressionComparison.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <TrendingUp size={13} aria-hidden="true" />
                    ВВП України на душу (WDI, USD)
                  </span>
                  <button
                    type="button"
                    onClick={() => onDrillDown('R-015')}
                    className="text-[11px] font-mono text-[#0B3A4D] dark:text-[#42A4C2] underline"
                  >
                    R-015
                  </button>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={gdpTrendData} margin={{ top: 10, right: 12, left: -4, bottom: 5 }}>
                      <defs>
                        <linearGradient id="areaGdp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1C6E86" stopOpacity={0.55} />
                          <stop offset="100%" stopColor="#1C6E86" stopOpacity={0.04} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
                      <XAxis dataKey="year" stroke={chartAxisStroke} tick={{ fill: chartTickFill, fontSize: 11 }} />
                      <YAxis stroke={chartAxisStroke} domain={[4800, 6100]} tickFormatter={(v) => `$${v}`} tick={{ fill: chartTickFill, fontSize: 10 }} />
                      <RechartsTooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toLocaleString('en-US')}`, 'ВВП/душу']} />
                      <Area type="monotone" dataKey="gdp" stroke="#42A4C2" strokeWidth={2.5} fill="url(#areaGdp)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {chartTab === 'severity_network' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#07161E] dark:text-[#E8DCA8]">
                  Структура розладів у зоні конфлікту (22,1% загалом)
                </div>
                <div className="space-y-2 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Легкі стани (маршрут: 5 сесій PM+)</span>
                      <span className="font-mono font-bold">13,0%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
                      <div className="h-full bg-[#2C6E64]" style={{ width: '58.8%' }} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Помірні розлади (первинна + психотерапія)</span>
                      <span className="font-mono font-bold">4,0%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
                      <div className="h-full bg-[#D35F1E]" style={{ width: '18.1%' }} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Тяжкі розлади (спеціалізована психіатрія)</span>
                      <span className="font-mono font-bold">5,1%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
                      <div className="h-full bg-[#E50914]" style={{ width: '23.1%' }} />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDrillDown('R-014')}
                  className="text-[11px] font-semibold text-[#0B3A4D] dark:text-[#42A4C2] underline"
                >
                  Паспорт епідеміології R-014 (The Lancet, стор. 240–245)
                </button>
              </div>

              <div className="rounded-lg border border-[#0E4D63]/25 dark:border-[#1C6E86]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/85 p-4 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#07161E] dark:text-[#E8DCA8]">
                  <Network size={14} aria-hidden="true" />
                  <span>Мережа акторів MHPSS України (C2)</span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-[#3A2F1D] dark:text-[#D9C9A8]">
                  <li>• <strong>Центр координації:</strong> МОЗ України / НСЗУ ЕСОЗ (&gt;2 000 закладів ПМД)</li>
                  <li>• <strong>Донорська вісь:</strong> World Bank HEAL (P180245, $100M Component 1)</li>
                  <li>• <strong>Гуманітарний контур:</strong> Health Cluster 4W / ActivityInfo (розрив шлюзу)</li>
                  <li>• <strong>Перша лінія громади:</strong> Навчені консультанти WHO PM+ під місцевим наглядом</li>
                </ul>
              </div>
            </div>
          )}
        </GroupCard>

        {/* Zone 2: Donut Gap Ring + C2 Gauge */}
        <GroupCard
          group="OPERATIONAL"
          title="Покриття плану 2024 (Donut C2)"
          registryCode="R-005"
          onDrillDown={() => onDrillDown('R-005')}
          className="lg:col-span-3 flex flex-col justify-between"
        >
          <div>
            <div className="h-44 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthClusterDonutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {healthClusterDonutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={tooltipStyle}
                    formatter={(val: unknown) => [`${val}%`, 'Частка річного плану']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold tabular-nums text-[#07161E] dark:text-[#F2EADB]">
                  36,84%
                </span>
                <span className="text-[10px] text-[#4E4639] dark:text-[#C9B591]">1,4M / 3,8M</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px] mt-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#1C6E86] inline-block" />
                  Охоплено (січ–лип 2024)
                </span>
                <span className="font-mono font-semibold">36,84%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#D35F1E] inline-block" />
                  Залишок річного плану
                </span>
                <span className="font-mono font-semibold">63,16%</span>
              </div>
            </div>
          </div>

          {/* Mini Workforce Benchmark from WEF/MHI */}
          <div className="mt-4 pt-3 border-t border-[#D35F1E]/25 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#07161E] dark:text-[#E8DCA8]">
                Здоров’я працівників (MHI 2025)
              </span>
              <button
                type="button"
                onClick={() => onDrillDown('R-016')}
                className="font-mono text-[#0B3A4D] dark:text-[#A7C4A0] underline"
              >
                R-016
              </button>
            </div>
            <div className="h-2 rounded-full bg-[#E9DEC9] dark:bg-[#07161E] overflow-hidden">
              <div className="h-full bg-[#2C6E64]" style={{ width: '57%' }} />
            </div>
            <p className="text-[11px] text-[#4E4639] dark:text-[#C9B591] leading-snug">
              Лише 57% працівників у світі мають добре цілісне здоров’я (43% — приховані втрати).
            </p>
          </div>
        </GroupCard>

        {/* Zone 3: Alert Feed (Strict Verified Signals + Data Gaps) */}
        <GroupCard group="COLLISION" title="Стрічка сигналів (Alert Feed)" className="lg:col-span-2 flex flex-col">
          <div className="space-y-2.5 flex-1">
            {alertFeedItems.map((item) => {
              const gMeta = GROUP_META[item.group];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onDrillDown(item.code)}
                  className="w-full text-left rounded-lg border border-[#0E4D63]/20 dark:border-[#C9B36A]/25 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-2.5 hover:border-[#C8901A] dark:hover:border-[#E8DCA8] transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={cn('text-[10px] font-bold tracking-wider truncate', gMeta.accentTextClass)}>
                      {item.severity}
                    </span>
                    <ArrowUpRight size={11} className="shrink-0 opacity-70" aria-hidden="true" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#07161E] dark:text-[#F2EADB] leading-snug">
                    {item.headline}
                  </div>
                  <div className="text-[10px] text-[#4E4639] dark:text-[#C9B591] leading-snug">
                    {item.detail}
                  </div>
                </button>
              );
            })}
          </div>
        </GroupCard>
      </section>

      {/* 3. Plain-Language Clinical Evidence Row (5-Session RCT Evidence + HADS scores) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GroupCard
          group="PROVIDERS"
          title="Доведена клініка: 5 практичних сесій WHO PM+ (шкала HADS 0–21)"
          registryCode="R-009"
          onDrillDown={() => onDrillDown('R-009')}
          className="lg:col-span-7"
        >
          <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] mb-3 leading-relaxed">
            Короткий курс із 5 зустрічей по 90 хв знижує тривожність і депресію вдвічі краще за стандартне спостереження та суттєво повертає працездатність (WHODAS 2.0 −4,17; PCL-5 −5,86).
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rctHadsData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
                <XAxis dataKey="scale" stroke={chartAxisStroke} tick={{ fill: chartTickFill, fontSize: 11 }} />
                <YAxis stroke={chartAxisStroke} domain={[0, 21]} tick={{ fill: chartTickFill, fontSize: 11 }} />
                <RechartsTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px', color: chartTickFill }} />
                <Bar dataKey="baseline" name="До початку (PM+)" fill="#9E8968" radius={[4, 4, 0, 0]} />
                <Bar dataKey="euc3m" name="Через 3 міс. (Звич. допомога)" fill="#D35F1E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pmPlus3m" name="Через 3 міс. (5 сесій PM+)" fill="#2C6E64" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GroupCard>

        <GroupCard
          group="ANALYTICAL"
          title="Пояснення протоколів за 15 секунд (без клінічного жаргону)"
          registryCode="R-018"
          onDrillDown={() => onDrillDown('R-018')}
          className="lg:col-span-5 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3 text-xs leading-relaxed">
            <div className="rounded-lg border border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3">
              <div className="font-bold text-[#07161E] dark:text-[#E8DCA8] mb-1">
                Що таке «5 сесій WHO PM+»?
              </div>
              <p className="text-[#3A2F1D] dark:text-[#D9C9A8]">
                Це 5 структурованих зустрічей (по 90 хв) із підготовленим консультантом у громаді: людину навчають впорядковувати стрес, крок за кроком вирішувати життєві труднощі та повертатися до активності.
              </p>
            </div>

            <div className="rounded-lg border border-[#2E6B5C]/25 dark:border-[#5C8C72]/35 bg-[#F2EADB]/70 dark:bg-[#07161E]/80 p-3">
              <div className="font-bold text-[#07161E] dark:text-[#E8DCA8] mb-1">
                Коли 5 сесій вистачає, а коли потрібно 8–12+?
              </div>
              <p className="text-[#3A2F1D] dark:text-[#D9C9A8]">
                При легкому стресі й початковій депресії працює 5-сесійна PM+. При діагностованому ПТСР 5 письмових сесій <strong>WET</strong> (гайдлайн VA/DoD) не гірші за 12 сесій CPT, однак для стандартної травма-фокусованої КПТ британський стандарт NICE NG116 рекомендує <strong>8–12 сесій</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2E6B5C]/25 text-[11px] text-[#4E4639] dark:text-[#C9B591]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert size={13} className="text-[#1C5A52] dark:text-[#4CA496]" aria-hidden="true" />
              Кожен показник має посилання на статтю в PubMed/DOI
            </span>
            <button
              type="button"
              onClick={() => onDrillDown('R-009')}
              className="inline-flex items-center gap-1 font-semibold text-[#0B3A4D] dark:text-[#E8DCA8] underline"
            >
              <Info size={11} aria-hidden="true" />
              Таблиця 2 JAMA
            </button>
          </div>
        </GroupCard>
      </section>

      {/* Bottom Legend Bar (Wireframe 4 style, colorblind safe with text labels) */}
      <div className="rounded-xl border border-[#0E4D63]/25 dark:border-[#C9B36A]/30 bg-[#E9DEC9]/80 dark:bg-[#092836]/75 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#07161E] dark:text-[#E9DEC9]">
        <span className="font-semibold text-[#0B3A4D] dark:text-[#E8DCA8]">Легенда груп:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#1C6E86]" /> Синій — Donors / Ресурси
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#2C6E64]" /> Тіал — Providers / Добре
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#D35F1E]" /> Оранж — Operational / Навантаження
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#F5A300]" /> Золото — World Panel / ROI
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#E50914]" /> Червоний — Collision / Розрив
        </span>
        {onNavigateTab && (
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('digital_bus')}
              className="font-semibold text-[#0B3A4D] dark:text-[#FFCB4D] hover:underline"
            >
              Далі: Чому є сліпа зона (Digital Bus) →
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('simulation')}
              className="font-semibold text-[#123C3A] dark:text-[#4CA496] hover:underline"
            >
              Порахувати вартість (Симуляція) →
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
