import User from '../models/User.js';
import Gig from '../models/Gig.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import VerificationRequest from '../models/VerificationRequest.js';
import Dispute from '../models/Dispute.js';
import { httpErr } from '../middleware/error.js';
import { getStripe } from '../config/stripe.js';

export async function analytics(_req, res, next) {
  try {
    const [users, students, clients, gigs, orders, payments, openDisputes] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'client' }),
      Gig.countDocuments({ status: 'active' }),
      Order.countDocuments({}),
      Payment.aggregate([
        { $match: { status: 'released' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Dispute.countDocuments({ status: 'open' }),
    ]);
    res.json({
      users,
      students,
      clients,
      activeGigs: gigs,
      orders,
      releasedTotal: (payments[0]?.total || 0) / 100,
      releasedCount: payments[0]?.count || 0,
      openDisputes,
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { role = '', status = '', q = '' } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
    const items = await User.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ items: items.map((u) => u.toPublic()) });
  } catch (err) {
    next(err);
  }
}

export async function setUserStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!['active', 'deactivated', 'banned'].includes(status))
      return next(httpErr(400, 'Invalid status'));
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) return next(httpErr(404, 'User not found'));
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

export async function listVerifications(_req, res, next) {
  try {
    const items = await VerificationRequest.find({ status: 'pending' })
      .populate('student', 'name email university')
      .sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function reviewVerification(req, res, next) {
  try {
    const { action, note = '' } = req.body || {};
    if (!['approve', 'reject'].includes(action)) return next(httpErr(400, 'Invalid action'));
    const vr = await VerificationRequest.findById(req.params.id);
    if (!vr) return next(httpErr(404, 'Request not found'));
    vr.status = action === 'approve' ? 'approved' : 'rejected';
    vr.reviewedBy = req.user._id;
    vr.reviewedAt = new Date();
    vr.reviewNote = note;
    await vr.save();
    await User.findByIdAndUpdate(vr.student, {
      verificationStatus: action === 'approve' ? 'approved' : 'rejected',
    });
    res.json({ verification: vr });
  } catch (err) {
    next(err);
  }
}

export async function listDisputes(_req, res, next) {
  try {
    const items = await Dispute.find({})
      .populate('openedBy', 'name role')
      .populate({
        path: 'order',
        populate: [
          { path: 'client', select: 'name email' },
          { path: 'student', select: 'name email' },
          { path: 'payment' },
        ],
      })
      .sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function resolveDispute(req, res, next) {
  try {
    const { action, note = '' } = req.body || {};
    if (!['release', 'refund'].includes(action)) return next(httpErr(400, 'Invalid action'));
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return next(httpErr(404, 'Dispute not found'));
    const order = await Order.findById(dispute.order).populate('payment');
    if (!order) return next(httpErr(404, 'Order not found'));
    const payment = await Payment.findById(order.payment);
    const stripe = getStripe();

    if (action === 'release') {
      payment.status = 'released';
      payment.releasedAt = new Date();
      await payment.save();
      order.paymentStatus = 'released';
      order.status = 'completed';
      order.completedAt = new Date();
      await User.findByIdAndUpdate(order.student, { $inc: { earningsTotal: order.amount } });
    } else {
      await stripe.refunds.create({ payment_intent: payment.intentId });
      payment.status = 'refunded';
      payment.refundedAt = new Date();
      await payment.save();
      order.paymentStatus = 'refunded';
      order.status = 'cancelled';
    }
    await order.save();

    dispute.status = action === 'release' ? 'resolved_release' : 'resolved_refund';
    dispute.resolvedBy = req.user._id;
    dispute.resolvedAt = new Date();
    dispute.resolutionNote = note;
    await dispute.save();

    res.json({ dispute, order, payment });
  } catch (err) {
    next(err);
  }
}
