import { toIcs } from '../http/ics.js';

export function registerInterviewCalendarRoutes(app) {
  app.get('/api/interviews/calendar.ics', (ctx) => {
    let interviews = app.context.store.collection('interviews').list();
    if (ctx.query.interviewerId) interviews = interviews.filter((i) => i.interviewerId === ctx.query.interviewerId);
    const jobs = new Map(app.context.store.collection('jobs').list().map((j) => [j.id, j.title]));
    const events = interviews.map((interview) => {
      const application = app.context.store.collection('applications').find(interview.applicationId);
      return {
        ...interview,
        summary: `Interview: ${jobs.get(application?.jobId) ?? 'Role'}`,
      };
    });
    ctx.response = {
      status: 200,
      headers: {
        ...ctx.responseHeaders,
        'content-type': 'text/calendar; charset=utf-8',
        'content-disposition': 'attachment; filename="hiresphere-interviews.ics"',
      },
      body: toIcs(events),
    };
    return ctx.response;
  });
}
