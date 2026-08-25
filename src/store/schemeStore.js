// src/store/schemeStore.js
import { create } from 'zustand';
import apiClient from '../api/client';
import { USE_MOCK } from '../config/apiConfig';
import { mockTypes, mockGroups, mockScheme, mockSchemeObjects, mockConnections } from '../mock/data';

const useSchemeStore = create((set, get) => ({
  schemeId: null,
  objects: [],
  connections: [],
  types: [],
  groups: [],
  characteristics: [],
  ports: [],
  isLoading: false,
  error: null,
  selectedObjectId: null,
  backendAvailable: true,

  // Загрузка справочников (types, groups, characteristics, ports)
  loadTypesAndGroups: async () => {
    set({ isLoading: true, error: null });
    try {
      // Попытка загрузки с бекенда
      const [typesRes, groupsRes, charsRes, portsRes] = await Promise.allSettled([
        apiClient.get('/types'),
        apiClient.get('/groups'),
        apiClient.get('/characteristics'),
        apiClient.get('/ports')
      ]);

      let types = [], groups = [], characteristics = [], ports = [];
      let backendAvailable = true;

      // Обработка типов
      if (typesRes.status === 'fulfilled') {
        types = typesRes.value.data || [];
      } else {
        console.warn('⚠️ Бекенд недоступен для /types, используем MOCK');
        backendAvailable = false;
      }

      // Обработка групп
      if (groupsRes.status === 'fulfilled') {
        groups = groupsRes.value.data || [];
      } else {
        console.warn('⚠️ Бекенд недоступен для /groups, используем MOCK');
        backendAvailable = false;
      }

      // Обработка характеристик
      if (charsRes.status === 'fulfilled') {
        characteristics = charsRes.value.data || [];
      } else {
        console.warn('⚠️ Бекенд недоступен для /characteristics, используем пустой список');
      }

      // Обработка портов
      if (portsRes.status === 'fulfilled') {
        ports = portsRes.value.data || [];
      } else {
        console.warn('⚠️ Бекенд недоступен для /ports, используем пустой список');
      }

      // Если бекенд недоступен, используем MOCK-данные
      if (!backendAvailable || USE_MOCK) {
        console.log('📦 Использование MOCK-данных');
        types = mockTypes;
        groups = mockGroups;
        // Для MOCK используем заглушки для characteristics и ports
        characteristics = [];
        ports = [];
      }

      // Обогащаем группы характеристиками и портами
      const enrichedGroups = groups.map(group => ({
        ...group,
        ports: ports.filter(p => p.group_id === group.id),
        characteristics: characteristics.filter(c => c.group_id === group.id)
      }));

      set({ 
        types, 
        groups: enrichedGroups, 
        characteristics,
        ports,
        backendAvailable,
        isLoading: false 
      });
      
      console.log('✅ Загружено:', { 
        types: types.length, 
        groups: enrichedGroups.length,
        characteristics: characteristics.length,
        ports: ports.length,
        backendAvailable
      });
    } catch (error) {
      console.error('❌ Ошибка загрузки справочников:', error);
      // При ошибке используем MOCK-данные
      set({ 
        types: mockTypes, 
        groups: mockGroups,
        characteristics: [],
        ports: [],
        backendAvailable: false,
        isLoading: false,
        error: error.message 
      });
    }
  },

  loadScheme: async (schemeId) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.get(`/schemes/${schemeId}`);
      const schemeData = response.data;
      const groups = get().groups;
      const characteristics = get().characteristics || [];
      const ports = get().ports || [];

      const enrichedObjects = schemeData.objects.map(obj => {
        const template = groups.find(g => g.id === obj.group_id);
        return {
          ...obj,
          characteristics: obj.characteristics?.length ? obj.characteristics : (template?.characteristics || []),
          ports: obj.ports?.length ? obj.ports : (template?.ports || []),
        };
      });

      set({
        schemeId: schemeData.scheme_id,
        objects: enrichedObjects,
        connections: schemeData.connections || [],
        isLoading: false
      });
    } catch (error) {
      console.error('Ошибка загрузки схемы:', error);
      set({ isLoading: false });
    }
  },

  updateObject: async (objectId, updateData) => {
    try {
      await apiClient.patch(`/schemes/objects/${objectId}`, updateData);
      set((state) => ({
        objects: state.objects.map((obj) =>
          obj.object_id === objectId ? { ...obj, ...updateData } : obj
        ),
      }));
    } catch (error) { console.error(error); }
  },

  // Обновление параметра объекта (для полей в узле)
  updateObjectParameter: async (objectId, parameterName, value) => {
    try {
      const state = get();
      const obj = state.objects.find(o => o.object_id === objectId);
      if (!obj) return;

      const updatedParameters = {
        ...(obj.parameters || {}),
        [parameterName]: value
      };

      await apiClient.patch(`/schemes/objects/${objectId}`, {
        parameters: updatedParameters
      });

      set((state) => ({
        objects: state.objects.map((o) =>
          o.object_id === objectId ? { ...o, parameters: updatedParameters } : o
        ),
      }));
    } catch (error) { 
      console.error('Ошибка обновления параметра:', error); 
    }
  },

  selectObject: (objectId) => set({ selectedObjectId: objectId }),
}));

export default useSchemeStore;