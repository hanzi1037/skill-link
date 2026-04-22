import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import OrderStepper from '../components/OrderStepper.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [deliverNote, setDeliverNote] = useState('');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [acting, setActing] = useState(false);

  const load = async () => {
    const { data } = await api.get(`/orders/${id}`);
    setOrder(data.order);
    if (data.order.payment) {
      const { data: p } = await api.get('/payments');
      setPayment(p.items.find((x) => x.order?._id === data.order._id));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!order) {
    return (
      <div className="container-app py-10">
        <div className="skeleton h-10 w-1/3 mb-3" />
        <div className="skeleton h-40 w-full" />
      </div>
    );
  }

  const isClient = String(user._id) === String(order.client._id);
  const isStudent = String(user._id) === String(order.student._id);
  const counterparty = isClient ? order.student : order.client;

  const act = async (path, body) => {
    setActing(true);
    try {
      await api.post(`/orders/${order._id}/${path}`, body || {});
      toast.success('Updated');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed');
    } finally {
      setActing(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { orderId: order._id, ...review });
      toast.success('Review submitted — thank you!');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const openDispute = async () => {
    const reason = window.prompt('Briefly describe the issue:');
    if (!reason) return;
    await act('dispute', { reason });
  };

  const downloadReceipt = async (e) => {
    e.preventDefault();
    try {
      const r = await api.get(`/payments/${payment._id}/receipt`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }));
      window.open(url);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate receipt');
    }
  };

  return (
    <div className="container-app py-8 space-y-6">
      <nav className="text-sm text-slate-500 flex items-center gap-1">
        <Link to="/orders" className="hover:text-brand-600">Orders</Link>
        <Icon name="chevronRight" size={12} stroke />
        <span className="text-slate-700 dark:text-slate-300 truncate">{order.title}</span>
      </nav>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold">{order.title}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <StatusBadge value={order.status} />
            <StatusBadge value={order.paymentStatus} />
            <span className="text-sm text-slate-500">
              · Order #{order._id.slice(-8)}
            </span>
          </div>
        </div>
        <Link to={`/chat/${order._id}`} className="btn-outline">
          <Icon name="chat" size={16} /> Open chat
        </Link>
      </div>

      <OrderStepper status={order.status === 'completed' ? 'completed' : order.status} />

      <div className="grid lg:grid-cols-[1fr_380px] gap-6">
        {/* Main */}
        <div className="space-y-5">
          <div className="card p-6 space-y-4">
            <h2 className="font-bold text-lg">Order details</h2>
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-semibold text-lg">${order.amount}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Delivery due</dt>
                <dd className="font-semibold">{new Date(order.dueAt).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Client</dt>
                <dd className="font-semibold">{order.client?.name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Freelancer</dt>
                <dd className="font-semibold">{order.student?.name}</dd>
              </div>
            </dl>
            {order.requirements && (
              <div>
                <div className="text-sm text-slate-500 mb-1">Requirements</div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm whitespace-pre-wrap">
                  {order.requirements}
                </div>
              </div>
            )}
            {order.deliveryNote && (
              <div>
                <div className="text-sm text-slate-500 mb-1">Delivery note</div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-sm whitespace-pre-wrap">
                  {order.deliveryNote}
                </div>
              </div>
            )}
          </div>

          {/* Action panels */}
          {order.status === 'pending' && isClient && (
            <div className="card p-6 border-l-4 border-brand-500">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 grid place-items-center">
                  <Icon name="lock" size={20} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold">Fund the escrow</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    In production, the client enters card details via Stripe Elements. Here we
                    simulate payment confirmation. Funds are held until you approve the delivery.
                  </p>
                  <button
                    className="btn-primary mt-3"
                    onClick={() => act('confirm-payment')}
                    disabled={acting}
                  >
                    {acting ? 'Processing…' : `Fund escrow ($${order.amount})`}
                  </button>
                </div>
              </div>
            </div>
          )}

          {order.status === 'in_progress' && isStudent && (
            <div className="card p-6 border-l-4 border-sky-500">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Icon name="send" size={18} /> Deliver your work
              </h3>
              <textarea
                className="input min-h-[120px]"
                rows={4}
                placeholder="Describe what you're delivering and attach links as needed."
                value={deliverNote}
                onChange={(e) => setDeliverNote(e.target.value)}
              />
              <button
                className="btn-primary mt-3"
                onClick={() => act('deliver', { note: deliverNote })}
                disabled={acting || !deliverNote.trim()}
              >
                Submit delivery
              </button>
            </div>
          )}

          {order.status === 'delivered' && isClient && (
            <div className="card p-6 border-l-4 border-emerald-500">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Icon name="check" size={18} /> Approve delivery
              </h3>
              <p className="text-sm text-slate-500">
                Approving will release escrow funds to the freelancer and mark this order complete.
              </p>
              <div className="flex gap-2 mt-3 flex-wrap">
                <button className="btn-primary" onClick={() => act('approve')} disabled={acting}>
                  Approve & release payment
                </button>
                <button className="btn-outline" onClick={openDispute} disabled={acting}>
                  Open dispute
                </button>
              </div>
            </div>
          )}

          {order.status === 'completed' && isClient && (
            <form onSubmit={submitReview} className="card p-6 border-l-4 border-amber-500">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Icon name="star" size={18} /> Leave a review
              </h3>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setReview({ ...review, rating: n })}
                    className="text-3xl"
                  >
                    <span className={n <= review.rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}>★</span>
                  </button>
                ))}
              </div>
              <textarea
                className="input min-h-[100px]"
                rows={3}
                placeholder="Tell other clients about your experience…"
                value={review.comment}
                onChange={(e) => setReview({ ...review, comment: e.target.value })}
              />
              <button className="btn-primary mt-3">Submit review</button>
            </form>
          )}

          {payment && (payment.status === 'released' || payment.status === 'refunded') && (
            <div className="card p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 grid place-items-center">
                  <Icon name="file" size={20} />
                </div>
                <div>
                  <div className="font-semibold">Payment receipt</div>
                  <div className="text-xs text-slate-500">PDF with transaction details</div>
                </div>
              </div>
              <a href="#" onClick={downloadReceipt} className="btn-outline">
                <Icon name="download" size={14} stroke /> Download
              </a>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-20 self-start">
          <div className="card p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">
              {isClient ? 'Freelancer' : 'Client'}
            </div>
            <Link to={`/users/${counterparty?._id}`} className="flex items-center gap-3 hover:opacity-80">
              <Avatar
                name={counterparty?.name}
                size="lg"
                verified={counterparty?.verificationStatus === 'approved'}
              />
              <div className="min-w-0">
                <div className="font-semibold truncate">{counterparty?.name}</div>
                <div className="text-xs text-slate-500 truncate">{counterparty?.email}</div>
              </div>
            </Link>
            <Link to={`/chat/${order._id}`} className="btn-outline w-full mt-4">
              <Icon name="chat" size={14} /> Message
            </Link>
          </div>

          <div className="card p-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-semibold">${order.amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Service fee</span>
              <span className="font-semibold">$0.00</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
              <span className="font-bold">Total</span>
              <span className="font-extrabold text-lg">${order.amount}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-500 pt-2">
              <Icon name="shield" size={14} className="text-emerald-500 mt-0.5" />
              <span>Funds are held in escrow and only released when the client approves.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
