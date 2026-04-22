import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Order from '../models/Order.js';
import { httpErr } from '../middleware/error.js';

async function ensureParticipant(conversationId, userId) {
  const conv = await Conversation.findById(conversationId);
  if (!conv) return { err: httpErr(404, 'Conversation not found') };
  if (!conv.participants.some((p) => String(p) === String(userId)))
    return { err: httpErr(403, 'Not a participant') };
  return { conv };
}

export async function listConversations(req, res, next) {
  try {
    const items = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name avatarUrl role')
      .populate('order', 'title status')
      .sort({ lastMessageAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getConversationByOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return next(httpErr(404, 'Order not found'));
    const uid = String(req.user._id);
    if (uid !== String(order.client) && uid !== String(order.student))
      return next(httpErr(403, 'Forbidden'));
    // SRS: chat enabled only after order placement
    let conv = await Conversation.findOne({ order: order._id });
    if (!conv) {
      conv = await Conversation.create({
        order: order._id,
        participants: [order.client, order.student],
      });
    }
    res.json({ conversation: conv });
  } catch (err) {
    next(err);
  }
}

export async function listMessages(req, res, next) {
  try {
    const { err } = await ensureParticipant(req.params.conversationId, req.user._id);
    if (err) return next(err);
    const items = await Message.find({ conversation: req.params.conversationId })
      .populate('sender', 'name avatarUrl role')
      .sort({ createdAt: 1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const { conv, err } = await ensureParticipant(req.params.conversationId, req.user._id);
    if (err) return next(err);
    const { text = '', attachmentUrl = '' } = req.body || {};
    if (!text.trim() && !attachmentUrl) return next(httpErr(400, 'Empty message'));
    const msg = await Message.create({
      conversation: conv._id,
      sender: req.user._id,
      text,
      attachmentUrl,
      readBy: [req.user._id],
    });
    conv.lastMessageAt = new Date();
    conv.lastMessageText = text || '[attachment]';
    await conv.save();
    const populated = await msg.populate('sender', 'name avatarUrl role');
    const io = req.app.get('io');
    if (io) io.to(`conv:${conv._id}`).emit('message:new', populated);
    res.status(201).json({ message: populated });
  } catch (err) {
    next(err);
  }
}
