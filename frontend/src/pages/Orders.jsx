import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'completed', label: 'Completed' },
  { key: 'disputed', label: 'Disputed' },
];

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('');

  const load = async () => {
    const { data } = await api.get('/orders', { params: tab ? { status: tab } : {} });
    setOrders(data.items);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div className="container-app py-8 space-y-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Orders</h1>
        <p className="text-slate-500">
          {user.role === 'client' ? 'Projects you ordered.' : 'Projects clients ordered from you.'}
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto scroll-hide pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
              tab === t.key
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="briefcase"
          title="No orders here"
          description={
            user.role === 'client'
              ? 'Browse gigs and place an order to get started.'
              : 'Publish a gig to start receiving orders.'
          }
          action={
            <Link to={user.role === 'client' ? '/gigs' : '/dashboard/student'} className="btn-primary">
              {user.role === 'client' ? 'Browse gigs' : 'Go to dashboard'}
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {orders.map((o) => {
            const counterparty = user.role === 'client' ? o.student : o.client;
            return (
              <Link
                to={`/orders/${o._id}`}
                key={o._id}
                className="card-hover p-4 flex items-center gap-3"
              >
                <Avatar name={counterparty?.name || '?'} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{o.title}</div>
                  <div className="text-sm text-slate-500 truncate">
                    {user.role === 'client' ? 'Freelancer' : 'Client'}:{' '}
                    {counterparty?.name} · ${o.amount} · {new Date(o.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={o.status} />
                  <StatusBadge value={o.paymentStatus} />
                </div>
                <Icon name="chevronRight" size={16} stroke className="text-slate-400" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
