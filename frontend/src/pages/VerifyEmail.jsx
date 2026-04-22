import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';
import Icon from '../components/Icon.jsx';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [state, setState] = useState('pending');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = params.get('token');
    const email = params.get('email');
    if (!token || !email) {
      setState('err');
      setMessage('Missing token or email.');
      return;
    }
    api
      .post('/auth/verify-email', { token, email })
      .then(() => {
        setState('ok');
        setMessage('Your email has been verified.');
      })
      .catch((err) => {
        setState('err');
        setMessage(err.response?.data?.message || 'Verification failed.');
      });
  }, [params]);

  return (
    <AuthLayout title="Email verification">
      <div className="card p-8 text-center space-y-3">
        {state === 'pending' && <p>Checking your link…</p>}
        {state === 'ok' && (
          <>
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center">
              <Icon name="check" size={28} />
            </div>
            <h3 className="font-bold text-lg">{message}</h3>
            <Link to="/login" className="btn-primary">
              Continue to sign in
            </Link>
          </>
        )}
        {state === 'err' && (
          <>
            <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 text-rose-600 grid place-items-center">
              <Icon name="warning" size={28} />
            </div>
            <h3 className="font-bold text-lg">{message}</h3>
            <Link to="/register" className="btn-outline">
              Back to register
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
