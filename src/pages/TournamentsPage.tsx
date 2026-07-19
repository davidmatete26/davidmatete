import { useState } from 'react';
import { Calendar, Users, Gift, Search, Filter, Plus, Trophy } from 'lucide-react';
import { useTournaments } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Skeleton, EmptyState } from '../components/Feedback';
import { formatDate, cn } from '../lib/utils';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import type { TournamentStatus } from '../types';

const FILTERS: { key: TournamentStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'ongoing', label: 'Live' },
  { key: 'completed', label: 'Completed' },
  { key: 'draft', label: 'Draft' },
];

export function TournamentsPage({ navigate }: { navigate: (to: string) => void }) {
  const { data: tournaments, loading } = useTournaments();
  const [filter, setFilter] = useState<TournamentStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = tournaments.filter((t) => {
    const matchesFilter = filter === 'all' || t.status === filter;
    const matchesQuery =
      !query ||
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.description.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <div>
      <Section className="pb-6">
        <SectionHeader
          eyebrow="Compete"
          title="Tournaments"
          subtitle="Browse every active and past DLS Champions event."
        />
        <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9"
              placeholder="Search tournaments…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <Filter size={15} className="shrink-0 text-slate-500" />
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  filter === f.key
                    ? 'bg-brand-500 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section className="pt-0">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <Skeleton className="h-32" />
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No tournaments found"
            description="Try adjusting your filters or search."
            icon={<Trophy size={24} />}
            action={<button onClick={() => navigate('/')} className="btn-ghost">Back home</button>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <Card key={t.id} hover className="p-0 overflow-hidden">
                <button onClick={() => navigate(`/tournaments/${t.id}`)} className="block w-full text-left">
                  <div className="relative h-36">
                    {t.banner_url ? (
                      <img src={t.banner_url} alt={t.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-brand-700 to-ink-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <Badge tone="brand">{typeLabel(t.type)}</Badge>
                      <Badge tone={statusTone(t.status)}>{statusLabel(t.status)}</Badge>
                      {t.featured && <Badge tone="gold">Featured</Badge>}
                    </div>
                  </div>
                  <div className="p-5">
                    <h4 className="font-display text-lg font-semibold text-white line-clamp-1">{t.name}</h4>
                    <p className="mt-1 text-sm text-slate-400 line-clamp-2">{t.description}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1.5"><Calendar size={12} /> {formatDate(t.start_date)}</span>
                      <span className="flex items-center gap-1.5"><Users size={12} /> {t.max_players}</span>
                      {t.prize && <span className="flex items-center gap-1.5 text-gold-300"><Gift size={12} /> {t.prize}</span>}
                    </div>
                  </div>
                </button>
              </Card>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
