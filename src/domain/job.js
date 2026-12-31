import { JOB_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const JOB_TRANSITIONS = Object.freeze({
  draft: ['published', 'archived'],
  published: ['closed', 'archived'],
  closed: ['archived'],
  archived: [],
});

export function slugify(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'job';
}

export function assertJobTransition(current, next) {
  if (!JOB_STATUSES.includes(next)) {
    throw new ValidationError('Invalid job status', { status: `must be one of: ${JOB_STATUSES.join(', ')}` });
  }
  if (!JOB_TRANSITIONS[current]?.includes(next)) {
    throw new ValidationError(`Cannot transition job from ${current} to ${next}`, { status: 'invalid transition' });
  }
}

export function validateJobInput(input, { partial = false } = {}) {
  const data = input && typeof input === 'object' ? input : {};
  const out = {};
  if (!partial || data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim().length < 3 || data.title.trim().length > 150) {
      throw new ValidationError('Invalid job title', { title: 'must be 3-150 characters' });
    }
    out.title = data.title.trim();
  }
  if (!partial || data.departmentId !== undefined) {
    if (typeof data.departmentId !== 'string' || !data.departmentId) {
      throw new ValidationError('Invalid department', { departmentId: 'is required' });
    }
    out.departmentId = data.departmentId;
  }
  for (const field of ['description', 'location', 'employmentType']) {
    if (data[field] !== undefined) {
      if (typeof data[field] !== 'string' || data[field].length > 4000) {
        throw new ValidationError(`Invalid ${field}`, { [field]: 'must be a string up to 4000 characters' });
      }
      out[field] = data[field].trim();
    }
  }
  if (data.skills !== undefined) {
    if (!Array.isArray(data.skills) || data.skills.some((s) => typeof s !== 'string')) {
      throw new ValidationError('Invalid skills', { skills: 'must be an array of strings' });
    }
    out.skills = [...new Set(data.skills.map((s) => s.trim()).filter(Boolean))];
  }
  for (const field of ['salaryMin', 'salaryMax']) {
    if (data[field] !== undefined && data[field] !== null) {
      const value = Number(data[field]);
      if (!Number.isFinite(value) || value < 0) {
        throw new ValidationError(`Invalid ${field}`, { [field]: 'must be a non-negative number' });
      }
      out[field] = value;
    }
  }
  if (out.salaryMin !== undefined && out.salaryMax !== undefined && out.salaryMin > out.salaryMax) {
    throw new ValidationError('Invalid salary range', { salaryMax: 'must be greater than or equal to salaryMin' });
  }
  if (data.headcount !== undefined && data.headcount !== null) {
    const headcount = Number(data.headcount);
    if (!Number.isInteger(headcount) || headcount < 1 || headcount > 1000) {
      throw new ValidationError('Invalid headcount', { headcount: 'must be an integer between 1 and 1000' });
    }
    out.headcount = headcount;
  }
  for (const field of ['opensAt', 'closesAt']) {
    if (data[field] !== undefined && data[field] !== null) {
      const time = Date.parse(data[field]);
      if (Number.isNaN(time)) throw new ValidationError(`Invalid ${field}`, { [field]: 'must be a valid ISO date' });
      out[field] = new Date(time).toISOString();
    }
  }
  if (out.opensAt && out.closesAt && Date.parse(out.closesAt) <= Date.parse(out.opensAt)) {
    throw new ValidationError('Invalid job schedule', { closesAt: 'must be after opensAt' });
  }
  return out;
}
