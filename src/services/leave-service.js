import { ConflictError, ValidationError } from '../core/errors.js';

export const ANNUAL_LEAVE_DAYS = 20;

function parseDay(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new ValidationError('Invalid leave date', { [field]: 'must be a valid YYYY-MM-DD date' });
  }
  return Date.parse(value);
}

export function daysBetween(startMs, endMs) {
  return Math.round((endMs - startMs) / 86400000) + 1;
}

export function createLeaveService({ store }) {
  const repo = () => store.collection('leave_requests');
  return {
    submit(employeeId, input) {
      store.collection('employees').get(employeeId);
      const data = input && typeof input === 'object' ? input : {};
      const start = parseDay(data.startDate, 'startDate');
      const end = parseDay(data.endDate, 'endDate');
      if (end < start) throw new ValidationError('Invalid leave range', { endDate: 'must be on or after startDate' });
      const requested = daysBetween(start, end);
      const pendingOrApproved = repo().findWhere((r) => r.employeeId === employeeId && r.status !== 'rejected');
      const overlapping = pendingOrApproved.filter((r) => {
        const otherStart = Date.parse(r.startDate);
        const otherEnd = Date.parse(r.endDate);
        return start <= otherEnd && otherStart <= end;
      });
      if (overlapping.length > 0) {
        throw new ConflictError('Leave request overlaps an existing request', { conflictIds: overlapping.map((r) => r.id) });
      }
      const used = pendingOrApproved.reduce((sum, r) => sum + r.days, 0);
      if (used + requested > ANNUAL_LEAVE_DAYS) {
        throw new ValidationError('Insufficient leave balance', { days: `only ${ANNUAL_LEAVE_DAYS - used} days remaining` });
      }
      return repo().insert({
        employeeId,
        startDate: data.startDate,
        endDate: data.endDate,
        days: requested,
        type: ['vacation', 'sick', 'personal', 'unpaid'].includes(data.type) ? data.type : 'vacation',
        reason: typeof data.reason === 'string' ? data.reason.trim() : '',
        status: 'pending',
      });
    },
    decide(requestId, decision, note = null) {
      const existing = repo().get(requestId);
      if (existing.status !== 'pending') throw new ConflictError('Leave request already decided');
      if (!['approved', 'rejected'].includes(decision)) {
        throw new ValidationError('Invalid leave decision', { decision: 'must be approved or rejected' });
      }
      return repo().update(requestId, { status: decision, decisionNote: note }, existing.version);
    },
    balance(employeeId) {
      store.collection('employees').get(employeeId);
      const items = repo().findWhere((r) => r.employeeId === employeeId);
      const used = items.filter((r) => r.status === 'approved').reduce((sum, r) => sum + r.days, 0);
      const pending = items.filter((r) => r.status === 'pending').reduce((sum, r) => sum + r.days, 0);
      return { employeeId, annual: ANNUAL_LEAVE_DAYS, used, pending, available: ANNUAL_LEAVE_DAYS - used - pending };
    },
    list(employeeId) {
      store.collection('employees').get(employeeId);
      return repo().findWhere((r) => r.employeeId === employeeId);
    },
  };
}
