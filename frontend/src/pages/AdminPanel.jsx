import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { API_URL } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

const TABS = [
  { key: 'analytics', label: 'Overview', icon: 'grid' },
  { key: 'users', label: 'Users', icon: 'user' },
  { key: 'verifications', label: 'Verifications', icon: 'verified' },
  { key: 'disputes', label: 'Disputes', icon: 'warning' },
];

export default function AdminPanel() {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [verifs, setVerifs] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const loadAnalytics = () => api.get('/admin/analytics').then(({ data }) => setAnalytics(data));
  const loadUsers = () => api.get('/admin/users', { params: { q, role: roleFilter } }).then(({ data }) => setUsers(data.items));
  const loadVerifs = () => api.get('/admin/verifications').then(({ data }) => setVerifs(data.items));
  const loadDisputes = () => api.get('/admin/disputes').then(({ data }) => setDisputes(data.items));

  useEffect(() => {
    loadAnalytics();
  }, []);
  useEffect(() => {
    if (tab === 'users') loadUsers();
    if (tab === 'verifications') loadVerifs();
    if (tab === 'disputes') loadDisputes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const setStatus = async (id, status) => {
    await api.patch(`/admin/users/${id}/status`, { status });
    toast.success(`User ${status}`);
    loadUsers();
  };
  const reviewV = async (id, action) => {
    await api.post(`/admin/verifications/${id}/review`, { action });
    toast.success(`Verification ${action}d`);
    loadVerifs();
    loadAnalytics();
  };
  const resolveD = async (id, action) => {
    await api.post(`/admin/disputes/${id}/resolve`, { action });
    toast.success(`Dispute resolved (${action})`);
    loadDisputes();
    loadAnalytics();
  };

  return (
    <div className="container-app py-8 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold flex items-center gap-2">
            <Icon name="shield" /> Admin panel
          </h1>
          <p className="text-slate-500">Platform moderation, verification, and disputes.</p>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto scroll-hide">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap flex items-center gap-2 transition-colors ${
              tab === t.key
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && analytics && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total users" value={analytics.users} icon="user" tone="brand" />
            <StatCard label="Students" value={analytics.students} icon="verified" tone="emerald" />
            <StatCard label="Clients" value={analytics.clients} icon="briefcase" tone="sky" />
            <StatCard label="Active gigs" value={analytics.activeGigs} icon="package" tone="violet" />
            <StatCard label="Total orders" value={analytics.orders} icon="briefcase" tone="amber" />
            <StatCard label="Released volume" value={`$${analytics.releasedTotal}`} icon="dollar" tone="emerald" />
            <StatCard label="Released payments" value={analytics.releasedCount} icon="check" tone="brand" />
            <StatCard label="Open disputes" value={analytics.openDisputes} icon="warning" tone="rose" />
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-8"
                placeholder="Search name or email…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
              />
            </div>
            <select className="input max-w-[180px]" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setTimeout(loadUsers, 0); }}>
              <option value="">All roles</option>
              <option value="student">Students</option>
              <option value="client">Clients</option>
              <option value="admin">Admins</option>
            </select>
            <button className="btn-outline" onClick={loadUsers}>
              Search
            </button>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} size="sm" verified={u.verificationStatus === 'approved'} />
                        <div>
                          <div className="font-semibold">{u.name}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge value={u.status} />
                        {u.role === 'student' && <StatusBadge value={u.verificationStatus} />}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        {u.status !== 'active' && (
                          <button className="btn-outline btn-sm" onClick={() => setStatus(u._id, 'active')}>
                            Activate
                          </button>
                        )}
                        {u.status === 'active' && (
                          <button className="btn-outline btn-sm" onClick={() => setStatus(u._id, 'deactivated')}>
                            Deactivate
                          </button>
                        )}
                        <button className="btn-danger btn-sm" onClick={() => setStatus(u._id, 'banned')}>
                          Ban
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <p className="p-6 text-center text-slate-500 text-sm">No users.</p>}
          </div>
        </div>
      )}

      {tab === 'verifications' && (
        <div>
          {verifs.length === 0 ? (
            <EmptyState icon="verified" title="No pending requests" description="You're all caught up." />
          ) : (
            <div className="space-y-3">
              {verifs.map((v) => (
                <div key={v._id} className="card p-5 flex flex-wrap items-center gap-4">
                  <Avatar name={v.student?.name || '?'} size="lg" />
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-bold">{v.student?.name}</div>
                    <div className="text-sm text-slate-500">{v.student?.email}</div>
                    <div className="text-xs text-slate-400 mt-1">{v.student?.university}</div>
                  </div>
                  <a
                    href={`${API_URL}${v.idCardUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline btn-sm"
                  >
                    <Icon name="file" size={14} /> View ID
                  </a>
                  <div className="flex gap-1">
                    <button className="btn-primary btn-sm" onClick={() => reviewV(v._id, 'approve')}>
                      Approve
                    </button>
                    <button className="btn-outline btn-sm" onClick={() => reviewV(v._id, 'reject')}>
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'disputes' && (
        <div>
          {disputes.length === 0 ? (
            <EmptyState icon="warning" title="No disputes" description="Nothing requires your attention right now." />
          ) : (
            <div className="space-y-3">
              {disputes.map((d) => (
                <div key={d._id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="font-bold">{d.order?.title}</div>
                        <StatusBadge value={d.status} />
                      </div>
                      <div className="text-sm text-slate-500 mt-1">
                        {d.order?.client?.name} ↔ {d.order?.student?.name} · opened by{' '}
                        {d.openedBy?.name} ({d.openedBy?.role})
                      </div>
                      <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm">
                        {d.reason}
                      </div>
                    </div>
                    {d.status === 'open' && (
                      <div className="flex gap-1">
                        <button className="btn-primary btn-sm" onClick={() => resolveD(d._id, 'release')}>
                          Release to student
                        </button>
                        <button className="btn-outline btn-sm" onClick={() => resolveD(d._id, 'refund')}>
                          Refund client
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
