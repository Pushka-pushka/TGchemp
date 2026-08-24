// src/api/schemes.js
import apiClient from './client';

// ===== Схемы =====
export const getSchemeById = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}`);
};

export const getSchemes = () => {
  return apiClient.get('/schemes');
};

export const createScheme = (schemeData) => {
  return apiClient.post('/schemes', schemeData);
};

export const updateScheme = (schemeId, schemeData) => {
  return apiClient.put(`/schemes/${schemeId}`, schemeData);
};

export const deleteScheme = (schemeId) => {
  return apiClient.delete(`/schemes/${schemeId}`);
};

// ✅ ГЛАВНАЯ ФУНКЦИЯ ДЛЯ СОХРАНЕНИЯ (создание или обновление)
export const saveSchemeToBackend = (schemeData) => {
  if (schemeData.scheme_id) {
    // Если есть ID - обновляем
    return updateScheme(schemeData.scheme_id, schemeData);
  } else {
    // Если нет ID - создаем новую
    return createScheme(schemeData);
  }
};

// ===== Объекты на схеме =====
export const getSchemeObjects = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}/objects`);
};

export const createSchemeObject = (schemeId, objectData) => {
  return apiClient.post(`/schemes/${schemeId}/objects`, objectData);
};

export const updateSchemeObject = (objectId, updateData) => {
  return apiClient.patch(`/schemes/objects/${objectId}`, updateData);
};

export const deleteSchemeObject = (objectId) => {
  return apiClient.delete(`/schemes/objects/${objectId}`);
};

// ===== Справочники =====
export const getTypes = () => {
  return apiClient.get('/types');
};

export const getGroups = () => {
  return apiClient.get('/groups');
};

export const getGroupsByType = (typeId) => {
  return apiClient.get(`/types/${typeId}/groups`);
};

// ===== Соединения =====
export const createConnection = (schemeId, connectionData) => {
  return apiClient.post(`/schemes/${schemeId}/connections`, connectionData);
};

export const deleteConnection = (connectionId) => {
  return apiClient.delete(`/schemes/connections/${connectionId}`);
};

// ===== Экспорт всех функций одним объектом =====
export default {
  getSchemeById,
  getSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
  saveSchemeToBackend,
  getSchemeObjects,
  createSchemeObject,
  updateSchemeObject,
  deleteSchemeObject,
  getTypes,
  getGroups,
  getGroupsByType,
  createConnection,
  deleteConnection,
};


// // src/api/schemeApi.js

// const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// export const saveSchemeToBackend = async (schemeData) => {
//   console.log('API: Сохранение схемы...', schemeData);
//   await delay(1000);
//   console.log('API: Схема успешно сохранена (заглушка)');
//   return { success: true, message: 'Схема сохранена локально (заглушка)' };
// };

// export const loadSchemeFromBackend = async (schemeId = 'default') => {
//   console.log(`API: Загрузка схемы с ID: ${schemeId}...`);
//   await delay(800);
  
//   const mockScheme = {
//     id: schemeId,
//     name: 'Схема по умолчанию',
//     nodes: [],
//     edges: [],
//   };
  
//   console.log('API: Схема загружена (заглушка)', mockScheme);
//   return mockScheme;
// };
