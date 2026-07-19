// Shared domain types mirroring the Supabase schema.
// Keep these in sync with the migrations in supabase/migrations.

export type Role = 'admin' | 'player';
export type TournamentType = 'knockout' | 'league' | 'group_stage' | 'league_then_knockout';
export type TournamentStatus = 'draft' | 'open' | 'ongoing' | 'completed' | 'closed';
export type FixtureStatus = 'scheduled' | 'in_progress' | 'completed' | 'bye';
export type ResultStatus = 'pending' | 'approved' | 'rejected' | 'resubmit';
export type AchievementType =
  | 'champion'
  | 'runner_up'
  | 'best_scorer'
  | 'most_wins'
  | 'fair_play';

export interface Profile {
  id: string;
  email: string;
  dls_username: string;
  team_name: string;
  country: string;
  bio: string;
  avatar_url: string;
  role: Role;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
  suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfilePublic {
  id: string;
  dls_username: string;
  team_name: string;
  country: string;
  bio: string;
  avatar_url: string;
  role: Role;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
  created_at: string;
}

export interface Tournament {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  banner_url: string;
  start_date: string | null;
  end_date: string | null;
  registration_deadline: string | null;
  prize: string;
  rules: string;
  max_players: number;
  type: TournamentType;
  status: TournamentStatus;
  featured: boolean;
  champion_id: string | null;
  runner_up_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  id: string;
  tournament_id: string;
  user_id: string;
  seed: number | null;
  checked_in: boolean;
  created_at: string;
}

export interface Fixture {
  id: string;
  tournament_id: string;
  round: string;
  match_index: number;
  player_one_id: string | null;
  player_two_id: string | null;
  scheduled_at: string | null;
  status: FixtureStatus;
  player_one_score: number | null;
  player_two_score: number | null;
  winner_id: string | null;
  group_label: string | null;
  created_at: string;
}

export interface MatchResult {
  id: string;
  fixture_id: string;
  submitter_id: string;
  player_one_score: number;
  player_two_score: number;
  screenshot_url: string;
  notes: string;
  status: ResultStatus;
  admin_notes: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface LeaderboardRow {
  id: string;
  tournament_id: string;
  user_id: string;
  position: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_diff: number;
  points: number;
}

export interface GlobalRanking {
  id: string;
  user_id: string;
  position: number;
  tournaments_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_diff: number;
  points: number;
}

export interface Achievement {
  id: string;
  user_id: string;
  tournament_id: string | null;
  type: AchievementType;
  title: string;
  description: string;
  awarded_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface NewsPost {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string;
  author: string;
  published_at: string;
}

export interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  website_url: string;
  tier: number;
  created_at: string;
}

// Joined helpers
export interface RegistrationWithProfile extends Registration {
  profile?: ProfilePublic;
}

export interface FixtureWithPlayers extends Fixture {
  player_one?: ProfilePublic | null;
  player_two?: ProfilePublic | null;
  winner?: ProfilePublic | null;
  result?: MatchResult[] | null;
}

export interface LeaderboardRowWithProfile extends LeaderboardRow {
  profile?: ProfilePublic;
}
