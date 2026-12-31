import { normalizeResumeText } from './resume-parser.js';

export const SKILL_CATALOG = Object.freeze([
  { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
  { name: 'TypeScript', aliases: ['typescript', 'ts'] },
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node'] },
  { name: 'Python', aliases: ['python'] },
  { name: 'Java', aliases: ['java'] },
  { name: 'Go', aliases: ['golang', 'go'] },
  { name: 'React', aliases: ['react', 'reactjs'] },
  { name: 'Vue', aliases: ['vue', 'vuejs'] },
  { name: 'Angular', aliases: ['angular'] },
  { name: 'SQL', aliases: ['sql'] },
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres'] },
  { name: 'MySQL', aliases: ['mysql'] },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo'] },
  { name: 'Redis', aliases: ['redis'] },
  { name: 'Docker', aliases: ['docker'] },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { name: 'AWS', aliases: ['aws', 'amazon web services'] },
  { name: 'Azure', aliases: ['azure'] },
  { name: 'GraphQL', aliases: ['graphql'] },
  { name: 'REST API', aliases: ['rest api', 'restful', 'rest'] },
  { name: 'Testing', aliases: ['testing', 'unit tests', 'jest', 'vitest'] },
  { name: 'CI/CD', aliases: ['ci/cd', 'continuous integration', 'pipelines'] },
  { name: 'Machine Learning', aliases: ['machine learning', 'ml'] },
  { name: 'Data Analysis', aliases: ['data analysis', 'analytics'] },
  { name: 'Product Management', aliases: ['product management', 'roadmap'] },
  { name: 'Leadership', aliases: ['leadership', 'mentoring', 'team lead'] },
]);

export function extractSkills(text = '') {
  const normalized = normalizeResumeText(text);
  const padded = ` ${normalized} `;
  return SKILL_CATALOG
    .filter((skill) => skill.aliases.some((alias) => padded.includes(` ${alias} `)))
    .map((skill) => skill.name);
}

export function findSkill(nameOrAlias) {
  const key = String(nameOrAlias ?? '').trim().toLowerCase();
  return SKILL_CATALOG.find((skill) => skill.name.toLowerCase() === key || skill.aliases.includes(key)) ?? null;
}
