import { INTERVIEW_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const INTERVIEW_TYPES = Object.freeze(['phone', 'video', 'onsite', 'technical']);

export function validateInterviewInput(input, { partial = false } = {}) {
  const data = input && typeof input === 'object' ? input : {};
  const out = {};
  if (!partial || data.applicationId !== undefined) {
    if (typeof data.applicationId !== 'string' || !data.applicationId) {
      throw new ValidationError('Invalid interview', { applicationId: 'is required' });
    }
    out.applicationId = data.applicationId;
  }
  if (!partial || data.interviewerId !== undefined) {
    if (typeof data.interviewerId !== 'string' || !data.interviewerId) {
      throw new ValidationError('Invalid interview', { interviewerId: 'is required' });
    }
    out.interviewerId = data.interviewerId;
  }
  if (!partial || data.scheduledAt !== undefined) {
    const time = Date.parse(data.scheduledAt);
    if (Number.isNaN(time)) {
      throw new ValidationError('Invalid interview time', { scheduledAt: 'must be a valid ISO timestamp' });
    }
    out.scheduledAt = new Date(time).toISOString();
  }
  if (!partial || data.durationMinutes !== undefined) {
    const duration = Number(data.durationMinutes ?? 60);
    if (!Number.isInteger(duration) || duration < 15 || duration > 240) {
      throw new ValidationError('Invalid interview duration', { durationMinutes: 'must be an integer between 15 and 240' });
    }
    out.durationMinutes = duration;
  }
  if (data.type !== undefined) {
    if (!INTERVIEW_TYPES.includes(data.type)) {
      throw new ValidationError('Invalid interview type', { type: `must be one of: ${INTERVIEW_TYPES.join(', ')}` });
    }
    out.type = data.type;
  }
  if (data.location !== undefined && data.location !== null) {
    if (typeof data.location !== 'string' || data.location.length > 500) {
      throw new ValidationError('Invalid location', { location: 'must be a string up to 500 characters' });
    }
    out.location = data.location.trim();
  }
  if (data.status !== undefined && !INTERVIEW_STATUSES.includes(data.status)) {
    throw new ValidationError('Invalid interview status', { status: `must be one of: ${INTERVIEW_STATUSES.join(', ')}` });
  }
  return out;
}
