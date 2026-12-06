import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Calculator,
  Eye,
  FileCheck2,
  GitBranch,
  Landmark,
  Moon,
  Sun,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { cn } from './lib/utils';
import { initAuth } from './lib/firebase';
import { VERIFIED_REGISTRY, computeRegistryAuditStats } from './data/verifiedRegistry';
import LandscapeAndC2View from './components/LandscapeAndC2View';
import { DigitalBusTab, DliTrackerTab, SimulationTab } from './components/OperationalTabs';
import AuditAndDocsView from './components/AuditAndDocsView';
import PassportDrillDownModal from './components/PassportDrillDownModal';
import AmberFooterE4 from './components/AmberFooterE4';

export type DashboardTab = 'landscape' | 'digital_bus' | 'simulation' | 'dli_tracker' | 'audit_docs';

export default function App() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('landscape');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [workspaceAccessToken, setWorkspaceAccessToken] = useState<string | null>(null);
  const [selectedPassportCode, setSelectedPassportCode] = useState<string | null>(null);

  const selectedPassport = useMemo(
    () => VERIFIED_REGISTRY.find((r) => r.code === selectedPassportCode) ?? null,
    [selectedPassportCode]
  );

  const auditStats = useMemo(() => computeRegistryAuditStats(VERIFIED_REGISTRY), []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        if (token) setWorkspaceAccessToken(token);
      },
      () => {
        setCurrentUser(null);
        setWorkspaceAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    stepNum: string;
    storyCue: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }> = [
    {
      id: 'landscape',
      label: 'ЛАНДШАФТ',
      stepNum: '1',
      storyCue: 'Потреба і охоплення',
      icon: Activity,
    },
    {
      id: 'digital_bus',
      label: 'DIGITAL BUS',
      stepNum: '2',
      storyCue: 'Де розрив даних',
      icon: GitBranch,
    },
    {
      id: 'simulation',
      label: 'СИМУЛЯЦІЯ',
      stepNum: '3',
      storyCue: 'Вартість і 4,66× економія',
      icon: Calculator,
    },
    {
      id: 'dli_tracker',
      label: 'DLI ТРЕКЕР',
      stepNum: '4',
      storyCue: 'Бенчмарки WB / MHI',
      icon: Landmark,
    },
    {
      id: 'audit_docs',
      label: 'АУДИТ ТА API',
      stepNum: '5',
      storyCue: 'Фільтр джерел і API',
      icon: FileCheck2,
    },
  ];

  const handleNavigateTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      data-high-contrast={highContrast ? 'true' : 'false'}
      className={cn(
        'min-h-screen flex flex-col page-surface-grid text-[#07161E] dark:text-[#F2EADB] font-sans selection:bg-[#1C6E86]/30 transition-colors',
        isDark && 'dark'
      )}
    >
      {/* Top Navigation Bar */}
      <header className="border-b border-[#0E4D63]/20 dark:border-[#C9B36A]/30 bg-[#E9DEC9]/92 dark:bg-[#07161E]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          {/* FEEL Again Architectural Wordmark (no fake placeholder icon) */}
          <button
            type="button"
            onClick={() => handleNavigateTab('landscape')}
            className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A300] rounded-lg pr-2 py-1"
          >
            <span className="flex flex-col leading-none border-l-[3px] border-[#F5A300] pl-2.5 whitespace-nowrap">
              <span className="text-base font-extrabold tracking-tight text-[#07161E] dark:text-[#F2EADB]">
                FEEL
              </span>
              <span className="text-[10px] font-semibold tracking-[0.34em] uppercase text-[#4E4639] dark:text-[#FFCB4D] mt-0.5">
                Again
              </span>
            </span>
            <span className="hidden sm:inline-block h-6 w-px bg-[#0E4D63]/20 dark:bg-[#C9B36A]/30" />
            <span className="hidden sm:block text-xs font-semibold text-[#3A2F1D] dark:text-[#E8DCA8] whitespace-nowrap">
              MHPSS Стратегічний Дашборд
            </span>
          </button>

          {/* Primary Single-Row Navigation (lg+) */}
          <nav
            aria-label="Основна навігація"
            className="hidden lg:flex items-center gap-1 bg-[#F2EADB]/70 dark:bg-[#0B2422] border border-[#0E4D63]/20 dark:border-[#2C6E64]/45 p-1 rounded-xl"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5',
                    active
                      ? 'bg-[#0E4D63] text-[#F2EADB] border border-[#D8C57E]/50'
                      : 'text-[#3A2F1D] dark:text-[#D9C9A8] hover:text-[#07161E] dark:hover:text-white hover:bg-[#E9DEC9]/70 dark:hover:bg-[#123C3A]/60'
                  )}
                >
                  <Icon size={13} className={active ? 'text-[#FFCB4D]' : ''} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Theme + Contrast Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-pressed={!isDark}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0',
                isDark
                  ? 'bg-[#0B2422] text-[#E9DEC9] border-[#2C6E64]/60 hover:border-[#D8C57E]'
                  : 'bg-[#FBF8F1] text-[#07161E] border-[#0E4D63]/35 hover:border-[#0E4D63]'
              )}
            >
              {isDark ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
              <span className="hidden sm:inline">{isDark ? 'Світла тема' : 'Темна тема'}</span>
            </button>

            <button
              type="button"
              onClick={() => setHighContrast((prev) => !prev)}
              aria-pressed={highContrast}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0',
                highContrast
                  ? 'bg-[#0E4D63] text-white dark:bg-[#E8DCA8] dark:text-[#07161E] border-transparent'
                  : isDark
                    ? 'bg-[#0B2422] text-[#E9DEC9] border-[#2C6E64]/60 hover:border-[#D8C57E]'
                    : 'bg-[#FBF8F1] text-[#07161E] border-[#0E4D63]/35 hover:border-[#0E4D63]'
              )}
            >
              <Eye size={14} aria-hidden="true" />
              <span className="hidden sm:inline">
                {highContrast ? 'Контраст: УВІМК' : 'Високий контраст'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <div className="lg:hidden border-t border-[#0E4D63]/15 dark:border-[#2C6E64]/35 px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5',
                    active
                      ? 'bg-[#0E4D63] text-[#F2EADB] border border-[#D8C57E]/50'
                      : 'text-[#3A2F1D] dark:text-[#D9C9A8] bg-[#F2EADB]/60 dark:bg-[#0B2422]'
                  )}
                >
                  <Icon size={13} className={active ? 'text-[#FFCB4D]' : ''} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-5 space-y-5">
        {/* Compact Hero + Connected Decision Flow Strip (Links Landscape -> Bus -> Simulation -> DLI -> Audit) */}
        <section className="space-y-3 border-b border-[#0E4D63]/20 dark:border-[#C9B36A]/25 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#07161E] dark:text-[#F2EADB] tracking-tight">
                Стратегічний моніторинг MHPSS України
              </h1>
              <p className="text-xs text-[#4E4639] dark:text-[#D9C9A8] mt-0.5">
                Єдиний ланцюжок: масштаб потреби → розрив обліку → вартість курсу → індикатори фінансування → аудит джерел.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPassportCode('R-003')}
              className="self-start md:self-auto px-3.5 py-2 rounded-lg border border-[#1C5A52]/35 dark:border-[#4CA496]/45 bg-[#FBF8F1]/90 dark:bg-[#092836]/85 text-xs font-semibold text-[#123C3A] dark:text-[#E8DCA8] hover:border-[#C8901A] transition-colors whitespace-nowrap shrink-0"
            >
              Атрибуція: {auditStats.fullyAttributedCount}/{auditStats.totalCount} · Припущень{' '}
              {auditStats.maxUnverifiedImpactPct}% (ліміт ≤5%)
            </button>
          </div>

          {/* 5-Step Connected Flow Rail */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {navItems.map((step, idx) => {
              const active = activeTab === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleNavigateTab(step.id)}
                  className={cn(
                    'text-left rounded-lg border px-3 py-2 transition-all flex items-center justify-between gap-2',
                    active
                      ? 'bg-[#0E4D63] text-[#F2EADB] border-[#D8C57E]/70 shadow-xs'
                      : 'bg-[#FBF8F1]/75 dark:bg-[#092836]/55 text-[#3A2F1D] dark:text-[#D9C9A8] border-[#0E4D63]/20 dark:border-[#1C6E86]/30 hover:border-[#C8901A]'
                  )}
                >
                  <div className="min-w-0">
                    <div
                      className={cn(
                        'text-[10px] font-bold tracking-wider uppercase truncate',
                        active ? 'text-[#FFCB4D]' : 'text-[#0B3A4D] dark:text-[#42A4C2]'
                      )}
                    >
                      Крок {step.stepNum} · {step.label}
                    </div>
                    <div className="text-[11px] truncate mt-0.5">{step.storyCue}</div>
                  </div>
                  {idx < navItems.length - 1 && (
                    <ArrowRight
                      size={12}
                      className={cn('shrink-0 hidden sm:block', active ? 'text-[#FFCB4D]' : 'opacity-40')}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <AnimatePresence mode="wait">
          {activeTab === 'landscape' && (
            <div key="landscape">
              <LandscapeAndC2View
                isDark={isDark}
                onDrillDown={setSelectedPassportCode}
                onNavigateTab={handleNavigateTab}
              />
            </div>
          )}
          {activeTab === 'digital_bus' && (
            <div key="digital_bus">
              <DigitalBusTab
                onDrillDown={setSelectedPassportCode}
                onNavigateTab={handleNavigateTab}
              />
            </div>
          )}
          {activeTab === 'simulation' && (
            <div key="simulation">
              <SimulationTab
                onDrillDown={setSelectedPassportCode}
                onNavigateTab={handleNavigateTab}
              />
            </div>
          )}
          {activeTab === 'dli_tracker' && (
            <div key="dli_tracker">
              <DliTrackerTab
                onDrillDown={setSelectedPassportCode}
                onNavigateTab={handleNavigateTab}
              />
            </div>
          )}
          {activeTab === 'audit_docs' && (
            <div key="audit_docs">
              <AuditAndDocsView
                currentUser={currentUser}
                workspaceAccessToken={workspaceAccessToken}
                onWorkspaceTokenUpdated={setWorkspaceAccessToken}
                onSelectPassport={setSelectedPassportCode}
              />
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Amber E4 Footer */}
      <AmberFooterE4
        onNavigateTab={handleNavigateTab}
        onOpenRolePassport={(code) => setSelectedPassportCode(code)}
      />

      {/* 8-Field Source Passport Drill-Down Modal */}
      <PassportDrillDownModal
        passport={selectedPassport}
        onSelectCode={(code) => setSelectedPassportCode(code)}
        onClose={() => setSelectedPassportCode(null)}
      />
    </div>
  );
}
