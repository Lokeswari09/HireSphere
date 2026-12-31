import { normalizeResumeText } from '../domain/resume-parser.js';

export function jaccardSimilarity(a = '', b = '') {
  const setA = new Set(normalizeResumeText(a).split(' ').filter(Boolean));
  const setB = new Set(normalizeResumeText(b).split(' ').filter(Boolean));
  if (setA.size === 0 && setB.size === 0) return 1;
  let intersection = 0;
  for (const token of setA) if (setB.has(token)) intersection += 1;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : Math.round((intersection / union) * 1000) / 1000;
}

export function createResumeDedupeService({ store }) {
  return {
    findDuplicates(candidateId, { threshold = 0.8 } = {}) {
      store.collection('candidates').get(candidateId);
      const limit = Number(threshold);
      if (!Number.isFinite(limit) || limit < 0 || limit > 1) {
        throw new Error('threshold must be between 0 and 1');
      }
      const own = store.collection('resumes')
        .findWhere((r) => r.candidateId === candidateId && r.text)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      if (!own) return [];
      return store.collection('resumes')
        .findWhere((r) => r.candidateId !== candidateId && r.text)
        .map((other) => ({
          candidateId: other.candidateId,
          resumeId: other.id,
          similarity: jaccardSimilarity(own.text, other.text),
        }))
        .filter((entry) => entry.similarity >= limit)
        .sort((a, b) => b.similarity - a.similarity);
    },
  };
}
