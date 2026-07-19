import type { ReactNode } from 'react';
import { cn, initials } from '../lib/utils';

export function Avatar({
  src,
  name,
  size = 40,
  ring = false,
  className,
}: {
  src?: string;
  name: string;
  size?: number;
  ring?: boolean;
  className?: string;
}) {
  const dim = { width: size, height: size };
  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-full bg-ink-700 flex items-center justify-center font-display font-bold text-slate-200',
        ring && 'ring-2 ring-brand-500/60 ring-offset-2 ring-offset-ink-900',
        className
      )}
      style={dim}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span style={{ fontSize: size * 0.36 }}>{initials(name)}</span>
      )}
    </div>
  );
}

export function AvatarStack({
  avatars,
  max = 4,
  size = 28,
}: {
  avatars: { src?: string; name: string }[];
  max?: number;
  size?: number;
}) {
  const shown = avatars.slice(0, max);
  const extra = avatars.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((a, i) => (
        <div
          key={i}
          className="rounded-full ring-2 ring-ink-900 overflow-hidden"
          style={{ zIndex: max - i }}
        >
          <Avatar src={a.src} name={a.name} size={size} />
        </div>
      ))}
      {extra > 0 && (
        <div
          className="rounded-full bg-ink-700 ring-2 ring-ink-900 flex items-center justify-center text-xs font-semibold text-slate-300"
          style={{ width: size, height: size }}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}

export function EntityIcon({
  src,
  name,
  size = 48,
  className,
}: {
  src?: string;
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-ink-700 to-ink-800 flex items-center justify-center font-display font-bold text-brand-300 border border-white/5',
        className
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span style={{ fontSize: size * 0.4 }}>{initials(name)}</span>
      )}
    </div>
  );
}
