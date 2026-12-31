import { EMPLOYEE_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const EMPLOYEE_TRANSITIONS = Object.freeze({
  onboarding: ['active', 'terminated'],
  active: ['on_leave', 'terminated'],
  on_leave: ['active', 'terminated'],
  terminated: [],
});

export function assertEmployeeTransition(current, next) {
  if (!EMPLOYEE_STATUSES.includes(next)) {
    throw new ValidationError('Invalid employee status', { status: `must be one of: ${EMPLOYEE_STATUSES.join(', ')}` });
  }
  if (!EMPLOYEE_TRANSITIONS[current]?.includes(next)) {
    throw new ValidationError(`Cannot transition employee from ${current} to ${next}`, { status: 'invalid transition' });
  }
}
