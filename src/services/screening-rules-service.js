import { ValidationError } from '../core/errors.js';

export const DEFAULT_SCREENING_RULES = Object.freeze({
  minScore: 50,
  requiredSkills: [],
  bonusSkills: [],
});

export function validateScreeningRules(input) {
  const data = input && typeof input === 'object' ? input : {};
  const minScore = Number(data.minScore ?? DEFAULT_SCREENING_RULES.minScore);
  if (!Number.isFinite(minScore) || minScore < 0 || minScore > 100) {
    throw new ValidationError('Invalid minScore', { minScore: 'must be between 0 and 100' });
  }
  for (const field of ['requiredSkills', 'bonusSkills']) {
    if (data[field] !== undefined) {
      if (!Array.isArray(data[field]) || data[field].some((s) => typeof s !== 'string' || !s.trim())) {
        throw new ValidationError(`Invalid ${field}`, { [field]: 'must be an array of non-empty strings' });
      }
    }
  }
  return {
    minScore: Math.round(minScore * 100) / 100,
    requiredSkills: [...new Set((data.requiredSkills ?? []).map((s) => s.trim()))],
    bonusSkills: [...new Set((data.bonusSkills ?? []).map((s) => s.trim()))],
  };
}

export function createScreeningRulesService({ store }) {
  const rules = () => store.collection('screening_rules');
  return {
    getRules(jobId) {
      store.collection('jobs').get(jobId);
      return rules().findWhere((r) => r.jobId === jobId)[0]
        ?? { jobId, ...DEFAULT_SCREENING_RULES };
    },
    saveRules(jobId, input) {
      store.collection('jobs').get(jobId);
      const data = validateScreeningRules(input);
      const existing = rules().findWhere((r) => r.jobId === jobId)[0];
      if (existing) return rules().update(existing.id, data, existing.version);
      return rules().insert({ jobId, ...data });
    },
  };
}
