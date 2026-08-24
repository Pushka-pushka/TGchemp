// src/store/schemeStore.js
import { create } from 'zustand';
import { 
  getSchemeById, 
  getSchemeObjects, 
  createSchemeObject, 
  updateSchemeObject,
  deleteSchemeObject,
  getTypes,
  getGroups
} from '../api/schemes';
import { USE_MOCK } from '../config/apiConfig';
import { mockTypes, mockGroups, mockScheme } from '../mock/data';

const useSchemeStore = create((set, get) => ({
  // Состояние
  schemeId: null,
  objects: [],
  connections: [],
  types: [],
  groups: [],
  isLoading: false,
  error: null,
  selectedObjectId: null,

  // Действия для загрузки данных
  loadScheme: async (schemeId) => {
    console.log('🔄 loadScheme: Загрузка схемы', schemeId);
    set({ isLoading: true, error: null });
    
    try {
      let schemeData;
      
      if (USE_MOCK) {
        console.log('📡 Используем MOCK-данные для схемы');
        // Имитация задержки
        await new Promise(resolve => setTimeout(resolve, 500));
        schemeData = mockScheme;
      } else {
        const response = await getSchemeById(schemeId);
        schemeData = response.data;
      }
      
      console.log('✅ Схема загружена:', schemeData);
      
      set({
        schemeId: schemeData.scheme_id,
        objects: schemeData.objects || [],
        connections: schemeData.connections || [],
        isLoading: false,
      });
      
      return schemeData;
    } catch (error) {
      console.error('❌ Failed to load scheme:', error);
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  loadTypesAndGroups: async () => {
    console.log('🔄 loadTypesAndGroups: Загрузка типов и групп...');
    set({ isLoading: true, error: null });
    
    try {
      let typesData, groupsData;
      
      if (USE_MOCK) {
        console.log('📡 Используем MOCK-данные для типов и групп');
        // Имитация задержки
        await new Promise(resolve => setTimeout(resolve, 300));
        typesData = mockTypes;
        groupsData = mockGroups;
        console.log('✅ MOCK-данные загружены:', { types: typesData.length, groups: groupsData.length });
      } else {
        const [typesRes, groupsRes] = await Promise.all([
          getTypes(),
          getGroups(),
        ]);
        typesData = typesRes.data;
        groupsData = groupsRes.data;
        console.log('✅ API-данные загружены:', { types: typesData.length, groups: groupsData.length });
      }
      
      set({
        types: typesData,
        groups: groupsData,
        isLoading: false,
      });
      
      return { types: typesData, groups: groupsData };
    } catch (error) {
      console.error('❌ Failed to load types/groups:', error);
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  // CRUD операции для объектов
  addObject: async (objectData) => {
    const { schemeId } = get();
    console.log('➕ addObject:', { schemeId, objectData });
    
    try {
      let newObject;
      
      if (USE_MOCK) {
        // Имитация создания в MOCK
        await new Promise(resolve => setTimeout(resolve, 300));
        newObject = {
          object_id: Date.now(),
          scheme_id: schemeId,
          ...objectData,
          created_at: new Date().toISOString(),
        };
        console.log('✅ MOCK: Объект создан', newObject);
      } else {
        const response = await createSchemeObject(schemeId, objectData);
        newObject = response.data;
      }
      
      set((state) => ({
        objects: [...state.objects, newObject],
      }));
      
      return newObject;
    } catch (error) {
      console.error('❌ Failed to add object:', error);
      throw error;
    }
  },

  updateObject: async (objectId, updateData) => {
    console.log('🔄 updateObject:', { objectId, updateData });
    
    try {
      let updatedObject;
      
      if (USE_MOCK) {
        // Имитация обновления в MOCK
        await new Promise(resolve => setTimeout(resolve, 300));
        const currentObjects = get().objects;
        const existing = currentObjects.find(obj => obj.object_id === objectId);
        
        if (!existing) {
          throw new Error(`Объект ${objectId} не найден`);
        }
        
        updatedObject = {
          ...existing,
          ...updateData,
          updated_at: new Date().toISOString(),
        };
        console.log('✅ MOCK: Объект обновлен', updatedObject);
      } else {
        const response = await updateSchemeObject(objectId, updateData);
        updatedObject = response.data;
      }
      
      set((state) => ({
        objects: state.objects.map((obj) =>
          obj.object_id === objectId ? updatedObject : obj
        ),
      }));
      
      return updatedObject;
    } catch (error) {
      console.error('❌ Failed to update object:', error);
      throw error;
    }
  },

  deleteObject: async (objectId) => {
    console.log('🗑️ deleteObject:', objectId);
    
    try {
      if (USE_MOCK) {
        // Имитация удаления в MOCK
        await new Promise(resolve => setTimeout(resolve, 300));
        console.log('✅ MOCK: Объект удален', objectId);
      } else {
        await deleteSchemeObject(objectId);
      }
      
      set((state) => ({
        objects: state.objects.filter((obj) => obj.object_id !== objectId),
      }));
    } catch (error) {
      console.error('❌ Failed to delete object:', error);
      throw error;
    }
  },

  // Выбор объекта
  selectObject: (objectId) => {
    console.log('📌 selectObject:', objectId);
    set({ selectedObjectId: objectId });
  },
  
  // Получение группы по ID
  getGroupById: (groupId) => {
    const { groups } = get();
    const group = groups.find(g => g.id === groupId);
    if (!group) {
      console.warn('⚠️ Группа не найдена:', groupId);
    }
    return group;
  },

  // Получение объекта по ID
  getObjectById: (objectId) => {
    const { objects } = get();
    return objects.find(o => o.object_id === objectId);
  },

  // Очистка
  clearScheme: () => {
    console.log('🧹 clearScheme: Очистка данных');
    set({
      schemeId: null,
      objects: [],
      connections: [],
      selectedObjectId: null,
    });
  },
}));

export default useSchemeStore;