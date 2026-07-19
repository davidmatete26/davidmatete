import { useHashRoute, matchRoute } from './lib/router';
import { AuthProvider, useAuth } from './lib/auth';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastHost } from './components/Toast';
import { FullScreenLoader } from './components/Feedback';
import { EmptyState } from './components/Feedback';
import { Section } from './components/Card';

import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { TournamentsPage } from './pages/TournamentsPage';
import { TournamentDetailPage } from './pages/TournamentDetailPage';
import { MatchPage } from './pages/MatchPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { PlayerProfilePage } from './pages/PlayerProfilePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { RankingsPage } from './pages/RankingsPage';
import { AdminPage } from './pages/AdminPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SearchPage } from './pages/SearchPage';
import { NewsPage } from './pages/NewsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export default function App() {
  return (
    <AuthProvider>
      <Root />
      <ToastHost />
    </AuthProvider>
  );
}

function Root() {
  const { path, navigate } = useHashRoute();
  const { loading } = useAuth();

  if (loading) return <FullScreenLoader />;

  let page: React.ReactNode = null;

  if (path === '/') page = <HomePage navigate={navigate} />;
  else if (path === '/login') page = <LoginPage navigate={navigate} />;
  else if (path === '/signup') page = <SignupPage navigate={navigate} />;
  else if (path === '/forgot-password') page = <ForgotPasswordPage navigate={navigate} />;
  else if (path === '/tournaments') page = <TournamentsPage navigate={navigate} />;
  else if (matchRoute('/tournaments/:id', path)) page = <TournamentDetailPage id={matchRoute('/tournaments/:id', path)!.id} navigate={navigate} />;
  else if (matchRoute('/matches/:id', path)) page = <MatchPage id={matchRoute('/matches/:id', path)!.id} navigate={navigate} />;
  else if (path === '/dashboard') page = <Protected><DashboardPage navigate={navigate} /></Protected>;
  else if (path === '/profile') page = <Protected><ProfilePage navigate={navigate} /></Protected>;
  else if (matchRoute('/players/:id', path)) page = <PlayerProfilePage id={matchRoute('/players/:id', path)!.id} navigate={navigate} />;
  else if (path === '/leaderboard') page = <LeaderboardPage navigate={navigate} />;
  else if (path === '/rankings') page = <RankingsPage navigate={navigate} />;
  else if (path === '/admin') page = <Protected><AdminPage navigate={navigate} /></Protected>;
  else if (path === '/notifications') page = <Protected><NotificationsPage navigate={navigate} /></Protected>;
  else if (path === '/settings') page = <Protected><SettingsPage navigate={navigate} /></Protected>;
  else if (path === '/search') page = <SearchPage navigate={navigate} />;
  else if (path === '/news') page = <NewsPage navigate={navigate} />;
  else if (path === '/about') page = <AboutPage />;
  else if (path === '/contact') page = <ContactPage />;
  else if (path === '/privacy') page = <PrivacyPage />;
  else if (path === '/terms') page = <TermsPage />;
  else
    page = (
      <Section>
        <EmptyState
          title="Page not found"
          description="The page you're looking for doesn't exist."
          action={<button onClick={() => navigate('/')} className="btn-primary">Back home</button>}
        />
      </Section>
    );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar path={path} navigate={navigate} />
      <main className="flex-1">{page}</main>
      <Footer navigate={navigate} />
    </div>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { navigate } = useHashRoute();
  if (!user) {
    return (
      <Section>
        <EmptyState
          title="Sign in required"
          description="You need an account to view this page."
          action={<button onClick={() => navigate('/login')} className="btn-primary">Sign in</button>}
        />
      </Section>
    );
  }
  return <>{children}</>;
}
