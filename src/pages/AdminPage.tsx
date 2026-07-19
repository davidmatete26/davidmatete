import { useEffect, useState } from 'react';
import {
  Users,
  Trophy,
  Shield,
  CheckCircle2,
  Megaphone,
  BarChart3,
  Ban,
  Trash2,
  Plus,
  Search,
  Eye,
  Calendar,
  Activity,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import {
  useAdminProfiles,
  usePendingResults,
  useAnalytics,
  useTournaments,
} from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { Spinner, EmptyState, PageLoader, ErrorState } from '../components/Feedback';
import { notify } from '../components/Toast';
import { Modal } from '../components/Modal';
import { formatDate, countryFlag, cn, type IconType } from '../lib/utils';
import { TournamentEditor } from '../components/TournamentEditor';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import type { Profile, Tournament } from '../types';

type AdminTab = 'overview' | 'users' | 'tournaments' | 'results' | 'announcements';

export function AdminPage({ navigate }: { navigate: (to: string) => void }) {
  const { profile } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');

  if (profile?.role !== 'admin') {
    return (
      <Section>
        <EmptyState
          title="Admins only"
          description="You don't have access to this area."
          action={<button onClick={() => navigate('/')} className="btn-ghost">Back home</button>}
        />
      </Section>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: IconType }[] = [
    { key: 'overview', label: 'Overview', icon: BarChart3 },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'tournaments', label: 'Tournaments', icon: Trophy },
    { key: 'results', label: 'Results', icon: CheckCircle2 },
    { key: 'announcements', label: 'Announcements', icon: Megaphone },
  ];

  return (
    <div>
      <Section>
        <SectionHeader eyebrow="Console" title="Admin dashboard" subtitle="Manage users, tournaments, results, and broadcasts." />

        <div className="mb-6 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                tab === t.key ? 'bg-brand-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              )}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && <OverviewTab />}
        {tab === 'users' && <UsersTab />}
        {tab === 'tournaments' && <TournamentsTab navigate={navigate} />}
        {tab === 'results' && <ResultsTab />}
        {tab === 'announcements' && <AnnouncementsTab />}
      </Section>
    </div>
  );
}

function OverviewTab() {
  const { data, loading } = useAnalytics();
  if (loading) return <PageLoader label="Loading analytics" />;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatCard label="Total users" value={data.totalUsers} icon={<Users size={16} />} tone="brand" />
      <StatCard label="Active tournaments" value={data.activeTournaments} icon={<Activity size={16} />} tone="gold" />
      <StatCard label="Completed" value={data.completedTournaments} icon={<Trophy size={16} />} tone="success" />
      <StatCard label="Matches played" value={data.matchesPlayed} icon={<BarChart3 size={16} />} tone="neutral" />
    </div>
  );
}

function UsersTab() {
  const { data: users, loading, reload } = useAdminProfiles();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = users.filter(
    (u) => !query || u.dls_username.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase())
  );

  const toggleSuspend = async (u: Profile) => {
    setBusy(u.id);
    const { error } = await supabase.from('profiles').update({ suspended: !u.suspended }).eq('id', u.id);
    if (error) notify.error('Update failed', error.message);
    else notify.success(u.suspended ? 'User reinstated' : 'User suspended');
    setBusy(null);
    reload();
  };

  const remove = async (u: Profile) => {
    if (!confirm(`Delete ${u.dls_username || u.email}? This cannot be undone.`)) return;
    setBusy(u.id);
    const { error } = await supabase.from('profiles').delete().eq('id', u.id);
    if (error) notify.error('Delete failed', error.message);
    else notify.success('User deleted');
    setBusy(null);
    reload();
  };

  if (loading) return <PageLoader label="Loading users" />;

  return (
    <div>
      <div className="mb-4 relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input className="input pl-9" placeholder="Search users…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3 text-left">Player</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-center">Matches</th>
                  <th className="px-4 py-3 text-center">Points</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatar_url} name={u.dls_username || 'Player'} size={32} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">
                            {u.dls_username || 'Player'} <span className="ml-0.5">{countryFlag(u.country)}</span>
                          </p>
                          <p className="truncate text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === 'admin' ? <Badge tone="gold">Admin</Badge> : <Badge tone="neutral">Player</Badge>}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-300">{u.matches_played}</td>
                    <td className="px-4 py-3 text-center text-gold-300 font-semibold">{u.points}</td>
                    <td className="px-4 py-3 text-center">
                      {u.suspended ? <Badge tone="danger">Suspended</Badge> : <Badge tone="success">Active</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => toggleSuspend(u)}
                          disabled={busy === u.id || u.role === 'admin'}
                          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-warning-400 disabled:opacity-40"
                          title={u.suspended ? 'Reinstate' : 'Suspend'}
                        >
                          {busy === u.id ? <Spinner size={14} /> : <Ban size={14} />}
                        </button>
                        <button
                          onClick={() => remove(u)}
                          disabled={busy === u.id || u.role === 'admin'}
                          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-danger-400 disabled:opacity-40"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function TournamentsTab({ navigate }: { navigate: (to: string) => void }) {
  const { data: tournaments, loading, reload } = useTournaments();
  const [editing, setEditing] = useState<Tournament | null>(null);
  const [creating, setCreating] = useState(false);

  const setStatus = async (t: Tournament, status: Tournament['status']) => {
    const { error } = await supabase.from('tournaments').update({ status }).eq('id', t.id);
    if (error) notify.error('Update failed', error.message);
    else notify.success(`Tournament marked ${status}`);
    reload();
  };

  const remove = async (t: Tournament) => {
    if (!confirm(`Delete ${t.name}? This will remove all fixtures and registrations.`)) return;
    const { error } = await supabase.from('tournaments').delete().eq('id', t.id);
    if (error) notify.error('Delete failed', error.message);
    else notify.success('Tournament deleted');
    reload();
  };

  if (loading) return <PageLoader label="Loading tournaments" />;

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={15} /> New tournament
        </button>
      </div>
      {tournaments.length === 0 ? (
        <EmptyState title="No tournaments yet" action={<button onClick={() => setCreating(true)} className="btn-primary">Create one</button>} />
      ) : (
        <div className="grid gap-3">
          {tournaments.map((t) => (
            <Card key={t.id} className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-lg font-semibold text-white">{t.name}</h4>
                    <Badge tone="brand">{typeLabel(t.type)}</Badge>
                    <Badge tone={statusTone(t.status)}>{statusLabel(t.status)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Starts {formatDate(t.start_date)} · {t.max_players} slots</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button onClick={() => navigate(`/tournaments/${t.id}`)} className="btn-ghost"><Eye size={14} /> View</button>
                  <button onClick={() => setEditing(t)} className="btn-ghost">Edit</button>
                  {t.status === 'draft' && <button onClick={() => setStatus(t, 'open')} className="btn-outline">Publish</button>}
                  {t.status === 'open' && <button onClick={() => setStatus(t, 'closed')} className="btn-outline">Close reg.</button>}
                  <button onClick={() => remove(t)} className="btn-danger"><Trash2 size={14} /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <TournamentEditor
          tournament={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSaved={() => {
            setEditing(null);
            setCreating(false);
            reload();
          }}
        />
      )}
    </div>
  );
}

function ResultsTab() {
  const { data: results, loading, reload } = usePendingResults();
  const [view, setView] = useState<string | null>(null);

  if (loading) return <PageLoader label="Loading results" />;
  if (results.length === 0) return <EmptyState title="No pending results" description="All caught up." icon={<CheckCircle2 size={22} />} />;

  return (
    <div className="space-y-3">
      {results.map((r) => (
        <Card key={r.id} className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">
                {r.fixture?.round} · Match {(r.fixture?.match_index ?? 0) + 1}
              </p>
              <p className="font-display text-lg font-bold text-white">
                {r.player_one_score} : {r.player_two_score}
              </p>
              <p className="text-xs text-slate-400">Submitted {formatDate(r.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setView(r.fixture_id)} className="btn-ghost"><Eye size={14} /> Review</button>
            </div>
          </div>
        </Card>
      ))}
      {view && (
        <ReviewRedirect fixtureId={view} onClose={() => { setView(null); reload(); }} navigate={undefined as never} />
      )}
    </div>
  );
}

function ReviewRedirect({ fixtureId, onClose }: { fixtureId: string; onClose: () => void; navigate: never }) {
  // Open the match page in a new tab for full review flow.
  useEffect(() => {
    window.open(`#/matches/${fixtureId}`, '_blank');
    onClose();
  }, [fixtureId, onClose]);
  return null;
}

function AnnouncementsTab() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<{ id: string; title: string; body: string; active: boolean; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
    setList((data as { id: string; title: string; body: string; active: boolean; created_at: string }[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void reload();
  }, []);

  const publish = async () => {
    if (!title) return;
    setBusy(true);
    const { error } = await supabase.from('announcements').insert({ title, body, active: true });
    if (error) notify.error('Publish failed', error.message);
    else {
      notify.success('Announcement broadcast');
      setTitle('');
      setBody('');
      reload();
    }
    setBusy(false);
  };

  const toggle = async (a: { id: string; active: boolean }) => {
    await supabase.from('announcements').update({ active: !a.active }).eq('id', a.id);
    reload();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <h3 className="font-display text-lg font-semibold text-white">Broadcast announcement</h3>
        <p className="mt-1 text-xs text-slate-400">Shown to all visitors on the home page.</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Season 2026 is live!" />
          </div>
          <div>
            <label className="label">Body</label>
            <textarea className="input min-h-[100px]" value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <button onClick={publish} className="btn-primary" disabled={busy}>
            {busy ? <Spinner /> : <Megaphone size={15} />} Publish
          </button>
        </div>
      </Card>
      <Card>
        <h3 className="font-display text-lg font-semibold text-white">Recent announcements</h3>
        {loading ? (
          <Spinner className="mt-4 text-brand-400" />
        ) : list.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">None yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {list.map((a) => (
              <div key={a.id} className="rounded-xl border border-white/5 bg-ink-800/60 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-white">{a.title}</p>
                  <button onClick={() => toggle(a)} className={cn('chip border', a.active ? 'border-success-500/30 text-success-400' : 'border-white/10 text-slate-400')}>
                    {a.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
                {a.body && <p className="mt-1 text-xs text-slate-400">{a.body}</p>}
                <p className="mt-1 text-[10px] text-slate-500">{formatDate(a.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
