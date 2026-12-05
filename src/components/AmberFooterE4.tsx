import React, { useState } from 'react';
import { HeartHandshake, X } from 'lucide-react';

type TabKey = 'landscape' | 'digital_bus' | 'simulation' | 'dli_tracker' | 'audit_docs';

export default function AmberFooterE4({
  onNavigateTab,
  onOpenRolePassport,
}: {
  onNavigateTab: (tab: TabKey) => void;
  onOpenRolePassport: (code: string) => void;
}) {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | 'disclaimer' | null>(null);

  return (
    <>
      <footer className="mt-14 bg-[#F5A300] text-[#07161E] border-t border-[#C8901A]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#07161E]/15">
            {/* Brand & Tagline */}
            <div className="md:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#07161E] text-[#F5A300] flex items-center justify-center">
                  <HeartHandshake size={19} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-base font-bold tracking-tight leading-none">FEEL</div>
                  <div className="text-xs font-semibold tracking-[0.28em] text-[#07161E]/80 mt-0.5">
                    Again
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[#07161E]/90 max-w-sm leading-relaxed">
                Цифрова інфраструктура MHPSS для відновлення людського капіталу України.
              </p>
            </div>

            {/* ПЛАТФОРМА */}
            <div className="md:col-span-2 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#07161E]">
                Платформа
              </h3>
              <ul className="space-y-1.5 text-xs font-medium">
                <li>
                  <button type="button" onClick={() => onNavigateTab('landscape')} className="hover:underline text-left">
                    Ландшафт MHPSS
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('digital_bus')} className="hover:underline text-left">
                    Digital Bus (ЕСОЗ)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('simulation')} className="hover:underline text-left">
                    Симуляція бюджету
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('audit_docs')} className="hover:underline text-left">
                    Аудит та API
                  </button>
                </li>
              </ul>
            </div>

            {/* РОЛІ */}
            <div className="md:col-span-2 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#07161E]">
                Ролі
              </h3>
              <ul className="space-y-1.5 text-xs font-medium">
                <li>
                  <button type="button" onClick={() => onOpenRolePassport('R-003')} className="hover:underline text-left">
                    Донор (HEAL / PBC)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenRolePassport('R-004')} className="hover:underline text-left">
                    Провайдер (ЕСОЗ ПМД)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenRolePassport('R-011')} className="hover:underline text-left">
                    Супервізор PM+
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('dli_tracker')} className="hover:underline text-left">
                    DLI Трекер &amp; Бенчмарк
                  </button>
                </li>
              </ul>
            </div>

            {/* ПРАВОВА */}
            <div className="md:col-span-3 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#07161E]">
                Правова інформація
              </h3>
              <ul className="space-y-1.5 text-xs font-medium">
                <li>
                  <button type="button" onClick={() => setLegalDoc('privacy')} className="hover:underline text-left">
                    Конфіденційність даних
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalDoc('terms')} className="hover:underline text-left">
                    Умови використання API
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalDoc('disclaimer')} className="hover:underline text-left">
                    Медичне та фінансове застереження
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5 text-[11px] text-[#07161E]/85 leading-relaxed space-y-1">
            <p>
              © 2025–2027 FEEL Again. Програма реалізується за підтримки Open Society Foundations. Матеріали платформи призначені виключно для інформаційних, аналітичних та координаційних цілей; FEEL Again не є постачальником медичних послуг і не надає прямих клінічних чи інвестиційних рекомендацій.
            </p>
            <p className="font-mono text-[10px] text-[#07161E]/75">
              Первинні джерела: WHO · World Bank (HEAL P180245 / WDI / SDI / HEFPI) · МОЗ / НСЗУ України · Health Cluster Ukraine · McKinsey Health Institute
            </p>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalDoc(null)}
        >
          <div
            className="max-w-lg w-full rounded-xl border border-[#07161E]/30 bg-[#FBF8F1] dark:bg-[#07161E] text-[#07161E] dark:text-[#F2EADB] p-5 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold">
                {legalDoc === 'privacy' && 'Конфіденційність даних (Zero-PII Digital Bus)'}
                {legalDoc === 'terms' && 'Умови використання API та реєстру'}
                {legalDoc === 'disclaimer' && 'Медичне, юридичне та фінансове застереження'}
              </h4>
              <button type="button" onClick={() => setLegalDoc(null)} aria-label="Закрити">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#3A2F1D] dark:text-[#D9C9A8]">
              {legalDoc === 'privacy' &&
                'Аналітичний інтерфейс FEEL Again працює виключно з агрегованими деперсоніфікованими даними. Токени доступу Google Workspace зберігаються лише в оперативній пам’яті сесії й не записуються до браузерного сховища.'}
              {legalDoc === 'terms' &&
                'Публічні ендпоінти /api/v1/mock/* надаються в режимі лише для читання для звірки паспортів R-001..R-018 та тестування контрактів MIS → ЕСОЗ. Записи аудиту у Cloud SQL доступні лише після перевірки Firebase ID Token.'}
              {legalDoc === 'disclaimer' &&
                'Цифри клінічної ефективності (PM+, WET) та макроекономічної віддачі (4:1) наведені зі вказівкою першоджерел і методологій, але не замінюють рішень сертифікованих лікарів або ліцензованих фінансових установ.'}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
