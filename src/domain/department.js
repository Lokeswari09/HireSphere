import { ValidationError } from '../core/errors.js';

export function validateDepartmentInput(input, { partial = false } = {}) {
  const data = input && typeof input === 'object' ? input : {};
  const out = {};
  if (!partial || data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim().length < 2 || data.name.trim().length > 100) {
      throw new ValidationError('Invalid department name', { name: 'must be 2-100 characters' });
    }
    out.name = data.name.trim();
  }
  if (!partial || data.code !== undefined) {
    if (data.code !== undefined && data.code !== null && data.code !== '') {
      if (typeof data.code !== 'string' || !/^[A-Za-z0-9_-]{2,20}$/.test(data.code.trim())) {
        throw new ValidationError('Invalid department code', { code: 'must be 2-20 alphanumeric characters' });
      }
      out.code = data.code.trim().toUpperCase();
    }
  }
  if (data.description !== undefined) {
    if (typeof data.description !== 'string' || data.description.length > 1000) {
      throw new ValidationError('Invalid description', { description: 'must be at most 1000 characters' });
    }
    out.description = data.description.trim();
  }
  return out;
}
