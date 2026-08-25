// src/store/schemeStore.js
import { create } from 'zustand';
import apiClient from '../api/client';
import { USE_MOCK } from '../config/apiConfig';
import { mockTypes, mockGroups, mockScheme } from '../mock/data';

const useSchemeStore = create((set, get) => ({
  schemeId: null,
  objects: [],
  connections: [],
  types: [],
  groups: [],
  isLoading: false,
  error: null,
  selectedObjectId: null,

  loadTypesAndGroups: async () => {
    set({ isLoading: true });
    try {
      const [typesRes, groupsRes, portsRes, charsRes] = await Promise.all([
        apiClient.get('/types'),
        apiClient.get('/groups'),
        apiClient.get('/ports'),
        apiClient.get('/characteristics')
      ]);

      const enrichedGroups = groupsRes.data.map(group => ({
        ...group,
        ports: portsRes.data.filter(p => p.group_id === group.id),
        characteristics: charsRes.data.filter(c => c.group_id === group.id)
      }));

      set({ types: typesRes.data, groups: enrichedGroups, isLoading: false });
    } catch (error) {
      console.error('Ошибка загрузки справочников:', error);
      set({ isLoading: false });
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

  selectObject: (objectId) => set({ selectedObjectId: objectId }),
}));

export default useSchemeStore;