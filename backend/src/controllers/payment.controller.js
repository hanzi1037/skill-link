import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import Gig from '../models/Gig.js';
import User from '../models/User.js';
import { httpErr } from '../middleware/error.js';
import { streamReceiptPdf } from '../services/receipt.service.js';

export async function listMyPayments(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'student') filter.student = req.user._id;
    else if (req.user.role === 'client') filter.client = req.user._id;
    else {
      filter.$or = [{ client: req.user._id }, { student: req.user._id }];
    }
    const items = await Payment.find(filter)
      .populate('order', 'title status')
      .sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getReceipt(req, res, next) {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return next(httpErr(404, 'Payment not found'));
    const uid = String(req.user._id);
    if (uid !== String(payment.client) && uid !== String(payment.student) && req.user.role !== 'admin')
      return next(httpErr(403, 'Forbidden'));
    if (payment.status !== 'released' && payment.status !== 'refunded')
      return next(httpErr(400, 'Receipt available only after release or refund'));
    const [order, client, student] = await Promise.all([
      Order.findById(payment.order),
      User.findById(payment.client),
      User.findById(payment.student),
    ]);
    const gig = order ? await Gig.findById(order.gig) : null;
    streamReceiptPdf(res, { payment, order, client, student, gig });
  } catch (err) {
    next(err);
  }
}
