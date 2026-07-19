import { useState } from 'react';
import { Mail, Lock, User, Users, Globe, Eye, EyeOff, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { notify } from '../components/Toast';
import { AuthShell } from '../components/AuthShell';
import { Spinner } from '../components/Feedback';

const COUNTRIES = [
  'NG', 'GB', 'US', 'BR', 'AR', 'ES', 'FR', 'DE', 'IT', 'PT', 'EG', 'ZA', 'KE', 'GH', 'IN', 'PK', 'ID', 'MX', 'CO', 'CA',
];

export function SignupPage({ navigate }: { navigate: (to: string) => void }) {
  const { refreshProfile } = useAuth();
  const [form, setForm] = useState({
    email: '',
    password: '',
    dls_username: '',
    team_name: '',
    country: 'NG',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.dls_username) return;
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { dls_username: form.dls_username } },
    });
    if (error) {
      notify.error('Sign up failed', error.message);
      setLoading(false);
      return;
    }
    // Create the profile row.
    const uid = data.user?.id;
    if (uid) {
      const { error: profileErr } = await supabase.from('profiles').upsert({
        id: uid,
        email: form.email,
        dls_username: form.dls_username,
        team_name: form.team_name,
        country: form.country,
      });
      if (profileErr) {
        notify.warning('Profile partially created', 'You can finish your profile from Settings.');
      }
    }
    await refreshProfile();
    notify.success('Account created!', 'Welcome to DLS Champions.');
    navigate('/dashboard');
  };

  return (
    <AuthShell
      title="Join the league"
      subtitle="Create your player account in seconds."
      navigate={navigate}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">DLS Username</label>
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9"
              placeholder="ProGamer_99"
              value={form.dls_username}
              onChange={set('dls_username')}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Team</label>
            <div className="relative">
              <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className="input pl-9"
                placeholder="FC Strikers"
                value={form.team_name}
                onChange={set('team_name')}
              />
            </div>
          </div>
          <div>
            <label className="label">Country</label>
            <div className="relative">
              <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <select className="input pl-9" value={form.country} onChange={set('country')}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              className="input pl-9"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              required
              autoComplete="email"
            />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type={showPw ? 'text' : 'password'}
              className="input pl-9 pr-9"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={set('password')}
              required
              minLength={8}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? <Spinner /> : <UserPlus size={16} />}
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <button onClick={() => navigate('/login')} className="text-brand-300 hover:text-brand-200 link-underline">
          Sign in
        </button>
      </p>
    </AuthShell>
  );
}
