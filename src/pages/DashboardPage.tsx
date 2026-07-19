import {
  Trophy,
  Target,
  TrendingUp,
  Percent,
  Calendar,
  Bell,
  Award,
  Users,
  ArrowRight,
  Activity,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useUserRegistrations, useUserFixtures, useNotifications, useAchievements } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { Skeleton, EmptyState, PageLoader } from '../components/Feedback';
import { winRate, formatDate, formatDateTime, timeAgo, countryFlag, cn } from '../lib/utils';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import { AchievementBadge } from '../components/AchievementBadge';
import type { AchievementType } from '../types';

export function DashboardPage({ navigate }: { navigate: (to: string) => void }) {
  const { user, profile } = useAuth();
  const { data: regs } = useUserRegistrations(user?.id);
  const { data: fixtures } = useUserFixtures(user?.id);
  const { data: notifications } = useNotifications(user?.id);
  const { data: achievements } = useAchievements(user?.id);

  if (!profile) return <PageLoader label="Loading your dashboard" />;

  const wp = winRate(profile.wins, profile.matches_played);
  const current = regs.filter((r) => r.tournament && (r.tournament.status === 'open' || r.tournament.status === 'ongoing'));
  const past = regs.filter((r) => r.tournament && r.tournament.status === 'completed');
  const upcomingMatches = fixtures.filter((f) => f.status === 'scheduled').slice(0, 4);
  const recentNotifs = notifications.slice(0, 5);

  return (
    <div>
      <Section>
        {/* Welcome */}
        <Card className="relative overflow-hidden p-0">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/15 blur-3xl" />
          <div className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar src={profile.avatar_url} name={profile.dls_username} size={64} ring />
              <div>
                <p className="text-sm text-slate-400">Welcome back,</p>
                <h1 className="font-display text-2xl font-bold text-white">
                  {profile.dls_username || 'Player'} <span className="ml-1">{countryFlag(profile.country)}</span>
                </h1>
                <p className="text-sm text-slate-400">
                  {profile.team_name || 'No team'} · {profile.role === 'admin' ? 'Admin' : 'Player'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/profile')} className="btn-ghost">Edit profile</button>
              <button onClick={() => navigate('/tournaments')} className="btn-primary">Find tournaments</button>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Matches" value={profile.matches_played} icon={<Activity size={16} />} tone="neutral" />
          <StatCard label="Wins" value={profile.wins} icon={<Trophy size={16} />} tone="success" />
          <StatCard label="Draws" value={profile.draws} icon={<Target size={16} />} tone="neutral" />
          <StatCard label="Losses" value={profile.losses} icon={<TrendingUp size={16} />} tone="danger" />
          <StatCard label="Win %" value={`${wp}%`} icon={<Percent size={16} />} tone="brand" />
          <StatCard label="Points" value={profile.points} icon={<Award size={16} />} tone="gold" />
        </div>

        {/* Goals */}
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard label="Goals For" value={profile.goals_for} tone="success" />
          <StatCard label="Goals Against" value={profile.goals_against} tone="danger" />
          <StatCard label="Goal Diff" value={profile.goals_for - profile.goals_against} tone="brand" />
        </div>
      </Section>

      <Section className="pt-0">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Current tournaments */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <SectionHeader
                eyebrow="In progress"
                title="Current tournaments"
                action={<button onClick={() => navigate('/tournaments')} className="btn-outline">Browse all <ArrowRight size={14} /></button>}
              />
              {current.length === 0 ? (
                <EmptyState title="No active tournaments" description="Join one to see it here." icon={<Trophy size={22} />} action={<button onClick={() => navigate('/tournaments')} className="btn-primary">Browse tournaments</button>} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {current.map((r) => (
                    <Card key={r.id} hover className="p-4">
                      <button onClick={() => navigate(`/tournaments/${r.tournament!.id}`)} className="block w-full text-left">
                        <div className="flex items-center justify-between">
                          <Badge tone={statusTone(r.tournament!.status)}>{statusLabel(r.tournament!.status)}</Badge>
                          <Badge tone="neutral">{typeLabel(r.tournament!.type)}</Badge>
                        </div>
                        <h4 className="mt-2 font-display text-lg font-semibold text-white line-clamp-1">{r.tournament!.name}</h4>
                        <p className="mt-1 text-xs text-slate-400">Starts {formatDate(r.tournament!.start_date)}</p>
                      </button>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming matches */}
            <div>
              <SectionHeader eyebrow="Schedule" title="Upcoming matches" />
              {upcomingMatches.length === 0 ? (
                <EmptyState title="No scheduled matches" description="Fixtures appear once released." icon={<Calendar size={22} />} />
              ) : (
                <div className="space-y-3">
                  {upcomingMatches.map((f) => (
                    <Card key={f.id} hover className="p-4">
                      <button onClick={() => navigate(`/matches/${f.id}`)} className="flex w-full items-center justify-between gap-4 text-left">
                        <div className="min-w-0">
                          <p className="text-xs uppercase tracking-wider text-slate-500">{f.round}</p>
                          <p className="truncate text-sm font-semibold text-white">
                            {f.player_one?.dls_username || 'TBD'} vs {f.player_two?.dls_username || 'TBD'}
                          </p>
                          <p className="text-xs text-slate-400">{formatDateTime(f.scheduled_at)}</p>
                        </div>
                        <ArrowRight size={16} className="shrink-0 text-slate-400" />
                      </button>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Tournament history */}
            <div>
              <SectionHeader eyebrow="Archive" title="Tournament history" />
              {past.length === 0 ? (
                <EmptyState title="No completed tournaments yet" icon={<Trophy size={22} />} />
              ) : (
                <Card className="p-0 overflow-hidden">
                  <div className="divide-y divide-white/5">
                    {past.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => navigate(`/tournaments/${r.tournament!.id}`)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-white/5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{r.tournament!.name}</p>
                          <p className="text-xs text-slate-400">{formatDate(r.tournament!.end_date)}</p>
                        </div>
                        <Badge tone="brand">Completed</Badge>
                      </button>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <div>
              <SectionHeader eyebrow="Inbox" title="Notifications" action={<button onClick={() => navigate('/notifications')} className="text-xs text-brand-300">View all</button>} />
              {recentNotifs.length === 0 ? (
                <EmptyState title="No notifications" icon={<Bell size={22} />} />
              ) : (
                <Card className="p-0 overflow-hidden">
                  <div className="divide-y divide-white/5">
                    {recentNotifs.map((n) => (
                      <div key={n.id} className={cn('px-4 py-3', !n.read && 'bg-brand-500/5')}>
                        <p className="text-sm font-semibold text-white">{n.title}</p>
                        <p className="text-xs text-slate-400 line-clamp-2">{n.body}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{timeAgo(n.created_at)}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            <div>
              <SectionHeader eyebrow="Honors" title="Achievements" />
              {achievements.length === 0 ? (
                <EmptyState title="No achievements yet" description="Win tournaments to earn badges." icon={<Award size={22} />} />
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
