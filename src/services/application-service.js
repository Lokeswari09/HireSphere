import { ConflictError, ValidationError } from '../core/errors.js';
import { validateApplicationInput } from '../domain/application.js';
import { filterBy, matchesText, paginate, sortBy } from '../core/query.js';
import { assertApplicationTransition } from '../domain/application-workflow.js';

export function createApplicationService({ store }) {
  const repo = () => store.collection('applications');

  return {
    createApplication(input) {
      const data = validateApplicationInput(input);
      store.collection('candidates').get(data.candidateId);
      const job = store.collection('jobs').get(data.jobId);
      if (job.status !== 'published') {
        throw new ValidationError('Job is not accepting applications', { jobId: 'job must be published' });
      }
      if (repo().findWhere((a) => a.candidateId === data.candidateId && a.jobId === data.jobId).length > 0) {
        throw new ConflictError('Candidate already applied to this job', { candidateId: data.candidateId, jobId: data.jobId });
      }
      return repo().insert({ ...data, status: 'applied' });
    },
    getApplication(id) {
      return repo().get(id);
    },
    listApplications(query = {}) {
      let items = repo().list();
      items = filterBy(items, { status: query.status, jobId: query.jobId, candidateId: query.candidateId });
      if (query.q) items = items.filter((a) => matchesText(a, ['coverLetter', 'status'], query.q));
      items = sortBy(items, query.sort ?? 'createdAt', query.order);
      return paginate(items, query);
    },
    transitionApplication(id, next, { note = '', actorId = null } = {}) {
      const existing = repo().get(id);
      assertApplicationTransition(existing.status, next);
      const updated = repo().update(id, { status: next }, existing.version);
      store.collection('application_events').insert({
        applicationId: id,
        fromStatus: existing.status,
        toStatus: next,
        note: typeof note === 'string' ? note.slice(0, 1000) : '',
        actorId,
      });
      return updated;
    },
    listEvents(id) {
      repo().get(id);
      return store.collection('application_events').findWhere((e) => e.applicationId === id);
    },
    bulkTransition(ids, next, options = {}) {
      if (!Array.isArray(ids) || ids.length === 0 || ids.length > 100) {
        throw new ValidationError('Invalid application ids', { ids: 'must be an array of 1-100 ids' });
      }
      return ids.map((id) => {
        try {
          return { id, status: 'ok', application: this.transitionApplication(id, next, options) };
        } catch (error) {
          return { id, status: 'failed', code: error.code ?? 'ERROR', message: error.message };
        }
      });
    },
  };
}
