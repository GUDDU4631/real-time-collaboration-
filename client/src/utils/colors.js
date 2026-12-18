const PALETTE = ['#6366F1', '#22C55E', '#F59E0B', '#EC4899', '#06B6D4', '#A855F7', '#EF4444'];

export const colorFor = (id = '') => {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

export const initials = (name = '?') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?';

export const timeAgo = (date) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(date)) / 1000));
  const units = [[86400, 'd'], [3600, 'h'], [60, 'm']];
  for (const [sec, label] of units) if (s >= sec) return `${Math.floor(s / sec)}${label} ago`;
  return 'just now';
};

const EXT = { js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', json: 'json', py: 'python', sql: 'sql', html: 'html', css: 'css', java: 'java', cpp: 'cpp', md: 'markdown' };
export const languageFromName = (name) => EXT[name.split('.').pop()?.toLowerCase()] || 'javascript';
export const LANGUAGES = ['javascript', 'typescript', 'json', 'python', 'sql', 'html', 'css', 'java', 'cpp', 'markdown'];
