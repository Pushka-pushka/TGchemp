// src/store/schemeStore.js
import { create } from 'zustand';
import apiClient from '../api/client';
import { USE_MOCK } from '../config/apiConfig';
import { mockTypes, mockGroups } from '../mock/data'; // Убедитесь, что пути верные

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
      const [typesRes, groupsRes, charsRes, portsRes] = await Promise.allSettled([
        apiClient.get('/types'),
        apiClient.get('/groups'),
        apiClient.get('/characteristics'),
        apiClient.get('/ports')
      ]);

      let types = [], groups = [], characteristics = [], ports = [];
      let backendAvailable = true;

      if (typesRes.status === 'fulfilled') types = typesRes.value.data || [];
      else { console.warn('⚠️ Бекенд недоступен для /types'); backendAvailable = false; }

      if (groupsRes.status === 'fulfilled') groups = groupsRes.value.data || [];
      else { console.warn('⚠️ Бекенд недоступен для /groups'); backendAvailable = false; }

      if (charsRes.status === 'fulfilled') characteristics = charsRes.value.data || [];
      else { console.warn('⚠️ Бекенд недоступен для /characteristics'); }

      if (portsRes.status === 'fulfilled') ports = portsRes.value.data || [];
      else { console.warn('⚠️ Бекенд недоступен для /ports'); }

      if (!backendAvailable || USE_MOCK) {
        console.log('📦 Использование MOCK-данных');
        types = mockTypes;
        groups = mockGroups;
        characteristics = [];
        ports = [];
      }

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

      const enrichedObjects = schemeData.objects.map(obj => {
        const template = groups.find(g => g.id === obj.group_id);
        return {
          ...obj,
          // Если у объекта нет своих характеристик, берем из шаблона группы
          characteristics: obj.characteristics?.length ? obj.characteristics : (template?.characteristics || []),
          ports: obj.ports?.length ? obj.ports : (template?.ports || []),
        };
      });

      set({
        schemeId: schemeData.scheme_id || schemeId,
        objects: enrichedObjects,
        connections: schemeData.connections || [],
        isLoading: false
      });
    } catch (error) {
      console.error('❌ Ошибка загрузки схемы:', error);
      set({ isLoading: false, error: error.message });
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
    } catch (error) { 
      console.error('❌ Ошибка обновления объекта:', error); 
    }
  },

  // ✅ ИСПРАВЛЕНО: Обновление параметра (характеристики) объекта
  updateObjectParameter: async (objectId, charDesignation, newValue) => {
    const state = get();
    const schemeId = state.schemeId;
    
    // 1. Оптимистичное обновление локального стейта (мгновенный отклик UI)
    set((state) => {
      const updatedObjects = state.objects.map((obj) => {
        if (obj.object_id === objectId) {
          const updatedCharacteristics = (obj.characteristics || []).map((c) => {
            if (c.designation === charDesignation) {
              return { ...c, current_value: newValue }; // Обновляем текущее значение
            }
            return c;
          });
          return { ...obj, characteristics: updatedCharacteristics };
        }
        return obj;
      });
      return { objects: updatedObjects };
    });

    // 2. Отправка изменений на бэкенд
    try {
      // ВАРИАНТ А: Если ваш бэкенд принимает обновление массива характеристик целиком
      const updatedObj = get().objects.find(o => o.object_id === objectId);
      
      await apiClient.patch(`/schemes/objects/${objectId}`, {
        characteristics: updatedObj?.characteristics
      });

      /* 
      // ВАРИАНТ Б: Если это режим симуляции и нужно отправлять действие (согласно Postman)
      // await apiClient.post(`/simulation/sessions/current/actions`, {
      //   target_object_id: objectId,
      //   target_char_designation: charDesignation, // или char_id, если бэкенд так требует
      //   value_to_apply: newValue,
      //   action_type: "SET_VALUE"
      // });
      */

      console.log(`✅ Параметр '${charDesignation}' успешно обновлен на бэкенде`);
    } catch (error) { 
      console.error(`❌ Ошибка сохранения параметра '${charDesignation}' на бэкенде:`, error);
      // Опционально: здесь можно сделать откат (rollback) значения, перезапросив схему
      // get().loadScheme(schemeId);
    }
  },

  selectObject: (objectId) => set({ selectedObjectId: objectId }),
}));

export default useSchemeStore;