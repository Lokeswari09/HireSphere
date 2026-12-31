import { ValidationError } from '../core/errors.js';
import { validateInterviewInput } from '../domain/interview.js';
import { assertInterviewTransition } from '../domain/interview-workflow.js';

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
    addPanelMember(id, userId) {
      const existing = repo().get(id);
      if (typeof userId !== 'string' || !userId) {
        throw new ValidationError('Invalid panel member', { userId: 'is required' });
      }
      if (!store.collection('users').find(userId)) {
        throw new ValidationError('Unknown panel member', { userId: 'unknown user' });
      }
      if ((existing.panel ?? []).includes(userId)) return existing;
      assertNoConflict({ ...existing, panel: [...(existing.panel ?? []), userId] }, id);
      return repo().update(id, { panel: [...(existing.panel ?? []), userId] }, existing.version);
    },
    removePanelMember(id, userId) {
      const existing = repo().get(id);
      const panel = (existing.panel ?? []).filter((member) => member !== userId);
      if (panel.length === 0) throw new ValidationError('Panel cannot be empty', { userId: 'at least one member required' });
      return repo().update(id, { panel }, existing.version);
    },
    reschedule(id, input) {
      const existing = repo().get(id);
      const version = Number(input?.version);
      if (!Number.isInteger(version)) {
        throw new ValidationError('version is required for rescheduling', { version: 'is required' });
      }
      const data = validateInterviewInput({
        ...existing,
        ...input,
        applicationId: existing.applicationId,
        interviewerId: existing.interviewerId,
      }, { partial: true });
      assertNoConflict({ ...existing, ...data }, id);
      const updated = repo().update(id, data, version);
      store.collection('interview_events').insert({
        interviewId: id,
        type: 'rescheduled',
        previousAt: existing.scheduledAt,
        scheduledAt: updated.scheduledAt,
      });
      return updated;
    },
    transitionInterview(id, next) {
      const existing = repo().get(id);
      assertInterviewTransition(existing.status, next);
      return repo().update(id, { status: next }, existing.version);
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
