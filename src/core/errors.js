import { HTTP_STATUS } from './constants.js';

export class AppError extends Error {
  constructor(message, { status = HTTP_STATUS.INTERNAL_SERVER_ERROR, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', fieldErrors = {}) {
    super(message, { status: HTTP_STATUS.BAD_REQUEST, code: 'VALIDATION_ERROR', details: { fieldErrors } });
    this.fieldErrors = fieldErrors;
  }
}

export class NotFoundError extends AppError {
  constructor(resource, id) {
    super(`${resource} not found: ${id}`, { status: HTTP_STATUS.NOT_FOUND, code: 'NOT_FOUND' });
  }
}

export class ConflictError extends AppError {
  constructor(message, details) {
    super(message, { status: HTTP_STATUS.CONFLICT, code: 'CONFLICT', details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, { status: HTTP_STATUS.UNAUTHORIZED, code: 'UNAUTHORIZED' });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, { status: HTTP_STATUS.FORBIDDEN, code: 'FORBIDDEN' });
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfterSeconds = 60) {
    super('Too many requests', {
      status: HTTP_STATUS.TOO_MANY_REQUESTS,
      code: 'RATE_LIMITED',
      details: { retryAfterSeconds },
    });
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function toErrorEnvelope(error, requestId = null) {
  const known = error instanceof AppError;
  return {
    status: known ? error.status : HTTP_STATUS.INTERNAL_SERVER_ERROR,
    body: {
      error: {
        code: known ? error.code : 'INTERNAL_ERROR',
        message: known ? error.message : 'An unexpected error occurred',
        ...(known && error.details ? { details: error.details } : {}),
        ...(requestId ? { requestId } : {}),
      },
    },
  };
}
