import { APPLICATION_STATUSES } from '../core/constants.js';
import { toCsv } from '../http/csv.js';

const CSV_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'candidateId', label: 'Candidate ID' },
  { key: 'jobId', label: 'Job ID' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Applied At' },
];

export function createPipelineService({ store }) {
  return {
    summary(jobId = null) {
      const jobs = store.collection('jobs').list();
      const applications = store.collection('applications').findWhere((a) => !jobId || a.jobId === jobId);
      const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
      for (const app of applications) byStatus[app.status] = (byStatus[app.status] ?? 0) + 1;
      return {
        jobId: jobId ?? null,
        jobs: jobId ? jobs.filter((j) => j.id === jobId) : jobs,
        total: applications.length,
        byStatus,
        conversionRate: applications.length > 0
          ? Number(((byStatus.hired / applications.length) * 100).toFixed(2)) : 0,
      };
    },
    exportCsv(query = {}) {
      let items = store.collection('applications').list();
      if (query.jobId) items = items.filter((a) => a.jobId === query.jobId);
      if (query.status) items = items.filter((a) => a.status === query.status);
      return toCsv(items, CSV_COLUMNS);
    },
  };
}
