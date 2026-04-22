import Order from '../models/Order.js';
import Gig from '../models/Gig.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Dispute from '../models/Dispute.js';
import { httpErr } from '../middleware/error.js';
import { getStripe } from '../config/stripe.js';
import { notify } from '../services/notification.service.js';
import { generateReceiptNumber } from '../services/receipt.service.js';

export async function createOrder(req, res, next) {
  try {
    const { gigId, requirements = '' } = req.body || {};
    const gig = await Gig.findById(gigId).populate('student');
    if (!gig || gig.status !== 'active') return next(httpErr(404, 'Gig unavailable'));
    if (req.user.role !== 'client') return next(httpErr(403, 'Only clients can place orders'));
    if (String(gig.student._id) === String(req.user._id))
      return next(httpErr(400, 'You cannot order your own gig'));

    const dueAt = new Date(Date.now() + gig.deliveryDays * 24 * 60 * 60 * 1000);
    const order = await Order.create({
      gig: gig._id,
      client: req.user._id,
      student: gig.student._id,
      title: gig.title,
      amount: gig.price,
      deliveryDays: gig.deliveryDays,
      dueAt,
      requirements,
    });

    // Create conversation between client and student
    await Conversation.findOneAndUpdate(
      { order: order._id },
      {
        order: order._id,
        participants: [req.user._id, gig.student._id],
        lastMessageAt: new Date(),
        lastMessageText: '',
      },
      { upsert: true, new: true }
    );

    // Create Stripe payment intent (amount in cents)
    const stripe = getStripe();
    const amountCents = Math.round(gig.price * 100);
    const intent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: { orderId: String(order._id), gigId: String(gig._id) },
      capture_method: 'manual', // escrow semantics: capture later on release
    });

    const payment = await Payment.create({
      order: order._id,
      client: req.user._id,
      student: gig.student._id,
      amount: amountCents,
      currency: 'usd',
      intentId: intent.id,
      clientSecret: intent.client_secret,
      status: 'pending',
    });

    order.payment = payment._id;
    await order.save();

    await notify(gig.student._id, {
      type: 'order_created',
      title: 'New order received',
      body: `${req.user.name} ordered "${gig.title}"`,
      link: `/orders/${order._id}`,
    });

    res.status(201).json({ order, payment });
  } catch (err) {
    next(err);
  }
}

export async function confirmPayment(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('payment');
    if (!order) return next(httpErr(404, 'Order not found'));
    if (String(order.client) !== String(req.user._id))
      return next(httpErr(403, 'Not your order'));

    // In real Stripe, the client confirms with Stripe.js using client_secret;
    // server then verifies. Here we simulate successful escrow funding.
    const payment = await Payment.findById(order.payment);
    if (!payment) return next(httpErr(404, 'Payment not found'));

    payment.status = 'in_escrow';
    await payment.save();
    order.paymentStatus = 'in_escrow';
    order.status = 'in_progress';
    order.autoReleaseAt = new Date(Date.now() + (order.deliveryDays + 3) * 24 * 60 * 60 * 1000);
    await order.save();

    await notify(order.student, {
      type: 'payment_in_escrow',
      title: 'Payment secured in escrow',
      body: `Funds for "${order.title}" are held in escrow. Start delivering!`,
      link: `/orders/${order._id}`,
    });

    res.json({ order, payment });
  } catch (err) {
    next(err);
  }
}

export async function deliverOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(httpErr(404, 'Order not found'));
    if (String(order.student) !== String(req.user._id))
      return next(httpErr(403, 'Only the assigned student can deliver'));
    if (!['in_progress', 'delivered'].includes(order.status))
      return next(httpErr(400, 'Order cannot be delivered in current state'));

    order.status = 'delivered';
    order.deliveryNote = req.body?.note || order.deliveryNote;
    order.deliveredAt = new Date();
    await order.save();

    await notify(order.client, {
      type: 'order_delivered',
      title: 'Order delivered',
      body: `Review and approve "${order.title}" to release payment.`,
      link: `/orders/${order._id}`,
    });

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function approveOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('payment');
    if (!order) return next(httpErr(404, 'Order not found'));
    if (String(order.client) !== String(req.user._id))
      return next(httpErr(403, 'Only the client can approve'));
    if (!['delivered', 'in_progress'].includes(order.status))
      return next(httpErr(400, 'Order not ready to approve'));

    const payment = await Payment.findById(order.payment);
    if (!payment) return next(httpErr(404, 'Payment not found'));
    if (payment.status !== 'in_escrow')
      return next(httpErr(400, 'Payment not in escrow'));

    // Release funds
    payment.status = 'released';
    payment.releasedAt = new Date();
    payment.receiptNumber = generateReceiptNumber();
    await payment.save();

    order.paymentStatus = 'released';
    order.status = 'completed';
    order.completedAt = new Date();
    await order.save();

    // Increment student earnings, gig ordersCount
    await User.findByIdAndUpdate(order.student, {
      $inc: { earningsTotal: order.amount },
    });
    await Gig.findByIdAndUpdate(order.gig, { $inc: { ordersCount: 1 } });

    await notify(order.student, {
      type: 'payment_released',
      title: 'Payment released',
      body: `You received payment for "${order.title}"`,
      link: `/orders/${order._id}`,
    });

    res.json({ order, payment });
  } catch (err) {
    next(err);
  }
}

export async function openDispute(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(httpErr(404, 'Order not found'));
    if (
      String(order.client) !== String(req.user._id) &&
      String(order.student) !== String(req.user._id)
    )
      return next(httpErr(403, 'Only the parties involved can open a dispute'));
    order.status = 'disputed';
    await order.save();
    const dispute = await Dispute.create({
      order: order._id,
      openedBy: req.user._id,
      reason: req.body?.reason || 'Unspecified',
    });
    res.status(201).json({ dispute });
  } catch (err) {
    next(err);
  }
}

export async function listMyOrders(req, res, next) {
  try {
    const { status = '', role = '' } = req.query;
    const filter = {};
    if (role === 'client' || req.user.role === 'client') filter.client = req.user._id;
    else if (role === 'student' || req.user.role === 'student') filter.student = req.user._id;
    else filter.$or = [{ client: req.user._id }, { student: req.user._id }];
    if (status) filter.status = status;
    const items = await Order.find(filter)
      .populate('gig', 'title price images')
      .populate('client', 'name avatarUrl')
      .populate('student', 'name avatarUrl')
      .sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('gig')
      .populate('client', 'name email avatarUrl')
      .populate('student', 'name email avatarUrl university');
    if (!order) return next(httpErr(404, 'Order not found'));
    const uid = String(req.user._id);
    if (
      uid !== String(order.client._id) &&
      uid !== String(order.student._id) &&
      req.user.role !== 'admin'
    )
      return next(httpErr(403, 'Forbidden'));
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
