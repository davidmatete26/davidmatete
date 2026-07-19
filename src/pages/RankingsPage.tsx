import { Trophy, TrendingUp, Medal } from 'lucide-react';
import { useGlobalRankings } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { Skeleton, EmptyState } from '../components/Feedback';
import { countryFlag, cn, type IconType } from '../lib/utils';

export function RankingsPage({ navigate }: { navigate: (to: string) => void }) {
  const { data: rankings, loading } = useGlobalRankings(100);

  return (
    <div>
      <Section>
        <SectionHeader
          eyebrow="Worldwide"
          title="Player rankings"
          subtitle="The global ladder of DLS Champions players."
        />

        {/* Podium */}
        {!loading && rankings.length >= 3 && (
          <div className="mb-8 grid grid-cols-3 gap-4 items-end">
            <PodiumCard rank={2} row={rankings[1]} navigate={navigate} />
            <PodiumCard rank={1} row={rankings[0]} navigate={navigate} highlight />
            <PodiumCard rank={3} row={rankings[2]} navigate={navigate} />
          </div>
        )}

        {loading ? (
          <Skeleton className="h-96" />
        ) : rankings.length === 0 ? (
          <EmptyState title="No ranked players yet" description="Play tournaments to earn a rank." icon={<Trophy size={24} />} />
        ) : (
          <Card className="p-0 overflow-hidden">
            <div className="divide-y divide-white/5">
              {rankings.map((r, i) => (
                <button
                  key={r.user_id}
                  onClick={() => navigate(`/players/${r.user_id}`)}
                  className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-white/5"
                >
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg font-display text-sm font-bold', tone(i))}>
                    {i + 1}
                  </span>
                  <Avatar src={r.profile?.avatar_url} name={r.profile?.dls_username || 'Player'} size={36} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {r.profile?.dls_username || 'Player'} <span className="ml-1">{countryFlag(r.profile?.country || '')}</span>
                    </p>
                    <p className="truncate text-xs text-slate-400">{r.profile?.team_name || 'No team'}</p>
                  </div>
                  <div className="hidden items-center gap-4 sm:flex">
                    <Mini icon={Trophy} value={r.wins} label="W" />
                    <Mini icon={TrendingUp} value={r.tournaments_played} label="Events" />
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-bold text-gold-300">{r.points}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">pts</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        )}
      </Section>
    </div>
  );
}

function PodiumCard({
  rank,
  row,
  navigate,
  highlight,
}: {
  rank: number;
  row: { user_id: string; points: number; wins: number; profile?: { dls_username: string; avatar_url: string; country: string } };
  navigate: (to: string) => void;
  highlight?: boolean;
}) {
  const heights = { 1: 'h-40', 2: 'h-32', 3: 'h-28' } as const;
  const tones = {
    1: 'from-gold-400/30 to-gold-600/10 ring-gold-400/50',
    2: 'from-slate-300/20 to-slate-500/10 ring-slate-300/30',
    3: 'from-amber-700/30 to-amber-900/10 ring-amber-700/40',
  } as const;
  return (
    <button
      onClick={() => navigate(`/players/${row.user_id}`)}
      className={cn(
        'card card-hover flex flex-col items-center justify-end gap-2 bg-gradient-to-b p-4 ring-1',
        heights[rank as 1 | 2 | 3],
        tones[rank as 1 | 2 | 3],
        highlight && 'shadow-gold'
      )}
    >
      <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink-900/60 font-display text-sm font-bold text-white">
        {rank}
      </div>
      <Avatar src={row.profile?.avatar_url} name={row.profile?.dls_username || 'Player'} size={highlight ? 64 : 52} ring={highlight} />
      <p className="text-sm font-semibold text-white text-center">
        {row.profile?.dls_username || 'Player'} <span>{countryFlag(row.profile?.country || '')}</span>
      </p>
      <Badge tone="gold">{row.points} pts</Badge>
    </button>
  );
}

function Mini({ icon: Icon, value, label }: { icon: IconType; value: number; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-400">
      <Icon size={12} /> {value} <span className="text-slate-600">{label}</span>
    </div>
  );
}

function tone(i: number) {
  if (i === 0) return 'bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40';
  if (i === 1) return 'bg-slate-300/10 text-slate-200 ring-1 ring-slate-300/20';
  if (i === 2) return 'bg-amber-700/20 text-amber-400 ring-1 ring-amber-700/30';
  return 'bg-ink-700 text-slate-300';
}
