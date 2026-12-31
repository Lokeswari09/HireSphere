export function createJobSearchService({ store }) {
  return {
    search(query = {}, { limit = 20 } = {}) {
      const term = String(query.q ?? '').trim().toLowerCase();
      const max = Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 100);
      const jobs = store.collection('jobs').list();
      if (!term) return jobs.slice(0, max).map((job) => ({ job, score: 0 }));
      const terms = term.split(/\s+/).filter(Boolean);
      return jobs.map((job) => {
        const title = String(job.title ?? '').toLowerCase();
        const description = String(job.description ?? '').toLowerCase();
        const skills = (job.skills ?? []).map((skill) => String(skill).toLowerCase());
        let score = 0;
        for (const word of terms) {
          if (title === word) score += 10;
          else if (title.includes(word)) score += 6;
          if (skills.some((skill) => skill === word)) score += 5;
          else if (skills.some((skill) => skill.includes(word))) score += 3;
          if (description.includes(word)) score += 1;
        }
        return { job, score };
      }).filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.job.title.localeCompare(b.job.title))
        .slice(0, max);
    },
  };
}
