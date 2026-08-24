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
  
  // Счетчик для генерации ID
  let nextObjectId = 10;
  let nextConnectionId = 10;
  
  export const mockApi = {
    // Получение всех типов
    getTypes: async () => {
      await delay(300);
      return { data: mockTypes };
    },
  
    // Получение всех групп
    getGroups: async () => {
      await delay(300);
      return { data: mockGroups };
    },
  
    // Получение схемы по ID
    getSchemeById: async (schemeId) => {
      await delay(500);
      if (schemeId === 1) {
        return { 
          data: {
            ...mockScheme,
            objects: mockSchemeObjects,
            connections: mockConnections,
          } 
        };
      }
      throw new Error('Схема не найдена');
    },
  
    // Получение объектов на схеме
    getSchemeObjects: async (schemeId) => {
      await delay(400);
      if (schemeId === 1) {
        return { data: mockSchemeObjects };
      }
      return { data: [] };
    },
  
    // Создание нового объекта
    createSchemeObject: async (schemeId, objectData) => {
      await delay(600);
      const newObject = {
        object_id: nextObjectId++,
        scheme_id: schemeId,
        ...objectData,
        is_active: objectData.is_active !== undefined ? objectData.is_active : true,
        parameters: objectData.parameters || {},
        created_at: new Date().toISOString(),
      };
      mockSchemeObjects.push(newObject);
      console.log('✅ MOCK: Создан объект', newObject);
      return { data: newObject };
    },
  
    // Обновление объекта
    updateSchemeObject: async (objectId, updateData) => {
      await delay(400);
      const index = mockSchemeObjects.findIndex(obj => obj.object_id === objectId);
      if (index === -1) {
        throw new Error('Объект не найден');
      }
      mockSchemeObjects[index] = {
        ...mockSchemeObjects[index],
        ...updateData,
        updated_at: new Date().toISOString(),
      };
      console.log('✅ MOCK: Обновлен объект', mockSchemeObjects[index]);
      return { data: mockSchemeObjects[index] };
    },
  
    // Удаление объекта
    deleteSchemeObject: async (objectId) => {
      await delay(400);
      const index = mockSchemeObjects.findIndex(obj => obj.object_id === objectId);
      if (index === -1) {
        throw new Error('Объект не найден');
      }
      const deleted = mockSchemeObjects.splice(index, 1);
      console.log('🗑️ MOCK: Удален объект', deleted[0]);
      return { data: { success: true } };
    },
  
    // Создание соединения
    createConnection: async (connectionData) => {
      await delay(500);
      const newConnection = {
        connection_id: nextConnectionId++,
        ...connectionData,
        created_at: new Date().toISOString(),
      };
      mockConnections.push(newConnection);
      console.log('🔗 MOCK: Создано соединение', newConnection);
      return { data: newConnection };
    },
  
    // Удаление соединения
    deleteConnection: async (connectionId) => {
      await delay(400);
      const index = mockConnections.findIndex(conn => conn.connection_id === connectionId);
      if (index === -1) {
        throw new Error('Соединение не найдено');
      }
      const deleted = mockConnections.splice(index, 1);
      console.log('🗑️ MOCK: Удалено соединение', deleted[0]);
      return { data: { success: true } };
    },








  // ... существующие методы

  // Сохранение схемы (создание или обновление)
  saveScheme: async (schemeData) => {
    await delay(500);
    console.log('💾 MOCK: Сохранение схемы', schemeData);
    
    if (schemeData.scheme_id) {
      // Обновление существующей
      const existingIndex = mockSchemes.findIndex(s => s.scheme_id === schemeData.scheme_id);
      if (existingIndex !== -1) {
        mockSchemes[existingIndex] = {
          ...mockSchemes[existingIndex],
          ...schemeData,
          updated_at: new Date().toISOString(),
        };
        return { data: mockSchemes[existingIndex] };
      }
    }



    const newScheme = {
        ...schemeData,
        scheme_id: Date.now(),
        created_at: new Date().toISOString(),
      };
      mockSchemes.push(newScheme);
      return { data: newScheme };
    },




    


  };