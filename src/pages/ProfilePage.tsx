import { useState } from 'react';
import { User as UserIcon, Upload, Save, Trophy, Target, TrendingUp, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { useAchievements, useUserFixtures } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { StatCard } from '../components/StatCard';
import { Spinner, EmptyState, PageLoader } from '../components/Feedback';
import { notify } from '../components/Toast';
import { winRate, formatDate, countryFlag } from '../lib/utils';
import { STORAGE_BUCKET } from '../lib/supabase';
import { AchievementBadge } from '../components/AchievementBadge';
import { FixtureCard } from './TournamentDetailPage';
import type { AchievementType } from '../types';

const COUNTRIES = ['NG', 'GB', 'US', 'BR', 'AR', 'ES', 'FR', 'DE', 'IT', 'PT', 'EG', 'ZA', 'KE', 'GH', 'IN', 'PK', 'ID', 'MX', 'CO', 'CA'];

export function ProfilePage({ navigate }: { navigate: (to: string) => void }) {
  const { user, profile, refreshProfile } = useAuth();
  const { data: achievements } = useAchievements(user?.id);
  const { data: fixtures } = useUserFixtures(user?.id);
  const [form, setForm] = useState({
    dls_username: profile?.dls_username ?? '',
    team_name: profile?.team_name ?? '',
    country: profile?.country ?? 'NG',
    bio: profile?.bio ?? '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  if (!profile) return <PageLoader label="Loading profile" />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setBusy(true);
    let avatarUrl = profile.avatar_url;
    if (file) {
      const ext = file.name.split('.').pop();
      const path = `avatars/${user!.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: true });
      if (upErr) {
        notify.error('Upload failed', upErr.message);
        setBusy(false);
        return;
      }
      avatarUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        dls_username: form.dls_username,
        team_name: form.team_name,
        country: form.country,
        bio: form.bio,
        avatar_url: avatarUrl,
      })
      .eq('id', user!.id);
    if (error) notify.error('Save failed', error.message);
    else {
      notify.success('Profile saved');
      await refreshProfile();
    }
    setBusy(false);
  };

  const wp = winRate(profile.wins, profile.matches_played);
  const recentMatches = fixtures.slice(0, 6);

  return (
    <div>
      <Section>
        <SectionHeader eyebrow="Account" title="My profile" subtitle="Update your player identity, bio, and avatar." />

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Editor */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar src={profile.avatar_url} name={profile.dls_username} size={88} ring />
                <div className="flex-1">
                  <h3 className="font-display text-lg font-semibold text-white">{profile.dls_username || 'Player'}</h3>
                  <p className="text-sm text-slate-400">{profile.email}</p>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
                    <Upload size={14} /> Upload new avatar
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  {file && <p className="mt-1 text-xs text-slate-400">{file.name}</p>}
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="mb-4 font-display text-lg font-semibold text-white">Player details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">DLS Username</label>
                  <div className="relative">
                    <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input className="input pl-9" value={form.dls_username} onChange={set('dls_username')} />
                  </div>
                </div>
                <div>
                  <label className="label">Team name</label>
                  <input className="input" value={form.team_name} onChange={set('team_name')} />
                </div>
                <div>
                  <label className="label">Country</label>
                  <select className="input" value={form.country} onChange={set('country')}>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c} {countryFlag(c)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Current rank</label>
                  <input className="input" value={`#${profile.points} pts`} disabled />
                </div>
              </div>
              <div className="mt-4">
                <label className="label">Bio</label>
                <textarea className="input min-h-[100px]" value={form.bio} onChange={set('bio')} placeholder="Tell the league about yourself…" />
              </div>
              <div className="mt-4 flex justify-end">
                <button onClick={save} className="btn-primary" disabled={busy}>
                  {busy ? <Spinner /> : <Save size={15} />} Save changes
                </button>
              </div>
            </Card>

            {/* Match history */}
            <div>
              <SectionHeader eyebrow="History" title="Match history" />
              {recentMatches.length === 0 ? (
                <EmptyState title="No matches yet" icon={<Trophy size={22} />} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {recentMatches.map((f) => (
                    <FixtureCard key={f.id} fixture={f} navigate={navigate} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column: stats + achievements */}
          <div className="space-y-6">
            <Card>
              <h3 className="mb-4 font-display text-lg font-semibold text-white">Statistics</h3>
              <div className="grid grid-cols-2 gap-3">
                <StatCard label="Matches" value={profile.matches_played} tone="neutral" />
                <StatCard label="Win %" value={`${wp}%`} tone="brand" />
                <StatCard label="Wins" value={profile.wins} tone="success" />
                <StatCard label="Draws" value={profile.draws} tone="neutral" />
                <StatCard label="Losses" value={profile.losses} tone="danger" />
                <StatCard label="Points" value={profile.points} tone="gold" />
                <StatCard label="Goals For" value={profile.goals_for} tone="success" />
                <StatCard label="Goals Against" value={profile.goals_against} tone="danger" />
              </div>
            </Card>

            <div>
              <SectionHeader eyebrow="Honors" title="Trophies" />
              {achievements.length === 0 ? (
                <EmptyState title="No trophies yet" description="Compete and win to earn badges." icon={<Award size={22} />} />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {achievements.map((a) => (
                    <AchievementBadge key={a.id} type={a.type as AchievementType} title={a.title} description={a.description} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
