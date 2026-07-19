import { Trophy, Shield, Users, Target, Heart, Mail, MapPin } from 'lucide-react';
import { type IconType } from '../lib/utils';
import { Section, SectionHeader, Card } from '../components/Card';

export function AboutPage() {
  return (
    <Section>
      <SectionHeader eyebrow="Our story" title="About DLS Champions" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-sm leading-relaxed text-slate-300">
            DLS Champions is the home of competitive Dream League Soccer. We bring together players
            from around the world to compete in professionally organized tournaments, climb global
            rankings, and earn their place among the champions.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            From knockout brackets to round-robin leagues, our platform handles fixture generation,
            result verification, live leaderboards, and achievement tracking — so players can focus
            on what matters: winning.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Built by the community, for the community.
          </p>
        </Card>
        <div className="space-y-4">
          <ValueCard icon={Trophy} title="Compete" description="Enter tournaments and battle for the title." />
          <ValueCard icon={Target} title="Improve" description="Track every goal, win, and loss." />
          <ValueCard icon={Heart} title="Community" description="A fair, respectful, global league." />
        </div>
      </div>
    </Section>
  );
}

export function ContactPage() {
  return (
    <Section>
      <SectionHeader eyebrow="Get in touch" title="Contact us" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="space-y-4">
            <Row icon={Mail} label="Email" value="hello@dlschampions.gg" />
            <Row icon={MapPin} label="Location" value="Global · Online" />
            <Row icon={Users} label="Community" value="50,000+ players worldwide" />
          </div>
        </Card>
        <Card>
          <form onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input className="input" placeholder="Name" required />
              <input className="input" placeholder="Email" type="email" required />
            </div>
            <input className="input" placeholder="Subject" required />
            <textarea className="input min-h-[120px]" placeholder="Your message" required />
            <button type="submit" className="btn-primary w-full">Send message</button>
          </form>
        </Card>
      </div>
    </Section>
  );
}

export function PrivacyPage() {
  return (
    <Section>
      <SectionHeader eyebrow="Legal" title="Privacy Policy" />
      <Card>
        <div className="prose prose-invert max-w-none text-sm text-slate-300 space-y-4">
          <p>We collect only the information necessary to run tournaments: your email, DLS username, team name, country, and match results.</p>
          <p>We never sell your data. Profile information is visible to other players to enable matchmaking and rankings.</p>
          <p>Match screenshots are stored securely and used solely for result verification.</p>
          <p>You may request deletion of your account at any time from your profile settings.</p>
          <p>This is a demo policy. Replace with your reviewed policy before production launch.</p>
        </div>
      </Card>
    </Section>
  );
}

export function TermsPage() {
  return (
    <Section>
      <SectionHeader eyebrow="Legal" title="Terms of Service" />
      <Card>
        <div className="prose prose-invert max-w-none text-sm text-slate-300 space-y-4">
          <p>By creating an account you agree to participate fairly and respectfully in all DLS Champions tournaments.</p>
          <p>Cheating, result manipulation, or abusive behavior may result in suspension or permanent ban.</p>
          <p>Admin decisions on result verification and tournament rulings are final.</p>
          <p>Prizes, where offered, are subject to verification of eligibility.</p>
          <p>This is a demo terms document. Replace with your reviewed terms before production launch.</p>
        </div>
      </Card>
    </Section>
  );
}

function ValueCard({ icon: Icon, title, description }: { icon: IconType; title: string; description: string }) {
  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
          <Icon size={18} />
        </div>
        <div>
          <p className="font-display font-semibold text-white">{title}</p>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
      </div>
    </Card>
  );
}

function Row({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) {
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
