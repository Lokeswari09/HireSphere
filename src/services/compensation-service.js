import { ValidationError } from '../core/errors.js';

export function validateRevision(input) {
  const data = input && typeof input === 'object' ? input : {};
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
    throw new ValidationError('Invalid compensation amount', { amount: 'must be a positive number' });
  }
  if (typeof data.currency !== 'string' || !/^[A-Z]{3}$/.test(data.currency)) {
    throw new ValidationError('Invalid currency', { currency: 'must be a 3-letter ISO code' });
  }
  if (typeof data.effectiveDate !== 'string' || Number.isNaN(Date.parse(data.effectiveDate))) {
    throw new ValidationError('Invalid effective date', { effectiveDate: 'must be a valid ISO date' });
  }
  return {
    amount: Math.round(amount * 100) / 100,
    currency: data.currency.toUpperCase(),
    effectiveDate: data.effectiveDate,
    reason: typeof data.reason === 'string' ? data.reason.trim() : '',
  };
}

export function createCompensationService({ store }) {
  const repo = () => store.collection('compensation_revisions');
  return {
    record(employeeId, input) {
      store.collection('employees').get(employeeId);
      const data = validateRevision(input);
      return repo().insert({ employeeId, ...data });
    },
    history(employeeId) {
      store.collection('employees').get(employeeId);
      return repo().findWhere((r) => r.employeeId === employeeId)
        .sort((a, z) => z.effectiveDate.localeCompare(a.effectiveDate));
    },
    current(employeeId) {
      return this.history(employeeId)[0] ?? null;
    },
  };
}
