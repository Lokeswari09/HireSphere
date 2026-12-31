export function createScreeningAuditService({ store }) {
  return {
    list(jobId = null) {
      let items = store.collection('screening_results').list();
      if (jobId) items = items.filter((r) => r.jobId === jobId);
      return items.map((result) => ({
        applicationId: result.applicationId,
        candidateId: result.candidateId,
        jobId: result.jobId,
        score: result.score,
        minScore: result.minScore,
        decision: result.decision,
        missingRequired: result.missingRequired,
        bonusHits: result.bonusHits,
        evaluatedAt: result.updatedAt,
        version: result.version,
      }));
    },
    summary(jobId = null) {
      const items = this.list(jobId);
      return {
        total: items.length,
        shortlisted: items.filter((i) => i.decision === 'shortlist').length,
        rejected: items.filter((i) => i.decision === 'reject').length,
        averageScore: items.length > 0
          ? Math.round((items.reduce((sum, i) => sum + i.score, 0) / items.length) * 100) / 100 : 0,
      };
    },
  };
}
