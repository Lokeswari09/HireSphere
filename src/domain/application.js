import { ValidationError } from '../core/errors.js';

export function validateApplicationInput(input) {
  const data = input && typeof input === 'object' ? input : {};
  if (typeof data.candidateId !== 'string' || !data.candidateId) {
    throw new ValidationError('Invalid application', { candidateId: 'is required' });
  }
  if (typeof data.jobId !== 'string' || !data.jobId) {
    throw new ValidationError('Invalid application', { jobId: 'is required' });
  }
  if (data.coverLetter !== undefined && data.coverLetter !== null) {
    if (typeof data.coverLetter !== 'string' || data.coverLetter.length > 10000) {
      throw new ValidationError('Invalid cover letter', { coverLetter: 'must be a string up to 10000 characters' });
    }
    return { candidateId: data.candidateId, jobId: data.jobId, coverLetter: data.coverLetter.trim() };
  }
  return { candidateId: data.candidateId, jobId: data.jobId, coverLetter: '' };
}
