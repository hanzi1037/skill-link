import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import api from '../api/client.js';
import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';

function useClickOutside(onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [onClose]);
  return ref;
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ref = useClickOutside(() => setOpen(false));

  const onLogout = () => {
    logout();
    setOpen(false);
    nav('/');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 py-1.5 pl-1.5 pr-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Avatar name={user.name} size="sm" verified={user.verificationStatus === 'approved'} />
        <span className="hidden sm:block text-sm font-semibold">{user.name.split(' ')[0]}</span>
        <Icon name="chevronDown" size={14} className="text-slate-400" stroke />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 card p-2 animate-slide-up z-50">
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
            <div className="font-semibold text-sm">{user.name}</div>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
            <div className="text-xs text-brand-600 mt-0.5 capitalize font-semibold">
              {user.role}
            </div>
          </div>
          <nav className="py-1">
            {user.role === 'student' && (
              <Link onClick={() => setOpen(false)} to="/dashboard/student" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm">
                <Icon name="grid" size={16} /> Dashboard
              </Link>
            )}
            {user.role === 'client' && (
              <Link onClick={() => setOpen(false)} to="/dashboard/client" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm">
                <Icon name="grid" size={16} /> Dashboard
              </Link>
            )}
            {user.role === 'admin' && (
              <Link onClick={() => setOpen(false)} to="/admin" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm">
                <Icon name="shield" size={16} /> Admin panel
              </Link>
            )}
            <Link onClick={() => setOpen(false)} to="/orders" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm">
              <Icon name="briefcase" size={16} /> Orders
            </Link>
            <Link onClick={() => setOpen(false)} to="/me" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm">
              <Icon name="user" size={16} /> My profile
            </Link>
            <button onClick={onLogout} className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm text-rose-600">
              <Icon name="logout" size={16} /> Sign out
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useClickOutside(() => setOpen(false));

  const load = async () => {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.items);
    } catch {}
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const unread = items.filter((i) => !i.read).length;

  const markRead = async () => {
    await api.post('/notifications/read-all');
    load();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (!open && unread) markRead();
        }}
        className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Notifications"
      >
        <Icon name="bell" size={18} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] grid place-items-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 card p-2 animate-slide-up z-50 max-h-96 overflow-y-auto">
          <div className="px-3 py-2 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-sm">Notifications</span>
            {items.length > 0 && (
              <button onClick={markRead} className="text-xs text-brand-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="p-6 text-sm text-center text-slate-500">You're all caught up ✨</p>
          ) : (
            items.map((n) => (
              <Link
                key={n._id}
                to={n.link || '#'}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${
                  !n.read ? 'bg-brand-50/50 dark:bg-brand-900/10' : ''
                }`}
              >
                <div className="text-sm font-semibold">{n.title}</div>
                {n.body && <div className="text-xs text-slate-500 mt-0.5">{n.body}</div>}
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [loc.pathname]);

  const submitSearch = (e) => {
    e.preventDefault();
    nav(`/gigs${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  const primaryNav = [
    { to: '/gigs', label: 'Browse gigs' },
    ...(user ? [{ to: '/orders', label: 'Orders' }, { to: '/chat', label: 'Messages' }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="container-app h-16 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white">
              SL
            </span>
            <span className="hidden sm:block">
              <span className="text-brand-600">Skill</span>-Link
            </span>
          </Link>

          <form onSubmit={submitSearch} className="hidden md:flex flex-1 max-w-lg mx-4 relative">
            <Icon
              name="search"
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className="input pl-9"
              placeholder="Search gigs, skills, universities…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>

          <nav className="hidden lg:flex items-center gap-1 ml-auto">
            {primaryNav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 ml-auto lg:ml-0">
            <button
              onClick={toggle}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} stroke={theme === 'dark'} />
            </button>
            {user ? (
              <>
                <NotificationsMenu />
                <UserMenu />
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started
                </Link>
              </>
            )}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              <Icon name={mobileOpen ? 'x' : 'menu'} size={20} stroke />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <div className="container-app py-3 space-y-2">
              <form onSubmit={submitSearch} className="md:hidden relative">
                <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="input pl-9"
                  placeholder="Search gigs…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </form>
              <nav className="flex flex-col">
                {primaryNav.map((n) => (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    className={({ isActive }) =>
                      `px-3 py-2 rounded-lg text-sm font-semibold ${
                        isActive ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300' : ''
                      }`
                    }
                  >
                    {n.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full animate-fade-in">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-8">
        <div className="container-app py-10 grid sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 font-display font-extrabold text-lg mb-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white text-sm">
                SL
              </span>
              Skill-Link
            </div>
            <p className="text-sm text-slate-500 max-w-xs">
              Verified student freelancers. Escrow-backed payments. Built for universities.
            </p>
          </div>
          <FooterCol title="Platform" links={[['Browse gigs', '/gigs'], ['Create account', '/register'], ['Sign in', '/login']]} />
          <FooterCol title="Trust & Safety" links={[['Student verification', '#'], ['Escrow payments', '#'], ['Dispute resolution', '#']]} />
          <FooterCol title="Resources" links={[['Help center', '#'], ['Terms of service', '#'], ['Privacy policy', '#']]} />
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Skill-Link. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <div className="font-semibold text-sm mb-3">{title}</div>
      <ul className="space-y-2">
        {links.map(([l, href]) => (
          <li key={l}>
            <Link to={href} className="text-sm text-slate-500 hover:text-brand-600">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
