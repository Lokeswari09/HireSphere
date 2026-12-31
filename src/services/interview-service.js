import { ValidationError } from '../core/errors.js';
import { validateInterviewInput } from '../domain/interview.js';

export function createInterviewService({ store }) {
  const repo = () => store.collection('interviews');

  function assertRefs(data) {
    store.collection('applications').get(data.applicationId);
    const interviewer = store.collection('users').find(data.interviewerId);
    if (!interviewer) throw new ValidationError('Interviewer does not exist', { interviewerId: 'unknown user' });
  }

  return {
    createInterview(input) {
      const data = validateInterviewInput(input);
      assertRefs(data);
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
