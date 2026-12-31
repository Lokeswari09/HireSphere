import { ConflictError, ValidationError } from '../core/errors.js';

const RUBRIC = ['technical', 'communication', 'problemSolving'];

export function validateFeedback(input) {
  const data = input && typeof input === 'object' ? input : {};
  const scores = {};
  for (const key of RUBRIC) {
    const value = Number(data[key]);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new ValidationError(`Invalid ${key} rating`, { [key]: 'must be an integer between 1 and 5' });
    }
    scores[key] = value;
  }
  if (typeof data.comment !== 'string' || data.comment.trim().length < 2 || data.comment.trim().length > 3000) {
    throw new ValidationError('Invalid feedback comment', { comment: 'must be 2-3000 characters' });
  }
  const average = Math.round(((scores.technical + scores.communication + scores.problemSolving) / 3) * 100) / 100;
  return { ...scores, average, comment: data.comment.trim() };
}

export function createInterviewFeedbackService({ store }) {
  const feedbacks = () => store.collection('interview_feedback');
  return {
    submit(interviewId, input) {
      const interview = store.collection('interviews').get(interviewId);
      if (interview.status !== 'completed') {
        throw new ValidationError('Feedback requires a completed interview', { status: 'interview must be completed' });
      }
      const data = validateFeedback(input);
      if (feedbacks().findWhere((f) => f.interviewId === interviewId).length > 0) {
        throw new ConflictError('Feedback already submitted for this interview');
      }
      return feedbacks().insert({ interviewId, applicationId: interview.applicationId, ...data });
    },
    getForInterview(interviewId) {
      store.collection('interviews').get(interviewId);
      return feedbacks().findWhere((f) => f.interviewId === interviewId)[0] ?? null;
    },
  };
}
