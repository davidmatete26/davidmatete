import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { useNotifications } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { EmptyState, PageLoader, Spinner } from '../components/Feedback';
import { notify } from '../components/Toast';
import { timeAgo, cn } from '../lib/utils';

export function NotificationsPage({ navigate }: { navigate: (to: string) => void }) {
  const { user } = useAuth();
  const { data, loading, reload } = useNotifications(user?.id);

  if (!user) {
    return (
      <Section>
        <EmptyState title="Sign in to view notifications" action={<button onClick={() => navigate('/login')} className="btn-primary">Sign in</button>} />
      </Section>
    );
  }
  if (loading) return <PageLoader label="Loading notifications" />;

  const markAll = async () => {
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false);
    reload();
    notify.success('All marked as read');
  };

  const remove = async (id: string) => {
    await supabase.from('notifications').delete().eq('id', id);
    reload();
  };

  return (
    <Section>
      <SectionHeader
        eyebrow="Inbox"
        title="Notifications"
        action={data.length > 0 ? <button onClick={markAll} className="btn-ghost"><CheckCheck size={15} /> Mark all read</button> : undefined}
      />
      {data.length === 0 ? (
        <EmptyState title="No notifications" description="You're all caught up." icon={<Bell size={24} />} />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="divide-y divide-white/5">
            {data.map((n) => (
              <div key={n.id} className={cn('flex items-start gap-3 px-5 py-4', !n.read && 'bg-brand-500/5')}>
                <div className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-400')} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    <p className="text-xs text-slate-500">{timeAgo(n.created_at)}</p>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-400">{n.body}</p>
                  {n.link && (
                    <button onClick={() => navigate(n.link)} className="mt-2 text-xs font-semibold text-brand-300 hover:text-brand-200">
                      View →
                    </button>
                  )}
                </div>
                <button onClick={() => remove(n.id)} className="rounded-lg p-1.5 text-slate-500 hover:text-danger-400">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </Section>
  );
}
