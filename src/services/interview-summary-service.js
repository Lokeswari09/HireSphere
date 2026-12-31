export function createInterviewSummaryService({ store }) {
  return {
    forApplication(applicationId) {
      store.collection('applications').get(applicationId);
      const interviews = store.collection('interviews').findWhere((i) => i.applicationId === applicationId);
      const feedbacks = store.collection('interview_feedback').findWhere((f) => f.applicationId === applicationId);
      const average = feedbacks.length > 0
        ? Math.round((feedbacks.reduce((sum, f) => sum + f.average, 0) / feedbacks.length) * 100) / 100
        : null;
      return {
        applicationId,
        interviews: interviews.length,
        completed: interviews.filter((i) => i.status === 'completed').length,
        cancelled: interviews.filter((i) => i.status === 'cancelled').length,
        feedbackCount: feedbacks.length,
        averageScore: average,
        recommendation: average === null ? 'pending' : (average >= 4 ? 'strong_hire' : (average >= 3 ? 'hire' : 'no_hire')),
      };
    },
  };
}
