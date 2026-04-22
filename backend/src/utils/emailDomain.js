import env from '../config/env.js';

export const STUDENT_EMAIL_ERROR =
  'Only verified university students (.edu.pk emails) can register as freelancers.';

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
]);

export function extractDomain(email) {
  if (typeof email !== 'string') return '';
  const at = email.lastIndexOf('@');
  if (at < 0) return '';
  return email.slice(at + 1).toLowerCase().trim();
}

export function isDisposable(email) {
  return DISPOSABLE_DOMAINS.has(extractDomain(email));
}

export function isStudentEmail(email) {
  const domain = extractDomain(email);
  if (!domain) return false;
  if (!domain.endsWith('.edu.pk')) return false;
  // Whitelist (if configured) restricts further.
  if (env.universityWhitelist.length > 0) {
    return env.universityWhitelist.some((d) => domain === d || domain.endsWith('.' + d));
  }
  return true;
}

export function isValidEmailFormat(email) {
  if (typeof email !== 'string') return false;
  // Simple, defensive regex — no catastrophic backtracking.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
