import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('If the email exists, a reset link was sent.');
    } catch {
      toast.error('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="We'll send a secure link to your inbox."
      altText="Remembered it?"
      altLink="/login"
      altLabel="Back to sign in"
    >
      {sent ? (
        <div className="card p-6">
          <p className="font-semibold mb-1">Check your inbox ✉️</p>
          <p className="text-sm text-slate-500">
            If an account exists for <b>{email}</b>, a reset link (valid 1 hour) has been sent.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Your email address</label>
            <input
              className="input"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button className="btn-primary w-full btn-lg" disabled={loading}>
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
