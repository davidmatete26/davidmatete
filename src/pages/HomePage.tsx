import { useEffect, useState } from 'react';
import {
  Trophy,
  Calendar,
  Users,
  Gift,
  ArrowRight,
  Flame,
  Medal,
  Crown,
  TrendingUp,
  ChevronRight,
  HelpCircle,
  Mail,
  MapPin,
  Send,
  Play,
} from 'lucide-react';
import { useTournaments, useNews, useSponsors, useGlobalRankings, useAnnouncements } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Avatar, EntityIcon } from '../components/Avatar';
import { Skeleton, EmptyState } from '../components/Feedback';
import { countdown, formatDate, formatDateTime, countryFlag, cn, type IconType } from '../lib/utils';
import type { Tournament } from '../types';

const FAQ = [
  {
    q: 'How do I join a tournament?',
    a: 'Create an account, complete your player profile, then browse open tournaments and hit Join. You will get a notification when fixtures are released.',
  },
  {
    q: 'How are fixtures generated?',
    a: 'Once registration closes, the platform auto-generates knockout brackets or round-robin league fixtures based on the tournament type and your seed.',
  },
  {
    q: 'How do I submit match results?',
    a: 'Open your match page, enter the final score, attach a screenshot of the result, and submit. An admin verifies before the bracket advances.',
  },
  {
    q: 'Are tournaments free to enter?',
    a: 'Most tournaments are free. Featured events may have a prize pool funded by our sponsors — details are listed on each tournament page.',
  },
  {
    q: 'How do rankings work?',
    a: 'You earn points from wins and draws across every tournament. Global rankings combine all events; per-tournament leaderboards track your standing in each.',
  },
];

export function HomePage({ navigate }: { navigate: (to: string) => void }) {
  const { data: tournaments, loading } = useTournaments();
  const { data: news } = useNews(3);
  const { data: sponsors } = useSponsors();
  const { data: rankings } = useGlobalRankings(5);
  const { data: announcements } = useAnnouncements(true);

  const featured = tournaments.find((t) => t.featured) ?? tournaments[0];
  const upcoming = tournaments
    .filter((t) => t.status === 'open' || t.status === 'draft')
    .filter((t) => t.start_date && new Date(t.start_date).getTime() > Date.now())
    .slice(0, 3);
  const champions = tournaments.filter((t) => t.status === 'completed').slice(0, 4);

  return (
    <div>
      <Hero featured={featured} loading={loading} navigate={navigate} announcements={announcements} />
      {featured && <CountdownStrip target={featured.start_date} name={featured.name} />}
      {featured && <FeaturedTournament tournament={featured} navigate={navigate} />}
      <LatestChampions champions={champions} navigate={navigate} />
      <LeaderboardPreview rankings={rankings} navigate={navigate} />
      <UpcomingTournaments tournaments={upcoming} loading={loading} navigate={navigate} />
      <NewsSection news={news} navigate={navigate} />
      <SponsorsSection sponsors={sponsors} />
      <FaqSection />
      <ContactSection />
    </div>
  );
}

function Hero({
  featured,
  loading,
  navigate,
  announcements,
}: {
  featured?: Tournament;
  loading: boolean;
  navigate: (to: string) => void;
  announcements: { id: string; title: string; body: string }[];
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-30" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-brand-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-20 h-72 w-72 rounded-full bg-gold-400/10 blur-3xl animate-float" />

      <div className="container-app relative py-20 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          {announcements[0] && (
            <button
              onClick={() => navigate('/news')}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1.5 text-xs font-semibold text-gold-200 animate-fade-in"
            >
              <Flame size={13} className="text-gold-300" />
              {announcements[0].title}
              <ChevronRight size={13} />
            </button>
          )}
          <p className="section-eyebrow mb-4 animate-fade-up">Season 2026 · Open Registration</p>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white animate-fade-up sm:text-6xl">
            Where <span className="text-gradient-brand">champions</span>
            <br /> are crowned.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-slate-300 animate-fade-up sm:text-lg">
            Compete in Dream League Soccer tournaments worldwide. Climb the rankings, win prizes,
            and etch your name into the hall of champions.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 animate-fade-up sm:flex-row">
            <button onClick={() => navigate('/signup')} className="btn-primary px-6 py-3 text-base">
              <Play size={18} /> Start competing
            </button>
            <button onClick={() => navigate('/tournaments')} className="btn-ghost px-6 py-3 text-base">
              Browse tournaments <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Featured card preview */}
        <div className="mx-auto mt-14 max-w-4xl animate-fade-up">
          {loading ? (
            <div className="card overflow-hidden p-0">
              <Skeleton className="h-56 rounded-none" />
            </div>
          ) : featured ? (
            <FeaturedHeroCard tournament={featured} navigate={navigate} />
          ) : (
            <EmptyState
              title="No tournaments yet"
              description="Check back soon — the first tournament of the season is being prepared."
              icon={<Trophy size={24} />}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function FeaturedHeroCard({
  tournament,
  navigate,
}: {
  tournament: Tournament;
  navigate: (to: string) => void;
}) {
  return (
    <button
      onClick={() => navigate(`/tournaments/${tournament.id}`)}
      className="card group relative block w-full overflow-hidden p-0 text-left card-hover"
    >
      <div className="relative h-56 overflow-hidden">
        {tournament.banner_url ? (
          <img
            src={tournament.banner_url}
            alt={tournament.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-brand-700 via-ink-850 to-ink-900">
            <div className="absolute inset-0 bg-grid opacity-30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
        <div className="absolute left-5 top-5 flex items-center gap-2">
          <Badge tone="gold">
            <Flame size={12} /> Featured
          </Badge>
          <Badge tone="brand">{typeLabel(tournament.type)}</Badge>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-white">{tournament.name}</h3>
              <p className="mt-1 line-clamp-1 text-sm text-slate-300">
                {tournament.description || 'Compete for glory and prizes.'}
              </p>
            </div>
            <div className="hidden shrink-0 items-center gap-3 sm:flex">
              <Stat icon={Calendar} label="Starts" value={formatDate(tournament.start_date)} />
              <Stat icon={Users} label="Slots" value={String(tournament.max_players)} />
              {tournament.prize && <Stat icon={Gift} label="Prize" value={tournament.prize} />}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

function Stat({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-ink-900/70 px-3 py-2 backdrop-blur">
      <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
        <Icon size={11} /> {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function CountdownStrip({ target, name }: { target: string | null; name: string }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, []);
  void tick;
  const c = countdown(target);
  if (c.past) return null;
  return (
    <div className="border-y border-white/5 bg-ink-900/60">
      <div className="container-app flex flex-col items-center justify-center gap-4 py-4 sm:flex-row">
        <p className="text-sm font-semibold text-slate-300">
          <span className="text-gold-300">{name}</span> kicks off in
        </p>
        <div className="flex items-center gap-2">
          {[
            { v: c.days, l: 'Days' },
            { v: c.hours, l: 'Hrs' },
            { v: c.minutes, l: 'Min' },
            { v: c.seconds, l: 'Sec' },
          ].map((x) => (
            <div key={x.l} className="flex flex-col items-center rounded-lg border border-white/10 bg-ink-850 px-3 py-1.5 min-w-[58px]">
              <span className="font-display text-xl font-bold text-white tabular-nums">
                {String(x.v).padStart(2, '0')}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">{x.l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeaturedTournament({
  tournament,
  navigate,
}: {
  tournament: Tournament;
  navigate: (to: string) => void;
}) {
  return (
    <Section>
      <SectionHeader
        eyebrow="Spotlight"
        title="Featured tournament"
        action={
          <button onClick={() => navigate(`/tournaments/${tournament.id}`)} className="btn-outline">
            View details <ArrowRight size={15} />
          </button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-0 overflow-hidden">
          <div className="relative h-64">
            {tournament.banner_url ? (
              <img src={tournament.banner_url} alt={tournament.name} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-brand-700 to-ink-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />
          </div>
          <div className="p-6">
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge tone="gold"><Flame size={12} /> Featured</Badge>
              <Badge tone="brand">{typeLabel(tournament.type)}</Badge>
              <Badge tone={statusTone(tournament.status)}>{statusLabel(tournament.status)}</Badge>
            </div>
            <h3 className="font-display text-2xl font-bold text-white">{tournament.name}</h3>
            <p className="mt-2 text-sm text-slate-300">{tournament.description}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Meta icon={Calendar} label="Start" value={formatDate(tournament.start_date)} />
              <Meta icon={Calendar} label="Reg. closes" value={formatDate(tournament.registration_deadline)} />
              <Meta icon={Users} label="Slots" value={String(tournament.max_players)} />
              <Meta icon={Gift} label="Prize" value={tournament.prize || '—'} />
            </div>
          </div>
        </Card>
        <Card className="flex flex-col">
          <h4 className="font-display text-lg font-semibold text-white">Tournament rules</h4>
          <p className="mt-3 flex-1 text-sm text-slate-300 whitespace-pre-line">
            {tournament.rules || 'Standard DLS rules apply. Full rules will be shared with registered players before kickoff.'}
          </p>
          <button onClick={() => navigate(`/tournaments/${tournament.id}`)} className="btn-primary mt-4 w-full">
            Register now <ArrowRight size={15} />
          </button>
        </Card>
      </div>
    </Section>
  );
}

function Meta({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-ink-800/60 p-3">
      <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
        <Icon size={11} /> {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function LatestChampions({
  champions,
  navigate,
}: {
  champions: Tournament[];
  navigate: (to: string) => void;
}) {
  if (champions.length === 0) return null;
  return (
    <Section>
      <SectionHeader
        eyebrow="Hall of Fame"
        title="Latest champions"
        subtitle="Players who conquered the most recent tournaments."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {champions.map((t, i) => (
          <Card key={t.id} hover className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400/20 to-gold-600/10 ring-1 ring-gold-400/30">
              {i === 0 ? <Crown size={22} className="text-gold-300" /> : <Medal size={22} className="text-gold-300" />}
            </div>
            <p className="text-xs uppercase tracking-wider text-slate-500">{t.prize || 'Champion'}</p>
            <h4 className="mt-1 font-display text-base font-semibold text-white line-clamp-1">{t.name}</h4>
            <p className="mt-1 text-xs text-slate-400">{formatDate(t.end_date)}</p>
            <button
              onClick={() => navigate(`/tournaments/${t.id}`)}
              className="mt-3 text-xs font-semibold text-brand-300 hover:text-brand-200"
            >
              View bracket →
            </button>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function LeaderboardPreview({
  rankings,
  navigate,
}: {
  rankings: { user_id: string; points: number; wins: number; profile?: { dls_username: string; avatar_url: string; country: string } }[];
  navigate: (to: string) => void;
}) {
  return (
    <Section>
      <SectionHeader
        eyebrow="Global Standings"
        title="Live leaderboard"
        action={
          <button onClick={() => navigate('/leaderboard')} className="btn-outline">
            Full leaderboard <ArrowRight size={15} />
          </button>
        }
      />
      {rankings.length === 0 ? (
        <EmptyState title="No rankings yet" description="Play some tournaments to appear on the board." icon={<TrendingUp size={24} />} />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="divide-y divide-white/5">
            {rankings.map((r, i) => (
              <div key={r.user_id} className="flex items-center gap-4 px-5 py-3.5">
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg font-display text-sm font-bold', podiumTone(i))}>
                  {i + 1}
                </div>
                <Avatar src={r.profile?.avatar_url} name={r.profile?.dls_username || 'Player'} size={36} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {r.profile?.dls_username || 'Player'}{' '}
                    <span className="ml-1 text-xs">{countryFlag(r.profile?.country || '')}</span>
                  </p>
                  <p className="text-xs text-slate-400">{r.wins} wins</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-gold-300">{r.points}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">pts</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </Section>
  );
}

function podiumTone(i: number) {
  if (i === 0) return 'bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40';
  if (i === 1) return 'bg-slate-300/10 text-slate-200 ring-1 ring-slate-300/20';
  if (i === 2) return 'bg-amber-700/20 text-amber-400 ring-1 ring-amber-700/30';
  return 'bg-ink-700 text-slate-300';
}

function UpcomingTournaments({
  tournaments,
  loading,
  navigate,
}: {
  tournaments: Tournament[];
  loading: boolean;
  navigate: (to: string) => void;
}) {
  return (
    <Section>
      <SectionHeader
        eyebrow="On the horizon"
        title="Upcoming tournaments"
        action={
          <button onClick={() => navigate('/tournaments')} className="btn-outline">
            See all <ArrowRight size={15} />
          </button>
        }
      />
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i}>
              <Skeleton className="h-32" />
            </Card>
          ))}
        </div>
      ) : tournaments.length === 0 ? (
        <EmptyState title="No upcoming tournaments" description="New events are announced regularly. Stay tuned." icon={<Calendar size={24} />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => (
            <Card key={t.id} hover className="p-0 overflow-hidden">
              <button onClick={() => navigate(`/tournaments/${t.id}`)} className="block w-full text-left">
                <div className="relative h-32">
                  {t.banner_url ? (
                    <img src={t.banner_url} alt={t.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-brand-700 to-ink-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    <Badge tone="brand">{typeLabel(t.type)}</Badge>
                    <Badge tone={statusTone(t.status)}>{statusLabel(t.status)}</Badge>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-display text-lg font-semibold text-white line-clamp-1">{t.name}</h4>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5"><Calendar size={12} /> {formatDate(t.start_date)}</span>
                    <span className="flex items-center gap-1.5"><Users size={12} /> {t.max_players} slots</span>
                  </div>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}

function NewsSection({
  news,
  navigate,
}: {
  news: { id: string; title: string; excerpt: string; image_url: string; author: string; published_at: string }[];
  navigate: (to: string) => void;
}) {
  return (
    <Section>
      <SectionHeader
        eyebrow="From the desk"
        title="Latest news"
        action={
          <button onClick={() => navigate('/news')} className="btn-outline">
            All news <ArrowRight size={15} />
          </button>
        }
      />
      {news.length === 0 ? (
        <EmptyState title="No news yet" description="Stories will appear here as the season unfolds." />
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {news.map((n) => (
            <Card key={n.id} hover className="p-0 overflow-hidden">
              <button onClick={() => navigate('/news')} className="block w-full text-left">
                <div className="h-40 overflow-hidden">
                  {n.image_url ? (
                    <img src={n.image_url} alt={n.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-ink-700 to-ink-900" />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-400">{formatDate(n.published_at)} · {n.author || 'Staff'}</p>
                  <h4 className="mt-2 font-display text-lg font-semibold text-white line-clamp-2">{n.title}</h4>
                  <p className="mt-2 text-sm text-slate-400 line-clamp-2">{n.excerpt}</p>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}

function SponsorsSection({ sponsors }: { sponsors: { id: string; name: string; logo_url: string; website_url: string; tier: number }[] }) {
  return (
    <Section>
      <SectionHeader eyebrow="Partners" title="Our sponsors" subtitle="Backing the league and the players." />
      {sponsors.length === 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {['Volt', 'Nexa', 'Pulse', 'Apex', 'Orbit', 'Zene'].map((n) => (
            <div key={n} className="card flex h-20 items-center justify-center text-lg font-display font-bold text-slate-500">
              {n}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {sponsors.map((s) => (
            <a
              key={s.id}
              href={s.website_url || '#'}
              target="_blank"
              rel="noreferrer"
              className="card card-hover flex h-20 items-center justify-center gap-2 text-slate-300 hover:text-white"
            >
              {s.logo_url ? <img src={s.logo_url} alt={s.name} className="h-10 w-10 object-contain" /> : null}
              <span className="font-display font-bold">{s.name}</span>
            </a>
          ))}
        </div>
      )}
    </Section>
  );
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <SectionHeader eyebrow="Questions" title="Frequently asked" />
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQ.map((f, i) => (
          <div key={i} className="card overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="flex items-center gap-3 font-medium text-white">
                <HelpCircle size={16} className="text-brand-400" />
                {f.q}
              </span>
              <ChevronRight size={16} className={cn('text-slate-400 transition-transform', open === i && 'rotate-90')} />
            </button>
            {open === i && (
              <p className="px-5 pb-5 pl-12 text-sm text-slate-300 animate-fade-in">{f.a}</p>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function ContactSection() {
  const [sent, setSent] = useState(false);
  return (
    <Section id="contact">
      <SectionHeader eyebrow="Get in touch" title="Contact us" subtitle="Questions, partnerships, or press — we read everything." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="space-y-4">
            <ContactRow icon={Mail} label="Email" value="hello@dlschampions.gg" />
            <ContactRow icon={MapPin} label="Location" value="Global · Online" />
            <ContactRow icon={Users} label="Community" value="50,000+ players worldwide" />
          </div>
        </Card>
        <Card>
          {sent ? (
            <EmptyState title="Message sent" description="We'll get back to you within 48 hours." icon={<Send size={22} />} />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <input className="input" placeholder="Name" required />
                <input className="input" placeholder="Email" type="email" required />
              </div>
              <input className="input" placeholder="Subject" required />
              <textarea className="input min-h-[120px]" placeholder="Your message" required />
              <button type="submit" className="btn-primary w-full">
                <Send size={15} /> Send message
              </button>
            </form>
          )}
        </Card>
      </div>
    </Section>
  );
}

function ContactRow({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

// ---------- shared label helpers (also exported below) ----------
export function typeLabel(t: string): string {
  switch (t) {
    case 'knockout':
      return 'Knockout';
    case 'league':
      return 'League';
    case 'group_stage':
      return 'Group Stage';
    case 'league_then_knockout':
      return 'League → Knockout';
    default:
      return t;
  }
}
export function statusLabel(s: string): string {
  switch (s) {
    case 'draft':
      return 'Draft';
    case 'open':
      return 'Open';
    case 'ongoing':
      return 'Live';
    case 'completed':
      return 'Completed';
    case 'closed':
      return 'Closed';
    default:
      return s;
  }
}
export function statusTone(s: string): 'brand' | 'gold' | 'success' | 'warning' | 'danger' | 'neutral' {
  switch (s) {
    case 'open':
      return 'success';
    case 'ongoing':
      return 'gold';
    case 'completed':
      return 'brand';
    case 'closed':
      return 'neutral';
    case 'draft':
      return 'warning';
    default:
      return 'neutral';
  }
}
