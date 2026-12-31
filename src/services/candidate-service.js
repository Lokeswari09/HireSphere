import { ConflictError, ValidationError } from '../core/errors.js';
import { validateCandidateInput } from '../domain/candidate.js';

export function createCandidateService({ store }) {
  const repo = () => store.collection('candidates');

  function assertUniqueEmail(email, excludeId = null) {
    if (repo().findWhere((c) => c.email === email && c.id !== excludeId).length > 0) {
      throw new ConflictError('Candidate email already exists', { email });
    }
  }

  return {
    createCandidate(input) {
      const data = validateCandidateInput(input);
      assertUniqueEmail(data.email);
      return repo().insert({
        ...data,
        source: data.source ?? 'direct',
        tags: [],
        anonymized: false,
      });
    },
    getCandidate(id) {
      return repo().get(id);
    },
    listCandidates() {
      return repo().list();
    },
    updateCandidate(id, input) {
      const existing = repo().get(id);
      if (typeof input?.version !== 'number') {
        throw new ValidationError('version is required for updates', { version: 'is required' });
      }
      const data = validateCandidateInput(input, { partial: true });
      if (data.email) assertUniqueEmail(data.email, id);
      return repo().update(id, data, input.version);
    },
    removeCandidate(id) {
      return repo().remove(id);
    },
  };
}
