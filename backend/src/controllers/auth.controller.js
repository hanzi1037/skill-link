import crypto from 'crypto';
import User from '../models/User.js';
import { httpErr } from '../middleware/error.js';
import { signAccessToken } from '../utils/jwt.js';
import {
  STUDENT_EMAIL_ERROR,
  isStudentEmail,
  isValidEmailFormat,
  isDisposable,
} from '../utils/emailDomain.js';
import { sendMail } from '../config/mailer.js';
import env from '../config/env.js';

function minLength(s, n) {
  return typeof s === 'string' && s.length >= n;
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};

    if (!minLength(name, 2)) return next(httpErr(400, 'Name is required'));
    if (!isValidEmailFormat(email)) return next(httpErr(400, 'Invalid email format'));
    if (!minLength(password, 8))
      return next(httpErr(400, 'Password must be at least 8 characters'));
    if (!['student', 'client'].includes(role))
      return next(httpErr(400, 'Role must be "student" or "client"'));

    const normalized = email.toLowerCase().trim();

    if (isDisposable(normalized))
      return next(httpErr(400, 'Disposable or temporary emails are not allowed'));

    // MANDATORY SRS rule: students must use .edu.pk domain.
    if (role === 'student' && !isStudentEmail(normalized)) {
      return next(httpErr(400, STUDENT_EMAIL_ERROR));
    }

    const existing = await User.findOne({ email: normalized });
    if (existing) return next(httpErr(409, 'An account with this email already exists'));

    const user = new User({ name, email: normalized, role });
    await user.setPassword(password);

    // If SMTP isn't configured, auto-verify so local/demo usage doesn't stall.
    // In production (real SMTP configured), verification email is sent and required.
    const smtpConfigured = !!env.smtp.host;
    const token = crypto.randomBytes(32).toString('hex');
    user.emailVerifyToken = token;
    user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    if (!smtpConfigured) user.emailVerified = true;

    await user.save();

    const verifyUrl = `${env.clientUrl}/verify-email?token=${token}&email=${encodeURIComponent(normalized)}`;
    if (smtpConfigured) {
      try {
        await sendMail({
          to: normalized,
          subject: 'Verify your Skill-Link account',
          text: `Welcome to Skill-Link! Verify your account: ${verifyUrl}`,
          html: `<p>Welcome to Skill-Link!</p><p><a href="${verifyUrl}">Verify your email</a></p>`,
        });
      } catch (e) {
        console.warn('[auth] verification email send failed', e.message);
      }
    }

    res.status(201).json({
      message: smtpConfigured
        ? 'Registered. Please verify your email to activate your account.'
        : 'Registered. You can sign in now.',
      user: user.toPublic(),
      devVerifyLink: smtpConfigured ? undefined : verifyUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token, email } = req.body || {};
    if (!token || !email) return next(httpErr(400, 'Token and email required'));
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || user.emailVerifyToken !== token)
      return next(httpErr(400, 'Invalid verification token'));
    if (!user.emailVerifyExpires || user.emailVerifyExpires < new Date())
      return next(httpErr(400, 'Verification token expired'));
    user.emailVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyExpires = null;
    await user.save();
    res.json({ message: 'Email verified', user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!isValidEmailFormat(email) || !password)
      return next(httpErr(400, 'Email and password required'));
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return next(httpErr(401, 'Invalid credentials'));
    const ok = await user.checkPassword(password);
    if (!ok) return next(httpErr(401, 'Invalid credentials'));
    if (user.status !== 'active') return next(httpErr(403, `Account ${user.status}`));
    if (!user.emailVerified)
      return next(httpErr(403, 'Please verify your email before signing in'));
    const token = signAccessToken(user);
    res.json({ token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!isValidEmailFormat(email)) return next(httpErr(400, 'Invalid email'));
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Always return 200 to prevent user enumeration
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.passwordResetToken = token;
      user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      const resetUrl = `${env.clientUrl}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
      await sendMail({
        to: user.email,
        subject: 'Reset your Skill-Link password',
        text: `Reset link (valid 1h): ${resetUrl}`,
        html: `<p><a href="${resetUrl}">Reset your password</a> (valid 1h)</p>`,
      }).catch(() => {});
    }
    res.json({ message: 'If the email exists, a reset link has been sent' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, email, password } = req.body || {};
    if (!token || !email || !minLength(password, 8))
      return next(httpErr(400, 'Invalid reset request'));
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || user.passwordResetToken !== token)
      return next(httpErr(400, 'Invalid reset token'));
    if (!user.passwordResetExpires || user.passwordResetExpires < new Date())
      return next(httpErr(400, 'Reset token expired'));
    await user.setPassword(password);
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const { email } = req.body || {};
    const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
    if (user && !user.emailVerified) {
      const token = crypto.randomBytes(32).toString('hex');
      user.emailVerifyToken = token;
      user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await user.save();
      const verifyUrl = `${env.clientUrl}/verify-email?token=${token}&email=${encodeURIComponent(user.email)}`;
      await sendMail({
        to: user.email,
        subject: 'Verify your Skill-Link account',
        text: verifyUrl,
      }).catch(() => {});
    }
    res.json({ message: 'If the email exists and is unverified, a new link was sent' });
  } catch (err) {
    next(err);
  }
}
