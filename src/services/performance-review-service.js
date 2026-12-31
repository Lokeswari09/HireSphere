import { ValidationError } from '../core/errors.js';

export function validateReviewInput(input) {
  const data = input && typeof input === 'object' ? input : {};
  const rating = Number(data.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ValidationError('Invalid rating', { rating: 'must be an integer between 1 and 5' });
  }
  if (typeof data.cycle !== 'string' || data.cycle.trim().length < 2 || data.cycle.trim().length > 40) {
    throw new ValidationError('Invalid review cycle', { cycle: 'must be 2-40 characters' });
  }
  if (data.goals !== undefined && (!Array.isArray(data.goals) || data.goals.some((g) => typeof g !== 'string' || !g.trim()))) {
    throw new ValidationError('Invalid goals', { goals: 'must be an array of non-empty strings' });
  }
  return {
    cycle: data.cycle.trim(),
    rating,
    goals: (data.goals ?? []).map((g) => g.trim()),
    summary: typeof data.summary === 'string' ? data.summary.trim() : '',
    reviewerId: typeof data.reviewerId === 'string' ? data.reviewerId : null,
  };
}

export function createPerformanceReviewService({ store }) {
  const repo = () => store.collection('performance_reviews');
  return {
    create(employeeId, input) {
      store.collection('employees').get(employeeId);
      const data = validateReviewInput(input);
      if (data.reviewerId && !store.collection('employees').find(data.reviewerId)) {
        throw new ValidationError('Unknown reviewer', { reviewerId: 'unknown employee' });
      }
      const duplicate = repo().findWhere((r) => r.employeeId === employeeId && r.cycle === data.cycle);
      if (duplicate.length > 0) {
        throw new ValidationError('Review already exists for this cycle', { cycle: 'duplicate review cycle' });
      }
      return repo().insert({ employeeId, ...data });
    },
    list(employeeId) {
      store.collection('employees').get(employeeId);
      return repo().findWhere((r) => r.employeeId === employeeId);
    },
    summary(employeeId) {
      const items = this.list(employeeId);
      const average = items.length > 0
        ? Math.round((items.reduce((sum, r) => sum + r.rating, 0) / items.length) * 100) / 100
        : null;
      return { employeeId, reviews: items.length, averageRating: average, latest: items[items.length - 1] ?? null };
    },
  };
}
