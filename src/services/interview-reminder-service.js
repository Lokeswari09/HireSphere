import { ValidationError } from '../core/errors.js';

export function createInterviewReminderService({ store, clock }) {
  const nowMs = () => (clock ? Date.parse(clock.iso()) : Date.now());
  return {
    upcoming({ withinMinutes = 1440, interviewerId = null } = {}) {
      const window = Number(withinMinutes);
      if (!Number.isFinite(window) || window < 1 || window > 43200) {
        throw new ValidationError('Invalid window', { withinMinutes: 'must be between 1 and 43200' });
      }
      const now = nowMs();
      const limit = now + window * 60000;
      let items = store.collection('interviews')
        .findWhere((i) => i.status === 'scheduled' && Date.parse(i.scheduledAt) >= now && Date.parse(i.scheduledAt) <= limit)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
      if (interviewerId) items = items.filter((i) => i.interviewerId === interviewerId || (i.panel ?? []).includes(interviewerId));
      return items;
    },
    recordReminder(interviewId, channel = 'email') {
      const interview = store.collection('interviews').get(interviewId);
      if (!['email', 'sms', 'calendar'].includes(channel)) {
        throw new ValidationError('Invalid channel', { channel: 'must be email, sms, or calendar' });
      }
      return store.collection('interview_reminders').insert({ interviewId, channel, sentAt: new Date(nowMs()).toISOString() });
    },
    listReminders(interviewId) {
      store.collection('interviews').get(interviewId);
      return store.collection('interview_reminders').findWhere((r) => r.interviewId === interviewId);
    },
  };
}
