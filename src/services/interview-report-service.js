export function createInterviewReportService({ store }) {
  return {
    forJob(jobId) {
      store.collection('jobs').get(jobId);
      const applications = store.collection('applications').findWhere((a) => a.jobId === jobId);
      const appIds = new Set(applications.map((a) => a.id));
      const interviews = store.collection('interviews').findWhere((i) => appIds.has(i.applicationId));
      const feedbacks = store.collection('interview_feedback').findWhere((f) => appIds.has(f.applicationId));
      const byStatus = { scheduled: 0, completed: 0, cancelled: 0, no_show: 0 };
      for (const interview of interviews) byStatus[interview.status] = (byStatus[interview.status] ?? 0) + 1;
      const finished = interviews.filter((i) => i.status === 'completed').length;
      return {
        jobId,
        applications: applications.length,
        interviews: interviews.length,
        byStatus,
        feedbackCount: feedbacks.length,
        averageScore: feedbacks.length > 0
          ? Math.round((feedbacks.reduce((sum, f) => sum + f.average, 0) / feedbacks.length) * 100) / 100 : null,
        completionRate: interviews.length > 0 ? Math.round((finished / interviews.length) * 100) / 100 : 0,
      };
    },
  };
}
