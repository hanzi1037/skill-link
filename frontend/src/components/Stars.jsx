export default function Stars({ value = 0, count, size = 14, showNumber = true, className = '' }) {
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="inline-flex text-amber-400">
        {[1, 2, 3, 4, 5].map((i) => (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= full ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17l-6.1 3.2 1.5-6.7L2.3 8.9l6.8-.7L12 2z" />
          </svg>
        ))}
      </span>
      {showNumber && (
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {value ? value.toFixed(1) : '—'}
          {typeof count === 'number' && (
            <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">({count})</span>
          )}
        </span>
      )}
    </span>
  );
}
