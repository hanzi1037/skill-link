const SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
  '2xl': 'w-28 h-28 text-3xl',
};

const GRADIENTS = [
  'from-brand-500 to-brand-700',
  'from-pink-500 to-rose-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-sky-500 to-indigo-600',
  'from-violet-500 to-purple-600',
];

function hashIndex(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h) % GRADIENTS.length;
}

export default function Avatar({ name = '?', size = 'md', className = '', verified = false }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const gradient = GRADIENTS[hashIndex(name)];
  return (
    <div className={`relative ${className}`}>
      <div
        className={`avatar bg-gradient-to-br ${gradient} ${SIZES[size]}`}
        aria-label={name}
      >
        {initials || '?'}
      </div>
      {verified && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white dark:bg-slate-900 grid place-items-center shadow"
          title="Verified student"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#059669">
            <path d="m12 1 2.5 2 3-1 1 3 3 1-1 3 2 2.5-2 2.5 1 3-3 1-1 3-3-1L12 23l-2.5-2-3 1-1-3-3-1 1-3L1.5 12l2-2.5-1-3 3-1 1-3 3 1L12 1Zm-1.1 14.5L17 9.4l-1.4-1.4-4.7 4.7-2.1-2.1-1.4 1.4 3.5 3.5Z" />
          </svg>
        </span>
      )}
    </div>
  );
}
