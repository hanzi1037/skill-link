import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import Icon from '../components/Icon.jsx';
import GigCard from '../components/GigCard.jsx';
import { GigCardSkeleton } from '../components/Skeleton.jsx';

const CATEGORIES = [
  { slug: 'web-development', label: 'Web development', icon: 'grid', gradient: 'from-sky-500 to-indigo-600' },
  { slug: 'design', label: 'Graphic design', icon: 'file', gradient: 'from-pink-500 to-rose-600' },
  { slug: 'writing', label: 'Writing & translation', icon: 'file', gradient: 'from-amber-500 to-orange-600' },
  { slug: 'video', label: 'Video & animation', icon: 'file', gradient: 'from-violet-500 to-purple-600' },
  { slug: 'marketing', label: 'Digital marketing', icon: 'briefcase', gradient: 'from-emerald-500 to-teal-600' },
  { slug: 'data', label: 'Data & AI', icon: 'grid', gradient: 'from-cyan-500 to-blue-600' },
  { slug: 'mobile', label: 'Mobile apps', icon: 'package', gradient: 'from-fuchsia-500 to-pink-600' },
  { slug: 'tutoring', label: 'Academic help', icon: 'briefcase', gradient: 'from-yellow-500 to-amber-600' },
];

export default function Landing() {
  const [q, setQ] = useState('');
  const [featured, setFeatured] = useState(null);
  const nav = useNavigate();

  useEffect(() => {
    api.get('/gigs', { params: { sort: 'rating', limit: 6 } }).then(({ data }) => setFeatured(data.items));
  }, []);

  const search = (e) => {
    e.preventDefault();
    nav(`/gigs${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900 text-white">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)',
        }} />
        <div className="container-app relative py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-3 py-1 mb-5 text-xs font-semibold">
              <Icon name="verified" size={14} /> Only .edu.pk verified students
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-tight text-balance">
              Hire bright student freelancers.{' '}
              <span className="bg-gradient-to-r from-amber-300 to-pink-300 bg-clip-text text-transparent">
                Pay with confidence.
              </span>
            </h1>
            <p className="mt-5 text-lg md:text-xl text-white/80 max-w-2xl">
              Skill-Link connects verified university students with clients. Every payment is held
              in escrow until you approve the work. No surprises. No scams.
            </p>
            <form onSubmit={search} className="mt-8 max-w-xl">
              <div className="flex items-center bg-white rounded-2xl shadow-lift p-1.5">
                <Icon name="search" size={18} className="ml-3 text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="flex-1 px-3 py-2 text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400"
                  placeholder="Try 'React developer' or 'logo design'"
                />
                <button className="btn-primary btn-lg">Search</button>
              </div>
              <div className="mt-3 text-sm text-white/70 flex flex-wrap gap-2 items-center">
                Popular:
                {['React', 'Figma', 'Python', 'Content writing'].map((s) => (
                  <Link key={s} to={`/gigs?skill=${encodeURIComponent(s)}`} className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                    {s}
                  </Link>
                ))}
              </div>
            </form>

            <div className="mt-10 flex flex-wrap gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Icon name="shield" size={18} className="text-emerald-300" /> Escrow-protected payments
              </div>
              <div className="flex items-center gap-2">
                <Icon name="verified" size={18} className="text-emerald-300" /> University-verified students
              </div>
              <div className="flex items-center gap-2">
                <Icon name="chat" size={18} className="text-emerald-300" /> Built-in messaging
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-app py-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="eyebrow mb-1">Explore</p>
            <h2 className="text-2xl md:text-3xl font-extrabold">Popular categories</h2>
          </div>
          <Link to="/gigs" className="hidden sm:inline-flex btn-ghost">
            View all <Icon name="arrowRight" size={16} stroke />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to={`/gigs?category=${c.slug}`}
              className="card-hover p-5 flex items-center gap-3 group"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.gradient} text-white grid place-items-center shadow-soft`}
              >
                <Icon name={c.icon} size={20} />
              </div>
              <div className="flex-1">
                <div className="font-semibold">{c.label}</div>
                <div className="text-xs text-slate-500 group-hover:text-brand-600">Browse →</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured gigs */}
      <section className="container-app py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="eyebrow mb-1">Top rated</p>
            <h2 className="text-2xl md:text-3xl font-extrabold">Featured gigs this week</h2>
          </div>
          <Link to="/gigs" className="btn-ghost">
            See all <Icon name="arrowRight" size={16} stroke />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {!featured &&
            Array.from({ length: 6 }).map((_, i) => <GigCardSkeleton key={i} />)}
          {featured?.length === 0 && (
            <p className="text-slate-500 col-span-full">No featured gigs yet.</p>
          )}
          {featured?.map((g) => (
            <GigCard key={g._id} gig={g} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-100 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 my-6">
        <div className="container-app py-14">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="eyebrow">How it works</p>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-1">Four steps, fully protected</h2>
            <p className="text-slate-500 mt-2">
              Every order is backed by escrow. Your money only moves when you're satisfied.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              ['1', 'Find talent', 'Browse verified student gigs and review portfolios.', 'search'],
              ['2', 'Place order', 'Send requirements. Funds move into escrow.', 'lock'],
              ['3', 'Chat & iterate', 'Collaborate via built-in messaging.', 'chat'],
              ['4', 'Approve & pay', 'Release payment only after you approve.', 'check'],
            ].map(([n, t, d, i]) => (
              <div key={n} className="card p-5 relative">
                <div className="absolute -top-3 -left-3 w-9 h-9 rounded-xl bg-brand-600 text-white grid place-items-center font-bold shadow-lift">
                  {n}
                </div>
                <div className="text-brand-600 mb-2">
                  <Icon name={i} size={22} />
                </div>
                <h3 className="font-bold mb-1">{t}</h3>
                <p className="text-sm text-slate-500">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust / stats */}
      <section className="container-app py-14 grid md:grid-cols-4 gap-3">
        {[
          ['Verified students only', '.edu.pk email required', 'verified'],
          ['Escrow-backed', '100% of payments protected', 'shield'],
          ['Fast delivery', 'Avg. 3-day turnaround', 'clock'],
          ['Direct messaging', 'Chat enabled after order', 'chat'],
        ].map(([t, d, i]) => (
          <div key={t} className="card p-5">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 grid place-items-center mb-3">
              <Icon name={i} size={20} />
            </div>
            <div className="font-bold">{t}</div>
            <div className="text-sm text-slate-500 mt-0.5">{d}</div>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="container-app pb-16">
        <div className="card p-8 md:p-12 bg-gradient-to-br from-brand-600 to-indigo-800 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle at 30% 30%, white 0%, transparent 40%)',
          }} />
          <div className="relative">
            <h2 className="font-display text-2xl md:text-4xl font-extrabold mb-3">
              Are you a university student?
            </h2>
            <p className="text-white/80 max-w-xl mx-auto mb-6">
              Turn your skills into income. Register with your <code className="bg-white/20 px-1.5 rounded">.edu.pk</code> email
              to start offering gigs.
            </p>
            <Link to="/register" className="btn-secondary btn-lg">
              Become a freelancer <Icon name="arrowRight" size={18} stroke />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
