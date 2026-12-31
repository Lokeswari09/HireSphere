import { requireRoles } from '../http/middleware/rbac.js';

export function createCandidatePrivacyService({ store }) {
  return {
    exportCandidate(id) {
      const candidate = store.collection('candidates').get(id);
      return {
        exportedAt: new Date().toISOString(),
        candidate,
        notes: store.collection('candidate_notes').findWhere((n) => n.candidateId === id),
        resumes: store.collection('resumes').findWhere((r) => r.candidateId === id),
        applications: store.collection('applications').findWhere((a) => a.candidateId === id),
      };
    },
    anonymizeCandidate(id) {
      const candidate = store.collection('candidates').get(id);
      const updated = store.collection('candidates').update(id, {
        fullName: 'Anonymous Candidate',
        email: `anonymized-${id}@redacted.invalid`,
        phone: null,
        location: null,
        headline: null,
        tags: [],
        anonymized: true,
      }, candidate.version);
      for (const name of ['candidate_notes', 'resumes']) {
        for (const item of store.collection(name).findWhere((x) => x.candidateId === id)) {
          store.collection(name).remove(item.id);
        }
      }
      return updated;
    },
  };
}

export const PRIVACY_ROLES = [requireRoles('admin')];
