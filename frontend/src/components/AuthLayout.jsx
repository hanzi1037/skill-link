import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function AuthLayout({ title, subtitle, children, altText, altLink, altLabel }) {
  return (
    <div className="container-app py-8 md:py-16 grid lg:grid-cols-2 gap-10 items-center">
      <div className="hidden lg:block">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900 text-white p-10 min-h-[520px]">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, white 0%, transparent 40%)' }} />
          <div className="relative h-full flex flex-col">
            <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-xl">
              <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur grid place-items-center">SL</span>
              Skill-Link
            </Link>
            <div className="mt-auto">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-3 py-1 text-xs font-semibold mb-4">
                <Icon name="verified" size={14} /> Verified student marketplace
              </div>
              <h2 className="font-display text-3xl font-extrabold leading-tight mb-3">
                Turn your campus skills into real income.
              </h2>
              <p className="text-white/80 max-w-md">
                Secure escrow, built-in chat, and university-verified profiles keep every
                collaboration trustworthy.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4 text-center">
                {[
                  ['🎓', 'Verified'],
                  ['🔒', 'Escrow'],
                  ['💬', 'Realtime'],
                ].map(([e, l]) => (
                  <div key={l} className="bg-white/10 border border-white/10 rounded-xl p-3">
                    <div className="text-xl">{e}</div>
                    <div className="text-xs font-semibold mt-1">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto lg:mx-0">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold">{title}</h1>
          {subtitle && <p className="text-slate-500 mt-2">{subtitle}</p>}
        </div>
        <div className="mt-6">{children}</div>
        {altText && (
          <p className="mt-6 text-sm text-slate-500 text-center">
            {altText}{' '}
            <Link to={altLink} className="text-brand-600 font-semibold hover:underline">
              {altLabel}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
