import { Newspaper } from 'lucide-react';
import { useNews } from '../lib/hooks';
import { Section, SectionHeader, Card } from '../components/Card';
import { Skeleton, EmptyState } from '../components/Feedback';
import { formatDate } from '../lib/utils';

export function NewsPage({ navigate }: { navigate: (to: string) => void }) {
  const { data: news, loading } = useNews(50);
  return (
    <Section>
      <SectionHeader eyebrow="Latest" title="News" subtitle="Updates from across the DLS Champions league." />
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i}><Skeleton className="h-40" /></Card>
          ))}
        </div>
      ) : news.length === 0 ? (
        <EmptyState title="No news yet" description="Stories will appear here soon." icon={<Newspaper size={24} />} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {news.map((n) => (
            <Card key={n.id} hover className="p-0 overflow-hidden">
              <div className="h-40 overflow-hidden">
                {n.image_url ? (
                  <img src={n.image_url} alt={n.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-ink-700 to-ink-900" />
                )}
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-400">{formatDate(n.published_at)} · {n.author || 'Staff'}</p>
                <h4 className="mt-2 font-display text-lg font-semibold text-white">{n.title}</h4>
                <p className="mt-2 text-sm text-slate-400 line-clamp-3">{n.excerpt || n.body}</p>
                <button onClick={() => navigate('/')} className="mt-3 text-xs font-semibold text-brand-300 hover:text-brand-200">
                  Read more →
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}
