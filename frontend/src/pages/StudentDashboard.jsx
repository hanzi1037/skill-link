import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import Stars from '../components/Stars.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function StudentDashboard() {
  const { user, setUser } = useAuth();
  const [gigs, setGigs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    deliveryDays: '',
    skills: '',
  });
  const [idFile, setIdFile] = useState(null);

  const load = async () => {
    const [{ data: g }, { data: o }] = await Promise.all([
      api.get('/gigs', { params: { student: user._id } }),
      api.get('/orders'),
    ]);
    setGigs(g.items);
    setOrders(o.items);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createGig = async (e) => {
    e.preventDefault();
    try {
      await api.post('/gigs', form);
      toast.success('Gig published');
      setShowForm(false);
      setForm({ title: '', description: '', price: '', deliveryDays: '', skills: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const submitId = async (e) => {
    e.preventDefault();
    if (!idFile) return;
    const fd = new FormData();
    fd.append('idCard', idFile);
    try {
      await api.post('/users/me/verification', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Verification submitted');
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const activeOrders = orders.filter((o) => ['pending', 'in_progress', 'delivered'].includes(o.status));
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  return (
    <div className="container-app py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">
            Welcome back, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening with your freelancing.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Icon name="plus" size={16} stroke /> New gig
        </button>
      </div>

      {user.verificationStatus !== 'approved' && (
        <div className="card p-5 border-l-4 border-amber-500">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 grid place-items-center">
                <Icon name="verified" size={20} />
              </div>
              <div>
                <div className="font-bold">
                  {user.verificationStatus === 'pending'
                    ? 'Verification pending review'
                    : 'Get verified to boost trust'}
                </div>
                <div className="text-sm text-slate-500">
                  Upload your student ID card. Verified profiles rank higher and convert better.
                </div>
              </div>
            </div>
            <form onSubmit={submitId} className="flex items-center gap-2">
              <label className="btn-outline cursor-pointer">
                <Icon name="file" size={14} /> {idFile ? idFile.name.slice(0, 20) : 'Choose file'}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setIdFile(e.target.files?.[0])}
                />
              </label>
              <button className="btn-primary" disabled={!idFile}>
                Submit
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total earnings" value={`$${user.earningsTotal || 0}`} icon="dollar" tone="emerald" />
        <StatCard label="Active orders" value={activeOrders.length} icon="briefcase" tone="sky" />
        <StatCard label="Completed" value={completedCount} icon="check" tone="brand" />
        <div className="card p-5 flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white grid place-items-center shadow-soft">
            <Icon name="star" size={20} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Rating</div>
            <Stars value={user.ratingAvg || 0} count={user.ratingCount || 0} size={14} />
          </div>
        </div>
      </div>

      {showForm && (
        <div className="card p-6 animate-slide-up">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <Icon name="plus" size={16} stroke /> Publish a new gig
          </h2>
          <form onSubmit={createGig} className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">Gig title</label>
              <input
                className="input"
                placeholder="I will build you a responsive React website"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Description</label>
              <textarea
                className="input min-h-[110px]"
                rows={4}
                placeholder="What will you deliver? What do you need from the client?"
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Starting price (USD)</label>
              <input
                className="input"
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Delivery time (days)</label>
              <input
                className="input"
                type="number"
                min="1"
                required
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Skills</label>
              <input
                className="input"
                placeholder="Comma-separated, e.g., React, Tailwind, Node.js"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button className="btn-primary" type="submit">
                Publish gig
              </button>
              <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Your gigs</h2>
          <span className="text-sm text-slate-500">{gigs.length} total</span>
        </div>
        {gigs.length === 0 ? (
          <EmptyState
            icon="package"
            title="No gigs yet"
            description="Create your first gig to start attracting clients."
            action={
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                Create a gig
              </button>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {gigs.map((g) => (
              <Link
                to={`/gigs/${g._id}`}
                key={g._id}
                className="card-hover p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold truncate">{g.title}</div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span>${g.price}</span>
                    <span>·</span>
                    <span>{g.deliveryDays}d</span>
                    <span>·</span>
                    <span>{g.ordersCount || 0} orders</span>
                  </div>
                </div>
                <StatusBadge value={g.status} />
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Recent orders</h2>
          <Link to="/orders" className="text-sm text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        {orders.length === 0 ? (
          <EmptyState icon="briefcase" title="No orders yet" description="Once clients order, they'll show up here." />
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 5).map((o) => (
              <Link
                to={`/orders/${o._id}`}
                key={o._id}
                className="card-hover p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold">{o.title}</div>
                  <div className="text-sm text-slate-500">
                    From {o.client?.name} · ${o.amount}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={o.status} />
                  <StatusBadge value={o.paymentStatus} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
