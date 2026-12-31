import { ValidationError } from '../core/errors.js';

export const CANDIDATE_SOURCES = Object.freeze([
  'direct', 'referral', 'job_board', 'linkedin', 'agency', 'other',
]);

export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function validateCandidateInput(input, { partial = false } = {}) {
  const data = input && typeof input === 'object' ? input : {};
  const out = {};
  if (!partial || data.fullName !== undefined) {
    if (typeof data.fullName !== 'string' || data.fullName.trim().length < 2 || data.fullName.trim().length > 120) {
      throw new ValidationError('Invalid candidate name', { fullName: 'must be 2-120 characters' });
    }
    out.fullName = data.fullName.trim();
  }
  if (!partial || data.email !== undefined) {
    const email = normalizeEmail(data.email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw new ValidationError('Invalid candidate email', { email: 'must be a valid email address' });
    }
    out.email = email;
  }
  for (const field of ['phone', 'location', 'headline']) {
    if (data[field] !== undefined && data[field] !== null) {
      if (typeof data[field] !== 'string' || data[field].trim().length > 200) {
        throw new ValidationError(`Invalid ${field}`, { [field]: 'must be a string up to 200 characters' });
      }
      out[field] = data[field].trim();
    }
  }
  if (data.source !== undefined) {
    if (!CANDIDATE_SOURCES.includes(data.source)) {
      throw new ValidationError('Invalid candidate source', { source: `must be one of: ${CANDIDATE_SOURCES.join(', ')}` });
    }
    out.source = data.source;
  }
  return out;
}
