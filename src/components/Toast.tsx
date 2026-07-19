import { useEffect, useState } from 'react';
import { CheckCircle2, Info, XCircle, AlertTriangle, X } from 'lucide-react';
import { cn } from '../lib/utils';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}

let listeners: ((t: Toast) => void)[] = [];
let counter = 0;

export function toast(tone: ToastTone, title: string, description?: string) {
  const t: Toast = { id: ++counter, tone, title, description };
  listeners.forEach((l) => l(t));
}

export const notify = {
  success: (title: string, description?: string) => toast('success', title, description),
  error: (title: string, description?: string) => toast('error', title, description),
  info: (title: string, description?: string) => toast('info', title, description),
  warning: (title: string, description?: string) => toast('warning', title, description),
};

export function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    const sub = (t: Toast) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== t.id));
      }, 4200);
    };
    listeners.push(sub);
    return () => {
      listeners = listeners.filter((l) => l !== sub);
    };
  }, []);

  const dismiss = (id: number) => setItems((prev) => prev.filter((x) => x.id !== id));

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-card animate-fade-up',
            toneClasses(t.tone)
          )}
        >
          <div className="mt-0.5">{toneIcon(t.tone)}</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">{t.title}</p>
            {t.description && <p className="mt-0.5 text-xs text-slate-300">{t.description}</p>}
          </div>
          <button
            onClick={() => dismiss(t.id)}
            className="rounded p-1 text-slate-400 hover:text-white"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

function toneClasses(tone: ToastTone): string {
  switch (tone) {
    case 'success':
      return 'bg-ink-850 border-success-500/40';
    case 'error':
      return 'bg-ink-850 border-danger-500/40';
    case 'warning':
      return 'bg-ink-850 border-warning-500/40';
    default:
      return 'bg-ink-850 border-brand-500/40';
  }
}

function toneIcon(tone: ToastTone) {
  switch (tone) {
    case 'success':
      return <CheckCircle2 size={18} className="text-success-400" />;
    case 'error':
      return <XCircle size={18} className="text-danger-400" />;
    case 'warning':
      return <AlertTriangle size={18} className="text-warning-400" />;
    default:
      return <Info size={18} className="text-brand-400" />;
  }
}
