import { ConflictError, ValidationError } from '../core/errors.js';
import { validateCandidateInput } from '../domain/candidate.js';
import { filterBy, matchesText, paginate, sortBy } from '../core/query.js';

export function createCandidateService({ store }) {
  const repo = () => store.collection('candidates');

  function assertUniqueEmail(email, excludeId = null) {
    if (repo().findWhere((c) => c.email === email && c.id !== excludeId).length > 0) {
      throw new ConflictError('Candidate email already exists', { email });
    }
  }

  return {
    createCandidate(input) {
      const data = validateCandidateInput(input);
      assertUniqueEmail(data.email);
      return repo().insert({
        ...data,
        source: data.source ?? 'direct',
        tags: [],
        anonymized: false,
      });
    },
    getCandidate(id) {
      return repo().get(id);
    },
    listCandidates(query = {}) {
      let items = repo().list();
      items = filterBy(items, { source: query.source });
      if (query.tag) items = items.filter((c) => (c.tags ?? []).includes(query.tag.toLowerCase()));
      if (query.q) items = items.filter((c) => matchesText(c, ['fullName', 'email', 'location', 'headline', 'tags'], query.q));
      items = sortBy(items, query.sort ?? 'createdAt', query.order);
      return paginate(items, query);
    },
    updateCandidate(id, input) {
      const existing = repo().get(id);
      if (typeof input?.version !== 'number') {
        throw new ValidationError('version is required for updates', { version: 'is required' });
      }
      const data = validateCandidateInput(input, { partial: true });
      if (data.email) assertUniqueEmail(data.email, id);
      return repo().update(id, data, input.version);
    },
    addTags(id, tags) {
      const existing = repo().get(id);
      if (!Array.isArray(tags) || tags.length === 0 || tags.some((t) => typeof t !== 'string' || !t.trim())) {
        throw new ValidationError('Invalid tags', { tags: 'must be a non-empty array of strings' });
      }
      const clean = tags.map((t) => t.trim().toLowerCase());
      if (clean.some((t) => t.length > 40)) {
        throw new ValidationError('Invalid tags', { tags: 'each tag must be at most 40 characters' });
      }
      const merged = [...new Set([...(existing.tags ?? []), ...clean])].slice(0, 20);
      return repo().update(id, { tags: merged }, existing.version);
    },
    removeTag(id, tag) {
      const existing = repo().get(id);
      const target = String(tag).trim().toLowerCase();
      const tags = (existing.tags ?? []).filter((t) => t !== target);
      return repo().update(id, { tags }, existing.version);
    },
    removeCandidate(id) {
      return repo().remove(id);
    },
  };
}
