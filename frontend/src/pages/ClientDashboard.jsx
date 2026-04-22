import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import Avatar from '../components/Avatar.jsx';
import Stars from '../components/Stars.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function ClientDashboard() {
  const [orders, setOrders] = useState([]);
  const [freelancers, setFreelancers] = useState([]);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.items));
    api
      .get('/users/search', { params: { sort: 'rating', limit: 6 } })
      .then(({ data }) => setFreelancers(data.items));
  }, []);

  const active = orders.filter((o) => ['pending', 'in_progress', 'delivered'].includes(o.status));
  const spent = orders
    .filter((o) => o.paymentStatus === 'released')
    .reduce((s, o) => s + o.amount, 0);

  return (
    <div className="container-app py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Your projects</h1>
          <p className="text-slate-500 mt-1">Track orders, message freelancers, and discover talent.</p>
        </div>
        <Link to="/gigs" className="btn-primary">
          <Icon name="search" size={16} /> Find talent
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Active orders" value={active.length} icon="briefcase" tone="sky" />
        <StatCard label="Completed" value={orders.filter((o) => o.status === 'completed').length} icon="check" tone="emerald" />
        <StatCard label="Total spent" value={`$${spent}`} icon="dollar" tone="brand" />
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Active orders</h2>
          <Link to="/orders" className="text-sm text-brand-600 hover:underline">View all →</Link>
        </div>
        {active.length === 0 ? (
          <EmptyState
            icon="briefcase"
            title="No active orders"
            description="Browse gigs to find verified student freelancers for your next project."
            action={
              <Link to="/gigs" className="btn-primary">
                Browse gigs
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {active.map((o) => (
              <Link
                to={`/orders/${o._id}`}
                key={o._id}
                className="card-hover p-4 flex items-center gap-3"
              >
                <Avatar name={o.student?.name || '?'} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{o.title}</div>
                  <div className="text-sm text-slate-500 truncate">
                    Freelancer: {o.student?.name} · ${o.amount}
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

      <section>
        <h2 className="text-xl font-bold mb-3">Top verified students</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {freelancers.length === 0 && (
            <p className="text-slate-500 col-span-full">No students available yet.</p>
          )}
          {freelancers.map((u) => (
            <Link key={u._id} to={`/users/${u._id}`} className="card-hover p-5">
              <div className="flex items-center gap-3">
                <Avatar name={u.name} size="lg" verified={u.verificationStatus === 'approved'} />
                <div className="min-w-0">
                  <div className="font-semibold truncate">{u.name}</div>
                  <div className="text-xs text-slate-500 truncate">{u.university}</div>
                  <Stars value={u.ratingAvg || 0} count={u.ratingCount || 0} size={12} className="mt-1" />
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-3">
                {(u.skills || []).slice(0, 3).map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
