import { EMPLOYEE_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export const EMPLOYMENT_TYPES = Object.freeze(['full_time', 'part_time', 'contract', 'intern']);

export function validateEmployeeInput(input, { partial = false } = {}) {
  const data = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const errors = {};
  const out = {};

  const requireField = (field, validator) => {
    if (partial && data[field] === undefined) return;
    const value = data[field];
    if (value === undefined || value === null || value === '') {
      errors[field] = 'is required';
      return;
    }
    validator(field, value);
  };

  requireField('fullName', (field, value) => {
    if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > 120) {
      errors[field] = 'must be 2-120 characters';
    } else out[field] = value.trim();
  });
  requireField('email', (field, value) => {
    if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      errors[field] = 'must be a valid email address';
    } else out[field] = value.trim().toLowerCase();
  });
  requireField('departmentId', (field, value) => {
    if (typeof value !== 'string' || !value.trim()) errors[field] = 'must be a non-empty string';
    else out[field] = value.trim();
  });
  requireField('jobTitle', (field, value) => {
    if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > 120) {
      errors[field] = 'must be 2-120 characters';
    } else out[field] = value.trim();
  });
  requireField('startDate', (field, value) => {
    const time = Date.parse(value);
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(time)) {
      errors[field] = 'must be a valid YYYY-MM-DD date';
    } else out[field] = value;
  });
  if (data.employmentType !== undefined) {
    if (!EMPLOYMENT_TYPES.includes(data.employmentType)) {
      errors.employmentType = `must be one of: ${EMPLOYMENT_TYPES.join(', ')}`;
    } else out.employmentType = data.employmentType;
  } else if (!partial) {
    out.employmentType = 'full_time';
  }
  if (data.status !== undefined) {
    if (!EMPLOYEE_STATUSES.includes(data.status)) {
      errors.status = `must be one of: ${EMPLOYEE_STATUSES.join(', ')}`;
    } else out.status = data.status;
  } else if (!partial) {
    out.status = 'active';
  }
  if (data.managerId !== undefined && data.managerId !== null) {
    if (typeof data.managerId !== 'string' || !data.managerId.trim()) errors.managerId = 'must be a non-empty string';
    else out.managerId = data.managerId.trim();
  }
  if (Object.keys(errors).length > 0) throw new ValidationError('Invalid employee', { ...errors });
  return out;
}
