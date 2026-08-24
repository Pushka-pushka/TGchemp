// src/api/schemeApi.js
import apiClient from './client';
import {
  getSchemeById,
  getSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
  getSchemeObjects,
  createSchemeObject,
  updateSchemeObject,
  deleteSchemeObject,
  getTypes,
  getGroups,
  getGroupsByType,
  createConnection,
  deleteConnection,
} from './schemes';

// ============================================
// ОСНОВНЫЕ ФУНКЦИИ ДЛЯ РАБОТЫ С ФРОНТЕНДОМ
// ============================================

/**
 * Загрузка схемы с сервера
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
 */
export const saveSchemeToBackend = (schemeData) => {
  if (schemeData.scheme_id) {
    return updateScheme(schemeData.scheme_id, schemeData);
  } else {
    return createScheme(schemeData);
  }
};

// ============================================
// РЕЭКСПОРТ ВСЕХ ФУНКЦИЙ ИЗ schemes.js
// ============================================
export {
  getSchemeById,
  getSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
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

// ============================================
// ЭКСПОРТ ПО УМОЛЧАНИЮ
// ============================================
export default {
  loadSchemeFromBackend,
  saveSchemeToBackend,
  getSchemeById,
  getSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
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
// // Реэкспорт из schemes.js для обратной совместимости
// export {
//   getSchemeById,
//   getSchemes,
//   createScheme,
//   updateScheme,
//   deleteScheme,
//   loadSchemeFromBackend,
//   saveSchemeToBackend,
//   getSchemeObjects,
//   createSchemeObject,
//   updateSchemeObject,
//   deleteSchemeObject,
//   getTypes,
//   getGroups,
//   getGroupsByType,
//   createConnection,
//   deleteConnection,
// } from './schemes';

// // Если нужны дополнительные функции только для schemeApi
// // export const someExtraFunction = () => { ... };