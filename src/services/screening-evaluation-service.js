import { scoreJobMatch } from './job-match-service.js';
import { extractSkills } from '../domain/skills.js';

export function evaluateApplication({ store }, applicationId, { minScoreOverride = null } = {}) {
  const app = store.collection('applications').get(applicationId);
  const job = store.collection('jobs').get(app.jobId);
  const rule = store.collection('screening_rules').findWhere((r) => r.jobId === job.id)[0];
  const minScore = minScoreOverride ?? rule?.minScore ?? 50;
  const resume = store.collection('resumes')
    .findWhere((r) => r.candidateId === app.candidateId && r.text)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const text = resume?.text ?? '';
  const match = scoreJobMatch(job, text);
  const resumeSkills = new Set(extractSkills(text));
  const required = rule?.requiredSkills ?? [];
  const missingRequired = required.filter((s) => !resumeSkills.has(s));
  const bonusHits = (rule?.bonusSkills ?? []).filter((s) => resumeSkills.has(s));
  const adjustedScore = Math.min(100, Math.round((match.score + bonusHits.length * 3) * 100) / 100);
  const decision = missingRequired.length > 0 || adjustedScore < minScore ? 'reject' : 'shortlist';
  const result = {
    applicationId,
    candidateId: app.candidateId,
    jobId: job.id,
    score: adjustedScore,
    minScore,
    decision,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
    missingRequired,
    bonusHits,
    resumeId: resume?.id ?? null,
  };
  const existing = store.collection('screening_results').findWhere((r) => r.applicationId === applicationId)[0];
  if (existing) return store.collection('screening_results').update(existing.id, result, existing.version);
  return store.collection('screening_results').insert(result);
}

export function createScreeningEvaluationService(deps) {
  return {
    evaluate(applicationId, options = {}) {
      return evaluateApplication(deps, applicationId, options);
    },
    getResult(applicationId) {
      storeGet(deps.store, 'applications', applicationId);
      return deps.store.collection('screening_results')
        .findWhere((r) => r.applicationId === applicationId)[0] ?? null;
    },
    evaluateJob(jobId, options = {}) {
      deps.store.collection('jobs').get(jobId);
      const applications = deps.store.collection('applications').findWhere((a) => a.jobId === jobId);
      const before = new Map(applications.map((a) => {
        const existing = deps.store.collection('screening_results').findWhere((r) => r.applicationId === a.id)[0];
        return [a.id, existing?.decision ?? null];
      }));
      const items = applications.map((a) => this.evaluate(a.id, options));
      const changed = items.filter((i) => before.get(i.applicationId) !== null && before.get(i.applicationId) !== i.decision).length;
      return {
        jobId,
        evaluated: items.length,
        shortlisted: items.filter((i) => i.decision === 'shortlist').length,
        rejected: items.filter((i) => i.decision === 'reject').length,
        changedDecisions: changed,
        items,
      };
    },
  };
}

function storeGet(store, name, id) {
  return store.collection(name).get(id);
}
