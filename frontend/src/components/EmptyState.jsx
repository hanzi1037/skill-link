import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'package', title, description, action }) {
  return (
    <div className="card p-10 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 grid place-items-center mb-3">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="text-lg font-bold mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
