import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import Icon from '../components/Icon.jsx';

export default function Register() {
  const { register, login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.role === 'student' && !form.email.toLowerCase().endsWith('.edu.pk')) {
      toast.error('Only verified university students (.edu.pk emails) can register as freelancers.');
      return;
    }
    setLoading(true);
    try {
      const res = await register(form);
      // Backend auto-verifies in dev (when SMTP is not configured) and omits devVerifyLink
      // only when real email was sent. When user.emailVerified is true, sign in directly.
      if (res?.user?.emailVerified) {
        toast.success('Account created. Signing you in…');
        await login(form.email, form.password);
        nav('/');
      } else {
        toast.success('Check your email to verify your account.');
        nav('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute. No credit card required."
      altText="Already have an account?"
      altLink="/login"
      altLabel="Sign in"
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">I want to…</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['client', 'Hire talent', 'briefcase'],
              ['student', 'Work as freelancer', 'verified'],
            ].map(([r, l, i]) => {
              const active = form.role === r;
              return (
                <button
                  type="button"
                  key={r}
                  onClick={() => setForm({ ...form, role: r })}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    active
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20 shadow-ring'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Icon name={i} size={20} className={active ? 'text-brand-600' : 'text-slate-400'} />
                  <div className="font-semibold mt-2">{l}</div>
                </button>
              );
            })}
          </div>
          {form.role === 'student' && (
            <div className="mt-2 flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs">
              <Icon name="warning" size={14} className="mt-0.5" />
              <span>
                Freelancers must register with a <b>.edu.pk</b> university email. You'll be asked to
                upload your student ID after signup.
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="label">Full name</label>
          <input
            className="input"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Jane Doe"
          />
        </div>
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={form.role === 'student' ? 'you@nust.edu.pk' : 'you@example.com'}
          />
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input
              className="input pr-12"
              type={show ? 'text' : 'password'}
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button className="btn-primary w-full btn-lg" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
          {!loading && <Icon name="arrowRight" size={16} stroke />}
        </button>
        <p className="text-xs text-slate-500 text-center">
          By signing up, you agree to our Terms of Service and Privacy Policy.
        </p>
      </form>
    </AuthLayout>
  );
}
