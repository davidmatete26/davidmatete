import { Crown, Medal, Target, TrendingUp, Heart } from 'lucide-react';
import { cn, type IconType } from '../lib/utils';
import type { AchievementType } from '../types';

const META: Record<AchievementType, { icon: IconType; tone: string; label: string }> = {
  champion: { icon: Crown, tone: 'from-gold-400/20 to-gold-600/10 text-gold-300 ring-gold-400/40', label: 'Champion' },
  runner_up: { icon: Medal, tone: 'from-slate-300/15 to-slate-500/10 text-slate-200 ring-slate-300/30', label: 'Runner Up' },
  best_scorer: { icon: Target, tone: 'from-brand-500/20 to-brand-700/10 text-brand-300 ring-brand-500/40', label: 'Best Scorer' },
  most_wins: { icon: TrendingUp, tone: 'from-success-500/20 to-success-600/10 text-success-400 ring-success-500/40', label: 'Most Wins' },
  fair_play: { icon: Heart, tone: 'from-rose-500/15 to-rose-700/10 text-rose-300 ring-rose-500/30', label: 'Fair Play' },
};

export function AchievementBadge({
  type,
  title,
  description,
}: {
  type: AchievementType;
  title?: string;
  description?: string;
}) {
  const m = META[type];
  const Icon = m.icon;
  return (
    <div className={cn('relative flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br p-4 text-center ring-1', m.tone)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-900/40">
        <Icon size={22} />
      </div>
      <div>
        <p className="font-display text-sm font-bold">{title || m.label}</p>
        {description && <p className="mt-0.5 text-[11px] text-slate-400 line-clamp-2">{description}</p>}
      </div>
    </div>
  );
}
