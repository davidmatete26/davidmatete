import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Users,
  Gift,
  Trophy,
  CheckCircle2,
  XCircle,
  UserMinus,
  UserPlus,
  ListChecks,
  BarChart3,
  GitBranch,
  Info,
  Shield,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import {
  useTournament,
  useRegistrations,
  useFixtures,
  useLeaderboard,
} from '../lib/hooks';
import { Section, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Avatar, EntityIcon } from '../components/Avatar';
import { PageLoader, EmptyState, Spinner } from '../components/Feedback';
import { notify } from '../components/Toast';
import { formatDate, formatDateTime, countryFlag, cn, type IconType } from '../lib/utils';
import { typeLabel, statusLabel, statusTone } from './HomePage';
import { BracketView } from '../components/BracketView';
import { LeaderboardTable } from '../components/LeaderboardTable';
import type { FixtureWithPlayers } from '../types';

type Tab = 'overview' | 'fixtures' | 'bracket' | 'leaderboard' | 'players';

export function TournamentDetailPage({
  id,
  navigate,
}: {
  id: string;
  navigate: (to: string) => void;
}) {
  const { user, profile } = useAuth();
  const { data: tournament, loading } = useTournament(id);
  const { data: registrations, loading: regsLoading } = useRegistrations(id);
  const { data: fixtures } = useFixtures(id);
  const { data: leaderboard } = useLeaderboard(id);
  const [tab, setTab] = useState<Tab>('overview');
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader label="Loading tournament" />;
  if (!tournament) {
    return (
      <Section>
        <EmptyState
          title="Tournament not found"
          description="It may have been removed."
          action={<button onClick={() => navigate('/tournaments')} className="btn-ghost">Back to tournaments</button>}
        />
      </Section>
    );
  }

  const myReg = registrations.find((r) => r.user_id === user?.id);
  const isFull = registrations.length >= tournament.max_players;
  const regClosed =
    tournament.status !== 'open' ||
    (tournament.registration_deadline != null &&
      new Date(tournament.registration_deadline).getTime() < Date.now());
  const isAdmin = profile?.role === 'admin';

  const join = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('registrations').insert({
      tournament_id: id,
      user_id: user.id,
      seed: registrations.length + 1,
    });
    if (error) {
      notify.error('Could not join', error.message);
    } else {
      notify.success('Registered!', 'You joined this tournament.');
      // self-notify
      await supabase.from('notifications').insert({
        user_id: user.id,
        type: 'tournament_joined',
        title: 'Tournament joined',
        body: `You registered for ${tournament.name}.`,
        link: `/tournaments/${id}`,
      });
    }
    setBusy(false);
  };

  const leave = async () => {
    if (!myReg) return;
    setBusy(true);
    const { error } = await supabase.from('registrations').delete().eq('id', myReg.id);
    if (error) notify.error('Could not leave', error.message);
    else notify.success('Left tournament', 'You withdrew your registration.');
    setBusy(false);
  };

  const tabs: { key: Tab; label: string; icon: IconType }[] = [
    { key: 'overview', label: 'Overview', icon: Info },
    { key: 'players', label: `Players (${registrations.length})`, icon: Users },
    { key: 'fixtures', label: 'Fixtures', icon: ListChecks },
    { key: 'bracket', label: 'Bracket', icon: GitBranch },
    { key: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
  ];

  return (
    <div>
      {/* Banner */}
      <div className="relative h-56 overflow-hidden sm:h-72">
        {tournament.banner_url ? (
          <img src={tournament.banner_url} alt={tournament.name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-brand-700 via-ink-900 to-ink-950">
            <div className="absolute inset-0 bg-grid opacity-30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
        <div className="container-app absolute inset-0 flex flex-col justify-end pb-6">
          <button
            onClick={() => navigate('/tournaments')}
            className="mb-3 inline-flex w-fit items-center gap-1.5 text-sm text-slate-300 hover:text-white"
          >
            <ArrowLeft size={15} /> Tournaments
          </button>
          <div className="flex items-start gap-4">
            <EntityIcon src={tournament.logo_url} name={tournament.name} size={64} className="ring-1 ring-white/10" />
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge tone="brand">{typeLabel(tournament.type)}</Badge>
                <Badge tone={statusTone(tournament.status)}>{statusLabel(tournament.status)}</Badge>
                {tournament.featured && <Badge tone="gold">Featured</Badge>}
              </div>
              <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">{tournament.name}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="container-app -mt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  tab === t.key
                    ? 'bg-brand-500 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                )}
              >
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {myReg ? (
              <button onClick={leave} className="btn-danger" disabled={busy || regClosed}>
                {busy ? <Spinner /> : <UserMinus size={15} />}
                {regClosed ? 'Registration closed' : 'Leave'}
              </button>
            ) : (
              <button onClick={join} className="btn-primary" disabled={busy || regClosed || isFull}>
                {busy ? <Spinner /> : <UserPlus size={15} />}
                {isFull ? 'Tournament full' : regClosed ? 'Registration closed' : 'Join tournament'}
              </button>
            )}
            {isAdmin && (
              <button onClick={() => navigate(`/admin?tournament=${id}`)} className="btn-ghost">
                <Shield size={15} /> Manage
              </button>
            )}
          </div>
        </div>
      </div>

      <Section className="pt-6">
        {tab === 'overview' && (
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h3 className="font-display text-lg font-semibold text-white">About</h3>
              <p className="mt-3 text-sm text-slate-300 whitespace-pre-line">
                {tournament.description || 'No description provided.'}
              </p>
              <h3 className="mt-6 font-display text-lg font-semibold text-white">Rules</h3>
              <p className="mt-3 text-sm text-slate-300 whitespace-pre-line">
                {tournament.rules || 'Standard DLS rules apply.'}
              </p>
            </Card>
            <div className="space-y-4">
              <Card>
                <h4 className="mb-3 text-xs uppercase tracking-wider text-slate-400">Details</h4>
                <DetailRow icon={Calendar} label="Starts" value={formatDate(tournament.start_date)} />
                <DetailRow icon={Calendar} label="Ends" value={formatDate(tournament.end_date)} />
                <DetailRow icon={Calendar} label="Reg. deadline" value={formatDate(tournament.registration_deadline)} />
                <DetailRow icon={Users} label="Slots" value={`${registrations.length} / ${tournament.max_players}`} />
                <DetailRow icon={Gift} label="Prize" value={tournament.prize || '—'} />
                <DetailRow icon={Trophy} label="Format" value={typeLabel(tournament.type)} />
              </Card>
              <Card>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-xs uppercase tracking-wider text-slate-400">Registration</h4>
                  <Badge tone={myReg ? 'success' : regClosed ? 'neutral' : 'brand'}>
                    {myReg ? 'Joined' : regClosed ? 'Closed' : 'Open'}
                  </Badge>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-700">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-gold-400 transition-all"
                    style={{ width: `${Math.min(100, (registrations.length / tournament.max_players) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {registrations.length} of {tournament.max_players} players registered
                </p>
              </Card>
            </div>
          </div>
        )}

        {tab === 'players' && (
          <Card className="p-0 overflow-hidden">
            {regsLoading ? (
              <PageLoader label="Loading players" />
            ) : registrations.length === 0 ? (
              <EmptyState title="No players yet" description="Be the first to register." />
            ) : (
              <div className="divide-y divide-white/5">
                {registrations.map((r, i) => (
                  <button
                    key={r.id}
                    onClick={() => navigate(`/players/${r.user_id}`)}
                    className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-white/5"
                  >
                    <span className="w-6 text-center font-display text-sm font-bold text-slate-400">
                      {r.seed ?? i + 1}
                    </span>
                    <Avatar src={r.profile?.avatar_url} name={r.profile?.dls_username || 'Player'} size={36} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {r.profile?.dls_username || 'Player'}{' '}
                        <span className="ml-1">{countryFlag(r.profile?.country || '')}</span>
                      </p>
                      <p className="truncate text-xs text-slate-400">{r.profile?.team_name || 'No team'}</p>
                    </div>
                    {r.user_id === user?.id && <Badge tone="brand">You</Badge>}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {tab === 'fixtures' && (
          <FixturesView fixtures={fixtures} navigate={navigate} />
        )}

        {tab === 'bracket' && (
          <BracketView fixtures={fixtures} navigate={navigate} />
        )}

        {tab === 'leaderboard' && (
          <LeaderboardTable rows={leaderboard} navigate={navigate} />
        )}
      </Section>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="flex items-center gap-2 text-slate-400">
        <Icon size={14} /> {label}
      </span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

export function FixturesView({
  fixtures,
  navigate,
}: {
  fixtures: FixtureWithPlayers[];
  navigate: (to: string) => void;
}) {
  if (fixtures.length === 0) {
    return (
      <EmptyState
        title="Fixtures not released yet"
        description="They are generated automatically when registration closes."
        icon={<ListChecks size={24} />}
      />
    );
  }
  const rounds = Array.from(new Set(fixtures.map((f) => f.round)));
  return (
    <div className="space-y-6">
      {rounds.map((round) => (
        <div key={round}>
          <h3 className="mb-3 font-display text-lg font-semibold text-white">{round}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fixtures
              .filter((f) => f.round === round)
              .map((f) => (
                <FixtureCard key={f.id} fixture={f} navigate={navigate} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function FixtureCard({
  fixture,
  navigate,
}: {
  fixture: FixtureWithPlayers;
  navigate: (to: string) => void;
}) {
  const p1 = fixture.player_one;
  const p2 = fixture.player_two;
  const isBye = fixture.status === 'bye';
  return (
    <button
      onClick={() => navigate(`/matches/${fixture.id}`)}
      className="card card-hover p-4 text-left"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-slate-500">
          Match {fixture.match_index + 1}
        </span>
        {isBye ? (
          <Badge tone="neutral">Bye</Badge>
        ) : fixture.status === 'completed' ? (
          <Badge tone="success"><CheckCircle2 size={11} /> Final</Badge>
        ) : fixture.status === 'in_progress' ? (
          <Badge tone="gold">Live</Badge>
        ) : (
          <Badge tone="brand">Scheduled</Badge>
        )}
      </div>
      <div className="space-y-2">
        <PlayerLine name={p1?.dls_username} avatar={p1?.avatar_url} country={p1?.country} score={fixture.player_one_score} winner={fixture.winner_id === p1?.id} />
        <div className="flex items-center justify-center text-xs text-slate-500">vs</div>
        <PlayerLine name={p2?.dls_username} avatar={p2?.avatar_url} country={p2?.country} score={fixture.player_two_score} winner={fixture.winner_id === p2?.id} />
      </div>
      {!isBye && (
        <p className="mt-3 text-xs text-slate-500">{formatDateTime(fixture.scheduled_at)}</p>
      )}
    </button>
  );
}

function PlayerLine({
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
        <Avatar src={avatar} name={name || 'TBD'} size={28} />
        <span className={cn('truncate text-sm', winner ? 'font-semibold text-white' : 'text-slate-300')}>
          {name || 'TBD'} {country && <span className="ml-0.5">{countryFlag(country)}</span>}
        </span>
      </div>
      {score != null && (
        <span className={cn('font-display text-lg font-bold tabular-nums', winner ? 'text-gold-300' : 'text-slate-400')}>
          {score}
        </span>
      )}
    </div>
  );
}
