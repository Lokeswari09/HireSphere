import { ValidationError } from '../core/errors.js';

export function createCandidateNotesService({ store }) {
  const candidates = () => store.collection('candidates');
  const notes = () => store.collection('candidate_notes');

  return {
    addNote({ candidateId, body, authorId }) {
      candidates().get(candidateId);
      if (typeof body !== 'string' || body.trim().length < 1 || body.trim().length > 2000) {
        throw new ValidationError('Invalid note', { body: 'must be 1-2000 characters' });
      }
      return notes().insert({
        candidateId,
        body: body.trim(),
        authorId: authorId ?? null,
      });
    },
    listNotes(candidateId) {
      candidates().get(candidateId);
      return notes().findWhere((note) => note.candidateId === candidateId);
    },
  };
}
