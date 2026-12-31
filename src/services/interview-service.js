import { ValidationError } from '../core/errors.js';
import { validateInterviewInput } from '../domain/interview.js';

export function createInterviewService({ store }) {
  const repo = () => store.collection('interviews');

  function assertRefs(data) {
    store.collection('applications').get(data.applicationId);
    const interviewer = store.collection('users').find(data.interviewerId);
    if (!interviewer) throw new ValidationError('Interviewer does not exist', { interviewerId: 'unknown user' });
  }

  function assertNoConflict(data, excludeId = null) {
    const start = Date.parse(data.scheduledAt);
    const end = start + (data.durationMinutes ?? 60) * 60000;
    const conflicts = repo().findWhere((item) => {
      if (item.id === excludeId || item.status === 'cancelled') return false;
      const otherStart = Date.parse(item.scheduledAt);
      const otherEnd = otherStart + item.durationMinutes * 60000;
      const overlaps = start < otherEnd && otherStart < end;
      if (!overlaps) return false;
      return item.interviewerId === data.interviewerId
        || (data.panel ?? []).includes(item.interviewerId)
        || (item.panel ?? []).includes(data.interviewerId)
        || item.applicationId === data.applicationId;
    });
    if (conflicts.length > 0) {
      throw new ValidationError('Interview time conflicts with an existing interview', {
        scheduledAt: 'overlaps with another interview',
        conflictIds: conflicts.map((c) => c.id),
      });
    }
  }

  return {
    createInterview(input) {
      const data = validateInterviewInput(input);
      assertRefs(data);
      assertNoConflict(data);
      return repo().insert({
        ...data,
        type: data.type ?? 'video',
        location: data.location ?? '',
        status: 'scheduled',
        panel: [data.interviewerId],
      });
    },
    getInterview(id) {
      return repo().get(id);
    },
    listInterviews(query = {}) {
      let items = repo().list();
      if (query.applicationId) items = items.filter((i) => i.applicationId === query.applicationId);
      if (query.interviewerId) items = items.filter((i) => i.interviewerId === query.interviewerId);
      if (query.status) items = items.filter((i) => i.status === query.status);
      return { items: items.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)) };
    },
  };
}
