import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Image as ImageIcon,
  Send,
  Shield,
  RotateCcw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Section, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Avatar } from '../components/Avatar';
import { PageLoader, EmptyState, Spinner } from '../components/Feedback';
import { notify } from '../components/Toast';
import { Modal } from '../components/Modal';
import { formatDateTime, countdown, countryFlag, cn } from '../lib/utils';
import { STORAGE_BUCKET } from '../lib/supabase';
import type { FixtureWithPlayers, MatchResult } from '../types';

export function MatchPage({
  id,
  navigate,
}: {
  id: string;
  navigate: (to: string) => void;
}) {
  const { user, profile } = useAuth();
  const [fixture, setFixture] = useState<FixtureWithPlayers | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    supabase
      .from('fixtures')
      .select(
        '*, player_one:profiles_public!fixtures_player_one_id_fkey(*), player_two:profiles_public!fixtures_player_two_id_fkey(*), winner:profiles_public!fixtures_winner_id_fkey(*), result:match_results(*)'
      )
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error) setFixture(data as FixtureWithPlayers | null);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <PageLoader label="Loading match" />;
  if (!fixture) {
    return (
      <Section>
        <EmptyState title="Match not found" action={<button onClick={() => navigate('/tournaments')} className="btn-ghost">Back</button>} />
      </Section>
    );
  }

  const p1 = fixture.player_one;
  const p2 = fixture.player_two;
  const isParticipant = user && (fixture.player_one_id === user.id || fixture.player_two_id === user.id);
  const isAdmin = profile?.role === 'admin';
  const result = fixture.result?.[0] as MatchResult | undefined;
  const c = countdown(fixture.scheduled_at);

  return (
    <div>
      <Section>
        <button
          onClick={() => navigate(`/tournaments/${fixture.tournament_id}`)}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
        >
          <ArrowLeft size={15} /> Back to tournament
        </button>

        <Card className="p-0 overflow-hidden">
          <div className="border-b border-white/5 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">{fixture.round}</p>
                <h2 className="font-display text-xl font-bold text-white">Match {fixture.match_index + 1}</h2>
              </div>
              <StatusBadge fixture={fixture} />
            </div>
          </div>

          {/* Scoreboard */}
          <div className="grid grid-cols-3 items-center gap-4 px-6 py-10">
            <PlayerBlock name={p1?.dls_username} avatar={p1?.avatar_url} country={p1?.country} team={p1?.team_name} score={fixture.player_one_score} winner={fixture.winner_id === p1?.id} />
            <div className="text-center">
              <p className="font-display text-4xl font-bold text-slate-500 sm:text-5xl">
                {fixture.player_one_score != null && fixture.player_two_score != null ? (
                  <span className="text-white">{fixture.player_one_score} : {fixture.player_two_score}</span>
                ) : (
                  'VS'
                )}
              </p>
              <p className="mt-2 text-xs text-slate-500">{formatDateTime(fixture.scheduled_at)}</p>
            </div>
            <PlayerBlock name={p2?.dls_username} avatar={p2?.avatar_url} country={p2?.country} team={p2?.team_name} score={fixture.player_two_score} winner={fixture.winner_id === p2?.id} align="right" />
          </div>

          {/* Countdown */}
          {!c.past && fixture.status === 'scheduled' && (
            <div className="mx-6 mb-6 rounded-xl border border-brand-500/30 bg-brand-500/10 px-4 py-3 text-center text-sm text-brand-200">
              <Clock size={14} className="mb-0.5 mr-1.5 inline" />
              Starts in {c.days}d {c.hours}h {c.minutes}m {c.seconds}s
            </div>
          )}

          {/* Result area */}
          <div className="border-t border-white/5 px-6 py-5">
            {result ? (
              <ResultPanel result={result} isAdmin={isAdmin} onVerify={() => setVerifyOpen(true)} screenshot={result.screenshot_url} />
            ) : isParticipant && fixture.status !== 'completed' && fixture.status !== 'bye' ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-sm text-slate-300">No result submitted yet.</p>
                <button onClick={() => setSubmitOpen(true)} className="btn-primary">
                  <Send size={15} /> Submit result
                </button>
              </div>
            ) : !result && fixture.status === 'completed' ? (
              <p className="text-center text-sm text-slate-400">Result recorded by admin.</p>
            ) : (
              <p className="text-center text-sm text-slate-400">Results will be submitted by the players once the match is played.</p>
            )}
          </div>
        </Card>
      </Section>

      <SubmitResultModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        fixture={fixture}
        userId={user!.id}
        onDone={() => {
          setSubmitOpen(false);
          // reload fixture
          supabase
            .from('fixtures')
            .select('*, player_one:profiles_public!fixtures_player_one_id_fkey(*), player_two:profiles_public!fixtures_player_two_id_fkey(*), winner:profiles_public!fixtures_winner_id_fkey(*), result:match_results(*)')
            .eq('id', id)
            .maybeSingle()
            .then(({ data }) => setFixture(data as FixtureWithPlayers | null));
        }}
      />

      <VerifyResultModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        result={result}
        fixture={fixture}
        onDone={() => {
          setVerifyOpen(false);
          supabase
            .from('fixtures')
            .select('*, player_one:profiles_public!fixtures_player_one_id_fkey(*), player_two:profiles_public!fixtures_player_two_id_fkey(*), winner:profiles_public!fixtures_winner_id_fkey(*), result:match_results(*)')
            .eq('id', id)
            .maybeSingle()
            .then(({ data }) => setFixture(data as FixtureWithPlayers | null));
        }}
      />
    </div>
  );
}

function StatusBadge({ fixture }: { fixture: FixtureWithPlayers }) {
  if (fixture.status === 'completed') return <Badge tone="success"><CheckCircle2 size={11} /> Final</Badge>;
  if (fixture.status === 'in_progress') return <Badge tone="gold">Live</Badge>;
  if (fixture.status === 'bye') return <Badge tone="neutral">Bye</Badge>;
  return <Badge tone="brand">Scheduled</Badge>;
}

function PlayerBlock({
  name,
  avatar,
  country,
  team,
  score,
  winner,
  align = 'left',
}: {
  name?: string;
  avatar?: string;
  country?: string;
  team?: string;
  score?: number | null;
  winner?: boolean;
  align?: 'left' | 'right';
}) {
  return (
    <div className={cn('flex flex-col items-center gap-2 text-center', align === 'right' && 'sm:items-end')}>
      <Avatar src={avatar} name={name || 'TBD'} size={72} ring={winner} />
      <div>
        <p className="font-display text-lg font-bold text-white">
          {name || 'TBD'} {country && <span className="ml-0.5">{countryFlag(country)}</span>}
        </p>
        <p className="text-xs text-slate-400">{team || 'No team'}</p>
      </div>
      {winner && <Badge tone="gold">Winner</Badge>}
    </div>
  );
}

function ResultPanel({
  result,
  isAdmin,
  onVerify,
  screenshot,
}: {
  result: MatchResult;
  isAdmin: boolean;
  onVerify: () => void;
  screenshot: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Submitted result</p>
          <p className="font-display text-2xl font-bold text-white">
            {result.player_one_score} : {result.player_two_score}
          </p>
        </div>
        <ResultStatusBadge status={result.status} />
      </div>
      {result.notes && (
        <p className="rounded-lg border border-white/5 bg-ink-800/60 p-3 text-sm text-slate-300">
          {result.notes}
        </p>
      )}
      {screenshot && (
        <a href={screenshot} target="_blank" rel="noreferrer" className="block">
          <div className="group relative overflow-hidden rounded-xl border border-white/10">
            <img src={screenshot} alt="Match screenshot" className="w-full object-cover transition group-hover:opacity-90" />
            <div className="absolute inset-0 flex items-center justify-center bg-ink-950/40 opacity-0 transition group-hover:opacity-100">
              <span className="rounded-lg bg-ink-900/80 px-3 py-1.5 text-xs font-semibold text-white">View full</span>
            </div>
          </div>
        </a>
      )}
      {result.admin_notes && (
        <p className="rounded-lg border border-warning-500/20 bg-warning-500/5 p-3 text-sm text-warning-400">
          <AlertTriangle size={14} className="mb-0.5 mr-1 inline" />
          Admin: {result.admin_notes}
        </p>
      )}
      {isAdmin && result.status !== 'approved' && (
        <button onClick={onVerify} className="btn-gold">
          <Shield size={15} /> Review result
        </button>
      )}
    </div>
  );
}

function ResultStatusBadge({ status }: { status: MatchResult['status'] }) {
  switch (status) {
    case 'approved':
      return <Badge tone="success"><CheckCircle2 size={11} /> Approved</Badge>;
    case 'rejected':
      return <Badge tone="danger"><XCircle size={11} /> Rejected</Badge>;
    case 'resubmit':
      return <Badge tone="warning"><RotateCcw size={11} /> Resubmit requested</Badge>;
    default:
      return <Badge tone="brand">Pending review</Badge>;
  }
}

function SubmitResultModal({
  open,
  onClose,
  fixture,
  userId,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  fixture: FixtureWithPlayers;
  userId: string;
  onDone: () => void;
}) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const s1 = Number(p1);
    const s2 = Number(p2);
    if (Number.isNaN(s1) || Number.isNaN(s2)) {
      notify.error('Invalid score', 'Enter valid numbers for both scores.');
      return;
    }
    setBusy(true);
    let screenshotUrl = '';
    if (file) {
      const ext = file.name.split('.').pop();
      const path = `screenshots/${fixture.id}/${userId}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (upErr) {
        notify.error('Upload failed', upErr.message);
        setBusy(false);
        return;
      }
      const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      screenshotUrl = pub.publicUrl;
    }

    const { error } = await supabase.from('match_results').insert({
      fixture_id: fixture.id,
      submitter_id: userId,
      player_one_score: s1,
      player_two_score: s2,
      screenshot_url: screenshotUrl,
      notes,
      status: 'pending',
    });
    if (error) {
      notify.error('Submit failed', error.message);
      setBusy(false);
      return;
    }
    notify.success('Result submitted', 'An admin will review it shortly.');
    onDone();
    setBusy(false);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit match result"
      footer={
        <>
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} className="btn-primary" disabled={busy}>
            {busy ? <Spinner /> : <Send size={15} />} Submit
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{fixture.player_one?.dls_username || 'Player 1'} score</label>
            <input type="number" min={0} className="input" value={p1} onChange={(e) => setP1(e.target.value)} />
          </div>
          <div>
            <label className="label">{fixture.player_two?.dls_username || 'Player 2'} score</label>
            <input type="number" min={0} className="input" value={p2} onChange={(e) => setP2(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Screenshot</label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-ink-800/60 px-4 py-6 text-sm text-slate-300 hover:border-brand-500/40">
            <Upload size={16} />
            {file ? file.name : 'Click to upload a screenshot'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          {file && (
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
              <ImageIcon size={12} /> {file.name}
            </div>
          )}
        </div>
        <div>
          <label className="label">Notes (optional)</label>
          <textarea className="input min-h-[80px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything the admin should know…" />
        </div>
      </div>
    </Modal>
  );
}

function VerifyResultModal({
  open,
  onClose,
  result,
  fixture,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  result?: MatchResult;
  fixture: FixtureWithPlayers;
  onDone: () => void;
}) {
  const [adminNotes, setAdminNotes] = useState('');
  const [busy, setBusy] = useState(false);

  if (!result) return null;

  const decide = async (status: MatchResult['status']) => {
    setBusy(true);
    const updates: Partial<MatchResult> = {
      status,
      admin_notes: adminNotes,
      reviewed_at: new Date().toISOString(),
    };
    const { error } = await supabase.from('match_results').update(updates).eq('id', result.id);
    if (error) {
      notify.error('Update failed', error.message);
      setBusy(false);
      return;
    }

    if (status === 'approved') {
      // Advance the fixture + bracket.
      const s1 = result.player_one_score;
      const s2 = result.player_two_score;
      const winnerId = s1 > s2 ? fixture.player_one_id : s2 > s1 ? fixture.player_two_id : null;
      await supabase
        .from('fixtures')
        .update({
          status: 'completed',
          player_one_score: s1,
          player_two_score: s2,
          winner_id: winnerId,
        })
        .eq('id', fixture.id);

      // Promote winner to next round placeholder.
      if (winnerId) {
        const nextRoundIndex = await findNextRoundIndex(fixture.tournament_id, fixture.round);
        if (nextRoundIndex) {
          await supabase
            .from('fixtures')
            .update({
              [`player_${nextRoundIndex.slot}_id` as 'player_one_id']: winnerId,
            })
            .eq('id', nextRoundIndex.id);
        }
      }

      // Notify submitter.
      await supabase.from('notifications').insert({
        user_id: result.submitter_id,
        type: 'result_approved',
        title: 'Result approved',
        body: `Your result for ${fixture.round} match ${fixture.match_index + 1} was approved.`,
        link: `/matches/${fixture.id}`,
      });
      notify.success('Result approved', 'Bracket advanced.');
    } else if (status === 'resubmit') {
      await supabase.from('notifications').insert({
        user_id: result.submitter_id,
        type: 'result_resubmit',
        title: 'New screenshot requested',
        body: adminNotes || 'Please submit a clearer screenshot.',
        link: `/matches/${fixture.id}`,
      });
      notify.warning('Resubmit requested', 'Player has been notified.');
    } else {
      notify.info('Result rejected', 'Player has been notified.');
    }
    setBusy(false);
    onDone();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Review result"
      size="lg"
      footer={
        <>
          <button onClick={() => decide('rejected')} className="btn-danger" disabled={busy}>
            <XCircle size={15} /> Reject
          </button>
          <button onClick={() => decide('resubmit')} className="btn-ghost" disabled={busy}>
            <RotateCcw size={15} /> Request new screenshot
          </button>
          <button onClick={() => decide('approved')} className="btn-gold" disabled={busy}>
            <CheckCircle2 size={15} /> Approve
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-white/5 bg-ink-800/60 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-500">Score</p>
          <p className="font-display text-3xl font-bold text-white">
            {result.player_one_score} : {result.player_two_score}
          </p>
        </div>
        {result.screenshot_url && (
          <img src={result.screenshot_url} alt="Screenshot" className="w-full rounded-xl border border-white/10" />
        )}
        {result.notes && (
          <p className="rounded-lg border border-white/5 bg-ink-800/60 p-3 text-sm text-slate-300">
            Player notes: {result.notes}
          </p>
        )}
        <div>
          <label className="label">Admin notes (visible to player)</label>
          <textarea className="input min-h-[80px]" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

// Find the next-round fixture slot to promote the winner into.
async function findNextRoundIndex(
  tournamentId: string,
  currentRound: string
): Promise<{ id: string; slot: 'one' | 'two' } | null> {
  const order = [
    'Round of 64',
    'Round of 32',
    'Round of 16',
    'Quarter Finals',
    'Semi Finals',
    'Final',
  ];
  const idx = order.indexOf(currentRound);
  if (idx === -1 || idx === order.length - 1) return null;
  const next = order[idx + 1];
  const { data } = await supabase
    .from('fixtures')
    .select('id, match_index, player_one_id, player_two_id')
    .eq('tournament_id', tournamentId)
    .eq('round', next)
    .order('match_index', { ascending: true });
  if (!data || data.length === 0) return null;
  const target = data[Math.floor((data as { match_index: number }[])[0]?.match_index ?? 0)] ?? data[0];
  // Fill slot one first, then slot two.
  const row = target as { id: string; player_one_id: string | null; player_two_id: string | null };
  const slot: 'one' | 'two' = row.player_one_id == null ? 'one' : 'two';
  return { id: row.id, slot };
}
