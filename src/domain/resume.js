import { ValidationError } from '../core/errors.js';

export const ALLOWED_RESUME_TYPES = Object.freeze([
  'text/plain', 'text/markdown', 'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function validateResumeInput(input) {
  const data = input && typeof input === 'object' ? input : {};
  if (typeof data.fileName !== 'string' || data.fileName.trim().length < 1 || data.fileName.trim().length > 200) {
    throw new ValidationError('Invalid resume file name', { fileName: 'must be 1-200 characters' });
  }
  if (!ALLOWED_RESUME_TYPES.includes(data.mimeType)) {
    throw new ValidationError('Unsupported resume type', { mimeType: `must be one of: ${ALLOWED_RESUME_TYPES.join(', ')}` });
  }
  const sizeBytes = Number(data.sizeBytes);
  if (!Number.isInteger(sizeBytes) || sizeBytes < 1 || sizeBytes > MAX_RESUME_BYTES) {
    throw new ValidationError('Invalid resume size', { sizeBytes: `must be between 1 and ${MAX_RESUME_BYTES}` });
  }
  let text = '';
  if (data.text !== undefined && data.text !== null) {
    if (typeof data.text !== 'string' || data.text.length > 100000) {
      throw new ValidationError('Invalid resume text', { text: 'must be a string up to 100000 characters' });
    }
    text = data.text;
  }
  return {
    fileName: data.fileName.trim(),
    mimeType: data.mimeType,
    sizeBytes,
    text,
  };
}
