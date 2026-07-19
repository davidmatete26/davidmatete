import { useState } from 'react';
import { Mail, ArrowLeft, MailCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { notify } from '../components/Toast';
import { AuthShell } from '../components/AuthShell';
import { Spinner } from '../components/Feedback';

export function ForgotPasswordPage({ navigate }: { navigate: (to: string) => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/#/reset-password`,
    });
    setLoading(false);
    if (error) {
      notify.error('Request failed', error.message);
      return;
    }
    setSent(true);
    notify.success('Reset link sent', 'Check your inbox for the reset link.');
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="We'll email you a secure reset link."
      navigate={navigate}
    >
      {sent ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-500/15 text-success-400">
            <MailCheck size={22} />
          </div>
          <p className="text-sm text-slate-300">
            If an account exists for <span className="font-semibold text-white">{email}</span>, a
            reset link is on its way.
          </p>
          <button onClick={() => navigate('/login')} className="btn-ghost mt-2">
            <ArrowLeft size={15} /> Back to login
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                className="input pl-9"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? <Spinner /> : <Mail size={16} />}
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="flex w-full items-center justify-center gap-1.5 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft size={14} /> Back to login
          </button>
        </form>
      )}
    </AuthShell>
  );
}
