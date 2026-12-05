import React from 'react';
import {
  Landmark,
  Hospital,
  Flame,
  AlertOctagon,
  Globe,
  Compass,
  Info,
} from 'lucide-react';
import { cn } from '../lib/utils';

export type SemanticGroup =
  | 'DONORS'
  | 'PROVIDERS'
  | 'OPERATIONAL'
  | 'COLLISION'
  | 'WORLD PANEL'
  | 'ANALYTICAL';

export type ArrowDirection = 'up' | 'down' | 'flat';
export type ArrowPolarity = 'good' | 'bad' | 'roi' | 'neutral';

export const GROUP_META: Record<
  SemanticGroup,
  {
    label: string;
    bg: string;
    border: string;
    accent: string;
    accentTextClass: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  DONORS: {
    label: 'DONORS',
    bg: 'bg-[#FBF8F1] dark:bg-[#092836]',
    border: 'border-[#0E4D63]/35 dark:border-[#1C6E86]/50',
    accent: '#1C6E86',
    accentTextClass: 'text-[#0B3A4D] dark:text-[#42A4C2]',
    icon: Landmark,
  },
  PROVIDERS: {
    label: 'PROVIDERS',
    bg: 'bg-[#FBF8F1] dark:bg-[#0B2422]',
    border: 'border-[#1C5A52]/35 dark:border-[#2C6E64]/50',
    accent: '#2C6E64',
    accentTextClass: 'text-[#123C3A] dark:text-[#4CA496]',
    icon: Hospital,
  },
  OPERATIONAL: {
    label: 'OPERATIONAL',
    bg: 'bg-[#FBF8F1] dark:bg-[#1D120B]',
    border: 'border-[#D35F1E]/40 dark:border-[#D35F1E]/50',
    accent: '#FB9826',
    accentTextClass: 'text-[#B5481A] dark:text-[#FB9826]',
    icon: Flame,
  },
  COLLISION: {
    label: 'COLLISION',
    bg: 'bg-[#FDF6F5] dark:bg-[#1F0B0B]',
    border: 'border-[#C0391A]/40 dark:border-[#E50914]/50',
    accent: '#E50914',
    accentTextClass: 'text-[#B81818] dark:text-[#FF5A52]',
    icon: AlertOctagon,
  },
  'WORLD PANEL': {
    label: 'WORLD PANEL',
    bg: 'bg-[#FBF8F1] dark:bg-[#171308]',
    border: 'border-[#C8901A]/45 dark:border-[#F5A300]/50',
    accent: '#F5A300',
    accentTextClass: 'text-[#9E6E08] dark:text-[#FFCB4D]',
    icon: Globe,
  },
  ANALYTICAL: {
    label: 'ANALYTICAL',
    bg: 'bg-[#FBF8F1] dark:bg-[#0F2420]',
    border: 'border-[#2E6B5C]/35 dark:border-[#5C8C72]/50',
    accent: '#5C8C72',
    accentTextClass: 'text-[#1C4A42] dark:text-[#A7C4A0]',
    icon: Compass,
  },
};

export function SignalBars({
  filled,
  color,
  weightLabel,
}: {
  filled: 1 | 2 | 3 | 4 | 5;
  color: string;
  weightLabel: string;
}) {
  const heights = [6, 9, 12, 15, 18];
  return (
    <span
      className="inline-flex items-end gap-[2px] shrink-0"
      title={`${filled}/5 · ${weightLabel}`}
      aria-label={`Вага ${filled} з 5: ${weightLabel}`}
    >
      {heights.map((h, i) => {
        const active = i < filled;
        return (
          <span
            key={i}
            style={{
              height: `${h}px`,
              backgroundColor: active ? color : 'rgba(100, 116, 139, 0.25)',
            }}
            className="w-[3px] rounded-[1px] block"
          />
        );
      })}
    </span>
  );
}

export function SemanticArrow({
  direction,
  polarity,
  label,
}: {
  direction: ArrowDirection;
  polarity: ArrowPolarity;
  label: string;
}) {
  const arrowClass =
    polarity === 'good'
      ? 'text-[#1C5A52] dark:text-[#3FA696]'
      : polarity === 'bad'
        ? 'text-[#B81818] dark:text-[#FF4D4D]'
        : polarity === 'roi'
          ? 'text-[#A87208] dark:text-[#F5A300]'
          : 'text-[#5C5447] dark:text-[#94A3B8]';

  const glyph = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '→';

  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0">
      <span className={cn('font-bold text-xs leading-none', arrowClass)} aria-hidden="true">
        {glyph}
      </span>
      <span className="text-[#4E4639] dark:text-[#D9C9A8] hc-muted">{label}</span>
    </span>
  );
}

export function InlineBloombergMetric({
  value,
  bars,
  barColor,
  weightLabel,
  direction,
  polarity,
  deltaLabel,
  large = false,
}: {
  value: string;
  bars: 1 | 2 | 3 | 4 | 5;
  barColor: string;
  weightLabel: string;
  direction: ArrowDirection;
  polarity: ArrowPolarity;
  deltaLabel: string;
  large?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SignalBars filled={bars} color={barColor} weightLabel={weightLabel} />
      <span
        className={cn(
          'font-bold text-[#07161E] dark:text-[#F2EADB] tabular-nums tracking-tight',
          large ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
        )}
      >
        {value}
      </span>
      <SemanticArrow direction={direction} polarity={polarity} label={deltaLabel} />
    </div>
  );
}

export function KpiSignalTile({
  group,
  kicker,
  value,
  bars,
  weightLabel,
  direction,
  polarity,
  deltaLabel,
  summary15s,
  registryCode,
  onDrillDown,
}: {
  group: SemanticGroup;
  kicker: string;
  value: string;
  bars: 1 | 2 | 3 | 4 | 5;
  weightLabel: string;
  direction: ArrowDirection;
  polarity: ArrowPolarity;
  deltaLabel: string;
  summary15s: string;
  registryCode?: string;
  onDrillDown?: () => void;
}) {
  const meta = GROUP_META[group];
  const Icon = meta.icon;

  return (
    <button
      type="button"
      onClick={onDrillDown}
      className={cn(
        'text-left w-full rounded-xl border p-4 hc-surface transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A300]',
        meta.bg,
        meta.border,
        onDrillDown && 'hover:border-[#C8901A] dark:hover:border-[#E8DCA8]'
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider',
            meta.accentTextClass
          )}
        >
          <Icon size={12} aria-hidden="true" />
          <span className="truncate">{kicker}</span>
        </span>
        {registryCode && (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#5C5447] dark:text-[#C9B591] group-hover:text-[#0B3A4D] dark:group-hover:text-[#E8DCA8] whitespace-nowrap shrink-0">
            {registryCode}
            <Info size={11} aria-hidden="true" />
          </span>
        )}
      </div>

      <InlineBloombergMetric
        value={value}
        bars={bars}
        barColor={meta.accent}
        weightLabel={weightLabel}
        direction={direction}
        polarity={polarity}
        deltaLabel={deltaLabel}
        large
      />

      <p className="text-xs text-[#3A2F1D] dark:text-[#D9C9A8] hc-muted mt-2.5 leading-snug line-clamp-2">
        {summary15s}
      </p>
    </button>
  );
}

export function GroupCard({
  group,
  title,
  registryCode,
  onDrillDown,
  children,
  className,
}: {
  group: SemanticGroup;
  title?: string;
  registryCode?: string;
  onDrillDown?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  const meta = GROUP_META[group];
  const Icon = meta.icon;
  return (
    <div
      className={cn(
        'rounded-xl border p-5 hc-surface shadow-sm dark:shadow-none',
        meta.bg,
        meta.border,
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider',
            meta.accentTextClass
          )}
        >
          <Icon size={13} aria-hidden="true" />
          <span>{meta.label}</span>
        </span>
        {onDrillDown && (
          <button
            type="button"
            onClick={onDrillDown}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0B3A4D] dark:text-[#E8DCA8] hover:underline whitespace-nowrap shrink-0"
          >
            <Info size={12} aria-hidden="true" />
            <span>{registryCode ? `Паспорт ${registryCode}` : 'Джерело і формула'}</span>
          </button>
        )}
      </div>
      {title && (
        <h3 className="text-sm font-bold text-[#07161E] dark:text-[#F2EADB] mb-2">{title}</h3>
      )}
      {children}
    </div>
  );
}
