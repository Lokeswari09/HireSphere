import { JOB_STATUSES } from '../core/constants.js';
import { ConflictError, ValidationError } from '../core/errors.js';
import { assertJobTransition, slugify, validateJobInput } from '../domain/job.js';
import { filterBy, matchesText, paginate, sortBy } from '../core/query.js';

export function createJobService({ store, clock }) {
  const repo = () => store.collection('jobs');
  const now = () => (clock ? clock.iso() : new Date().toISOString());

  function assertDepartment(departmentId) {
    if (!store.collection('departments').find(departmentId)) {
      throw new ValidationError('Department does not exist', { departmentId: 'unknown department' });
    }
  }

  function checkRanges(record) {
    if (record.salaryMin !== undefined && record.salaryMax !== undefined && record.salaryMin > record.salaryMax) {
      throw new ValidationError('Invalid salary range', { salaryMax: 'must be >= salaryMin' });
    }
    if (record.opensAt && record.closesAt && Date.parse(record.closesAt) <= Date.parse(record.opensAt)) {
      throw new ValidationError('Invalid job schedule', { closesAt: 'must be after opensAt' });
    }
  }

  function uniqueSlug(title, excludeId = null) {
    const base = slugify(title);
    let candidate = base;
    let suffix = 2;
    while (repo().findWhere((job) => job.slug === candidate && job.id !== excludeId).length > 0) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  function transition(id, next, fields = {}) {
    const existing = repo().get(id);
    assertJobTransition(existing.status, next);
    return repo().update(id, { ...fields, status: next }, existing.version);
  }

  return {
    createJob(input) {
      const data = validateJobInput(input);
      assertDepartment(data.departmentId);
      const record = {
        ...data,
        slug: uniqueSlug(data.title),
        description: data.description ?? '',
        location: data.location ?? 'Remote',
        employmentType: data.employmentType ?? 'full-time',
        skills: data.skills ?? [],
        headcount: data.headcount ?? 1,
        salaryMin: data.salaryMin ?? null,
        salaryMax: data.salaryMax ?? null,
        opensAt: data.opensAt ?? null,
        closesAt: data.closesAt ?? null,
        status: 'draft',
        postedAt: null,
        closedAt: null,
      };
      checkRanges(record);
      return repo().insert(record);
    },
    getJob(id) {
      return repo().get(id);
    },
    getBySlug(slug) {
      return repo().findWhere((job) => job.slug === slug)[0] ?? null;
    },
    listJobs(query = {}) {
      let items = repo().list();
      items = filterBy(items, {
        status: query.status,
        departmentId: query.departmentId,
        employmentType: query.employmentType,
        location: query.location,
      });
      if (query.q) items = items.filter((job) => matchesText(job, ['title', 'description', 'location', 'skills'], query.q));
      items = sortBy(items, query.sort ?? 'createdAt', query.order);
      return paginate(items, query);
    },
    publishJob(id) {
      return transition(id, 'published', { postedAt: now() });
    },
    closeJob(id) {
      return transition(id, 'closed', { closedAt: now() });
    },
    updateJob(id, input, expectedVersion = null) {
      const existing = repo().get(id);
      const version = Number(input?.version ?? expectedVersion);
      if (!Number.isInteger(version)) {
        throw new ValidationError('version is required for updates', { version: 'is required' });
      }
      const data = validateJobInput(input, { partial: true });
      if (data.departmentId) assertDepartment(data.departmentId);
      if (data.status) assertJobTransition(existing.status, data.status);
      checkRanges({ ...existing, ...data });
      if (data.title && data.title !== existing.title) data.slug = uniqueSlug(data.title, id);
      return repo().update(id, data, version);
    },
    archiveJob(id, expectedVersion = null) {
      const existing = repo().get(id);
      if (expectedVersion !== null && existing.version !== Number(expectedVersion)) {
        throw new ConflictError('Job was modified concurrently', { currentVersion: existing.version });
      }
      assertJobTransition(existing.status, 'archived');
      return repo().update(id, { status: 'archived' }, existing.version);
    },
  };
}
