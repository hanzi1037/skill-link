const COLORS = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  in_escrow: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  released: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  refunded: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  in_progress: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  delivered: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  disputed: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  paused: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  removed: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  unverified: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  banned: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  deactivated: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

const DOT = {
  pending: 'bg-amber-500',
  in_escrow: 'bg-sky-500',
  released: 'bg-emerald-500',
  refunded: 'bg-slate-500',
  in_progress: 'bg-sky-500',
  delivered: 'bg-indigo-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-rose-500',
  disputed: 'bg-rose-500',
  active: 'bg-emerald-500',
  approved: 'bg-emerald-500',
  rejected: 'bg-rose-500',
};

export default function StatusBadge({ value }) {
  const cls = COLORS[value] || 'bg-slate-200 text-slate-700';
  const dot = DOT[value];
  return (
    <span className={`status-pill ${cls}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {String(value).replace('_', ' ')}
    </span>
  );
}
