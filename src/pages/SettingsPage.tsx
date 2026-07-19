import { useState } from 'react';
import { Moon, Globe, Bell, Save, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Section, SectionHeader, Card } from '../components/Card';
import { notify } from '../components/Toast';

export function SettingsPage({ navigate }: { navigate: (to: string) => void }) {
  const { profile } = useAuth();
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState('en');
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);

  if (!profile) {
    return (
      <Section>
        <Card>
          <p className="text-sm text-slate-300">Sign in to manage your settings.</p>
          <button onClick={() => navigate('/login')} className="btn-primary mt-3">Sign in</button>
        </Card>
      </Section>
    );
  }

  return (
    <Section>
      <SectionHeader eyebrow="Preferences" title="Settings" subtitle="Personalize your DLS Champions experience." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-white">
            <Moon size={16} className="text-brand-400" /> Appearance
          </h3>
          <Toggle label="Dark mode" description="Use the dark esports theme." checked={darkMode} onChange={setDarkMode} />
        </Card>

        <Card>
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-white">
            <Globe size={16} className="text-brand-400" /> Language
          </h3>
          <label className="label">Interface language</label>
          <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="pt">Português</option>
            <option value="ar">العربية</option>
          </select>
          <p className="mt-2 text-xs text-slate-500">More languages coming soon.</p>
        </Card>

        <Card>
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-white">
            <Bell size={16} className="text-brand-400" /> Notifications
          </h3>
          <Toggle label="Email notifications" description="Fixture releases, reminders, approvals." checked={notifEmail} onChange={setNotifEmail} />
          <div className="mt-3">
            <Toggle label="In-app notifications" description="Show the bell badge with live updates." checked={notifPush} onChange={setNotifPush} />
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-white">
            <UserIcon size={16} className="text-brand-400" /> Account
          </h3>
          <p className="text-sm text-slate-300">{profile.email}</p>
          <p className="mt-1 text-xs text-slate-500">Role: {profile.role}</p>
          <div className="mt-4 flex gap-2">
            <button onClick={() => navigate('/profile')} className="btn-ghost">Edit profile</button>
            <button onClick={() => navigate('/dashboard')} className="btn-outline">Dashboard</button>
          </div>
        </Card>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={() => notify.success('Settings saved')} className="btn-primary">
          <Save size={15} /> Save preferences
        </button>
      </div>
    </Section>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        {description && <p className="text-xs text-slate-400">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-ink-700'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
        />
      </button>
    </label>
  );
}
