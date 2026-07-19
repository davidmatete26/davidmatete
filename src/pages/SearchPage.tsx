import { useState } from 'react';
import { Search, Users, Trophy, User as UserIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Section, SectionHeader, Card } from '../components/Card';
import { Avatar, EntityIcon } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { Spinner, EmptyState } from '../components/Feedback';
import { countryFlag, formatDate } from '../lib/utils';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import type { ProfilePublic, Tournament } from '../types';

type Hit =
  | { kind: 'player'; id: string; username: string; team: string; country: string; avatar_url: string }
  | { kind: 'tournament'; id: string; name: string; description: string; banner_url: string; type: string; status: string; start_date: string };

export function SearchPage({ navigate }: { navigate: (to: string) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const run = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    const q = query.trim();
    const [players, tours] = await Promise.all([
      supabase
        .from('profiles_public')
        .select('id, dls_username, team_name, country, avatar_url')
        .or(`dls_username.ilike.%${q}%,team_name.ilike.%${q}%`)
        .limit(20),
      supabase
        .from('tournaments')
        .select('*')
        .or(`name.ilike.%${q}%,description.ilike.%${q}%`)
        .limit(20),
    ]);
    const playerHits: Hit[] = ((players.data as ProfilePublic[] | null) ?? []).map((p) => ({
      kind: 'player',
      id: p.id,
      username: p.dls_username,
      team: p.team_name,
      country: p.country,
      avatar_url: p.avatar_url,
    }));
    const tourHits: Hit[] = ((tours.data as Tournament[] | null) ?? []).map((t) => ({
      kind: 'tournament',
      id: t.id,
      name: t.name,
      description: t.description,
      banner_url: t.banner_url,
      type: t.type,
      status: t.status,
      start_date: t.start_date ?? '',
    }));
    setResults([...playerHits, ...tourHits]);
    setLoading(false);
  };

  return (
    <Section>
      <SectionHeader eyebrow="Discover" title="Search" subtitle="Find players, teams, and tournaments." />
      <div className="card flex items-center gap-2 p-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input pl-9 border-0 bg-transparent focus:ring-0"
            placeholder="Search by name, team, or tournament…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
          />
        </div>
        <button onClick={run} className="btn-primary">
          {loading ? <Spinner /> : <Search size={15} />} Search
        </button>
      </div>

      <div className="mt-6">
        {loading ? null : !searched ? (
          <EmptyState title="Start searching" description="Type a name above and hit search." icon={<Search size={24} />} />
        ) : results.length === 0 ? (
          <EmptyState title="No results" description="Try a different keyword." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((r) =>
              r.kind === 'player' ? (
                <Card key={`p-${r.id}`} hover className="p-4">
                  <button onClick={() => navigate(`/players/${r.id}`)} className="flex w-full items-center gap-3 text-left">
                    <Avatar src={r.avatar_url} name={r.username} size={40} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {r.username} <span className="ml-0.5">{countryFlag(r.country)}</span>
                      </p>
                      <p className="truncate text-xs text-slate-400">{r.team || 'No team'}</p>
                    </div>
                    <Badge tone="brand" className="ml-auto"><UserIcon size={11} /> Player</Badge>
                  </button>
                </Card>
              ) : (
                <Card key={`t-${r.id}`} hover className="p-4">
                  <button onClick={() => navigate(`/tournaments/${r.id}`)} className="flex w-full items-center gap-3 text-left">
                    <EntityIcon src={r.banner_url} name={r.name} size={40} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">{r.name}</p>
                      <p className="truncate text-xs text-slate-400">{formatDate(r.start_date)}</p>
                    </div>
                    <Badge tone={statusTone(r.status)} className="ml-auto">{statusLabel(r.status)}</Badge>
                  </button>
                </Card>
              )
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
