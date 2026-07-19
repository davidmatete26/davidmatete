import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  Trophy,
  LayoutDashboard,
  User as UserIcon,
  Shield,
  Bell,
  LogOut,
  Search,
  Settings as SettingsIcon,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { cn, type IconType } from '../lib/utils';
import { Avatar } from './Avatar';
import { Badge } from './Badge';

interface NavItem {
  label: string;
  to: string;
  icon?: IconType;
}

const PUBLIC_NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Tournaments', to: '/tournaments' },
  { label: 'Leaderboard', to: '/leaderboard' },
  { label: 'Rankings', to: '/rankings' },
  { label: 'News', to: '/news' },
];

const PLAYER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', to: '/profile', icon: UserIcon },
];

const ADMIN_NAV: NavItem[] = [{ label: 'Admin', to: '/admin', icon: Shield }];

export function Navbar({ path, navigate }: { path: string; navigate: (to: string) => void }) {
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isActive = (to: string) =>
    to === '/' ? path === '/' : path === to || path.startsWith(to + '/');

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-white/10 bg-ink-950/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="container-app flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5"
          aria-label="DLS Champions home"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
            <Trophy size={18} className="text-white" />
          </div>
          <div className="leading-none">
            <p className="font-display text-lg font-bold tracking-tight text-white">
              DLS<span className="text-gradient-brand"> Champions</span>
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Esports League
            </p>
          </div>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV.map((item) => (
            <NavButton
              key={item.to}
              item={item}
              active={isActive(item.to)}
              onClick={() => navigate(item.to)}
            />
          ))}
          {user &&
            PLAYER_NAV.map((item) => (
              <NavButton
                key={item.to}
                item={item}
                active={isActive(item.to)}
                onClick={() => navigate(item.to)}
              />
            ))}
          {profile?.role === 'admin' &&
            ADMIN_NAV.map((item) => (
              <NavButton
                key={item.to}
                item={item}
                active={isActive(item.to)}
                onClick={() => navigate(item.to)}
              />
            ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/search')}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white"
            aria-label="Search"
          >
            <Search size={18} />
          </button>

          {user ? (
            <>
              <button
                onClick={() => navigate('/notifications')}
                className="relative rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-400 animate-pulse-ring" />
              </button>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-2 hover:bg-white/10"
                >
                  <Avatar
                    src={profile?.avatar_url}
                    name={profile?.dls_username || 'Player'}
                    size={28}
                  />
                  <ChevronDown size={14} className="text-slate-400" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-ink-850 shadow-card animate-scale-in">
                    <div className="border-b border-white/5 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-white">
                        {profile?.dls_username || 'Player'}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {profile?.team_name || 'No team'}
                      </p>
                      {profile?.role === 'admin' && (
                        <div className="mt-1.5">
                          <Badge tone="gold">Admin</Badge>
                        </div>
                      )}
                    </div>
                    <MenuLink icon={LayoutDashboard} label="Dashboard" onClick={() => navigate('/dashboard')} />
                    <MenuLink icon={UserIcon} label="My Profile" onClick={() => navigate('/profile')} />
                    <MenuLink icon={SettingsIcon} label="Settings" onClick={() => navigate('/settings')} />
                    {profile?.role === 'admin' && (
                      <MenuLink icon={Shield} label="Admin Console" onClick={() => navigate('/admin')} />
                    )}
                    <div className="border-t border-white/5" />
                    <MenuLink
                      icon={LogOut}
                      label="Sign out"
                      danger
                      onClick={async () => {
                        await signOut();
                        navigate('/');
                      }}
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <button onClick={() => navigate('/login')} className="btn-ghost">
                Log in
              </button>
              <button onClick={() => navigate('/signup')} className="btn-primary">
                Sign up
              </button>
            </div>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-200 hover:bg-white/5 lg:hidden"
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-white/10 bg-ink-950/95 backdrop-blur-xl lg:hidden">
          <div className="container-app flex flex-col gap-1 py-4">
            {PUBLIC_NAV.map((item) => (
              <MobileLink
                key={item.to}
                item={item}
                active={isActive(item.to)}
                onClick={() => navigate(item.to)}
              />
            ))}
            {user &&
              PLAYER_NAV.map((item) => (
                <MobileLink
                  key={item.to}
                  item={item}
                  active={isActive(item.to)}
                  onClick={() => navigate(item.to)}
                />
              ))}
            {profile?.role === 'admin' &&
              ADMIN_NAV.map((item) => (
                <MobileLink
                  key={item.to}
                  item={item}
                  active={isActive(item.to)}
                  onClick={() => navigate(item.to)}
                />
              ))}
            {!user && (
              <div className="mt-2 flex gap-2">
                <button onClick={() => navigate('/login')} className="btn-ghost flex-1">
                  Log in
                </button>
                <button onClick={() => navigate('/signup')} className="btn-primary flex-1">
                  Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active ? 'text-white' : 'text-slate-300 hover:text-white'
      )}
    >
      <span className="flex items-center gap-1.5">
        {Icon && <Icon size={15} />}
        {item.label}
      </span>
      {active && (
        <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-brand-400 to-gold-400" />
      )}
    </button>
  );
}

function MobileLink({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
        active ? 'bg-brand-500/15 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
      )}
    >
      {Icon && <Icon size={16} />}
      {item.label}
    </button>
  );
}

function MenuLink({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: IconType;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors',
        danger
          ? 'text-danger-400 hover:bg-danger-500/10'
          : 'text-slate-200 hover:bg-white/5 hover:text-white'
      )}
    >
      <Icon size={15} />
      {label}
    </button>
  );
}
