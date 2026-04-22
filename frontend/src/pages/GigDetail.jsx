import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import Stars from '../components/Stars.jsx';
import Icon from '../components/Icon.jsx';

const COVERS = ['from-sky-500 to-indigo-600', 'from-pink-500 to-rose-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-violet-500 to-purple-600'];
function coverFor(id = '') {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return COVERS[Math.abs(h) % COVERS.length];
}

export default function GigDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [requirements, setRequirements] = useState('');
  const [placing, setPlacing] = useState(false);
  const [tab, setTab] = useState('description');

  useEffect(() => {
    api.get(`/gigs/${id}`).then(({ data }) => {
      setGig(data.gig);
      api.get(`/reviews`, { params: { gig: data.gig._id } }).then((r) => setReviews(r.data.items));
    });
  }, [id]);

  const order = async () => {
    if (!user) return nav('/login');
    if (user.role !== 'client')
      return toast.error('Only clients can place orders. Sign in with a client account.');
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', { gigId: gig._id, requirements });
      toast.success('Order created! Fund escrow to begin.');
      nav(`/orders/${data.order._id}`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (!gig) {
    return (
      <div className="container-app py-10">
        <div className="skeleton h-8 w-3/5 mb-4" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  const s = gig.student || {};

  return (
    <div className="container-app py-8">
      {/* Breadcrumbs */}
      <nav className="text-sm text-slate-500 flex items-center gap-1 mb-4">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <Icon name="chevronRight" size={12} stroke />
        <Link to="/gigs" className="hover:text-brand-600">Gigs</Link>
        <Icon name="chevronRight" size={12} stroke />
        <span className="text-slate-700 dark:text-slate-300 truncate">{gig.title}</span>
      </nav>

      <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        {/* Main */}
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold leading-tight">
              {gig.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <Link to={`/users/${s._id}`} className="flex items-center gap-3 hover:opacity-80">
                <Avatar name={s.name} size="md" verified={s.verificationStatus === 'approved'} />
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.university}</div>
                </div>
              </Link>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <Stars value={gig.ratingAvg || 0} count={gig.ratingCount || 0} size={16} />
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <Icon name="package" size={14} /> {gig.ordersCount || 0} orders
              </span>
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <Icon name="clock" size={14} /> {gig.deliveryDays}-day delivery
              </span>
            </div>
          </div>

          {/* Hero */}
          <div className={`h-72 rounded-2xl bg-gradient-to-br ${coverFor(gig._id)} text-white p-8 flex items-end relative overflow-hidden`}>
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 0%, transparent 40%)' }} />
            <div className="relative">
              <div className="font-display text-3xl font-extrabold leading-tight max-w-xl">
                {gig.title}
              </div>
              <div className="flex items-center gap-2 mt-3 text-sm opacity-90">
                <Icon name="verified" size={16} /> Verified student gig
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800">
            <div className="flex gap-1">
              {['description', `reviews (${reviews.length})`, 'about seller'].map((t, idx) => {
                const key = ['description', 'reviews', 'seller'][idx];
                return (
                  <button
                    key={t}
                    onClick={() => setTab(key)}
                    className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors capitalize ${
                      tab === key
                        ? 'border-brand-600 text-brand-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {tab === 'description' && (
            <div className="space-y-4">
              <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200 leading-relaxed">
                {gig.description}
              </p>
              <div>
                <div className="eyebrow mb-2">Skills</div>
                <div className="flex flex-wrap gap-2">
                  {gig.skills.map((s) => (
                    <span key={s} className="chip-brand">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div>
              {reviews.length === 0 ? (
                <p className="text-slate-500">No reviews yet. Be the first to order and leave feedback.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r._id} className="card p-4 flex gap-3">
                      <Avatar name={r.client?.name || '?'} size="md" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold">{r.client?.name || 'Anonymous'}</div>
                          <span className="text-xs text-slate-400">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <Stars value={r.rating} showNumber={false} size={12} />
                        <p className="text-sm mt-1 text-slate-700 dark:text-slate-200">{r.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'seller' && (
            <div className="card p-5 flex items-start gap-4">
              <Avatar name={s.name} size="xl" verified={s.verificationStatus === 'approved'} />
              <div className="flex-1">
                <h3 className="font-bold text-lg">{s.name}</h3>
                <div className="text-sm text-slate-500">{s.university}</div>
                <Stars value={s.ratingAvg || 0} count={s.ratingCount || 0} size={14} className="mt-2" />
                <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
                  {s.bio || 'No bio provided.'}
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {(s.skills || []).map((x) => (
                    <span key={x} className="chip">
                      {x}
                    </span>
                  ))}
                </div>
                <Link to={`/users/${s._id}`} className="btn-outline btn-sm mt-4">
                  View full profile <Icon name="arrowRight" size={12} stroke />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Sticky sidebar */}
        <aside className="lg:sticky lg:top-20 self-start">
          <div className="card p-6 space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Starting at</span>
            </div>
            <div className="text-4xl font-extrabold -mt-3">
              ${gig.price}
              <span className="text-base font-normal text-slate-500"> / project</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Icon name="clock" size={14} className="text-slate-400" /> {gig.deliveryDays} days
              </div>
              <div className="flex items-center gap-2">
                <Icon name="package" size={14} className="text-slate-400" /> Unlimited revisions
              </div>
            </div>
            <div>
              <label className="label">Requirements (optional)</label>
              <textarea
                className="input min-h-[100px]"
                rows={4}
                placeholder="Briefly describe what you need. You can refine later in chat."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
              />
            </div>
            <button className="btn-primary w-full btn-lg" onClick={order} disabled={placing}>
              {placing ? 'Processing…' : 'Continue to escrow'}
              <Icon name="arrowRight" size={16} stroke />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Icon name="shield" size={14} className="text-emerald-500" />
              Funds held in escrow until you approve delivery.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
