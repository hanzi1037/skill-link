import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import GigCard from '../components/GigCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Avatar from '../components/Avatar.jsx';
import Stars from '../components/Stars.jsx';
import Icon from '../components/Icon.jsx';

export default function Profile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  const targetId = id || user?._id;
  const isMe = !id || id === user?._id;

  const load = async () => {
    if (!targetId) return;
    const { data } = await api.get(`/users/${targetId}`);
    setProfile(data.user);
    setForm({
      name: data.user.name,
      university: data.user.university || '',
      skills: (data.user.skills || []).join(', '),
      bio: data.user.bio || '',
      portfolio: data.user.portfolio || '',
    });
    if (data.user.role === 'student') {
      const [g, r] = await Promise.all([
        api.get('/gigs', { params: { student: data.user._id } }),
        api.get('/reviews', { params: { student: data.user._id } }),
      ]);
      setGigs(g.data.items);
      setReviews(r.data.items);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId]);

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch('/users/me', {
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setUser(data.user);
      setProfile(data.user);
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (!profile) return <div className="container-app py-10"><div className="skeleton h-40 w-full" /></div>;

  return (
    <div>
      {/* Banner */}
      <div className="h-48 md:h-56 bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, white 0%, transparent 40%)' }} />
      </div>
      <div className="container-app -mt-16 md:-mt-20 relative pb-8">
        <div className="card p-6 md:p-8 flex flex-col md:flex-row items-start gap-6">
          <Avatar
            name={profile.name}
            size="2xl"
            verified={profile.verificationStatus === 'approved'}
            className="-mt-12 md:-mt-16 ring-4 ring-white dark:ring-slate-900 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start flex-wrap gap-3">
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-extrabold">{profile.name}</h1>
                <div className="text-sm text-slate-500 flex items-center gap-2 flex-wrap mt-1">
                  <span className="capitalize chip">{profile.role}</span>
                  {profile.university && <span>· {profile.university}</span>}
                  {profile.role === 'student' && (
                    <StatusBadge value={profile.verificationStatus || 'unverified'} />
                  )}
                </div>
              </div>
              {isMe && (
                <button className="btn-outline ml-auto" onClick={() => setEditing(!editing)}>
                  {editing ? 'Cancel' : 'Edit profile'}
                </button>
              )}
            </div>
            {profile.role === 'student' && (
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <Stars value={profile.ratingAvg || 0} count={profile.ratingCount || 0} />
                <span className="flex items-center gap-1 text-slate-500">
                  <Icon name="briefcase" size={14} /> {gigs.length} active gigs
                </span>
              </div>
            )}
            {profile.bio && <p className="mt-3 text-slate-700 dark:text-slate-200">{profile.bio}</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              {(profile.skills || []).map((s) => (
                <span key={s} className="chip-brand">
                  {s}
                </span>
              ))}
            </div>
            {profile.portfolio && (
              <a
                href={profile.portfolio}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-3 text-sm text-brand-600 hover:underline"
              >
                <Icon name="arrowRight" size={14} stroke /> {profile.portfolio}
              </a>
            )}
          </div>
        </div>

        {editing && (
          <form onSubmit={save} className="card p-6 mt-4 grid md:grid-cols-2 gap-4 animate-slide-up">
            <div>
              <label className="label">Full name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">University</label>
              <input
                className="input"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Skills</label>
              <input
                className="input"
                placeholder="Comma-separated"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Portfolio URL</label>
              <input
                className="input"
                placeholder="https://"
                value={form.portfolio}
                onChange={(e) => setForm({ ...form, portfolio: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Bio</label>
              <textarea
                className="input min-h-[100px]"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <button className="btn-primary">Save changes</button>
            </div>
          </form>
        )}

        {profile.role === 'student' && (
          <>
            <section className="mt-8">
              <h2 className="text-xl font-bold mb-3">Gigs ({gigs.length})</h2>
              {gigs.length === 0 ? (
                <p className="text-slate-500">No gigs published.</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {gigs.map((g) => (
                    <GigCard key={g._id} gig={{ ...g, student: profile }} />
                  ))}
                </div>
              )}
            </section>

            {reviews.length > 0 && (
              <section className="mt-8">
                <h2 className="text-xl font-bold mb-3">Reviews</h2>
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r._id} className="card p-4 flex gap-3">
                      <Avatar name={r.client?.name || '?'} size="md" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold">{r.client?.name}</div>
                          <span className="text-xs text-slate-400">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <Stars value={r.rating} showNumber={false} size={12} />
                        <p className="text-sm mt-1">{r.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
