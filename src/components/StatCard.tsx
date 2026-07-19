import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

type StatTone = 'brand' | 'gold' | 'success' | 'danger' | 'neutral';

export function StatCard({
  label,
  value,
  icon,
  tone = 'neutral',
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: StatTone;
  hint?: string;
}) {
  const tones: Record<StatTone, string> = {
    brand: 'text-brand-300',
    gold: 'text-gold-300',
    success: 'text-success-400',
    danger: 'text-danger-400',
    neutral: 'text-slate-200',
  };
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        {icon && <div className={cn('opacity-80', tones[tone])}>{icon}</div>}
      </div>
      <p className={cn('mt-2 font-display text-2xl font-bold', tones[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
