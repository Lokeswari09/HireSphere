import { APPLICATION_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const APPLICATION_TRANSITIONS = Object.freeze({
  applied: ['screening', 'interview', 'rejected', 'withdrawn'],
  screening: ['interview', 'rejected', 'withdrawn'],
  interview: ['offer', 'rejected', 'withdrawn'],
  offer: ['hired', 'rejected', 'withdrawn'],
  hired: [],
  rejected: [],
  withdrawn: [],
});

export function assertApplicationTransition(current, next) {
  if (!APPLICATION_STATUSES.includes(next)) {
    throw new ValidationError('Invalid application status', { status: `must be one of: ${APPLICATION_STATUSES.join(', ')}` });
  }
  if (!APPLICATION_TRANSITIONS[current]?.includes(next)) {
    throw new ValidationError(`Cannot transition application from ${current} to ${next}`, { status: 'invalid transition' });
  }
}
