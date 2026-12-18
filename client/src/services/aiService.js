import api from './api';
export const explainDiff = (workspaceId, diff, language) => api.post('/ai/explain', { workspaceId, diff, language }).then((r) => r.data);
