import apiClient from './client';

export const queryAI = (payload) => apiClient.post('query', payload);
export const ingestDocuments = (folderPath) => apiClient.post('/ingest', { folder_path: folderPath });
// ... и так далее