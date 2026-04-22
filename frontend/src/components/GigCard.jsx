import { Link } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import Stars from './Stars.jsx';
import Icon from './Icon.jsx';

const COVERS = [
  'from-sky-500 to-indigo-600',
  'from-pink-500 to-rose-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-purple-600',
  'from-cyan-500 to-blue-600',
];

function coverFor(id = '') {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return COVERS[Math.abs(h) % COVERS.length];
}

export default function GigCard({ gig }) {
  const s = gig.student || {};
  return (
    <Link to={`/gigs/${gig._id}`} className="card-hover overflow-hidden flex flex-col">
      <div className={`h-40 bg-gradient-to-br ${coverFor(gig._id)} relative p-4 flex items-end text-white`}>
        <div className="absolute top-3 right-3 bg-black/30 backdrop-blur rounded-full px-2 py-0.5 text-[11px] font-semibold flex items-center gap-1">
          <Icon name="clock" size={11} /> {gig.deliveryDays}d
        </div>
        <div className="font-display font-bold text-lg leading-tight line-clamp-2 drop-shadow">
          {gig.title}
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Avatar
            name={s.name}
            size="sm"
            verified={s.verificationStatus === 'approved'}
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{s.name}</div>
            <div className="text-xs text-slate-500 truncate">{s.university || '—'}</div>
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
          {gig.description}
        </p>
        <div className="flex flex-wrap gap-1">
          {(gig.skills || []).slice(0, 3).map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <Stars value={gig.ratingAvg || 0} count={gig.ratingCount || 0} size={12} />
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Starting at</div>
            <div className="font-extrabold text-lg">${gig.price}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
