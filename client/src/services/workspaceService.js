import api from './api';
const d = (p) => p.then((r) => r.data);

export const listWorkspaces = () => d(api.get('/workspaces'));
export const createWorkspace = (name) => d(api.post('/workspaces', { name }));
export const getWorkspace = (id) => d(api.get(`/workspaces/${id}`));
export const renameWorkspace = (id, name) => d(api.patch(`/workspaces/${id}`, { name }));
export const deleteWorkspace = (id) => d(api.delete(`/workspaces/${id}`));
export const regenerateInvite = (id) => d(api.post(`/workspaces/${id}/invite/regenerate`));
export const invitePreview = (token) => d(api.get(`/workspaces/join/${token}`));
export const joinWorkspace = (token) => d(api.post(`/workspaces/join/${token}`));

export const listFiles = (id) => d(api.get(`/workspaces/${id}/files`));
export const createFile = (id, name, language) => d(api.post(`/workspaces/${id}/files`, { name, language }));
export const updateFile = (id, fileId, body) => d(api.patch(`/workspaces/${id}/files/${fileId}`, body));
export const deleteFile = (id, fileId) => d(api.delete(`/workspaces/${id}/files/${fileId}`));

export const saveFileVersion = (id, fileId, content, label) => d(api.post(`/workspaces/${id}/files/${fileId}/versions`, { content, label }));
export const listFileVersions = (id, fileId) => d(api.get(`/workspaces/${id}/files/${fileId}/versions`));
export const getFileVersion = (id, versionId) => d(api.get(`/workspaces/${id}/versions/${versionId}`));

export const saveDiagramVersion = (id, nodes, edges, label) => d(api.post(`/workspaces/${id}/diagram-versions`, { nodes, edges, label }));
export const listDiagramVersions = (id) => d(api.get(`/workspaces/${id}/diagram-versions`));
export const getDiagramVersion = (id, versionId) => d(api.get(`/workspaces/${id}/diagram-versions/${versionId}`));
