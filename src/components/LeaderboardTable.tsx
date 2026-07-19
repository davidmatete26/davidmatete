import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { EmptyState } from './Feedback';
import { countryFlag, cn } from '../lib/utils';
import type { LeaderboardRowWithProfile } from '../types';

export function LeaderboardTable({
  rows,
  navigate,
  compact = false,
}: {
  rows: LeaderboardRowWithProfile[];
  navigate: (to: string) => void;
  compact?: boolean;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No standings yet"
        description="Leaderboard updates automatically as matches are verified."
      />
    );
  }
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">Player</th>
              <th className="px-3 py-3 text-center">P</th>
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
              <tr
                key={r.id}
                onClick={() => navigate(`/players/${r.user_id}`)}
                className="cursor-pointer hover:bg-white/5"
              >
                <td className="px-4 py-3">
                  <span className={cn('inline-flex h-7 w-7 items-center justify-center rounded-lg font-display text-xs font-bold', podiumTone(i))}>
                    {i + 1}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={r.profile?.avatar_url} name={r.profile?.dls_username || 'Player'} size={compact ? 28 : 34} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {r.profile?.dls_username || 'Player'}{' '}
                        <span className="ml-0.5">{countryFlag(r.profile?.country || '')}</span>
                      </p>
                      <p className="truncate text-xs text-slate-400">{r.profile?.team_name || 'No team'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-center text-slate-300">{r.played}</td>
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
    </div>
  );
}

function podiumTone(i: number) {
  if (i === 0) return 'bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40';
  if (i === 1) return 'bg-slate-300/10 text-slate-200 ring-1 ring-slate-300/20';
  if (i === 2) return 'bg-amber-700/20 text-amber-400 ring-1 ring-amber-700/30';
  return 'bg-ink-700 text-slate-300';
}
