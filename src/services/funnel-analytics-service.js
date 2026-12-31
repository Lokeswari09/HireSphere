import { APPLICATION_STATUSES } from '../core/constants.js';

const FUNNEL_STAGES = ['applied', 'screening', 'interview', 'offer', 'hired'];

export function computeFunnel(applications) {
  const reached = Object.fromEntries(FUNNEL_STAGES.map((stage) => [stage, 0]));
  const current = Object.fromEntries(APPLICATION_STATUSES.map((stage) => [stage, 0]));
  for (const app of applications) {
    if (current[app.status] !== undefined) current[app.status] += 1;
    const events = app.events ?? [];
    const visited = new Set(['applied', app.status]);
    for (const event of events) if (event.toStatus) visited.add(event.toStatus);
    for (const stage of FUNNEL_STAGES) if (visited.has(stage)) reached[stage] += 1;
  }
  const stepConversion = {};
  for (let i = 1; i < FUNNEL_STAGES.length; i += 1) {
    const from = FUNNEL_STAGES[i - 1];
    const to = FUNNEL_STAGES[i];
    stepConversion[`${from}_to_${to}`] = reached[from] > 0
      ? Math.round((reached[to] / reached[from]) * 10000) / 100 : 0;
  }
  return {
    total: applications.length,
    reached,
    current,
    stepConversion,
    hireRate: applications.length > 0
      ? Math.round((reached.hired / applications.length) * 10000) / 100 : 0,
  };
}

export function createFunnelAnalyticsService({ store }) {
  return {
    get(jobId = null) {
      if (jobId) store.collection('jobs').get(jobId);
      const apps = store.collection('applications').findWhere((a) => !jobId || a.jobId === jobId);
      const events = store.collection('application_events').list();
      const withEvents = apps.map((app) => ({
        ...app,
        events: events.filter((e) => e.applicationId === app.id),
      }));
      return { jobId: jobId ?? null, ...computeFunnel(withEvents) };
    },
  };
}
