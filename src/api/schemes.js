// src/api/schemes.js
import apiClient from './client';
import axios from 'axios';



//////

// Функция обновления параметра объекта
export const updateObjectParameterApi = async (schemeId, objectId, charDesignation, value) => {
  try {
    // ВАРИАНТ А: Если это прямое обновление объекта в схеме (редактор)
    const response = await axios.patch(`${API_BASE_URL}/schemes/${schemeId}/objects/${objectId}`, {
      designation: charDesignation,
      value: value
    });
    
    // ВАРИАНТ Б: Если это отправка действия в симулятор (согласно вашему PDF отчету)
    // const response = await axios.post(`${API_BASE_URL}/simulation/sessions/current/actions`, {
    //   object_id: objectId,
    //   characteristic: charDesignation,
    //   value: value
    // });

    return response.data;
  } catch (error) {
    console.error(`Ошибка при обновлении параметра ${charDesignation} для объекта ${objectId}:`, error);
    throw error;
  }
};





// ============================================
// СХЕМЫ (CRUD операции)
// ============================================

// Получение схемы по ID
export const getSchemeById = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}`);
};

// Получение всех схем
export const getSchemes = () => {
  return apiClient.get('/schemes');
};

// Создание новой схемы
export const createScheme = (schemeData) => {
  return apiClient.post('/schemes', schemeData);
};

// Обновление существующей схемы
export const updateScheme = (schemeId, schemeData) => {
  return apiClient.put(`/schemes/${schemeId}`, schemeData);
};

// Удаление схемы
export const deleteScheme = (schemeId) => {
  return apiClient.delete(`/schemes/${schemeId}`);
};

// ============================================
// ОСНОВНЫЕ ФУНКЦИИ ДЛЯ РАБОТЫ С ФРОНТЕНДОМ
// ============================================

/**
 * Загрузка схемы с сервера (используется в редакторе)
 * @param {number} schemeId - ID схемы
 * @returns {Promise} Данные схемы
 */
export const loadSchemeFromBackend = async (schemeId) => {
  try {
    const response = await getSchemeById(schemeId);
    return response.data;
  } catch (error) {
    console.error('Ошибка загрузки схемы:', error);
    throw error;
  }
};

/**
 * Сохранение схемы (создание или обновление)
 * @param {object} schemeData - Данные схемы
 * @returns {Promise} Результат сохранения
 */
export const saveSchemeToBackend = (schemeData) => {
  if (schemeData.scheme_id) {
    // Если есть ID - обновляем
    return updateScheme(schemeData.scheme_id, schemeData);
  } else {
    // Если нет ID - создаем новую
    return createScheme(schemeData);
  }
};

// ============================================
// ОБЪЕКТЫ НА СХЕМЕ (CRUD операции)
// ============================================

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

// ============================================
// СПРАВОЧНИКИ ОБОРУДОВАНИЯ
// ============================================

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

// ============================================
// СОЕДИНЕНИЯ (CRUD операции)
// ============================================

// Создание соединения между объектами
export const createConnection = (schemeId, connectionData) => {
  return apiClient.post(`/schemes/${schemeId}/connections`, connectionData);
};

// Удаление соединения
export const deleteConnection = (connectionId) => {
  return apiClient.delete(`/schemes/connections/${connectionId}`);
};

// Получение всех соединений на схеме
export const getSchemeConnections = (schemeId) => {
  return apiClient.get(`/schemes/${schemeId}/connections`);
};

// ============================================
// ЭКСПОРТ ВСЕХ ФУНКЦИЙ ОДНИМ ОБЪЕКТОМ
// ============================================

export default {
  // Схемы
  getSchemeById,
  getSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
  loadSchemeFromBackend,
  saveSchemeToBackend,
  
  // Объекты
  getSchemeObjects,
  createSchemeObject,
  updateSchemeObject,
  deleteSchemeObject,
  
  // Справочники
  getTypes,
  getGroups,
  getGroupsByType,
  
  // Соединения
  createConnection,
  deleteConnection,
  getSchemeConnections,
};



// // src/api/schemes.js
// import apiClient from './client';

// // Получение схемы со всеми объектами и соединениями
// export const getSchemeById = (schemeId) => {
//   return apiClient.get(`/schemes/${schemeId}`);
// };

// // Получение всех объектов на схеме
// export const getSchemeObjects = (schemeId) => {
//   return apiClient.get(`/schemes/${schemeId}/objects`);
// };

// // Создание нового объекта на схеме
// export const createSchemeObject = (schemeId, objectData) => {
//   return apiClient.post(`/schemes/${schemeId}/objects`, objectData);
// };

// // Обновление объекта (позиция, размер, активность)
// export const updateSchemeObject = (objectId, updateData) => {
//   return apiClient.patch(`/schemes/objects/${objectId}`, updateData);
// };

// // Удаление объекта
// export const deleteSchemeObject = (objectId) => {
//   return apiClient.delete(`/schemes/objects/${objectId}`);
// };

// // Получение всех типов оборудования
// export const getTypes = () => {
//   return apiClient.get('/types');
// };

// // Получение всех групп (шаблонов оборудования)
// export const getGroups = () => {
//   return apiClient.get('/groups');
// };

// // Получение групп по типу
// export const getGroupsByType = (typeId) => {
//   return apiClient.get(`/types/${typeId}/groups`);
// };