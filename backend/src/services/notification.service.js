import Notification from '../models/Notification.js';

export async function notify(userId, { type, title, body = '', link = '' }) {
  const n = await Notification.create({ user: userId, type, title, body, link });
  return n;
}
