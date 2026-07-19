import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type {
  Achievement,
  Announcement,
  AppNotification,
  Fixture,
  FixtureWithPlayers,
  GlobalRanking,
  LeaderboardRow,
  LeaderboardRowWithProfile,
  MatchResult,
  NewsPost,
  Profile,
  ProfilePublic,
  Registration,
  RegistrationWithProfile,
  Sponsor,
  Tournament,
} from '../types';

// ---------- Tournaments ----------
export function useTournaments(filter?: { status?: string; featured?: boolean }) {
  const [data, setData] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('tournaments').select('*').order('created_at', { ascending: false });
    if (filter?.status) q = q.eq('status', filter.status);
    if (filter?.featured) q = q.eq('featured', true);
    const { data, error } = await q;
    if (error) setError(error.message);
    else setData(data as Tournament[]);
    setLoading(false);
  }, [filter?.status, filter?.featured]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function useTournament(id: string | undefined) {
  const [data, setData] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('tournaments')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setData(data as Tournament | null);
        setLoading(false);
      });
  }, [id]);

  return { data, loading, error };
}

// ---------- Registrations ----------
export function useRegistrations(tournamentId: string | undefined) {
  const [data, setData] = useState<RegistrationWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tournamentId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('registrations')
      .select('*, profile:profiles_public(*)')
      .eq('tournament_id', tournamentId)
      .order('seed', { ascending: true, nullsFirst: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setData(data as RegistrationWithProfile[]);
        }
        setLoading(false);
      });
  }, [tournamentId]);

  return { data, loading };
}

export function useUserRegistrations(userId: string | undefined) {
  const [data, setData] = useState<(Registration & { tournament?: Tournament })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('registrations')
      .select('*, tournament:tournaments(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setData(data as (Registration & { tournament?: Tournament })[]);
        setLoading(false);
      });
  }, [userId]);

  return { data, loading };
}

// ---------- Fixtures ----------
export function useFixtures(tournamentId: string | undefined) {
  const [data, setData] = useState<FixtureWithPlayers[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tournamentId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('fixtures')
      .select(
        '*, player_one:profiles_public!fixtures_player_one_id_fkey(*), player_two:profiles_public!fixtures_player_two_id_fkey(*), winner:profiles_public!fixtures_winner_id_fkey(*), result:match_results(*)'
      )
      .eq('tournament_id', tournamentId)
      .order('round', { ascending: true })
      .order('match_index', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setData(data as FixtureWithPlayers[]);
        setLoading(false);
      });
  }, [tournamentId]);

  return { data, loading };
}

export function useUserFixtures(userId: string | undefined) {
  const [data, setData] = useState<FixtureWithPlayers[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('fixtures')
      .select(
        '*, player_one:profiles_public!fixtures_player_one_id_fkey(*), player_two:profiles_public!fixtures_player_two_id_fkey(*), winner:profiles_public!fixtures_winner_id_fkey(*), result:match_results(*)'
      )
      .or(`player_one_id.eq.${userId},player_two_id.eq.${userId}`)
      .order('scheduled_at', { ascending: false, nullsFirst: false })
      .then(({ data, error }) => {
        if (!error && data) setData(data as FixtureWithPlayers[]);
        setLoading(false);
      });
  }, [userId]);

  return { data, loading };
}

// ---------- Leaderboard ----------
export function useLeaderboard(tournamentId: string | undefined) {
  const [data, setData] = useState<LeaderboardRowWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tournamentId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('leaderboard_rows')
      .select('*, profile:profiles_public(*)')
      .eq('tournament_id', tournamentId)
      .order('points', { ascending: false })
      .order('goal_diff', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setData(data as LeaderboardRowWithProfile[]);
        setLoading(false);
      });
  }, [tournamentId]);

  return { data, loading };
}

// ---------- Global rankings ----------
export function useGlobalRankings(limit = 50) {
  const [data, setData] = useState<(GlobalRanking & { profile?: ProfilePublic })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    supabase
      .from('global_rankings')
      .select('*, profile:profiles_public(*)')
      .order('points', { ascending: false })
      .limit(limit)
      .then(({ data, error }) => {
        if (!error && data) setData(data as (GlobalRanking & { profile?: ProfilePublic })[]);
        setLoading(false);
      });
  }, [limit]);

  return { data, loading };
}

// ---------- Profile ----------
export function useProfile(userId: string | undefined) {
  const [data, setData] = useState<ProfilePublic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('profiles_public')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error) setData(data as ProfilePublic | null);
        setLoading(false);
      });
  }, [userId]);

  return { data, loading };
}

export function useAchievements(userId: string | undefined) {
  const [data, setData] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('achievements')
      .select('*')
      .eq('user_id', userId)
      .order('awarded_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setData(data as Achievement[]);
        setLoading(false);
      });
  }, [userId]);

  return { data, loading };
}

// ---------- Notifications ----------
export function useNotifications(userId: string | undefined) {
  const [data, setData] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!userId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (!error && data) setData(data as AppNotification[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, reload };
}

// ---------- Content ----------
export function useNews(limit = 6) {
  const [data, setData] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    supabase
      .from('news')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(limit)
      .then(({ data, error }) => {
        if (!error && data) setData(data as NewsPost[]);
        setLoading(false);
      });
  }, [limit]);

  return { data, loading };
}

export function useSponsors() {
  const [data, setData] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    supabase
      .from('sponsors')
      .select('*')
      .order('tier', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setData(data as Sponsor[]);
        setLoading(false);
      });
  }, []);

  return { data, loading };
}

export function useAnnouncements(activeOnly = true) {
  const [data, setData] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let q = supabase.from('announcements').select('*').order('created_at', { ascending: false });
    if (activeOnly) q = q.eq('active', true).limit(3);
    supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          const filtered = activeOnly ? (data as Announcement[]).filter((a) => a.active).slice(0, 3) : (data as Announcement[]);
          setData(filtered);
        }
        setLoading(false);
      });
  }, [activeOnly]);

  return { data, loading };
}

// ---------- Admin: all profiles + pending results ----------
export function useAdminProfiles() {
  const [data, setData] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setData(data as Profile[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, reload };
}

export function usePendingResults() {
  const [data, setData] = useState<(MatchResult & { fixture?: Fixture })[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('match_results')
      .select('*, fixture:fixtures(*)')
      .in('status', ['pending', 'resubmit'])
      .order('created_at', { ascending: false });
    if (!error && data) setData(data as (MatchResult & { fixture?: Fixture })[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, reload };
}

// ---------- Analytics ----------
export function useAnalytics() {
  const [data, setData] = useState({
    totalUsers: 0,
    activeTournaments: 0,
    completedTournaments: 0,
    matchesPlayed: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [users, tours, matches] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('tournaments').select('status'),
        supabase.from('fixtures').select('status'),
      ]);
      const toursRows = (tours.data as Tournament[] | null) ?? [];
      const matchesRows = (matches.data as Fixture[] | null) ?? [];
      setData({
        totalUsers: users.count ?? 0,
        activeTournaments: toursRows.filter((t) => t.status === 'ongoing').length,
        completedTournaments: toursRows.filter((t) => t.status === 'completed').length,
        matchesPlayed: matchesRows.filter((m) => m.status === 'completed').length,
      });
      setLoading(false);
    })();
  }, []);

  return { data, loading };
}
