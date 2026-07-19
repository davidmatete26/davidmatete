import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export function Badge({
  children,
  tone = 'brand',
  className,
}: {
  children: ReactNode;
  tone?: 'brand' | 'gold' | 'success' | 'warning' | 'danger' | 'neutral';
  className?: string;
}) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-300 border-brand-500/30',
    gold: 'bg-gold-400/15 text-gold-300 border-gold-400/30',
    success: 'bg-success-500/15 text-success-400 border-success-500/30',
    warning: 'bg-warning-500/15 text-warning-400 border-warning-500/30',
    danger: 'bg-danger-500/15 text-danger-400 border-danger-500/30',
    neutral: 'bg-white/5 text-slate-300 border-white/10',
  };
  return (
    <span className={cn('chip border', tones[tone], className)}>{children}</span>
  );
}
