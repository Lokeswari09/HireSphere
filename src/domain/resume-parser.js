const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'on', 'at', 'by',
  'is', 'are', 'was', 'were', 'be', 'as', 'from', 'that', 'this', 'it',
]);

export function normalizeResumeText(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9+#.\-_\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeResume(text = '') {
  return normalizeResumeText(text)
    .split(' ')
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

export function buildResumeProfile(text = '') {
  const normalized = normalizeResumeText(text);
  const tokens = tokenizeResume(text);
  const freq = {};
  for (const token of tokens) freq[token] = (freq[token] ?? 0) + 1;
  const topTerms = Object.entries(freq)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 25)
    .map(([term, count]) => ({ term, count }));
  return {
    wordCount: tokens.length,
    uniqueTerms: Object.keys(freq).length,
    topTerms,
    normalizedPreview: normalized.slice(0, 200),
  };
}
