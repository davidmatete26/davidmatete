import { useMemo } from 'react';
import { Trophy } from 'lucide-react';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { EmptyState } from './Feedback';
import { countryFlag, cn } from '../lib/utils';
import type { FixtureWithPlayers } from '../types';

export function BracketView({
  fixtures,
  navigate,
}: {
  fixtures: FixtureWithPlayers[];
  navigate: (to: string) => void;
}) {
  const rounds = useMemo(() => {
    const map = new Map<string, FixtureWithPlayers[]>();
    fixtures.forEach((f) => {
      if (!map.has(f.round)) map.set(f.round, []);
      map.get(f.round)!.push(f);
    });
    return Array.from(map.entries()).map(([round, items]) => ({
      round,
      items: items.sort((a, b) => a.match_index - b.match_index),
    }));
  }, [fixtures]);

  if (fixtures.length === 0 || rounds.every((r) => r.items.every((m) => m.status === 'bye'))) {
    return (
      <EmptyState
        title="Bracket not available"
        description="The bracket is generated automatically once registration closes."
        icon={<Trophy size={24} />}
      />
    );
  }

  return (
    <div className="card overflow-x-auto p-4">
      <div className="flex gap-4 min-w-max pb-2">
        {rounds.map((r, ri) => (
          <div key={r.round} className="flex flex-col" style={{ minWidth: 220 }}>
            <h4 className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
              {r.round}
            </h4>
            <div className="flex flex-col gap-3 justify-around flex-1">
              {r.items.map((m) => (
                <BracketMatch key={m.id} fixture={m} navigate={navigate} />
              ))}
            </div>
            {ri === rounds.length - 1 && r.items[0]?.winner_id && (
              <div className="mt-4 flex items-center justify-center">
                <Badge tone="gold"><Trophy size={12} /> Champion crowned</Badge>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function BracketMatch({
  fixture,
  navigate,
}: {
  fixture: FixtureWithPlayers;
  navigate: (to: string) => void;
}) {
  const isBye = fixture.status === 'bye';
  return (
    <button
      onClick={() => !isBye && navigate(`/matches/${fixture.id}`)}
      className={cn(
        'rounded-xl border bg-ink-800/70 p-2.5 text-left transition-all hover:border-brand-500/40 hover:shadow-glow',
        isBye ? 'border-white/5 opacity-60' : 'border-white/10'
      )}
    >
      <BracketSide name={fixture.player_one?.dls_username} avatar={fixture.player_one?.avatar_url} country={fixture.player_one?.country} score={fixture.player_one_score} winner={fixture.winner_id === fixture.player_one?.id} />
      <div className="my-1 h-px bg-white/5" />
      <BracketSide name={fixture.player_two?.dls_username} avatar={fixture.player_two?.avatar_url} country={fixture.player_two?.country} score={fixture.player_two_score} winner={fixture.winner_id === fixture.player_two?.id} />
    </button>
  );
}

function BracketSide({
  name,
  avatar,
  country,
  score,
  winner,
}: {
  name?: string;
  avatar?: string;
  country?: string;
  score?: number | null;
  winner?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar src={avatar} name={name || 'TBD'} size={24} />
        <span className={cn('truncate text-xs', winner ? 'font-semibold text-white' : 'text-slate-300')}>
          {name || 'TBD'} {country && <span className="ml-0.5">{countryFlag(country)}</span>}
        </span>
      </div>
      <span className={cn('font-display text-sm font-bold tabular-nums', winner ? 'text-gold-300' : 'text-slate-500')}>
        {score ?? '—'}
      </span>
    </div>
  );
}
