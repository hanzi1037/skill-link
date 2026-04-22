import Icon from './Icon.jsx';

const STEPS = [
  { key: 'pending', label: 'Order placed', icon: 'package' },
  { key: 'in_progress', label: 'Escrow funded', icon: 'lock' },
  { key: 'delivered', label: 'Delivered', icon: 'send' },
  { key: 'completed', label: 'Released', icon: 'check' },
];

const idx = (s) => STEPS.findIndex((x) => x.key === s);

export default function OrderStepper({ status }) {
  const current = idx(status);
  return (
    <ol className="flex items-center justify-between gap-2 card p-5">
      {STEPS.map((s, i) => {
        const done = i <= current && current >= 0;
        const active = i === current;
        return (
          <li key={s.key} className="flex items-center gap-2 flex-1">
            <div
              className={`w-10 h-10 rounded-full grid place-items-center shrink-0 border-2 ${
                done
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-400'
              } ${active ? 'shadow-ring' : ''}`}
            >
              <Icon name={done ? 'check' : s.icon} size={16} />
            </div>
            <div className="hidden sm:block">
              <div className={`text-xs font-semibold ${done ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500'}`}>
                Step {i + 1}
              </div>
              <div className={`text-sm ${active ? 'font-bold' : ''}`}>{s.label}</div>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`hidden md:block flex-1 h-0.5 mx-2 rounded-full ${
                  i < current ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
