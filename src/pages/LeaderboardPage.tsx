import { useState } from 'react';
import { Trophy, Search } from 'lucide-react';
import { useGlobalRankings, useTournaments, useLeaderboard } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { LeaderboardTable } from '../components/LeaderboardTable';
import { Skeleton, EmptyState } from '../components/Feedback';
import { typeLabel } from './HomePage';

export function LeaderboardPage({ navigate }: { navigate: (to: string) => void }) {
  const { data: tournaments } = useTournaments();
  const [selected, setSelected] = useState<string>('global');
  const { data: globalRankings, loading: gLoading } = useGlobalRankings(100);
  const { data: tourRows, loading: tLoading } = useLeaderboard(selected !== 'global' ? selected : undefined);

  const completed = tournaments.filter((t) => t.status === 'ongoing' || t.status === 'completed');

  return (
    <div>
      <Section>
        <SectionHeader
          eyebrow="Standings"
          title="Leaderboards"
          subtitle="Live standings across global and per-tournament competitions."
        />

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => setSelected('global')}
            className={chipClass(selected === 'global')}
          >
            <Trophy size={14} /> Global
          </button>
          {completed.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelected(t.id)}
              className={chipClass(selected === t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>

        {selected === 'global' ? (
          gLoading ? (
            <Skeleton className="h-64" />
          ) : globalRankings.length === 0 ? (
            <EmptyState title="No global rankings yet" description="Play some tournaments to appear here." icon={<Trophy size={24} />} />
          ) : (
            <GlobalLeaderboard rows={globalRankings} navigate={navigate} />
          )
        ) : tLoading ? (
          <Skeleton className="h-64" />
        ) : (
          <LeaderboardTable rows={tourRows} navigate={navigate} />
        )}
      </Section>
    </div>
  );
}

function chipClass(active: boolean) {
  return active
    ? 'flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white'
    : 'flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-sm font-semibold text-slate-300 hover:bg-white/10';
}

function GlobalLeaderboard({
  rows,
  navigate,
}: {
  rows: { user_id: string; points: number; wins: number; draws: number; losses: number; goals_for: number; goals_against: number; goal_diff: number; tournaments_played: number; position: number; profile?: { dls_username: string; avatar_url: string; country: string; team_name: string } }[];
  navigate: (to: string) => void;
}) {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3 text-left">Rank</th>
              <th className="px-4 py-3 text-left">Player</th>
              <th className="px-3 py-3 text-center">Events</th>
              <th className="px-3 py-3 text-center">W</th>
              <th className="px-3 py-3 text-center">D</th>
              <th className="px-3 py-3 text-center">L</th>
              <th className="px-3 py-3 text-center">GF</th>
              <th className="px-3 py-3 text-center">GA</th>
              <th className="px-3 py-3 text-center">GD</th>
              <th className="px-4 py-3 text-center">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((r, i) => (
              <tr key={r.user_id} onClick={() => navigate(`/players/${r.user_id}`)} className="cursor-pointer hover:bg-white/5">
                <td className="px-4 py-3">
                  <span className={podiumTone(i)}>{r.position || i + 1}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{r.profile?.country ? flag(r.profile.country) : ''}</span>
                    <div>
                      <p className="font-semibold text-white">{r.profile?.dls_username || 'Player'}</p>
                      <p className="text-xs text-slate-400">{r.profile?.team_name || 'No team'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-center text-slate-300">{r.tournaments_played}</td>
                <td className="px-3 py-3 text-center text-success-400">{r.wins}</td>
                <td className="px-3 py-3 text-center text-slate-300">{r.draws}</td>
                <td className="px-3 py-3 text-center text-danger-400">{r.losses}</td>
                <td className="px-3 py-3 text-center text-slate-300">{r.goals_for}</td>
                <td className="px-3 py-3 text-center text-slate-300">{r.goals_against}</td>
                <td className="px-3 py-3 text-center text-slate-300">{r.goal_diff > 0 ? `+${r.goal_diff}` : r.goal_diff}</td>
                <td className="px-4 py-3 text-center">
                  <span className="font-display text-base font-bold text-gold-300">{r.points}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function podiumTone(i: number) {
  if (i === 0) return 'inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40 font-display text-xs font-bold';
  if (i === 1) return 'inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-300/10 text-slate-200 ring-1 ring-slate-300/20 font-display text-xs font-bold';
  if (i === 2) return 'inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-700/20 text-amber-400 ring-1 ring-amber-700/30 font-display text-xs font-bold';
  return 'inline-flex h-7 w-7 items-center justify-center rounded-lg bg-ink-700 text-slate-300 font-display text-xs font-bold';
}

function flag(c: string) {
  if (!c || c.length !== 2) return '';
  return String.fromCodePoint(...c.toUpperCase().split('').map((x) => 0x1f1e6 + x.charCodeAt(0) - 65));
}
