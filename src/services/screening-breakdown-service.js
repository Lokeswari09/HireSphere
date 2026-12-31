import { normalizeResumeText } from '../domain/resume-parser.js';

export function buildBreakdown(result, resumeText = '') {
  const normalized = normalizeResumeText(resumeText);
  const snippets = [];
  for (const skill of result.matchedSkills ?? []) {
    const idx = normalized.indexOf(skill.toLowerCase());
    if (idx >= 0) {
      snippets.push({
        skill,
        excerpt: normalized.slice(Math.max(0, idx - 35), Math.min(normalized.length, idx + skill.length + 35)),
      });
    }
  }
  return {
    applicationId: result.applicationId,
    score: result.score,
    matched: result.matchedSkills ?? [],
    missing: result.missingSkills ?? [],
    missingRequired: result.missingRequired ?? [],
    bonusHits: result.bonusHits ?? [],
    evidence: snippets,
  };
}

export function createScreeningBreakdownService({ store }) {
  return {
    getBreakdown(applicationId) {
      const result = store.collection('screening_results').findWhere((r) => r.applicationId === applicationId)[0];
      if (!result) return null;
      const application = store.collection('applications').get(applicationId);
      const resume = store.collection('resumes').findWhere((r) => r.id === result.resumeId)[0];
      return buildBreakdown(result, resume?.text ?? '');
    },
  };
}
