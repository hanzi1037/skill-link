import Icon from './Icon.jsx';

export default function StatCard({ label, value, icon, hint, tone = 'brand' }) {
  const tones = {
    brand: 'from-brand-500 to-brand-700',
    emerald: 'from-emerald-500 to-teal-600',
    amber: 'from-amber-500 to-orange-600',
    rose: 'from-rose-500 to-pink-600',
    sky: 'from-sky-500 to-blue-600',
    violet: 'from-violet-500 to-purple-600',
  };
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tones[tone]} text-white grid place-items-center shadow-soft`}>
        <Icon name={icon} size={20} />
      </div>
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">{label}</div>
        <div className="text-2xl font-extrabold mt-0.5 truncate">{value}</div>
        {hint && <div className="text-xs text-slate-400 mt-0.5">{hint}</div>}
      </div>
    </div>
  );
}
