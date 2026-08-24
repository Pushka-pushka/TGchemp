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
    set({ isLoading: true, error: null });
    try {
      const response = await getSchemeById(schemeId);
      const schemeData = response.data;
      
      set({
        schemeId: schemeData.scheme_id,
        objects: schemeData.objects || [],
        connections: schemeData.connections || [],
        isLoading: false,
      });
      
      return schemeData;
    } catch (error) {
      console.error('Failed to load scheme:', error);
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  loadTypesAndGroups: async () => {
    try {
      const [typesRes, groupsRes] = await Promise.all([
        getTypes(),
        getGroups(),
      ]);
      set({
        types: typesRes.data,
        groups: groupsRes.data,
      });
      return { types: typesRes.data, groups: groupsRes.data };
    } catch (error) {
      console.error('Failed to load types/groups:', error);
      throw error;
    }
  },

  // CRUD операции для объектов
  addObject: async (objectData) => {
    const { schemeId } = get();
    try {
      const response = await createSchemeObject(schemeId, objectData);
      const newObject = response.data;
      set((state) => ({
        objects: [...state.objects, newObject],
      }));
      return newObject;
    } catch (error) {
      console.error('Failed to add object:', error);
      throw error;
    }
  },

  updateObject: async (objectId, updateData) => {
    try {
      const response = await updateSchemeObject(objectId, updateData);
      const updatedObject = response.data;
      set((state) => ({
        objects: state.objects.map((obj) =>
          obj.object_id === objectId ? updatedObject : obj
        ),
      }));
      return updatedObject;
    } catch (error) {
      console.error('Failed to update object:', error);
      throw error;
    }
  },

  deleteObject: async (objectId) => {
    try {
      await deleteSchemeObject(objectId);
      set((state) => ({
        objects: state.objects.filter((obj) => obj.object_id !== objectId),
      }));
    } catch (error) {
      console.error('Failed to delete object:', error);
      throw error;
    }
  },

  // Выбор объекта
  selectObject: (objectId) => set({ selectedObjectId: objectId }),
  
  // Получение группы по ID
  getGroupById: (groupId) => {
    const { groups } = get();
    return groups.find(g => g.id === groupId);
  },

  // Получение объекта по ID
  getObjectById: (objectId) => {
    const { objects } = get();
    return objects.find(o => o.object_id === objectId);
  },

  // Очистка
  clearScheme: () => set({
    schemeId: null,
    objects: [],
    connections: [],
    selectedObjectId: null,
  }),
}));

export default useSchemeStore;