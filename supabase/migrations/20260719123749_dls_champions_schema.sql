/*
# DLS Champions - Full Schema

## Overview
Complete data model for a Dream League Soccer (DLS) esports tournament platform.
Multi-user app with email/password auth. Two roles: `admin` and `player` (default).
Admins manage tournaments, verify results, broadcast announcements, and moderate users.
Players create profiles, join tournaments, submit match results, and earn achievements.

## Tables
1. `profiles` — extends auth.users (username, team, country, bio, avatar, role, stats, suspended).
2. `tournaments` — tournament definitions (name, type, dates, prize, rules, max players, status, banner/logo).
3. `registrations` — join table: player registered for a tournament (seed, checked_in).
4. `fixtures` — generated matches (round, index, two players, scheduled date, status, scores, winner).
5. `match_results` — submitted results (score, screenshot url, notes, submitter, verification state).
6. `leaderboard_rows` — per-tournament standings (points, W/D/L, GF/GA/GD, position).
7. `global_rankings` — global player rankings across all tournaments.
8. `achievements` — awarded badges (champion, runner up, best scorer, most wins, fair play).
9. `notifications` — per-user notifications.
10. `announcements` — admin-broadcast messages.
11. `news` — editorial news posts.
12. `sponsors` — sponsor logos/links.

## Security
- RLS enabled on every table.
- `is_admin()` helper checks the caller's profile role.
- Public read where data is intentionally shared (tournaments, fixtures, leaderboards, rankings, achievements, news, sponsors, announcements, registrations).
- Owner-scoped writes for profiles, registrations, notifications, match_results submissions.
- Admin-only writes for tournaments, fixtures, leaderboard, rankings, achievements, announcements, news, sponsors.
- `profiles_public` view exposes non-sensitive profile columns for leaderboards/rankings/search.
*/

-- ---------- profiles (must exist before is_admin references it) ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  dls_username text NOT NULL DEFAULT '',
  team_name text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  avatar_url text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('admin','player')),
  matches_played int NOT NULL DEFAULT 0,
  wins int NOT NULL DEFAULT 0,
  draws int NOT NULL DEFAULT 0,
  losses int NOT NULL DEFAULT 0,
  goals_for int NOT NULL DEFAULT 0,
  goals_against int NOT NULL DEFAULT 0,
  points int NOT NULL DEFAULT 0,
  suspended boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ---------- helper: is_admin ----------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ---------- profiles policies ----------
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- Public view of profiles (no email, no suspended flag) for leaderboards/rankings/search
CREATE OR REPLACE VIEW public.profiles_public AS
  SELECT id, dls_username, team_name, country, bio, avatar_url, role,
         matches_played, wins, draws, losses, goals_for, goals_against, points,
         created_at
  FROM public.profiles
  WHERE suspended = false;

-- ---------- tournaments ----------
CREATE TABLE IF NOT EXISTS public.tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  logo_url text NOT NULL DEFAULT '',
  banner_url text NOT NULL DEFAULT '',
  start_date timestamptz,
  end_date timestamptz,
  registration_deadline timestamptz,
  prize text NOT NULL DEFAULT '',
  rules text NOT NULL DEFAULT '',
  max_players int NOT NULL DEFAULT 32,
  type text NOT NULL DEFAULT 'knockout' CHECK (type IN ('knockout','league','group_stage','league_then_knockout')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','open','ongoing','completed','closed')),
  featured boolean NOT NULL DEFAULT false,
  champion_id uuid,
  runner_up_id uuid,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tournaments_select_public" ON public.tournaments;
CREATE POLICY "tournaments_select_public"
  ON public.tournaments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tournaments_insert_admin" ON public.tournaments;
CREATE POLICY "tournaments_insert_admin"
  ON public.tournaments FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "tournaments_update_admin" ON public.tournaments;
CREATE POLICY "tournaments_update_admin"
  ON public.tournaments FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "tournaments_delete_admin" ON public.tournaments;
CREATE POLICY "tournaments_delete_admin"
  ON public.tournaments FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- registrations ----------
CREATE TABLE IF NOT EXISTS public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  seed int,
  checked_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, user_id)
);

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "registrations_select_all" ON public.registrations;
CREATE POLICY "registrations_select_all"
  ON public.registrations FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "registrations_insert_own" ON public.registrations;
CREATE POLICY "registrations_insert_own"
  ON public.registrations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "registrations_update_own_or_admin" ON public.registrations;
CREATE POLICY "registrations_update_own_or_admin"
  ON public.registrations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "registrations_delete_own_or_admin" ON public.registrations;
CREATE POLICY "registrations_delete_own_or_admin"
  ON public.registrations FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- ---------- fixtures ----------
CREATE TABLE IF NOT EXISTS public.fixtures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  round text NOT NULL DEFAULT 'Round of 32',
  match_index int NOT NULL DEFAULT 0,
  player_one_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  player_two_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  scheduled_at timestamptz,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','completed','bye')),
  player_one_score int,
  player_two_score int,
  winner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  group_label text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fixtures ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fixtures_select_public" ON public.fixtures;
CREATE POLICY "fixtures_select_public"
  ON public.fixtures FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "fixtures_insert_admin" ON public.fixtures;
CREATE POLICY "fixtures_insert_admin"
  ON public.fixtures FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "fixtures_update_admin" ON public.fixtures;
CREATE POLICY "fixtures_update_admin"
  ON public.fixtures FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "fixtures_delete_admin" ON public.fixtures;
CREATE POLICY "fixtures_delete_admin"
  ON public.fixtures FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- match_results ----------
CREATE TABLE IF NOT EXISTS public.match_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id uuid NOT NULL REFERENCES public.fixtures(id) ON DELETE CASCADE,
  submitter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  player_one_score int NOT NULL,
  player_two_score int NOT NULL,
  screenshot_url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','resubmit')),
  admin_notes text NOT NULL DEFAULT '',
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "results_select_players_or_admin" ON public.match_results;
CREATE POLICY "results_select_players_or_admin"
  ON public.match_results FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR submitter_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.fixtures f
      WHERE f.id = fixture_id
        AND (f.player_one_id = auth.uid() OR f.player_two_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "results_insert_player" ON public.match_results;
CREATE POLICY "results_insert_player"
  ON public.match_results FOR INSERT TO authenticated
  WITH CHECK (submitter_id = auth.uid());

DROP POLICY IF EXISTS "results_update_admin" ON public.match_results;
CREATE POLICY "results_update_admin"
  ON public.match_results FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------- leaderboard_rows ----------
CREATE TABLE IF NOT EXISTS public.leaderboard_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  played int NOT NULL DEFAULT 0,
  wins int NOT NULL DEFAULT 0,
  draws int NOT NULL DEFAULT 0,
  losses int NOT NULL DEFAULT 0,
  goals_for int NOT NULL DEFAULT 0,
  goals_against int NOT NULL DEFAULT 0,
  goal_diff int NOT NULL DEFAULT 0,
  points int NOT NULL DEFAULT 0,
  UNIQUE (tournament_id, user_id)
);

ALTER TABLE public.leaderboard_rows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "leaderboard_select_public" ON public.leaderboard_rows;
CREATE POLICY "leaderboard_select_public"
  ON public.leaderboard_rows FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "leaderboard_update_admin" ON public.leaderboard_rows;
CREATE POLICY "leaderboard_update_admin"
  ON public.leaderboard_rows FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "leaderboard_insert_admin" ON public.leaderboard_rows;
CREATE POLICY "leaderboard_insert_admin"
  ON public.leaderboard_rows FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "leaderboard_delete_admin" ON public.leaderboard_rows;
CREATE POLICY "leaderboard_delete_admin"
  ON public.leaderboard_rows FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- global_rankings ----------
CREATE TABLE IF NOT EXISTS public.global_rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  tournaments_played int NOT NULL DEFAULT 0,
  wins int NOT NULL DEFAULT 0,
  draws int NOT NULL DEFAULT 0,
  losses int NOT NULL DEFAULT 0,
  goals_for int NOT NULL DEFAULT 0,
  goals_against int NOT NULL DEFAULT 0,
  goal_diff int NOT NULL DEFAULT 0,
  points int NOT NULL DEFAULT 0,
  UNIQUE (user_id)
);

ALTER TABLE public.global_rankings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "global_rankings_select_public" ON public.global_rankings;
CREATE POLICY "global_rankings_select_public"
  ON public.global_rankings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "global_rankings_insert_admin" ON public.global_rankings;
CREATE POLICY "global_rankings_insert_admin"
  ON public.global_rankings FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "global_rankings_update_admin" ON public.global_rankings;
CREATE POLICY "global_rankings_update_admin"
  ON public.global_rankings FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "global_rankings_delete_admin" ON public.global_rankings;
CREATE POLICY "global_rankings_delete_admin"
  ON public.global_rankings FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- achievements ----------
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tournament_id uuid REFERENCES public.tournaments(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('champion','runner_up','best_scorer','most_wins','fair_play')),
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  awarded_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "achievements_select_public" ON public.achievements;
CREATE POLICY "achievements_select_public"
  ON public.achievements FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "achievements_insert_admin" ON public.achievements;
CREATE POLICY "achievements_insert_admin"
  ON public.achievements FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "achievements_delete_admin" ON public.achievements;
CREATE POLICY "achievements_delete_admin"
  ON public.achievements FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- notifications ----------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'general',
  title text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_insert_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_insert_own_or_admin"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_delete_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_delete_own_or_admin"
  ON public.notifications FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- ---------- announcements ----------
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "announcements_select_public" ON public.announcements;
CREATE POLICY "announcements_select_public"
  ON public.announcements FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "announcements_insert_admin" ON public.announcements;
CREATE POLICY "announcements_insert_admin"
  ON public.announcements FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "announcements_update_admin" ON public.announcements;
CREATE POLICY "announcements_update_admin"
  ON public.announcements FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "announcements_delete_admin" ON public.announcements;
CREATE POLICY "announcements_delete_admin"
  ON public.announcements FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- news ----------
CREATE TABLE IF NOT EXISTS public.news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT '',
  published_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "news_select_public" ON public.news;
CREATE POLICY "news_select_public"
  ON public.news FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "news_insert_admin" ON public.news;
CREATE POLICY "news_insert_admin"
  ON public.news FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "news_update_admin" ON public.news;
CREATE POLICY "news_update_admin"
  ON public.news FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "news_delete_admin" ON public.news;
CREATE POLICY "news_delete_admin"
  ON public.news FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- sponsors ----------
CREATE TABLE IF NOT EXISTS public.sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  tier int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sponsors_select_public" ON public.sponsors;
CREATE POLICY "sponsors_select_public"
  ON public.sponsors FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "sponsors_insert_admin" ON public.sponsors;
CREATE POLICY "sponsors_insert_admin"
  ON public.sponsors FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "sponsors_update_admin" ON public.sponsors;
CREATE POLICY "sponsors_update_admin"
  ON public.sponsors FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "sponsors_delete_admin" ON public.sponsors;
CREATE POLICY "sponsors_delete_admin"
  ON public.sponsors FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- updated_at trigger ----------
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_touch_updated_at ON public.profiles;
CREATE TRIGGER profiles_touch_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS tournaments_touch_updated_at ON public.tournaments;
CREATE TRIGGER tournaments_touch_updated_at
  BEFORE UPDATE ON public.tournaments
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ---------- indexes ----------
CREATE INDEX IF NOT EXISTS idx_registrations_tournament ON public.registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user ON public.registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_fixtures_tournament ON public.fixtures(tournament_id);
CREATE INDEX IF NOT EXISTS idx_fixtures_round ON public.fixtures(tournament_id, round);
CREATE INDEX IF NOT EXISTS idx_results_fixture ON public.match_results(fixture_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_tournament ON public.leaderboard_rows(tournament_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user ON public.achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON public.tournaments(status);
