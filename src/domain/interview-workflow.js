import { INTERVIEW_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const INTERVIEW_TRANSITIONS = Object.freeze({
  scheduled: ['completed', 'cancelled', 'no_show'],
  no_show: ['scheduled', 'cancelled'],
  completed: [],
  cancelled: [],
});

export function assertInterviewTransition(current, next) {
  if (!INTERVIEW_STATUSES.includes(next) && next !== 'no_show') {
    throw new ValidationError('Invalid interview status', { status: `must be one of: ${INTERVIEW_STATUSES.join(', ')}, no_show` });
  }
  if (!INTERVIEW_TRANSITIONS[current]?.includes(next)) {
    throw new ValidationError(`Cannot transition interview from ${current} to ${next}`, { status: 'invalid transition' });
  }
}
