import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { httpErr } from './error.js';

export async function authRequired(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return next(httpErr(401, 'Authentication required'));
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user) return next(httpErr(401, 'Invalid token'));
    if (user.status === 'banned') return next(httpErr(403, 'Account banned'));
    req.user = user;
    next();
  } catch (err) {
    next(httpErr(401, 'Invalid or expired token'));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(httpErr(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(httpErr(403, 'Forbidden'));
    next();
  };
}

export function requireVerified(req, _res, next) {
  if (!req.user) return next(httpErr(401, 'Authentication required'));
  if (!req.user.emailVerified) return next(httpErr(403, 'Please verify your email first'));
  next();
}
