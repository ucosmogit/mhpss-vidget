import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  TrendingUp, 
  AlertOctagon, 
  Database, 
  ShieldCheck, 
  Network,
  Users,
  Briefcase,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, AreaChart, Area, Cell, ComposedChart
} from 'recharts';
import { cn } from './lib/utils';

// --- MOCK DATA ---
const clinicalDynamics = [
  { month: 'Січ', sessions: 12000, eHealthSync: 1500, retention: 40 },
  { month: 'Лют', sessions: 15000, eHealthSync: 1800, retention: 42 },
  { month: 'Бер', sessions: 22000, eHealthSync: 2500, retention: 45 },
  { month: 'Кві', sessions: 28000, eHealthSync: 3100, retention: 48 },
  { month: 'Тра', sessions: 35000, eHealthSync: 4000, retention: 55 },
  { month: 'Чер', sessions: 42000, eHealthSync: 5040, retention: 62 },
];

const rctData = [
  { stage: 'Початок (Baseline)', 'Депресія (%)': 94.2 },
  { stage: 'Через 3 місяці (Після 5 сесій)', 'Депресія (%)': 30.0 }
];

const newIndicators = [
  { name: 'ЕСОЗ Sync Rate', value: 12, label: '%', target: 80, status: 'critical' },
  { name: 'Time-to-Intervention', value: 14, label: 'днів', target: 30, status: 'good' },
  { name: 'Cost per HADS point', value: 6, label: '$', target: 10, status: 'good' },
  { name: 'WHODAS Динаміка', value: -4.17, label: 'пт', target: -3, status: 'good' }
];

// --- COMPONENTS ---

function MetricCard({ title, value, label, trend, trendLabel, icon: Icon, color = "teal" }: any) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden group">
      <div className={cn(
        "absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 blur-xl transition-all group-hover:opacity-20",
        color === 'teal' ? "bg-teal-500" : color === 'orange' ? "bg-orange-500" : color === 'rose' ? "bg-rose-500" : "bg-emerald-500"
      )} />
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-white tracking-tight">{value}</span>
            {label && <span className="text-slate-500 text-sm">{label}</span>}
          </div>
        </div>
        <div className={cn(
          "p-2 rounded-lg",
          color === 'teal' ? "bg-teal-500/10 text-teal-400" : color === 'orange' ? "bg-orange-500/10 text-orange-400" : color === 'rose' ? "bg-rose-500/10 text-rose-400" : "bg-emerald-500/10 text-emerald-400"
        )}>
          <Icon size={20} />
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-1.5 mt-4">
          <span className={cn(
            "text-xs font-semibold px-2 py-0.5 rounded-md flex items-center gap-1",
            trend > 0 ? "text-teal-400 bg-teal-500/10" : "text-emerald-400 bg-emerald-500/10"
          )}>
            {trend > 0 ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
            {Math.abs(trend)}%
          </span>
          <span className="text-slate-500 text-xs">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string, subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
        <div className="w-1.5 h-6 bg-teal-500 rounded-full" />
        {title}
      </h2>
      {subtitle && <p className="text-sm text-slate-400 mt-1 ml-3.5">{subtitle}</p>}
    </div>
  );
}

// --- VIEWS (TABS) ---

function ClinicalValidationView() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <SectionHeader 
          title="Клінічна Валідація: 5 Сесій для Важких Станів" 
          subtitle="Доказова база ефективності короткострокових втручань для депресії та ПТСР" 
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-lg">
              <h4 className="text-emerald-400 font-semibold text-sm flex items-center gap-2 mb-2">
                <ShieldCheck size={16} /> PM+ Пакистан (РКД)
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed mb-3">
                Радомізоване дослідження серед населення з високим рівнем дистресу:
              </p>
              <ul className="text-xs text-slate-400 space-y-2">
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-emerald-500"/> Зниження депресії з 94.2% до 30%</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-emerald-500"/> Зменшення ПТСР симптомів на 92%</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-emerald-500"/> Покращення функціонування (WHODAS -4.17)</li>
              </ul>
            </div>

            <div className="bg-teal-500/10 border border-teal-500/20 p-4 rounded-lg">
              <h4 className="text-teal-400 font-semibold text-sm flex items-center gap-2 mb-2">
                <FileText size={16} /> Протоколи NICE
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Травмофокусована КПТ (ТФ-КПТ) та EMDR рекомендовані як 5-сесійні втручання навіть для <strong>важкого ПТСР</strong>, якщо розпочаті впродовж 1-го місяця після травматичної події.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-lg p-4">
             <h4 className="text-sm font-medium text-slate-300 mb-4 text-center">Рівень клінічної депресії (PM+ РКД Дослідження)</h4>
             <div className="h-56">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={rctData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                   <XAxis dataKey="stage" stroke="#64748B" />
                   <YAxis stroke="#64748B" domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                   <RechartsTooltip cursor={{fill: '#1E293B'}} contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px' }} />
                   <Bar dataKey="Депресія (%)" radius={[4, 4, 0, 0]}>
                      {rctData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#F43F5E' : '#10B981'} />
                      ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function WorldBankStatusView() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Project Status */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-rose-500/30 rounded-xl p-5 relative shadow-[0_0_30px_rgba(244,63,94,0.05)]">
            <div className="absolute top-0 right-0 bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-lg rounded-tr-xl">
              Статус: Системна перешкода
            </div>
            
            <SectionHeader 
              title="Статус Проєкту World Bank (HEAL Ukraine)" 
              subtitle="Кількісне виконання задовільне, системна інтеграція заблокована" 
            />
            
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                <Database className="text-teal-500 mx-auto mb-2" size={24} />
                <div className="text-2xl font-bold text-white mb-1">655,000+</div>
                <div className="text-xs text-slate-400">Отримали послуги MHPSS<br/>(Оцінка: Задовільно)</div>
              </div>
              <div className="bg-rose-500/5 p-4 rounded-lg border border-rose-500/30 text-center relative overflow-hidden">
                <Network className="text-rose-500 mx-auto mb-2" size={24} />
                <div className="text-2xl font-bold text-rose-500 mb-1">12%</div>
                <div className="text-xs text-rose-300">Надходження даних в ЕСОЗ<br/>(Критичний розрив MIS)</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                <Activity className="text-orange-400 mx-auto mb-2" size={24} />
                <div className="text-2xl font-bold text-white mb-1">Втрата фінансування</div>
                <div className="text-xs text-slate-400">НСЗУ не бачить пацієнтів<br/>(Держава не відшкодовує)</div>
              </div>
            </div>

            <div className="h-64 mt-8">
              <ResponsiveContainer width="100%" height="100%">
                 <ComposedChart data={clinicalDynamics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="month" stroke="#64748B" tick={{fontSize: 12}} />
                    <YAxis stroke="#64748B" tick={{fontSize: 12}} />
                    <RechartsTooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }}/>
                    <Area type="monotone" name="Реальні сесії (KoBo/ActivityInfo)" dataKey="sessions" fill="#01BACF" fillOpacity={0.1} stroke="#01BACF" strokeWidth={2} />
                    <Line type="monotone" name="Синхронізовано з ЕСОЗ" dataKey="eHealthSync" stroke="#F43F5E" strokeWidth={3} strokeDasharray="5 5" dot={{r: 4}} />
                 </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Action Plan & New Indicators */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <AlertOctagon className="text-orange-500" size={18} />
              Рішення для Безперешкодного Виконання
            </h3>

            <div className="space-y-3 flex-grow">
                <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <h4 className="text-orange-400 font-semibold text-sm mb-1">1. Шлюз API (MIS → ЕСОЗ)</h4>
                  <p className="text-xs text-slate-300">Обов'язкова деперсоніфікована передача даних з гуманітарних систем до МІС.</p>
                </div>
                <div className="p-3 rounded-lg bg-teal-500/10 border border-teal-500/20">
                  <h4 className="text-teal-400 font-semibold text-sm mb-1">2. Легалізація Парапрофесіоналів</h4>
                  <p className="text-xs text-slate-300">Введення ролі "Фасилітатор PM+" у довідники ЕСОЗ для обліку коротких втручань.</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-850 border border-slate-700">
                  <h4 className="text-slate-300 font-semibold text-sm mb-1">3. Offline-Sync для Блекаутів</h4>
                  <p className="text-xs text-slate-400">Відкладений імпорт даних для мультидисциплінарних мобільних команд.</p>
                </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold text-white mb-4">Розширені Індикатори </h3>
            <div className="space-y-4">
              {newIndicators.map((ind, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div>
                     <span className="text-sm font-medium text-slate-300 block">{ind.name}</span>
                     <span className="text-[10px] text-slate-500">Ціль: {ind.target} {ind.label}</span>
                  </div>
                  <div className="text-right">
                     <span className={cn(
                       "text-lg font-bold",
                       ind.status === 'critical' ? 'text-rose-500' : 'text-emerald-400'
                     )}>
                       {ind.value} <span className="text-xs opacity-70">{ind.label}</span>
                     </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}

// --- MAIN LAYOUT ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'clinical' | 'wb_status'>('wb_status');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-[0_0_15px_rgba(1,186,207,0.4)]">
              <Activity className="text-white" size={18} />
            </div>
            <div>
              <h1 className="font-bold text-white leading-tight">Стратегічний MHPSS Дашборд</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Комплексний Аналіз та Синхронізація ЕСОЗ</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="flex space-x-1 bg-slate-900 border border-slate-800 p-1 rounded-xl mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('wb_status')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2",
              activeTab === 'wb_status' ? "bg-slate-800 text-white shadow-sm ring-1 ring-orange-500/30" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Database size={16} className={activeTab === 'wb_status' ? "text-orange-400" : ""} />
            Статус WB та Інтеграція ЕСОЗ
          </button>
          <button
            onClick={() => setActiveTab('clinical')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2",
              activeTab === 'clinical' ? "bg-slate-800 text-white shadow-sm ring-1 ring-teal-500/30" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <ShieldCheck size={16} className={activeTab === 'clinical' ? "text-teal-400" : ""} />
            Клінічна База: Ефективність 5 Сесій
          </button>
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'wb_status' && <WorldBankStatusView key="wb_status" />}
          {activeTab === 'clinical' && <ClinicalValidationView key="clinical" />}
        </AnimatePresence>
      </div>
      
    </div>
  );
}
