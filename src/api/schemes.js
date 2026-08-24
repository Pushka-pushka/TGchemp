// src/api/schemes.js
import apiClient from './client';

// Получение схемы со всеми объектами и соединениями
export const getSchemeById = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}`);
};

// Получение всех объектов на схеме
export const getSchemeObjects = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}/objects`);
};

// Создание нового объекта на схеме
export const createSchemeObject = (schemeId, objectData) => {
  return apiClient.post(`/schemes/${schemeId}/objects`, objectData);
};

// Обновление объекта (позиция, размер, активность)
export const updateSchemeObject = (objectId, updateData) => {
  return apiClient.patch(`/schemes/objects/${objectId}`, updateData);
};

// Удаление объекта
export const deleteSchemeObject = (objectId) => {
  return apiClient.delete(`/schemes/objects/${objectId}`);
};

// Получение всех типов оборудования
export const getTypes = () => {
  return apiClient.get('/types');
};

// Получение всех групп (шаблонов оборудования)
export const getGroups = () => {
  return apiClient.get('/groups');
};

// Получение групп по типу
export const getGroupsByType = (typeId) => {
  return apiClient.get(`/types/${typeId}/groups`);
};