import { useState } from 'react';
import { Save, X, Wand2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Modal } from './Modal';
import { Spinner } from './Feedback';
import { notify } from './Toast';
import { useRegistrations } from '../lib/hooks';
import { generateKnockoutFixtures, generateRoundRobinFixtures, splitIntoGroups, GROUP_LABELS } from '../lib/fixtures';
import { toDatetimeLocal } from '../lib/utils';
import type { Tournament, TournamentType } from '../types';

const TYPES: { key: TournamentType; label: string }[] = [
  { key: 'knockout', label: 'Knockout' },
  { key: 'league', label: 'League' },
  { key: 'group_stage', label: 'Group Stage' },
  { key: 'league_then_knockout', label: 'League → Knockout' },
];

export function TournamentEditor({
  tournament,
  onClose,
  onSaved,
}: {
  tournament: Tournament | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const isEdit = !!tournament;
  const [form, setForm] = useState({
    name: tournament?.name ?? '',
    description: tournament?.description ?? '',
    prize: tournament?.prize ?? '',
    rules: tournament?.rules ?? '',
    max_players: tournament?.max_players ?? 32,
    type: (tournament?.type ?? 'knockout') as TournamentType,
    start_date: toDatetimeLocal(tournament?.start_date ?? null),
    end_date: toDatetimeLocal(tournament?.end_date ?? null),
    registration_deadline: toDatetimeLocal(tournament?.registration_deadline ?? null),
    banner_url: tournament?.banner_url ?? '',
    logo_url: tournament?.logo_url ?? '',
    featured: tournament?.featured ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [generate, setGenerate] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  const save = async () => {
    if (!form.name) {
      notify.error('Name required');
      return;
    }
    setBusy(true);
    const payload = {
      name: form.name,
      description: form.description,
      prize: form.prize,
      rules: form.rules,
      max_players: Number(form.max_players) || 32,
      type: form.type,
      start_date: form.start_date ? new Date(form.start_date).toISOString() : null,
      end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
      registration_deadline: form.registration_deadline ? new Date(form.registration_deadline).toISOString() : null,
      banner_url: form.banner_url,
      logo_url: form.logo_url,
      featured: form.featured,
      created_by: user?.id,
    };

    let tournamentId = tournament?.id;
    if (isEdit && tournamentId) {
      const { error } = await supabase.from('tournaments').update(payload).eq('id', tournamentId);
      if (error) {
        notify.error('Update failed', error.message);
        setBusy(false);
        return;
      }
    } else {
      const { data, error } = await supabase.from('tournaments').insert({ ...payload, status: 'draft' }).select().single();
      if (error) {
        notify.error('Create failed', error.message);
        setBusy(false);
        return;
      }
      tournamentId = (data as Tournament).id;
    }

    if (generate && tournamentId) {
      await generateFixtures(tournamentId, form.type);
    }

    notify.success(isEdit ? 'Tournament updated' : 'Tournament created');
    setBusy(false);
    onSaved();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? 'Edit tournament' : 'New tournament'}
      size="xl"
      footer={
        <>
          <button onClick={onClose} className="btn-ghost"><X size={15} /> Cancel</button>
          <button onClick={save} className="btn-primary" disabled={busy}>
            {busy ? <Spinner /> : <Save size={15} />} {isEdit ? 'Save' : 'Create'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={set('name')} placeholder="Champions Cup 2026" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea className="input min-h-[80px]" value={form.description} onChange={set('description')} />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={set('type')}>
              {TYPES.map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Max players</label>
            <input type="number" min={2} className="input" value={form.max_players} onChange={set('max_players')} />
          </div>
          <div>
            <label className="label">Start date</label>
            <input type="datetime-local" className="input" value={form.start_date} onChange={set('start_date')} />
          </div>
          <div>
            <label className="label">End date</label>
            <input type="datetime-local" className="input" value={form.end_date} onChange={set('end_date')} />
          </div>
          <div>
            <label className="label">Registration deadline</label>
            <input type="datetime-local" className="input" value={form.registration_deadline} onChange={set('registration_deadline')} />
          </div>
          <div>
            <label className="label">Prize</label>
            <input className="input" value={form.prize} onChange={set('prize')} placeholder="$500 + trophy" />
          </div>
          <div>
            <label className="label">Banner URL</label>
            <input className="input" value={form.banner_url} onChange={set('banner_url')} placeholder="https://…" />
          </div>
          <div>
            <label className="label">Logo URL</label>
            <input className="input" value={form.logo_url} onChange={set('logo_url')} placeholder="https://…" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Rules</label>
            <textarea className="input min-h-[100px]" value={form.rules} onChange={set('rules')} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4 w-4 rounded border-white/20 bg-ink-800 text-brand-500" />
            Featured on home page
          </label>
          {!isEdit && (
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input type="checkbox" checked={generate} onChange={(e) => setGenerate(e.target.checked)} className="h-4 w-4 rounded border-white/20 bg-ink-800 text-brand-500" />
              <span className="flex items-center gap-1"><Wand2 size={14} /> Auto-generate fixtures from current registrations</span>
            </label>
          )}
        </div>
      </div>
    </Modal>
  );
}

async function generateFixtures(tournamentId: string, type: TournamentType) {
  const { data: regs } = await supabase
    .from('registrations')
    .select('*, profile:profiles_public(*)')
    .eq('tournament_id', tournamentId);

  if (!regs || regs.length < 2) {
    notify.warning('Not enough players', 'Need at least 2 registered players to generate fixtures.');
    return;
  }

  // Clear existing fixtures.
  await supabase.from('fixtures').delete().eq('tournament_id', tournamentId);

  const { data: tour } = await supabase.from('tournaments').select('*').eq('id', tournamentId).maybeSingle();
  const startDate = (tour as Tournament | null)?.start_date ?? null;

  if (type === 'knockout') {
    const fixtures = generateKnockoutFixtures({
      tournament_id: tournamentId,
      registrations: regs as never,
      startDate,
      gapHours: 48,
    });
    const { error } = await supabase.from('fixtures').insert(fixtures);
    if (error) notify.error('Fixture generation failed', error.message);
    else notify.success('Knockout bracket generated');
  } else if (type === 'league') {
    const fixtures = generateRoundRobinFixtures(tournamentId, regs as never, startDate, 24);
    const { error } = await supabase.from('fixtures').insert(fixtures);
    if (error) notify.error('Fixture generation failed', error.message);
    else notify.success('Round-robin fixtures generated');
  } else if (type === 'group_stage' || type === 'league_then_knockout') {
    const groupCount = Math.max(2, Math.min(8, Math.ceil(regs.length / 4)));
    const groups = splitIntoGroups(regs as never, groupCount);
    const all: ReturnType<typeof generateRoundRobinFixtures> = [];
    groups.forEach((g, i) => {
      const label = GROUP_LABELS[i] ?? `Group ${i + 1}`;
      const f = generateRoundRobinFixtures(tournamentId, g, startDate, 24, label);
      all.push(...f);
    });
    const { error } = await supabase.from('fixtures').insert(all);
    if (error) notify.error('Fixture generation failed', error.message);
    else notify.success('Group stage fixtures generated');
  }

  // Notify all registered players.
  const notifications = regs.map((r) => ({
    user_id: (r as { user_id: string }).user_id,
    type: 'fixtures_released',
    title: 'Fixtures released',
    body: `Fixtures for your tournament are now available.`,
    link: `/tournaments/${tournamentId}`,
  }));
  if (notifications.length) {
    await supabase.from('notifications').insert(notifications);
  }
}
