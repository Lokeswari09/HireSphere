import { JOB_STATUSES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';
import { validateJobInput } from '../domain/job.js';

export function createJobService({ store }) {
  const repo = () => store.collection('jobs');

  function assertDepartment(departmentId) {
    if (!store.collection('departments').find(departmentId)) {
      throw new ValidationError('Department does not exist', { departmentId: 'unknown department' });
    }
  }

  return {
    createJob(input) {
      const data = validateJobInput(input);
      assertDepartment(data.departmentId);
      return repo().insert({
        ...data,
        description: data.description ?? '',
        location: data.location ?? 'Remote',
        employmentType: data.employmentType ?? 'full-time',
        skills: data.skills ?? [],
        status: 'draft',
        postedAt: null,
        closedAt: null,
      }, 'job');
    },
    getJob(id) {
      return repo().get(id);
    },
    listJobs() {
      return repo().list();
    },
    updateJob(id, input) {
      const existing = repo().get(id);
      if (typeof input?.version !== 'number') {
        throw new ValidationError('version is required for updates', { version: 'is required' });
      }
      const data = validateJobInput(input, { partial: true });
      if (data.departmentId) assertDepartment(data.departmentId);
      if (data.status && !JOB_STATUSES.includes(data.status)) {
        throw new ValidationError('Invalid job status', { status: `must be one of: ${JOB_STATUSES.join(', ')}` });
      }
      return repo().update(id, data, input.version);
    },
  };
}
