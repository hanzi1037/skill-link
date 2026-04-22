import Review from '../models/Review.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Gig from '../models/Gig.js';
import { httpErr } from '../middleware/error.js';

export async function createReview(req, res, next) {
  try {
    const { orderId, rating, comment = '' } = req.body || {};
    const r = Number(rating);
    if (!(r >= 1 && r <= 5)) return next(httpErr(400, 'Rating must be 1-5'));
    const order = await Order.findById(orderId);
    if (!order) return next(httpErr(404, 'Order not found'));
    if (String(order.client) !== String(req.user._id))
      return next(httpErr(403, 'Only the client can review'));
    if (order.status !== 'completed')
      return next(httpErr(400, 'You can only review a completed order'));

    const exists = await Review.findOne({ order: order._id });
    if (exists) return next(httpErr(409, 'Review already submitted for this order'));

    const review = await Review.create({
      order: order._id,
      gig: order.gig,
      client: order.client,
      student: order.student,
      rating: r,
      comment,
    });

    // Update aggregates on student and gig
    const agg = await Review.aggregate([
      { $match: { student: order.student } },
      { $group: { _id: '$student', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (agg[0]) {
      await User.findByIdAndUpdate(order.student, {
        ratingAvg: agg[0].avg,
        ratingCount: agg[0].count,
      });
    }
    const gigAgg = await Review.aggregate([
      { $match: { gig: order.gig } },
      { $group: { _id: '$gig', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (gigAgg[0]) {
      await Gig.findByIdAndUpdate(order.gig, {
        ratingAvg: gigAgg[0].avg,
        ratingCount: gigAgg[0].count,
      });
    }

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

export async function listReviews(req, res, next) {
  try {
    const { student, gig } = req.query;
    const filter = {};
    if (student) filter.student = student;
    if (gig) filter.gig = gig;
    const items = await Review.find(filter)
      .populate('client', 'name avatarUrl')
      .sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}
