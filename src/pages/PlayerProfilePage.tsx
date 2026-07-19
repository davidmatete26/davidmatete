import { ArrowLeft, Trophy, Target, TrendingUp, Award, Calendar, Users } from 'lucide-react';
import { useProfile, useAchievements, useUserFixtures, useUserRegistrations } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { StatCard } from '../components/StatCard';
import { PageLoader, EmptyState } from '../components/Feedback';
import { winRate, formatDate, countryFlag } from '../lib/utils';
import { AchievementBadge } from '../components/AchievementBadge';
import { FixtureCard } from './TournamentDetailPage';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import type { AchievementType } from '../types';

export function PlayerProfilePage({
  id,
  navigate,
}: {
  id: string;
  navigate: (to: string) => void;
}) {
  const { data: profile, loading } = useProfile(id);
  const { data: achievements } = useAchievements(id);
  const { data: fixtures } = useUserFixtures(id);
  const { data: regs } = useUserRegistrations(id);

  if (loading) return <PageLoader label="Loading player" />;
  if (!profile) {
    return (
      <Section>
        <EmptyState title="Player not found" action={<button onClick={() => navigate('/rankings')} className="btn-ghost">Back to rankings</button>} />
      </Section>
    );
  }

  const wp = winRate(profile.wins, profile.matches_played);
  const past = regs.filter((r) => r.tournament && r.tournament.status === 'completed');
  const active = regs.filter((r) => r.tournament && (r.tournament.status === 'open' || r.tournament.status === 'ongoing'));

  return (
    <div>
      {/* Header banner */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-brand-700 via-ink-900 to-ink-950">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="pointer-events-none absolute -top-20 right-10 h-48 w-48 rounded-full bg-gold-400/10 blur-3xl" />
      </div>

      <div className="container-app -mt-16">
        <button onClick={() => navigate('/rankings')} className="mb-3 inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white">
          <ArrowLeft size={15} /> Rankings
        </button>
        <Card className="relative p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar src={profile.avatar_url} name={profile.dls_username} size={96} ring />
            <div className="flex-1">
              <h1 className="font-display text-2xl font-bold text-white">
                {profile.dls_username || 'Player'} <span className="ml-1">{countryFlag(profile.country)}</span>
              </h1>
              <p className="text-sm text-slate-400">{profile.team_name || 'No team'}</p>
              {profile.bio && <p className="mt-2 text-sm text-slate-300 max-w-2xl">{profile.bio}</p>}
            </div>
            <div className="flex gap-2">
              <Badge tone="brand">{profile.role === 'admin' ? 'Admin' : 'Player'}</Badge>
              <Badge tone="gold">Joined {formatDate(profile.created_at)}</Badge>
            </div>
          </div>
        </Card>
      </div>

      <Section className="pt-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <SectionHeader eyebrow="Stats" title="Performance" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Matches" value={profile.matches_played} tone="neutral" />
                <StatCard label="Win %" value={`${wp}%`} tone="brand" />
                <StatCard label="Wins" value={profile.wins} tone="success" />
                <StatCard label="Points" value={profile.points} tone="gold" />
                <StatCard label="Goals For" value={profile.goals_for} tone="success" />
                <StatCard label="Goals Against" value={profile.goals_against} tone="danger" />
                <StatCard label="Draws" value={profile.draws} tone="neutral" />
                <StatCard label="Losses" value={profile.losses} tone="danger" />
              </div>
            </div>

            <div>
              <SectionHeader eyebrow="History" title="Recent matches" />
              {fixtures.length === 0 ? (
                <EmptyState title="No matches yet" icon={<Trophy size={22} />} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {fixtures.slice(0, 6).map((f) => (
                    <FixtureCard key={f.id} fixture={f} navigate={navigate} />
                  ))}
                </div>
              )}
            </div>

            <div>
              <SectionHeader eyebrow="Tournaments" title="Tournament history" />
              {past.length === 0 ? (
                <EmptyState title="No completed tournaments" icon={<Trophy size={22} />} />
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
                          <p className="text-xs text-slate-400">{formatDate(r.tournament!.end_date)} · {typeLabel(r.tournament!.type)}</p>
                        </div>
                        <Badge tone="brand">Completed</Badge>
                      </button>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <SectionHeader eyebrow="Active" title="Current tournaments" />
              {active.length === 0 ? (
                <EmptyState title="Not in any active tournaments" icon={<Users size={22} />} />
              ) : (
                <div className="space-y-3">
                  {active.map((r) => (
                    <Card key={r.id} hover className="p-4">
                      <button onClick={() => navigate(`/tournaments/${r.tournament!.id}`)} className="block w-full text-left">
                        <Badge tone={statusTone(r.tournament!.status)}>{statusLabel(r.tournament!.status)}</Badge>
                        <p className="mt-2 font-display text-base font-semibold text-white">{r.tournament!.name}</p>
                        <p className="text-xs text-slate-400">Starts {formatDate(r.tournament!.start_date)}</p>
                      </button>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div>
              <SectionHeader eyebrow="Honors" title="Trophies" />
              {achievements.length === 0 ? (
                <EmptyState title="No trophies yet" icon={<Award size={22} />} />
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
