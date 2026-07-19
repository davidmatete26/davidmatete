import type { ReactNode } from 'react';
import { Trophy } from 'lucide-react';

export function AuthShell({
  title,
  subtitle,
  children,
  navigate,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  navigate: (to: string) => void;
}) {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-40" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-40 w-80 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="container-app relative flex items-center justify-center py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2.5"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
                <Trophy size={20} className="text-white" />
              </div>
            </button>
            <h1 className="mt-4 font-display text-2xl font-bold text-white">{title}</h1>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>
          <div className="card p-6 sm:p-8 animate-fade-up">{children}</div>
        </div>
      </div>
    </div>
  );
}
