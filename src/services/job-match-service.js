import { extractSkills, findSkill } from '../domain/skills.js';
import { normalizeResumeText } from '../domain/resume-parser.js';

export function scoreJobMatch(job, resumeText = '') {
  const normalized = normalizeResumeText(resumeText);
  const resumeSkills = new Set(extractSkills(resumeText));
  const required = (job.skills ?? []).map((s) => findSkill(s)?.name ?? s);
  const matchedSkills = required.filter((s) => resumeSkills.has(findSkill(s)?.name ?? s));
  const missingSkills = required.filter((s) => !matchedSkills.includes(s));
  const extraSkills = [...resumeSkills].filter((s) => !required.includes(s));
  const skillCoverage = required.length > 0 ? matchedSkills.length / required.length : 0;
  const titleWords = normalizeResumeText(job.title ?? '').split(' ').filter((w) => w.length > 2);
  const titleHits = titleWords.filter((w) => normalized.includes(w)).length;
  const titleScore = titleWords.length > 0 ? titleHits / titleWords.length : 0;
  const score = Math.round((skillCoverage * 70 + titleScore * 30) * 100) / 100;
  return {
    jobId: job.id,
    score,
    skillCoverage: Math.round(skillCoverage * 100) / 100,
    titleScore: Math.round(titleScore * 100) / 100,
    matchedSkills,
    missingSkills,
    extraSkills,
  };
}

export function createJobMatchService({ store }) {
  const resumes = () => store.collection('resumes');
  return {
    matchCandidate(jobId, candidateId) {
      const job = store.collection('jobs').get(jobId);
      store.collection('candidates').get(candidateId);
      const items = resumes().findWhere((r) => r.candidateId === candidateId && r.text);
      const text = items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]?.text ?? '';
      return scoreJobMatch(job, text);
    },
  };
}
