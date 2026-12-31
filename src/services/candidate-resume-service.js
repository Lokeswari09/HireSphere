import { ValidationError } from '../core/errors.js';
import { validateResumeInput } from '../domain/resume.js';

export function createCandidateResumeService({ store }) {
  const candidates = () => store.collection('candidates');
  const resumes = () => store.collection('resumes');

  return {
    addResume(candidateId, input) {
      candidates().get(candidateId);
      const data = validateResumeInput(input);
      return resumes().insert({ candidateId, ...data });
    },
    listResumes(candidateId) {
      candidates().get(candidateId);
      return resumes().findWhere((resume) => resume.candidateId === candidateId);
    },
    getLatestText(candidateId) {
      const items = resumes().findWhere((r) => r.candidateId === candidateId && r.text);
      if (items.length === 0) throw new ValidationError('Candidate has no resume text', { candidateId: 'resume text missing' });
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].text;
    },
  };
}
