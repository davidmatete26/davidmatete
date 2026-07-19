import type { Fixture, RegistrationWithProfile } from '../types';

// Round names for knockout brackets of various sizes.
const KNOCKOUT_ROUNDS: { size: number; rounds: string[] }[] = [
  { size: 2, rounds: ['Final'] },
  { size: 4, rounds: ['Semi Finals', 'Final'] },
  { size: 8, rounds: ['Quarter Finals', 'Semi Finals', 'Final'] },
  { size: 16, rounds: ['Round of 16', 'Quarter Finals', 'Semi Finals', 'Final'] },
  { size: 32, rounds: ['Round of 32', 'Round of 16', 'Quarter Finals', 'Semi Finals', 'Final'] },
  { size: 64, rounds: ['Round of 64', 'Round of 32', 'Round of 16', 'Quarter Finals', 'Semi Finals', 'Final'] },
];

export function knockoutRoundsForSize(size: number): string[] {
  const entry = KNOCKOUT_ROUNDS.find((r) => r.size === size);
  if (entry) return entry.rounds;
  // Fallback: derive from power of two
  const rounds: string[] = [];
  let n = size;
  while (n > 1) {
    rounds.unshift(roundNameFor(n));
    n /= 2;
  }
  return rounds;
}

function roundNameFor(matches: number): string {
  switch (matches) {
    case 1:
      return 'Final';
    case 2:
      return 'Semi Finals';
    case 4:
      return 'Quarter Finals';
    case 8:
      return 'Round of 16';
    case 16:
      return 'Round of 32';
    case 32:
      return 'Round of 64';
    default:
      return `Round of ${matches * 2}`;
  }
}

// Pad players to the next power of two; byes fill empty slots.
export function nextPow2(n: number): number {
  let p = 2;
  while (p < n) p *= 2;
  return p;
}

export interface KnockoutFixtureInput {
  tournament_id: string;
  registrations: RegistrationWithProfile[];
  startDate: string | null;
  gapHours: number; // days between rounds -> hours
}

// Generate knockout fixtures with byes. Returns Fixture rows without ids (let DB assign).
export function generateKnockoutFixtures(
  input: KnockoutFixtureInput
): Omit<Fixture, 'id' | 'created_at'>[] {
  const regs = [...input.registrations].sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999));
  const size = nextPow2(regs.length);
  const rounds = knockoutRoundsForSize(size);
  const fixtures: Omit<Fixture, 'id' | 'created_at'>[] = [];

  const baseDate = input.startDate ? new Date(input.startDate) : new Date();

  // Round 0: seed the bracket. Standard seeding pairs 1v16, 8v9, etc. for size 16.
  const slots: (RegistrationWithProfile | null)[] = new Array(size).fill(null);
  for (let i = 0; i < regs.length; i++) slots[i] = regs[i];

  // Pair adjacent slots for round 0.
  let roundIndex = 0;
  const roundName = rounds[0];
  const roundDate = new Date(baseDate);
  let matchIndex = 0;
  const pairs: [number, number][] = [];
  for (let i = 0; i < size; i += 2) pairs.push([i, i + 1]);

  for (const [aIdx, bIdx] of pairs) {
    const a = slots[aIdx];
    const b = slots[bIdx];
    const isBye = !a || !b;
    fixtures.push({
      tournament_id: input.tournament_id,
      round: roundName,
      match_index: matchIndex++,
      player_one_id: a?.user_id ?? null,
      player_two_id: b?.user_id ?? null,
      scheduled_at: isBye ? null : roundDate.toISOString(),
      status: isBye ? 'bye' : 'scheduled',
      player_one_score: null,
      player_two_score: null,
      winner_id: isBye ? (a?.user_id ?? b?.user_id ?? null) : null,
      group_label: null,
    });
  }

  // Future rounds: empty placeholders so the bracket can render ahead of time.
  for (let r = 1; r < rounds.length; r++) {
    const matchesInRound = size / Math.pow(2, r + 1);
    const d = new Date(baseDate);
    d.setHours(d.getHours() + input.gapHours * r);
    for (let m = 0; m < matchesInRound; m++) {
      fixtures.push({
        tournament_id: input.tournament_id,
        round: rounds[r],
        match_index: m,
        player_one_id: null,
        player_two_id: null,
        scheduled_at: d.toISOString(),
        status: 'scheduled',
        player_one_score: null,
        player_two_score: null,
        winner_id: null,
        group_label: null,
      });
    }
  }

  return fixtures;
}

// Round-robin (circle method). Returns fixtures for a single round robin.
export function generateRoundRobinFixtures(
  tournament_id: string,
  registrations: RegistrationWithProfile[],
  startDate: string | null,
  gapHours: number,
  groupLabel: string | null = null
): Omit<Fixture, 'id' | 'created_at'>[] {
  const regs = [...registrations].sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999));
  if (regs.length < 2) return [];

  const teams = [...regs];
  if (teams.length % 2 !== 0) teams.push(null as unknown as RegistrationWithProfile); // bye

  const n = teams.length;
  const rounds = n - 1;
  const fixtures: Omit<Fixture, 'id' | 'created_at'>[] = [];
  const baseDate = startDate ? new Date(startDate) : new Date();

  // Circle method
  const arr = teams.map((t, i) => ({ t, fixed: i === 0 }));
  for (let r = 0; r < rounds; r++) {
    const d = new Date(baseDate);
    d.setHours(d.getHours() + gapHours * r);
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i].t;
      const b = arr[n - 1 - i].t;
      if (!a || !b) continue; // bye
      fixtures.push({
        tournament_id,
        round: `Matchday ${r + 1}`,
        match_index: i,
        player_one_id: a.user_id,
        player_two_id: b.user_id,
        scheduled_at: d.toISOString(),
        status: 'scheduled',
        player_one_score: null,
        player_two_score: null,
        winner_id: null,
        group_label: groupLabel,
      });
    }
    // rotate (keep first fixed)
    const last = arr[arr.length - 1];
    for (let i = arr.length - 1; i > 1; i--) arr[i] = arr[i - 1];
    arr[1] = last;
  }

  return fixtures;
}

// Split registrations into groups for group_stage / league_then_knockout.
export function splitIntoGroups(
  regs: RegistrationWithProfile[],
  groupCount: number
): RegistrationWithProfile[][] {
  const sorted = [...regs].sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999));
  const groups: RegistrationWithProfile[][] = Array.from({ length: groupCount }, () => []);
  sorted.forEach((r, i) => {
    // snake seeding
    const round = Math.floor(i / groupCount);
    const idxInRound = i % groupCount;
    const pos = round % 2 === 0 ? idxInRound : groupCount - 1 - idxInRound;
    groups[pos].push(r);
  });
  return groups;
}

export const GROUP_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
