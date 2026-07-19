import { Trophy, Mail, MapPin, Github, Twitter, Youtube } from 'lucide-react';
import { type IconType } from '../lib/utils';

export function Footer({ navigate }: { navigate: (to: string) => void }) {
  return (
    <footer className="border-t border-white/10 bg-ink-950">
      <div className="container-app py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <button onClick={() => navigate('/')} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
                <Trophy size={18} className="text-white" />
              </div>
              <p className="font-display text-lg font-bold text-white">
                DLS<span className="text-gradient-brand"> Champions</span>
              </p>
            </button>
            <p className="mt-4 max-w-xs text-sm text-slate-400">
              The home of competitive Dream League Soccer. Compete, climb the ranks, and become a
              champion.
            </p>
            <div className="mt-5 flex gap-2">
              <SocialLink icon={Twitter} label="Twitter" />
              <SocialLink icon={Youtube} label="YouTube" />
              <SocialLink icon={Github} label="GitHub" />
            </div>
          </div>

          <FooterCol
            title="Platform"
            links={[
              { label: 'Tournaments', to: '/tournaments' },
              { label: 'Leaderboard', to: '/leaderboard' },
              { label: 'Player Rankings', to: '/rankings' },
              { label: 'News', to: '/news' },
              { label: 'Search', to: '/search' },
            ]}
            navigate={navigate}
          />
          <FooterCol
            title="Account"
            links={[
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'My Profile', to: '/profile' },
              { label: 'Settings', to: '/settings' },
              { label: 'Notifications', to: '/notifications' },
            ]}
            navigate={navigate}
          />
          <FooterCol
            title="Company"
            links={[
              { label: 'About', to: '/about' },
              { label: 'Contact', to: '/contact' },
              { label: 'Privacy Policy', to: '/privacy' },
              { label: 'Terms of Service', to: '/terms' },
            ]}
            navigate={navigate}
          />
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-sm text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} DLS Champions. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Mail size={14} /> hello@dlschampions.gg
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> Global · Online
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
  navigate,
}: {
  title: string;
  links: { label: string; to: string }[];
  navigate: (to: string) => void;
}) {
  return (
    <div>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <button
              onClick={() => navigate(l.to)}
              className="text-sm text-slate-400 transition-colors hover:text-white"
            >
              {l.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({
  icon: Icon,
  label,
}: {
  icon: IconType;
  label: string;
}) {
  return (
    <a
      href="#"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-all hover:border-brand-500/40 hover:text-white hover:shadow-glow"
      onClick={(e) => e.preventDefault()}
    >
      <Icon size={16} />
    </a>
  );
}
