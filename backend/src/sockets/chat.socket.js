import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

export default function registerChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('auth required'));
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub).select('_id name role');
      if (!user) return next(new Error('invalid user'));
      socket.user = user;
      next();
    } catch (e) {
      next(new Error('invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('conv:join', async (conversationId) => {
      const conv = await Conversation.findById(conversationId);
      if (!conv) return;
      if (!conv.participants.some((p) => String(p) === String(socket.user._id))) return;
      socket.join(`conv:${conversationId}`);
      socket.emit('conv:joined', { conversationId });
    });

    socket.on('conv:leave', (conversationId) => {
      socket.leave(`conv:${conversationId}`);
    });

    socket.on('message:send', async ({ conversationId, text, attachmentUrl }, ack) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv) return ack?.({ error: 'Conversation not found' });
        if (!conv.participants.some((p) => String(p) === String(socket.user._id)))
          return ack?.({ error: 'Not a participant' });
        if (!text?.trim() && !attachmentUrl) return ack?.({ error: 'Empty message' });
        const msg = await Message.create({
          conversation: conv._id,
          sender: socket.user._id,
          text: text || '',
          attachmentUrl: attachmentUrl || '',
          readBy: [socket.user._id],
        });
        conv.lastMessageAt = new Date();
        conv.lastMessageText = text || '[attachment]';
        await conv.save();
        const populated = await msg.populate('sender', 'name avatarUrl role');
        io.to(`conv:${conv._id}`).emit('message:new', populated);
        ack?.({ ok: true, message: populated });
      } catch (e) {
        ack?.({ error: e.message });
      }
    });

    socket.on('typing', ({ conversationId, isTyping }) => {
      socket.to(`conv:${conversationId}`).emit('typing', {
        userId: socket.user._id,
        name: socket.user.name,
        isTyping: !!isTyping,
      });
    });
  });
}
