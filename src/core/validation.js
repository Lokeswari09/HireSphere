import { ValidationError } from './errors.js';

export class Validator {
  constructor(data = {}) {
    this.data = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    this.errors = {};
    this.result = {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      this.errors.body = 'must be an object';
    }
  }

  addError(field, message) {
    if (!this.errors[field]) this.errors[field] = message;
  }

  string(field, { required = true, min = 1, max = 500, trim = true } = {}) {
    const raw = this.data[field];
    if (raw === undefined || raw === null || raw === '') {
      if (required) this.addError(field, 'is required');
      return this;
    }
    if (typeof raw !== 'string') {
      this.addError(field, 'must be a string');
      return this;
    }
    const value = trim ? raw.trim() : raw;
    if (value.length < min) this.addError(field, `must be at least ${min} characters`);
    if (value.length > max) this.addError(field, `must be at most ${max} characters`);
    if (!this.errors[field]) this.result[field] = value;
    return this;
  }

  email(field, { required = true } = {}) {
    this.string(field, { required, max: 254 });
    if (this.result[field] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.result[field])) {
      this.addError(field, 'must be a valid email address');
    }
    return this;
  }

  enum(field, values, { required = true } = {}) {
    const raw = this.data[field];
    if (raw === undefined || raw === null || raw === '') {
      if (required) this.addError(field, 'is required');
      return this;
    }
    if (!values.includes(raw)) {
      this.addError(field, `must be one of: ${values.join(', ')}`);
      return this;
    }
    this.result[field] = raw;
    return this;
  }

  number(field, { required = true, min = -Infinity, max = Infinity, integer = false } = {}) {
    const raw = this.data[field];
    if (raw === undefined || raw === null || raw === '') {
      if (required) this.addError(field, 'is required');
      return this;
    }
    const value = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(value)) {
      this.addError(field, 'must be a number');
      return this;
    }
    if (integer && !Number.isInteger(value)) this.addError(field, 'must be an integer');
    if (value < min) this.addError(field, `must be at least ${min}`);
    if (value > max) this.addError(field, `must be at most ${max}`);
    if (!this.errors[field]) this.result[field] = value;
    return this;
  }

  date(field, { required = true } = {}) {
    this.string(field, { required });
    if (this.result[field]) {
      const time = Date.parse(this.result[field]);
      if (Number.isNaN(time)) this.addError(field, 'must be a valid ISO date');
      else this.result[field] = new Date(time).toISOString();
    }
    return this;
  }

  array(field, { required = true } = {}) {
    const raw = this.data[field];
    if (raw === undefined) {
      if (required) this.addError(field, 'is required');
      return this;
    }
    if (!Array.isArray(raw)) {
      this.addError(field, 'must be an array');
      return this;
    }
    this.result[field] = raw;
    return this;
  }

  done(message = 'Validation failed') {
    if (Object.keys(this.errors).length > 0) {
      throw new ValidationError(message, { ...this.errors });
    }
    return this.result;
  }
}

export function validateObject(body, configure) {
  return configure(new Validator(body)).done();
}
