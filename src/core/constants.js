export const APP_NAME = 'HireSphere';
export const APP_VERSION = '0.1.0';

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
});

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  RECRUITER: 'recruiter',
  INTERVIEWER: 'interviewer',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
});

export const JOB_STATUSES = Object.freeze(['draft', 'published', 'closed', 'archived']);
export const APPLICATION_STATUSES = Object.freeze([
  'applied', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn',
]);
export const INTERVIEW_STATUSES = Object.freeze(['scheduled', 'completed', 'cancelled']);
export const EMPLOYEE_STATUSES = Object.freeze(['onboarding', 'active', 'on_leave', 'terminated']);
