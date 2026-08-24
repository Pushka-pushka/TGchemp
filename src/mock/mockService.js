// src/mock/mockService.js
import { 
  mockTypes, 
  mockGroups, 
  mockScheme, 
  mockSchemeObjects,
  mockConnections 
} from './data';

// Имитация задержки сети
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Счетчики для генерации ID
let nextObjectId = 100;
let nextConnectionId = 100;
let nextSchemeId = 10;

// Копия данных для модификации
let currentObjects = [...mockSchemeObjects];
let currentConnections = [...mockConnections];
let currentSchemes = [mockScheme];

// ✅ ДОБАВЛЕНО: Функция для сброса данных (для тестирования)
export const resetMockData = () => {
  currentObjects = [...mockSchemeObjects];
  currentConnections = [...mockConnections];
  currentSchemes = [mockScheme];
  nextObjectId = 100;
  nextConnectionId = 100;
  nextSchemeId = 10;
  console.log('🔄 MOCK: Данные сброшены');
};

export const mockApi = {
  // ============================================
  // ТИПЫ И ГРУППЫ
  // ============================================
  
  getTypes: async () => {
    await delay(300);
    console.log('📡 MOCK: getTypes ->', mockTypes.length);
    return { data: mockTypes };
  },

  getGroups: async () => {
    await delay(300);
    console.log('📡 MOCK: getGroups ->', mockGroups.length);
    return { data: mockGroups };
  },

  // ============================================
  // СХЕМЫ
  // ============================================

  getSchemeById: async (schemeId) => {
    await delay(500);
    console.log(`📡 MOCK: getSchemeById(${schemeId})`);
    
    // ✅ ИСПРАВЛЕНО: Проверка на валидность ID
    if (!schemeId || isNaN(Number(schemeId))) {
      console.error('❌ MOCK: Невалидный ID схемы:', schemeId);
      throw new Error('Невалидный ID схемы');
    }

    const numericId = Number(schemeId);
    const scheme = currentSchemes.find(s => s.scheme_id === numericId);
    
    if (scheme) {
      return { 
        data: {
          ...scheme,
          objects: currentObjects.filter(o => o.scheme_id === numericId),
          connections: currentConnections.filter(c => c.scheme_id === numericId),
        } 
      };
    }
    
    console.error('❌ MOCK: Схема не найдена:', schemeId);
    throw new Error('Схема не найдена');
  },

  // ✅ ДОБАВЛЕНО: Получение всех схем
  getSchemes: async () => {
    await delay(300);
    console.log('📡 MOCK: getSchemes ->', currentSchemes.length);
    return { data: currentSchemes };
  },

  createScheme: async (schemeData) => {
    await delay(500);
    console.log('📡 MOCK: createScheme', schemeData);
    
    const newScheme = {
      scheme_id: nextSchemeId++,
      ...schemeData,
      objects: [],
      connections: [],
      created_at: new Date().toISOString(),
    };
    currentSchemes.push(newScheme);
    return { data: newScheme };
  },

  updateScheme: async (schemeId, schemeData) => {
    await delay(500);
    console.log(`📡 MOCK: updateScheme(${schemeId})`, schemeData);
    
    const index = currentSchemes.findIndex(s => s.scheme_id === schemeId);
    if (index === -1) {
      throw new Error('Схема не найдена');
    }
    currentSchemes[index] = {
      ...currentSchemes[index],
      ...schemeData,
      updated_at: new Date().toISOString(),
    };
    return { data: currentSchemes[index] };
  },

  deleteScheme: async (schemeId) => {
    await delay(400);
    console.log(`📡 MOCK: deleteScheme(${schemeId})`);
    
    const index = currentSchemes.findIndex(s => s.scheme_id === schemeId);
    if (index === -1) {
      throw new Error('Схема не найдена');
    }
    const deleted = currentSchemes.splice(index, 1);
    return { data: { success: true, deleted: deleted[0] } };
  },

  // ============================================
  // ОБЪЕКТЫ
  // ============================================

  getSchemeObjects: async (schemeId) => {
    await delay(400);
    console.log(`📡 MOCK: getSchemeObjects(${schemeId}) ->`, currentObjects.length);
    const filtered = currentObjects.filter(o => o.scheme_id === schemeId);
    return { data: filtered };
  },

  createSchemeObject: async (schemeId, objectData) => {
    await delay(600);
    console.log(`📡 MOCK: createSchemeObject(${schemeId})`, objectData);
    
    const newObject = {
      object_id: nextObjectId++,
      scheme_id: schemeId,
      ...objectData,
      parameters: objectData.parameters || {},
      is_active: objectData.is_active !== undefined ? objectData.is_active : true,
      created_at: new Date().toISOString(),
    };
    currentObjects.push(newObject);
    return { data: newObject };
  },

  updateSchemeObject: async (objectId, updateData) => {
    await delay(400);
    console.log(`📡 MOCK: updateSchemeObject(${objectId})`, updateData);
    
    const index = currentObjects.findIndex(obj => obj.object_id === objectId);
    if (index === -1) {
      throw new Error('Объект не найден');
    }
    currentObjects[index] = {
      ...currentObjects[index],
      ...updateData,
      updated_at: new Date().toISOString(),
    };
    return { data: currentObjects[index] };
  },

  deleteSchemeObject: async (objectId) => {
    await delay(400);
    console.log(`📡 MOCK: deleteSchemeObject(${objectId})`);
    
    const index = currentObjects.findIndex(obj => obj.object_id === objectId);
    if (index === -1) {
      throw new Error('Объект не найден');
    }
    const deleted = currentObjects.splice(index, 1);
    return { data: { success: true, deleted: deleted[0] } };
  },

  // ============================================
  // СОЕДИНЕНИЯ
  // ============================================

  getSchemeConnections: async (schemeId) => {
    await delay(400);
    console.log(`📡 MOCK: getSchemeConnections(${schemeId}) ->`, currentConnections.length);
    const filtered = currentConnections.filter(c => c.scheme_id === schemeId);
    return { data: filtered };
  },

  createConnection: async (schemeId, connectionData) => {
    await delay(500);
    console.log(`📡 MOCK: createConnection(${schemeId})`, connectionData);
    
    const newConnection = {
      connection_id: nextConnectionId++,
      scheme_id: schemeId,
      ...connectionData,
      created_at: new Date().toISOString(),
    };
    currentConnections.push(newConnection);
    return { data: newConnection };
  },

  deleteConnection: async (connectionId) => {
    await delay(400);
    console.log(`📡 MOCK: deleteConnection(${connectionId})`);
    
    const index = currentConnections.findIndex(c => c.connection_id === connectionId);
    if (index === -1) {
      throw new Error('Соединение не найдено');
    }
    const deleted = currentConnections.splice(index, 1);
    return { data: { success: true, deleted: deleted[0] } };
  },

  // ============================================
  // ✅ ДОБАВЛЕНО: Сохранение схемы целиком
  // ============================================

  saveScheme: async (schemeData) => {
    await delay(500);
    console.log('💾 MOCK: saveScheme', schemeData);
    
    if (schemeData.scheme_id) {
      // Обновление существующей
      const existing = currentSchemes.find(s => s.scheme_id === schemeData.scheme_id);
      if (existing) {
        const updated = {
          ...existing,
          ...schemeData,
          updated_at: new Date().toISOString(),
        };
        const index = currentSchemes.findIndex(s => s.scheme_id === schemeData.scheme_id);
        currentSchemes[index] = updated;
        return { data: updated };
      }
    }
    
    // Создание новой
    const newScheme = {
      scheme_id: nextSchemeId++,
      ...schemeData,
      created_at: new Date().toISOString(),
    };
    currentSchemes.push(newScheme);
    return { data: newScheme };
  },

  // ============================================
  // ✅ ДОБАВЛЕНО: Загрузка полной схемы
  // ============================================

  loadScheme: async (schemeId) => {
    await delay(500);
    console.log(`📡 MOCK: loadScheme(${schemeId})`);
    
    if (!schemeId || isNaN(Number(schemeId))) {
      console.error('❌ MOCK: Невалидный ID схемы для загрузки:', schemeId);
      // ✅ Возвращаем MOCK-схему по умолчанию
      return { 
        data: {
          ...mockScheme,
          objects: mockSchemeObjects,
          connections: mockConnections,
        } 
      };
    }

    const numericId = Number(schemeId);
    const scheme = currentSchemes.find(s => s.scheme_id === numericId);
    
    if (scheme) {
      return { 
        data: {
          ...scheme,
          objects: currentObjects.filter(o => o.scheme_id === numericId),
          connections: currentConnections.filter(c => c.scheme_id === numericId),
        } 
      };
    }
    
    // ✅ Если схема не найдена, возвращаем первую доступную
    if (currentSchemes.length > 0) {
      const defaultScheme = currentSchemes[0];
      console.warn(`⚠️ MOCK: Схема ${schemeId} не найдена, возвращаем первую:`, defaultScheme.scheme_id);
      return { 
        data: {
          ...defaultScheme,
          objects: currentObjects.filter(o => o.scheme_id === defaultScheme.scheme_id),
          connections: currentConnections.filter(c => c.scheme_id === defaultScheme.scheme_id),
        } 
      };
    }
    
    throw new Error('Нет доступных схем');
  },
};

// ✅ ДОБАВЛЕНО: Экспорт по умолчанию
export default mockApi;





// // src/mock/mockService.js
// import { 
//     mockTypes, 
//     mockGroups, 
//     mockScheme, 
//     mockSchemeObjects,
//     mockConnections 
//   } from './data';
  
//   // Имитация задержки сети
//   const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));
  
//   // Счетчик для генерации ID
//   let nextObjectId = 10;
//   let nextConnectionId = 10;
  
//   export const mockApi = {
//     // Получение всех типов
//     getTypes: async () => {
//       await delay(300);
//       return { data: mockTypes };
//     },
  
//     // Получение всех групп
//     getGroups: async () => {
//       await delay(300);
//       return { data: mockGroups };
//     },
  
//     // Получение схемы по ID
//     getSchemeById: async (schemeId) => {
//       await delay(500);
//       if (schemeId === 1) {
//         return { 
//           data: {
//             ...mockScheme,
//             objects: mockSchemeObjects,
//             connections: mockConnections,
//           } 
//         };
//       }
//       throw new Error('Схема не найдена');
//     },
  
//     // Получение объектов на схеме
//     getSchemeObjects: async (schemeId) => {
//       await delay(400);
//       if (schemeId === 1) {
//         return { data: mockSchemeObjects };
//       }
//       return { data: [] };
//     },
  
//     // Создание нового объекта
//     createSchemeObject: async (schemeId, objectData) => {
//       await delay(600);
//       const newObject = {
//         object_id: nextObjectId++,
//         scheme_id: schemeId,
//         ...objectData,
//         is_active: objectData.is_active !== undefined ? objectData.is_active : true,
//         parameters: objectData.parameters || {},
//         created_at: new Date().toISOString(),
//       };
//       mockSchemeObjects.push(newObject);
//       console.log('✅ MOCK: Создан объект', newObject);
//       return { data: newObject };
//     },
  
//     // Обновление объекта
//     updateSchemeObject: async (objectId, updateData) => {
//       await delay(400);
//       const index = mockSchemeObjects.findIndex(obj => obj.object_id === objectId);
//       if (index === -1) {
//         throw new Error('Объект не найден');
//       }
//       mockSchemeObjects[index] = {
//         ...mockSchemeObjects[index],
//         ...updateData,
//         updated_at: new Date().toISOString(),
//       };
//       console.log('✅ MOCK: Обновлен объект', mockSchemeObjects[index]);
//       return { data: mockSchemeObjects[index] };
//     },
  
//     // Удаление объекта
//     deleteSchemeObject: async (objectId) => {
//       await delay(400);
//       const index = mockSchemeObjects.findIndex(obj => obj.object_id === objectId);
//       if (index === -1) {
//         throw new Error('Объект не найден');
//       }
//       const deleted = mockSchemeObjects.splice(index, 1);
//       console.log('🗑️ MOCK: Удален объект', deleted[0]);
//       return { data: { success: true } };
//     },
  
//     // Создание соединения
//     createConnection: async (connectionData) => {
//       await delay(500);
//       const newConnection = {
//         connection_id: nextConnectionId++,
//         ...connectionData,
//         created_at: new Date().toISOString(),
//       };
//       mockConnections.push(newConnection);
//       console.log('🔗 MOCK: Создано соединение', newConnection);
//       return { data: newConnection };
//     },
  
//     // Удаление соединения
//     deleteConnection: async (connectionId) => {
//       await delay(400);
//       const index = mockConnections.findIndex(conn => conn.connection_id === connectionId);
//       if (index === -1) {
//         throw new Error('Соединение не найдено');
//       }
//       const deleted = mockConnections.splice(index, 1);
//       console.log('🗑️ MOCK: Удалено соединение', deleted[0]);
//       return { data: { success: true } };
//     },








//   // ... существующие методы

//   // Сохранение схемы (создание или обновление)
//   saveScheme: async (schemeData) => {
//     await delay(500);
//     console.log('💾 MOCK: Сохранение схемы', schemeData);
    
//     if (schemeData.scheme_id) {
//       // Обновление существующей
//       const existingIndex = mockSchemes.findIndex(s => s.scheme_id === schemeData.scheme_id);
//       if (existingIndex !== -1) {
//         mockSchemes[existingIndex] = {
//           ...mockSchemes[existingIndex],
//           ...schemeData,
//           updated_at: new Date().toISOString(),
//         };
//         return { data: mockSchemes[existingIndex] };
//       }
//     }



//     const newScheme = {
//         ...schemeData,
//         scheme_id: Date.now(),
//         created_at: new Date().toISOString(),
//       };
//       mockSchemes.push(newScheme);
//       return { data: newScheme };
//     },




    


//   };